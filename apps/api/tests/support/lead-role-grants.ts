import type { Pool } from 'pg';

export async function grantManagedLeadRuntime(owner:Pool,name:string) {
  if(!/^(?:superez_(?:dev|test)_admin_leads_runtime|sez_it_[a-f0-9]{16}_leads)$/.test(name))throw Error('Unapproved runtime role');
  await owner.query(`
    GRANT USAGE ON SCHEMA superez_leads,superez_admin TO ${name};
    GRANT SELECT(status,destination_id) ON superez_leads.leads TO ${name};
    GRANT SELECT,UPDATE(staff_seen,staff_typing,reminder) ON superez_leads.chat TO ${name};
    GRANT SELECT,INSERT ON superez_leads.chat_messages TO ${name};
    GRANT SELECT,INSERT ON superez_leads.booking_events,superez_leads.booking_internal,superez_leads.quotation_events,superez_leads.quotation_internal TO ${name};
    GRANT EXECUTE ON FUNCTION superez_leads.chat_agent(uuid) TO ${name};
    GRANT SELECT,INSERT,UPDATE,DELETE ON superez_leads.chat_templates TO ${name};
    GRANT SELECT (id,role,status,credential_generation) ON superez_admin.employees TO ${name};
    GRANT SELECT (id,employee_id,token_digest,restricted,credential_generation,revoked_at,idle_until,absolute_until)
      ON superez_admin.employee_sessions TO ${name};
    GRANT SELECT (id,public_reference,status,destination_id,assignee_id,record_version,received_at,updated_at,closed_at,
      closure_reason,departure_date,duration_days,adults,children,locale,itinerary_id,closure_previous_status,preferences,source,entry_route)
      ON superez_leads.leads TO ${name};
    GRANT UPDATE (assignee_id,status,closure_reason,closure_previous_status,closed_at,closed_by,closure_explanation,updated_at,record_version)
      ON superez_leads.leads TO ${name};
    GRANT SELECT ON superez_leads.lead_private,superez_leads.consent_receipts TO ${name};
    GRANT SELECT,INSERT ON superez_leads.lead_activity,superez_admin.lead_notes TO ${name};
    GRANT USAGE ON SEQUENCE superez_leads.lead_activity_id_seq TO ${name};
    GRANT INSERT ON superez_admin.lead_security_audit TO ${name};
    GRANT SELECT ON superez_leads.notification_outbox TO ${name};
    GRANT INSERT (lead_id,event_type,event_version,event_key,actor_id,previous_recipient_id,assigned_recipient_id),
      UPDATE (status,attempt_count,next_attempt_at,last_error_code)
      ON superez_leads.notification_outbox TO ${name};
    GRANT USAGE ON SEQUENCE superez_leads.notification_outbox_id_seq TO ${name};
    GRANT SELECT,INSERT,UPDATE (read_at) ON superez_admin.notifications TO ${name};
  `);
}
