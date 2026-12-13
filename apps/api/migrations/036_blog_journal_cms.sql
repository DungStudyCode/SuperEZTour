-- WEB-UX-26 · Signature Travel Journal & Admin Blog CMS Canonical Schema
-- Shared foundation across all 10 destinations; strict DRAFT-by-default fail-closed publication.

CREATE SCHEMA IF NOT EXISTS superez_blog;
REVOKE ALL ON SCHEMA superez_blog FROM PUBLIC;

CREATE TABLE superez_blog.categories (
  id text PRIMARY KEY CHECK (id ~ '^[a-z0-9][a-z0-9-]{0,47}$'),
  sort_order integer NOT NULL DEFAULT 0,
  cover_media_id text CHECK (cover_media_id IS NULL OR length(cover_media_id) <= 160),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE TABLE superez_blog.category_translations (
  category_id text NOT NULL REFERENCES superez_blog.categories(id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('ko', 'vi')),
  name text NOT NULL CHECK (length(trim(name)) BETWEEN 1 AND 120),
  PRIMARY KEY (category_id, locale)
);

CREATE TABLE superez_blog.articles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  external_key text UNIQUE CHECK (external_key IS NULL OR length(external_key) <= 140),
  slug text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9][a-z0-9-]{0,119}$'),
  status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED')),
  author text NOT NULL DEFAULT 'Super EZ Tour Editorial' CHECK (length(trim(author)) BETWEEN 1 AND 120),
  published_at timestamptz,
  editorial_checked_at date,
  featured_order integer CHECK (featured_order IS NULL OR featured_order > 0),
  cover_media_id text CHECK (cover_media_id IS NULL OR length(cover_media_id) <= 255),
  related_service_category text CHECK (related_service_category IS NULL OR length(related_service_category) <= 64),
  sources jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sources) = 'array'),
  revision integer NOT NULL DEFAULT 1 CHECK (revision > 0),
  created_by uuid,
  updated_by uuid,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  updated_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CONSTRAINT blog_articles_published_requires_timestamp CHECK (status <> 'PUBLISHED' OR published_at IS NOT NULL)
);

CREATE TABLE superez_blog.article_translations (
  article_id uuid NOT NULL REFERENCES superez_blog.articles(id) ON DELETE CASCADE,
  locale text NOT NULL CHECK (locale IN ('ko', 'vi')),
  title text NOT NULL DEFAULT '' CHECK (length(title) <= 240),
  excerpt text NOT NULL DEFAULT '' CHECK (length(excerpt) <= 600),
  sections jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(sections) = 'array'),
  reading_minutes integer NOT NULL DEFAULT 1 CHECK (reading_minutes >= 1 AND reading_minutes <= 180),
  seo_title text NOT NULL DEFAULT '' CHECK (length(seo_title) <= 240),
  seo_description text NOT NULL DEFAULT '' CHECK (length(seo_description) <= 400),
  PRIMARY KEY (article_id, locale)
);

CREATE TABLE superez_blog.article_destinations (
  article_id uuid NOT NULL REFERENCES superez_blog.articles(id) ON DELETE CASCADE,
  destination_id text NOT NULL CHECK (destination_id ~ '^[a-z0-9][a-z0-9-]{0,47}$'),
  PRIMARY KEY (article_id, destination_id)
);

CREATE TABLE superez_blog.article_categories (
  article_id uuid NOT NULL REFERENCES superez_blog.articles(id) ON DELETE CASCADE,
  category_id text NOT NULL REFERENCES superez_blog.categories(id) ON DELETE RESTRICT,
  is_primary boolean NOT NULL DEFAULT true,
  PRIMARY KEY (article_id, category_id)
);

CREATE TABLE superez_blog.article_media (
  article_id uuid NOT NULL REFERENCES superez_blog.articles(id) ON DELETE CASCADE,
  media_id text NOT NULL CHECK (length(trim(media_id)) BETWEEN 1 AND 255),
  role text NOT NULL CHECK (role IN ('cover', 'inline')),
  position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
  alt_ko text,
  alt_vi text,
  caption_ko text,
  caption_vi text,
  is_ai_illustration boolean NOT NULL DEFAULT false,
  PRIMARY KEY (article_id, media_id, role, position)
);

CREATE TABLE superez_blog.article_product_links (
  article_id uuid NOT NULL REFERENCES superez_blog.articles(id) ON DELETE CASCADE,
  product_id uuid NOT NULL,
  position integer NOT NULL DEFAULT 0 CHECK (position >= 0),
  PRIMARY KEY (article_id, product_id)
);

CREATE TABLE superez_blog.audit_events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id uuid REFERENCES superez_blog.articles(id) ON DELETE SET NULL,
  actor_id uuid,
  event_type text NOT NULL CHECK (length(trim(event_type)) BETWEEN 1 AND 64),
  request_id text NOT NULL CHECK (length(trim(request_id)) BETWEEN 1 AND 120),
  created_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX idx_blog_audit_article ON superez_blog.audit_events (article_id, created_at DESC);

-- Performance indexes (Supabase / Postgres Best Practices: partial public index + FK lookup indexes)
CREATE INDEX idx_blog_articles_published_order
  ON superez_blog.articles (featured_order ASC NULLS LAST, published_at DESC, id)
  WHERE status = 'PUBLISHED';

CREATE INDEX idx_blog_articles_admin_status_updated
  ON superez_blog.articles (status, updated_at DESC);

CREATE INDEX idx_blog_article_destinations_dest
  ON superez_blog.article_destinations (destination_id, article_id);

CREATE INDEX idx_blog_article_categories_cat
  ON superez_blog.article_categories (category_id, article_id);

CREATE INDEX idx_blog_article_media_article
  ON superez_blog.article_media (article_id, role, position);

CREATE INDEX idx_blog_article_products_article
  ON superez_blog.article_product_links (article_id, position);

-- Public fail-closed view: exposes ONLY PUBLISHED articles with valid published_at
CREATE VIEW superez_blog.public_articles AS
SELECT
  a.id,
  a.slug,
  a.status,
  a.author,
  a.published_at,
  a.editorial_checked_at,
  a.featured_order,
  a.cover_media_id,
  a.related_service_category,
  a.sources,
  a.revision,
  a.updated_at
FROM superez_blog.articles a
WHERE a.status = 'PUBLISHED' AND a.published_at IS NOT NULL;

REVOKE ALL ON ALL TABLES IN SCHEMA superez_blog FROM PUBLIC;

DO $$ BEGIN
  IF EXISTS (SELECT FROM pg_roles WHERE rolname = 'superez_api_runtime') THEN
    GRANT USAGE ON SCHEMA superez_blog TO superez_api_runtime;
    GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA superez_blog TO superez_api_runtime;
  END IF;
END $$;
