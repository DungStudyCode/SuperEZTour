CREATE INDEX leads_keyset_recent ON superez_leads.leads(received_at DESC,id DESC);
CREATE INDEX leads_assignee_keyset_recent ON superez_leads.leads(assignee_id,received_at DESC,id DESC);
CREATE INDEX lead_notes_recent ON superez_admin.lead_notes(lead_id,created_at DESC,id DESC);
CREATE INDEX lead_security_audit_recent ON superez_admin.lead_security_audit(lead_id,created_at DESC);
