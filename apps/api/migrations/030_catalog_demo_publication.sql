CREATE TABLE superez_catalog.demo_publication_approvals (
  product_id uuid PRIMARY KEY REFERENCES superez_catalog.products(id),
  revision integer NOT NULL CHECK (revision > 0),
  cover_url text NOT NULL CHECK (cover_url ~ '^/api/v1/catalog/media/[a-f0-9]{64}$'),
  credit text NOT NULL CHECK (length(btrim(credit)) > 0),
  source_url text CHECK (source_url ~ '^https://'),
  license_url text CHECK (license_url ~ '^https://'),
  changes text,
  approved_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((source_url IS NULL) = (license_url IS NULL))
);

CREATE OR REPLACE VIEW superez_catalog.preview_products WITH (security_barrier=true) AS
SELECT projection.*, NULL::jsonb AS demo_cover_credit
FROM superez_catalog.product_projection projection WHERE projection.illustrative;

REVOKE ALL ON superez_catalog.demo_publication_approvals FROM PUBLIC;

CREATE OR REPLACE VIEW superez_catalog.published_products WITH (security_barrier=true) AS
SELECT projection.*,
  CASE WHEN approval.product_id IS NOT NULL THEN jsonb_strip_nulls(jsonb_build_object(
    'credit', approval.credit, 'sourceUrl', approval.source_url,
    'licenseUrl', approval.license_url, 'changes', approval.changes
  )) END AS demo_cover_credit
FROM superez_catalog.product_projection projection
LEFT JOIN superez_catalog.demo_publication_approvals approval
  ON projection.illustrative AND approval.product_id = projection.id
  AND approval.revision = projection.revision AND approval.cover_url = projection.cover_url
WHERE NOT projection.illustrative OR (
  approval.product_id IS NOT NULL AND projection.destination_ids = ARRAY['da-nang']::text[]
  AND projection.sales_status = 'closed' AND projection.price_mode = 'quote-only'
  AND projection.price_amount IS NULL
  AND NOT EXISTS (
    SELECT 1 FROM jsonb_array_elements(projection.media) image
    WHERE image->>'kind' IS DISTINCT FROM 'image'
      OR image->>'url' IS DISTINCT FROM approval.cover_url
  )
  AND projection.itinerary = '[]'::jsonb
  AND strpos(projection.overview_ko, '/api/v1/catalog/media/') = 0
  AND strpos(projection.overview_vi, '/api/v1/catalog/media/') = 0
  AND EXISTS (SELECT 1 FROM superez_catalog.media_assets asset
    WHERE asset.id = right(approval.cover_url, 64))
);
