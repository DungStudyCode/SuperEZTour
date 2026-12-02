import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import pg from 'pg';
import {transaction} from '../../src/database/pool.ts';
import {insertCatalogFixtures} from './seed-catalog.ts';

type Localized<T>={ko:T;vi:T};
type SourceProduct={
  id:string;slug:string;destinationId:string;category:string;subtype:string;
  title:Localized<string>;subtitle?:Localized<string>;description?:Localized<string>;
  images:{src:string;alt:Localized<string>}[];
  highlights?:Localized<string[]>;included?:Localized<string[]>;excluded?:Localized<string[]>;
  duration?:{days?:number|null;hours?:number|null};
};
const fixtureModule=new URL('../../../web/src/features/commerce/catalog/fixtures/daNangCatalog.fixtures.js',import.meta.url);
const ignoredFixtures=['shop03-demo-draft','shop03-demo-archived'];
const categoryBySubtype:Record<string,string>={
  DINING:'dining',WELLNESS:'spa-wellness',AIRPORT_TRANSFER:'private-transport',ESIM:'experiences',
  FAST_TRACK:'experiences',TICKET:'attraction-tickets',LOCAL_GUIDE:'local-guides',
};
const id=(key:string)=>{
  const hash=createHash('sha256').update('superez/catalog-source/v1/'+key).digest('hex');
  return `${hash.slice(0,8)}-${hash.slice(8,12)}-5${hash.slice(13,16)}-a${hash.slice(17,20)}-${hash.slice(20,32)}`;
};
const cluster=resolve('.local/postgres/dev-data');
const [,directory,started,port]=(await readFile(resolve(cluster,'postmaster.pid'),'utf8')).split(/\r?\n/);
assert.equal(resolve(directory).toLowerCase(),cluster.toLowerCase());
assert.equal(port,'55431');
const url=new URL(process.env.INTEGRATION_MIGRATION_URL??'');
assert.deepEqual([url.protocol,url.hostname,url.port,url.pathname,url.username,url.search,url.hash],
  ['postgresql:','127.0.0.1','55431','/superez_lead_dev','superez_dev_migrator','','']);
