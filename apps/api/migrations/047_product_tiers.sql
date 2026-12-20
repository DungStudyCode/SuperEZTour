-- Package tiers live on the existing package documents and pricing configuration.
ALTER TABLE superez_catalog.products ADD COLUMN product_tier text
  CHECK (product_tier IN ('COMFORT','PREMIUM','SIGNATURE'));
DO $$
BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
  GRANT SELECT(product_tier),INSERT(product_tier),UPDATE(product_tier)
    ON superez_catalog.products TO superez_api_runtime;
 END IF;
END $$;
