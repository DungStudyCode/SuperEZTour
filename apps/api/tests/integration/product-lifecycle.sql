-- Run only after 001-041 inside an uncommitted, disposable PostgreSQL database.
DO $$
DECLARE a uuid:=gen_random_uuid(); b uuid:=gen_random_uuid(); k text; pid uuid; dest text; n int:=0;
BEGIN
 INSERT INTO superez_admin.employees(id,email,display_name,role,password_hash)
 VALUES(a,'admin@example.invalid','Admin','ADMIN','$argon2id$synthetic'),
 (b,'staff@example.invalid','Staff','CONSULTANT','$argon2id$synthetic');
 BEGIN
  PERFORM superez_catalog.product_lifecycle(b,'trash',NULL,NULL);
  RAISE EXCEPTION 'staff access';
 EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 SELECT id INTO STRICT dest FROM superez_catalog.destinations LIMIT 1;
 FOR k IN SELECT id FROM superez_catalog.categories LOOP
  pid:=gen_random_uuid();
  INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id)
  VALUES(pid,k,'qa-'||pid,dest);
  ASSERT superez_catalog.product_lifecycle(a,'deleted',pid,1)='true';
  ASSERT superez_catalog.product_lifecycle(a,'deleted',pid,1) IS NULL;
  ASSERT jsonb_array_length(superez_catalog.product_lifecycle(a,'trash',NULL,NULL))=1;
  ASSERT superez_catalog.product_lifecycle(a,'restored',pid,2)='true';
  ASSERT EXISTS(SELECT FROM superez_catalog.products WHERE id=pid AND publication='draft' AND sales_status='closed');
  ASSERT superez_catalog.product_lifecycle(a,'deleted',pid,3)='true';
  ASSERT superez_catalog.product_lifecycle(a,'purged',pid,4)='true';
  ASSERT NOT EXISTS(SELECT FROM superez_catalog.products WHERE id=pid);
  ASSERT (SELECT count(*) FROM superez_catalog.admin_product_audit WHERE product_id=pid AND actor_id=a)=4;
  n:=n+1;
 END LOOP;
 ASSERT n>=9;
 pid:=gen_random_uuid();
 INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id)
 VALUES(pid,'private-tours','qa-linked',dest);
 INSERT INTO superez_catalog.product_styles VALUES(pid,'family');
 ASSERT superez_catalog.product_lifecycle(a,'deleted',pid,1)='true';
 ASSERT superez_catalog.product_lifecycle(a,'purged',pid,2) IS NULL;
 ASSERT EXISTS(SELECT FROM superez_catalog.product_styles WHERE product_id=pid);
 pid:=gen_random_uuid();
 INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,
 name_vi,name_ko,summary_vi,summary_ko,overview_vi,overview_ko,cover_url,cover_alt_vi,cover_alt_ko,
 price_mode,publication,verified_at,first_published_at)
 VALUES(pid,'private-tours','qa-public',dest,'name','name','text','text','text','text','/assets/qa.jpg','qa','qa',
 'quote-only','published',now(),now());
 ASSERT EXISTS(SELECT FROM superez_catalog.published_products WHERE id=pid);
 ASSERT superez_catalog.product_lifecycle(a,'deleted',pid,1)='true';
 ASSERT NOT EXISTS(SELECT FROM superez_catalog.published_products WHERE id=pid);
 ASSERT superez_catalog.product_lifecycle(a,'purged',pid,2) IS NULL;
 ASSERT superez_catalog.product_lifecycle(a,'restored',pid,2)='true';
 ASSERT EXISTS(SELECT FROM superez_catalog.products WHERE id=pid AND publication='unpublished' AND first_published_at IS NOT NULL);
 ASSERT NOT EXISTS(SELECT FROM superez_catalog.published_products WHERE id=pid);
 RAISE WARNING 'PASS % categories',n;
END $$;
CREATE ROLE lifecycle_reader;
GRANT USAGE ON SCHEMA superez_catalog TO lifecycle_reader;
GRANT SELECT ON superez_catalog.products TO lifecycle_reader;
SET LOCAL ROLE lifecycle_reader;
DO $reader$ BEGIN
 ASSERT NOT EXISTS(SELECT FROM superez_catalog.products WHERE slug='qa-linked');
 ASSERT EXISTS(SELECT FROM superez_catalog.products WHERE slug='qa-public');
END $reader$;
ROLLBACK;
