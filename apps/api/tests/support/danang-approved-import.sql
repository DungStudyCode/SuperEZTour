-- The caller supplies one payload row inside the same transaction.
-- payload = { actor, manifest, revisions, assetIds, batchId }
DO $import$
DECLARE
  payload jsonb;
  proposal jsonb;
  existing jsonb;
  asset_key text;
  item_id uuid;
  actor_id uuid;
  block jsonb;
  block_position integer;
  written integer;
BEGIN
  SELECT value INTO STRICT payload FROM danang_import_payload;
  actor_id := (payload->>'actor')::uuid;
  IF NOT EXISTS (SELECT 1 FROM superez_admin.employees WHERE id=actor_id AND status='ACTIVE' AND role='ADMIN') THEN
    RAISE EXCEPTION 'Expected the active Admin import actor';
  END IF;
  IF jsonb_array_length(payload->'manifest'->'baseline')<>13 OR
     jsonb_array_length(payload->'manifest'->'proposals')<>29 OR
     jsonb_array_length(payload->'manifest'->'changes')<>4 THEN
    RAISE EXCEPTION 'Unexpected approved batch scope';
  END IF;
  PERFORM pg_advisory_xact_lock(hashtext('danang-approved-import'));
  FOR existing IN SELECT * FROM jsonb_array_elements(payload->'manifest'->'baseline') LOOP
    item_id := (existing->>'id')::uuid;
    PERFORM 1 FROM superez_catalog.products p
      WHERE p.id=item_id AND p.slug=existing->>'slug' AND p.publication='published' AND NOT p.illustrative
        AND p.revision=(payload->'revisions'->>(existing->>'id'))::integer
      FOR UPDATE;
    IF NOT FOUND THEN RAISE EXCEPTION 'Baseline identity or revision drift for %', item_id; END IF;
  END LOOP;
  FOR proposal IN SELECT * FROM jsonb_array_elements(payload->'manifest'->'proposals') LOOP
    item_id := (proposal->>'id')::uuid;
    asset_key := payload->'assetIds'->>(proposal->'cover'->>'file');
    IF proposal->>'destination' IS DISTINCT FROM 'da-nang'
       OR NOT EXISTS (SELECT 1 FROM superez_catalog.media_assets WHERE id=asset_key AND mime LIKE 'image/%')
       OR EXISTS (SELECT 1 FROM superez_catalog.products p WHERE p.id=item_id OR p.slug=proposal->>'slug') THEN
      RAISE EXCEPTION 'Product collision or missing approved media for %', item_id;
    END IF;
    INSERT INTO superez_catalog.products
      (id,slug,category_id,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
       cover_url,cover_alt_ko,cover_alt_vi,service_format,price_mode,publication,sales_status,illustrative)
    VALUES (item_id,proposal->>'slug',proposal->>'category','da-nang',proposal->>'nameKo',proposal->>'nameVi',
      proposal->>'summaryKo',proposal->>'summaryVi',proposal->>'summaryKo',proposal->>'summaryVi',
      '/api/v1/catalog/media/'||asset_key,proposal->'cover'->>'altKo',proposal->'cover'->>'altVi',
      CASE WHEN proposal->>'previewGroup'='day-tour' THEN 'day' END,'quote-only','draft','closed',true);
    INSERT INTO superez_catalog.product_source_review(product_id,source_key,source_snapshot)
      VALUES(item_id,'po:danang-catalog-demo:'||item_id,proposal||jsonb_build_object('batchId',payload->>'batchId'));
    INSERT INTO superez_catalog.product_placements(product_id,placement,position)
      VALUES(item_id,'destination',(proposal->'placements'->>'destination')::integer);
    INSERT INTO superez_catalog.product_media(id,product_id,kind,url,alt_ko,alt_vi,position,asset_id)
      VALUES(gen_random_uuid(),item_id,'image','/api/v1/catalog/media/'||asset_key,
        proposal->'cover'->>'altKo',proposal->'cover'->>'altVi',0,asset_key);
    FOR block, block_position IN
      SELECT value,ordinality::integer-1 FROM jsonb_array_elements(proposal->'content') WITH ORDINALITY
    LOOP
      INSERT INTO superez_catalog.product_content(id,product_id,kind,body_ko,body_vi,position)
        VALUES(gen_random_uuid(),item_id,'highlight',block->>'titleKo',block->>'titleVi',block_position);
    END LOOP;
    INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
      VALUES(item_id,1,actor_id,'created');
  END LOOP;
  FOR existing IN SELECT * FROM jsonb_array_elements(payload->'manifest'->'changes') LOOP
    item_id := (existing->>'id')::uuid;
    UPDATE superez_catalog.products p SET updated_at=p.updated_at
      WHERE p.id=item_id AND p.slug=existing->>'slug' AND p.category_id='private-tours'
        AND NOT EXISTS(SELECT 1 FROM superez_catalog.product_placements placement
          WHERE placement.product_id=item_id AND placement.placement='destination')
      RETURNING revision INTO written;
    IF NOT FOUND THEN RAISE EXCEPTION 'Destination placement changed for %',item_id; END IF;
    INSERT INTO superez_catalog.product_placements(product_id,placement,position)
      VALUES(item_id,'destination',(existing->'placements'->>'destination')::integer);
    INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
      VALUES(item_id,written,actor_id,'updated');
  END LOOP;
  IF (SELECT count(*) FROM superez_catalog.admin_approved_draft_preview WHERE destination_id='da-nang')<>29 THEN
    RAISE EXCEPTION 'Expected 29 protected drafts';
  END IF;
END
$import$;
