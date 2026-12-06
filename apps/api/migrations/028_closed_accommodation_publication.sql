ALTER TABLE superez_catalog.products
  DROP CONSTRAINT complete_published_catalog_product,
  ADD CONSTRAINT complete_published_catalog_product CHECK (
    publication <> 'published' OR (
      name_ko IS NOT NULL AND name_vi IS NOT NULL AND summary_ko IS NOT NULL AND summary_vi IS NOT NULL
      AND overview_ko IS NOT NULL AND overview_vi IS NOT NULL
      AND (
        (category_id = 'accommodation' AND sales_status = 'closed'
          AND (cover_url IS NULL OR (cover_alt_ko IS NOT NULL AND cover_alt_vi IS NOT NULL)))
        OR (cover_url IS NOT NULL AND cover_alt_ko IS NOT NULL AND cover_alt_vi IS NOT NULL AND price_mode IS NOT NULL)
      )
    )
  );

-- Public editorial data is selected explicitly. Draft and hidden rooms remain private.
CREATE VIEW superez_catalog.published_closed_accommodation WITH (security_barrier=true) AS
SELECT p.id, jsonb_build_object(
  'property', jsonb_build_object(
    'type', a.profile->'propertyType', 'starRating', a.profile->'starRating',
    'address', jsonb_build_object('ko', a.profile->'addressKo', 'vi', a.profile->'address'),
    'district', jsonb_build_object('ko', a.profile->'districtKo', 'vi', a.profile->'district'),
    'checkInTime', a.profile->'checkInTime', 'checkOutTime', a.profile->'checkOutTime',
    'childPolicy', jsonb_build_object('ko', a.profile->'childPolicyNoteKo', 'vi', a.profile->'childPolicyNote'),
    'extraBedPolicy', jsonb_build_object('ko', a.profile->'extraBedNoteKo', 'vi', a.profile->'extraBedNote'),
    'cancellationNote', jsonb_build_object('ko', a.profile->'cancellationNoteKo', 'vi', a.profile->'cancellationNote')
  ),
  'amenities', COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', item->'id', 'category', item->'category', 'condition', item->'condition', 'featured', item->'featured',
      'name', jsonb_build_object('ko', item->'nameKo', 'vi', item->'nameVi'),
      'note', jsonb_build_object('ko', item->'noteKo', 'vi', item->'noteVi')
    ) ORDER BY ordinal)
    FROM jsonb_array_elements(COALESCE(a.profile->'propertyAmenities', '[]'::jsonb)) WITH ORDINALITY AS entries(item, ordinal)
    WHERE item->>'selected' = 'true'
  ), '[]'::jsonb),
  'rooms', COALESCE((
    SELECT jsonb_agg(jsonb_build_object(
      'id', r.id, 'category', r.details->'category', 'unitType', r.details->'unitType',
      'name', jsonb_build_object('ko', r.details->'nameKo', 'vi', r.details->'nameVi'),
      'description', jsonb_build_object('ko', r.details->'descriptionKo', 'vi', r.details->'descriptionVi'),
      'view', jsonb_build_object('ko', r.details->'viewKo', 'vi', r.details->'viewVi'),
      'highlights', jsonb_build_object('ko', r.details->'highlightsKo', 'vi', r.details->'highlightsVi'),
      'area', jsonb_build_object('min', r.details->'areaSqm', 'max', r.details->'areaSqmMax'),
      'capacity', jsonb_build_object(
        'standardAdults', r.details->'standardAdults', 'maxAdults', r.details->'maxAdults',
        'maxChildren', r.details->'maxChildren', 'maxGuests', r.details->'maxGuests',
        'childAgeFrom', r.details->'childAgeFrom', 'childAgeTo', r.details->'childAgeTo'
      ),
      'beds', COALESCE((
        SELECT jsonb_agg(jsonb_build_object('type', bed->'type', 'quantity', bed->'quantity') ORDER BY ordinal)
        FROM jsonb_array_elements(COALESCE(r.details->'beds', '[]'::jsonb)) WITH ORDINALITY AS entries(bed, ordinal)
      ), '[]'::jsonb),
      'amenities', r.details->'amenities', 'featured', r.details->'featured',
      'policy', jsonb_build_object('ko', r.details->'roomPolicyKo', 'vi', r.details->'roomPolicyVi'),
      'extraBedPolicy', jsonb_build_object('ko', r.details->'extraBedPolicyKo', 'vi', r.details->'extraBedPolicyVi')
    ) ORDER BY r.position, r.id)
    FROM superez_catalog.accommodation_rooms r
    WHERE r.product_id = p.id AND r.details->>'status' = 'visible'
  ), '[]'::jsonb)
) AS accommodation
FROM superez_catalog.published_products p
JOIN superez_catalog.accommodation_profiles a ON a.product_id = p.id
WHERE p.category_id = 'accommodation' AND p.sales_status = 'closed' AND NOT p.illustrative;

REVOKE ALL ON superez_catalog.published_closed_accommodation FROM PUBLIC;
DO $$
DECLARE runtime_role text;
BEGIN
  FOREACH runtime_role IN ARRAY ARRAY['superez_api_runtime', 'superez_dev_runtime'] LOOP
    IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = runtime_role) THEN
      EXECUTE format('GRANT SELECT ON superez_catalog.published_closed_accommodation TO %I', runtime_role);
    END IF;
  END LOOP;
END $$;
