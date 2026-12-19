-- Old listings (except private tours and golf) did not consult explicit channels.
-- A separate flag distinguishes an untouched listing from an intentional empty list.
ALTER TABLE superez_catalog.products ADD COLUMN channels_configured boolean NOT NULL DEFAULT false;
DO $$
BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
  GRANT SELECT(channels_configured),UPDATE(channels_configured) ON superez_catalog.products TO superez_api_runtime;
 END IF;
END $$;
