import {tierPatch} from '../catalog/product-tiers.ts';
import {randomUUID} from 'node:crypto';
import {readItinerary} from './tour-itinerary.ts';
import type {PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';
import {dailyDocument,publicDailyTour,object,text,pair,list,key,invalid,estimateDaily} from '../catalog/daily-tour.ts';
import {currencyPolicy,validateSale} from '../catalog/currency.ts';
import {saveMarket} from '../catalog/market-prices.ts';
type DB=Pick<PoolClient,'query'>;
export function dailyManagement(raw:unknown,live:boolean){
  const x=object(raw),daily=dailyDocument(x.dailyTour,live);
  const gallery=list(x.gallery,'gallery',40).map((v,i)=>{const a=object(v),p='gallery.'+i,id=text(a.id,p+'.id',64);
    if(!/^[a-f0-9]{64}$/.test(id))invalid(p+'.id');
    const proof=text(a.rightsProof,p+'.rightsProof',1000);if(live&&!proof)invalid(p+'.rightsProof');
    return {id,alt:pair(a.alt,p+'.alt',live),caption:pair(a.caption,p+'.caption'),rightsProof:proof};
  });
  if(new Set(gallery.map(a=>a.id)).size!==gallery.length)invalid('gallery');
  const coverId=text(x.coverId,'coverId',64);if((live||coverId)&&!gallery.some(a=>a.id===coverId))invalid('coverId');
  daily.itinerary.forEach((a,i)=>{
    if([...(a.assetId?[a.assetId]:[]),...a.extraAssetIds??[]].some(id=>!gallery.some(g=>g.id===id)))invalid('itinerary.'+i+'.assetId');
  });
  const placements=list(x.placements,'placements',2).map(v=>text(v,'placements'));
  if(placements.some(v=>!['marketplace','destination'].includes(v))||new Set(placements).size!==placements.length)invalid('placements');
  return {destination:key(x.destination,'destination'),name:pair(x.name,'name',live,180),summary:pair(x.summary,'summary',live,500),overview:pair(x.overview,'overview',live,5000),
    gallery,coverId,placements,dailyTour:daily,internalNotes:text(x.internalNotes,'internalNotes',2000)};
}
const base=`SELECT p.name_ko,p.name_vi,p.summary_ko,p.summary_vi,p.overview_ko,p.overview_vi,p.primary_destination_id,p.duration_minutes,p.cover_url,p.id,p.product_tier AS "productTier",p.product_code AS "productCode",p.slug,p.category_id AS "categoryId",p.publication,p.sales_status AS "salesStatus",p.revision,d.document FROM superez_catalog.products p LEFT JOIN superez_catalog.daily_tour_management d ON d.product_id=p.id WHERE (d.product_id IS NOT NULL OR ((p.category_id='private-tours' OR (p.category_id='experiences' AND p.slug ~* '(^|-)(day|daily)-tour(-|$)')) AND p.service_format IN ('day','half-day'))) AND NOT p.illustrative AND p.publication<>'archived'`;
export async function dailyList(db:DB){
  const {rows}=await db.query(base+' ORDER BY p.updated_at DESC');
  const policy=await currencyPolicy(db);
  return {items:rows.map(({document,...r})=>{
    const tour=document?.dailyTour;
    const adult=tour?.tiers.filter((v:any)=>v.active&&v.role==='adult'&&v.price.amount!=null)
      .sort((a:any,b:any)=>a.price.amount-b.price.amount)[0];
    return {id:r.id,productCode:r.productCode,productTier:r.productTier,slug:r.slug,publication:r.publication,salesStatus:r.salesStatus,revision:r.revision,
      name:document?.name??{ko:r.name_ko,vi:r.name_vi},destination:document?.destination??r.primary_destination_id,
      durationMinutes:tour?.durationMinutes??r.duration_minutes,coverId:document?.coverId??r.cover_url?.match(/[a-f0-9]{64}$/)?.[0],
      prices:adult?publicDailyTour(tour,policy).marketPrices?.[adult.key]:null};
  })};
}

export async function calculateDaily(db:DB,input:unknown){
  const body=object(input),tour=dailyDocument(body.dailyTour,false),config=object(body.configuration);
  const policy=await currencyPolicy(db);
  const vnd=estimateDaily(tour,{...config,currency:'VND'},0,policy);
  const krw=estimateDaily(tour,{...config,currency:'KRW'},0,policy);
  const counts=object(config.tierCounts);
  let cost=0,known=true,guests=0;
  for(const tier of tour.tiers){
    const n=Number(counts[tier.key]??0);
    guests+=n;
    if(n&&tier.cost==null)known=false;
    cost+=n*(tier.cost??0);
  }
  const zone=tour.pickupZones.find(z=>z.key===config.pickupZoneId);
  if(zone){
    if(zone.mode!=='included'&&zone.cost==null)known=false;
    cost+=(zone.cost??0)*(zone.unit==='guest'?guests:1);
  }
  const fee=zone?.mode==='included'?0:vnd.lines.find(line=>line.key===zone?.key)?.amount;
  return {vnd:vnd.total,krw:krw.total,subtotal:vnd.subtotal,fee:tour.transferEnabled?fee??null:0,
    cost:known?cost:null,profit:known&&vnd.total!=null?vnd.total-cost:null};
}
export async function dailyRead(db:DB,id:string,preview=false){
  const {rows:[r]}=await db.query(base+' AND p.id=$1',[id]);if(!r)throw new ApiError(404,'NOT_FOUND');
  if(!r.document){
    const {rows:media}=await db.query('SELECT asset_id AS id,alt_ko,alt_vi FROM superez_catalog.product_media WHERE product_id=$1 AND asset_id IS NOT NULL ORDER BY position',[id]);
    const {rows:content}=await db.query('SELECT kind,heading_ko,heading_vi,body_ko,body_vi FROM superez_catalog.product_content WHERE product_id=$1 ORDER BY position',[id]);
    const lines=(kind:string)=>content.filter(c=>c.kind===kind).map(c=>({ko:c.body_ko,vi:c.body_vi}));
    r.document={destination:r.primary_destination_id,name:{ko:r.name_ko,vi:r.name_vi},summary:{ko:r.summary_ko,vi:r.summary_vi},overview:{ko:r.overview_ko,vi:r.overview_vi},
      coverId:media.some(m=>r.cover_url?.endsWith(m.id))?r.cover_url.slice(-64):'',gallery:media.map(m=>({id:m.id,alt:{ko:m.alt_ko,vi:m.alt_vi},rightsProof:''})),
      placements:(await db.query('SELECT placement FROM superez_catalog.product_placements WHERE product_id=$1',[id])).rows.map(p=>p.placement),
      dailyTour:{durationMinutes:r.duration_minutes,
        itinerary:(await readItinerary(db,id))?.days.flatMap(day=>day.activities).map((a,i)=>({
          key:'activity-'+i,time:a.startTime??'',title:{ko:a.titleKo,vi:a.titleVi},
          description:{ko:a.descriptionKo,vi:a.descriptionVi},
          assetId:media.some(m=>m.id===a.image?.assetId)?a.image?.assetId:''
        }))??[],
        policies:content.filter(c=>c.kind==='policy').map((c,i)=>({key:'policy-'+i,title:{ko:c.heading_ko,vi:c.heading_vi},description:{ko:c.body_ko,vi:c.body_vi}})),
        faq:content.filter(c=>c.kind==='faq').map((c,i)=>({key:'faq-'+i,question:{ko:c.heading_ko,vi:c.heading_vi},answer:{ko:c.body_ko,vi:c.body_vi}})),highlights:lines('highlight'),includes:lines('included'),excludes:lines('excluded')}};
  }
  const d=dailyManagement(r.document,false);
  if(!preview)return {id:r.id,productCode:r.productCode,productTier:r.productTier,slug:r.slug,categoryId:r.categoryId,publication:r.publication,salesStatus:r.salesStatus,revision:r.revision,document:{...d,dailyTour:{...d.dailyTour,tiers:d.dailyTour.tiers.map(t=>({...t,profit:t.cost!=null&&t.price.amount!=null?t.price.amount-t.cost:null})),pickupZones:d.dailyTour.pickupZones.map(z=>({...z,profit:z.cost!=null&&z.price.amount!=null?z.price.amount-z.cost:null}))}}};
  const media=d.gallery.map(a=>({id:a.id,kind:'image',url:'/api/v1/admin/catalog/media/'+a.id,alt:a.alt,caption:a.caption}));
  return {id,slug:r.slug,categoryId:r.categoryId,serviceFormat:'day',revision:r.revision,name:d.name,summary:d.summary,overview:d.overview,destinationIds:[d.destination],media,cover:media.find(a=>a.id===d.coverId),dailyTour:publicDailyTour(d.dailyTour,await currencyPolicy(db)),salesStatus:r.salesStatus};
}
export async function dailyPreviewEstimate(db:DB,id:string,raw:unknown){const r=await dailyRead(db,id),x=object(raw);if(x.revision!==r.revision)throw new ApiError(409,'STALE_REVISION');return estimateDaily(dailyManagement(r.document,false).dailyTour,x.configuration,r.revision,await currencyPolicy(db))}
export async function prepareDaily(db:PoolClient,raw:unknown){
  const x=object(raw),id=x.id?text(x.id,'id'):randomUUID(),publication=text(x.publication,'publication'),salesStatus=text(x.salesStatus,'salesStatus');
  if(!/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/.test(id))invalid('id');
  if(!['draft','published','unpublished'].includes(publication)||!['open','inquiry','closed'].includes(salesStatus))invalid('publication');
  const policy=await currencyPolicy(db);
  const document=object(x.document),tour=object(document.dailyTour);
  for(const section of ['tiers','pickupZones']){
    const rows=tour[section];
    if(Array.isArray(rows))for(const [index,row] of rows.entries()){
      const p=object(row).price as any;
      if(p?.amount!=null||p?.source==='KRW')
        row.price=validateSale(p,policy,'document.dailyTour.'+section+'.'+index+'.price',section==='tiers'&&row.role!=='adult');
    }
  }
  const d=dailyManagement(document,publication==='published');
  if(!(await db.query('SELECT id FROM superez_catalog.destinations WHERE id=$1',[d.destination])).rowCount)invalid('destination');
  const ids=d.gallery.map(a=>a.id);if(ids.length&&(await db.query("SELECT id FROM superez_catalog.media_assets WHERE id=ANY($1::text[]) AND mime LIKE 'image/%'",[ids])).rowCount!==ids.length)invalid('gallery');
  return {x,id,publication,salesStatus,d};
}
export async function saveDaily(db:PoolClient,actor:string,raw:unknown){
  const {x,id,publication,salesStatus,d}=await prepareDaily(db,raw);
  if(x.id){const {rows:[old]}=await db.query(base+' AND p.id=$1 FOR UPDATE OF p',[id]);if(!old||old.revision!==x.revision)throw new ApiError(409,'STALE_REVISION')}
  else await db.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id) VALUES($1,'experiences',$2,$3)",[id,'daily-tour-'+id,d.destination]);
  const tiers=d.dailyTour.tiers.filter(t=>t.active&&t.role==='adult'&&t.price.amount!=null),minimum=tiers.length?Math.min(...tiers.map(t=>t.price.amount!)):null;
  const cover=d.gallery.find(a=>a.id===d.coverId),prefix='/api/v1/catalog/media/';
  const {rows:[saved]}=await db.query(`UPDATE superez_catalog.products SET product_tier=CASE WHEN $17::jsonb ? 'productTier' THEN $17::jsonb->>'productTier' ELSE product_tier END, name_ko=$2,name_vi=$3,summary_ko=$4,summary_vi=$5,overview_ko=$6,overview_vi=$7,
    primary_destination_id=$8,publication=$9,channels_configured=true,sales_status=$10,first_published_at=coalesce(first_published_at,CASE WHEN $9='published' THEN now() END),
    verified_at=CASE WHEN $9='published' THEN now() ELSE verified_at END,price_currency='VND',price_amount=$11::integer,
    price_mode=CASE WHEN $11::integer IS NULL THEN 'quote-only' ELSE 'starting' END,price_unit=CASE WHEN $11::integer IS NULL THEN NULL ELSE 'person' END,
    price_group_size=NULL,cover_url=$12,cover_alt_ko=$13,cover_alt_vi=$14,service_format=$15,duration_minutes=$16 WHERE id=$1 RETURNING revision`,
    [id,d.name.ko||null,d.name.vi||null,d.summary.ko||null,d.summary.vi||null,d.overview.ko||null,d.overview.vi||null,d.destination,publication,salesStatus,minimum,
      cover?prefix+cover.id:null,cover?.alt.ko||null,cover?.alt.vi||null,(d.dailyTour.durationMinutes??480)<=300?'half-day':'day',d.dailyTour.durationMinutes,tierPatch(x)]);
  await db.query('INSERT INTO superez_catalog.daily_tour_management(product_id,document) VALUES($1,$2) ON CONFLICT(product_id) DO UPDATE SET document=excluded.document',[id,d]);
  await db.query("DELETE FROM superez_catalog.product_content WHERE product_id=$1 AND heading_vi='daily-tour-v1'",[id]);
  const projection=JSON.stringify(publicDailyTour(d.dailyTour));if(projection.length>12000)invalid('contentLength');
  await db.query("INSERT INTO superez_catalog.product_content(id,product_id,kind,heading_ko,heading_vi,body_ko,body_vi,position) VALUES(gen_random_uuid(),$1,'section','daily-tour-v1','daily-tour-v1',$2,$2,0)",[id,projection]);
  const previous=await db.query('SELECT id,asset_id FROM superez_catalog.product_media WHERE product_id=$1',[id]);
  await db.query('DELETE FROM superez_catalog.product_media WHERE product_id=$1',[id]);
  for(const [i,a] of d.gallery.entries())await db.query(`INSERT INTO superez_catalog.product_media(id,product_id,kind,url,alt_ko,alt_vi,position,asset_id,caption_ko,caption_vi)
    VALUES($1,$2,'image',$3,$4,$5,$6,$7,$8,$9)`,[previous.rows.find(r=>r.asset_id===a.id)?.id??randomUUID(),id,prefix+a.id,a.alt.ko||d.name.ko,a.alt.vi||d.name.vi,i,a.id,a.caption.ko||null,a.caption.vi||null]);
  await db.query("DELETE FROM superez_catalog.product_placements WHERE product_id=$1 AND placement IN ('marketplace','destination') AND NOT (placement=ANY($2::text[]))",[id,d.placements]);
  for(const p of d.placements)await db.query('INSERT INTO superez_catalog.product_placements(product_id,placement,position) VALUES($1,$2,0) ON CONFLICT DO NOTHING',[id,p]);
  await db.query('INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action) VALUES($1,$2,$3,$4)',[id,saved.revision,actor,!x.id?'created':publication==='published'?'published':'updated']);
  const starting=tiers.find(t=>t.price.amount===minimum);
  if(starting){
    const {rows:[prior]}=await db.query("SELECT version,method,manual_krw,source_currency,cost_vnd FROM superez_catalog.market_prices WHERE product_id=$1 AND package_key='' FOR UPDATE",[id]);
    if(prior?.method!==starting.price.method||prior?.source_currency!==starting.price.source||prior?.manual_krw!==starting.price.manualKrw)
      await saveMarket(db,actor,{id,packageKey:'',method:starting.price.method,source:starting.price.source,manualKrw:starting.price.manualKrw,cost:prior?.cost_vnd??null,version:prior?.version??0});
  }
  return dailyRead(db,id);
}
