ALTER TABLE superez_leads.lead_activity
  ADD COLUMN metadata jsonb NOT NULL DEFAULT '{}' CHECK (jsonb_typeof(metadata)='object' AND octet_length(metadata::text)<=512);

CREATE TABLE superez_admin.lead_notes (
  id uuid PRIMARY KEY,
  lead_id uuid NOT NULL REFERENCES superez_leads.leads(id),
  author_id uuid NOT NULL REFERENCES superez_admin.employees(id),
  operation_id uuid NOT NULL,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (lead_id, author_id, operation_id)
);

CREATE TABLE superez_admin.lead_security_audit (
  id uuid PRIMARY KEY,
  lead_id uuid NOT NULL REFERENCES superez_leads.leads(id),
  actor_id uuid NOT NULL REFERENCES superez_admin.employees(id),
  event_type text NOT NULL CHECK (event_type ~ '^[A-Z_]{1,40}$'),
  reason_code text CHECK (reason_code ~ '^[A-Z_]{1,40}$'),
  disclosure_group text CHECK (disclosure_group IN ('FULL_NAME','PHONE','EMAIL','SPECIAL_REQUESTS')),
  protected_explanation text CHECK (char_length(protected_explanation) BETWEEN 1 AND 500),
  request_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

REVOKE ALL ON superez_admin.lead_notes,superez_admin.lead_security_audit FROM PUBLIC;
