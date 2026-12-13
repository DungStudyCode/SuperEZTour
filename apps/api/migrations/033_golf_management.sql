-- Internal editor document. Neither this table nor its financial fields join public views.
CREATE TABLE superez_catalog.golf_management (
 product_id uuid PRIMARY KEY REFERENCES superez_catalog.products(id),
 document jsonb NOT NULL CHECK(jsonb_typeof(document)='object')
);
REVOKE ALL ON superez_catalog.golf_management FROM PUBLIC;
ALTER TABLE superez_catalog.golf_management ENABLE ROW LEVEL SECURITY;
CREATE POLICY golf_product_insert ON superez_catalog.products FOR INSERT
 WITH CHECK(category_id='golf' AND NOT illustrative AND publication='draft');
CREATE POLICY golf_product_update ON superez_catalog.products FOR UPDATE
 USING(category_id='golf' AND NOT illustrative AND publication<>'archived')
 WITH CHECK(category_id='golf' AND NOT illustrative AND publication IN ('draft','published','unpublished'));
CREATE POLICY golf_editor ON superez_catalog.golf_management FOR ALL USING (
 EXISTS(SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id='golf' AND NOT p.illustrative));
CREATE POLICY golf_content ON superez_catalog.product_content FOR ALL USING (
 kind='section' AND heading_vi='golf-travel-v1' AND EXISTS(SELECT 1 FROM superez_catalog.products p
 WHERE p.id=product_id AND p.category_id='golf' AND NOT p.illustrative));
CREATE POLICY golf_gallery ON superez_catalog.product_media FOR ALL USING (
 kind='image' AND asset_id IS NOT NULL AND url='/api/v1/catalog/media/'||asset_id AND EXISTS(
 SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND p.category_id='golf' AND NOT p.illustrative));
DO $$ BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
  GRANT SELECT,INSERT,UPDATE ON superez_catalog.golf_management TO superez_api_runtime;
 END IF;
END $$;
-- Preserve existing identities, gallery references and prices, no update to products.
INSERT INTO superez_catalog.golf_management(product_id,document)
SELECT p.id,jsonb_build_object(
 'destination',p.primary_destination_id,'name',jsonb_build_object('ko',p.name_ko,'vi',p.name_vi),
 'summary',jsonb_build_object('ko',p.summary_ko,'vi',p.summary_vi),
 'overview',jsonb_build_object('ko',p.overview_ko,'vi',p.overview_vi),
 'course',c.body_vi::jsonb,
 'gallery',(SELECT jsonb_agg(jsonb_build_object('id',m.asset_id,'alt',jsonb_build_object('ko',m.alt_ko,'vi',m.alt_vi),
 'key',(c.body_vi::jsonb->'galleryAssetIds')->>m.position) ORDER BY m.position)
 FROM superez_catalog.product_media m WHERE m.product_id=p.id),
 'coverId',right(p.cover_url,64),
 'placements',coalesce((SELECT jsonb_agg(placement) FROM superez_catalog.product_placements WHERE product_id=p.id),'[]'::jsonb))
FROM superez_catalog.products p JOIN superez_catalog.product_content c ON c.product_id=p.id
WHERE p.category_id='golf' AND NOT p.illustrative AND c.kind='section' AND c.heading_vi='golf-travel-v1';
