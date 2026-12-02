-- Permit Admin Portal publish/unpublish/edit transitions on verified business products.
-- Preserves all CHECK constraints from 007 and 008 (complete bilingual copy, valid pricing, non-illustrative).
ALTER TABLE superez_catalog.admin_product_audit
  DROP CONSTRAINT IF EXISTS admin_product_audit_action_check,
  ADD CONSTRAINT admin_product_audit_action_check
    CHECK (action IN ('created','updated','archived','published','unpublished'));

CREATE POLICY admin_product_publish_update ON superez_catalog.products
  FOR UPDATE
  USING (NOT illustrative AND publication IN ('draft','published','unpublished'))
  WITH CHECK (NOT illustrative AND publication IN ('draft','published','unpublished','archived'));
