-- 018_shared_product_media_v2.sql
-- Extends shared media_assets for PNG/JPEG/WebP images and MP4/WebM videos,
-- and enables Shared Product Media Manager RLS policies across all 10 product categories.

ALTER TABLE superez_catalog.media_assets
  DROP CONSTRAINT IF EXISTS media_assets_mime_check,
  DROP CONSTRAINT IF EXISTS media_assets_width_check,
  DROP CONSTRAINT IF EXISTS media_assets_height_check;

ALTER TABLE superez_catalog.media_assets
  ADD COLUMN IF NOT EXISTS duration_seconds integer CHECK (duration_seconds IS NULL OR duration_seconds >= 0),
  ADD CONSTRAINT media_assets_mime_check CHECK (
    mime IN ('image/png', 'image/jpeg', 'image/webp', 'video/mp4', 'video/webm')
  ),
  ADD CONSTRAINT media_assets_width_check CHECK (width >= 0),
  ADD CONSTRAINT media_assets_height_check CHECK (height >= 0);

-- Broaden product_media RLS policies to all 10 catalog categories (non-illustrative, non-archived for writes)
DROP POLICY IF EXISTS admin_tour_media_read ON superez_catalog.product_media;
DROP POLICY IF EXISTS admin_tour_media_edit ON superez_catalog.product_media;
DROP POLICY IF EXISTS admin_tour_media_detach ON superez_catalog.product_media;
DROP POLICY IF EXISTS admin_tour_video_add ON superez_catalog.product_media;
DROP POLICY IF EXISTS admin_tour_asset_add ON superez_catalog.product_media;

CREATE POLICY admin_shared_media_read ON superez_catalog.product_media FOR SELECT USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p
  WHERE p.id = product_id AND NOT p.illustrative
));

CREATE POLICY admin_shared_media_edit ON superez_catalog.product_media FOR UPDATE USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p
  WHERE p.id = product_id AND NOT p.illustrative AND p.publication <> 'archived'
));

CREATE POLICY admin_shared_media_detach ON superez_catalog.product_media FOR DELETE USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p
  WHERE p.id = product_id AND NOT p.illustrative AND p.publication <> 'archived'
));

CREATE POLICY admin_shared_video_add ON superez_catalog.product_media FOR INSERT WITH CHECK (
  kind = 'video' AND EXISTS (
    SELECT 1 FROM superez_catalog.products p
    WHERE p.id = product_id AND NOT p.illustrative AND p.publication <> 'archived'
  )
);

CREATE POLICY admin_shared_asset_add ON superez_catalog.product_media FOR INSERT WITH CHECK (
  kind = 'image' AND asset_id IS NOT NULL AND url = '/api/v1/catalog/media/' || asset_id AND EXISTS (
    SELECT 1 FROM superez_catalog.products p
    WHERE p.id = product_id AND NOT p.illustrative AND p.publication <> 'archived'
  )
);
