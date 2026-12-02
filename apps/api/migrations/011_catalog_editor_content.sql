ALTER TABLE superez_catalog.product_content ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_editor_content_read ON superez_catalog.product_content FOR SELECT
USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id = product_id AND NOT p.illustrative
    AND p.publication IN ('draft','archived') AND p.first_published_at IS NULL
    AND p.category_id IN ('private-tours','accommodation')
));
CREATE POLICY admin_editor_content_insert ON superez_catalog.product_content FOR INSERT WITH CHECK (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id = product_id AND NOT p.illustrative
    AND p.publication = 'draft' AND p.first_published_at IS NULL
    AND p.category_id IN ('private-tours','accommodation')
));
CREATE POLICY admin_editor_content_delete ON superez_catalog.product_content FOR DELETE USING (EXISTS (
  SELECT 1 FROM superez_catalog.products p WHERE p.id = product_id AND NOT p.illustrative
    AND p.publication = 'draft' AND p.first_published_at IS NULL
    AND p.category_id IN ('private-tours','accommodation')
));
