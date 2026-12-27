BEGIN;
-- Refuse destructive rollback once a quote exists.
LOCK TABLE superez_leads.quotation_events IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN IF EXISTS (SELECT FROM superez_leads.quotation_events) THEN RAISE EXCEPTION 'Archive quotations before rollback'; END IF; END $$;
DROP TABLE superez_leads.quotation_internal, superez_leads.quotation_events;
ALTER TABLE superez_leads.chat_messages DROP CONSTRAINT chat_messages_kind_check;
ALTER TABLE superez_leads.chat_messages ADD CHECK(kind IN ('text','kakao','image','pdf','contact'));
DELETE FROM superez_leads.migration_history WHERE name='052_quotations.sql';
COMMIT;
