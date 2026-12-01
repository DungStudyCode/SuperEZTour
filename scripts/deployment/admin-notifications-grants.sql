BEGIN;
GRANT SELECT, UPDATE (status, attempt_count, next_attempt_at, last_error_code)
  ON superez_leads.notification_outbox TO superez_admin_leads;
GRANT SELECT, INSERT, UPDATE (read_at) ON superez_admin.notifications TO superez_admin_leads;
COMMIT;
