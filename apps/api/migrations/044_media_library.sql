CREATE TABLE superez_catalog.media_metadata (
 asset_id text PRIMARY KEY REFERENCES superez_catalog.media_assets(id),
 alt_vi text NOT NULL DEFAULT '', alt_ko text NOT NULL DEFAULT '',
 author text NOT NULL DEFAULT '', source text NOT NULL DEFAULT '', license text NOT NULL DEFAULT '',
 tags text NOT NULL DEFAULT '', destination text NOT NULL DEFAULT '', category text NOT NULL DEFAULT '',
 revision integer NOT NULL DEFAULT 1, removed_at timestamptz,
 updated_by uuid NOT NULL REFERENCES superez_admin.employees(id), updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE superez_catalog.media_placements (
 slot text PRIMARY KEY CHECK (slot ~ '^(homepage|website|destination:[a-z0-9-]+)$'),
 asset_id text REFERENCES superez_catalog.media_assets(id),
 revision integer NOT NULL DEFAULT 1, updated_by uuid NOT NULL REFERENCES superez_admin.employees(id)
);
CREATE INDEX media_created_idx ON superez_catalog.media_assets(created_at DESC,id);
CREATE INDEX media_placement_asset_idx ON superez_catalog.media_placements(asset_id);
-- Resolve legacy URLs and JSON references without changing asset IDs or content.
CREATE VIEW superez_catalog.media_usage WITH (security_barrier=true) AS
WITH documents AS (
 SELECT product_id,'gallery' AS area,coalesce(asset_id,url) AS value FROM superez_catalog.product_media
 UNION ALL SELECT id,'product',concat_ws(' ',cover_url,overview_vi,overview_ko) FROM superez_catalog.products
 UNION ALL SELECT product_id,'content',concat_ws(' ',body_vi,body_ko) FROM superez_catalog.product_content
 UNION ALL SELECT product_id,'itinerary',days::text FROM superez_catalog.private_tour_itinerary
 UNION ALL SELECT product_id,'accommodation',profile::text FROM superez_catalog.accommodation_profiles
 UNION ALL SELECT product_id,'room',details::text FROM superez_catalog.accommodation_rooms
 UNION ALL SELECT product_id,'golf',document::text FROM superez_catalog.golf_management
 UNION ALL SELECT product_id,'daily-tours',document::text FROM superez_catalog.daily_tour_management
 UNION ALL SELECT product_id,'honeymoon',document::text FROM superez_catalog.honeymoon_management
), refs AS (
 SELECT DISTINCT product_id,area,m[1] AS asset_id FROM documents
 CROSS JOIN LATERAL regexp_matches(value,'[a-f0-9]{64}','g') m
), articles AS (
 SELECT id,cover_media_id AS value FROM superez_blog.articles
 UNION ALL SELECT article_id,media_id FROM superez_blog.article_media
 UNION ALL SELECT article_id,sections::text FROM superez_blog.article_translations
)
SELECT r.asset_id,r.area,p.id::text AS ref_id,concat_ws(' · ',p.name_vi,p.name_ko,p.slug) AS label,
 p.primary_destination_id::text AS destination,
 CASE WHEN d.product_id IS NOT NULL THEN 'daily-tours' WHEN h.product_id IS NOT NULL THEN 'honeymoon'
 ELSE p.category_id::text END AS category,false AS site_public
FROM refs r JOIN superez_catalog.products p ON p.id=r.product_id
LEFT JOIN superez_catalog.daily_tour_management d ON d.product_id=p.id
LEFT JOIN superez_catalog.honeymoon_management h ON h.product_id=p.id
UNION ALL
SELECT DISTINCT m[1],'blog',a.id::text,a.slug,coalesce(ad.destination_id,''),'blog',a.status='PUBLISHED' AND a.published_at IS NOT NULL
FROM articles x JOIN superez_blog.articles a ON a.id=x.id
LEFT JOIN superez_blog.article_destinations ad ON ad.article_id=a.id
CROSS JOIN LATERAL regexp_matches(x.value,'[a-f0-9]{64}','g') m
UNION ALL SELECT m[1],'blog',id,id,'','blog',true FROM superez_blog.categories
CROSS JOIN LATERAL regexp_matches(cover_media_id,'[a-f0-9]{64}','g') m
UNION ALL SELECT asset_id,split_part(slot,':',1),slot,slot,split_part(slot,':',2),'website',true
 FROM superez_catalog.media_placements WHERE asset_id IS NOT NULL;

REVOKE ALL ON superez_catalog.media_usage,superez_catalog.media_metadata,superez_catalog.media_placements FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
  GRANT SELECT ON superez_catalog.media_usage TO superez_api_runtime;
  GRANT SELECT,INSERT,UPDATE ON superez_catalog.media_metadata,superez_catalog.media_placements TO superez_api_runtime;
 END IF;
END $$;
