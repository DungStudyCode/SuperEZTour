-- Reuse the protected itinerary storage. The original private tour policy stays intact.
CREATE POLICY admin_cruise_itinerary ON superez_catalog.private_tour_itinerary
FOR ALL USING (EXISTS (
  SELECT FROM superez_catalog.products p
  WHERE p.id = product_id AND NOT p.illustrative AND p.category_id = 'cruises'
)) WITH CHECK (EXISTS (
  SELECT FROM superez_catalog.products p
  WHERE p.id = product_id AND NOT p.illustrative AND p.category_id = 'cruises'
    AND p.publication <> 'archived'
));
