import { createHash,randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import {financeInput,financeOutput,readTourFinance,saveTourFinance} from './tour-finance.ts';
import type {TourFinance} from './tour-finance.ts';

const columns = 'id, category_id, slug, primary_destination_id, name_ko, name_vi, summary_ko, summary_vi, publication, revision, updated_at, cover_url, overview_ko, overview_vi, service_format, duration_minutes';
const key = { type: 'string', minLength: 1, maxLength: 80, pattern: '^[a-z][a-z0-9-]*$' };
const copy = { type: ['string', 'null'], minLength: 1, maxLength: 12000, pattern: '^[^<>]*\\S[^<>]*$' };
const basic = { slug: key, destination: key, nameKo: copy, nameVi: copy, summaryKo: copy, summaryVi: copy };
const details = {
  overviewKo:copy,overviewVi:copy,
  serviceFormat:{type:['string','null'],enum:['multi-day','day','half-day','single-use','flexible',null]},
  durationMinutes:{type:['integer','null'],minimum:1,maximum:43200},
};
const properties = {...basic,...details};
const contentKinds=['highlight','included','excluded','section','policy','faq'] as const;
type ContentKind=typeof contentKinds[number];
type Content={id:string;kind:ContentKind;headingKo:string|null;headingVi:string|null;bodyKo:string;bodyVi:string};
const guid={type:'string',pattern:'^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$'};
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
  properties: { ...properties, ...revisionSchema.properties,content:contentSchema,finance:financeInput,coverMediaId:guid },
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
    gallery:{type:'array',items:{type:'object',required:['id','url','altKo','altVi'],additionalProperties:false,
      properties:{id:guid,url:{type:'string'},altKo:{type:'string'},altVi:{type:'string'}}}},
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
  style:{type:'string',enum:['family','couple','wellness','culture','outdoor','luxury','food']},
  minMinutes:{type:'string',pattern:'^[0-9]{1,5}$'},maxMinutes:{type:'string',pattern:'^[0-9]{1,5}$'},
  minPrice:{type:'string',pattern:'^[0-9]{1,9}$'},maxPrice:{type:'string',pattern:'^[0-9]{1,9}$'},
  sort:{type:'string',enum:['recent','oldest','slug','title']},
}};
export const inventorySchema = {type:'object',additionalProperties:false,required:['items','total','counts'],properties:{
  items:{type:'array',items:{...recordSchema,required:[...recordSchema.required,'salesStatus','editable','needsReview'],properties:{
    ...recordSchema.properties,publication,salesStatus,editable:{type:'boolean'},needsReview:{type:'boolean'},
    priceMode:{type:['string','null']},priceAmount:{type:['integer','null']},priceUnit:{type:['string','null']},
  }}},
  total:{type:'integer'},
  metrics:{type:'object',required:['all','needsReview','open','closedPublished'],additionalProperties:false,
    properties:Object.fromEntries(['all','needsReview','open','closedPublished'].map(k=>[k,{type:'integer'}]))},
  counts:{type:'object',required:publication.enum,additionalProperties:false,
    properties:Object.fromEntries(publication.enum.map(status=>[status,{type:'integer'}]))},
}};
type InventoryRow = Row & {sales_status:string;editable:boolean;needs_review:boolean;price_mode:string|null;price_amount:number|null;price_unit:string|null};
export type InventoryQuery = Partial<Record<keyof typeof inventoryParams.properties,string>>;
export async function listInventory(db:Pick<PoolClient,'query'>,query:InventoryQuery){
  const order=query.sort==='oldest'?'updated_at ASC,id':query.sort==='slug'?'slug,id':
    query.sort==='title'?'name_vi NULLS LAST,name_ko NULLS LAST,id':'updated_at DESC,id';
  const limit=Number(query.limit??50);
  const args=[query.category??null,query.q?.trim()||null,query.publication??null,(Number(query.page??1)-1)*limit,
    limit,query.destination,query.sales,query.format,query.review,query.closedPublished,query.minMinutes,query.maxMinutes,
    query.minPrice,query.maxPrice,query.style];
  if((query.minMinutes&&query.maxMinutes&&Number(query.minMinutes)>Number(query.maxMinutes))||
    (query.minPrice&&query.maxPrice&&Number(query.minPrice)>Number(query.maxPrice)))throw new ApiError(422,'INVALID_CATALOG_RANGE');
  const {rows:[result]}=await db.query<{
    items:InventoryRow[]; counts:Record<string,number>; total:number;metrics:Record<string,number>;
  }>(`WITH base AS (
    SELECT ${columns},sales_status,price_mode,price_amount,price_unit,verified_at IS NULL AS needs_review,(publication IN ('draft','published','unpublished')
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
    AND ($10::text IS NULL OR (publication='published' AND sales_status='closed'))),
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
    priceMode:row.price_mode,priceAmount:row.price_amount,priceUnit:row.price_unit,
  }))};
}
export type DraftInput = {
  slug: string; destination: string; nameKo: string|null; nameVi: string|null; summaryKo: string|null; summaryVi: string|null;
  overviewKo?:string|null;overviewVi?:string|null;serviceFormat?:string|null;durationMinutes?:number|null;
  content?:Content[];
  finance?:TourFinance;
  coverMediaId?:string;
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
  return {...dto(row),content:await readContent(db,id),
    ...(row.category_id==='private-tours'?await readTourExtras(db,id):{})};
}
async function readTourExtras(db:Pick<PoolClient,'query'>,id:string){
  const finance=await readTourFinance(db,id);
  const {rows:gallery}=await db.query(`SELECT id,url,alt_ko AS "altKo",alt_vi AS "altVi"
    FROM superez_catalog.product_media WHERE product_id=$1 AND kind='image' ORDER BY position`,[id]);
  return {finance,gallery};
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
    [id,input.category,...values(input),input.overviewKo?.trim(),input.overviewVi?.trim(),input.serviceFormat,input.durationMinutes]);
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
export async function updateDraft(db:PoolClient,actor:string,id:string,revision:number,input?:DraftInput){
  const args:unknown[]=[id,revision];
  const assignments:string[]=[];
  if(input){
    args.push(...values(input));
    assignments.push('slug=$3','primary_destination_id=$4','name_ko=$5','name_vi=$6','summary_ko=$7','summary_vi=$8');
    const extra={overview_ko:input.overviewKo?.trim()??input.overviewKo,overview_vi:input.overviewVi?.trim()??input.overviewVi,
      service_format:input.serviceFormat,duration_minutes:input.durationMinutes};
    for(const [column,value] of Object.entries(extra)){
      if(value===undefined)continue;
      args.push(value);
      assignments.push(column+'=$'+args.length);
    }
    if(input.coverMediaId){
      const {rows:[cover]}=await db.query(`SELECT url,alt_ko,alt_vi FROM superez_catalog.product_media
        WHERE id=$1 AND product_id=$2 AND kind='image'`,[input.coverMediaId,id]);
      if(!cover)throw new ApiError(422,'INVALID_CATALOG_COVER');
      args.push(cover.url,cover.alt_ko,cover.alt_vi);
      assignments.push(`cover_url=$${args.length-2}`,`cover_alt_ko=$${args.length-1}`,`cover_alt_vi=$${args.length}`);
    }
  } else assignments.push("publication='archived'");
  const {rows:[row]}=await db.query<Row>(`UPDATE superez_catalog.products SET ${assignments.join(',')}
    WHERE id=$1 AND revision=$2 AND publication IN ('draft','published','unpublished') AND ${editable}
      ${input?.coverMediaId?"AND category_id='private-tours'":''} RETURNING ${columns}`,
    args);
  if(!row){await readDraft(db,id);throw new ApiError(409,'CATALOG_REVISION_CONFLICT');}
  if(input?.content)await replaceContent(db,id,input.content);
  if(input?.finance){
    if(row.category_id!=='private-tours')throw new ApiError(422,'INVALID_CATALOG_FINANCE_CATEGORY');
    await saveTourFinance(db,id,input.finance);
  }
  return {...await writeAudit(db,row,actor,input?'updated':'archived'),content:await readContent(db,id),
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
    ...(updated.category_id==='private-tours'?await readTourExtras(db,id):{}) };
}
