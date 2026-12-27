BEGIN;
-- Only remove empty chat infrastructure after rolling back 053 and 052.
LOCK TABLE superez_leads.leads, superez_leads.chat, superez_leads.chat_messages,
  superez_leads.chat_templates, superez_leads.notification_outbox, superez_admin.notifications IN ACCESS EXCLUSIVE MODE;
DO $$
BEGIN
  IF EXISTS (SELECT FROM superez_leads.migration_history WHERE name IN ('052_quotations.sql','053_bookings.sql')) THEN
    RAISE EXCEPTION 'Roll back bookings and quotations first';
  END IF;
  IF EXISTS (SELECT FROM superez_leads.chat_messages)
    OR EXISTS (SELECT FROM superez_leads.chat_templates)
    OR EXISTS (SELECT FROM superez_leads.chat WHERE guest_hash IS NOT NULL OR reminder IS NOT NULL
      OR customer_seen <> 0 OR staff_seen <> 0 OR customer_typing IS NOT NULL OR staff_typing IS NOT NULL)
    OR EXISTS (SELECT FROM superez_leads.notification_outbox WHERE event_type IN ('lead.chat.v1','lead.reminder.v1'))
    OR EXISTS (SELECT FROM superez_admin.notifications WHERE kind IN ('CHAT','REMINDER')) THEN
    RAISE EXCEPTION 'Archive conversation data before rollback';
  END IF;
END $$;
DROP TRIGGER lead_chat ON superez_leads.leads;
DROP TABLE superez_leads.chat_templates, superez_leads.chat_messages, superez_leads.chat;
DROP FUNCTION superez_leads.start_chat(), superez_leads.chat_notify(), superez_leads.chat_agent(uuid);
ALTER TABLE superez_admin.notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE superez_admin.notifications ADD CONSTRAINT notifications_kind_check
  CHECK (kind IN ('CREATED','ASSIGNED','UNASSIGNED','STATUS','CLOSED','REOPENED'));
DO $$ DECLARE r text; BEGIN
  FOR r IN SELECT rolname FROM pg_roles WHERE rolname ~ '^superez_((test_|dev_)?(api_runtime|consultation_runtime|admin_leads_runtime)|admin_leads(_[ab])?)$' LOOP
    EXECUTE format('REVOKE SELECT(status,destination_id) ON superez_leads.leads FROM %I',r);
  END LOOP;
END $$;
DELETE FROM superez_leads.migration_history WHERE name='051_lead_chat.sql';
COMMIT;
