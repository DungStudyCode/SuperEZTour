-- A lead is the conversation identity. No duplicate copy of the request or private notes.
CREATE TABLE superez_leads.chat (
 lead_id uuid PRIMARY KEY REFERENCES superez_leads.leads(id) ON DELETE CASCADE,
 guest_hash text, expires_at timestamptz DEFAULT now()+interval '14 days',
 customer_seen bigint NOT NULL DEFAULT 0, staff_seen bigint NOT NULL DEFAULT 0,
 customer_typing timestamptz, staff_typing timestamptz,
 reminder timestamptz
);
CREATE INDEX chat_guest ON superez_leads.chat(guest_hash) WHERE guest_hash IS NOT NULL;
INSERT INTO superez_leads.chat(lead_id) SELECT id FROM superez_leads.leads;
CREATE FUNCTION superez_leads.start_chat() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 INSERT INTO superez_leads.chat(lead_id,guest_hash) VALUES(NEW.id,nullif(current_setting('superez.chat_guest',true),''));
 RETURN NEW;
END $$;
CREATE TRIGGER lead_chat AFTER INSERT ON superez_leads.leads FOR EACH ROW EXECUTE FUNCTION superez_leads.start_chat();
CREATE TABLE superez_leads.chat_messages (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 lead_id uuid NOT NULL REFERENCES superez_leads.chat ON DELETE CASCADE,
 op uuid NOT NULL, staff uuid, sent timestamptz NOT NULL DEFAULT clock_timestamp(),
 kind text NOT NULL CHECK(kind IN ('text','kakao','image','pdf','contact')),
 content text NOT NULL CHECK(length(content) BETWEEN 1 AND 3000),
 attachment bytea CHECK(octet_length(attachment)<=1048576),
 UNIQUE(lead_id,op)
);
CREATE INDEX chat_history ON superez_leads.chat_messages(lead_id,id DESC);
CREATE TABLE superez_leads.chat_templates (
 staff uuid NOT NULL, label text NOT NULL, content text NOT NULL, PRIMARY KEY(staff,label)
);
CREATE FUNCTION superez_leads.chat_agent(uuid) RETURNS text STABLE LANGUAGE sql SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT e.display_name FROM superez_leads.leads l JOIN superez_admin.employees e ON e.id=l.assignee_id WHERE l.id=$1
$$;
REVOKE ALL ON FUNCTION superez_leads.chat_agent(uuid) FROM PUBLIC;
DO $$ DECLARE r text; BEGIN
 FOR r IN SELECT rolname FROM pg_roles WHERE rolname ~ '^superez_((test_|dev_)?(api_runtime|consultation_runtime|admin_leads_runtime)|admin_leads(_[ab])?)$' LOOP
 EXECUTE format('GRANT SELECT(status,destination_id) ON superez_leads.leads TO %I',r);
 EXECUTE format('GRANT SELECT,UPDATE(customer_seen,staff_seen,customer_typing,staff_typing,reminder) ON superez_leads.chat TO %I',r);
 EXECUTE format('GRANT SELECT,INSERT ON superez_leads.chat_messages TO %I',r);
 EXECUTE format('GRANT EXECUTE ON FUNCTION superez_leads.chat_agent(uuid) TO %I',r);
 IF r LIKE '%admin_leads%' THEN EXECUTE format('GRANT SELECT,INSERT,UPDATE,DELETE ON superez_leads.chat_templates TO %I',r); END IF;
 END LOOP;
END $$;

ALTER TABLE superez_admin.notifications DROP CONSTRAINT notifications_kind_check;
ALTER TABLE superez_admin.notifications ADD CONSTRAINT notifications_kind_check
 CHECK(kind IN ('CREATED','ASSIGNED','UNASSIGNED','STATUS','CLOSED','REOPENED','CHAT','REMINDER'));
CREATE FUNCTION superez_leads.chat_notify() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF TG_TABLE_NAME='chat_messages' THEN
  IF NEW.staff IS NULL THEN
   INSERT INTO superez_leads.notification_outbox(lead_id,event_type,event_version,event_key)
    VALUES(NEW.lead_id,'lead.chat.v1',1,'lead.chat.v1:'||NEW.id);
  END IF;
 ELSE
  UPDATE superez_leads.notification_outbox SET status='DELIVERED'
    WHERE lead_id=NEW.lead_id AND event_type='lead.reminder.v1' AND status IN ('PENDING','RETRY');
  IF NEW.reminder IS NOT NULL THEN
   INSERT INTO superez_leads.notification_outbox(lead_id,event_type,event_version,event_key,next_attempt_at)
    VALUES(NEW.lead_id,'lead.reminder.v1',1,'lead.reminder.v1:'||gen_random_uuid(),NEW.reminder);
  END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER chat_notice AFTER INSERT ON superez_leads.chat_messages FOR EACH ROW EXECUTE FUNCTION superez_leads.chat_notify();
CREATE TRIGGER chat_reminder AFTER UPDATE OF reminder ON superez_leads.chat FOR EACH ROW EXECUTE FUNCTION superez_leads.chat_notify();
