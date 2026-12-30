-- Apply once after 003. Keep existing signatures, grants and daily counters.
BEGIN;
SELECT pg_advisory_xact_lock(502912);
ALTER TABLE driver_web.rag_slots ADD COLUMN held_currency text
  CHECK (held_currency IN ('USD','CNY'));

CREATE OR REPLACE FUNCTION driver_web.rag_reserve(p_session text,p_consent text,p_topic text,p_ticket text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE
  d date;
  a bytea;
BEGIN
  PERFORM pg_advisory_xact_lock(502912);
  PERFORM 1 FROM rag_control WHERE enabled FOR SHARE;
  -- Older workers cannot do a pre-send hold. Reject their unversioned
  -- reservations before the provider call, including old deployment URLs.
  IF NOT FOUND OR access_status(p_session,p_consent)<>200 OR p_consent IS DISTINCT FROM 'driver-web-v1'
    OR p_topic IS NULL OR p_topic !~ '^v2:[0-9a-f]{64}$'
    OR p_ticket IS NULL OR p_ticket !~ '^[0-9a-f]{64}$' THEN RETURN 403; END IF;
  p_topic := substr(p_topic,4); -- Same-day dedup remains valid across rollout.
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
  latest rag_day%ROWTYPE;
  pending integer;
  mixed boolean;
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
    -- All reservations share the same account, including over KST midnight.
    -- A provider lookup can start early yet reach PostgreSQL late. An increase
    -- is usable only if the lookup began after the last observation.
    SELECT * INTO latest FROM rag_day WHERE balance_checked_at IS NOT NULL
      ORDER BY balance_checked_at DESC, balance ASC LIMIT 1;
    IF FOUND THEN
      IF observed < latest.balance_checked_at THEN RETURN 409; END IF;
      IF (observed=latest.balance_checked_at OR slot.reserved_at<=latest.balance_checked_at) AND
        (p_unit IS DISTINCT FROM latest.currency OR p_balance>latest.balance)
        THEN RETURN 409; END IF;
    END IF;

    -- An unlabelled hold from 003 also blocks new spending until it clears.
    SELECT count(*),bool_or(held_currency IS DISTINCT FROM p_unit)
      INTO pending,mixed FROM rag_slots WHERE held_at IS NOT NULL
      AND (NOT settled OR held_at>=clock_timestamp()-interval '60 seconds');
    IF mixed THEN RETURN 409; END IF;
    UPDATE rag_day SET balance=p_balance,currency=p_unit,balance_checked_at=observed
      WHERE day=slot.day;
    floor_amount := CASE p_unit WHEN 'USD' THEN 0.01 ELSE 0.10 END;
    allowance := CASE p_unit WHEN 'USD' THEN 0.002 ELSE 0.02 END;
    IF p_balance < floor_amount+(pending+1)*allowance THEN RETURN 402; END IF;
    UPDATE rag_slots SET held_at=clock_timestamp(),held_currency=p_unit WHERE ticket=p_ticket;
    RETURN 200;
  END IF;

  -- A preflight denial still consumes its request quota but cannot be
  -- accounted as a send or report token usage without a successful hold.
  IF slot.held_at IS NULL AND (p_result IN ('ok','error','rejected')
    OR p_input<>0 OR p_output<>0) THEN RETURN 409; END IF;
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
