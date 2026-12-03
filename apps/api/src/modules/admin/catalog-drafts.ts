import { createHash,randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import {financeInput,financeOutput,readTourFinance,saveTourFinance} from './tour-finance.ts';
import type {TourFinance} from './tour-finance.ts';
import {projectPricing,readPricing,savePricing,tourPricingSchema} from './tour-pricing.ts';
import type {TourPricing} from './tour-pricing.ts';
import {sanitizeRichText} from './rich-text-sanitizer.ts';

const columns = 'id, category_id, slug, primary_destination_id, name_ko, name_vi, summary_ko, summary_vi, publication, revision, updated_at, cover_url, overview_ko, overview_vi, service_format, duration_minutes';
const key = { type: 'string', minLength: 1, maxLength: 80, pattern: '^[a-z][a-z0-9-]*$' };
const copy = { type: ['string', 'null'], minLength: 1, maxLength: 12000, pattern: '^[^<>]*\\S[^<>]*$' };
const richCopy = { type: ['string', 'null'], minLength: 1, maxLength: 40000 };
const basic = { slug: key, destination: key, nameKo: copy, nameVi: copy, summaryKo: copy, summaryVi: copy };
const details = {
  overviewKo:richCopy,overviewVi:richCopy,
  serviceFormat:{type:['string','null'],enum:['multi-day','day','half-day','single-use','flexible',null]},
  durationMinutes:{type:['integer','null'],minimum:1,maximum:43200},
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
const styleSelection={type:'array',uniqueItems:true,maxItems:7,items:{type:'string',enum:['family','couple','wellness','culture','outdoor','luxury','food']}};
const contentSchema={type:'array',maxItems:120,items:{type:'object',additionalProperties:false,
  required:['id','kind','headingKo','headingVi','bodyKo','bodyVi'],properties:{
    id:guid,kind:{type:'string',enum:[...contentKinds]},headingKo:copy,headingVi:copy,
    bodyKo:{...copy,type:'string'},bodyVi:{...copy,type:'string'},
  }}};
export const draftSchema = {
  type: 'object', additionalProperties: false, required: Object.keys(basic), properties,
};
export const createSchema = {
  ...draftSchema, required: [...draftSchema.required, 'category'],
  properties: { ...properties, category: { type: 'string', enum: ['private-tours', 'accommodation'] } },
};
export const createTourSchema={type:'object',additionalProperties:false,
  required:['attempt','name','locale','destination','format','durationMinutes'],
  properties:{attempt:guid,name:{...copy,type:'string',maxLength:180},locale:{type:'string',enum:['vi','ko']},
    destination:key,format:{type:'string',enum:['day','half-day','multi-day']},
    durationMinutes:{type:'integer',minimum:1,maximum:43200}}};
export type TourStart={attempt:string;name:string;locale:'vi'|'ko';destination:string;format:string;durationMinutes:number};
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
export const updateSchema = {
  ...draftSchema, required: [...draftSchema.required, 'revision'],
  properties: { ...properties, ...revisionSchema.properties,content:contentSchema,finance:financeInput,
    coverMediaId:guid,coverAssetId:assetHash,galleryEdit:galleryEditSchema,placements:placementsSchema,styles:styleSelection,pricing:tourPricingSchema,
    addVideo:videoLinkSchema,addVideos:{type:'array',maxItems:10,items:videoLinkSchema},removeVideo:guid,videoEdit:videoEditSchema,
    attachAssetIds:{type:'array',uniqueItems:true,maxItems:30,items:assetHash} },
};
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
    coverUrl:{type:['string','null']},
    content:contentSchema,finance:financeOutput,
    pricing:tourPricingSchema,
    styles:{type:'array',items:{type:'string'}},priceGroupSize:{type:['integer','null']},
    placements:placementsSchema,priceMode:{type:['string','null']},priceAmount:{type:['integer','null']},priceCurrency:{type:'string'},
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
export const pageSchema = {
  type: 'object', additionalProperties: false, required: ['items','hasMore'],
  properties: { items: { type: 'array', items: recordSchema }, hasMore: { type: 'boolean' } },
};
const publication = {type:'string',enum:['draft','published','unpublished','archived']};
const salesStatus = {type:'string',enum:['closed','inquiry','open']};
export const inventoryParams = {type:'object',additionalProperties:false,properties:{
  page:listSchema.properties.page, category:key, publication, q:{type:'string',maxLength:120},
  limit:{type:'string',enum:['10','20','50','100']},destination:key,sales:salesStatus,
  format:{type:'string',enum:['multi-day','day','half-day','single-use','flexible']},
  review:{type:'string',enum:['needed','verified']},closedPublished:{type:'string',enum:['true']},
  nonPublic:{type:'string',enum:['true']},
  style:{type:'string',enum:['family','couple','wellness','culture','outdoor','luxury','food']},
  minMinutes:{type:'string',pattern:'^[0-9]{1,5}$'},maxMinutes:{type:'string',pattern:'^[0-9]{1,5}$'},
  minPrice:{type:'string',pattern:'^[0-9]{1,9}$'},maxPrice:{type:'string',pattern:'^[0-9]{1,9}$'},
  sort:{type:'string',enum:['recent','oldest','slug','title']},
}};
export const inventorySchema = {type:'object',additionalProperties:false,required:['items','total','counts'],properties:{
  items:{type:'array',items:{...recordSchema,required:[...recordSchema.required,'salesStatus','editable','needsReview'],properties:{
    ...recordSchema.properties,publication,salesStatus,editable:{type:'boolean'},needsReview:{type:'boolean'},
    priceMode:{type:['string','null']},priceAmount:{type:['integer','null']},priceUnit:{type:['string','null']},
    priceCurrency:{type:'string',enum:['KRW','VND']},
  }}},
  total:{type:'integer'},
  metrics:{type:'object',required:['all','needsReview','open','closedPublished'],additionalProperties:false,
    properties:Object.fromEntries(['all','needsReview','open','closedPublished'].map(k=>[k,{type:'integer'}]))},
  counts:{type:'object',required:publication.enum,additionalProperties:false,
    properties:Object.fromEntries(publication.enum.map(status=>[status,{type:'integer'}]))},
}};
type InventoryRow = Row & {sales_status:string;editable:boolean;needs_review:boolean;price_mode:string|null;price_amount:number|null;price_unit:string|null;price_currency:string};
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
  const {rows:[result]}=await db.query<{
    items:InventoryRow[]; counts:Record<string,number>; total:number;metrics:Record<string,number>;
  }>(`WITH base AS (
    SELECT ${columns},sales_status,price_mode,price_amount,price_unit,price_currency,verified_at IS NULL AS needs_review,(publication IN ('draft','published','unpublished')
      AND category_id IN ('private-tours','accommodation')) AS editable
    FROM superez_catalog.products WHERE NOT illustrative AND ($1::text IS NULL OR category_id=$1)
  ), scoped AS (
    SELECT * FROM base WHERE ($2::text IS NULL OR strpos(lower(slug), lower($2))>0
        OR strpos(lower(name_vi), lower($2))>0 OR strpos(lower(name_ko), lower($2))>0)
      AND ($6::text IS NULL OR primary_destination_id=$6) AND ($7::text IS NULL OR sales_status=$7)
      AND ($8::text IS NULL OR service_format=$8) AND ($9::text IS NULL OR needs_review=($9='needed'))
      AND ($11::int IS NULL OR duration_minutes >= $11) AND ($12::int IS NULL OR duration_minutes <= $12)
      AND ($13::int IS NULL OR price_amount >= $13) AND ($14::int IS NULL OR price_amount <= $14)
      AND ($15::text IS NULL OR EXISTS (SELECT 1 FROM superez_catalog.product_styles s WHERE s.product_id=base.id AND s.style=$15))
  ), filtered AS (SELECT * FROM scoped WHERE ($3::text IS NULL OR publication=$3)
    AND ($10::text IS NULL OR (publication='published' AND sales_status='closed'))
    AND ($16::text IS NULL OR publication IN ('draft','unpublished'))),
  page AS (SELECT * FROM filtered ORDER BY ${order} LIMIT $5 OFFSET $4)
  SELECT coalesce((SELECT json_agg(page ORDER BY ${order}) FROM page),'[]') AS items,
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
  }))};
}
export type DraftInput = {
  slug: string; destination: string; nameKo: string|null; nameVi: string|null; summaryKo: string|null; summaryVi: string|null;
  overviewKo?:string|null;overviewVi?:string|null;serviceFormat?:string|null;durationMinutes?:number|null;
  content?:Content[];
  finance?:TourFinance;
  coverMediaId?:string;
  coverAssetId?:string;
  galleryEdit?:GalleryEdit[];
  addVideo?:VideoLink;
  addVideos?:VideoLink[];
  removeVideo?:string;
  videoEdit?:VideoEdit[];
  attachAssetIds?:string[];
  placements?:string[];
  styles?:string[];
  pricing?:TourPricing;
};
type Row = {
  id:string; category_id:string; slug:string; primary_destination_id:string; name_ko:string|null; name_vi:string|null;
  summary_ko:string|null; summary_vi:string|null; publication:string; revision:number; updated_at:Date;cover_url:string|null;
  overview_ko:string|null;overview_vi:string|null;service_format:string|null;duration_minutes:number|null;
};
function dto(row:Row) {
  return {id:row.id, category:row.category_id, slug:row.slug, destination:row.primary_destination_id,
    nameKo:row.name_ko,nameVi:row.name_vi,summaryKo:row.summary_ko,summaryVi:row.summary_vi,
    publication:row.publication, revision:row.revision, updatedAt:row.updated_at.toISOString(),coverUrl:row.cover_url,
    overviewKo:row.overview_ko,overviewVi:row.overview_vi,serviceFormat:row.service_format,durationMinutes:row.duration_minutes};
}
const editable = "illustrative = false AND publication IN ('draft','published','unpublished','archived') AND category_id IN ('private-tours','accommodation')";
export async function listDrafts(db:Pick<PoolClient,'query'>, page:number, category?:string) {
  const {rows}=await db.query<Row>(`SELECT ${columns} FROM superez_catalog.products WHERE ${editable}
    AND ($2::text IS NULL OR category_id=$2) ORDER BY updated_at DESC,id LIMIT 51 OFFSET $1`,[(page-1)*50,category??null]);
  return {items:rows.slice(0,50).map(dto),hasMore:rows.length>50};
}
export async function readDraft(db:Pick<PoolClient,'query'>,id:string) {
  const {rows:[row]}=await db.query<Row>(`SELECT ${columns} FROM superez_catalog.products WHERE id=$1 AND ${editable}`,[id]);
  if(!row)throw new ApiError(404,'NOT_FOUND');
  const media=await readProductMedia(db,id);
  return {...dto(row),content:await readContent(db,id),...media,
    ...(row.category_id==='private-tours'?await readTourExtras(db,id):{})};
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
  return {gallery,videos};
}
async function readTourExtras(db:Pick<PoolClient,'query'>,id:string){
  const finance=await readTourFinance(db,id);
  const {rows:[business]}=await db.query(`SELECT p.sales_status AS "salesStatus",p.price_group_size AS "priceGroupSize",p.price_mode AS "priceMode",
    p.price_amount AS "priceAmount",p.price_currency AS "priceCurrency",
    ARRAY(SELECT s.style FROM superez_catalog.product_styles s WHERE s.product_id=p.id ORDER BY s.style) AS styles
    ,ARRAY(SELECT x.placement FROM superez_catalog.product_placements x WHERE x.product_id=p.id ORDER BY x.placement) AS placements
    FROM superez_catalog.products p WHERE p.id=$1`,[id]);
  return {finance,...business,pricing:await readPricing(db,id)};
}
function canonicalizeVideoUrl(raw:string){
  const url=URL.parse(raw.trim());
  if(!url||url.protocol!=='https:'||url.username||url.password||url.port)throw new ApiError(422,'INVALID_CATALOG_VIDEO');
  if(url.hostname==='youtu.be'){
    const vid=url.pathname.slice(1);
    if(/^[A-Za-z0-9_-]{11}$/.test(vid))return 'https://www.youtube.com/watch?v='+vid;
  }
  if(url.hostname==='www.youtube.com'||url.hostname==='youtube.com'||url.hostname==='m.youtube.com'){
    if(url.pathname==='/watch'){
      const vid=url.searchParams.get('v');
      if(vid&&/^[A-Za-z0-9_-]{11}$/.test(vid))return 'https://www.youtube.com/watch?v='+vid;
    }
    const shorts=url.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})$/);
    if(shorts)return 'https://www.youtube.com/watch?v='+shorts[1];
  }
  if(url.hostname==='vimeo.com'||url.hostname==='www.vimeo.com'||url.hostname==='player.vimeo.com'){
    const match=url.pathname.match(/^\/(?:video\/)?([0-9]{6,12})$/);
    if(match)return 'https://vimeo.com/'+match[1];
  }
  throw new ApiError(422,'INVALID_CATALOG_VIDEO');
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
  const {rows:[row]}=await db.query<Row>(`INSERT INTO superez_catalog.products
    (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,service_format,duration_minutes)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING ${columns}`,
    [id,input.category,...values(input),sanitizeRichText(input.overviewKo),sanitizeRichText(input.overviewVi),input.serviceFormat,input.durationMinutes]);
  return writeAudit(db,row,actor,'created');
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
  return createDraft(db,actor,{category:'private-tours',slug:`tour-${stem?stem+'-':''}${hash.slice(0,24)}`,
    destination:input.destination,nameVi:input.locale==='vi'?name:null,nameKo:input.locale==='ko'?name:null,
    summaryVi:null,summaryKo:null,serviceFormat:input.format,durationMinutes:minutes},id);
}
export async function duplicatePrivateTour(db:PoolClient,actor:string,sourceId:string,revision:number){
  const id=randomUUID();
  const {rows:[row]}=await db.query<Row>(`INSERT INTO superez_catalog.products
    (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
      service_format,duration_minutes,cover_url,cover_alt_ko,cover_alt_vi,price_mode,price_amount,price_unit,price_group_size,price_currency)
    SELECT $3,category_id,$4,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
      service_format,duration_minutes,cover_url,cover_alt_ko,cover_alt_vi,price_mode,price_amount,price_unit,price_group_size,price_currency
    FROM superez_catalog.products WHERE id=$1 AND revision=$2 AND category_id='private-tours' AND ${editable}
    RETURNING ${columns}`,[sourceId,revision,id,'tour-'+id]);
  if(!row)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');

  const ids=[sourceId,id];
  await db.query(`INSERT INTO superez_catalog.product_content
    (id,product_id,kind,heading_ko,heading_vi,body_ko,body_vi,position)
    SELECT gen_random_uuid(),$2,kind,heading_ko,heading_vi,body_ko,body_vi,position
    FROM superez_catalog.product_content WHERE product_id=$1`,ids);
  await db.query(`INSERT INTO superez_catalog.product_media
    (id,product_id,kind,url,alt_ko,alt_vi,position,caption_ko,caption_vi,asset_id)
    SELECT gen_random_uuid(),$2,kind,url,alt_ko,alt_vi,position,caption_ko,caption_vi,asset_id
    FROM superez_catalog.product_media WHERE product_id=$1`,ids);
  await db.query(`INSERT INTO superez_catalog.product_styles(product_id,style)
    SELECT $2,style FROM superez_catalog.product_styles WHERE product_id=$1`,ids);
  await db.query(`INSERT INTO superez_catalog.product_destinations(product_id,destination_id)
    SELECT $2,destination_id FROM superez_catalog.product_destinations WHERE product_id=$1`,ids);
  await db.query(`INSERT INTO superez_catalog.private_tour_pricing(product_id,currency,configuration)
    SELECT $2,currency,configuration FROM superez_catalog.private_tour_pricing WHERE product_id=$1`,ids);
  await writeAudit(db,row,actor,'created');
  return readDraft(db,id);
}
export async function updateDraft(db:PoolClient,actor:string,id:string,revision:number,input?:DraftInput){
  const args:unknown[]=[id,revision];
  const assignments:string[]=[];
  let pricing:ReturnType<typeof projectPricing>|undefined;
  if(input?.pricing){
    const {rows:[current]}=await db.query(`SELECT category_id,publication,revision FROM superez_catalog.products
      WHERE id=$1 AND NOT illustrative FOR UPDATE`,[id]);
    if(!current||current.category_id!=='private-tours'||current.revision!==revision)
      throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
    pricing=projectPricing(input.pricing,current.publication==='published');
  }
  if(input){
    args.push(...values(input));
    assignments.push('slug=$3','primary_destination_id=$4','name_ko=$5','name_vi=$6','summary_ko=$7','summary_vi=$8');
    const extra={
      overview_ko:input.overviewKo===undefined?undefined:sanitizeRichText(input.overviewKo),
      overview_vi:input.overviewVi===undefined?undefined:sanitizeRichText(input.overviewVi),
      service_format:input.serviceFormat,duration_minutes:input.durationMinutes};
    for(const [column,value] of Object.entries(extra)){
      if(value===undefined)continue;
      args.push(value);
      assignments.push(column+'=$'+args.length);
    }
    if(pricing){
      const projected={price_mode:pricing.mode,price_amount:pricing.price,price_unit:pricing.price===null?null:'person',
        price_group_size:pricing.groupSize,price_currency:pricing.configuration.currency};
      for(const [column,value] of Object.entries(projected)){
        args.push(value);assignments.push(column+'=$'+args.length);
      }
      if(pricing.mode==='quote-only')assignments.push("sales_status=CASE WHEN sales_status='open' THEN 'inquiry' ELSE sales_status END");
    }
    if(input.coverMediaId){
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
  const {rows:[row]}=await db.query<Row>(`UPDATE superez_catalog.products SET ${assignments.join(',')}
    WHERE id=$1 AND revision=$2 AND publication IN ('draft','published','unpublished') AND ${editable}
      RETURNING ${columns}`,
    args);
  if(!row){await readDraft(db,id);throw new ApiError(409,'CATALOG_REVISION_CONFLICT');}
  if(input?.content)await replaceContent(db,id,input.content);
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
    if(!input.coverAssetId&&removed.some(image=>image.url===row.cover_url)&&!images.some(image=>previous.get(image.id.toLowerCase())?.url===row.cover_url))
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
      const replacedCover=images.find(image=>image.replaceAssetId&&previous.get(image.id.toLowerCase())?.url===row.cover_url);
      if(replacedCover&&!input.coverMediaId&&!input.coverAssetId){
        const newCoverUrl='/api/v1/catalog/media/'+replacedCover.replaceAssetId;
        await db.query('UPDATE superez_catalog.products SET cover_url=$2,cover_alt_ko=$3,cover_alt_vi=$4 WHERE id=$1',
          [id,newCoverUrl,replacedCover.altKo.trim(),replacedCover.altVi.trim()]);
        row.cover_url=newCoverUrl;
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
  const assetsToAttach=[...new Set([...(input?.attachAssetIds??[]),...(input?.coverAssetId?[input.coverAssetId]:[])])];
  if(assetsToAttach.length){
    const {rows:assets}=await db.query<{id:string;filename:string}>(
      `SELECT id,filename FROM superez_catalog.media_assets WHERE id=ANY($1::text[]) AND mime LIKE 'image/%'`,[assetsToAttach]);
    if(assets.length!==assetsToAttach.length)throw new ApiError(422,'INVALID_CATALOG_GALLERY');
    const {rows:[media]}=await db.query('SELECT count(*)::int AS count,coalesce(max(position)+1,0) AS position FROM superez_catalog.product_media WHERE product_id=$1',[id]);
    if(media.count+assets.length>150)throw new ApiError(422,'INVALID_CATALOG_GALLERY');
    const filenames=new Map(assets.map(asset=>[asset.id,asset.filename]));
    for(const [offset,asset] of assetsToAttach.entries()){
      await db.query(`INSERT INTO superez_catalog.product_media(id,product_id,kind,url,alt_ko,alt_vi,position,asset_id)
        VALUES($1,$2,'image',$3,$4,$4,$5,$6) ON CONFLICT(product_id,asset_id) WHERE asset_id IS NOT NULL DO NOTHING`,
      [randomUUID(),id,'/api/v1/catalog/media/'+asset,filenames.get(asset),media.position+offset,asset]);
    }
  }
  if(input?.placements){
    if(row.category_id!=='private-tours')throw new ApiError(422,'INVALID_CATALOG_PLACEMENT');
    await db.query('DELETE FROM superez_catalog.product_placements WHERE product_id=$1 AND NOT (placement=ANY($2::text[]))',[id,input.placements]);
    await db.query(`INSERT INTO superez_catalog.product_placements(product_id,placement,position)
      SELECT $1,placement,0 FROM unnest($2::text[]) AS slots(placement) ON CONFLICT DO NOTHING`,[id,input.placements]);
  }
  if(input?.styles){
    if(row.category_id!=='private-tours')throw new ApiError(422,'INVALID_CATALOG_STYLES');
    await db.query('DELETE FROM superez_catalog.product_styles WHERE product_id=$1 AND NOT (style=ANY($2::text[]))',[id,input.styles]);
    await db.query('INSERT INTO superez_catalog.product_styles(product_id,style) SELECT $1,unnest($2::text[]) ON CONFLICT DO NOTHING',[id,input.styles]);
  }
  const mediaOut=await readProductMedia(db,id);
  return {...await writeAudit(db,row,actor,input?'updated':'archived'),content:await readContent(db,id),...mediaOut,
    ...(row.category_id==='private-tours'?await readTourExtras(db,id):{})};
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

export async function publishProduct(db: PoolClient, actor: string, id: string, revision: number, requestedSalesStatus?: string) {
  const { rows: [current] } = await db.query<PublishCheckRow>(
    `SELECT ${columns}, sales_status, illustrative, verified_at, cover_alt_ko, cover_alt_vi, price_mode, price_amount, price_unit
     FROM superez_catalog.products
     WHERE id=$1 AND illustrative = false FOR UPDATE`,
    [id]
  );
  if (!current) throw new ApiError(404, 'NOT_FOUND');
  if (current.revision !== revision) throw new ApiError(409, 'CATALOG_REVISION_CONFLICT');
  if (!['draft', 'unpublished'].includes(current.publication)) {
    throw new ApiError(409, 'INVALID_PUBLICATION_TRANSITION');
  }
  if(current.category_id==='private-tours'){
    const configured=await readPricing(db,id);
    if(configured)projectPricing(configured,true);
    const {rowCount}=await db.query('SELECT product_id FROM superez_catalog.product_source_review WHERE product_id=$1',[id]);
    if(rowCount&&!current.verified_at)throw new ApiError(422,'TOUR_SOURCE_REVIEW_REQUIRED');
    if(!current.service_format||!current.duration_minutes||
      !(await readContent(db,id)).some(item=>item.kind==='section'))
      throw new ApiError(422,'PRODUCT_NOT_READY_TO_PUBLISH');
    if(current.price_mode==='quote-only'&&requestedSalesStatus==='open')
      throw new ApiError(422,'INVALID_PUBLICATION_TRANSITION');
  }

  const hasRequiredCopy =
    nonEmpty(current.name_ko) && nonEmpty(current.name_vi) &&
    nonEmpty(current.summary_ko) && nonEmpty(current.summary_vi) &&
    nonEmpty(current.overview_ko) && nonEmpty(current.overview_vi) &&
    nonEmpty(current.cover_url) && nonEmpty(current.cover_alt_ko) && nonEmpty(current.cover_alt_vi);

  const hasValidPricing =
    current.price_mode === 'quote-only' ||
    ((current.price_mode === 'fixed' || current.price_mode === 'starting') &&
      Number.isInteger(current.price_amount) && (current.price_amount ?? 0) > 0 &&
      nonEmpty(current.price_unit));

  if (!hasRequiredCopy || !hasValidPricing) {
    throw new ApiError(422, 'PRODUCT_NOT_READY_TO_PUBLISH');
  }

  const nextSalesStatus = requestedSalesStatus
    ?? (current.price_mode === 'quote-only' ? 'inquiry' : 'open');

  const { rows: [updated] } = await db.query<Row & { sales_status: string }>(
    `UPDATE superez_catalog.products
     SET publication = 'published',
         sales_status = $3,
         verified_at = COALESCE(verified_at, clock_timestamp()),
         first_published_at = COALESCE(first_published_at, clock_timestamp())
     WHERE id = $1 AND revision = $2 AND illustrative = false
     RETURNING ${columns}, sales_status`,
    [id, revision, nextSalesStatus]
  );
  if (!updated) throw new ApiError(409, 'CATALOG_REVISION_CONFLICT');
  await writeAudit(db, updated, actor, 'published');
  return { ...dto(updated), salesStatus: updated.sales_status, content: await readContent(db, id),
    ...(await readProductMedia(db, id)),
    ...(updated.category_id==='private-tours'?await readTourExtras(db,id):{}) };
}

export async function unpublishProduct(db: PoolClient, actor: string, id: string, revision: number) {
  const { rows: [current] } = await db.query<Row & { sales_status: string }>(
    `SELECT ${columns}, sales_status FROM superez_catalog.products
     WHERE id=$1 AND illustrative = false FOR UPDATE`,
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
  return { ...dto(updated), salesStatus: updated.sales_status, content: await readContent(db, id),
    ...(await readProductMedia(db, id)),
    ...(updated.category_id==='private-tours'?await readTourExtras(db,id):{}) };
}

export const tourSalesSchema={...revisionSchema,required:['revision','active'],
  properties:{...revisionSchema.properties,active:{type:'boolean'}}};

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
