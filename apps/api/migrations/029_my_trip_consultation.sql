ALTER TABLE superez_leads.leads
  DROP CONSTRAINT leads_schema_version_check,
  ADD CONSTRAINT leads_schema_version_check CHECK (schema_version IN (1, 2));
