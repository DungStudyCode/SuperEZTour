-- 021_private_tour_classification.sql
-- Additive fields for Private Tour Classification & multi-surface sync.
-- Preserves all existing records without inferring unconfirmed values.

ALTER TABLE superez_catalog.products
  ADD COLUMN IF NOT EXISTS duration_nights smallint CHECK (duration_nights BETWEEN 0 AND 30),
  ADD COLUMN IF NOT EXISTS service_mode text CHECK (service_mode IN ('package', 'land-tour', 'custom')),
  ADD COLUMN IF NOT EXISTS product_code text CHECK (btrim(product_code) <> '' AND product_code ~ '^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$');

CREATE UNIQUE INDEX IF NOT EXISTS catalog_product_code_unique
  ON superez_catalog.products (lower(product_code))
  WHERE product_code IS NOT NULL;

ALTER TABLE superez_catalog.product_styles
  DROP CONSTRAINT IF EXISTS product_styles_style_check;

ALTER TABLE superez_catalog.product_styles
  ADD CONSTRAINT product_styles_style_check
  CHECK (style IN ('family','couple','wellness','culture','discovery','luxury','food','golf','honeymoon','nature','outdoor'));

CREATE OR REPLACE VIEW superez_catalog.product_projection AS
SELECT p.id,p.slug,p.category_id,p.name_ko,p.name_vi,p.summary_ko,p.summary_vi,p.overview_ko,p.overview_vi,
  p.cover_url,p.cover_alt_ko,p.cover_alt_vi,p.service_format,p.duration_minutes,
  p.price_mode,p.price_amount,p.price_unit,p.price_group_size,p.sales_status,p.illustrative,p.display_order,
  p.revision,p.updated_at,
  ARRAY(SELECT id FROM (
    SELECT p.primary_destination_id::text AS id UNION
    SELECT d.destination_id::text FROM superez_catalog.product_destinations d WHERE d.product_id=p.id
  ) destinations ORDER BY id) AS destination_ids,
  ARRAY(SELECT style FROM superez_catalog.product_styles s WHERE s.product_id=p.id ORDER BY style) AS styles,
  COALESCE((SELECT jsonb_agg(jsonb_build_object('id',m.id,'kind',m.kind,'url',m.url,'alt',jsonb_build_object('ko',m.alt_ko,'vi',m.alt_vi))
    ORDER BY m.position) FROM superez_catalog.product_media m WHERE m.product_id=p.id),'[]') AS media,
  COALESCE((SELECT jsonb_agg(jsonb_build_object('id',c.id,'kind',c.kind,
    'heading',CASE WHEN c.heading_ko IS NOT NULL THEN jsonb_build_object('ko',c.heading_ko,'vi',c.heading_vi) END,
    'body',jsonb_build_object('ko',c.body_ko,'vi',c.body_vi)) ORDER BY c.kind,c.position)
    FROM superez_catalog.product_content c WHERE c.product_id=p.id),'[]') AS content,
  COALESCE((SELECT jsonb_object_agg(n.placement,n.position) FROM superez_catalog.product_placements n WHERE n.product_id=p.id),'{}') AS placements,
  ARRAY(SELECT r.related_id FROM superez_catalog.related_products r WHERE r.product_id=p.id ORDER BY r.position) AS related_ids,
  p.price_currency,
  p.duration_nights,
  p.service_mode,
  p.product_code,
  (SELECT (ptp.configuration->>'minGuests')::int FROM superez_catalog.private_tour_pricing ptp WHERE ptp.product_id=p.id) AS min_guests,
  (SELECT (ptp.configuration->>'maxGuests')::int FROM superez_catalog.private_tour_pricing ptp WHERE ptp.product_id=p.id) AS max_guests
FROM superez_catalog.products p JOIN superez_catalog.visible_categories c ON c.id=p.category_id
WHERE p.publication='published';

CREATE OR REPLACE VIEW superez_catalog.published_products WITH (security_barrier=true) AS
SELECT * FROM superez_catalog.product_projection WHERE NOT illustrative;
CREATE OR REPLACE VIEW superez_catalog.preview_products WITH (security_barrier=true) AS
SELECT * FROM superez_catalog.product_projection WHERE illustrative;
