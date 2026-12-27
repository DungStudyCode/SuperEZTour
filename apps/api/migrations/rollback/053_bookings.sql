BEGIN;
LOCK TABLE superez_leads.booking_events IN ACCESS EXCLUSIVE MODE;
DO $$ BEGIN IF EXISTS (SELECT FROM superez_leads.booking_events) THEN RAISE EXCEPTION 'Archive bookings before rollback'; END IF; END $$;
DROP FUNCTION superez_leads.booking_party(uuid,text,uuid);
DROP TABLE superez_leads.booking_internal,superez_leads.booking_events;
ALTER TABLE superez_leads.chat_messages DROP CONSTRAINT chat_messages_kind_check;
ALTER TABLE superez_leads.chat_messages ADD CHECK(kind IN ('text','kakao','image','pdf','contact','quotation'));
DELETE FROM superez_leads.migration_history WHERE name='053_bookings.sql';
COMMIT;
