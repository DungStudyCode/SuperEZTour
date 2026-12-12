-- Apply as migration owner only after independent release approval and role provisioning.
GRANT USAGE ON SCHEMA superez_customer TO superez_customer_runtime;
GRANT SELECT,INSERT,UPDATE ON superez_customer.accounts TO superez_customer_runtime;
GRANT SELECT,INSERT,DELETE ON superez_customer.identities,superez_customer.challenges,superez_customer.trip_imports TO superez_customer_runtime;
GRANT SELECT,INSERT,UPDATE,DELETE ON superez_customer.sessions,superez_customer.trips,superez_customer.login_attempts TO superez_customer_runtime;
GRANT SELECT,INSERT ON superez_customer.activity,superez_customer.consents TO superez_customer_runtime;
GRANT SELECT ON superez_customer.consultations TO superez_customer_runtime;
GRANT USAGE ON SCHEMA superez_leads TO superez_customer_runtime;
GRANT SELECT(id,public_reference,received_at,destination_id,status) ON superez_leads.leads TO superez_customer_runtime;
DO $$
BEGIN
  IF to_regrole('superez_consultation_runtime') IS NOT NULL THEN
    GRANT USAGE ON SCHEMA superez_customer TO superez_consultation_runtime;
    GRANT SELECT(id,status) ON superez_customer.accounts TO superez_consultation_runtime;
    GRANT INSERT ON superez_customer.consultations TO superez_consultation_runtime;
  END IF;
END $$;
GRANT SELECT,INSERT,UPDATE,DELETE ON superez_customer.delivery,superez_customer.retired_avatars TO superez_customer_runtime;
