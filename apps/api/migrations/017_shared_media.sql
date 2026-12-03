CREATE TABLE superez_catalog.media_assets (
  id text PRIMARY KEY CHECK (id ~ '^[a-f0-9]{64}$'),
  filename text NOT NULL CHECK (char_length(filename) BETWEEN 1 AND 180),
  mime text NOT NULL CHECK (mime = 'image/png'),
  byte_size integer NOT NULL CHECK (byte_size > 0),
  width integer NOT NULL CHECK (width > 0),
  height integer NOT NULL CHECK (height > 0),
  created_by uuid NOT NULL REFERENCES superez_admin.employees(id),
  created_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON superez_catalog.media_assets FROM PUBLIC;

ALTER DOMAIN superez_catalog.media_url DROP CONSTRAINT media_url_check;
ALTER DOMAIN superez_catalog.media_url ADD CONSTRAINT media_url_check CHECK (
  char_length(VALUE) <= 2048 AND VALUE !~ '[[:space:]<>"\\]' AND
  (VALUE ~ '^/assets/[A-Za-z0-9/_%.-]+$' OR VALUE ~ '^https://[A-Za-z0-9.-]+/[A-Za-z0-9/?&=_.%+-]+$'
    OR VALUE ~ '^/api/v1/catalog/media/[a-f0-9]{64}$')
  AND VALUE !~ '(^|/)\.\.(/|$)'
);
ALTER TABLE superez_catalog.product_media ADD COLUMN asset_id text REFERENCES superez_catalog.media_assets(id);
CREATE UNIQUE INDEX unique_product_asset ON superez_catalog.product_media(product_id,asset_id) WHERE asset_id IS NOT NULL;
CREATE POLICY admin_tour_asset_add ON superez_catalog.product_media FOR INSERT WITH CHECK (
  kind='image' AND asset_id IS NOT NULL AND url='/api/v1/catalog/media/'||asset_id AND EXISTS (
    SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND NOT p.illustrative
      AND p.category_id='private-tours' AND p.publication<>'archived'
  )
);
