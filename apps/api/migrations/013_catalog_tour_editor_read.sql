CREATE POLICY admin_tour_live_content_read ON superez_catalog.product_content FOR SELECT
USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p
  WHERE p.id=product_id AND NOT p.illustrative AND p.category_id='private-tours'
    AND p.publication IN ('published','unpublished')
));
