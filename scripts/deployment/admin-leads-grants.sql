BEGIN;
GRANT USAGE ON SCHEMA superez_leads, superez_admin TO superez_admin_leads;
GRANT SELECT (id, role, status, credential_generation) ON superez_admin.employees TO superez_admin_leads;
GRANT SELECT (id, employee_id, token_digest, restricted, credential_generation, revoked_at, idle_until, absolute_until)
  ON superez_admin.employee_sessions TO superez_admin_leads;
GRANT SELECT (id, public_reference, status, destination_id, assignee_id, record_version, received_at, updated_at,
  closed_at, closure_reason, departure_date, duration_days, adults, children, locale, itinerary_id,
  closure_previous_status, preferences, source, entry_route)
  ON superez_leads.leads TO superez_admin_leads;
GRANT UPDATE (assignee_id, status, closure_reason, closure_previous_status, closed_at, closed_by,
  closure_explanation, updated_at, record_version)
  ON superez_leads.leads TO superez_admin_leads;
GRANT SELECT ON superez_leads.lead_private, superez_leads.consent_receipts TO superez_admin_leads;
GRANT SELECT, INSERT ON superez_leads.lead_activity, superez_admin.lead_notes TO superez_admin_leads;
GRANT INSERT ON superez_admin.lead_security_audit TO superez_admin_leads;
GRANT INSERT (lead_id, event_type, event_version, event_key, actor_id, previous_recipient_id, assigned_recipient_id)
  ON superez_leads.notification_outbox TO superez_admin_leads;
GRANT USAGE ON SEQUENCE superez_leads.lead_activity_id_seq, superez_leads.notification_outbox_id_seq TO superez_admin_leads;
-- The customer chat list runs on the primary API pool, separate from the staff pool.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'superez_api_runtime') THEN
    GRANT SELECT (id, public_reference, received_at, status, destination_id)
      ON superez_leads.leads TO superez_api_runtime;
  END IF;
END $$;
GRANT SELECT,UPDATE(staff_seen,staff_typing,reminder) ON superez_leads.chat TO superez_admin_leads;
GRANT SELECT,INSERT ON superez_leads.chat_messages TO superez_admin_leads;
GRANT EXECUTE ON FUNCTION superez_leads.chat_agent(uuid) TO superez_admin_leads;
GRANT SELECT,INSERT,UPDATE,DELETE ON superez_leads.chat_templates TO superez_admin_leads;
GRANT SELECT,INSERT ON superez_leads.quotation_events, superez_leads.booking_events,
  superez_leads.quotation_internal, superez_leads.booking_internal TO superez_admin_leads;
COMMIT;
