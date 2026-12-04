ALTER TABLE superez_catalog.products
  ADD COLUMN includes_hoi_an boolean NOT NULL DEFAULT false,
  ADD CONSTRAINT hoi_an_requires_da_nang CHECK (
    NOT includes_hoi_an OR (category_id='private-tours' AND primary_destination_id='da-nang')
  );

CREATE VIEW superez_catalog.published_tour_secondary_destinations WITH (security_barrier=true) AS
SELECT p.id, ARRAY['hoi-an']::text[] AS destination_ids
FROM superez_catalog.products p
JOIN superez_catalog.published_products published ON published.id=p.id
WHERE p.includes_hoi_an;

REVOKE ALL ON superez_catalog.published_tour_secondary_destinations FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname='superez_api_runtime') THEN
    GRANT SELECT (includes_hoi_an), INSERT (includes_hoi_an), UPDATE (includes_hoi_an)
      ON superez_catalog.products TO superez_api_runtime;
    GRANT SELECT ON superez_catalog.published_tour_secondary_destinations TO superez_api_runtime;
  END IF;
END $$;
