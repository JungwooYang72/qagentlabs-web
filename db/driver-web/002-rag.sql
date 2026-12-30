-- Apply once in the dedicated membership database. Disabled until operator activation.
BEGIN;
CREATE TABLE driver_web.rag_control (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  enabled boolean NOT NULL DEFAULT false
);
INSERT INTO driver_web.rag_control DEFAULT VALUES;
CREATE TABLE driver_web.rag_day (
  day date PRIMARY KEY, reserved integer NOT NULL DEFAULT 0 CHECK(reserved BETWEEN 0 AND 50),
  sent integer NOT NULL DEFAULT 0, answered integer NOT NULL DEFAULT 0,
  failed integer NOT NULL DEFAULT 0, low_balance integer NOT NULL DEFAULT 0,
  prompt_tokens integer NOT NULL DEFAULT 0, completion_tokens integer NOT NULL DEFAULT 0,
  balance numeric, currency text
);
CREATE VIEW driver_web.rag_report AS SELECT *,
  reserved-answered-failed AS unsettled,
  (prompt_tokens * 0.30 + completion_tokens * 1.20) / 1000000 AS usage_usd_peak,
  reserved * 0.0018048 AS reserved_usd_peak
FROM driver_web.rag_day;
CREATE TABLE driver_web.rag_slots (
  ticket text PRIMARY KEY CHECK(ticket ~ '^[0-9a-f]{64}$'),
  day date NOT NULL, actor bytea NOT NULL, fingerprint text NOT NULL,
  settled boolean NOT NULL DEFAULT false,
  UNIQUE(day,actor,fingerprint)
);
REVOKE ALL ON driver_web.rag_day,driver_web.rag_report,driver_web.rag_slots,driver_web.rag_control FROM PUBLIC,driver_member_web;

CREATE FUNCTION driver_web.rag_reserve(p_session text,p_consent text,p_topic text,p_ticket text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE
  d date;
  a bytea;
BEGIN
  PERFORM pg_advisory_xact_lock(502912);
  d := (clock_timestamp() AT TIME ZONE 'Asia/Seoul')::date;
  IF NOT EXISTS (SELECT FROM rag_control WHERE enabled)
    OR access_status(p_session,p_consent)<>200 OR p_consent IS DISTINCT FROM 'driver-web-v1'
    OR p_topic !~ '^[0-9a-f]{64}$' THEN RETURN 403; END IF;
  SELECT sha256(convert_to(member_id || ':' || (d-date '2026-01-01')::text,'UTF8')) INTO a
    FROM sessions WHERE digest=p_session AND deadline>clock_timestamp();
  IF a IS NULL THEN RETURN 403; END IF;
  DELETE FROM rag_slots WHERE day<d;
  IF (SELECT count(*) FROM rag_slots WHERE day=d AND actor=a)>=3
    OR EXISTS(SELECT FROM rag_slots WHERE day=d AND actor=a AND fingerprint=p_topic)
    OR EXISTS(SELECT FROM rag_day WHERE day=d AND reserved>=50) THEN RETURN 429; END IF;
  INSERT INTO rag_slots(ticket,day,actor,fingerprint) VALUES(p_ticket,d,a,p_topic);
  INSERT INTO rag_day(day,reserved) VALUES(d,1)
    ON CONFLICT(day) DO UPDATE SET reserved=rag_day.reserved+1;
  RETURN 200;
END $$;

CREATE FUNCTION driver_web.rag_finish(p_ticket text,p_result text,p_input integer,p_output integer,
  p_balance numeric,p_unit text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE d date;
BEGIN
  IF p_result NOT IN ('ok','low','unavailable','rejected','error','cancelled')
    OR p_input NOT BETWEEN 0 AND 1000000 OR p_output NOT BETWEEN 0 AND 1000000 THEN RETURN 400; END IF;
  UPDATE rag_slots SET settled=true WHERE ticket=p_ticket AND NOT settled RETURNING day INTO d;
  IF NOT FOUND THEN RETURN 409; END IF;
  UPDATE rag_day SET
    sent=sent+(p_result IN ('ok','error','rejected'))::int,
    answered=answered+(p_result='ok')::int, failed=failed+(p_result<>'ok')::int,
    low_balance=low_balance+(p_result IN ('low','rejected'))::int,
    prompt_tokens=prompt_tokens+p_input,completion_tokens=completion_tokens+p_output,
    balance=CASE WHEN p_unit IN ('USD','CNY') THEN p_balance ELSE balance END,
    currency=CASE WHEN p_unit IN ('USD','CNY') THEN p_unit ELSE currency END
  WHERE day=d;
  IF p_input>4096 OR p_output>480 THEN UPDATE rag_control SET enabled=false; END IF;
  RETURN 200;
END $$;
REVOKE ALL ON FUNCTION driver_web.rag_reserve(text,text,text,text),
  driver_web.rag_finish(text,text,integer,integer,numeric,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION driver_web.rag_reserve(text,text,text,text),
  driver_web.rag_finish(text,text,integer,integer,numeric,text) TO driver_member_web;
COMMIT;
