-- Catalog identity, publication, media, placements and audit stay on the shared product.
CREATE TABLE superez_catalog.honeymoon_management (
  product_id uuid PRIMARY KEY REFERENCES superez_catalog.products(id),
  original_gallery jsonb NOT NULL DEFAULT '[]'::jsonb,
  document jsonb NOT NULL CHECK (jsonb_typeof(document)='object')
);
REVOKE ALL ON superez_catalog.honeymoon_management FROM PUBLIC;
ALTER TABLE superez_catalog.honeymoon_management ENABLE ROW LEVEL SECURITY;
CREATE POLICY honeymoon_editor ON superez_catalog.honeymoon_management FOR ALL USING (
  EXISTS (SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id
    AND p.category_id IN ('experiences','private-tours') AND NOT p.illustrative AND p.slug LIKE '%honeymoon%'));
CREATE POLICY honeymoon_placement ON superez_catalog.product_placements FOR ALL USING (
  placement IN ('marketplace','destination') AND EXISTS (SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id
    AND p.category_id='private-tours' AND NOT p.illustrative AND p.slug ~ '(^|-)honeymoon(-|$)'));
DO $$ BEGIN
 IF EXISTS (SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
   GRANT SELECT,INSERT,UPDATE ON superez_catalog.honeymoon_management TO superez_api_runtime;
 END IF;
END $$;
