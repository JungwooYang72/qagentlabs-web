-- Apply only to an empty, dedicated Driver Hub Neon database, as its owner.
-- The runtime login has no table privileges or role management permissions.
BEGIN;
CREATE SCHEMA driver_web;
REVOKE ALL ON SCHEMA driver_web FROM PUBLIC;
CREATE ROLE driver_member_web NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT;
SET LOCAL search_path = pg_catalog, driver_web;

CREATE TABLE driver_web.members (
  id text PRIMARY KEY CHECK (id ~ '^[0-9a-f]{64}$'),
  revision text NOT NULL CHECK (revision ~ '^[0-9a-f]{64}$'),
  state text NOT NULL CHECK (state IN ('active','pending','suspended','withdrawn')),
  verified boolean NOT NULL,
  consent text NOT NULL,
  joined_at timestamptz NOT NULL DEFAULT now(),
  expires timestamptz
);
CREATE TABLE driver_web.sessions (
  digest text PRIMARY KEY CHECK (digest ~ '^[0-9a-f]{64}$'),
  member_id text NOT NULL REFERENCES driver_web.members ON DELETE CASCADE,
  revision text NOT NULL,
  deadline timestamptz NOT NULL
);
CREATE INDEX sessions_member ON driver_web.sessions(member_id);
CREATE TABLE driver_web.challenges (
  digest text PRIMARY KEY CHECK (digest ~ '^[0-9a-f]{64}$'),
  proof text NOT NULL CHECK (proof ~ '^[0-9a-f]{64}$'),
  member_id text NOT NULL CHECK (member_id ~ '^[0-9a-f]{64}$'),
  purpose text NOT NULL CHECK (purpose IN ('signup','login','withdraw')),
  revision text,
  consent text NOT NULL,
  deadline timestamptz NOT NULL
);
CREATE TABLE driver_web.quotas (
  bucket text PRIMARY KEY,
  used integer NOT NULL CHECK (used > 0),
  deadline timestamptz NOT NULL
);

CREATE FUNCTION driver_web.access_status(p_session text, p_consent text)
RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
  SELECT coalesce((
    SELECT CASE WHEN m.state='active' AND m.verified AND m.consent=p_consent
      AND (m.expires IS NULL OR m.expires>now()) AND m.revision=s.revision
      THEN 200 ELSE 403 END
    FROM sessions s JOIN members m ON m.id=s.member_id
    WHERE s.digest=p_session AND s.deadline>now()
  ),401)
$$;

CREATE FUNCTION driver_web.end_session(p_session text)
RETURNS integer LANGUAGE sql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
  DELETE FROM sessions WHERE digest=p_session;
  SELECT 200
$$;

-- Serialize bounded mail reservations and account changes. No lock spans HTTP.
CREATE FUNCTION driver_web.issue(p_id text, p_purpose text, p_digest text, p_proof text,
  p_session text, p_consent text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE
  stamp timestamptz;
  midnight timestamptz;
  rev text;
BEGIN
  PERFORM pg_advisory_xact_lock(502911);
  stamp := clock_timestamp();
  midnight := date_trunc('day',stamp AT TIME ZONE 'UTC') AT TIME ZONE 'UTC' + interval '24 hours';
  DELETE FROM challenges WHERE deadline<=stamp;
  DELETE FROM sessions WHERE deadline<=stamp;
  DELETE FROM quotas WHERE deadline<=stamp;
  SELECT revision INTO rev FROM members WHERE id=p_id;
  IF p_purpose='withdraw' AND (access_status(p_session,p_consent)<>200 OR NOT EXISTS
    (SELECT FROM sessions WHERE digest=p_session AND member_id=p_id)) THEN RETURN 403; END IF;
  IF EXISTS (SELECT FROM quotas WHERE (bucket='utc-day' AND used>=75)
      OR (bucket='hour' AND used>=20) OR (bucket=p_id AND used>=5)) THEN RETURN 429; END IF;
  INSERT INTO quotas(bucket,used,deadline) VALUES
    ('utc-day',1,midnight),('hour',1,stamp+interval '1 hour'),(p_id,1,stamp+interval '1 hour')
    ON CONFLICT(bucket) DO UPDATE SET used=quotas.used+1;
  IF p_purpose='signup' THEN
    DELETE FROM challenges WHERE member_id=p_id AND purpose='signup';
  END IF;
  INSERT INTO challenges VALUES (p_digest,p_proof,p_id,p_purpose,rev,p_consent,stamp+interval '10 minutes');
  RETURN 200;
END $$;

CREATE FUNCTION driver_web.verify(p_digest text, p_proof text, p_withdraw boolean,
  p_session text, p_consent text, p_revision text, p_new_session text)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, driver_web, pg_temp AS $$
DECLARE
  c challenges%ROWTYPE;
  m members%ROWTYPE;
BEGIN
  PERFORM pg_advisory_xact_lock(502911);
  DELETE FROM challenges WHERE digest=p_digest RETURNING * INTO c;
  IF NOT FOUND OR c.deadline<=clock_timestamp() OR c.proof IS DISTINCT FROM p_proof
    OR c.consent IS DISTINCT FROM p_consent OR (c.purpose='withdraw') IS DISTINCT FROM p_withdraw
    THEN RETURN 403; END IF;
  IF c.purpose='signup' THEN
    INSERT INTO members(id,revision,state,verified,consent)
      VALUES(c.member_id,p_revision,'active',true,p_consent) ON CONFLICT(id) DO NOTHING;
  END IF;
  SELECT * INTO m FROM members WHERE id=c.member_id FOR UPDATE;
  IF NOT FOUND OR m.state<>'active' OR NOT m.verified OR m.consent<>p_consent
    OR m.expires<=clock_timestamp() OR (c.purpose<>'signup' AND m.revision IS DISTINCT FROM c.revision)
    THEN RETURN 403; END IF;
  IF p_withdraw THEN
    PERFORM 1 FROM sessions WHERE digest=p_session AND member_id=m.id AND revision=m.revision
      AND deadline>clock_timestamp() FOR UPDATE;
    IF NOT FOUND THEN RETURN 403; END IF;
    DELETE FROM challenges WHERE member_id=m.id;
    DELETE FROM members WHERE id=m.id;
    RETURN 204;
  END IF;
  DELETE FROM sessions WHERE digest=p_session;
  INSERT INTO sessions VALUES (p_new_session,m.id,m.revision,clock_timestamp()+interval '8 hours');
  RETURN 200;
END $$;

REVOKE ALL ON ALL FUNCTIONS IN SCHEMA driver_web FROM PUBLIC;
GRANT USAGE ON SCHEMA driver_web TO driver_member_web;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA driver_web TO driver_member_web;
COMMIT;
