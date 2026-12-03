-- 019_shared_product_rich_content.sql
-- Enables sanitized Rich Text HTML in products.overview_ko / overview_vi
-- while preserving 100% backward compatibility with existing plain-text overviews.

CREATE DOMAIN superez_catalog.rich_copy AS text CHECK (
  btrim(VALUE) <> ''
  AND char_length(VALUE) <= 40000
  AND VALUE !~* '<\s*(script|iframe|object|embed|style|form|input|svg|math|base|meta|link)\b'
  AND VALUE !~* '\bon[a-z]+\s*='
  AND VALUE !~* 'javascript:'
);

DROP VIEW IF EXISTS superez_catalog.published_products;
DROP VIEW IF EXISTS superez_catalog.preview_products;
DROP VIEW IF EXISTS superez_catalog.product_projection;

ALTER TABLE superez_catalog.products
  ALTER COLUMN overview_ko TYPE superez_catalog.rich_copy,
  ALTER COLUMN overview_vi TYPE superez_catalog.rich_copy;

CREATE VIEW superez_catalog.product_projection AS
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
  p.price_currency
FROM superez_catalog.products p JOIN superez_catalog.visible_categories c ON c.id=p.category_id
WHERE p.publication='published';

CREATE VIEW superez_catalog.published_products WITH (security_barrier=true) AS
SELECT * FROM superez_catalog.product_projection WHERE NOT illustrative;

CREATE VIEW superez_catalog.preview_products WITH (security_barrier=true) AS
SELECT * FROM superez_catalog.product_projection WHERE illustrative;

REVOKE ALL ON superez_catalog.product_projection, superez_catalog.published_products, superez_catalog.preview_products FROM PUBLIC;
