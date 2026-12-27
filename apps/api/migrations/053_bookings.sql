CREATE TABLE superez_leads.booking_events (
 seq bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 lead_id uuid NOT NULL,
 accepted_op uuid NOT NULL,
 booking_id uuid NOT NULL,
 code text NOT NULL,
 version integer NOT NULL CHECK(version>0),
 op uuid NOT NULL,
 actor uuid,
 kind text NOT NULL,
 at timestamptz NOT NULL DEFAULT clock_timestamp(),
 snapshot jsonb NOT NULL,
 fingerprint text NOT NULL,
 transaction_ref text,
 FOREIGN KEY(lead_id,accepted_op) REFERENCES superez_leads.quotation_events(lead_id,op),
 UNIQUE(lead_id,op)
);
CREATE UNIQUE INDEX booking_once ON superez_leads.booking_events(lead_id,version) WHERE kind='CREATE';
CREATE UNIQUE INDEX booking_code ON superez_leads.booking_events(code) WHERE kind='CREATE';
CREATE UNIQUE INDEX booking_transfer ON superez_leads.booking_events(transaction_ref) WHERE transaction_ref IS NOT NULL;
CREATE INDEX booking_latest ON superez_leads.booking_events(lead_id,version,seq DESC);
ALTER TABLE superez_leads.booking_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY booking_access ON superez_leads.booking_events
 USING(lead_id=ANY(string_to_array(current_setting('superez.booking_scope',true),',')::uuid[]))
 WITH CHECK(lead_id=nullif(current_setting('superez.booking_write',true),'')::uuid
 AND (actor IS NOT NULL)=(current_setting('superez.booking_staff',true)='yes'));
CREATE TABLE superez_leads.booking_internal (
 lead_id uuid NOT NULL, op uuid NOT NULL, details jsonb NOT NULL,
 PRIMARY KEY(lead_id,op), FOREIGN KEY(lead_id,op) REFERENCES superez_leads.booking_events(lead_id,op)
);
ALTER TABLE superez_leads.booking_internal ENABLE ROW LEVEL SECURITY;
CREATE POLICY booking_staff ON superez_leads.booking_internal
 USING(lead_id=nullif(current_setting('superez.booking_write',true),'')::uuid
 AND current_setting('superez.booking_staff',true)='yes');
ALTER TABLE superez_leads.chat_messages DROP CONSTRAINT chat_messages_kind_check;
ALTER TABLE superez_leads.chat_messages ADD CHECK(kind IN ('text','kakao','image','pdf','contact','quotation','booking'));
-- Contact defaults are available only to the verified customer session.
CREATE FUNCTION superez_leads.booking_party(target uuid,guest text,customer uuid)
RETURNS TABLE(name text,contact text,adults integer,children integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT p.customer_name::text,p.contact_value::text,l.adults::integer,l.children::integer
 FROM superez_leads.leads l JOIN superez_leads.chat c ON c.lead_id=l.id
 JOIN superez_leads.lead_private p ON p.lead_id=l.id
 WHERE l.id=target AND (guest IS NOT NULL AND guest=c.guest_hash AND c.expires_at>now()
  OR EXISTS(SELECT 1 FROM superez_customer.consultations a WHERE a.lead_id=target AND a.customer_id=customer))
$$;
REVOKE ALL ON FUNCTION superez_leads.booking_party(uuid,text,uuid) FROM PUBLIC;
DO $$ DECLARE r text; BEGIN
 FOR r IN SELECT rolname FROM pg_roles WHERE rolname ~ '^superez_((test_|dev_)?(api_runtime|consultation_runtime|admin_leads_runtime)|admin_leads(_[ab])?)$' LOOP
 IF r NOT LIKE '%admin_leads%' THEN EXECUTE format('GRANT EXECUTE ON FUNCTION superez_leads.booking_party(uuid,text,uuid) TO %I',r); END IF;
 EXECUTE format('GRANT SELECT,INSERT ON superez_leads.booking_events TO %I',r);
 IF r LIKE '%admin_leads%' THEN EXECUTE format('GRANT SELECT,INSERT ON superez_leads.booking_internal TO %I',r); END IF;
 END LOOP;
END $$;
