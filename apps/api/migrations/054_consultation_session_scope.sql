-- Runtime already has column grants on id/status and the two link IDs.
-- Set both scopes locally, only after session authentication and a fresh lead insert.
CREATE POLICY api_consultation_account ON superez_customer.accounts FOR SELECT
  USING (current_user = 'superez_api_runtime'
    AND status = 'active'
    AND id = NULLIF(current_setting('superez.intake_customer', true), '')::uuid);

CREATE POLICY api_consultation_link ON superez_customer.consultations FOR INSERT
  WITH CHECK (current_user = 'superez_api_runtime'
    AND customer_id = NULLIF(current_setting('superez.intake_customer', true), '')::uuid
    AND lead_id = NULLIF(current_setting('superez.intake_lead', true), '')::uuid
    AND EXISTS (SELECT 1 FROM superez_customer.accounts a
                WHERE a.id = customer_id AND a.status = 'active'));
