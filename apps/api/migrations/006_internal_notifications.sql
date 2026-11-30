ALTER TABLE superez_leads.notification_outbox
  ADD COLUMN internal_delivery boolean NOT NULL DEFAULT false,
  ADD COLUMN actor_id uuid,
  ADD COLUMN previous_recipient_id uuid,
  ADD COLUMN assigned_recipient_id uuid;

ALTER TABLE superez_leads.notification_outbox ALTER COLUMN internal_delivery SET DEFAULT true;

CREATE INDEX outbox_internal_ready ON superez_leads.notification_outbox (next_attempt_at, id)
  WHERE internal_delivery AND status IN ('PENDING','RETRY');

CREATE TABLE superez_admin.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  outbox_id bigint NOT NULL REFERENCES superez_leads.notification_outbox(id) ON DELETE CASCADE,
  recipient_id uuid NOT NULL REFERENCES superez_admin.employees(id) ON DELETE CASCADE,
  lead_id uuid NOT NULL REFERENCES superez_leads.leads(id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('CREATED','ASSIGNED','UNASSIGNED','STATUS','CLOSED','REOPENED')),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  read_at timestamptz,
  UNIQUE (outbox_id, recipient_id)
);
CREATE INDEX notifications_recipient_recent
  ON superez_admin.notifications (recipient_id, created_at DESC, id DESC);
CREATE INDEX notifications_recipient_unread
  ON superez_admin.notifications (recipient_id, created_at DESC, id DESC) WHERE read_at IS NULL;
REVOKE ALL ON superez_admin.notifications FROM PUBLIC;
