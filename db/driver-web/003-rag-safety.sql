-- Existing owner, schema, function signatures and grants only. Run after 002.
BEGIN;
SELECT pg_advisory_xact_lock(502912);
ALTER TABLE driver_web.rag_slots
  ADD COLUMN reserved_at timestamptz NOT NULL DEFAULT now(),
  ADD COLUMN held_at timestamptz;
ALTER TABLE driver_web.rag_day ADD COLUMN balance_checked_at timestamptz;
CREATE OR REPLACE VIEW driver_web.rag_report AS SELECT
  day,reserved,sent,answered,failed,low_balance,prompt_tokens,completion_tokens,balance,currency,
  reserved-answered-failed AS unsettled,
  (prompt_tokens * 0.30 + completion_tokens * 1.20) / 1000000 AS usage_usd_peak,
  reserved * 0.0018048 AS reserved_usd_peak, balance_checked_at
FROM driver_web.rag_day;

CREATE OR REPLACE FUNCTION driver_web.rag_reserve(p_session text,p_consent text,p_topic text,p_ticket text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE
  d date;
  a bytea;
BEGIN
  PERFORM pg_advisory_xact_lock(502912);
  PERFORM 1 FROM rag_control WHERE enabled FOR SHARE;
  IF NOT FOUND OR access_status(p_session,p_consent)<>200 OR p_consent IS DISTINCT FROM 'driver-web-v1'
    OR p_topic IS NULL OR p_topic !~ '^[0-9a-f]{64}$'
    OR p_ticket IS NULL OR p_ticket !~ '^[0-9a-f]{64}$' THEN RETURN 403; END IF;
  d := (clock_timestamp() AT TIME ZONE 'Asia/Seoul')::date;
  SELECT sha256(convert_to(member_id || ':' || (d-date '2026-01-01')::text,'UTF8')) INTO a
    FROM sessions WHERE digest=p_session AND deadline>clock_timestamp();
  IF a IS NULL THEN RETURN 403; END IF;

  -- Keep short-lived in-flight tickets across midnight without yesterday's identity.
  DELETE FROM rag_slots WHERE day<d AND (reserved_at<clock_timestamp()-interval '24 hours'
    OR (settled AND (held_at IS NULL OR held_at<clock_timestamp()-interval '60 seconds')));
  UPDATE rag_slots SET actor=decode(ticket,'hex'),fingerprint=ticket WHERE day<d AND fingerprint<>ticket;
  IF (SELECT count(*) FROM rag_slots WHERE day=d AND actor=a)>=3
    OR EXISTS(SELECT FROM rag_slots WHERE day=d AND actor=a AND fingerprint=p_topic)
    OR EXISTS(SELECT FROM rag_day WHERE day=d AND reserved>=50) THEN RETURN 429; END IF;
  INSERT INTO rag_slots(ticket,day,actor,fingerprint,reserved_at) VALUES(p_ticket,d,a,p_topic,clock_timestamp());
  INSERT INTO rag_day(day,reserved) VALUES(d,1)
    ON CONFLICT(day) DO UPDATE SET reserved=rag_day.reserved+1;
  RETURN 200;
END $$;

-- First record the observed balance and hold the worst-case spend. Only then
-- can the server send a completion. Final settlement never writes a balance.
CREATE OR REPLACE FUNCTION driver_web.rag_finish(p_ticket text,p_result text,p_input integer,p_output integer,
  p_balance numeric,p_unit text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE
  slot rag_slots%ROWTYPE;
  observed timestamptz := statement_timestamp();
  pending integer;
  floor_amount numeric;
  allowance numeric;
  enabled_now boolean;
BEGIN
  IF p_result IS NULL OR p_result NOT IN ('hold','ok','low','unavailable','rejected','error','cancelled')
    OR p_input IS NULL OR p_output IS NULL
    OR p_input NOT BETWEEN 0 AND 1000000 OR p_output NOT BETWEEN 0 AND 1000000 THEN RETURN 400; END IF;
  PERFORM pg_advisory_xact_lock(502912);
  SELECT enabled INTO enabled_now FROM rag_control WHERE singleton FOR UPDATE;
  SELECT * INTO slot FROM rag_slots WHERE ticket=p_ticket AND NOT settled FOR UPDATE;
  IF NOT FOUND THEN RETURN 409; END IF;
  IF p_result='hold' THEN
    IF NOT coalesce(enabled_now,false) THEN RETURN 403; END IF;
    IF slot.held_at IS NOT NULL OR slot.reserved_at<clock_timestamp()-interval '30 seconds' THEN RETURN 409; END IF;
    IF p_input<>0 OR p_output<>0 OR p_unit IS NULL OR p_unit NOT IN ('USD','CNY')
      OR p_balance IS NULL OR NOT (p_balance BETWEEN -10000000000 AND 10000000000) THEN RETURN 400; END IF;
    UPDATE rag_day SET balance=p_balance,currency=p_unit,balance_checked_at=observed
      WHERE day=slot.day AND (balance_checked_at IS NULL OR balance_checked_at<=observed);
    -- Count overlapping requests even if one has just finished. Each request
    -- is counted conservatively in the currently observed currency.
    SELECT count(*) INTO pending FROM rag_slots WHERE held_at IS NOT NULL
      AND (NOT settled OR held_at>=clock_timestamp()-interval '60 seconds');
    floor_amount := CASE p_unit WHEN 'USD' THEN 0.01 ELSE 0.10 END;
    allowance := CASE p_unit WHEN 'USD' THEN 0.002 ELSE 0.02 END;
    IF p_balance < floor_amount+(pending+1)*allowance THEN RETURN 402; END IF;
    UPDATE rag_slots SET held_at=clock_timestamp() WHERE ticket=p_ticket;
    RETURN 200;
  END IF;

  UPDATE rag_slots SET settled=true WHERE ticket=p_ticket;
  UPDATE rag_day SET
    sent=sent+(p_result IN ('ok','error','rejected'))::int,
    answered=answered+(p_result='ok')::int, failed=failed+(p_result<>'ok')::int,
    low_balance=low_balance+(p_result IN ('low','rejected'))::int,
    prompt_tokens=prompt_tokens+p_input,completion_tokens=completion_tokens+p_output
  WHERE day=slot.day;
  IF p_input>4096 OR p_output>480 THEN UPDATE rag_control SET enabled=false; END IF;
  RETURN 200;
END $$;
COMMIT;
