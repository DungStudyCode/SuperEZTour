ALTER TABLE superez_leads.chat_messages DROP CONSTRAINT chat_messages_kind_check;
ALTER TABLE superez_leads.chat_messages ADD CHECK(kind IN ('text','kakao','image','pdf','contact','quotation'));

-- One append-only ledger per authorized chat. A draft never replaces a published snapshot.
CREATE TABLE superez_leads.quotation_events (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 lead_id uuid NOT NULL REFERENCES superez_leads.chat(lead_id) ON DELETE CASCADE,
 op uuid NOT NULL, version integer NOT NULL CHECK(version>0),
 actor uuid, created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 state text NOT NULL CHECK(state IN ('DRAFT','SENT','VIEWED','CHANGE_REQUESTED','ACCEPTED','CANCELLED')),
 snapshot jsonb, feedback text,
 CHECK ((state IN ('DRAFT','SENT')) = (snapshot IS NOT NULL)),
 CHECK ((actor IS NULL) = (state IN ('VIEWED','CHANGE_REQUESTED','ACCEPTED'))),
 UNIQUE(lead_id,op)
);
CREATE UNIQUE INDEX quotation_sent ON superez_leads.quotation_events(lead_id,version) WHERE state='SENT';
CREATE INDEX quotation_history ON superez_leads.quotation_events(lead_id,id DESC);
ALTER TABLE superez_leads.quotation_events ENABLE ROW LEVEL SECURITY;
CREATE POLICY quotation_scope ON superez_leads.quotation_events
 USING(lead_id=nullif(current_setting('superez.quote_lead',true),'')::uuid
   AND (state<>'DRAFT' OR current_setting('superez.quote_staff',true)='yes'))
 WITH CHECK(lead_id=nullif(current_setting('superez.quote_lead',true),'')::uuid
   AND (actor IS NOT NULL)=(current_setting('superez.quote_staff',true)='yes'));
CREATE TABLE superez_leads.quotation_internal (
 lead_id uuid NOT NULL, op uuid NOT NULL, details jsonb NOT NULL,
 PRIMARY KEY(lead_id,op), FOREIGN KEY(lead_id,op) REFERENCES superez_leads.quotation_events(lead_id,op) ON DELETE CASCADE
);
ALTER TABLE superez_leads.quotation_internal ENABLE ROW LEVEL SECURITY;
CREATE POLICY quotation_finance ON superez_leads.quotation_internal
 USING(lead_id=nullif(current_setting('superez.quote_lead',true),'')::uuid AND current_setting('superez.quote_finance',true)='yes');
DO $$ DECLARE r text; BEGIN
 FOR r IN SELECT rolname FROM pg_roles WHERE rolname ~ '^superez_((test_|dev_)?(api_runtime|consultation_runtime|admin_leads_runtime)|admin_leads(_[ab])?)$' LOOP
 EXECUTE format('GRANT SELECT,INSERT ON superez_leads.quotation_events TO %I',r);
 IF r LIKE '%admin_leads%' THEN EXECUTE format('GRANT SELECT,INSERT ON superez_leads.quotation_internal TO %I',r); END IF;
 END LOOP;
END $$;
