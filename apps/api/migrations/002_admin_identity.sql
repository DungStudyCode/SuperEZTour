CREATE SCHEMA superez_admin;
REVOKE ALL ON SCHEMA superez_admin FROM PUBLIC;

CREATE TABLE superez_admin.employees (
  id uuid PRIMARY KEY,
  email text NOT NULL UNIQUE CHECK (email = lower(email) AND length(email) <= 254),
  display_name text NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 100),
  role text NOT NULL CHECK (role IN ('ADMIN', 'CONSULTANT')),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'DISABLED')),
  password_hash text NOT NULL CHECK (password_hash LIKE '$argon2id$%'),
  temporary_until timestamptz,
  temporary_consumed_at timestamptz,
  credential_generation integer NOT NULL DEFAULT 1 CHECK (credential_generation > 0),
  record_version integer NOT NULL DEFAULT 1 CHECK (record_version > 0),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (temporary_consumed_at IS NULL OR temporary_until IS NOT NULL)
);
CREATE INDEX employees_active_admin ON superez_admin.employees (id) WHERE role = 'ADMIN' AND status = 'ACTIVE';

CREATE TABLE superez_admin.employee_sessions (
  id uuid PRIMARY KEY,
  employee_id uuid NOT NULL REFERENCES superez_admin.employees(id) ON DELETE RESTRICT,
  token_digest text NOT NULL UNIQUE CHECK (token_digest ~ '^[a-f0-9]{64}$'),
  csrf_digest text NOT NULL CHECK (csrf_digest ~ '^[a-f0-9]{64}$'),
  restricted boolean NOT NULL,
  credential_generation integer NOT NULL CHECK (credential_generation > 0),
  created_at timestamptz NOT NULL,
  last_activity_at timestamptz NOT NULL,
  idle_until timestamptz NOT NULL,
  absolute_until timestamptz NOT NULL,
  revoked_at timestamptz,
  revoke_reason text,
  CHECK (created_at <= last_activity_at AND last_activity_at <= idle_until AND idle_until <= absolute_until),
  CHECK ((revoked_at IS NULL) = (revoke_reason IS NULL))
);
CREATE INDEX employee_sessions_employee ON superez_admin.employee_sessions(employee_id) WHERE revoked_at IS NULL;
CREATE INDEX employee_sessions_expiration ON superez_admin.employee_sessions(absolute_until);

CREATE TABLE superez_admin.employee_security_audit (
  id uuid PRIMARY KEY,
  actor_id uuid REFERENCES superez_admin.employees(id) ON DELETE RESTRICT,
  target_id uuid REFERENCES superez_admin.employees(id) ON DELETE RESTRICT,
  event_type text NOT NULL CHECK (event_type ~ '^[A-Z_]{1,40}$'),
  outcome text NOT NULL CHECK (outcome IN ('SUCCESS', 'REJECTED')),
  request_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  metadata jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(metadata) = 'object' AND octet_length(metadata::text) <= 512)
);
CREATE INDEX employee_security_audit_time ON superez_admin.employee_security_audit(created_at);

CREATE TABLE superez_admin.login_challenges (
  browser_digest text PRIMARY KEY CHECK (browser_digest ~ '^[a-f0-9]{64}$'),
  csrf_digest text NOT NULL CHECK (csrf_digest ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz NOT NULL
);
CREATE INDEX login_challenges_expiration ON superez_admin.login_challenges(expires_at);

REVOKE ALL ON ALL TABLES IN SCHEMA superez_admin FROM PUBLIC;
