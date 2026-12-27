import {inventoryCategory,activeInventory,storedCategory} from '../catalog/category.ts';
import {productRegistry,salePrices} from '@superez/contracts/marketplace';
import {tierSchema,type ProductTier} from '@superez/contracts/marketplace';
import {checkedTier,retainPackageTiers} from '../catalog/product-tiers.ts';
import {canonicalizeVideoUrl} from '../catalog/video-url.ts';
import {inventoryGrid} from './inventory-grid.ts';
import type {AccommodationProtectedPreview} from '@superez/contracts';
import {TRAVEL_STYLE_IDS} from '@superez/contracts';
import { createHash,randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import {financeInput,financeOutput,readTourFinance,saveTourFinance} from './tour-finance.ts';
import type {TourFinance} from './tour-finance.ts';
import {saveMarket} from '../catalog/market-prices.ts';
import type {SalePrice} from '@superez/contracts/marketplace';
import {currencyPolicy,validateSale} from '../catalog/currency.ts';
import {marketPricing,projectPricing,readPricing,savePricing,tourPricingSchema} from './tour-pricing.ts';
import type {TourPricing} from './tour-pricing.ts';
import {readItinerary,saveItinerary,tourItinerarySchema,validateItinerary} from './tour-itinerary.ts';
import type {TourItinerary} from './tour-itinerary.ts';
import {sanitizeRichText} from './rich-text-sanitizer.ts';
import {accommodationSchema,readAccommodation,saveAccommodation} from './accommodation.ts';
import type {Accommodation} from './accommodation.ts';
import {composeListing} from '../catalog/routes.ts';

const columns = 'id, category_id, slug, primary_destination_id, name_ko, name_vi, summary_ko, summary_vi, publication, revision, updated_at, cover_url, overview_ko, overview_vi, service_format, duration_minutes, duration_nights, service_mode, product_tier, product_code, first_published_at';
const key = { type: 'string', minLength: 1, maxLength: 80, pattern: '^[a-z][a-z0-9-]*$' };
const copy = { type: ['string', 'null'], minLength: 1, maxLength: 12000, pattern: '^[^<>]*[^<>\\s][^<>]*$' };
const richCopy = { type: ['string', 'null'], minLength: 1, maxLength: 40000 };
const basic = { slug: key, destination: key, nameKo: copy, nameVi: copy, summaryKo: copy, summaryVi: copy };
const details = {
  overviewKo:richCopy,overviewVi:richCopy,
  serviceFormat:{type:['string','null'],enum:['multi-day','day','half-day','single-use','flexible',null]},
  durationMinutes:{type:['integer','null'],minimum:1,maximum:43200},
  durationNights:{type:['integer','null'],minimum:0,maximum:30},
  serviceMode:{type:['string','null'],enum:['package','land-tour','custom',null]},
  productTier:tierSchema,
  productCode:{type:['string','null'],minLength:2,maxLength:40,pattern:'^[A-Za-z0-9][A-Za-z0-9._-]{1,39}$'},
};
const properties = {...basic,...details};
const contentKinds=['highlight','included','excluded','section','policy','faq'] as const;
type ContentKind=typeof contentKinds[number];
type Content={id:string;kind:ContentKind;headingKo:string|null;headingVi:string|null;bodyKo:string;bodyVi:string};
const guid={type:'string',pattern:'^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'};
const assetHash={type:'string',pattern:'^[a-f0-9]{64}$'};
const galleryEditSchema={type:'array',maxItems:150,items:{type:'object',additionalProperties:false,
  required:['id','altKo','altVi'],properties:{id:guid,altKo:{...copy,type:'string'},altVi:{...copy,type:'string'},captionKo:copy,captionVi:copy,replaceAssetId:assetHash}}};
type GalleryEdit={id:string;altKo:string;altVi:string;captionKo?:string|null;captionVi?:string|null;replaceAssetId?:string};
const videoLinkSchema={type:'object',additionalProperties:false,required:['titleVi','titleKo'],properties:{
  url:{type:'string',maxLength:256},assetId:assetHash,titleVi:{...copy,type:'string',maxLength:180},titleKo:{...copy,type:'string',maxLength:180}}};
type VideoLink={url?:string;assetId?:string;titleVi:string;titleKo:string};
const videoEditSchema={type:'array',maxItems:20,items:{type:'object',additionalProperties:false,required:['id','altKo','altVi'],properties:{
  id:guid,altKo:{...copy,type:'string',maxLength:180},altVi:{...copy,type:'string',maxLength:180},url:{type:'string',maxLength:256},assetId:assetHash}}};
type VideoEdit={id:string;altKo:string;altVi:string;url?:string;assetId?:string};
const placementsSchema={type:'array',uniqueItems:true,maxItems:3,items:{type:'string',enum:['homepage','marketplace','destination']}};
const styleSelection={type:'array',uniqueItems:true,maxItems:TRAVEL_STYLE_IDS.length,items:{type:'string',enum:[...TRAVEL_STYLE_IDS]}};
const additionalDestinationsSchema={type:'array',uniqueItems:true,maxItems:20,items:key};
const contentSchema={type:'array',maxItems:120,items:{type:'object',additionalProperties:false,
  required:['id','kind','headingKo','headingVi','bodyKo','bodyVi'],properties:{
    id:guid,kind:{type:'string',enum:[...contentKinds]},headingKo:copy,headingVi:copy,
    bodyKo:{...copy,type:'string'},bodyVi:{...copy,type:'string'},
  }}};
export const draftSchema = {
  type: 'object', additionalProperties: false, required: Object.keys(basic), properties,
};
export const createSchema = {
  ...draftSchema, required: [...draftSchema.required.filter(k=>k!=='slug'), 'category'],
  properties: { ...properties, category: { type: 'string', enum: Object.keys(productRegistry).filter(id=>['catalog','tour','stay'].includes(productRegistry[id].editor)&&productRegistry[id].capabilities.create==='REQUIRED') } },
};
export const createTourSchema={type:'object',additionalProperties:false,
  required:['attempt','name','locale','destination','format','durationMinutes'],
  properties:{productTier:tierSchema,attempt:guid,name:{...copy,type:'string',maxLength:180},locale:{type:'string',enum:['vi','ko']},
    destination:key,format:{type:'string',enum:['day','half-day','multi-day']},
    durationMinutes:{type:'integer',minimum:1,maximum:43200}}};
export type TourStart={productTier?:ProductTier|null;attempt:string;name:string;locale:'vi'|'ko';destination:string;format:string;durationMinutes:number};
export const revisionSchema = {
  type: 'object', additionalProperties: false, required: ['revision'],
  properties: { revision: { type: 'integer', minimum: 1, maximum: 2147483646 } },
};
export const publishSchema = {
  type: 'object', additionalProperties: false, required: ['revision'],
  properties: {
    revision: revisionSchema.properties.revision,
    salesStatus: { type: 'string', enum: ['closed', 'inquiry', 'open'] },
  },
};
export const bulkArchiveSchema={type:'object',additionalProperties:false,required:['items'],properties:{
  items:{type:'array',minItems:1,maxItems:100,items:{type:'object',additionalProperties:false,
    required:['id','revision'],properties:{id:guid,revision:revisionSchema.properties.revision}}},
}};
export const bulkArchiveResult={type:'object',additionalProperties:false,required:['archived'],properties:{archived:{type:'integer'}}};
const marketSaleSchema={type:'object',additionalProperties:false,required:['method','amount','manualKrw','version','source'],properties:{
  method:{type:'string',enum:['manual','automatic']},source:{type:'string',enum:['VND','KRW']},
  version:{type:'integer',minimum:0},amount:{type:['integer','null'],minimum:1},manualKrw:{type:['integer','null'],minimum:1}
}};
export const updateSchema = {
  ...draftSchema, required: [...draftSchema.required, 'revision'],
  properties: { ...properties, publishNow:{type:'boolean'}, ...revisionSchema.properties,content:contentSchema,finance:financeInput,
    coverMediaId:guid,coverAssetId:assetHash,clearCover:{type:'boolean'},galleryEdit:galleryEditSchema,
    galleryOrder:{type:'array',uniqueItems:true,maxItems:150,items:{anyOf:[guid,assetHash]}},
    mediaOrder:{type:'array',uniqueItems:true,maxItems:150,items:{anyOf:[guid,assetHash,{type:'string',pattern:'^video:https://',maxLength:307}]}},
    placements:placementsSchema,styles:styleSelection,additionalDestinations:additionalDestinationsSchema,marketSale:marketSaleSchema,pricing:tourPricingSchema,itinerary:tourItinerarySchema,
    addVideo:videoLinkSchema,addVideos:{type:'array',maxItems:10,items:videoLinkSchema},removeVideo:guid,videoEdit:videoEditSchema,
    attachAssetIds:{type:'array',uniqueItems:true,maxItems:150,items:assetHash} },
};
export const accommodationCreateSchema={...createSchema,properties:{
  ...createSchema.properties,publishNow:{type:'boolean'},placements:placementsSchema,category:{type:'string',const:'accommodation'},accommodation:accommodationSchema,content:contentSchema,
}};
export const accommodationUpdateSchema={...updateSchema,properties:{...updateSchema.properties,accommodation:accommodationSchema}};
export const productParams = { type: 'object', additionalProperties: false, required: ['productId'],
  properties: { productId: { type: 'string', pattern: '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' } } };
export const listSchema = {
  type: 'object', additionalProperties: false,
  properties: { page: { type: 'string', pattern: '^[1-9][0-9]{0,3}$' }, category: { type: 'string', enum: ['private-tours','accommodation'] } },
};
export const recordSchema = {
  type: 'object', additionalProperties: false,
  required: ['id','category','slug','destination','nameKo','nameVi','summaryKo','summaryVi','publication','revision','updatedAt'],
  properties: {
    id: { type: 'string' }, category: { type: 'string' }, ...properties,
    hasBeenPublished:{type:'boolean'},
    coverUrl:{type:['string','null']},
    content:contentSchema,finance:financeOutput,accommodation:accommodationSchema,
    marketSale:marketSaleSchema,pricing:tourPricingSchema,itinerary:tourItinerarySchema,
    styles:{type:'array',items:{type:'string'}},additionalDestinations:additionalDestinationsSchema,priceGroupSize:{type:['integer','null']},
    placements:placementsSchema,priceMode:{type:['string','null']},priceAmount:{type:['integer','null']},priceUnit:{type:['string','null']},priceCurrency:{type:'string'},
    mediaOrder:{type:'array',items:guid},
    gallery:{type:'array',items:{type:'object',required:['id','url','altKo','altVi'],additionalProperties:false,
      properties:{id:guid,url:{type:'string'},altKo:{type:'string'},altVi:{type:'string'},captionKo:copy,captionVi:copy,
        assetId:{type:['string','null']},filename:{type:['string','null']},mime:{type:['string','null']},
        bytes:{type:['integer','null']},width:{type:['integer','null']},height:{type:['integer','null']}}}},
    videos:{type:'array',items:{type:'object',required:['id','url','altKo','altVi'],additionalProperties:false,
      properties:{id:guid,url:{type:'string'},altKo:{type:'string'},altVi:{type:'string'},
        assetId:{type:['string','null']},filename:{type:['string','null']},mime:{type:['string','null']},
        bytes:{type:['integer','null']},durationSeconds:{type:['integer','null']}}}},
    publication: { type: 'string', enum: ['draft','published','unpublished','archived'] },
    salesStatus: { type: 'string', enum: ['closed','inquiry','open'] },
    revision: { type: 'integer' }, updatedAt: { type: 'string' },
  },
};
export const lifecycleSchema = {
 type:'array',items:{type:'object',additionalProperties:false,
 required:['id','name','code','cover','category','publication','actor','deletedAt','revision','canPurge'],
 properties:{id:guid,slug:{type:'string'},serviceFormat:{type:['string','null']},name:{type:'string'},code:{type:'string'},cover:{type:['string','null']},
 category:{type:'string'},publication:{type:'string'},actor:{type:['string','null']},
 deletedAt:{type:['string','null']},revision:{type:'integer'},canPurge:{type:'boolean'}}}
};
export const pageSchema = {
  type: 'object', additionalProperties: false, required: ['items','hasMore'],
  properties: { items: { type: 'array', items: recordSchema }, hasMore: { type: 'boolean' } },
};
const publication = {type:'string',enum:['draft','published','unpublished','archived']};
const salesStatus = {type:'string',enum:['closed','inquiry','open']};
export const inventoryParams = {type:'object',additionalProperties:false,properties:{
  tiers:{type:'string',pattern:'^(COMFORT|PREMIUM|SIGNATURE|NONE)(,(COMFORT|PREMIUM|SIGNATURE|NONE)){0,3}$'},
  page:listSchema.properties.page, category:{type:'string',enum:Object.keys(productRegistry)}, publication, q:{type:'string',maxLength:120},
  limit:{type:'string',enum:['10','20','50','100']},destination:key,sales:salesStatus,
  format:{type:'string',enum:['multi-day','day','half-day','single-use','flexible']},
  review:{type:'string',enum:['needed','verified']},closedPublished:{type:'string',enum:['true','false']},
  nonPublic:{type:'string',enum:['true']},
  style:{type:'string',enum:[...TRAVEL_STYLE_IDS]},
  minMinutes:{type:'string',pattern:'^[0-9]{1,5}$'},maxMinutes:{type:'string',pattern:'^[0-9]{1,5}$'},
  minPrice:{type:'string',pattern:'^[0-9]{1,9}$'},maxPrice:{type:'string',pattern:'^[0-9]{1,9}$'},
  sort:{type:'string',enum:['recent','oldest','slug','title']},
  grid:{type:'string',enum:['1']},lang:{type:'string',enum:['ko','vi']},money:{type:'string',enum:['KRW','VND']},
  direction:{type:'string',enum:['asc','desc']},channel:placementsSchema.items,
  column:{type:'string',enum:['code','name','destination','duration','KRW','VND','completion','publication','sales','updated','images','videos','rooms','stars']},
}};
export const inventorySchema = {type:'object',additionalProperties:false,required:['items','total','counts'],properties:{
  items:{type:'array',items:{...recordSchema,required:[...recordSchema.required,'salesStatus','editable','needsReview'],properties:{
    ...recordSchema.properties,grid:{type:'object',additionalProperties:true},publication,salesStatus,editable:{type:'boolean'},needsReview:{type:'boolean'},
    priceMode:{type:['string','null']},priceAmount:{type:['integer','null']},priceUnit:{type:['string','null']},
    priceCurrency:{type:'string',enum:['KRW','VND']},
    propertyType:{type:['string','null']},starRating:{type:['integer','null']},district:{type:['string','null']},roomTypeCount:{type:['integer','null']},
  }}},
  total:{type:'integer'},
  metrics:{type:'object',required:['all','needsReview','open','closedPublished'],additionalProperties:false,
    properties:Object.fromEntries(['all','needsReview','open','closedPublished','closed'].map(k=>[k,{type:'integer'}]))},
  counts:{type:'object',required:publication.enum,additionalProperties:false,
    properties:Object.fromEntries(publication.enum.map(status=>[status,{type:'integer'}]))},
}};
type InventoryRow = Row & {property_type:string|null;star_rating:number|null;district:string|null;room_count:number|null;sales_status:string;editable:boolean;needs_review:boolean;price_mode:string|null;price_amount:number|null;price_unit:string|null;price_currency:string;additional_destinations:string[]};
export type InventoryQuery = Partial<Record<keyof typeof inventoryParams.properties,string>>;
export async function listInventory(db:Pick<PoolClient,'query'>,query:InventoryQuery){
  const order=query.sort==='oldest'?'updated_at ASC,id':query.sort==='slug'?'slug,id':
    query.sort==='title'?'name_vi NULLS LAST,name_ko NULLS LAST,id':'updated_at DESC,id';
  const limit=Number(query.limit??50);
  const args=[query.category??null,query.q?.trim()||null,query.publication??null,(Number(query.page??1)-1)*limit,
    limit,query.destination,query.sales,query.format,query.review,query.closedPublished,query.minMinutes,query.maxMinutes,
    query.minPrice,query.maxPrice,query.style,query.nonPublic];
  if((query.minMinutes&&query.maxMinutes&&Number(query.minMinutes)>Number(query.maxMinutes))||
    (query.minPrice&&query.maxPrice&&Number(query.minPrice)>Number(query.maxPrice)))throw new ApiError(422,'INVALID_CATALOG_RANGE');
  if(query.grid)return inventoryGrid(db,query);
  const {rows:[result]}=await db.query<{
    items:InventoryRow[]; counts:Record<string,number>; total:number;metrics:Record<string,number>;
  }>(`WITH base AS (
    SELECT ${columns},sales_status,price_mode,price_amount,price_unit,price_currency,verified_at IS NULL AS needs_review,(publication IN ('draft','published','unpublished')
      AND category_id IN ('private-tours','accommodation')) AS editable,
      ARRAY(SELECT d.destination_id::text FROM superez_catalog.product_destinations d WHERE d.product_id=products.id AND d.destination_id<>products.primary_destination_id ORDER BY d.destination_id) AS additional_destinations
    FROM superez_catalog.products WHERE NOT illustrative AND ${activeInventory}
      AND ($1::text IS NULL OR (${inventoryCategory})=$1)
  ), scoped AS (
    SELECT * FROM base WHERE ($2::text IS NULL OR id::text=lower($2) OR strpos(lower(slug), lower($2))>0
        OR strpos(lower(name_vi), lower($2))>0 OR strpos(lower(name_ko), lower($2))>0
        OR strpos(lower(coalesce(product_code,'')), lower($2))>0)
      AND ($6::text IS NULL OR primary_destination_id=$6 OR $6 = ANY(additional_destinations)) AND ($7::text IS NULL OR sales_status=$7)
      AND ($8::text IS NULL OR service_format=$8) AND ($9::text IS NULL OR needs_review=($9='needed'))
      AND ($11::int IS NULL OR duration_minutes >= $11) AND ($12::int IS NULL OR duration_minutes <= $12)
      AND ($13::int IS NULL OR price_amount >= $13) AND ($14::int IS NULL OR price_amount <= $14)
      AND ($15::text IS NULL OR EXISTS (SELECT 1 FROM superez_catalog.product_styles s WHERE s.product_id=base.id AND s.style=$15))
  ), filtered AS (SELECT * FROM scoped WHERE ($3::text IS NULL OR publication=$3)
    AND ($10::text IS NULL OR (publication='published' AND sales_status='closed'))
    AND ($16::text IS NULL OR publication IN ('draft','unpublished'))),
  page AS (SELECT * FROM filtered ORDER BY ${order} LIMIT $5 OFFSET $4)
  SELECT coalesce((SELECT json_agg(items ORDER BY ${order}) FROM (
      SELECT page.*, a.profile->>'propertyType' AS property_type,
        NULLIF(a.profile->>'starRating','')::int AS star_rating,a.profile->>'district' AS district,
        CASE WHEN a.product_id IS NOT NULL THEN (SELECT count(*)::int FROM superez_catalog.accommodation_rooms r
          WHERE r.product_id=page.id) END AS room_count
      FROM page LEFT JOIN superez_catalog.accommodation_profiles a ON a.product_id=page.id
    ) items),'[]') AS items,
    (SELECT count(*)::int FROM filtered) AS total,
    (SELECT json_build_object('all',count(*),'needsReview',count(*) FILTER (WHERE needs_review),
      'open',count(*) FILTER (WHERE sales_status='open'),
      'closedPublished',count(*) FILTER (WHERE publication='published' AND sales_status='closed')) FROM base) AS metrics,
    (SELECT json_build_object('draft',count(*) FILTER (WHERE publication='draft'),
      'published',count(*) FILTER (WHERE publication='published'),
      'unpublished',count(*) FILTER (WHERE publication='unpublished'),
      'archived',count(*) FILTER (WHERE publication='archived')) FROM base) AS counts`,args);
  return {total:result.total,counts:result.counts,metrics:result.metrics,items:result.items.map(row=>({
    ...dto({...row,updated_at:new Date(row.updated_at)}),salesStatus:row.sales_status,editable:row.editable,needsReview:row.needs_review,
    priceMode:row.price_mode,priceAmount:row.price_amount,priceUnit:row.price_unit,priceCurrency:row.price_currency,
    additionalDestinations:row.additional_destinations??[],
    ...(row.category_id==='accommodation'?{propertyType:row.property_type,starRating:row.star_rating,
      district:row.district,roomTypeCount:row.room_count}:{}),
  }))};
}
export type DraftInput = {
  slug: string; destination: string; nameKo: string|null; nameVi: string|null; summaryKo: string|null; summaryVi: string|null;
  overviewKo?:string|null;overviewVi?:string|null;serviceFormat?:string|null;durationMinutes?:number|null;
  durationNights?:number|null;serviceMode?:string|null;productCode?:string|null;productTier?:ProductTier|null;
  content?:Content[];
  accommodation?:Accommodation;
  finance?:TourFinance;
  coverMediaId?:string;
  coverAssetId?:string;
  clearCover?:boolean;
  galleryEdit?:GalleryEdit[];
  galleryOrder?:string[];
  mediaOrder?:string[];
  addVideo?:VideoLink;
  addVideos?:VideoLink[];
  removeVideo?:string;
  videoEdit?:VideoEdit[];
  attachAssetIds?:string[];
  placements?:string[];
  styles?:string[];
  additionalDestinations?:string[];
  marketSale?:SalePrice&{version:number};
  pricing?:TourPricing;
  itinerary?:TourItinerary;
};
type Row = {
  id:string; category_id:string; slug:string; primary_destination_id:string; name_ko:string|null; name_vi:string|null;
  summary_ko:string|null; summary_vi:string|null; publication:string; revision:number; updated_at:Date;cover_url:string|null;
  overview_ko:string|null;overview_vi:string|null;service_format:string|null;duration_minutes:number|null;
  duration_nights:number|null;service_mode:string|null;product_tier:ProductTier|null;product_code:string|null;first_published_at:Date|null;
};
function dto(row:Row) {
  return {id:row.id, category:row.category_id, slug:row.slug, destination:row.primary_destination_id,
    nameKo:row.name_ko,nameVi:row.name_vi,summaryKo:row.summary_ko,summaryVi:row.summary_vi,
    publication:row.publication, revision:row.revision, updatedAt:row.updated_at.toISOString(),coverUrl:row.cover_url,
    overviewKo:row.overview_ko,overviewVi:row.overview_vi,serviceFormat:row.service_format,durationMinutes:row.duration_minutes,
    durationNights:row.duration_nights,serviceMode:row.service_mode,productCode:row.product_code,productTier:row.product_tier,hasBeenPublished:Boolean(row.first_published_at)};
}
const editable = "illustrative = false AND publication IN ('draft','published','unpublished','archived') AND category_id IN ('private-tours','accommodation')";
export async function listDrafts(db:Pick<PoolClient,'query'>, page:number, category?:string) {
  const {rows}=await db.query<Row>(`SELECT ${columns} FROM superez_catalog.products WHERE ${editable}
    AND ($2::text IS NULL OR category_id=$2) ORDER BY updated_at DESC,id LIMIT 51 OFFSET $1`,[(page-1)*50,category??null]);
  return {items:rows.slice(0,50).map(dto),hasMore:rows.length>50};
}
export async function readDraft(db:Pick<PoolClient,'query'>,id:string) {
  const {rows:[row]}=await db.query<Row>(`SELECT ${columns} FROM superez_catalog.products WHERE id=$1 AND illustrative = false AND ${activeInventory}`,[id]);
  if(!row)throw new ApiError(404,'NOT_FOUND');
  if(!['private-tours','accommodation'].includes(row.category_id)){
    const {rows:[meta]}=await db.query(`SELECT channels_configured,sales_status AS "salesStatus",price_mode AS "priceMode",
      ARRAY(SELECT placement FROM superez_catalog.product_placements WHERE product_id=$1) AS placements
      FROM superez_catalog.products WHERE id=$1`,[id]);
    const {channels_configured,...business}=meta;
    if(!channels_configured&&row.category_id!=='golf'&&!business.placements.includes('marketplace'))
      business.placements.push('marketplace');
    if(['attraction-tickets','cruises'].includes(row.category_id)){
      const {rows:[sale]}=await db.query(`SELECT COALESCE(m.version,0) AS version,COALESCE(m.method,'automatic') AS method,
        COALESCE(m.source_currency,p.price_currency,'VND') AS source,
        COALESCE(m.sale_vnd,CASE WHEN p.price_currency='VND' THEN p.price_amount END) AS amount,
        COALESCE(m.manual_krw,CASE WHEN p.price_currency='KRW' THEN p.price_amount END) AS "manualKrw"
        FROM superez_catalog.products p LEFT JOIN superez_catalog.market_prices m ON m.product_id=p.id AND m.package_key=''
        WHERE p.id=$1`,[id]);
      business.marketSale=sale;
    }
    if(row.category_id==='cruises')business.itinerary=await readItinerary(db,id);
    return {...dto(row),...business,...await readProductMedia(db,id),content:await readContent(db,id)};
  }
  const media=await readProductMedia(db,id);
  return {...dto(row),content:await readContent(db,id),...media,
    ...(row.category_id==='private-tours'?await readTourExtras(db,id):await readAccommodation(db,id))};
}
async function readProductMedia(db:Pick<PoolClient,'query'>,id:string){
  const {rows:gallery}=await db.query(`SELECT m.id,m.url,m.alt_ko AS "altKo",m.alt_vi AS "altVi",m.caption_ko AS "captionKo",m.caption_vi AS "captionVi",
      m.asset_id AS "assetId",a.filename,a.mime,a.byte_size AS "bytes",a.width,a.height
    FROM superez_catalog.product_media m
    LEFT JOIN superez_catalog.media_assets a ON a.id=m.asset_id
    WHERE m.product_id=$1 AND m.kind='image' ORDER BY m.position,m.id`,[id]);
  const {rows:videos}=await db.query(`SELECT m.id,m.url,m.alt_ko AS "altKo",m.alt_vi AS "altVi",
      m.asset_id AS "assetId",a.filename,a.mime,a.byte_size AS "bytes",a.duration_seconds AS "durationSeconds"
    FROM superez_catalog.product_media m
    LEFT JOIN superez_catalog.media_assets a ON a.id=m.asset_id
    WHERE m.product_id=$1 AND m.kind='video' ORDER BY m.position,m.id`,[id]);
  const {rows:ordered}=await db.query<{id:string}>(
    'SELECT id FROM superez_catalog.product_media WHERE product_id=$1 ORDER BY position,id',[id]);
  return {gallery,videos,mediaOrder:ordered.map(item=>item.id)};
}
async function readTourExtras(db:Pick<PoolClient,'query'>,id:string){
  const finance=await readTourFinance(db,id);
  const {rows:[business]}=await db.query(`SELECT p.sales_status AS "salesStatus",p.price_group_size AS "priceGroupSize",p.price_mode AS "priceMode",
    p.price_amount AS "priceAmount",p.price_unit AS "priceUnit",p.price_currency AS "priceCurrency",
    ARRAY(SELECT s.style FROM superez_catalog.product_styles s WHERE s.product_id=p.id ORDER BY s.style) AS styles
    ,ARRAY(SELECT x.placement FROM superez_catalog.product_placements x WHERE x.product_id=p.id ORDER BY x.placement) AS placements
    ,ARRAY(SELECT d.destination_id::text FROM superez_catalog.product_destinations d WHERE d.product_id=p.id AND d.destination_id<>p.primary_destination_id ORDER BY d.destination_id)
      || CASE WHEN p.includes_hoi_an THEN ARRAY['hoi-an'] ELSE ARRAY[]::text[] END AS "additionalDestinations"
    FROM superez_catalog.products p WHERE p.id=$1`,[id]);
  return {finance,...business,pricing:await readPricing(db,id),itinerary:await readItinerary(db,id)};
}
export async function archiveTours(db:PoolClient,actor:string,items:{id:string;revision:number}[]){
  const ids=items.map(item=>item.id.toLowerCase());
  if(new Set(ids).size!==items.length)throw new ApiError(422,'INVALID_CATALOG_SELECTION');
  const {rowCount}=await db.query(`SELECT id FROM superez_catalog.products WHERE id=ANY($1::uuid[])
    AND category_id='private-tours' AND publication='draft' AND ${editable} ORDER BY id FOR UPDATE`,[ids]);
  if(rowCount!==items.length)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
  for(const item of items)await updateDraft(db,actor,item.id,item.revision);
  return {archived:items.length};
}
async function readContent(db:Pick<PoolClient,'query'>,id:string){
  const {rows}=await db.query<Content>(`SELECT id,kind,heading_ko AS "headingKo",heading_vi AS "headingVi",
    body_ko AS "bodyKo",body_vi AS "bodyVi" FROM superez_catalog.product_content
    WHERE product_id=$1 ORDER BY kind,position`,[id]);
  return rows;
}
async function replaceContent(db:PoolClient,id:string,content:Content[]){
  const ids=new Set(content.map(item=>item.id.toLowerCase()));
  if(ids.size!==content.length||content.some(item=>
    (item.headingKo===null)!==(item.headingVi===null)||
    (['section','policy','faq'].includes(item.kind)&&item.headingKo===null))){
    throw new ApiError(422,'INVALID_CATALOG_CONTENT');
  }
  await db.query('DELETE FROM superez_catalog.product_content WHERE product_id=$1',[id]);
  const positions=new Map<ContentKind,number>();
  for(const item of content){
    const position=positions.get(item.kind)??0;
    positions.set(item.kind,position+1);
    await db.query(`INSERT INTO superez_catalog.product_content
      (id,product_id,kind,heading_ko,heading_vi,body_ko,body_vi,position) VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,
    [item.id,id,item.kind,item.headingKo?.trim()??null,item.headingVi?.trim()??null,item.bodyKo.trim(),item.bodyVi.trim(),position]);
  }
}
function values(input:DraftInput){
  return [input.slug,input.destination,input.nameKo?.trim()??null,input.nameVi?.trim()??null,
    input.summaryKo?.trim()??null,input.summaryVi?.trim()??null];
}
async function writeAudit(db:PoolClient,row:Row,actor:string,action:string){
  await db.query('INSERT INTO superez_catalog.admin_product_audit(product_id,revision,actor_id,action) VALUES($1,$2,$3,$4)',
    [row.id,row.revision,actor,action]);
  return dto(row);
}
export async function createDraft(db:PoolClient,actor:string,input:DraftInput&{category:string},id:string=randomUUID()){
  if(productRegistry[input.category]?.editor==='catalog'&&Object.keys(input).some(k=>!['category','nameVi','nameKo','summaryVi','summaryKo','destination','productTier'].includes(k)))
    throw new ApiError(422,'INVALID_CATALOG_PRODUCT');
  if(input.category==='private-tours')validateTourDuration(input.serviceFormat??null,input.durationMinutes??null,input.durationNights??null);
  const {rows:[row]}=await db.query<Row>(`INSERT INTO superez_catalog.products
    (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,service_format,duration_minutes,product_tier,price_mode)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING ${columns}`,
    [id,input.category,...values({...input,slug:input.slug||input.category+"-"+id}),sanitizeRichText(input.overviewKo),sanitizeRichText(input.overviewVi),input.serviceFormat,input.durationMinutes,input.productTier??null,
     productRegistry[input.category]?.editor==='catalog'&&!productRegistry[input.category].priced?'quote-only':null]);
  if(input.placements)await db.query('UPDATE superez_catalog.products SET channels_configured=true WHERE id=$1',[id]);
  await setChannels(db,id,input.placements??['marketplace','destination'],row.category_id);
  if(input.accommodation)await saveAccommodation(db,id,input.accommodation,row.category_id,canonicalizeVideoUrl);
  if(input.category==='accommodation'&&input.content)await replaceContent(db,id,input.content);
  await writeAudit(db,row,actor,'created');
  return input.category==='private-tours'?{...dto(row),salesStatus:'closed'}:readDraft(db,id);
}
export async function startPrivateTour(db:PoolClient,actor:string,input:TourStart){
  const minutes=input.durationMinutes;
  if(input.format==='multi-day'?(minutes<2880||minutes%1440!==0):minutes>1440)
    throw new ApiError(422,'INVALID_TOUR_DURATION');
  const hash=createHash('sha256').update('superez:tour:'+actor+':'+input.attempt.toLowerCase()).digest('hex');
  const id=`${hash.slice(0,8)}-${hash.slice(8,12)}-5${hash.slice(13,16)}-a${hash.slice(17,20)}-${hash.slice(20,32)}`;
  const {rowCount}=await db.query('SELECT id FROM superez_catalog.products WHERE id=$1',[id]);
  if(rowCount)return readDraft(db,id);
  const name=input.name.trim();
  const stem=name.toLowerCase().replace(/đ/g,'d').normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'-')
    .replace(/^-|-$/g,'').slice(0,45).replace(/-$/,'');
  return createDraft(db,actor,{productTier:input.productTier,category:'private-tours',slug:`tour-${stem?stem+'-':''}${hash.slice(0,24)}`,
    destination:input.destination,nameVi:input.locale==='vi'?name:null,nameKo:input.locale==='ko'?name:null,
    summaryVi:null,summaryKo:null,serviceFormat:input.format,durationMinutes:minutes},id);
}
export async function duplicateEditorDraft(db:PoolClient,actor:string,sourceId:string,revision:number,
  options:{pricing?:boolean;itinerary?:boolean;content?:boolean;rooms?:boolean}={},tourOnly=false){
  const {rows:[source]}=await db.query<Row>(`SELECT ${columns} FROM superez_catalog.products
    WHERE id=$1 AND revision=$2 AND NOT illustrative AND publication<>'archived'
      AND NOT EXISTS (SELECT 1 FROM superez_catalog.daily_tour_management WHERE product_id=$1)
      AND NOT EXISTS (SELECT 1 FROM superez_catalog.honeymoon_management WHERE product_id=$1) FOR UPDATE`,[sourceId,revision]);
  if(!source)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
  const category=source.category_id;
  if((tourOnly&&category!=='private-tours')||!['tour','catalog','stay'].includes(productRegistry[category]?.editor))
    throw new ApiError(404,'NOT_FOUND');
  return copyDraft(db,actor,sourceId,revision,category,options);
}
async function copyDraft(db:PoolClient,actor:string,sourceId:string,revision:number,category:string,
  options:{pricing?:boolean;itinerary?:boolean;content?:boolean;rooms?:boolean}){
  const {pricing=true,itinerary=true,content=true}=options;
  const id=randomUUID();
  const {rows:[row]}=await db.query<Row>(`INSERT INTO superez_catalog.products
    (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
      service_format,duration_minutes,duration_nights,service_mode,cover_url,cover_alt_ko,cover_alt_vi,price_mode,price_amount,price_unit,price_group_size,price_currency,includes_hoi_an,product_tier)
    SELECT $3,category_id,$4,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
      service_format,duration_minutes,duration_nights,service_mode,cover_url,cover_alt_ko,cover_alt_vi,
      CASE WHEN $5 THEN price_mode ELSE 'quote-only' END,
      CASE WHEN $5 THEN price_amount END,CASE WHEN $5 THEN price_unit END,
      CASE WHEN $5 THEN price_group_size END,price_currency,includes_hoi_an,product_tier
    FROM superez_catalog.products WHERE id=$1 AND revision=$2 AND category_id=$6 AND NOT illustrative
    RETURNING ${columns}`,[sourceId,revision,id,(category==='private-tours'?'tour':category)+'-'+id,pricing,category]);
  if(!row)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');

  const ids=[sourceId,id];
  await db.query(`INSERT INTO superez_catalog.product_content
    (id,product_id,kind,heading_ko,heading_vi,body_ko,body_vi,position)
    SELECT gen_random_uuid(),$2,kind,heading_ko,heading_vi,body_ko,body_vi,position
    FROM superez_catalog.product_content WHERE product_id=$1 AND CASE WHEN kind='section' THEN $3::boolean ELSE $4::boolean END`,[...ids,itinerary,content]);
  await db.query(`INSERT INTO superez_catalog.product_media
    (id,product_id,kind,url,alt_ko,alt_vi,position,caption_ko,caption_vi,asset_id)
    SELECT gen_random_uuid(),$2,kind,url,alt_ko,alt_vi,position,caption_ko,caption_vi,asset_id
    FROM superez_catalog.product_media WHERE product_id=$1`,ids);
  await db.query(`INSERT INTO superez_catalog.product_styles(product_id,style)
    SELECT $2,style FROM superez_catalog.product_styles WHERE product_id=$1`,ids);
  await db.query(`INSERT INTO superez_catalog.product_destinations(product_id,destination_id)
    SELECT $2,destination_id FROM superez_catalog.product_destinations WHERE product_id=$1`,ids);
  if(category==='accommodation'){
    await db.query(`INSERT INTO superez_catalog.accommodation_profiles(product_id,profile)
      SELECT $2,profile FROM superez_catalog.accommodation_profiles WHERE product_id=$1`,ids);
    if(options.rooms)await db.query(`INSERT INTO superez_catalog.accommodation_rooms(product_id,id,position,details)
      SELECT $2,new_id,position,jsonb_set(details,'{id}',to_jsonb(new_id))
      FROM (SELECT gen_random_uuid() AS new_id,position,details FROM superez_catalog.accommodation_rooms WHERE product_id=$1) rooms`,ids);
  }
  if(pricing&&['cruises','attraction-tickets'].includes(category))
    await db.query(`INSERT INTO superez_catalog.market_prices(product_id,package_key,method,manual_krw,sale_vnd,source_currency,actor_id)
      SELECT $2,package_key,method,manual_krw,sale_vnd,source_currency,$3 FROM superez_catalog.market_prices
      WHERE product_id=$1 AND package_key=''`,[...ids,actor]);
  if(pricing&&category==='private-tours')await db.query(`INSERT INTO superez_catalog.private_tour_pricing(product_id,currency,configuration)
    SELECT $2,currency,configuration FROM superez_catalog.private_tour_pricing WHERE product_id=$1`,ids);
  if(itinerary)await db.query(`INSERT INTO superez_catalog.private_tour_itinerary(product_id,days)
    SELECT $2,days FROM superez_catalog.private_tour_itinerary WHERE product_id=$1`,ids);
  await writeAudit(db,row,actor,'created');
  return readDraft(db,id);
}
function validateTourDuration(format:string|null,minutes:number|null,nights:number|null){
  if(minutes!==null&&(
    (format==='multi-day'&&(minutes<2880||minutes>43200||minutes%1440!==0))||
    (['day','half-day'].includes(format??'')&&(minutes<1||minutes>1440))
  ))throw new ApiError(422,'INVALID_TOUR_DURATION',[{path:'durationMinutes',code:'INVALID_RANGE'}]);
  if(format==='multi-day'&&nights!==null&&minutes!==null&&nights>=minutes/1440)
    throw new ApiError(422,'INVALID_TOUR_DURATION',[{path:'durationNights',code:'NIGHTS_EXCEED_DURATION'}]);
}
async function requirePublishableMediaRights(db:Pick<PoolClient,'query'>,id:string){
  const {rows:[state]}=await db.query<{rights:string|null;present:boolean}>(`SELECT
    a.profile->>'mediaRightsStatus' AS rights,
    (p.cover_url IS NOT NULL
    OR coalesce(p.overview_ko,'') ~* '/api/v1/(admin/)?catalog/media/'
    OR coalesce(p.overview_vi,'') ~* '/api/v1/(admin/)?catalog/media/'
    OR EXISTS (SELECT 1 FROM superez_catalog.product_media m WHERE m.product_id=p.id)
    OR EXISTS (SELECT 1 FROM superez_catalog.accommodation_rooms r WHERE r.product_id=p.id AND (
      nullif(r.details->>'coverUrl','') IS NOT NULL
      OR coalesce(r.details->'gallery','[]'::jsonb)<>'[]'::jsonb
      OR coalesce(r.details->'videos','[]'::jsonb)<>'[]'::jsonb))
    OR EXISTS (SELECT 1 FROM superez_catalog.product_content c WHERE c.product_id=p.id AND (
      c.body_ko ~* '/api/v1/(admin/)?catalog/media/' OR c.body_vi ~* '/api/v1/(admin/)?catalog/media/'))) AS present
    FROM superez_catalog.products p
    LEFT JOIN superez_catalog.accommodation_profiles a ON a.product_id=p.id
    WHERE p.id=$1`,[id]);
  if(state?.rights==='unverified'&&state.present){
    throw new ApiError(422,'CATALOG_MEDIA_RIGHTS_UNVERIFIED',[{path:'media',code:'MEDIA_RIGHTS_UNVERIFIED'}]);
  }
}

export const gridActionSchema={type:'object',additionalProperties:false,required:['items','action'],properties:{
  items:{type:'array',minItems:1,maxItems:100,items:{type:'object',additionalProperties:false,required:['id','revision'],properties:{id:guid,...revisionSchema.properties}}},
  productTier:tierSchema,action:{type:'string',enum:['tier','publish','resume','pause','hide','archive','channels']},placements:placementsSchema
}};
export const gridResultSchema={type:'object',additionalProperties:false,required:['results'],properties:{
  results:{type:'array',items:{type:'object',additionalProperties:false,required:['id','status'],properties:{id:guid,status:{type:'string'},field:{type:'string'}}}}
}};
export async function changeInventory(db:PoolClient,actor:string,id:string,revision:number,action:string,placements?:string[],productTier?:ProductTier|null){
  const {rows:[item]}=await db.query(`SELECT p.category_id,p.publication,p.revision,p.sales_status,p.price_mode,p.slug,
    g.document AS golf,d.document AS daily,h.document AS honeymoon FROM superez_catalog.products p
    LEFT JOIN superez_catalog.golf_management g ON g.product_id=p.id
    LEFT JOIN superez_catalog.daily_tour_management d ON d.product_id=p.id
    LEFT JOIN superez_catalog.honeymoon_management h ON h.product_id=p.id
    WHERE p.id=$1 AND NOT p.illustrative AND (${storedCategory('p')}) NOT IN ('dining','experiences') FOR UPDATE OF p`,[id]);
  if(!item)throw new ApiError(404,'NOT_FOUND');
  if(item.revision!==revision)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
  const invalid=()=>new ApiError(409,'INVALID_PUBLICATION_TRANSITION');
  if(item.publication==='archived')throw invalid();
  if(action==='tier'){
    const {rows:[changed]}=await db.query<Row>(`UPDATE superez_catalog.products SET product_tier=$3
      WHERE id=$1 AND revision=$2 AND product_tier IS DISTINCT FROM $3 RETURNING ${columns}`,[id,revision,checkedTier(productTier)]);
    if(changed)await writeAudit(db,changed,actor,'updated');
    return;
  }
  if(action==='channels'||action==='archive'){
    if(action==='archive'&&item.publication!=='draft')throw invalid();
    if(action==='channels'){
      if(!placements||placements.includes('homepage')&&(!item.honeymoon&&(item.category_id!=='private-tours'||item.daily)))throw invalid();
      await setChannels(db,id,placements,item.honeymoon?'honeymoon':item.category_id);
      // These editors reload the saved document on the next edit.
      if(item.daily)await db.query("UPDATE superez_catalog.daily_tour_management SET document=jsonb_set(document,'{placements}',to_jsonb($2::text[])) WHERE product_id=$1",[id,placements]);
      if(item.golf)await db.query("UPDATE superez_catalog.golf_management SET document=jsonb_set(document,'{placements}',to_jsonb($2::text[])) WHERE product_id=$1",[id,placements]);
    }
    const {rows:[changed]}=await db.query<Row>(`UPDATE superez_catalog.products SET ${action==='archive'?"publication='archived',sales_status='closed'":"channels_configured=true"}
      WHERE id=$1 AND revision=$2 RETURNING ${columns}`,[id,revision]);
    await writeAudit(db,changed,actor,action==='archive'?'archived':'updated');
    return;
  }
  if(action==='hide')return unpublishProduct(db,actor,id,revision);
  if(action==='pause'){
    if(item.sales_status==='closed')throw invalid();
    return setProductSales(db,actor,id,revision,false);
  }
  if(action==='resume'&&(item.sales_status!=='closed'||item.publication!=='published'))throw invalid();
  if(action==='publish'&&item.publication==='published')throw invalid();
  const document=item.daily||item.honeymoon||item.golf;
  if(document){
    const target={id,revision,publication:'published',salesStatus:targetSales(item),document};
    if(item.daily)await (await import('./daily-tour.ts')).prepareDaily(db,target);
    else if(item.golf)await (await import('./golf.ts')).prepareGolf(db,target);
    else await (await import('./honeymoon.ts')).preparePackage(db,target);
  }
  return action==='publish'?publishProduct(db,actor,id,revision):setProductSales(db,actor,id,revision,true);
}

async function setChannels(db:PoolClient,id:string,values:string[],category:string){
  const supported=['private-tours','honeymoon'].includes(category)?['marketplace','destination','homepage']:['marketplace','destination'];
  await db.query('DELETE FROM superez_catalog.product_placements WHERE product_id=$1 AND placement=ANY($3::text[]) AND NOT (placement=ANY($2::text[]))',[id,values,supported]);
  await db.query(`INSERT INTO superez_catalog.product_placements(product_id,placement,position)
    SELECT $1,placement,0 FROM unnest($2::text[]) AS slots(placement) ON CONFLICT DO NOTHING`,[id,values.filter(k=>supported.includes(k))]);
}

export async function updateDraft(db:PoolClient,actor:string,id:string,revision:number,input?:DraftInput){
  let generic=false;
  let sale:(SalePrice&{unit:string;version:number})|undefined;
  const args:unknown[]=[id,revision];
  const assignments:string[]=[];
  let pricing:ReturnType<typeof projectPricing>|undefined;
  let validatedItinerary:TourItinerary|undefined;
  if(input){
    const {rows:[current]}=await db.query<Pick<Row,'category_id'|'publication'|'revision'|'service_format'|'duration_minutes'|'duration_nights'>&{sales_status:string}>(
      `SELECT category_id,publication,revision,service_format,duration_minutes,duration_nights,sales_status FROM superez_catalog.products
      WHERE id=$1 AND NOT illustrative AND ${activeInventory} FOR UPDATE`,[id]);
    if(!current)throw new ApiError(404,'NOT_FOUND');
    if((input.pricing&&current.category_id!=='private-tours')||
       (input.itinerary&&productRegistry[current.category_id]?.capabilities.timeValidation!=='REQUIRED'))
      throw new ApiError(422,'VALIDATION_FAILED');
    if(current.revision!==revision)
      throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
    if(!['private-tours','accommodation'].includes(current.category_id)){
      const allowed=new Set([...Object.keys(basic),'revision','marketSale','itinerary','placements','productTier','overviewKo','overviewVi','content',
        'coverMediaId','coverAssetId','clearCover','galleryEdit','attachAssetIds','videoEdit','addVideos','mediaOrder']);
      if(productRegistry[current.category_id]?.editor!=='catalog'||Object.keys(input).some(k=>!allowed.has(k)))
        throw new ApiError(422,'VALIDATION_FAILED');
      // Never edit a specialist document through the general-purpose endpoint.
      const {rowCount}=await db.query(`SELECT 1 FROM superez_catalog.products p WHERE p.id=$1 AND slug=$2
        AND primary_destination_id=$3 AND NOT EXISTS
        (SELECT FROM superez_catalog.daily_tour_management WHERE product_id=p.id UNION ALL
         SELECT FROM superez_catalog.honeymoon_management WHERE product_id=p.id)`,[id,input.slug,input.destination]);
      if(!rowCount)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
      generic=true;
    }
    if(input.placements)assignments.push('channels_configured=true');
    const coverRequired=current.publication==='published'
      && !(current.category_id==='accommodation'&&current.sales_status!=='open');
    if(input.clearCover&&(coverRequired||input.coverMediaId||input.coverAssetId))
      throw new ApiError(422,'CATALOG_COVER_MUST_BE_REPLACED');
    if(current.category_id==='private-tours')validateTourDuration(
      input.serviceFormat===undefined?current.service_format:input.serviceFormat,
      input.durationMinutes===undefined?current.duration_minutes:input.durationMinutes,
      input.durationNights===undefined?current.duration_nights:input.durationNights
    );
    if(input.marketSale){
      const unit=current.category_id==='attraction-tickets'?'ticket':current.category_id==='cruises'?'person-cruise':null;
      if(!unit)throw new ApiError(422,'VALIDATION_FAILED');
      sale={...validateSale(input.marketSale,await currencyPolicy(db),'marketSale'),version:input.marketSale.version,unit};
    }
    if(input.pricing){
      // Legacy clients omit tier keys on edits. Only an explicit null clears a saved tier.
      if(input.pricing.packages?.some(pkg=>!Object.hasOwn(pkg,'packageTier'))){
        retainPackageTiers(input.pricing.packages,(await readPricing(db,id))?.packages);
      }
      const resolved=marketPricing(input.pricing,input.pricing.currency,await currencyPolicy(db));
      pricing=projectPricing(resolved,current.publication==='published');
      if(pricing.mode==='quote-only' && current.sales_status==='open')
        throw new ApiError(422,'INCOMPLETE_TOUR_PRICE',[{path:'pricing.mode',code:'INCOMPLETE_TOUR_PRICE'}]);
    }
    if(input.itinerary)validatedItinerary=validateItinerary(input.itinerary,false);
    if(input.additionalDestinations?.includes('hoi-an')&&(current.category_id!=='private-tours'||input.destination!=='da-nang'))
      throw new ApiError(422,'VALIDATION_FAILED',[{path:'additionalDestinations',code:'HOI_AN_REQUIRES_DA_NANG'}]);
  }
  if(input){
    args.push(...values(input));
    if(input.productTier!==undefined)assignments.push('product_tier=$'+args.push(checkedTier(input.productTier)));
    assignments.push('slug=$3','primary_destination_id=$4','name_ko=$5','name_vi=$6','summary_ko=$7','summary_vi=$8');
    if(!generic&&(input.additionalDestinations||input.destination!=='da-nang')){
      args.push(input.additionalDestinations?.includes('hoi-an')??false);
      assignments.push('includes_hoi_an=$'+args.length);
    }
    const extra={
      overview_ko:input.overviewKo===undefined?undefined:sanitizeRichText(input.overviewKo),
      overview_vi:input.overviewVi===undefined?undefined:sanitizeRichText(input.overviewVi),
      service_format:input.serviceFormat,duration_minutes:input.durationMinutes,
      duration_nights:input.durationNights,service_mode:input.serviceMode};
    for(const [column,value] of Object.entries(extra)){
      if(value===undefined)continue;
      args.push(value);
      assignments.push(column+'=$'+args.length);
    }
    if(sale){
      assignments.push("price_mode=COALESCE(NULLIF(price_mode,'quote-only'),'fixed')","price_currency='VND'",
        'price_amount=$'+args.push(sale.amount),'price_unit=COALESCE(price_unit,$'+args.push(sale.unit)+')');
    }
    if(pricing){
      const projected={price_mode:pricing.mode,price_amount:pricing.price,price_unit:pricing.price===null?null:pricing.unit,
        price_group_size:pricing.groupSize,price_currency:pricing.configuration.currency};
      for(const [column,value] of Object.entries(projected)){
        args.push(value);assignments.push(column+'=$'+args.length);
      }
    }
    if(input.clearCover){
      assignments.push('cover_url=NULL','cover_alt_ko=NULL','cover_alt_vi=NULL');
    } else if(input.coverMediaId){
      const {rows:[cover]}=await db.query(`SELECT url,alt_ko,alt_vi FROM superez_catalog.product_media
        WHERE id=$1 AND product_id=$2 AND kind='image'`,[input.coverMediaId,id]);
      if(!cover)throw new ApiError(422,'INVALID_CATALOG_COVER');
      const pending=input.galleryEdit?.find(image=>image.id.toLowerCase()===input.coverMediaId?.toLowerCase());
      const resolvedUrl=pending?.replaceAssetId?'/api/v1/catalog/media/'+pending.replaceAssetId:cover.url;
      args.push(resolvedUrl,pending?.altKo.trim()??cover.alt_ko,pending?.altVi.trim()??cover.alt_vi);
      assignments.push(`cover_url=$${args.length-2}`,`cover_alt_ko=$${args.length-1}`,`cover_alt_vi=$${args.length}`);
    } else if(input.coverAssetId){
      const {rows:[asset]}=await db.query<{id:string;filename:string}>(
        `SELECT id,filename FROM superez_catalog.media_assets WHERE id=$1 AND mime LIKE 'image/%'`,[input.coverAssetId]);
      if(!asset)throw new ApiError(422,'INVALID_CATALOG_COVER');
      args.push('/api/v1/catalog/media/'+asset.id,asset.filename,asset.filename);
      assignments.push(`cover_url=$${args.length-2}`,`cover_alt_ko=$${args.length-1}`,`cover_alt_vi=$${args.length}`);
    }
  } else assignments.push("publication='archived'");
  let {rows:[row]}=await db.query<Row>(`UPDATE superez_catalog.products SET ${assignments.join(',')}
    WHERE id=$1 AND revision=$2 AND publication IN ('draft','published','unpublished') AND ${generic?'NOT illustrative':editable}
      RETURNING ${columns}`,
    args);
  if(!row){await readDraft(db,id);throw new ApiError(409,'CATALOG_REVISION_CONFLICT');}
  if(input?.accommodation)await saveAccommodation(db,id,input.accommodation,row.category_id,canonicalizeVideoUrl);
  if(input?.content)await replaceContent(db,id,input.content);
  if(sale){
    const {rows:[prior]}=await db.query("SELECT cost_vnd FROM superez_catalog.market_prices WHERE product_id=$1 AND package_key='' FOR UPDATE",[id]);
    await saveMarket(db,actor,{...sale,id,packageKey:'',cost:prior?.cost_vnd??null});
  }
  if(pricing)await savePricing(db,id,pricing.configuration);
  if(input?.finance){
    if(row.category_id!=='private-tours')throw new ApiError(422,'INVALID_CATALOG_FINANCE_CATEGORY');
    await saveTourFinance(db,id,input.finance);
  }
  if(input?.galleryEdit){
    const {rows}=await db.query<{id:string;url:string;caption_ko:string|null;caption_vi:string|null;asset_id:string|null}>(
      `SELECT id,url,caption_ko,caption_vi,asset_id FROM superez_catalog.product_media
       WHERE product_id=$1 AND kind='image' ORDER BY id FOR UPDATE`,[id]);
    const images=input.galleryEdit;
    const keys=new Set(images.map(image=>image.id.toLowerCase()));
    const previous=new Map(rows.map(image=>[image.id,image]));
    if(keys.size!==images.length||[...keys].some(key=>!previous.has(key)))
      throw new ApiError(422,'INVALID_CATALOG_GALLERY');
    const removed=rows.filter(image=>!keys.has(image.id));
    if(!input.mediaOrder&&!input.coverAssetId&&removed.some(image=>image.url===row.cover_url)&&!images.some(image=>previous.get(image.id.toLowerCase())?.url===row.cover_url))
      throw new ApiError(422,'CATALOG_COVER_MUST_BE_REPLACED');
    const replaceIds=[...new Set(images.map(image=>image.replaceAssetId).filter((v):v is string=>Boolean(v)))];
    if(replaceIds.length){
      const {rows:validAssets}=await db.query<{id:string}>(
        `SELECT id FROM superez_catalog.media_assets WHERE id=ANY($1::text[]) AND mime LIKE 'image/%'`,[replaceIds]);
      if(validAssets.length!==replaceIds.length)throw new ApiError(422,'INVALID_CATALOG_GALLERY');
    }
    if(removed.length){
      await db.query(`DELETE FROM superez_catalog.product_media WHERE product_id=$1 AND id=ANY($2::uuid[])`,[id,removed.map(image=>image.id)]);
    }
    if(images.length){
      const nextUrls=images.map(image=>image.replaceAssetId?'/api/v1/catalog/media/'+image.replaceAssetId:previous.get(image.id.toLowerCase())!.url);
      const nextAssets=images.map(image=>image.replaceAssetId??previous.get(image.id.toLowerCase())!.asset_id);
      await db.query(`WITH slots AS (
        SELECT position,row_number() OVER(ORDER BY position) AS ordinal
        FROM superez_catalog.product_media WHERE product_id=$1 AND kind='image'
      ), incoming AS (
        SELECT * FROM unnest($2::uuid[],$3::text[],$4::text[],$5::text[],$6::text[],$7::text[],$8::text[])
          WITH ORDINALITY AS v(id,alt_ko,alt_vi,caption_ko,caption_vi,url,asset_id,ordinal)
      )
      UPDATE superez_catalog.product_media AS m SET position=slots.position,alt_ko=i.alt_ko,alt_vi=i.alt_vi,
        caption_ko=i.caption_ko,caption_vi=i.caption_vi,url=i.url,asset_id=i.asset_id
      FROM incoming i JOIN slots USING (ordinal) WHERE m.product_id=$1 AND m.id=i.id`,
      [id,images.map(image=>image.id),images.map(image=>image.altKo.trim()),images.map(image=>image.altVi.trim()),
        images.map(image=>image.captionKo===undefined?previous.get(image.id.toLowerCase())?.caption_ko:image.captionKo?.trim()||null),
        images.map(image=>image.captionVi===undefined?previous.get(image.id.toLowerCase())?.caption_vi:image.captionVi?.trim()||null),
        nextUrls,nextAssets]);
      // If the current cover image was replaced in-place, keep products.cover_url synchronized
      const editedCover=images.find(image=>previous.get(image.id.toLowerCase())?.url===row.cover_url);
      if(editedCover&&!input.coverMediaId&&!input.coverAssetId){
        const newCoverUrl=editedCover.replaceAssetId?'/api/v1/catalog/media/'+editedCover.replaceAssetId:row.cover_url;
        const {rows:[withCover]}=await db.query<Row>(`UPDATE superez_catalog.products
          SET cover_url=$2,cover_alt_ko=$3,cover_alt_vi=$4 WHERE id=$1
          AND (cover_url,cover_alt_ko,cover_alt_vi) IS DISTINCT FROM ($2,$3,$4)
          RETURNING ${columns}`,[id,newCoverUrl,editedCover.altKo.trim(),editedCover.altVi.trim()]);
        if(withCover)row=withCover;
      }
    }
  }
  if(input?.videoEdit){
    const {rows}=await db.query<{id:string;url:string;asset_id:string|null}>(
      `SELECT id,url,asset_id FROM superez_catalog.product_media WHERE product_id=$1 AND kind='video' ORDER BY id FOR UPDATE`,[id]);
    const vids=input.videoEdit;
    const keys=new Set(vids.map(v=>v.id.toLowerCase()));
    const previous=new Map(rows.map(v=>[v.id,v]));
    if(keys.size!==vids.length||[...keys].some(key=>!previous.has(key)))throw new ApiError(422,'INVALID_CATALOG_VIDEO');
    const removed=rows.filter(v=>!keys.has(v.id));
    if(removed.length){
      await db.query(`DELETE FROM superez_catalog.product_media WHERE product_id=$1 AND id=ANY($2::uuid[])`,[id,removed.map(v=>v.id)]);
    }
    const vidAssetIds=[...new Set(vids.map(v=>v.assetId).filter((x):x is string=>Boolean(x)))];
    if(vidAssetIds.length){
      const {rows:validAssets}=await db.query<{id:string}>(
        `SELECT id FROM superez_catalog.media_assets WHERE id=ANY($1::text[]) AND mime LIKE 'video/%'`,[vidAssetIds]);
      if(validAssets.length!==vidAssetIds.length)throw new ApiError(422,'INVALID_CATALOG_VIDEO');
    }
    if(vids.length){
      const resolvedUrls=vids.map(v=>{
        const prev=previous.get(v.id.toLowerCase())!;
        if(v.assetId)return '/api/v1/catalog/media/'+v.assetId;
        if(v.url&&v.url!==prev.url)return canonicalizeVideoUrl(v.url);
        return prev.url;
      });
      const resolvedAssets=vids.map(v=>{
        const prev=previous.get(v.id.toLowerCase())!;
        if(v.assetId)return v.assetId;
        if(v.url&&v.url!==prev.url)return null;
        return prev.asset_id;
      });
      await db.query(`WITH slots AS (
        SELECT position,row_number() OVER(ORDER BY position) AS ordinal
        FROM superez_catalog.product_media WHERE product_id=$1 AND kind='video'
      ), incoming AS (
        SELECT * FROM unnest($2::uuid[],$3::text[],$4::text[],$5::text[],$6::text[])
          WITH ORDINALITY AS v(id,alt_ko,alt_vi,url,asset_id,ordinal)
      )
      UPDATE superez_catalog.product_media AS m SET position=slots.position,alt_ko=i.alt_ko,alt_vi=i.alt_vi,url=i.url,asset_id=i.asset_id
      FROM incoming i JOIN slots USING (ordinal) WHERE m.product_id=$1 AND m.id=i.id`,
      [id,vids.map(v=>v.id),vids.map(v=>v.altKo.trim()),vids.map(v=>v.altVi.trim()),resolvedUrls,resolvedAssets]);
    }
  }
  if(input?.removeVideo){
    const deleted=await db.query(`DELETE FROM superez_catalog.product_media WHERE id=$1 AND product_id=$2 AND kind='video'`,
      [input.removeVideo,id]);
    if(!deleted.rowCount)throw new ApiError(422,'INVALID_CATALOG_VIDEO');
  }
  const incomingVideos=[...(input?.addVideo?[input.addVideo]:[]),...(input?.addVideos??[])];
  // The legacy Admin payload has separate batches. Append new gallery images before new videos while preserving existing slots.
  const assetsToAttach=[...new Set([...(input?.attachAssetIds??[]),...(input?.coverAssetId&&!input.mediaOrder?[input.coverAssetId]:[])])];
  if(assetsToAttach.length){
    const {rows:assets}=await db.query<{id:string;filename:string}>(
      `SELECT id,filename FROM superez_catalog.media_assets WHERE id=ANY($1::text[]) AND mime LIKE 'image/%'`,[assetsToAttach]);
    if(assets.length!==assetsToAttach.length)throw new ApiError(422,'INVALID_CATALOG_GALLERY');
    const {rows:[media]}=await db.query('SELECT count(*)::int AS count,coalesce(max(position)+1,0) AS position FROM superez_catalog.product_media WHERE product_id=$1',[id]);
    const attached=await db.query('SELECT asset_id FROM superez_catalog.product_media WHERE product_id=$1 AND asset_id=ANY($2::text[])',[id,assetsToAttach]);
    if(media.count+assets.length-(attached.rowCount??0)+incomingVideos.length>150)throw new ApiError(422,'INVALID_CATALOG_GALLERY');
    const filenames=new Map(assets.map(asset=>[asset.id,asset.filename]));
    for(const [offset,asset] of assetsToAttach.entries()){
      await db.query(`INSERT INTO superez_catalog.product_media(id,product_id,kind,url,alt_ko,alt_vi,position,asset_id)
        VALUES($1,$2,'image',$3,$4,$4,$5,$6) ON CONFLICT(product_id,asset_id) WHERE asset_id IS NOT NULL DO NOTHING`,
      [randomUUID(),id,'/api/v1/catalog/media/'+asset,filenames.get(asset),media.position+offset,asset]);
    }
  }
  for(const video of incomingVideos){
    let canonical:string;
    let assetId:string|null=null;
    if(video.assetId){
      const {rows:[asset]}=await db.query<{id:string}>(
        `SELECT id FROM superez_catalog.media_assets WHERE id=$1 AND mime LIKE 'video/%'`,[video.assetId]);
      if(!asset)throw new ApiError(422,'INVALID_CATALOG_VIDEO');
      canonical='/api/v1/catalog/media/'+asset.id;
      assetId=asset.id;
    } else if(video.url){
      canonical=canonicalizeVideoUrl(video.url);
    } else {
      throw new ApiError(422,'INVALID_CATALOG_VIDEO');
    }
    const {rows:[media]}=await db.query(`SELECT count(*) FILTER(WHERE kind='video')::int AS count,coalesce(max(position)+1,0) AS position,
      bool_or(kind='video' AND url=$2) AS duplicate FROM superez_catalog.product_media WHERE product_id=$1`,[id,canonical]);
    if(media.count>=10||media.duplicate)throw new ApiError(422,'INVALID_CATALOG_VIDEO');
    await db.query(`INSERT INTO superez_catalog.product_media(id,product_id,kind,url,alt_ko,alt_vi,position,asset_id) VALUES($1,$2,'video',$3,$4,$5,$6,$7)`,
      [randomUUID(),id,canonical,video.titleKo.trim(),video.titleVi.trim(),media.position,assetId]);
  }
  if(input?.mediaOrder){
    const {rows:items}=await db.query<{id:string;asset_id:string|null;url:string;kind:string}>(
      'SELECT id,asset_id,url,kind FROM superez_catalog.product_media WHERE product_id=$1',[id]);
    const ids=new Map(items.map(item=>[item.id,item.id]));
    for(const item of items){
      if(item.asset_id)ids.set(item.asset_id,item.id);
      else if(item.kind==='video')ids.set('video:'+item.url,item.id);
    }
    const ordered=input.mediaOrder.map(key=>ids.get(key.startsWith('video:')?'video:'+canonicalizeVideoUrl(key.slice(6)):key.toLowerCase()));
    if(ordered.length!==items.length||ordered.some(key=>!key)||new Set(ordered).size!==ordered.length)
      throw new ApiError(422,'INVALID_CATALOG_MEDIA_ORDER');
    await db.query(`UPDATE superez_catalog.product_media AS m SET position=(incoming.ordinal-1)::int
      FROM unnest($2::uuid[]) WITH ORDINALITY AS incoming(id,ordinal)
      WHERE m.product_id=$1 AND m.id=incoming.id`,[id,ordered]);
  } else if(input?.galleryOrder){
    const {rows:images}=await db.query<{id:string;asset_id:string|null}>(
      "SELECT id,asset_id FROM superez_catalog.product_media WHERE product_id=$1 AND kind='image'",[id]);
    const imageIds=new Map(images.map(image=>[image.id,image.id]));
    for(const image of images)if(image.asset_id)imageIds.set(image.asset_id,image.id);
    const ordered=input.galleryOrder.map(key=>imageIds.get(key.toLowerCase()));
    if(ordered.length!==images.length||ordered.some(key=>!key)||new Set(ordered).size!==ordered.length)
      throw new ApiError(422,'INVALID_CATALOG_GALLERY');
    await db.query(`WITH slots AS (
      SELECT position,row_number() OVER(ORDER BY position) AS ordinal FROM superez_catalog.product_media
      WHERE product_id=$1 AND kind='image'
    )
      UPDATE superez_catalog.product_media AS m SET position=slots.position
      FROM unnest($2::uuid[]) WITH ORDINALITY AS incoming(id,ordinal) JOIN slots USING (ordinal)
      WHERE m.product_id=$1 AND m.id=incoming.id AND m.kind='image'`,[id,ordered]);
  }
  if(input?.placements)await setChannels(db,id,input.placements,row.category_id);
  if(validatedItinerary)await saveItinerary(db,id,validatedItinerary);
  if(input?.styles){
    if(row.category_id!=='private-tours')throw new ApiError(422,'INVALID_CATALOG_STYLES');
    await db.query('DELETE FROM superez_catalog.product_styles WHERE product_id=$1 AND NOT (style=ANY($2::text[]))',[id,input.styles]);
    await db.query('INSERT INTO superez_catalog.product_styles(product_id,style) SELECT $1,unnest($2::text[]) ON CONFLICT DO NOTHING',[id,input.styles]);
  }
  if(input?.additionalDestinations){
    if(row.category_id!=='private-tours')throw new ApiError(422,'INVALID_CATALOG_REFERENCE');
    const cleanedAdditional=[...new Set(input.additionalDestinations)].filter(d=>d!==row.primary_destination_id&&d!=='hoi-an');
    await db.query('DELETE FROM superez_catalog.product_destinations WHERE product_id=$1 AND NOT (destination_id=ANY($2::text[]))',[id,cleanedAdditional]);
    if(cleanedAdditional.length){
      await db.query('INSERT INTO superez_catalog.product_destinations(product_id,destination_id) SELECT $1,unnest($2::text[]) ON CONFLICT DO NOTHING',[id,cleanedAdditional]);
    }
  } else if(!generic&&input?.destination){
    await db.query('DELETE FROM superez_catalog.product_destinations WHERE product_id=$1 AND destination_id=$2',[id,row.primary_destination_id]);
  }
  if(row.publication==='published')await requirePublishableMediaRights(db,id);
  if(generic){await writeAudit(db,row,actor,'updated');return readDraft(db,id);}
  const mediaOut=await readProductMedia(db,id);
  return {...await writeAudit(db,row,actor,input?'updated':'archived'),content:await readContent(db,id),...mediaOut,
    ...(row.category_id==='private-tours'?await readTourExtras(db,id):await readAccommodation(db,id))};
}

type PublishCheckRow = Row & {
  sales_status: string;
  illustrative: boolean;
  verified_at: Date|null;
  cover_alt_ko: string | null;
  cover_alt_vi: string | null;
  price_mode: string | null;
  price_amount: number | null;
  price_unit: string | null;
};

const nonEmpty = (value: string | null | undefined) => typeof value === 'string' && value.trim().length > 0;

async function publicationIssues(db:Pick<PoolClient,'query'>, current:PublishCheckRow, salesStatus=current.sales_status) {
  const issues:{key:string;error:ApiError}[]=[];
  const check=(key:string,action:()=>void)=>{
    try{action();}catch(error){if(!(error instanceof ApiError))throw error;issues.push({key,error});}
  };
  const require=(key:string,ready:boolean,code='PRODUCT_NOT_READY_TO_PUBLISH')=>{
    if(!ready)issues.push({key,error:new ApiError(422,code,[{path:key,code:'REQUIRED_OR_INVALID'}])});
  };
  if(current.category_id==='private-tours'){
    check('duration',()=>validateTourDuration(current.service_format,current.duration_minutes,current.duration_nights));
    const pricing=await readPricing(db,current.id);
    if(pricing)check('pricing',()=>{projectPricing(pricing,true);});
    const {rowCount}=await db.query('SELECT product_id FROM superez_catalog.product_source_review WHERE product_id=$1',[current.id]);
    require('review',!rowCount||Boolean(current.verified_at),'TOUR_SOURCE_REVIEW_REQUIRED');
    const days=(await readItinerary(db,current.id))?.days??[];
    if(days.length)check('itinerary',()=>{validateItinerary({days},false)});
    const expectedDays=current.service_format==='multi-day'&&current.duration_minutes?current.duration_minutes/1440:
      ['day','half-day'].includes(current.service_format??'')?1:null;
    if(expectedDays!==null&&days.length>expectedDays)issues.push({key:'itinerary-duration',
      error:new ApiError(422,'TOUR_ITINERARY_EXCEEDS_DURATION',[{path:`itinerary.days.${expectedDays}`,code:'EXCEEDS_DURATION'}])});
    require('duration',Boolean(current.service_format&&(current.service_format==='flexible'||current.duration_minutes)));
    require('itinerary',days.some(day=>day.titleVi&&day.titleKo)||(await readContent(db,current.id)).some(item=>item.kind==='section'));
  }
  if(current.category_id==='cruises'){
    const itinerary=await readItinerary(db,current.id);
    if(itinerary)check('itinerary',()=>{validateItinerary(itinerary,false)});
  }
  require('name',[current.name_ko,current.name_vi].every(nonEmpty));
  require('summary',[current.summary_ko,current.summary_vi].every(nonEmpty));
  require('overview',[current.overview_ko,current.overview_vi].every(nonEmpty));
  const editorial=current.category_id==='accommodation'&&salesStatus!=='open';
  if(!editorial||current.cover_url!==null){
    require('cover',nonEmpty(current.cover_url));
    require('cover-alt',[current.cover_alt_ko,current.cover_alt_vi].every(nonEmpty));
  }
  if(!editorial||current.price_mode!==null){
    require('pricing',current.price_mode==='quote-only'||(
      ['fixed','starting'].includes(current.price_mode??'')&&Number.isInteger(current.price_amount)&&(current.price_amount??0)>0&&nonEmpty(current.price_unit)));
  }
  try{await requirePublishableMediaRights(db,current.id)}catch(e){
    if(!(e instanceof ApiError))throw e;
    issues.push({key:'media',error:e});
  }
  if(current.category_id==='accommodation'&&salesStatus==='inquiry'){
    try{await requireInquiryProfile(db,current.id)}catch(e){
      if(!(e instanceof ApiError))throw e;
      issues.push({key:'inquiry',error:e});
    }
  }
  return issues;
}

function targetSales(row:{category_id:string;price_mode:string|null}){
  return productRegistry[row.category_id]?.priced===false||row.price_mode==='quote-only'?'inquiry':'open';
}

async function publicationSales(db:Pick<PoolClient,'query'>,row:PublishCheckRow){
  if(row.category_id==='accommodation'){
    const demo=await db.query(`SELECT 1 FROM superez_catalog.accommodation_profiles
      WHERE product_id=$1 AND profile->>'mediaRightsStatus'='demo-licensed'`,[row.id]);
    if(demo.rowCount)return 'closed';
  }
  return targetSales(row);
}

export async function readTourWebsiteStatus(db:Pick<PoolClient,'query'>,id:string){
  const {rows:[row]}=await db.query<PublishCheckRow>(`SELECT ${columns},sales_status,illustrative,verified_at,cover_alt_ko,cover_alt_vi,price_mode,price_amount,price_unit
    FROM superez_catalog.products WHERE id=$1 AND NOT illustrative AND ${activeInventory}`,[id]);
  if(!row)throw new ApiError(404,'NOT_FOUND');
  const {rows:[published]}=await db.query<{placements:Record<string,number>;destination_ids:string[]}>(
    'SELECT placements,destination_ids FROM superez_catalog.published_products WHERE id=$1',[id]);
  const links:Record<string,string>={};
  async function visible(query:Parameters<typeof composeListing>[0]){
    const {sql,args,limit}=composeListing(query);
    const {rows}=await db.query<{id:string}>(`SELECT id FROM superez_catalog.published_products catalog ${sql}`,args);
    return rows.slice(0,limit).some(item=>item.id===id);
  }
  if(published&&row.category_id==='private-tours'){
    if('homepage' in published.placements&&await visible({placement:'homepage',limit:'4'}))
      links.homepage='/#signature-journeys';
    const search=(row.name_vi??row.name_ko??'').slice(0,120);
    if('marketplace' in published.placements&&await visible({privateTourPlacement:'marketplace',category:'private-tours',q:search}))
      links.marketplace='/marketplace?category=tours&q='+encodeURIComponent(search);
    if('destination' in published.placements&&published.destination_ids.includes('phu-quoc')&&
      await visible({placement:'destination',destination:'phu-quoc',limit:'50'}))
      links.destination='/destinations/phu-quoc';
    if('destination' in published.placements&&published.destination_ids.includes('da-nang')&&
      await visible({privateTourPlacement:'destination',destination:'da-nang',limit:'50'}))
      links.destination='/destinations/da-nang#private-packages';
  }
  const checks=['name','summary','overview','media'];
  if(row.category_id==='private-tours')checks.push('duration','pricing','itinerary','review');
  const sales=await publicationSales(db,row);
  if(row.category_id==='accommodation'){if(sales==='inquiry')checks.push('inquiry');}
  else checks.push('cover','cover-alt','pricing');
  return {revision:row.revision,checks:[...new Set(checks)],issues:[...new Set((await publicationIssues(db,row,sales)).map(item=>item.key))],links};
}

export const websiteStatusSchema={type:'object',additionalProperties:false,required:['revision','issues','links'],properties:{
  revision:{type:'integer'},checks:{type:'array',items:{type:'string'}},issues:{type:'array',items:{type:'string'}},
  links:{type:'object',additionalProperties:false,properties:{
    homepage:{type:'string'},marketplace:{type:'string'},destination:{type:'string'},
  }},
}};

function orderPreviewMedia<T extends {id:string}>(order:string[],images:T[],videos:T[]) {
  const media=new Map([...images,...videos].map(item=>[item.id,item]));
  return order.flatMap(id=>media.has(id)?[media.get(id)!]:[]);
}

/** Customer fields explicitly allowed in the session-protected Accommodation preview. */
export async function readAccommodationPreview(db:Pick<PoolClient,'query'>,id:string):Promise<AccommodationProtectedPreview>{
  const record=await readDraft(db,id);
  if(record.category!=='accommodation'||record.publication==='archived')throw new ApiError(404,'NOT_FOUND');
  const pair=(ko?:string|null,vi?:string|null)=>({ko:ko??'',vi:vi??''});
  const protect=(value?:string|null)=>value?.replace(
    /\/api\/v1\/catalog\/media\/([a-f0-9]{64})(?![a-f0-9])/g,'/api/v1/admin/catalog/media/$1')??'';
  const media=(items:{id:string;url:string;altKo?:string|null;altVi?:string|null}[],kind:'image'|'video')=>items.map(item=>({
    id:item.id,kind,url:protect(item.url),alt:pair(item.altKo,item.altVi),
  }));
  const accommodation=record.accommodation as Accommodation|undefined;
  const profile=accommodation?.profile;
  const profileText=(key:string)=>typeof profile?.[key]==='string'?String(profile[key]):'';
  const rawMediaRights=profileText('mediaRightsStatus');
  const mediaRightsStatus=rawMediaRights==='verified'||rawMediaRights==='demo-licensed'||rawMediaRights==='unverified'?rawMediaRights:undefined;
  const demoListing=mediaRightsStatus==='demo-licensed';
  const nearbyPlaces=(profile?.nearbyPlaces??[]).map(place=>({
    id:place.id,
    name:pair(place.nameKo,place.nameVi),
    category:place.category,
    distanceKm:typeof place.distanceKm==='number'&&Number.isFinite(place.distanceKm)&&place.distanceKm>0?place.distanceKm:null,
    travelMinutes:typeof place.travelMinutes==='number'&&Number.isFinite(place.travelMinutes)&&place.travelMinutes>0?Math.round(place.travelMinutes):null,
    travelMode:place.travelMode==='drive'||place.travelMode==='walk'?place.travelMode:null,
  }));
  const propertyExtraBed=pair(profileText('extraBedNoteKo'),profileText('extraBedNote'));
  const legacy = {
    id:record.id,slug:record.slug,categoryId:'accommodation' as const,revision:record.revision,
    destinationIds:[record.destination],
    name:pair(record.nameKo,record.nameVi),summary:pair(record.summaryKo,record.summaryVi),
    overview:pair(protect(record.overviewKo),protect(record.overviewVi)),
    cover:{url:protect(record.coverUrl),alt:pair(record.nameKo,record.nameVi)},
    media:orderPreviewMedia(record.mediaOrder,media(record.gallery,'image'),media(record.videos,'video')),
    property:{
      type:profileText('propertyType'),starRating:profileText('starRating'),address:profileText('address'),
      district:profileText('district'),
      nearbyPlaces,
      ...(mediaRightsStatus?{mediaRightsStatus}:{}),
      ...(demoListing?{demoListing:true}:{}),
      checkInTime:profileText('checkInTime'),checkOutTime:profileText('checkOutTime'),
      childPolicy:pair(profileText('childPolicyNoteKo'),profileText('childPolicyNote')),
      extraBedPolicy:propertyExtraBed,
      cancellationNote:pair(profileText('cancellationNoteKo'),profileText('cancellationNote')),
    },
    amenities:(profile?.propertyAmenities??[]).filter(item=>item.selected).map(item=>({
      id:item.id,category:item.category,condition:item.condition,featured:item.featured,
      name:pair(item.nameKo,item.nameVi),note:pair(item.noteKo,item.noteVi),
    })),
    rooms:(accommodation?.rooms??[]).filter(room=>room.status!=='hidden')
      .sort((a,b)=>a.displayOrder-b.displayOrder).map(room=>{
        const roomExtraBed=pair(room.extraBedPolicyKo.trim(),room.extraBedPolicyVi.trim());
        const hasRoomExtraBed=Boolean(roomExtraBed.ko||roomExtraBed.vi);
        return {
        id:room.id,category:room.category,unitType:room.unitType??(
          room.category==='villa'?'villa':room.category==='suite'||room.category==='family'?'suite':
            room.category==='custom'&&/^residence$/i.test(room.customCategory.trim())?'residence':'hotel-room'),
        referencePrice:room.referencePrice??null,
        name:pair(room.nameKo,room.nameVi),description:pair(room.descriptionKo,room.descriptionVi),
        view:pair(room.viewKo,room.viewVi),highlights:{ko:room.highlightsKo,vi:room.highlightsVi},
        area:{min:room.areaSqm,max:room.areaSqmMax??null},
        capacity:{standardAdults:room.standardAdults,maxAdults:room.maxAdults,maxChildren:room.maxChildren,
          maxGuests:room.maxGuests,childAgeFrom:room.childAgeFrom??null,childAgeTo:room.childAgeTo??null},
        beds:room.beds.map(({type,quantity})=>({type,quantity})),
        bedrooms:(room.bedrooms??[]).map(bedroom=>({
          id:bedroom.id,name:pair(bedroom.nameKo,bedroom.nameVi),
          configurations:bedroom.configurations.map(config=>({
            id:config.id,beds:config.beds.map(({type,quantity})=>({type,quantity})),
          })),
        })),
        amenities:room.amenities,featured:room.featured,coverUrl:protect(room.coverUrl),
        media:[...media(room.gallery,'image'),...media(room.videos,'video')],
        policy:pair(room.roomPolicyKo,room.roomPolicyVi),
        extraBedPolicy:hasRoomExtraBed?roomExtraBed:propertyExtraBed,
        extraBedPolicySource:hasRoomExtraBed?'room' as const:propertyExtraBed.ko||propertyExtraBed.vi?'property' as const:null,
        };
      }),
    content:(record.content as Content[]).flatMap(item=>item.kind==='highlight'||item.kind==='policy'||item.kind==='faq'?[{
      id:item.id,kind:item.kind,heading:pair(item.headingKo,item.headingVi),body:pair(item.bodyKo,item.bodyVi),
    }]:[]),
    relatedProducts:[] as [],
    ratePlans:[] as [],
    pricing:{status:'QUOTE_REQUIRED' as const},
  } satisfies Omit<AccommodationProtectedPreview,'accommodation'>;
  return {
    ...legacy,
    accommodation:{
      property:{
        ...legacy.property,
        address:pair(profileText('addressKo'),legacy.property.address),
        district:pair(profileText('districtKo'),legacy.property.district),
      },
      amenities:legacy.amenities,
      rooms:legacy.rooms,
      ratePlans:legacy.ratePlans,
      pricing:legacy.pricing,
    },
  };
}

/** Public allowlist projection for published accommodations (never exposes supplier/cost/hidden rooms). */
export async function readPublishedAccommodation(db:Pick<PoolClient,'query'>,id:string){
  const data=await readAccommodation(db,id);
  const accommodation='accommodation' in data?(data.accommodation as Accommodation|undefined):undefined;
  if(!accommodation)return undefined;
  const profile=accommodation.profile;
  const pair=(ko?:string|null,vi?:string|null)=>({ko:ko??'',vi:vi??''});
  const profileText=(key:string)=>typeof profile?.[key]==='string'?String(profile[key]):'';
  const rawMediaRights=profileText('mediaRightsStatus');
  const mediaRightsStatus=rawMediaRights==='verified'||rawMediaRights==='demo-licensed'||rawMediaRights==='unverified'?rawMediaRights:undefined;
  const demoListing=mediaRightsStatus==='demo-licensed';
  const propertyExtraBed=pair(profileText('extraBedNoteKo'),profileText('extraBedNote'));
  const media=(items:{id:string;url:string;altKo?:string|null;altVi?:string|null}[],kind:'image'|'video')=>items.map(item=>({
    id:item.id,kind,url:item.url,alt:pair(item.altKo,item.altVi),
  }));
  return {
    property:{
      type:profileText('propertyType'),starRating:profileText('starRating'),
      address:pair(profileText('addressKo'),profileText('address')),
      district:pair(profileText('districtKo'),profileText('district')),
      nearbyPlaces:(profile?.nearbyPlaces??[]).map(place=>({
        id:place.id,name:pair(place.nameKo,place.nameVi),category:place.category,
        distanceKm:typeof place.distanceKm==='number'&&Number.isFinite(place.distanceKm)&&place.distanceKm>0?place.distanceKm:null,
        travelMinutes:typeof place.travelMinutes==='number'&&Number.isFinite(place.travelMinutes)&&place.travelMinutes>0?Math.round(place.travelMinutes):null,
        travelMode:place.travelMode==='drive'||place.travelMode==='walk'?place.travelMode:null,
      })),
      ...(mediaRightsStatus?{mediaRightsStatus}:{}),
      ...(demoListing?{demoListing:true}:{}),
      checkInTime:profileText('checkInTime'),checkOutTime:profileText('checkOutTime'),
      childPolicy:pair(profileText('childPolicyNoteKo'),profileText('childPolicyNote')),
      extraBedPolicy:propertyExtraBed,
      cancellationNote:pair(profileText('cancellationNoteKo'),profileText('cancellationNote')),
    },
    amenities:(profile?.propertyAmenities??[]).filter(item=>item.selected).map(item=>({
      id:item.id,category:item.category,condition:item.condition,featured:item.featured,
      name:pair(item.nameKo,item.nameVi),note:pair(item.noteKo,item.noteVi),
    })),
    rooms:(accommodation.rooms??[]).filter(room=>room.status==='visible')
      .sort((a,b)=>a.displayOrder-b.displayOrder).map(room=>{
        const roomExtraBed=pair(room.extraBedPolicyKo.trim(),room.extraBedPolicyVi.trim());
        const hasRoomExtraBed=Boolean(roomExtraBed.ko||roomExtraBed.vi);
        return {
          id:room.id,category:room.category,unitType:room.unitType??(
            room.category==='villa'?'villa':room.category==='suite'||room.category==='family'?'suite':
              room.category==='custom'&&/^residence$/i.test(room.customCategory.trim())?'residence':'hotel-room'),
          referencePrice:null,
          name:pair(room.nameKo,room.nameVi),description:pair(room.descriptionKo,room.descriptionVi),
          view:pair(room.viewKo,room.viewVi),highlights:{ko:room.highlightsKo,vi:room.highlightsVi},
          area:{min:room.areaSqm,max:room.areaSqmMax??null},
          capacity:{standardAdults:room.standardAdults,maxAdults:room.maxAdults,maxChildren:room.maxChildren,
            maxGuests:room.maxGuests,childAgeFrom:room.childAgeFrom??null,childAgeTo:room.childAgeTo??null},
          beds:room.beds.map(({type,quantity})=>({type,quantity})),
          bedrooms:(room.bedrooms??[]).map(bedroom=>({
            id:bedroom.id,name:pair(bedroom.nameKo,bedroom.nameVi),
            configurations:bedroom.configurations.map(config=>({
              id:config.id,beds:config.beds.map(({type,quantity})=>({type,quantity})),
            })),
          })),
          amenities:room.amenities,featured:room.featured,coverUrl:room.coverUrl??'',
          media:[...media(room.gallery,'image'),...media(room.videos,'video')],
          policy:pair(room.roomPolicyKo,room.roomPolicyVi),
          extraBedPolicy:hasRoomExtraBed?roomExtraBed:propertyExtraBed,
          extraBedPolicySource:hasRoomExtraBed?'room' as const:propertyExtraBed.ko||propertyExtraBed.vi?'property' as const:null,
        };
      }),
    ratePlans:[],
    pricing:{status:'QUOTE_REQUIRED' as const},
  };
}

export async function readTourPreview(db:Pick<PoolClient,'query'>,id:string){
  const draft=await readDraft(db,id);
  if(draft.publication==='archived')throw new ApiError(404,'NOT_FOUND');
  const catalog=productRegistry[draft.category]?.editor==='catalog';
  if(!catalog&&draft.category!=='private-tours')throw new ApiError(404,'NOT_FOUND');
  const record='pricing' in draft?draft:{...draft,pricing:null,styles:[],additionalDestinations:[],
    priceCurrency:'VND',priceAmount:null,priceUnit:null,priceMode:'quote-only',itinerary:'itinerary' in draft?draft.itinerary:null};
  const sale='marketSale' in draft?draft.marketSale:null;
  const market=sale?salePrices(sale,await currencyPolicy(db)):null;
  const pair=(ko:string|null,vi:string|null)=>({ko:ko??'',vi:vi??''});
  const {rows:[cover]}=await db.query<{cover_alt_ko:string|null;cover_alt_vi:string|null}>(
    'SELECT cover_alt_ko,cover_alt_vi FROM superez_catalog.products WHERE id=$1',[id]);
  const protectedMedia=(value:string|null)=>value?.replace(/\/api\/v1\/catalog\/media\/([a-f0-9]{64})(?![a-f0-9])/g,'/api/v1/admin/catalog/media/$1')??'';
  const media=(items:{id:string;url:string;altKo:string|null;altVi:string|null}[],kind:string)=>items.map(item=>({
    id:item.id,kind,url:protectedMedia(item.url),alt:pair(item.altKo,item.altVi),
  }));
  return {
    id:record.id,slug:record.slug,categoryId:record.category,publication:record.publication,
    productCode:record.productCode,productTier:record.productTier,revision:record.revision,
    name:pair(record.nameKo,record.nameVi),summary:pair(record.summaryKo,record.summaryVi),
    overview:pair(protectedMedia(record.overviewKo),protectedMedia(record.overviewVi)),
    cover:{url:protectedMedia(record.coverUrl),alt:pair(cover.cover_alt_ko,cover.cover_alt_vi)},
    destinationIds:[record.destination,...(record.additionalDestinations??[]).filter((key:string)=>key!=='hoi-an')],
    secondaryDestinationIds:(record.additionalDestinations??[]).filter((key:string)=>key==='hoi-an'),
    serviceFormat:record.serviceFormat,serviceMode:record.serviceMode,durationMinutes:record.durationMinutes,durationNights:record.durationNights,
    styles:record.styles??[],minGuests:record.pricing?.minGuests??null,maxGuests:record.pricing?.maxGuests??null,
    price:market?.VND?{amount:market.VND,currency:'VND',marketPrices:market,
      unit:record.category==='cruises'?'person-cruise':'ticket',mode:'fixed'}:
      {amount:record.priceAmount??null,currency:record.priceCurrency??'KRW',unit:record.priceUnit??null,mode:record.priceMode??'quote-only'},
    salesStatus:record.salesStatus,illustrative:false,
    media:orderPreviewMedia(record.mediaOrder,media(record.gallery,'image'),media(record.videos,'video')),
    content:record.content.map((item:Content)=>({id:item.id,kind:item.kind,heading:item.headingKo===null?null:pair(item.headingKo,item.headingVi),
      body:pair(item.bodyKo,item.bodyVi)})),
    itinerary:JSON.parse(protectedMedia(JSON.stringify(record.itinerary?.days??[]))),
  };
}

export async function publishProduct(db: PoolClient, actor: string, id: string, revision: number, requestedSalesStatus?: string) {
  const { rows: [current] } = await db.query<PublishCheckRow>(
    `SELECT ${columns}, sales_status, illustrative, verified_at, cover_alt_ko, cover_alt_vi, price_mode, price_amount, price_unit
     FROM superez_catalog.products
     WHERE id=$1 AND illustrative = false AND ${activeInventory} FOR UPDATE`,
    [id]
  );
  if (!current) throw new ApiError(404, 'NOT_FOUND');
  if (current.revision !== revision) throw new ApiError(409, 'CATALOG_REVISION_CONFLICT');
  if (!['draft', 'unpublished'].includes(current.publication)) {
    throw new ApiError(409, 'INVALID_PUBLICATION_TRANSITION');
  }
  const nextSalesStatus = requestedSalesStatus ?? await publicationSales(db,current);
  if(nextSalesStatus==='open'&&targetSales(current)==='inquiry')throw new ApiError(422,'INVALID_PUBLICATION_TRANSITION');
  if(current.category_id==='accommodation' && nextSalesStatus==='open')throw new ApiError(422,'INVALID_PUBLICATION_TRANSITION');

  const issues=await publicationIssues(db,current,nextSalesStatus);
  if(issues[0])throw issues[0].error;
  if(current.category_id==='private-tours'&&current.price_mode==='quote-only'&&requestedSalesStatus==='open')
    throw new ApiError(422,'INVALID_PUBLICATION_TRANSITION');

  const { rows: [updated] } = await db.query<Row & { sales_status: string }>(
    `UPDATE superez_catalog.products
     SET publication = 'published',
         sales_status = $3,
         price_mode = CASE WHEN category_id='accommodation' AND $3='inquiry' THEN 'quote-only' ELSE price_mode END,
         verified_at = COALESCE(verified_at, clock_timestamp()),
         first_published_at = COALESCE(first_published_at, clock_timestamp())
     WHERE id = $1 AND revision = $2 AND illustrative = false
     RETURNING ${columns}, sales_status`,
    [id, revision, nextSalesStatus]
  );
  if (!updated) throw new ApiError(409, 'CATALOG_REVISION_CONFLICT');
  await writeAudit(db, updated, actor, 'published');
  if(productRegistry[updated.category_id]?.editor==='catalog')return readDraft(db,id);
  return { ...dto(updated), salesStatus: updated.sales_status, content: await readContent(db, id),
    ...(await readProductMedia(db, id)),
    ...(updated.category_id==='private-tours'?await readTourExtras(db,id):await readAccommodation(db,id)) };
}

export async function unpublishProduct(db: PoolClient, actor: string, id: string, revision: number) {
  const { rows: [current] } = await db.query<Row & { sales_status: string }>(
    `SELECT ${columns}, sales_status FROM superez_catalog.products
     WHERE id=$1 AND illustrative = false AND ${activeInventory} FOR UPDATE`,
    [id]
  );
  if (!current) throw new ApiError(404, 'NOT_FOUND');
  if (current.revision !== revision) throw new ApiError(409, 'CATALOG_REVISION_CONFLICT');
  if (current.publication !== 'published') throw new ApiError(409, 'INVALID_PUBLICATION_TRANSITION');

  const { rows: [updated] } = await db.query<Row & { sales_status: string }>(
    `UPDATE superez_catalog.products
     SET publication = 'unpublished', sales_status = 'closed'
     WHERE id = $1 AND revision = $2 AND illustrative = false
     RETURNING ${columns}, sales_status`,
    [id, revision]
  );
  if (!updated) throw new ApiError(409, 'CATALOG_REVISION_CONFLICT');
  await writeAudit(db, updated, actor, 'unpublished');
  if(productRegistry[updated.category_id]?.editor==='catalog')return readDraft(db,id);
  return { ...dto(updated), salesStatus: updated.sales_status, content: await readContent(db, id),
    ...(await readProductMedia(db, id)),
    ...(updated.category_id==='private-tours'?await readTourExtras(db,id):await readAccommodation(db,id)) };
}

export const tourSalesSchema={...revisionSchema,required:['revision','active'],
  properties:{...revisionSchema.properties,active:{type:'boolean'}}};

async function requireInquiryProfile(db:Pick<PoolClient,'query'>,id:string){
  const result=await db.query(`SELECT 1 FROM superez_catalog.accommodation_profiles
    WHERE product_id=$1 AND profile->>'mediaRightsStatus' IS DISTINCT FROM 'demo-licensed'`,[id]);
  if(!result.rowCount)throw new ApiError(422,'INQUIRY_UNAVAILABLE');
  await requirePublishableMediaRights(db,id);
}

export async function setAccommodationSales(db:PoolClient,actor:string,id:string,revision:number,active:boolean){
  const {rows:[row]}=await db.query<Row & {sales_status:string;price_mode:string|null}>(`SELECT ${columns},sales_status,price_mode
    FROM superez_catalog.products WHERE id=$1 AND category_id='accommodation' AND NOT illustrative FOR UPDATE`,[id]);
  if(!row)throw new ApiError(404,'NOT_FOUND');
  if(row.revision!==revision)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
  if(row.publication!=='published'||(row.price_mode && row.price_mode!=='quote-only'))throw new ApiError(409,'INVALID_PUBLICATION_TRANSITION');
  if(active)await requireInquiryProfile(db,id);
  const {rows:[updated]}=await db.query<Row>(`UPDATE superez_catalog.products SET sales_status=$2,
    price_mode=CASE WHEN $2='inquiry' THEN 'quote-only' ELSE price_mode END
    WHERE id=$1 AND sales_status<>$2 RETURNING ${columns}`,[id,active?'inquiry':'closed']);
  if(updated)await writeAudit(db,updated,actor,'updated');
  return readDraft(db,id);
}

export async function setProductSales(db:PoolClient,actor:string,id:string,revision:number,active:boolean){
  const {rows:[current]}=await db.query<PublishCheckRow>(`SELECT ${columns},sales_status,illustrative,verified_at,cover_alt_ko,cover_alt_vi,price_mode,price_amount,price_unit
    FROM superez_catalog.products WHERE id=$1 AND NOT illustrative AND ${activeInventory} FOR UPDATE`,[id]);
  if(!current)throw new ApiError(404,'NOT_FOUND');
  if(current.revision!==revision)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
  if(current.publication!=='published')throw new ApiError(409,'INVALID_PUBLICATION_TRANSITION');
  if(current.category_id==='accommodation')return setAccommodationSales(db,actor,id,revision,active);
  const next=active?targetSales(current):'closed';
  if(active){
    const issues=await publicationIssues(db,current,next);
    if(issues.length)throw issues[0].error;
  }
  if(current.sales_status!==next){
    const {rows:[updated]}=await db.query<Row>(`UPDATE superez_catalog.products SET sales_status=$2 WHERE id=$1 RETURNING ${columns}`,[id,next]);
    await writeAudit(db,updated,actor,'updated');
  }
  return readDraft(db,id);
}

export async function setPrivateTourSales(db:PoolClient,actor:string,id:string,revision:number,active:boolean){
  const {rows:[tour]}=await db.query<{publication:string;revision:number;price_mode:string|null}>(
    `SELECT publication,revision,price_mode FROM superez_catalog.products
    WHERE id=$1 AND category_id='private-tours' AND NOT illustrative FOR UPDATE`,[id]);
  if(!tour)throw new ApiError(404,'NOT_FOUND');
  if(tour.revision!==revision)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
  if(tour.publication!=='published')throw new ApiError(409,'INVALID_PUBLICATION_TRANSITION');
  const nextStatus=active?(tour.price_mode==='quote-only'?'inquiry':'open'):'closed';
  const {rows:[updated]}=await db.query<Row>(`UPDATE superez_catalog.products
    SET sales_status=$2 WHERE id=$1 AND sales_status<>$2 RETURNING ${columns}`,[id,nextStatus]);
  if(updated)await writeAudit(db,updated,actor,'updated');
  return readDraft(db,id);
}


export const destinationsSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['items'],
  properties: {
    items: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['id'],
        properties: { id: { type: 'string' } },
      },
    },
  },
};

export async function listCatalogDestinations(db: Pick<PoolClient, 'query'>) {
  const { rows } = await db.query<{ id: string }>('SELECT id FROM superez_catalog.destinations ORDER BY id');
  return { items: rows.map((row) => ({ id: row.id })) };
}

export const slugAvailabilityParams = {
  type: 'object',
  additionalProperties: false,
  required: ['slug'],
  properties: {
    slug: key,
    excludeId: guid,
  },
};

export const slugAvailabilityResult = {
  type: 'object',
  additionalProperties: false,
  required: ['available'],
  properties: { available: { type: 'boolean' } },
};

export async function checkSlugAvailability(db: Pick<PoolClient, 'query'>, slug: string, excludeId?: string) {
  const { rowCount } = await db.query(
    'SELECT 1 FROM superez_catalog.products WHERE slug=$1 AND ($2::uuid IS NULL OR id<>$2) LIMIT 1',
    [slug, excludeId ?? null]
  );
  return { available: rowCount === 0 };
}
