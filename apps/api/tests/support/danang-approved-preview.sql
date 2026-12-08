-- Staged Shared Catalog change. Promote through the coordinated migration release.
-- This file does not insert or publish Catalog records.
CREATE VIEW superez_catalog.admin_approved_draft_preview WITH (security_barrier=true) AS
SELECT p.id, p.primary_destination_id AS destination_id, placement.position,
  jsonb_build_object(
    'id',p.id,'slug',p.slug,'categoryId',p.category_id,'revision',p.revision,
    'destinationIds',jsonb_build_array(p.primary_destination_id),
    'name',jsonb_build_object('ko',p.name_ko,'vi',p.name_vi),
    'summary',jsonb_build_object('ko',p.summary_ko,'vi',p.summary_vi),
    'overview',jsonb_build_object('ko',p.overview_ko,'vi',p.overview_vi),
    'cover',jsonb_build_object(
      'url',CASE WHEN asset.id IS NOT NULL THEN '/api/v1/admin/catalog/media/'||asset.id END,
      'alt',jsonb_build_object('ko',p.cover_alt_ko,'vi',p.cover_alt_vi)),
    'content',coalesce(blocks.content,'[]'::jsonb),
    'serviceFormat',p.service_format,'styles','[]'::jsonb,
    'publication','draft','salesStatus','closed','illustrative',true,
    'price',jsonb_build_object('mode','quote-only','currency',p.price_currency,'amount',NULL,'unit',NULL)
  ) AS product
FROM superez_catalog.products p
JOIN superez_catalog.visible_categories category ON category.id=p.category_id
JOIN superez_catalog.product_source_review review ON review.product_id=p.id
  AND review.source_key='po:danang-catalog-demo:'||p.id::text
JOIN superez_catalog.product_placements placement ON placement.product_id=p.id AND placement.placement='destination'
LEFT JOIN superez_catalog.media_assets asset ON p.cover_url='/api/v1/catalog/media/'||asset.id
  AND EXISTS (SELECT 1 FROM superez_catalog.product_media media WHERE media.product_id=p.id AND media.asset_id=asset.id)
LEFT JOIN LATERAL (
  SELECT jsonb_agg(jsonb_build_object('id',c.id,'kind',c.kind,
    'body',jsonb_build_object('ko',c.body_ko,'vi',c.body_vi)) ORDER BY c.position) AS content
  FROM superez_catalog.product_content c WHERE c.product_id=p.id AND c.kind='highlight'
) blocks ON true
WHERE p.illustrative AND p.publication='draft' AND p.sales_status='closed'
  AND p.price_mode='quote-only' AND p.price_amount IS NULL
  AND p.primary_destination_id='da-nang';

REVOKE ALL ON superez_catalog.admin_approved_draft_preview FROM PUBLIC;

CREATE FUNCTION superez_catalog.update_approved_draft_preview(
  product_id uuid, expected_revision integer, actor uuid, copy jsonb
) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $update$
DECLARE next_revision integer;
BEGIN
  UPDATE superez_catalog.products p
  SET name_ko=copy->>'nameKo',name_vi=copy->>'nameVi',
      summary_ko=copy->>'summaryKo',summary_vi=copy->>'summaryVi',
      overview_ko=copy->>'overviewKo',overview_vi=copy->>'overviewVi'
  WHERE p.id=product_id AND p.revision=expected_revision
    AND p.illustrative AND p.publication='draft' AND p.sales_status='closed'
    AND EXISTS(SELECT 1 FROM superez_catalog.admin_approved_draft_preview v WHERE v.id=p.id)
  RETURNING p.revision INTO next_revision;
  IF NOT FOUND THEN RETURN false; END IF;
  INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
    VALUES(product_id,next_revision,actor,'updated');
  RETURN true;
END
$update$;
REVOKE ALL ON FUNCTION superez_catalog.update_approved_draft_preview(uuid,integer,uuid,jsonb) FROM PUBLIC;
DO $grant$
BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
    GRANT SELECT ON superez_catalog.admin_approved_draft_preview TO superez_api_runtime;
    GRANT EXECUTE ON FUNCTION superez_catalog.update_approved_draft_preview(uuid,integer,uuid,jsonb) TO superez_api_runtime;
  END IF;
END $grant$;
