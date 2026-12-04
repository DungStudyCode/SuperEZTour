CREATE VIEW superez_catalog.public_private_tour_pricing WITH (security_barrier=true) AS
SELECT p.slug, p.revision, jsonb_build_object(
  'mode', c.configuration->'mode',
  'currency', c.configuration->'currency',
  'minGuests', c.configuration->'minGuests',
  'maxGuests', c.configuration->'maxGuests',
  'fixed', c.configuration->'fixed',
  'groupAmount', c.configuration->'groupAmount',
  'tiers', c.configuration->'tiers',
  'childRules', COALESCE(c.configuration->'childRules','[]'::jsonb),
  'surcharges', COALESCE(c.configuration->'surcharges','[]'::jsonb),
  'packages', COALESCE(c.configuration->'packages','[]'::jsonb),
  'seasons', COALESCE(c.configuration->'seasons','[]'::jsonb),
  'notes', jsonb_build_object(
    'taxIncluded', c.configuration->'notes'->'taxIncluded',
    'conditionsVi', c.configuration->'notes'->'conditionsVi',
    'conditionsKo', c.configuration->'notes'->'conditionsKo'
  )
) AS configuration
FROM superez_catalog.published_products p
JOIN superez_catalog.private_tour_pricing c ON c.product_id=p.id
WHERE p.category_id='private-tours' AND p.sales_status IN ('open','inquiry');

REVOKE ALL ON superez_catalog.public_private_tour_pricing FROM PUBLIC;
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_catalog.pg_roles WHERE rolname='superez_api_runtime') THEN
    GRANT SELECT ON superez_catalog.public_private_tour_pricing TO superez_api_runtime;
  END IF;
END $$;
