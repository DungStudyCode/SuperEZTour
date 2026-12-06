CREATE TABLE superez_catalog.accommodation_profiles (
  product_id uuid PRIMARY KEY REFERENCES superez_catalog.products(id),
  profile jsonb NOT NULL CHECK (jsonb_typeof(profile) = 'object')
);

CREATE TABLE superez_catalog.accommodation_rooms (
  product_id uuid NOT NULL REFERENCES superez_catalog.accommodation_profiles(product_id),
  id uuid NOT NULL,
  position integer NOT NULL CHECK (position >= 0),
  details jsonb NOT NULL CHECK (jsonb_typeof(details) = 'object'),
  PRIMARY KEY (product_id, id)
);

ALTER TABLE superez_catalog.accommodation_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE superez_catalog.accommodation_rooms ENABLE ROW LEVEL SECURITY;

CREATE POLICY accommodation_profile_admin ON superez_catalog.accommodation_profiles
  USING (EXISTS (SELECT 1 FROM superez_catalog.products p
    WHERE p.id = product_id AND p.category_id = 'accommodation' AND NOT p.illustrative))
  WITH CHECK (EXISTS (SELECT 1 FROM superez_catalog.products p
    WHERE p.id = product_id AND p.category_id = 'accommodation' AND NOT p.illustrative AND p.publication <> 'archived'));

CREATE POLICY accommodation_room_admin ON superez_catalog.accommodation_rooms
  USING (EXISTS (SELECT 1 FROM superez_catalog.accommodation_profiles a WHERE a.product_id = accommodation_rooms.product_id));

CREATE POLICY accommodation_content_admin ON superez_catalog.product_content
  USING (EXISTS (SELECT 1 FROM superez_catalog.products p
    WHERE p.id = product_id AND p.category_id = 'accommodation' AND NOT p.illustrative))
  WITH CHECK (EXISTS (SELECT 1 FROM superez_catalog.products p
    WHERE p.id = product_id AND p.category_id = 'accommodation' AND NOT p.illustrative AND p.publication <> 'archived'));
