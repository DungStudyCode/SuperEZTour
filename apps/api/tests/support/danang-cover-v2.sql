-- Called by the media maintenance transaction with its verified payload and backup.
DO $covers$
DECLARE
  payload jsonb;
  item jsonb;
  old_row record;
  media_actor uuid;
  expected_actor uuid;
  new_asset text;
  new_url text;
  old_gallery jsonb;
  current_gallery jsonb;
  new_revision integer;
  changed integer;
BEGIN
  SELECT value INTO STRICT payload FROM danang_cover_payload;
  IF jsonb_array_length(payload->'products')<>39 OR jsonb_array_length(payload->'retained')<>3 THEN
    RAISE EXCEPTION 'Unexpected Da Nang cover scope';
  END IF;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(payload->'products') x
    GROUP BY x->'asset'->>'sha256'
    HAVING count(DISTINCT x->>'illustrative')>1
  ) THEN RAISE EXCEPTION 'Public and protected covers must not share an asset'; END IF;
  PERFORM pg_advisory_xact_lock(hashtext('danang-cover-v2'));
  FOR item IN SELECT * FROM jsonb_array_elements(payload->'products') LOOP
    SELECT p.id,p.slug,p.revision,p.cover_url,p.publication,p.illustrative INTO STRICT old_row
      FROM superez_catalog.products p WHERE p.id=(item->>'id')::uuid FOR UPDATE;
    IF old_row.slug<>item->>'slug' OR old_row.revision<>(item->>'expectedRevision')::integer
       OR old_row.cover_url IS DISTINCT FROM item->>'oldCover'
       OR old_row.illustrative IS DISTINCT FROM (item->>'illustrative')::boolean
       OR old_row.publication NOT IN ('draft','published') THEN
      RAISE EXCEPTION 'Product or cover drift for %',old_row.slug;
    END IF;
    IF old_row.slug IN ('acc-audit-01-hyatt-regency-danang','tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d') THEN
      RAISE EXCEPTION 'Protected cover excluded from this batch';
    END IF;
    new_asset:=item->'asset'->>'sha256';
    SELECT a.created_by INTO STRICT media_actor FROM superez_catalog.media_assets a
      JOIN superez_admin.employees e ON e.id=a.created_by
      WHERE a.id=new_asset AND a.mime='image/jpeg'
        AND a.width=(item->'asset'->>'width')::integer AND a.width>=1600
        AND a.height=(item->'asset'->>'height')::integer
        AND a.created_at>clock_timestamp()-interval '30 minutes'
        AND e.status='ACTIVE' AND e.role='ADMIN';
    expected_actor:=coalesce(expected_actor,media_actor);
    IF expected_actor<>media_actor THEN RAISE EXCEPTION 'Expected one Admin upload actor'; END IF;
    new_url:='/api/v1/catalog/media/'||new_asset;
    IF old_row.illustrative AND EXISTS (
      SELECT 1 FROM superez_catalog.published_products p
      WHERE p.cover_url=new_url OR p.media @> jsonb_build_array(jsonb_build_object('url',new_url))
    ) THEN RAISE EXCEPTION 'Protected asset already has a public association'; END IF;
    SELECT coalesce(jsonb_agg(to_jsonb(pm) ORDER BY pm.id),'[]'::jsonb) INTO old_gallery
      FROM superez_catalog.product_media pm WHERE pm.product_id=old_row.id;
    UPDATE superez_catalog.products p
      SET cover_url=new_url,cover_alt_ko=item->>'coverAltKo',cover_alt_vi=item->>'coverAltVi'
      WHERE p.id=old_row.id RETURNING p.revision INTO new_revision;
    IF old_row.illustrative THEN
      UPDATE superez_catalog.product_media pm
        SET asset_id=new_asset,url=new_url,alt_ko=item->>'coverAltKo',alt_vi=item->>'coverAltVi',
            caption_ko=item->>'coverAltKo',caption_vi=item->>'coverAltVi'
        WHERE pm.product_id=old_row.id AND pm.kind='image' AND pm.url=old_row.cover_url;
      GET DIAGNOSTICS changed=ROW_COUNT;
      IF changed<>1 THEN RAISE EXCEPTION 'Expected one prior illustrative cover link for %',old_row.slug; END IF;
      UPDATE superez_catalog.product_source_review r
        SET source_snapshot=source_snapshot||jsonb_build_object('coverProvenance',item->'asset')
        WHERE r.product_id=old_row.id AND r.source_key='po:danang-catalog-demo:'||old_row.id::text;
      IF NOT FOUND THEN RAISE EXCEPTION 'Missing approved demo source record for %',old_row.slug; END IF;
      IF NOT EXISTS(SELECT 1 FROM superez_catalog.admin_approved_draft_preview v
        WHERE v.id=old_row.id AND v.product->'cover'->>'url'='/api/v1/admin/catalog/media/'||new_asset) THEN
        RAISE EXCEPTION 'Protected preview cover is not readable for %',old_row.slug;
      END IF;
    ELSE
      SELECT coalesce(jsonb_agg(to_jsonb(pm) ORDER BY pm.id),'[]'::jsonb) INTO current_gallery
        FROM superez_catalog.product_media pm WHERE pm.product_id=old_row.id;
      IF current_gallery IS DISTINCT FROM old_gallery THEN RAISE EXCEPTION 'Business gallery changed for %',old_row.slug; END IF;
    END IF;
    INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
      VALUES (old_row.id,new_revision,media_actor,'updated');
  END LOOP;
  RAISE NOTICE '39 covers updated by Admin upload actor (suffix %); legacy retail galleries preserved',right(expected_actor::text,8);
END
$covers$;
