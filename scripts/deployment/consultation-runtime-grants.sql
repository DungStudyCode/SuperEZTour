BEGIN;
GRANT USAGE ON SCHEMA superez_leads TO superez_consultation_runtime;
GRANT SELECT (id, public_reference, received_at),
  INSERT (id, public_reference, schema_version, locale, destination_id, source, entry_route,
    departure_status, departure_date, duration_status, duration_days, adults, children, itinerary_id, preferences)
  ON superez_leads.leads TO superez_consultation_runtime;
GRANT INSERT (lead_id, customer_name, contact_method, contact_value, special_requests)
  ON superez_leads.lead_private TO superez_consultation_runtime;
GRANT INSERT (lead_id, policy_version, accepted, accepted_at, locale)
  ON superez_leads.consent_receipts TO superez_consultation_runtime;
GRANT SELECT (scope, attempt_key, payload_digest, lead_id), INSERT (scope, attempt_key, payload_digest, lead_id)
  ON superez_leads.lead_idempotency TO superez_consultation_runtime;
GRANT INSERT (lead_id, event_type, to_status)
  ON superez_leads.lead_activity TO superez_consultation_runtime;
GRANT INSERT (lead_id, event_type, event_version, event_key)
  ON superez_leads.notification_outbox TO superez_consultation_runtime;
GRANT USAGE ON SEQUENCE superez_leads.lead_activity_id_seq, superez_leads.notification_outbox_id_seq
  TO superez_consultation_runtime;
GRANT SELECT(status,destination_id) ON superez_leads.leads TO superez_consultation_runtime;
GRANT SELECT,UPDATE(customer_seen,customer_typing) ON superez_leads.chat TO superez_consultation_runtime;
GRANT SELECT,INSERT ON superez_leads.chat_messages TO superez_consultation_runtime;
GRANT EXECUTE ON FUNCTION superez_leads.chat_agent(uuid) TO superez_consultation_runtime;
GRANT SELECT,INSERT ON superez_leads.quotation_events, superez_leads.booking_events TO superez_consultation_runtime;
GRANT EXECUTE ON FUNCTION superez_leads.booking_party(uuid,text,uuid) TO superez_consultation_runtime;
COMMIT;
