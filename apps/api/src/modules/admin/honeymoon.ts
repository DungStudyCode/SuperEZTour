import {tierPatch,retainPackageTiers} from '../catalog/product-tiers.ts';
import {currencyPolicy} from '../catalog/currency.ts';
import {publicPackage,validatePackagePrices,packageEstimate} from '../catalog/honeymoon.ts';
import {randomUUID} from 'node:crypto';
import {gunzipSync} from 'node:zlib';
import type {PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';
import {object,text,key,number} from '../catalog/daily-tour.ts';
import {honeymoonDocument,fail} from '../catalog/honeymoon.ts';

type DB=Pick<PoolClient,'query'>;
const base=`SELECT p.id,p.product_tier AS "productTier",p.product_code AS "productCode",p.slug,p.revision,p.publication,p.sales_status AS "salesStatus",p.category_id,p.name_vi,p.name_ko,p.summary_vi,p.summary_ko,p.overview_ko,p.overview_vi,p.primary_destination_id,p.cover_url,p.duration_nights,h.document
FROM superez_catalog.products p LEFT JOIN superez_catalog.honeymoon_management h ON h.product_id=p.id
WHERE p.category_id IN ('private-tours','experiences') AND p.slug ~ '(^|-)honeymoon(-|$)' AND NOT p.illustrative AND p.publication<>'archived'`;
export async function packages(db:DB){
  const {rows}=await db.query(base+' ORDER BY p.updated_at DESC');
  return {items:rows.map(({document,...r})=>({...r,managed:!!document}))};
}
export async function packageRead(db:DB,id:string,preview=false){
  const {rows:[r]}=await db.query(base+' AND p.id=$1',[id]);
  if(!r)throw new ApiError(404,'NOT_FOUND');
  const {slug,revision,publication,salesStatus,document}=r;
  if(!document&&!preview)return {id,productCode:r.productCode,productTier:r.productTier,slug,revision,publication,salesStatus,legacy:true,document:{destination:r.primary_destination_id,name:{ko:r.name_ko,vi:r.name_vi},summary:{ko:r.summary_ko,vi:r.summary_vi},overview:{ko:r.overview_ko,vi:r.overview_vi}}};
  if(!document)throw new ApiError(409,'PRODUCT_CHANGED');
  if(!preview){
    const {rows}=await db.query('SELECT placement FROM superez_catalog.product_placements WHERE product_id=$1',[id]);
    return {id,productCode:r.productCode,productTier:r.productTier,slug,revision,publication,salesStatus,document:{...document,...(document.derivedPrice?{price:null}:{}),placements:rows.map(r=>r.placement)}};
  }
  const honeymoon=publicPackage(honeymoonDocument(document,false),await currencyPolicy(db));
  return {id,productCode:r.productCode,productTier:r.productTier,slug,revision,salesStatus,categoryId:r.category_id,destinationIds:[honeymoon.destination],name:honeymoon.name,honeymoon};
}
export function decodePackage(raw:unknown){
  const body=object(raw);
  if(!Object.hasOwn(body,'gzip'))return body;
  if(Object.keys(body).length!==1||typeof body.gzip!=='string'||body.gzip.length>16360)fail('document');
  try{
    const bytes=gunzipSync(Buffer.from(body.gzip,'base64'),{maxOutputLength:512*1024});
    return object(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));
  }catch{fail('document')}
}
export async function preparePackage(db:PoolClient,raw:unknown){
  const x=decodePackage(raw),input=object(x.document),publication=text(x.publication,'publication'),sales=text(x.salesStatus,'salesStatus');
  if(!['published','unpublished','draft'].includes(publication)||!['open','inquiry','closed'].includes(sales))fail('publication');
  const policy=await currencyPolicy(db);
  const d=honeymoonDocument(input,publication==='published');
  validatePackagePrices(d,policy);
  if(publication==='published'&&!d.price&&!d.quoteOnly&&(!x.id||Object.hasOwn(input,'quoteOnly')))fail('price');
  const placements=input.placements??['marketplace','destination'];
  if(!Array.isArray(placements)||placements.length>3||placements.some(p=>!['marketplace','destination','homepage'].includes(p))||new Set(placements).size!==placements.length)fail('placements');
  const document={...d,derivedPrice:!input.price&&!!d.price,placements,costVnd:input.costVnd==null?null:number(input.costVnd,'costVnd'),supplier:text(input.supplier,'supplier'),internal:text(input.internal,'internal',4000)};
  const id=x.id?text(x.id,'id'):randomUUID();
  if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))fail('id');
  if(!(await db.query('SELECT id FROM superez_catalog.destinations WHERE id=$1',[d.destination])).rowCount)fail('destination');
  const ids=d.gallery.map(a=>a.id);
  if((await db.query("SELECT id FROM superez_catalog.media_assets WHERE id=ANY($1::text[]) AND mime LIKE 'image/%'",[ids])).rowCount!==ids.length)fail('gallery');
  return {x,id,input,publication,sales,d,document};
}
export async function savePackage(db:PoolClient,actor:string,raw:unknown){
  const {x,id,input,publication,sales,d,document}=await preparePackage(db,raw);
  if(x.id){
    const {rows:[old]}=await db.query(base+' AND p.id=$1 FOR UPDATE OF p',[id]);
    retainPackageTiers(d.stays,old?.document?.stays);
    if(old?.document?.price&&(!Object.hasOwn(input,'price')&&!d.price||publication==='published'&&!d.price&&!d.quoteOnly))fail('price');
    if(publication==='published'&&!d.price&&!d.quoteOnly&&old?.publication!=='published')fail('price');
    if(!old||(!old.document&&(!x.legacy||publication!=='published'))||old.revision!==x.revision)throw new ApiError(409,'STALE_REVISION');
  }else{
    const slug=x.slug?key(x.slug,'slug'):'honeymoon-'+id;
    if(!slug.startsWith('honeymoon-'))fail('slug');
    if((await db.query(base+' AND (p.slug=$1 OR (p.primary_destination_id=$2 AND (lower(p.name_ko)=lower($3) OR lower(p.name_vi)=lower($4))))',[slug,d.destination,d.name.ko,d.name.vi])).rowCount)fail('name');
    await db.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id) VALUES($1,'experiences',$2,$3)",[id,slug,d.destination]);
  }
  const cover=d.gallery.find(a=>a.id===d.coverId),prefix='/api/v1/catalog/media/';
  const {rows:[saved]}=await db.query(`UPDATE superez_catalog.products SET product_tier=CASE WHEN $18::jsonb ? 'productTier' THEN $18::jsonb->>'productTier' ELSE product_tier END, name_ko=$2,name_vi=$3,summary_ko=$4,summary_vi=$5,overview_ko=$6,overview_vi=$7,
    primary_destination_id=$8,publication=$9,channels_configured=true,sales_status=$10,first_published_at=coalesce(first_published_at,CASE WHEN $9='published' THEN now() END),
    verified_at=CASE WHEN $9='published' THEN now() ELSE verified_at END,price_currency=CASE WHEN $16::int IS NULL THEN price_currency ELSE 'VND' END,
    price_amount=CASE WHEN $17 THEN $16::int ELSE price_amount END,
    price_mode=CASE WHEN $16::int IS NOT NULL THEN 'fixed' WHEN $17 THEN 'quote-only' ELSE coalesce(price_mode,'quote-only') END,
    price_unit=CASE WHEN $16::int IS NOT NULL THEN 'group' WHEN $17 THEN NULL ELSE price_unit END,
    price_group_size=CASE WHEN $17 THEN NULL ELSE price_group_size END,
    cover_url=$11,cover_alt_ko=$12,cover_alt_vi=$13,service_format='multi-day',duration_minutes=$14,duration_nights=$15,service_mode='package' WHERE id=$1 RETURNING revision`,
    [id,d.name.ko||null,d.name.vi||null,d.summary.ko||null,d.summary.vi||null,d.overview.ko||null,d.overview.vi||null,d.destination,publication,sales,
      cover?prefix+cover.id:null,cover?.alt.ko||null,cover?.alt.vi||null,d.days.length*1440||null,d.nights,publicPackage(d,await currencyPolicy(db)).marketPrices?.VND??d.price?.amount??null,!!d.price||Object.hasOwn(input,'price'),tierPatch(x)]);
  const previous=await db.query('SELECT id,asset_id,url,position,kind,alt_ko,alt_vi,caption_ko,caption_vi FROM superez_catalog.product_media WHERE product_id=$1 ORDER BY position',[id]);
  await db.query('INSERT INTO superez_catalog.honeymoon_management(product_id,document,original_gallery) VALUES($1,$2,$3) ON CONFLICT(product_id) DO UPDATE SET document=excluded.document',[id,document,JSON.stringify(previous.rows)]);
  const unchanged=previous.rows.length===d.gallery.length&&d.gallery.every((asset,i)=>{
    const old=previous.rows[i];
    return old.position===i&&old.kind==='image'&&old.asset_id===asset.id&&old.url===prefix+asset.id
      &&old.alt_ko===(asset.alt.ko||d.name.ko)&&old.alt_vi===(asset.alt.vi||d.name.vi)
      &&old.caption_ko===(asset.caption.ko||null)&&old.caption_vi===(asset.caption.vi||null);
  });
  if(!unchanged){
  await db.query('DELETE FROM superez_catalog.product_media WHERE product_id=$1',[id]);
  for(const [i,a] of d.gallery.entries())await db.query(`INSERT INTO superez_catalog.product_media(id,product_id,kind,url,alt_ko,alt_vi,position,asset_id,caption_ko,caption_vi)
    VALUES($1,$2,'image',$3,$4,$5,$6,$7,$8,$9)`,[previous.rows.find(r=>r.asset_id===a.id)?.id??randomUUID(),id,prefix+a.id,a.alt.ko||d.name.ko,a.alt.vi||d.name.vi,i,a.id,a.caption.ko||null,a.caption.vi||null]);
  }
  await db.query("DELETE FROM superez_catalog.product_placements WHERE product_id=$1 AND placement IN ('marketplace','destination','homepage') AND NOT (placement=ANY($2::text[]))",[id,document.placements]);
  for(const place of document.placements)await db.query('INSERT INTO superez_catalog.product_placements(product_id,placement,position) SELECT $1,$2,0 WHERE NOT EXISTS (SELECT 1 FROM superez_catalog.product_placements WHERE product_id=$1 AND placement=$2)',[id,place]);
  await db.query('INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action) VALUES($1,$2,$3,$4)',[id,saved.revision,actor,!x.id?'created':publication==='published'?'published':'updated']);
  return packageRead(db,id);
}

export async function simulatePackage(db:DB,body:unknown){
  const input=object(body),d=object(input.document);
  const h=honeymoonDocument({
    destination:'estimate',nights:0,maxLength:1000,labels:{},price:d.price,seasons:d.seasons,
    stays:Array.isArray(d.stays)?d.stays.map(s=>({...object(s),image:''})):d.stays,
    experiences:Array.isArray(d.experiences)?d.experiences.map(x=>({...object(x),image:''})):d.experiences
  },false),policy=await currencyPolicy(db);
  validatePackagePrices(h,policy);
  const offer=publicPackage(h,policy),config=object(input.configuration);
  const primary=packageEstimate(offer,config);
  try{
    const currency=primary.currency==='KRW'?'VND':'KRW';
    return {...primary,alternate:packageEstimate(offer,{...config,currency})};
  }catch(error){
    if(error instanceof ApiError&&error.status===422)return primary;
    throw error;
  }
}
