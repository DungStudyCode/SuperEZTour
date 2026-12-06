-- Extend the existing JSONB aggregate without changing legacy room fields or product revisions.
UPDATE superez_catalog.accommodation_profiles
SET profile = jsonb_set(profile, '{propertyAmenities}', '[]'::jsonb)
WHERE NOT profile ? 'propertyAmenities';

UPDATE superez_catalog.accommodation_rooms AS room
SET details = jsonb_set(room.details, '{coverMediaId}', COALESCE((
  SELECT item -> 'id'
  FROM jsonb_array_elements(COALESCE(room.details -> 'gallery', '[]'::jsonb)) AS item
  WHERE item ->> 'url' = room.details ->> 'coverUrl'
  LIMIT 1
), 'null'::jsonb))
WHERE NOT room.details ? 'coverMediaId';

