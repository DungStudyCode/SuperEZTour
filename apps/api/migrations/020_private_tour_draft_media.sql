-- Existing Catalog images can be linked to a newly duplicated tour draft.
-- The Admin copy operation selects these URLs from the source gallery.
CREATE POLICY admin_private_tour_legacy_image_link
  ON superez_catalog.product_media FOR INSERT
  WITH CHECK (
    kind = 'image' AND asset_id IS NULL
    AND (url LIKE '/assets/%' OR url LIKE 'https://%')
    AND EXISTS (
      SELECT 1 FROM superez_catalog.products p
      WHERE p.id = product_id AND p.category_id = 'private-tours'
        AND p.publication = 'draft' AND NOT p.illustrative
    )
  );
