CREATE SCHEMA superez_customer;
REVOKE ALL ON SCHEMA superez_customer FROM PUBLIC;

CREATE TABLE superez_customer.accounts (
  id uuid PRIMARY KEY,
  email text UNIQUE CHECK (email = lower(email)),
  password_hash text,
  name text NOT NULL CHECK (char_length(name) <= 80),
  phone text CHECK (char_length(phone) <= 30),
  avatar_key text,
  avatar_mime text,
  locale text NOT NULL CHECK (locale IN ('ko','vi')),
  registered_method text NOT NULL CHECK (registered_method IN ('EMAIL','KAKAO')),
  status text NOT NULL DEFAULT 'active' CHECK (status IN ('active','locked','deleted')),
  verified_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  last_login_at timestamptz,
  trip_revision integer NOT NULL DEFAULT 0 CHECK (trip_revision >= 0),
  active_trip_id uuid,
  trip_preferences jsonb NOT NULL DEFAULT '{"state":"pending","importedKeys":[]}'
);
CREATE INDEX customer_accounts_list ON superez_customer.accounts(created_at DESC,id DESC);
CREATE TABLE superez_customer.identities (
  provider text NOT NULL CHECK (provider = 'kakao'),
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 1 AND 100),
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  PRIMARY KEY(provider,subject),
  UNIQUE(customer_id,provider)
);
CREATE TABLE superez_customer.sessions (
  id uuid PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  digest text NOT NULL UNIQUE,
  device text NOT NULL,
  last_active_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX customer_sessions_owner ON superez_customer.sessions(customer_id);
CREATE TABLE superez_customer.challenges (
  digest text PRIMARY KEY,
  customer_id uuid REFERENCES superez_customer.accounts(id),
  purpose text NOT NULL CHECK (purpose IN ('verify','reset','change-email','kakao','kakao-link','kakao-delete')),
  expires_at timestamptz NOT NULL,
  target_email text,
  consent_version text,
  locale text CHECK (locale IN ('ko','vi')),
  session_id uuid,
  CHECK ((purpose = 'change-email') = (target_email IS NOT NULL)),
  CHECK ((purpose = 'kakao') = (customer_id IS NULL)),
  CHECK ((purpose IN ('kakao-link','kakao-delete')) = (session_id IS NOT NULL))
);
CREATE INDEX customer_challenges_expiry ON superez_customer.challenges(expires_at);
CREATE INDEX customer_challenges_owner ON superez_customer.challenges(customer_id,purpose);
CREATE TABLE superez_customer.activity (
  id uuid PRIMARY KEY,
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  employee_id uuid,
  event text NOT NULL,
  reason text CHECK (char_length(reason) <= 500),
  occurred_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
CREATE INDEX customer_activity_owner ON superez_customer.activity(customer_id,occurred_at DESC);
CREATE TABLE superez_customer.consents (
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  version text NOT NULL,
  locale text NOT NULL CHECK (locale IN ('ko','vi')),
  accepted_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY(customer_id,version)
);
CREATE TABLE superez_customer.trips (
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  id uuid NOT NULL,
  snapshot jsonb NOT NULL CHECK (jsonb_typeof(snapshot) = 'object'),
  PRIMARY KEY(customer_id,id)
);
CREATE TABLE superez_customer.trip_imports (
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id),
  id uuid NOT NULL,
  snapshot_digest text NOT NULL,
  PRIMARY KEY(customer_id,id)
);
CREATE TABLE superez_customer.consultations (
  lead_id uuid PRIMARY KEY REFERENCES superez_leads.leads(id),
  customer_id uuid NOT NULL REFERENCES superez_customer.accounts(id)
);
CREATE INDEX customer_consultations_owner ON superez_customer.consultations(customer_id);
-- Private service schema. No grants to PostgREST, anon, authenticated or PUBLIC.
-- Provision the dedicated server role and grant the documented operations at release.
REVOKE ALL ON ALL TABLES IN SCHEMA superez_customer FROM PUBLIC;


CREATE TABLE superez_customer.login_attempts (subject text PRIMARY KEY, expires_at timestamptz NOT NULL, attempts integer NOT NULL CHECK (attempts BETWEEN 1 AND 9));
CREATE INDEX customer_login_attempts_expiry ON superez_customer.login_attempts(expires_at);

DO $$
DECLARE tbl text;
BEGIN
  FOREACH tbl IN ARRAY ARRAY['accounts','identities','sessions','challenges','activity','consents','trips','trip_imports','consultations','login_attempts'] LOOP
    EXECUTE format('ALTER TABLE superez_customer.%I ENABLE ROW LEVEL SECURITY',tbl);
    EXECUTE format('CREATE POLICY customer_service ON superez_customer.%I USING (current_user = %L) WITH CHECK (current_user = %L)',tbl,'superez_customer_runtime','superez_customer_runtime');
  END LOOP;
END $$;
CREATE POLICY consultation_active_customer ON superez_customer.accounts FOR SELECT
  USING (current_user = 'superez_consultation_runtime' AND status = 'active');
CREATE POLICY consultation_customer_link ON superez_customer.consultations FOR INSERT
  WITH CHECK (current_user = 'superez_consultation_runtime');