const {DA_NANG_FIXTURE_PRODUCTS,DA_NANG_FIXTURE_COLLECTIONS}=await import(fixtureModule.href) as {
  DA_NANG_FIXTURE_PRODUCTS:SourceProduct[];DA_NANG_FIXTURE_COLLECTIONS:unknown;
};
const pool=new pg.Pool({connectionString:url.href});
try {
  const result=await transaction(pool,async db=>{
    const {rows:[server]}=await db.query(`SELECT current_database() AS db,current_user AS role,
      host(inet_server_addr()) AS host,inet_server_port() AS port,
      floor(extract(epoch from pg_postmaster_start_time()))::text AS started`);
    assert.deepEqual([server.db,server.role,server.host,server.port],['superez_lead_dev','superez_dev_migrator','127.0.0.1',55431]);
    assert.ok(Math.abs(Number(started)-Number(server.started))<=2);
    await db.query('LOCK TABLE superez_catalog.products IN ACCESS EXCLUSIVE MODE');
    const signature=await readFile(resolve(import.meta.dirname,'seed-signature-tours.ts'),'utf8');
    const signatureSlugs=[...signature.matchAll(/slug: '(sig-tour-[a-z0-9-]+)'/g)].map(match=>match[1]);
    const {rows:categories}=await db.query('SELECT id FROM superez_catalog.categories');
    const slugs=[...categories.map(row=>'shop03-demo-'+row.id),...signatureSlugs];
    const {rows:[baseline]}=await db.query('SELECT count(*)::int AS count FROM superez_catalog.products WHERE slug=ANY($1)',[slugs.slice(0,categories.length)]);
    if(!baseline.count)await insertCatalogFixtures(db);
    const {rows:legacy}=await db.query(`SELECT id,slug,to_jsonb(p) AS snapshot FROM superez_catalog.products p
      WHERE illustrative AND slug=ANY($1)`,[slugs]);
    if(legacy.length){
      // Preview history stays in the restricted snapshot. Retain IDs and all
      // references while clearing only the illustrative lifecycle on allowlisted rows.
      for(const product of legacy)await db.query(`INSERT INTO superez_catalog.product_source_review
        (product_id,source_key,source_snapshot) VALUES($1,$2,$3)`,[product.id,'catalog:'+product.slug,product.snapshot]);
      await db.query('ALTER TABLE superez_catalog.products DISABLE TRIGGER preserve_product_history');
      await db.query(`UPDATE superez_catalog.products SET illustrative=false,publication='draft',sales_status='closed',
        verified_at=NULL,first_published_at=NULL,price_mode='quote-only',price_amount=NULL,price_unit=NULL,
        price_group_size=NULL,revision=revision+1,updated_at=clock_timestamp() WHERE id=ANY($1::uuid[])`,[legacy.map(row=>row.id)]);
      await db.query('ALTER TABLE superez_catalog.products ENABLE TRIGGER preserve_product_history');
    }
    let inserted=0;
    for(const product of DA_NANG_FIXTURE_PRODUCTS){
      const sourceKey='da-nang:'+product.id;
      const {rowCount}=await db.query('SELECT 1 FROM superez_catalog.product_source_review WHERE source_key=$1',[sourceKey]);
      if(rowCount)continue;
      const category=product.category==='PRIVATE_PACKAGE'||product.category==='DAILY_TOUR'?'private-tours':categoryBySubtype[product.subtype];
      assert.ok(category,'Unmapped fixture subtype '+product.subtype);
      const productId=id(sourceKey);
      const media=product.images.filter(image=>/^https:\/\/images\.unsplash\.com\/[A-Za-z0-9/?&=_.%+-]+$/.test(image.src));
      const cover=media[0];
      await db.query(`INSERT INTO superez_catalog.products
        (id,slug,category_id,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,
         overview_ko,overview_vi,cover_url,cover_alt_ko,cover_alt_vi,price_mode,service_format,duration_minutes)
        VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'quote-only',$14,$15)`,
      [productId,product.slug,category,product.destinationId,product.title.ko,product.title.vi,product.subtitle?.ko,
        product.subtitle?.vi,product.description?.ko,product.description?.vi,cover?.src,cover?.alt.ko,cover?.alt.vi,
        product.category==='PRIVATE_PACKAGE'?'multi-day':product.category==='DAILY_TOUR'?'day':null,
        product.duration?.days?product.duration.days*1440:product.duration?.hours?product.duration.hours*60:null]);
      await db.query(`INSERT INTO superez_catalog.product_source_review(product_id,source_key,source_snapshot)
        VALUES($1,$2,$3)`,[productId,sourceKey,{product,collections:DA_NANG_FIXTURE_COLLECTIONS}]);
      for(const [position,image] of media.entries())await db.query(`INSERT INTO superez_catalog.product_media
        (id,product_id,kind,url,alt_ko,alt_vi,position) VALUES($1,$2,'image',$3,$4,$5,$6)`,
      [id(sourceKey+'/media/'+position),productId,image.src,image.alt.ko,image.alt.vi,position]);
      for(const kind of ['highlight','included','excluded'] as const){
        const copy=kind==='highlight'?product.highlights:product[kind];
        for(const [position,ko] of (copy?.ko??[]).entries()){
          const vi=copy?.vi?.[position];
          if(ko&&vi)await db.query(`INSERT INTO superez_catalog.product_content
            (id,product_id,kind,body_ko,body_vi,position) VALUES($1,$2,$3,$4,$5,$6)`,
          [id(sourceKey+'/'+kind+'/'+position),productId,kind,ko,vi,position]);
        }
      }
      await db.query("INSERT INTO superez_catalog.product_placements(product_id,placement,position) VALUES($1,'destination',$2)",
        [productId,inserted]);
      inserted++;
    }
    const {rows:counts}=await db.query(`SELECT p.category_id,count(*)::int AS count FROM superez_catalog.products p
      JOIN superez_catalog.product_source_review r ON r.product_id=p.id GROUP BY 1 ORDER BY 1`);
    return {converted:legacy.length,inserted,counts,excludedTestRows:ignoredFixtures};
  });
  console.log(JSON.stringify(result));
} finally {await pool.end();}
