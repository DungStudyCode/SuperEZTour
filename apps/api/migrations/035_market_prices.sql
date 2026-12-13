CREATE TABLE superez_catalog.market_prices (
 product_id uuid NOT NULL REFERENCES superez_catalog.products(id),
 package_key text NOT NULL DEFAULT '' CHECK(length(package_key)<=80),
 method text NOT NULL DEFAULT 'manual' CHECK(method IN ('manual','automatic')),
 manual_krw integer CHECK(manual_krw>0),
 cost_vnd integer CHECK(cost_vnd>=0),
 version integer NOT NULL DEFAULT 1 CHECK(version>0),
 actor_id uuid,
 updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 PRIMARY KEY(product_id,package_key),
 CHECK(method='automatic' OR manual_krw IS NOT NULL)
);
REVOKE ALL ON superez_catalog.market_prices FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
  GRANT SELECT,INSERT,UPDATE ON superez_catalog.market_prices TO superez_api_runtime;
 END IF;
END $$;
-- Owner-approved Korean reference prices. Only seed matching existing packages.
INSERT INTO superez_catalog.market_prices(product_id,package_key,manual_krw)
SELECT g.product_id,s.key,s.krw
FROM superez_catalog.golf_management g
CROSS JOIN LATERAL jsonb_array_elements(g.document->'course'->'packages') p
JOIN (VALUES ('golf-18',2950000,169000),('golf-18-transfer',3450000,198000)) s(key,vnd,krw)
 ON p->>'key'=s.key AND (p->'price'->>'amount')::integer=s.vnd
WHERE g.product_id='b0eb1a5e-d9cf-47ad-a0d1-95a0db2574af';
