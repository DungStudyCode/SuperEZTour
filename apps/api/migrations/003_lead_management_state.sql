ALTER TABLE superez_leads.leads
  ADD COLUMN closure_previous_status text,
  ADD COLUMN closed_at timestamptz,
  ADD COLUMN closed_by uuid,
  ADD COLUMN closure_explanation text,
  ADD CONSTRAINT leads_assignee_employee_fk FOREIGN KEY (assignee_id) REFERENCES superez_admin.employees(id),
  ADD CONSTRAINT leads_closed_by_employee_fk FOREIGN KEY (closed_by) REFERENCES superez_admin.employees(id),
  ADD CONSTRAINT leads_closure_snapshot_check CHECK (
    (closure_previous_status IS NULL AND closed_at IS NULL AND closed_by IS NULL AND closure_explanation IS NULL)
    OR (status='CLOSED' AND closure_previous_status IS NOT NULL
      AND closure_previous_status IN ('NEW','CONTACTED','CONSULTING','QUOTED','CONFIRMED')
      AND closed_at IS NOT NULL AND closed_by IS NOT NULL
      AND closure_reason IN ('CUSTOMER_CANCELLED','NO_RESPONSE','NOT_INTERESTED','DUPLICATE','INVALID_REQUEST','SPAM','OTHER')
      AND (closure_reason <> 'OTHER' OR closure_explanation IS NOT NULL)
      AND (closure_explanation IS NULL OR char_length(closure_explanation) BETWEEN 1 AND 500))
  );
