-- G3 only, after verification of the 001–027 prefix and the active runtime identity.
-- Use the migrator session for the intended canonical database.
BEGIN;

DO $$
BEGIN
  IF current_database() <> 'postgres'
    OR (pg_control_system()).system_identifier::text <> '7709921036448056681'
    OR current_user <> 'superez_migrator'
    OR (SELECT count(*) FROM superez_leads.migration_history) <> 27
    OR (SELECT max(name) FROM superez_leads.migration_history) <> '027_accommodation_wave01_metadata.sql'
    OR NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'superez_api_runtime' AND NOT rolsuper AND NOT rolbypassrls)
  THEN
    RAISE EXCEPTION 'Unexpected target, migration prefix or runtime role';
  END IF;
END $$;

GRANT SELECT, INSERT, UPDATE ON superez_catalog.accommodation_profiles TO superez_api_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON superez_catalog.accommodation_rooms TO superez_api_runtime;

COMMIT;
