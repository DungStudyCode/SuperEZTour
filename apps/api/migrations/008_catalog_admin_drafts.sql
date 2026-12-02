-- Incomplete drafts share the existing Catalog identity. Published rows still
-- require the complete customer projection used by migration 007.
ALTER TABLE superez_catalog.products
  ALTER COLUMN name_ko DROP NOT NULL,
  ALTER COLUMN name_vi DROP NOT NULL,
  ALTER COLUMN summary_ko DROP NOT NULL,
  ALTER COLUMN summary_vi DROP NOT NULL,
  ALTER COLUMN overview_ko DROP NOT NULL,
  ALTER COLUMN overview_vi DROP NOT NULL,
  ALTER COLUMN cover_url DROP NOT NULL,
  ALTER COLUMN cover_alt_ko DROP NOT NULL,
  ALTER COLUMN cover_alt_vi DROP NOT NULL,
  ALTER COLUMN price_mode DROP NOT NULL,
  ADD CONSTRAINT complete_published_catalog_product CHECK (
    publication <> 'published' OR (
      name_ko IS NOT NULL AND name_vi IS NOT NULL AND summary_ko IS NOT NULL AND summary_vi IS NOT NULL
      AND overview_ko IS NOT NULL AND overview_vi IS NOT NULL AND cover_url IS NOT NULL
      AND cover_alt_ko IS NOT NULL AND cover_alt_vi IS NOT NULL AND price_mode IS NOT NULL
    )
  ),
  ADD CONSTRAINT catalog_missing_price_is_empty CHECK (
    price_mode IS NOT NULL OR (price_amount IS NULL AND price_unit IS NULL AND price_group_size IS NULL)
  );

CREATE TABLE superez_catalog.admin_product_audit (
  product_id uuid NOT NULL REFERENCES superez_catalog.products(id),
  revision integer NOT NULL CHECK (revision >= 1),
  actor_id uuid NOT NULL REFERENCES superez_admin.employees(id),
  action text NOT NULL CHECK (action IN ('created','updated','archived')),
  recorded_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  PRIMARY KEY (product_id,revision)
);
REVOKE ALL ON superez_catalog.admin_product_audit FROM PUBLIC;

ALTER TABLE superez_catalog.products ENABLE ROW LEVEL SECURITY;
CREATE POLICY admin_draft_read ON superez_catalog.products FOR SELECT USING (
  NOT illustrative AND first_published_at IS NULL AND publication IN ('draft','archived')
  AND category_id IN ('private-tours','accommodation')
);
CREATE POLICY admin_draft_create ON superez_catalog.products FOR INSERT WITH CHECK (
  NOT illustrative AND first_published_at IS NULL AND publication = 'draft'
  AND category_id IN ('private-tours','accommodation')
);
CREATE POLICY admin_draft_update ON superez_catalog.products FOR UPDATE USING (
  NOT illustrative AND first_published_at IS NULL AND publication = 'draft'
  AND category_id IN ('private-tours','accommodation')
) WITH CHECK (
  NOT illustrative AND first_published_at IS NULL AND publication IN ('draft','archived')
  AND category_id IN ('private-tours','accommodation')
);
