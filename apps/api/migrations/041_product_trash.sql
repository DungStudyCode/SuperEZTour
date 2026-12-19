ALTER TABLE superez_catalog.products
 ADD deleted_at timestamptz,
 ADD deleted_by uuid REFERENCES superez_admin.employees(id),
 ADD previous_publication text,
 ADD CHECK ((deleted_at IS NULL AND deleted_by IS NULL AND previous_publication IS NULL)
 OR (deleted_at IS NOT NULL AND deleted_by IS NOT NULL AND previous_publication IS NOT NULL
 AND publication='archived' AND sales_status='closed'));

-- All runtime readers and editors inherit this restriction, including specialist lists.
CREATE POLICY active_products ON superez_catalog.products AS RESTRICTIVE
 FOR ALL USING (deleted_at IS NULL) WITH CHECK (deleted_at IS NULL);

-- Retain immutable product identity even after a permitted physical removal.
ALTER TABLE superez_catalog.admin_product_audit
 DROP CONSTRAINT admin_product_audit_product_id_fkey,
 DROP CONSTRAINT admin_product_audit_action_check,
 ADD CHECK(action IN ('created','updated','archived','published','unpublished','deleted','restored','purged'));

-- Keep the audit UUID immutable. Only the separate FK pointer is cleared at purge.
ALTER TABLE superez_catalog.admin_product_audit ADD live_product_id uuid
 REFERENCES superez_catalog.products(id) ON DELETE SET NULL;
UPDATE superez_catalog.admin_product_audit SET live_product_id=product_id;
CREATE FUNCTION superez_catalog.link_audit_product() RETURNS trigger
LANGUAGE plpgsql SET search_path=pg_catalog AS $link$
BEGIN
 NEW.live_product_id:=NEW.product_id;
 RETURN NEW;
END $link$;
CREATE TRIGGER link_audit_product BEFORE INSERT ON superez_catalog.admin_product_audit
 FOR EACH ROW EXECUTE FUNCTION superez_catalog.link_audit_product();

CREATE FUNCTION superez_catalog.can_purge(item superez_catalog.products) RETURNS boolean
LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE rel record; linked boolean;
BEGIN
 IF item.deleted_at IS NULL OR item.first_published_at IS NOT NULL OR item.price_amount IS NOT NULL THEN RETURN false; END IF;
 -- Include cascade FKs before DELETE, and indirect slug/UUID snapshots in business documents.
 FOR rel IN SELECT n.nspname,c.relname FROM pg_class c JOIN pg_namespace n ON c.relnamespace=n.oid
 WHERE c.relkind='r' AND n.nspname IN ('superez_catalog','superez_admin','superez_leads','superez_customer','superez_blog')
 AND NOT (n.nspname='superez_catalog' AND c.relname IN ('products','admin_product_audit'))
 AND (n.nspname<>'superez_catalog' OR EXISTS(SELECT FROM pg_constraint k WHERE k.conrelid=c.oid
 AND k.confrelid='superez_catalog.products'::regclass) OR EXISTS(SELECT FROM pg_attribute a WHERE a.attrelid=c.oid AND a.atttypid='jsonb'::regtype))
 LOOP
   EXECUTE format('SELECT EXISTS(SELECT FROM %I.%I t WHERE strpos(to_jsonb(t)::text,$1)>0 OR strpos(to_jsonb(t)::text,$2)>0 OR ($3 IS NOT NULL AND strpos(lower(to_jsonb(t)::text),lower($3))>0))',rel.nspname,rel.relname)
   INTO linked USING item.id::text,item.slug::text,item.product_code;
   IF linked THEN RETURN false; END IF;
 END LOOP;
 RETURN true;
END $$;
REVOKE ALL ON FUNCTION superez_catalog.can_purge FROM PUBLIC;

CREATE FUNCTION superez_catalog.product_lifecycle(actor uuid, op text, target uuid, expected integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE item superez_catalog.products; result jsonb;
BEGIN
 IF NOT EXISTS(SELECT FROM superez_admin.employees WHERE id=actor AND role='ADMIN' AND status='ACTIVE')
 THEN RAISE insufficient_privilege; END IF;
 IF op IN ('trash','info') THEN
   SELECT coalesce(jsonb_agg(jsonb_build_object('id',p.id,'name',coalesce(p.name_vi,p.name_ko,p.slug),
     'code',coalesce(p.product_code,p.slug),'cover',p.cover_url,'category',p.category_id,'slug',p.slug,'serviceFormat',p.service_format,'revision',p.revision,
     'publication',coalesce(p.previous_publication,p.publication),'actor',e.display_name,'deletedAt',p.deleted_at,
     'canPurge',CASE WHEN op='trash' THEN superez_catalog.can_purge(p) ELSE false END)
     ORDER BY p.deleted_at DESC),'[]'::jsonb) INTO result
   FROM superez_catalog.products p LEFT JOIN superez_admin.employees e ON e.id=p.deleted_by
   WHERE NOT p.illustrative AND ((op='trash' AND p.deleted_at IS NOT NULL)
     OR (op='info' AND p.id=target AND p.deleted_at IS NULL));
   RETURN result;
 END IF;
 SELECT * INTO item FROM superez_catalog.products WHERE id=target AND NOT illustrative FOR UPDATE;
 IF NOT FOUND OR item.revision IS DISTINCT FROM expected THEN RETURN NULL; END IF;
 IF op='deleted' AND item.deleted_at IS NULL THEN
   UPDATE superez_catalog.products SET deleted_at=clock_timestamp(),deleted_by=actor,
    previous_publication=publication,publication='archived',sales_status='closed' WHERE id=target;
 ELSIF op='restored' AND item.deleted_at IS NOT NULL THEN
   IF EXISTS(SELECT FROM superez_catalog.products WHERE id<>target AND
    (slug=item.slug OR lower(product_code)=lower(item.product_code))) THEN RETURN NULL; END IF;
   UPDATE superez_catalog.products SET deleted_at=NULL,deleted_by=NULL,previous_publication=NULL,
    publication=CASE WHEN first_published_at IS NULL THEN 'draft' ELSE 'unpublished' END,sales_status='closed'
    WHERE id=target;
 ELSIF op='purged' AND superez_catalog.can_purge(item) THEN
   NULL; -- Write the final audit event while the FK target still exists.
 ELSE RETURN NULL;
 END IF;
 INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action)
 VALUES(target,expected+1,actor,op);
 IF op='purged' THEN DELETE FROM superez_catalog.products WHERE id=target; END IF;
 RETURN 'true'::jsonb;
END $$;
REVOKE ALL ON FUNCTION superez_catalog.product_lifecycle FROM PUBLIC;
DO $$ BEGIN
 IF EXISTS(SELECT FROM pg_roles WHERE rolname='superez_api_runtime') THEN
 GRANT EXECUTE ON FUNCTION superez_catalog.product_lifecycle TO superez_api_runtime;
 END IF;
END $$;
