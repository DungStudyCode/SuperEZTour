-- Keep the existing draft permissions and allow Admin edits to content on
-- previously published private tours. Archived and illustrative rows stay read-only.
CREATE POLICY admin_tour_live_content_insert ON superez_catalog.product_content FOR INSERT
WITH CHECK (EXISTS (
  SELECT 1 FROM superez_catalog.products p
  WHERE p.id = product_id AND NOT p.illustrative AND p.category_id = 'private-tours'
    AND p.publication IN ('published','unpublished')
));

CREATE POLICY admin_tour_live_content_delete ON superez_catalog.product_content FOR DELETE
USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p
  WHERE p.id = product_id AND NOT p.illustrative AND p.category_id = 'private-tours'
    AND p.publication IN ('published','unpublished')
));
