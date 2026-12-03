ALTER TABLE superez_catalog.product_media
  ADD COLUMN caption_ko superez_catalog.copy,
  ADD COLUMN caption_vi superez_catalog.copy;

ALTER TABLE superez_catalog.product_media ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_tour_media_read ON superez_catalog.product_media FOR SELECT USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND NOT p.illustrative AND p.category_id='private-tours'
));
CREATE POLICY admin_tour_media_edit ON superez_catalog.product_media FOR UPDATE USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND NOT p.illustrative
    AND p.category_id='private-tours' AND p.publication<>'archived'
));
CREATE POLICY admin_tour_media_detach ON superez_catalog.product_media FOR DELETE USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND NOT p.illustrative
    AND p.category_id='private-tours' AND p.publication<>'archived'
));
CREATE POLICY admin_tour_video_add ON superez_catalog.product_media FOR INSERT WITH CHECK (kind='video' AND EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id=product_id AND NOT p.illustrative
    AND p.category_id='private-tours' AND p.publication<>'archived'
));
