import type { PoolClient } from 'pg';

export async function grantCatalogDraftRuntime(db:PoolClient,role:string) {
  if(!/^superez_dev_runtime$|^sez_it_[a-f0-9]{16}_runtime$/.test(role))throw new Error('Expected a local Catalog runtime role');
  if((await db.query("SELECT 1 FROM information_schema.columns WHERE table_schema='superez_catalog' AND table_name='products' AND column_name='product_tier'")).rowCount)
    await db.query(`GRANT SELECT(product_tier),INSERT(product_tier),UPDATE(product_tier) ON superez_catalog.products TO ${role}`);
  if((await db.query("SELECT 1 FROM information_schema.columns WHERE table_schema='superez_catalog' AND table_name='products' AND column_name='channels_configured'")).rowCount)
    await db.query(`GRANT SELECT(channels_configured),UPDATE(channels_configured) ON superez_catalog.products TO ${role}`);
  if((await db.query("SELECT to_regclass('superez_catalog.media_metadata') AS metadata")).rows[0].metadata)
    await db.query(`GRANT SELECT ON superez_catalog.media_usage TO ${role};
      GRANT SELECT,INSERT,UPDATE ON superez_catalog.media_metadata,superez_catalog.media_placements TO ${role}`);
  if((await db.query("SELECT to_regclass('superez_catalog.market_prices') AS prices")).rows[0].prices)
    await db.query(`GRANT SELECT,INSERT,UPDATE ON superez_catalog.market_prices TO ${role};
      GRANT SELECT(revision,rate,step),INSERT ON superez_catalog.currency_policy TO ${role}`);
  if((await db.query("SELECT to_regproc('superez_catalog.product_lifecycle') AS fn")).rows[0].fn)
    await db.query(`GRANT EXECUTE ON FUNCTION superez_catalog.product_lifecycle TO ${role}`);
  if((await db.query("SELECT to_regclass('superez_catalog.honeymoon_management') AS h")).rows[0].h)
    await db.query(`GRANT SELECT,INSERT,UPDATE ON superez_catalog.honeymoon_management TO ${role}`);
  if((await db.query("SELECT to_regclass('superez_catalog.daily_tour_management') AS daily")).rows[0].daily)
    await db.query(`GRANT SELECT,INSERT,UPDATE ON superez_catalog.daily_tour_management TO ${role}`);
  if((await db.query("SELECT to_regclass('superez_catalog.golf_management') AS golf")).rows[0].golf)
    await db.query(`GRANT SELECT,INSERT,UPDATE ON superez_catalog.golf_management TO ${role}`);
  const {rows:[projection]}=await db.query<{relation:string|null}>(
    "SELECT to_regclass('superez_catalog.published_closed_accommodation')::text AS relation");
  if(projection.relation)await db.query(`GRANT SELECT ON superez_catalog.published_closed_accommodation TO ${role}`);
  await db.query(`
    GRANT USAGE ON SCHEMA superez_catalog TO ${role};
    GRANT SELECT (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,
      publication,sales_status,revision,updated_at,illustrative,first_published_at,verified_at,cover_url,
      cover_alt_ko,cover_alt_vi,overview_ko,overview_vi,service_format,duration_minutes,duration_nights,service_mode,product_code,price_mode,price_amount,price_unit,price_group_size,price_currency)
      ON superez_catalog.products TO ${role};
    GRANT INSERT (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,
        overview_ko,overview_vi,service_format,duration_minutes,duration_nights,service_mode,product_code,cover_url,cover_alt_ko,cover_alt_vi,
        price_mode,price_amount,price_unit,price_group_size,price_currency),
      UPDATE (slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,publication,
        sales_status,verified_at,first_published_at,overview_ko,overview_vi,service_format,duration_minutes,duration_nights,service_mode,product_code,cover_url,cover_alt_ko,cover_alt_vi,
        price_mode,price_amount,price_unit,price_group_size,price_currency)
      ON superez_catalog.products TO ${role};
    GRANT SELECT ON superez_catalog.destinations TO ${role};
    GRANT INSERT (product_id,revision,actor_id,action) ON superez_catalog.admin_product_audit TO ${role};
    GRANT SELECT,INSERT,DELETE ON superez_catalog.product_content TO ${role};
    GRANT SELECT (product_id,style) ON superez_catalog.product_styles TO ${role};
    GRANT INSERT,DELETE ON superez_catalog.product_styles TO ${role};
    GRANT SELECT,INSERT,DELETE ON superez_catalog.product_destinations TO ${role};
    GRANT SELECT (product_id) ON superez_catalog.product_source_review TO ${role};
    GRANT SELECT,INSERT,UPDATE ON superez_catalog.private_tour_finance TO ${role};
    GRANT SELECT,INSERT,UPDATE ON superez_catalog.private_tour_pricing TO ${role};
    GRANT SELECT ON superez_catalog.public_private_tour_pricing TO ${role};
    GRANT SELECT (includes_hoi_an), INSERT (includes_hoi_an), UPDATE (includes_hoi_an)
      ON superez_catalog.products TO ${role};
    GRANT SELECT ON superez_catalog.published_tour_secondary_destinations TO ${role};
    GRANT SELECT,INSERT,UPDATE,DELETE ON superez_catalog.private_tour_itinerary TO ${role};
    GRANT SELECT (id,product_id,kind,url,alt_ko,alt_vi,position,caption_ko,caption_vi,asset_id) ON superez_catalog.product_media TO ${role};
    GRANT UPDATE (url,alt_ko,alt_vi,position,caption_ko,caption_vi,asset_id) ON superez_catalog.product_media TO ${role};
    GRANT DELETE ON superez_catalog.product_media TO ${role};
    GRANT INSERT (id,product_id,kind,url,alt_ko,alt_vi,position,caption_ko,caption_vi,asset_id) ON superez_catalog.product_media TO ${role};
    GRANT SELECT,INSERT ON superez_catalog.media_assets TO ${role};
    GRANT SELECT,INSERT,DELETE ON superez_catalog.product_placements TO ${role};
    DO $grant$
    BEGIN
      IF to_regclass('superez_catalog.accommodation_profiles') IS NOT NULL THEN
        GRANT SELECT,INSERT,UPDATE ON superez_catalog.accommodation_profiles TO ${role};
        GRANT SELECT,INSERT,UPDATE,DELETE ON superez_catalog.accommodation_rooms TO ${role};
      END IF;
    END $grant$;
  `);
}
