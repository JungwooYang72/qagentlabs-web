-- Approval required. Install as schema owner. No owner is designated by this migration.
BEGIN;
SET LOCAL lock_timeout = '2s';
CREATE TABLE driver_web.stats_owner (
  singleton boolean PRIMARY KEY DEFAULT true CHECK (singleton),
  member_id text NOT NULL REFERENCES driver_web.members(id) ON DELETE CASCADE,
  revision text NOT NULL CHECK (revision ~ '^[0-9a-f]{64}$')
);
REVOKE ALL ON driver_web.stats_owner FROM PUBLIC, driver_member_web;

-- No caller-supplied account, role, reporting dates or filters.
CREATE FUNCTION driver_web.member_stats(p_session text, p_consent text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE
  stamp timestamptz := statement_timestamp();
  local_day date := (stamp AT TIME ZONE 'Asia/Seoul')::date;
  result jsonb;
BEGIN
  IF NOT EXISTS (
    SELECT FROM driver_web.sessions s
    WHERE s.digest = p_session AND s.deadline > stamp
  ) THEN RETURN jsonb_build_object('status',401); END IF;

  IF p_consent IS DISTINCT FROM 'driver-web-v1' OR NOT EXISTS (
    SELECT FROM driver_web.sessions s
      JOIN driver_web.stats_owner o ON o.member_id=s.member_id AND o.revision=s.revision
      JOIN driver_web.members m ON m.id=o.member_id AND m.revision=o.revision
    WHERE s.digest=p_session AND s.deadline>stamp
      AND m.state='active' AND m.verified AND m.consent=p_consent
      AND (m.expires IS NULL OR m.expires>stamp) AND m.joined_at<=stamp
  ) THEN RETURN jsonb_build_object('status',403); END IF;

  SELECT jsonb_build_object(
    'status',200, 'asOf',floor(extract(epoch FROM stamp)*1000)::bigint,
    'total',count(*),
    'today',count(*) FILTER (WHERE joined_at >= (local_day::timestamp AT TIME ZONE 'Asia/Seoul')),
    'days7',count(*) FILTER (WHERE joined_at >= ((local_day-6)::timestamp AT TIME ZONE 'Asia/Seoul')),
    'days28',count(*) FILTER (WHERE joined_at >= ((local_day-27)::timestamp AT TIME ZONE 'Asia/Seoul')),
    'active',count(*) FILTER (WHERE category='active'),
    'pending',count(*) FILTER (WHERE category='pending'),
    'suspended',count(*) FILTER (WHERE category='suspended'),
    'expired',count(*) FILTER (WHERE category='expired'),
    'consent',count(*) FILTER (WHERE category='consent')
  ) INTO result FROM (
    SELECT joined_at, CASE
      WHEN expires <= stamp THEN 'expired'
      WHEN state IN ('pending','suspended') THEN state
      WHEN consent <> p_consent THEN 'consent'
      ELSE 'active' END AS category
    FROM driver_web.members
    WHERE verified AND state IN ('active','pending','suspended') AND joined_at<=stamp
  ) eligible;
  RETURN result;
END $$;
REVOKE ALL ON FUNCTION driver_web.member_stats(text,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION driver_web.member_stats(text,text) TO driver_member_web;
COMMIT;
