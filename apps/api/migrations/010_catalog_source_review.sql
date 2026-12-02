CREATE TABLE superez_catalog.product_source_review (
  product_id uuid PRIMARY KEY REFERENCES superez_catalog.products(id),
  source_key text NOT NULL UNIQUE,
  source_snapshot jsonb NOT NULL,
  imported_at timestamptz NOT NULL DEFAULT now()
);
REVOKE ALL ON superez_catalog.product_source_review FROM PUBLIC;
