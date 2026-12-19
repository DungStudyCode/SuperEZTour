CREATE OR REPLACE VIEW superez_catalog.public_private_tour_pricing WITH (security_barrier=true) AS
SELECT p.slug, p.revision, jsonb_build_object(
  'referenceKrw', CASE WHEN p.price_currency='VND' AND m.method='manual' THEN m.manual_krw END,
  'referenceBase', p.price_amount,
  'mode', c.configuration->'mode',
  'currency', c.configuration->'currency',
  'minGuests', c.configuration->'minGuests',
  'maxGuests', c.configuration->'maxGuests',
  'fixedPrices', c.configuration->'fixedPrices',
  'groupPrices', c.configuration->'groupPrices',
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
LEFT JOIN superez_catalog.market_prices m ON m.product_id=p.id AND m.package_key=''
WHERE p.category_id='private-tours' AND p.sales_status IN ('open','inquiry');
