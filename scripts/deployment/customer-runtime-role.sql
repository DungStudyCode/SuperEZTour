-- Run as role administrator at the approved gate. Provision login credentials separately.
DO $$
BEGIN
  IF to_regrole('superez_customer_runtime') IS NULL THEN
    CREATE ROLE superez_customer_runtime NOLOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS;
  END IF;
  IF EXISTS (SELECT FROM pg_roles WHERE rolname='superez_customer_runtime'
    AND (rolsuper OR rolcreatedb OR rolcreaterole OR rolreplication OR rolbypassrls))
    OR EXISTS (SELECT FROM pg_auth_members WHERE member=to_regrole('superez_customer_runtime')) THEN
    RAISE EXCEPTION 'Unexpected customer runtime privileges';
  END IF;
END $$;
