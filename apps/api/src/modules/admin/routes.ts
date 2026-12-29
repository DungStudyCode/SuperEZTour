import {gridActionSchema,gridResultSchema,changeInventory} from './catalog-drafts.ts';
import {publicationIssuePaths} from './publication-issues.ts';
import {prepareGolf} from './golf.ts';
import {prepareDaily} from './daily-tour.ts';
import {preparePackage,simulatePackage} from './honeymoon.ts';
import {listMedia,mediaQuery,metadataSchema,mediaDetails,editMedia,placements,setPlacement,placementSchema} from './media-library.ts';
import {marketAdmin,updateMarket} from '../catalog/market-prices.ts';
import {currencyPolicy,setCurrency} from '../catalog/currency.ts';
import {golfList,golfRead,saveGolf,golfDocument} from './golf.ts';
import {packages,packageRead,savePackage} from './honeymoon.ts';
import {dailyList,dailyRead,saveDaily,dailyPreviewEstimate,calculateDaily} from './daily-tour.ts';
import { registerCustomerAdmin } from '../customer/admin.ts';
import {marketPricing,previewPricing,pricingPreviewResult,pricingPreviewSchema} from './tour-pricing.ts';
import {listApprovedCatalogPreview,previewCopySchema,readApprovedCatalogPreview,updateApprovedCatalogPreview} from './catalog-preview.ts';
import type {TourPricing} from './tour-pricing.ts';
import type {TourStart} from './catalog-drafts.ts';
import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest, RouteOptions } from 'fastify';
import type { Pool, PoolClient } from 'pg';
import { registerStaffChat } from '../leads/chat.ts';
import { registerManagedLeadRoutes } from '../admin-leads/routes.ts';
import { registerAdminBlogRoutes } from '../blog/routes.ts';
import { registerNotifications } from '../notifications/routes.ts';
import type { Config } from '../../config/env.ts';
import { transaction } from '../../database/pool.ts';
import { ApiError, databaseError } from '../../shared/errors.ts';
import { hashPassword, validatePassword, verifyPassword } from './password.ts';
import { audit, csrfFor, digest, displayName, employeeDto, findIdentity, identityDto, lockSecurity, matches,
  normalizeEmail, opaque, revoke, scopedDigest, session, touch, validToken } from './store.ts';
import type { Employee, Identity } from './store.ts';
import type { InventoryQuery } from './catalog-drafts.ts';
import { lifecycleSchema, archiveTours, bulkArchiveResult, bulkArchiveSchema, checkSlugAvailability, createDraft, createSchema, createTourSchema, destinationsSchema, startPrivateTour, inventoryParams, inventorySchema, listCatalogDestinations, listInventory, listDrafts, listSchema, pageSchema, productParams, publishProduct, publishSchema, readDraft, recordSchema, revisionSchema, slugAvailabilityParams, slugAvailabilityResult, unpublishProduct, updateDraft, updateSchema } from './catalog-drafts.ts';
import { setProductSales, duplicateEditorDraft, setAccommodationSales, setPrivateTourSales, tourSalesSchema } from './catalog-drafts.ts';
import { readAccommodationPreview, readTourPreview, readTourWebsiteStatus, websiteStatusSchema } from './catalog-drafts.ts';
import type { DraftInput } from './catalog-drafts.ts';
import {maxUploadBytes,mediaKey,prepareMedia,readDisplay,readThumbnail,saveMedia} from '../catalog/media-storage.ts';
import {accommodationCreateSchema,accommodationUpdateSchema} from './catalog-drafts.ts';
import type {SupportedMediaMime} from '../catalog/media-storage.ts';

const path = '/api/v1/admin/';
const schema = JSON.parse(readFileSync(new URL(import.meta.resolve('@superez/contracts/admin/v1/schemas.json')), 'utf8'));
type Access = 'anonymous' | 'optional' | 'self' | 'admin';
type Auth = NonNullable<Config['admin']>;
type Input = Record<string, string>;
const body = (request: FastifyRequest) => request.body as Input;
const validPasswordBytes = (value: string) => Buffer.byteLength(value) <= 1024;

function readCookie(header: string | undefined, name: string) {
  const values = header?.split(';').map(part => part.trim()).filter(part => part.startsWith(name + '=')) ?? [];
  const value = values.length === 1 ? values[0].slice(name.length + 1) : undefined;
  return validToken(value) ? value : undefined;
}

function cookie(auth: Auth, name: string, token: string, maxAge: number) {
  return name + '=' + token + '; Path=' + path + '; Max-Age=' + maxAge + '; HttpOnly; SameSite=Strict'
    + (auth.secure ? '; Secure' : '');
}

function enforceVersion(request: FastifyRequest, employee: Employee) {
  const value = request.headers['if-match'];
  if (!value) throw new ApiError(428, 'PRECONDITION_REQUIRED');
  if (value !== '"' + employee.record_version + '"') throw new ApiError(412, 'STALE_EMPLOYEE_VERSION');
}

async function getEmployee(db: PoolClient, id: string) {
  const { rows } = await db.query<Employee>('SELECT * FROM superez_admin.employees WHERE id=$1 FOR UPDATE', [id]);
  if (!rows[0]) throw new ApiError(404, 'EMPLOYEE_NOT_FOUND');
  return rows[0];
}

function requireAdmin(identity: Identity) {
  if (identity.restricted) throw new ApiError(403, 'PASSWORD_CHANGE_REQUIRED');
  if (identity.role !== 'ADMIN') throw new ApiError(403, 'PERMISSION_DENIED');
}

function csrfHeader(request: FastifyRequest) {
  const token = request.headers['x-csrf-token'];
  if (!validToken(token)) throw new ApiError(403, 'INVALID_CSRF_TOKEN');
  return token;
}

function checkCsrf(request: FastifyRequest, identity: Identity) {
  if (!matches(csrfHeader(request), identity.csrf_digest)) throw new ApiError(403, 'INVALID_CSRF_TOKEN');
}

async function persistEmployee(db: PoolClient, id: string, state: Employee) {
  const { rows } = await db.query<Employee>(`UPDATE superez_admin.employees
    SET display_name=$2,role=$3,status=$4,password_hash=$5,temporary_until=$6,temporary_consumed_at=$7,
      credential_generation=$8,record_version=record_version+1,updated_at=clock_timestamp()
    WHERE id=$1 RETURNING *`, [id,state.display_name,state.role,state.status,state.password_hash,
      state.temporary_until,state.temporary_consumed_at,state.credential_generation]);
  return rows[0];
}

export async function registerAdmin(app: FastifyInstance, pool: Pool, auth: Auth, leads?: {pool:Pool;key:Buffer;notificationsEnabled:boolean}, catalogDrafts=false, customerPool?:Pool, bookingEnabled=false) {
  const prefix = auth.secure ? '__Secure-sez_admin' : 'sez_admin_local';
  const ingress = auth.sharedIngress ?? auth.rehearsalIngress;
  const requestOrigins = new WeakMap<FastifyRequest, string>();
  const sessionName = (request: FastifyRequest) => {
    const origin = requestOrigins.get(request);
    return origin ? prefix + '_' + digest(origin).slice(0, 16) : prefix;
  };
  const challengeName = (request: FastifyRequest) => sessionName(request) + '_login';
  const buckets = new Map<string, { end: number; count: number }>();
  const requestIdentity = new WeakMap<FastifyRequest, Identity>();
  class AdminRateLimitError extends ApiError {
    readonly retryAfter:number;
    constructor(retryAfter:number){super(429,'RATE_LIMITED');this.retryAfter=retryAfter;}
  }

  function limit(key: string, max: number) {
    const now = Date.now();
    let bucket = buckets.get(key);
    if (!bucket || bucket.end <= now) {
      if (buckets.size >= 4096) {
        for (const [entry, state] of buckets) if (state.end <= now) buckets.delete(entry);
        if (buckets.size >= 4096) throw new ApiError(429, 'RATE_LIMITED');
      }
      bucket = { end: now + 60000, count: 0 };
      buckets.set(key, bucket);
    }
    if (bucket.count >= max) throw new AdminRateLimitError(Math.max(1,Math.ceil((bucket.end-now)/1000)));
    bucket.count++;
  }

  const sessionTtl = { idleSeconds: auth.sessionIdleSeconds, absoluteSeconds: auth.sessionAbsoluteSeconds };
  function sessionCookie(request: FastifyRequest, reply: FastifyReply, token = '') {
    reply.header('Set-Cookie', cookie(auth, sessionName(request), token, token ? auth.sessionAbsoluteSeconds : 0));
  }

  // Previously released Admin bundles use strict, closed response schemas.
  // Negotiate presentation only. Authentication, authorization and writes stay unchanged.
  app.addHook('preSerialization',async(request,_reply,payload)=>{
    if(request.headers['x-superez-catalog']==='2'||request.headers.accept!=='application/json'||
       !request.headers['sec-fetch-site']||!/^\/api\/v1\/admin\/(catalog|leads)\b/.test(request.url))return payload;
    const legacy=(value:unknown):unknown=>{
      if(Array.isArray(value))return value.map(legacy);
      if(!value||typeof value!=='object'||Object.getPrototypeOf(value)!==Object.prototype)return value;
      return Object.fromEntries(Object.entries(value)
        .filter(([key])=>!['productTier','packageTier','marketSale','actualTier','desiredTier'].includes(key))
        .map(([key,child])=>[key,legacy(child)]));
    };
    return legacy(payload);
  });

  app.addHook('onRequest', async (request, reply) => {
    reply.header('Cache-Control', 'no-store').header('Pragma', 'no-cache')
      .header('X-Content-Type-Options', 'nosniff').header('Referrer-Policy', 'no-referrer')
      .header('X-Frame-Options', 'DENY');
    let expectedOrigin = auth.origin;
    if (ingress) {
      const shared = auth.sharedIngress;
      const proof = request.headers[shared ? 'x-superez-shared-ingress' : 'x-superez-rehearsal-ingress'];
      const origin = shared ? request.headers['x-superez-browser-origin'] : 'https://' + request.headers.host;
      const remote = request.raw.socket.remoteAddress;
      if ((shared && remote !== shared.proxyIp && remote !== '::ffff:' + shared.proxyIp)
        || typeof origin !== 'string' || typeof proof !== 'string' || !/^[a-f0-9]{64}$/.test(proof)
        || !timingSafeEqual(Buffer.from(proof, 'hex'), ingress.key) || !ingress.origins.has(origin)) {
        throw new ApiError(403, 'INVALID_ORIGIN');
      }
      expectedOrigin = origin;
      requestOrigins.set(request, origin);
    }
    const route = request.routeOptions.url;
    const sessionLifecycle = (route === '/api/v1/admin/auth/csrf' || route === '/api/v1/admin/auth/logout')
      && Boolean(readCookie(request.headers.cookie, sessionName(request)));
    // A busy Admin IP must still be able to revoke an existing session.
    if (sessionLifecycle) limit('session-lifecycle:' + request.ip, 30);
    else if(route==='/api/v1/admin/chat')limit('chat:'+request.ip,600);
    else limit('all:' + request.ip, 180);
    if (request.method === 'GET' || request.method === 'HEAD') {
      if ((request.headers.origin && request.headers.origin !== expectedOrigin)
        || ['cross-site','same-site'].includes(String(request.headers['sec-fetch-site']))) {
        throw new ApiError(403, 'INVALID_ORIGIN');
      }
      return;
    }
    if (request.headers.origin !== expectedOrigin) throw new ApiError(403, 'INVALID_ORIGIN');
    if (request.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      throw new ApiError(415, 'UNSUPPORTED_CONTENT_TYPE');
    }
  });

  app.setErrorHandler<FastifyError>(async (error, request, reply) => {
    let status = 500;
    let code = 'INTERNAL_ERROR';
    let fields: ApiError['fields'] = [];
    if (error instanceof ApiError) ({ status, code } = error);
    else if (databaseError(error) || ['42P01','42501','55P03','40P01'].includes(String(error.code))) { status = 503; code = 'DATABASE_UNAVAILABLE'; }
    else if (error.code === '23505') {
      status = 409;
      const constraint = String((error as { constraint?: string }).constraint ?? '');
      code = constraint === 'catalog_product_code_unique'
        ? 'DUPLICATE_PRODUCT_CODE'
        : request.routeOptions.url?.includes('/catalog/drafts')
          ? 'DUPLICATE_PRODUCT_SLUG'
          : 'DUPLICATE_EMPLOYEE';
    }
    else if (error.code === '23503' && request.routeOptions.url?.includes('/catalog/drafts')) { status = 422; code = 'INVALID_CATALOG_REFERENCE'; }
    else if (error.validation) { status = 422; code = 'VALIDATION_FAILED'; }
    else if (error.statusCode && [400,413,415].includes(error.statusCode)) {
      status = error.statusCode;
      code = status === 400 ? 'MALFORMED_REQUEST' : status === 413 ? 'BODY_TOO_LARGE' : 'UNSUPPORTED_CONTENT_TYPE';
    }
    if((request.routeOptions.url?.includes('/catalog/honeymoon')||request.routeOptions.url?.includes('/catalog/golf')||request.routeOptions.url?.includes('/catalog/daily-tours')) && error instanceof ApiError)fields=error.fields;
    if (request.routeOptions.url === '/api/v1/admin/catalog/products/:productId/publish' && error instanceof ApiError) {
      fields = error.fields;
    }
    if ((request.method === 'PATCH' && request.routeOptions.url === '/api/v1/admin/catalog/drafts/:productId')
      || request.routeOptions.url === '/api/v1/admin/catalog/tours/pricing-preview') {
      if (error instanceof ApiError) fields = error.fields;
      else if (error.validationContext === 'body') {
        fields = (error.validation ?? []).flatMap(issue => {
          const path = issue.instancePath.split('/').slice(1);
          if (issue.keyword === 'required') path.push(String(issue.params.missingProperty));
          const contentField = /^(name|summary|overview)(Ko|Vi)$/.test(path.join('.'))
            || /^content\.\d+\.(body|heading)(Ko|Vi)$/.test(path.join('.'));
          if (!['pricing','durationMinutes','durationNights','itinerary'].includes(path[0]) && !contentField) return [];
          return [{ path: path.join('.'), code: issue.keyword === 'required' || issue.keyword === 'minLength'
            ? 'REQUIRED' : (contentField || path[0] === 'itinerary') && issue.keyword === 'maxLength' ? 'TOO_LONG' : 'SCHEMA_MISMATCH' }];
        });
      }
    }
    if (['INVALID_ORIGIN','INVALID_CSRF_TOKEN','INVALID_CSRF_CHALLENGE','PERMISSION_DENIED','PASSWORD_CHANGE_REQUIRED','LAST_ACTIVE_ADMIN','STALE_EMPLOYEE_VERSION','INVALID_ACCOUNT_TRANSITION'].includes(code)) {
      try {
        limit('reject-audit:' + request.ip, 30);
        const actor = requestIdentity.get(request)?.id ?? null;
        await transaction(pool, db => audit(db, request.id, code, actor, null, 'REJECTED'));
      } catch { /* Rejections stay denied if their bounded audit cannot be recorded. */ }
    }
    if (status === 503 || status === 429) reply.header('Retry-After',
      status === 503 ? '5' : String(error instanceof AdminRateLimitError ? error.retryAfter : 60));
    if (status >= 500) request.log.warn({ requestId: request.id, code }, 'Admin request failed');
    if (code === 'SESSION_INVALID') sessionCookie(request, reply);
    return reply.code(status).send({ error: { code, requestId: request.id, fields } });
  });

  async function authenticate(request: FastifyRequest, mode: Access) {
    if (mode === 'anonymous') return;
    const token = readCookie(request.headers.cookie, sessionName(request));
    if (!token && mode === 'optional') return;
    if (!token) throw new ApiError(401, 'AUTH_REQUIRED');
    await transaction(pool, async db => {
      const row = await findIdentity(db, token, requestOrigins.get(request));
      requestIdentity.set(request, row);
      if (mode === 'admin') requireAdmin(row);
      if (request.method !== 'GET' && request.method !== 'HEAD') checkCsrf(request, row);
      // Notification and open-drawer revalidation may run without user activity.
      const passiveRead=(request.routeOptions.url==='/api/v1/admin/chat'&&['sync','list'].includes((request.body as {action:string}).action))||request.method==='GET'&&(request.routeOptions.url?.startsWith('/api/v1/admin/notifications')
        || request.routeOptions.url==='/api/v1/admin/leads/:leadId');
      if(!passiveRead)await touch(db, row.session_id, auth.sessionIdleSeconds);
    });
  }

  type Handler = (request: FastifyRequest, reply: FastifyReply, identity?: Identity) => Promise<unknown>;
  // JSON byte ceilings for long bilingual documents. Keep the lead limit for small actions.
  const productBytes={copy:256*1024,pricing:256*1024,golf:512*1024,
    accommodation:1024*1024,itinerary:1024*1024};
  function route(method: RouteOptions['method'], url: string, access: Access,
    input: Record<string, unknown>, response: Record<number, unknown>, handler: Handler, bodyLimit?:number) {
    app.route({
      method, url,...(bodyLimit?{bodyLimit}:{}),
      schema: { tags: ['Admin'], ...input, response: { ...response, '4xx': schema.error, '5xx': schema.error } },
      preHandler: request => authenticate(request, access),
      handler: (request, reply) => handler(request, reply, requestIdentity.get(request)),
    });
  }

  async function inside<T>(request: FastifyRequest, actor: Identity, admin: boolean, perform: (db: PoolClient, current: Identity) => Promise<T>) {
    return transaction(pool, async db => {
      await lockSecurity(db);
      const current = await findIdentity(db, actor.token, requestOrigins.get(request));
      if (admin) requireAdmin(current);
      checkCsrf(request, current);
      return perform(db, current);
    });
  }

  if (catalogDrafts) {
    route('POST','/catalog/publication-check','admin',{body:{type:'object',required:['kind','document'],additionalProperties:false,
      properties:{kind:{type:'string',enum:['golf','daily','honeymoon']},document:{type:'object'}}}},{},
      (request,_reply,actor)=>inside(request,actor!,true,async db=>{
        const {kind,document}=request.body as {kind:'golf'|'daily'|'honeymoon';document:object};
        const validate={golf:prepareGolf,daily:prepareDaily,honeymoon:preparePackage}[kind];
        try{
          await validate(db,{document,publication:'published',salesStatus:'open'});
          return {revision:0,links:{},issues:[],checks:['document','destination','gallery']};
        }catch(error){
          if(!(error instanceof ApiError)||error.status!==422)throw error;
          const issues=error.fields.map(field=>field.path);
          return {revision:0,links:{},issues:publicationIssuePaths(kind,document,issues),checks:[]};
        }
      }),productBytes.itinerary);
    route('POST','/catalog/products/:productId/sales','admin',{params:productParams,body:tourSalesSchema},{200:recordSchema},
      (request,_reply,actor)=>inside(request,actor!,true,(db,current)=>{
        const {revision,active}=request.body as {revision:number;active:boolean};
        return setProductSales(db,current.id,id(request),revision,active);
      }));
    route('GET','/catalog/honeymoon/capabilities','admin',{},{},async()=>({commerceVersion:2}));
    route('POST','/catalog/honeymoon/estimate','admin',{body:{type:'object'}},{},request=>simulatePackage(pool,request.body),productBytes.itinerary);
    route('GET','/catalog/honeymoon','admin',{},{},()=>packages(pool));
    route('GET','/catalog/honeymoon/:productId','admin',{params:productParams},{},request=>packageRead(pool,id(request)));
    route('GET','/catalog/honeymoon/:productId/preview','admin',{params:productParams},{},request=>packageRead(pool,id(request),true));
    route('POST','/catalog/honeymoon','admin',{body:{type:'object'}},{},(request,_reply,actor)=>inside(request,actor!,true,(db,current)=>savePackage(db,current.id,request.body)),productBytes.itinerary);
    route('GET','/catalog/daily-tours','admin',{},{},()=>dailyList(pool));
    route('POST','/catalog/daily-tours/calculate','admin',{body:{type:'object'}},{},request=>calculateDaily(pool,request.body),productBytes.itinerary);
    route('GET','/catalog/daily-tours/:productId','admin',{params:productParams},{},request=>dailyRead(pool,id(request)));
    route('GET','/catalog/daily-tours/:productId/preview','admin',{params:productParams},{},request=>dailyRead(pool,id(request),true));
    route('POST','/catalog/daily-tours/:productId/estimate','admin',{params:productParams,body:{type:'object'}},{},request=>dailyPreviewEstimate(pool,id(request),request.body));
    route('POST','/catalog/daily-tours','admin',{body:{type:'object'}},{},(request,_reply,actor)=>inside(request,actor!,true,(db,current)=>saveDaily(db,current.id,request.body)),productBytes.itinerary);
    route('GET','/catalog/market-prices','admin',{},{},()=>marketAdmin(pool));
    route('POST','/catalog/market-prices','admin',{body:{type:'object',additionalProperties:false,
      required:['id','packageKey','method','manualKrw','version','cost'],properties:{
        id:{type:'string',pattern:'^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$'},packageKey:{const:''},method:{enum:['manual','automatic']},
        amount:{type:['integer','null']},source:{enum:['VND','KRW']},manualKrw:{type:['integer','null']},version:{type:'integer'},cost:{type:['integer','null']}
      }}},{},(request,_reply,actor)=>inside(request,actor!,true,(db,current)=>updateMarket(db,current.id,request.body as Parameters<typeof updateMarket>[2])));
    route('GET','/catalog/currency','admin',{},{},async()=>({policy:await currencyPolicy(pool)}));
    route('POST','/catalog/currency','admin',{body:{type:'object',additionalProperties:false,required:['rate','revision','step'],properties:{
      rate:{type:'number',minimum:0.000001,maximum:999999.999999},revision:{type:'integer',minimum:0},step:{enum:[1,10,100,1000]}
    }}},{},(request,_reply,actor)=>inside(request,actor!,true,(db,current)=>setCurrency(db,current.id,request.body as Parameters<typeof setCurrency>[2])));
    route('GET','/catalog/golf','admin',{},{},()=>golfList(pool));
    route('GET','/catalog/golf/:productId','admin',{params:productParams},{},request=>golfRead(pool,id(request)));
    route('GET','/catalog/golf/:productId/preview','admin',{params:productParams},{},request=>golfRead(pool,id(request),true));
    route('POST','/catalog/golf','admin',{body:{type:'object'}},{},(request,_reply,actor)=>
      inside(request,actor!,true,(db,current)=>saveGolf(db,current.id,request.body)),productBytes.golf);
    route('POST','/catalog/golf/calculate','admin',{body:{type:'object'}},{},(request,_reply,actor)=>
      inside(request,actor!,true,async()=>({profits:golfDocument(request.body,false).document.course.packages.map(p=>p.profit)})),productBytes.golf);
    const mediaParams={type:'object',required:['key'],additionalProperties:false,properties:{key:mediaKey}};
    route('POST','/catalog/media','admin',{body:{type:'object',additionalProperties:false,required:['filename','data'],properties:{
      filename:{type:'string',minLength:1,maxLength:180},data:{type:'string',maxLength:Math.ceil(maxUploadBytes/3)*4+4},
    }}},{201:{type:'object',required:['id','duplicate','filename','mime','width','height','bytes'],properties:{
      id:mediaKey,duplicate:{type:'boolean'},filename:{type:'string'},mime:{type:'string'},width:{type:'integer'},height:{type:'integer'},bytes:{type:'integer'},
    }}},async(request,reply,actor)=>{
      limit('media-upload:'+request.ip,24);
      const {filename,data}=request.body as {filename:string;data:string};
      const upload=await prepareMedia(filename,data);
      const saved=await inside(request,actor!,true,(db,current)=>saveMedia(db,current.id,upload));
      return reply.code(201).send(saved);
    },Math.ceil(maxUploadBytes/3)*4+4096);
    const assetKey=(request:{params:unknown})=>(request.params as {key:string}).key;
    route('GET','/catalog/media','admin',{querystring:mediaQuery},{},request=>listMedia(pool,request.query as Record<string,string>));
    route('GET','/catalog/media/:key/details','admin',{params:mediaParams},{},request=>mediaDetails(pool,assetKey(request)));
    route('POST','/catalog/media/:key/details','admin',{params:mediaParams,body:metadataSchema},{},(request,_reply,actor)=>
      inside(request,actor!,true,(db,current)=>editMedia(db,current.id,assetKey(request),request.body as Parameters<typeof editMedia>[3])));
    route('GET','/catalog/site-media','admin',{},{},()=>placements(pool));
    route('POST','/catalog/site-media','admin',{body:placementSchema},{},(request,_reply,actor)=>
      inside(request,actor!,true,(db,current)=>setPlacement(db,current.id,request.body as Parameters<typeof setPlacement>[2])));
    route('GET','/catalog/media/:key/thumbnail','admin',{params:mediaParams},{},async(request,reply)=>{
      const key=assetKey(request);
      const {rows:[asset]}=await pool.query("SELECT mime FROM superez_catalog.media_assets WHERE id=$1 AND mime LIKE 'image/%'",[key]);
      if(!asset)throw new ApiError(404,'NOT_FOUND');
      const thumb=await readThumbnail(key,asset.mime).catch(()=>{throw new ApiError(404,'NOT_FOUND')});
      return reply.header('Cache-Control','private,max-age=86400').type('image/webp').send(thumb);
    });
    route('GET','/catalog/media/:key','admin',{params:mediaParams},{},async(request,reply)=>{
      const {key}=request.params as {key:string};
      const {rows:[asset]}=await pool.query<{mime:SupportedMediaMime}>('SELECT mime FROM superez_catalog.media_assets WHERE id=$1',[key]);
      if(!asset)throw new ApiError(404,'NOT_FOUND');
      const file=await readDisplay(key,asset.mime).catch(()=>{throw new ApiError(404,'NOT_FOUND');});
      return reply.header('Cache-Control','no-store').header('X-Content-Type-Options','nosniff').header('Accept-Ranges','bytes').type(asset.mime).send(file);
    });
    route('POST','/catalog/tours/pricing-preview','admin',{body:pricingPreviewSchema},{200:pricingPreviewResult},async request=>{
      const {pricing,currency,guests,children,departureDate,packageId,surchargeIds}=request.body as {
        pricing:TourPricing;currency?:TourPricing['currency'];guests:number;children?:{ruleId:string;count:number}[];
        departureDate?:string|null;packageId?:string|null;surchargeIds?:string[];
      };
      const policy=await currencyPolicy(pool);
      const calculate=(market:TourPricing['currency'])=>previewPricing(
        marketPricing(pricing,market,policy),guests,{children,departureDate,packageId,surchargeIds});
      const primary=currency??pricing.currency;
      const preview=calculate(primary);
      try{
        return {...preview,alternate:calculate(primary==='KRW'?'VND':'KRW')};
      }catch(error){
        if(error instanceof ApiError&&error.status===422)return preview;
        throw error;
      }
    },productBytes.pricing);
    route('POST','/catalog/tours','admin',{body:createTourSchema},{201:recordSchema},async(request,reply,actor)=>{
      const result=await inside(request,actor!,true,(db,current)=>startPrivateTour(db,current.id,request.body as TourStart));
      return reply.code(201).send(result);
    });
    route('POST','/catalog/tours/archive','admin',{body:bulkArchiveSchema},{200:bulkArchiveResult},
      (request,_reply,actor)=>inside(request,actor!,true,(db,current)=>
        archiveTours(db,current.id,(request.body as {items:{id:string;revision:number}[]}).items)));

    route('GET','/catalog/destinations','admin',{},{200:destinationsSchema},()=>listCatalogDestinations(pool));
    route('GET','/catalog/slug-availability','admin',{querystring:slugAvailabilityParams},{200:slugAvailabilityResult},request=>{
      const {slug,excludeId}=request.query as {slug:string;excludeId?:string};
      return checkSlugAvailability(pool,slug,excludeId);
    });
    route('POST','/catalog/inventory/actions','admin',{body:gridActionSchema},{200:gridResultSchema},async(request,_reply,actor)=>{
      const {items,action,placements,productTier}=request.body as {productTier?:import('@superez/contracts/marketplace').ProductTier|null;items:{id:string;revision:number}[];action:string;placements?:string[]};
      if(new Set(items.map(x=>x.id)).size!==items.length)throw new ApiError(422,'VALIDATION_FAILED');
      const results=[];
      for(const item of items){
        try{
          await inside(request,actor!,true,async(db,current)=>{await changeInventory(db,current.id,item.id,item.revision,action,placements,productTier)});
          results.push({id:item.id,status:'OK'});
        }catch(e){
          if(!(e instanceof ApiError)||![404,409,422].includes(e.status))throw e;
          results.push({id:item.id,status:e.code,field:e.fields[0]?.path});
        }
      }
      return {results};
    });
    route('GET','/catalog/inventory','admin',{querystring:inventoryParams},{200:inventorySchema},request=>
      listInventory(pool,request.query as InventoryQuery));
    const id = (request: FastifyRequest) => (request.params as {productId:string}).productId;
    const requireLocalPreview = (request: FastifyRequest) => {
      if (requestOrigins.get(request) !== 'https://localhost:3443') throw new ApiError(403, 'INVALID_ORIGIN');
    };
    route('GET','/catalog/preview/destinations/da-nang','admin',{},{},(request,reply)=>{
      requireLocalPreview(request);
      reply.header('X-Robots-Tag','noindex, nofollow');
      return listApprovedCatalogPreview(pool,'da-nang');
    });
    route('GET','/catalog/preview/products/:productId','admin',{params:productParams},{},(request,reply)=>{
      requireLocalPreview(request);
      reply.header('X-Robots-Tag','noindex, nofollow');
      return readApprovedCatalogPreview(pool,id(request));
    });
    route('PATCH','/catalog/preview/products/:productId','admin',{params:productParams,body:previewCopySchema},{},
      (request,_reply,actor)=>{
        requireLocalPreview(request);
        return inside(request,actor!,true,(db,current)=>
          updateApprovedCatalogPreview(db,id(request),current.id,request.body));
      },productBytes.copy);
    for(const scope of ['tours','products'])route('POST','/catalog/'+scope+'/:productId/duplicate','admin',{params:productParams,body:{...revisionSchema,properties:{...revisionSchema.properties,pricing:{type:'boolean'},itinerary:{type:'boolean'},content:{type:'boolean'},rooms:{type:'boolean'}}}},{201:recordSchema},
      async(request,reply,actor)=>{
        const {revision,...options}=request.body as {revision:number;pricing?:boolean;itinerary?:boolean;content?:boolean};
        const draft=await inside(request,actor!,true,(db,current)=>duplicateEditorDraft(db,current.id,id(request),revision,options,scope==='tours'));
        return reply.code(201).send(draft);
      });
    route('POST','/catalog/accommodation/:productId/sales','admin',{params:productParams,body:tourSalesSchema},{200:recordSchema},
      (request,_reply,actor)=>inside(request,actor!,true,(db,current)=>{
        const {revision,active}=request.body as {revision:number;active:boolean};
        return setAccommodationSales(db,current.id,id(request),revision,active);
      }));
    route('POST','/catalog/tours/:productId/sales','admin',{params:productParams,body:tourSalesSchema},{200:recordSchema},
      (request,_reply,actor)=>inside(request,actor!,true,(db,current)=>{
        const {revision,active}=request.body as {revision:number;active:boolean};
        return setPrivateTourSales(db,current.id,id(request),revision,active);
      }));
    route('GET','/catalog/drafts','admin',{querystring:listSchema},{200:pageSchema},request=>{
      const {page='1',category}=request.query as {page?:string;category?:string};
      return listDrafts(pool,Number(page),category);
    });
    route('GET','/catalog/drafts/:productId','admin',{params:productParams},{200:recordSchema},request=>readDraft(pool,id(request)));
    route('GET','/catalog/drafts/:productId/preview','admin',{params:productParams},{},(request,reply)=>{
      reply.header('X-Robots-Tag','noindex, nofollow');
      return readTourPreview(pool,id(request));
    });
    route('GET','/catalog/accommodation/drafts/:productId/preview','admin',{params:productParams},{},(request,reply)=>{
      reply.header('X-Robots-Tag','noindex, nofollow');
      return readAccommodationPreview(pool,id(request));
    });
    route('GET','/catalog/drafts/:productId/website-status','admin',{params:productParams},{200:websiteStatusSchema},request=>readTourWebsiteStatus(pool,id(request)));
    route('POST','/catalog/drafts','admin',{body:createSchema},{201:recordSchema},async(request,reply,actor)=>{
      const result=await inside(request,actor!,true,(db,current)=>createDraft(db,current.id,request.body as DraftInput&{category:string}));
      return reply.code(201).send(result);
    },productBytes.copy);
    route('PATCH','/catalog/drafts/:productId','admin',{params:productParams,body:updateSchema},{200:recordSchema},
      (request,_reply,actor)=>inside(request,actor!,true,async(db,current)=>{
        const input=request.body as DraftInput&{revision:number};
        const {publishNow,...fields}=input as typeof input&{publishNow?:boolean};
        const saved=await updateDraft(db,current.id,id(request),input.revision,fields);
        return publishNow?publishProduct(db,current.id,saved.id,saved.revision):saved;
      }),productBytes.itinerary);
    route('POST','/catalog/accommodation/drafts','admin',{body:accommodationCreateSchema},{201:recordSchema},
      async(request,reply,actor)=>{
        const result=await inside(request,actor!,true,async(db,current)=>{
          const {publishNow,...input}=request.body as DraftInput&{category:'accommodation';publishNow?:boolean};
          const saved=await createDraft(db,current.id,input);
          return publishNow?publishProduct(db,current.id,saved.id,saved.revision):saved;
        });
        return reply.code(201).send(result);
      },productBytes.accommodation);
    route('PATCH','/catalog/accommodation/drafts/:productId','admin',
      {params:productParams,body:accommodationUpdateSchema},{200:recordSchema},(request,_reply,actor)=>
        inside(request,actor!,true,async(db,current)=>{
          const {rows:[row]}=await db.query<{category_id:string}>(
            'SELECT category_id FROM superez_catalog.products WHERE id=$1 AND NOT illustrative',[id(request)]);
          if(row?.category_id!=='accommodation')throw new ApiError(404,'NOT_FOUND');
          const input=request.body as DraftInput&{revision:number};
          const {publishNow,...fields}=input as typeof input&{publishNow?:boolean};
        const saved=await updateDraft(db,current.id,id(request),input.revision,fields);
        return publishNow?publishProduct(db,current.id,saved.id,saved.revision):saved;
        }),productBytes.accommodation);
    route('POST','/catalog/drafts/:productId/archive','admin',{params:productParams,body:revisionSchema},{200:recordSchema},
      (request,_reply,actor)=>inside(request,actor!,true,(db,current)=>
        updateDraft(db,current.id,id(request),(request.body as {revision:number}).revision)));
    const lifecycleSql='SELECT superez_catalog.product_lifecycle($1,$2,$3,$4) AS result';
    for(const op of ['trash','info']){
      route('GET',op==='trash'?'/catalog/trash':'/catalog/products/:productId/info','admin',
        op==='trash'?{}:{params:productParams},{200:lifecycleSchema},async(request,reply,actor)=>{
          reply.header('Cache-Control','no-store');
          return (await pool.query(lifecycleSql,[actor!.id,op,op==='trash'?null:id(request),null])).rows[0].result;
        });
    }
    for(const [verb,op] of Object.entries({delete:'deleted',restore:'restored',purge:'purged'})){
      route('POST','/catalog/products/:productId/'+verb,'admin',{params:productParams,body:revisionSchema},{},
        async(request,reply,actor)=>{
          await inside(request,actor!,true,async(db,current)=>{
            const revision=(request.body as {revision:number}).revision;
            const {rows}=await db.query(lifecycleSql,[current.id,op,id(request),revision]);
            if(!rows[0].result)throw new ApiError(409,'CATALOG_REVISION_CONFLICT');
          });
          return reply.code(204).send();
        });
    }
    route('POST','/catalog/products/:productId/publish','admin',{params:productParams,body:publishSchema},{200:recordSchema},
      (request,_reply,actor)=>inside(request,actor!,true,(db,current)=>{
        const input=request.body as {revision:number;salesStatus?:string};
        return publishProduct(db,current.id,id(request),input.revision,input.salesStatus);
      }));
    route('POST','/catalog/products/:productId/unpublish','admin',{params:productParams,body:revisionSchema},{200:recordSchema},
      (request,_reply,actor)=>inside(request,actor!,true,(db,current)=>
        unpublishProduct(db,current.id,id(request),(request.body as {revision:number}).revision)));
  }

  registerAdminBlogRoutes(route, pool, inside);

  if (leads) {
    const managedRoute: import('../admin-leads/routes.ts').LeadRoute=(method,url,input,response,handler)=>{
      route(method,url,'self',input,response,(request,reply,identity)=>handler(request,reply,{
        id:identity!.id,role:identity!.role,sessionId:identity!.session_id,
        sessionDigest:scopedDigest(identity!.token, requestOrigins.get(request)),restricted:identity!.restricted,
      }),url==='/chat'?1450000:undefined);
    };
    registerStaffChat(app,managedRoute,leads.pool,bookingEnabled,pool);
    registerManagedLeadRoutes(managedRoute,leads.pool,leads.key,customerPool,pool);
    if (leads.notificationsEnabled) registerNotifications(app,managedRoute,leads.pool,leads.key);
  }

  if (customerPool) registerCustomerAdmin((method,url,handler) => route(method,url,'admin',{}, {},
    (request,reply,identity) => handler(request,reply,identity!.id)), customerPool);

  route('GET', '/auth/csrf', 'optional', {}, { 200: schema.csrf }, async (request, reply, identity) => {
    if (identity) return { csrfToken: csrfFor(auth.key, identity.token) };
    limit('challenge:' + request.ip, 30);
    limit('challenge:global', 300);
    const browser = opaque();
    const csrf = opaque();
    await transaction(pool, async db => {
      await lockSecurity(db);
      await db.query('DELETE FROM superez_admin.login_challenges WHERE expires_at<=clock_timestamp() OR browser_digest=$1',
        [scopedDigest(readCookie(request.headers.cookie, challengeName(request)) ?? browser, requestOrigins.get(request))]);
      const count = await db.query('SELECT count(*)::int AS count FROM superez_admin.login_challenges');
      if (count.rows[0].count >= 1500) throw new ApiError(429, 'RATE_LIMITED');
      await db.query("INSERT INTO superez_admin.login_challenges VALUES($1,$2,clock_timestamp()+interval '5 minutes')", [scopedDigest(browser, requestOrigins.get(request)),digest(csrf)]);
    });
    reply.header('Set-Cookie', cookie(auth, challengeName(request), browser, 300));
    return { csrfToken: csrf };
  });

  route('POST', '/auth/login', 'anonymous', { body: schema.login }, { 200: schema.identity }, async (request, reply) => {
    limit('login:' + request.ip, 20);
    limit('login:global', 100);
    const input = body(request);
    const browser = readCookie(request.headers.cookie, challengeName(request));
    if (!browser) throw new ApiError(403, 'INVALID_CSRF_CHALLENGE');
    const challenge = csrfHeader(request);
    const consumed = await pool.query(`DELETE FROM superez_admin.login_challenges
      WHERE browser_digest=$1 AND csrf_digest=$2 AND expires_at>clock_timestamp()`, [scopedDigest(browser, requestOrigins.get(request)),digest(challenge)]);
    if (!consumed.rowCount) throw new ApiError(403, 'INVALID_CSRF_CHALLENGE');
    reply.header('Set-Cookie', cookie(auth, challengeName(request), '', 0));
    let email = '';
    try { email = normalizeEmail(input.email); } catch { /* Invalid identities follow the same credential result. */ }
    limit('account:' + createHmac('sha256', auth.key).update(email || input.email).digest('hex'), 5);
    const { rows: [snapshot] } = await pool.query<Employee>('SELECT * FROM superez_admin.employees WHERE email=$1', [email]);
    const eligible = snapshot?.status === 'ACTIVE' && !snapshot.temporary_consumed_at;
    if (!validPasswordBytes(input.password)) throw new ApiError(422, 'INVALID_PASSWORD');
    const check = await verifyPassword(input.password, eligible ? snapshot.password_hash : undefined);
    const rehash = check.valid && check.rehash && !snapshot.temporary_until ? await hashPassword(input.password) : undefined;
    const result = await transaction(pool, async db => {
      await lockSecurity(db);
      const current = check.valid ? await getEmployee(db, snapshot.id) : undefined;
      const valid = current && current.status === 'ACTIVE' && current.credential_generation === snapshot.credential_generation
        && current.password_hash === snapshot.password_hash && !current.temporary_consumed_at;
      const restricted = Boolean(current?.temporary_until);
      let fresh = valid ? current : undefined;
      if (fresh && restricted) {
        const consumed = await db.query<Employee>(`UPDATE superez_admin.employees SET temporary_consumed_at=clock_timestamp(),
          record_version=record_version+1,updated_at=clock_timestamp()
          WHERE id=$1 AND temporary_until>clock_timestamp() AND temporary_consumed_at IS NULL RETURNING *`, [fresh.id]);
        fresh = consumed.rows[0];
      }
      if (!fresh) {
        await audit(db, request.id, 'LOGIN', null, null, 'REJECTED');
        return;
      }
      if (rehash) fresh = await persistEmployee(db, fresh.id, { ...fresh, password_hash: rehash });
      const oldToken = readCookie(request.headers.cookie, sessionName(request));
      if (oldToken) await db.query(`UPDATE superez_admin.employee_sessions SET revoked_at=clock_timestamp(),revoke_reason='LOGIN_ROTATION'
        WHERE token_digest=$1 AND revoked_at IS NULL`, [scopedDigest(oldToken, requestOrigins.get(request))]);
      const token = await session(db, auth.key, fresh, restricted, sessionTtl, requestOrigins.get(request));
      await audit(db, request.id, 'LOGIN', fresh.id);
      return { token, dto: identityDto(fresh, restricted) };
    });
    if (!result) throw new ApiError(401, 'INVALID_CREDENTIALS');
    reply.header('Set-Cookie', [cookie(auth, challengeName(request), '', 0),cookie(auth, sessionName(request), result.token, auth.sessionAbsoluteSeconds)]);
    return result.dto;
  });

  route('GET', '/auth/me', 'self', {}, { 200: schema.identity }, async (request, reply, identity) => {
    if (auth.sessionAbsoluteSeconds > 28800) sessionCookie(request, reply, identity!.token);
    return identityDto(identity!, identity!.restricted);
  });

  route('POST', '/auth/logout', 'self', { body: schema.empty }, {}, async (request, reply, actor) => {
    await inside(request, actor!, false, async (db, current) => {
      await revoke(db, current.id, 'LOGOUT', current.session_id);
      await audit(db, request.id, 'LOGOUT', current.id);
    });
    sessionCookie(request, reply);
    return reply.code(204).send();
  });

  route('POST', '/auth/change-password', 'self', { body: schema.password }, { 200: schema.identity }, async (request, reply, actor) => {
    const input = body(request);
    limit('password-change:' + actor!.id, 5);
    validatePassword(input.newPassword);
    if (!actor!.restricted) {
      if (!input.currentPassword || !validPasswordBytes(input.currentPassword)
        || !(await verifyPassword(input.currentPassword, actor!.password_hash)).valid) {
        await inside(request, actor!, false, (db, current) => audit(db, request.id, 'PASSWORD_CHANGE', current.id, current.id, 'REJECTED'));
        throw new ApiError(401, 'INVALID_CREDENTIALS');
      }
    }
    const passwordHash = await hashPassword(input.newPassword);
    const result = await inside(request, actor!, false, async (db, current) => {
      if (current.credential_generation !== actor!.credential_generation || current.password_hash !== actor!.password_hash) {
        throw new ApiError(401, 'SESSION_INVALID');
      }
      const employee = await persistEmployee(db, current.id, { ...current, password_hash: passwordHash,
        temporary_until: null, temporary_consumed_at: null, credential_generation: current.credential_generation + 1 });
      await revoke(db, current.id, 'PASSWORD_CHANGED');
      const token = await session(db, auth.key, employee, false, sessionTtl, requestOrigins.get(request));
      await audit(db, request.id, 'PASSWORD_CHANGED', current.id);
      return { employee, token };
    });
    sessionCookie(request, reply, result.token);
    return identityDto(result.employee, false);
  });

  route('GET', '/employees', 'admin', { querystring: schema.listQuery }, { 200: schema.list }, async request => {
    const query = request.query as Input;
    const limit = Number(query.limit ?? 25);
    const { rows } = await pool.query<Employee>(`SELECT id,email,display_name,role,status,record_version FROM superez_admin.employees
      WHERE ($1::uuid IS NULL OR id>$1) ORDER BY id LIMIT $2`, [query.after ?? null,limit + 1]);
    return { employees: rows.slice(0,limit).map(employeeDto), nextCursor: rows.length > limit ? rows[limit - 1].id : null };
  });

  route('GET', '/employees/:employeeId', 'admin', { params: schema.employeeParams }, { 200: schema.employee }, async request => {
    const { rows: [row] } = await pool.query<Employee>(`SELECT id,email,display_name,role,status,record_version FROM superez_admin.employees
      WHERE id=$1`, [(request.params as Input).employeeId]);
    if (!row) throw new ApiError(404, 'EMPLOYEE_NOT_FOUND');
    return employeeDto(row);
  });

  route('POST', '/employees', 'admin', { body: schema.provision }, { 201: schema.issue }, async (request, reply, actor) => {
    const input = body(request);
    const email = normalizeEmail(input.email);
    const name = displayName(input.displayName);
    const temporaryPassword = opaque();
    const hash = await hashPassword(temporaryPassword);
    const employee = await inside(request, actor!, true, async (db, current) => {
      const { rows } = await db.query<Employee>(`INSERT INTO superez_admin.employees(id,email,display_name,role,password_hash,temporary_until)
        VALUES($1,$2,$3,$4,$5,clock_timestamp()+interval '24 hours') RETURNING *`, [randomUUID(),email,name,input.role,hash]);
      await audit(db, request.id, 'EMPLOYEE_CREATED', current.id, rows[0].id);
      return employeeDto(rows[0]);
    });
    return reply.code(201).send({ employee, temporaryPassword });
  });

  const operations = [
    ['PATCH','profile','profile','EMPLOYEE_PROFILE_UPDATED'],
    ['POST','change-role','role','EMPLOYEE_ROLE_CHANGED'],
    ['POST','disable','empty','EMPLOYEE_DISABLED'],
    ['POST','reactivate','empty','EMPLOYEE_REACTIVATED'],
    ['POST','reset-password','empty','PASSWORD_RESET'],
    ['POST','revoke-sessions','empty','SESSIONS_REVOKED'],
  ] as const;
  for (const [method, action, payload, event] of operations) {
    route(method, '/employees/:employeeId/' + action, 'admin',
      { params: schema.employeeParams, body: schema[payload] }, { 200: action === 'reset-password' ? schema.issue : schema.employee },
      async (request, reply, actor) => {
        const id = (request.params as Input).employeeId;
        const temporaryPassword = action === 'reset-password' ? opaque() : undefined;
        const hash = temporaryPassword ? await hashPassword(temporaryPassword) : undefined;
        const result = await inside(request, actor!, true, async (db, current) => {
          const employee = await getEmployee(db, id);
          enforceVersion(request, employee);
          const proposed = { ...employee };
          let invalidate = false;
          if (action === 'profile') proposed.display_name = displayName(body(request).displayName);
          if (action === 'change-role') {
            proposed.role = body(request).role as Employee['role'];
            invalidate = proposed.role !== employee.role;
          }
          if (action === 'disable' || action === 'reactivate') {
            proposed.status = action === 'disable' ? 'DISABLED' : 'ACTIVE';
            if (proposed.status === employee.status) throw new ApiError(409, 'INVALID_ACCOUNT_TRANSITION');
            invalidate = true;
          }
          if (action === 'reset-password') {
            if (employee.status !== 'ACTIVE') throw new ApiError(409, 'INVALID_ACCOUNT_TRANSITION');
            proposed.password_hash = hash!;
            proposed.temporary_consumed_at = null;
            proposed.temporary_until = (await db.query("SELECT clock_timestamp()+interval '24 hours' AS expiry")).rows[0].expiry;
            invalidate = true;
          }
          if (action === 'revoke-sessions') invalidate = true;
          if (employee.role === 'ADMIN' && employee.status === 'ACTIVE'
            && (proposed.role !== 'ADMIN' || proposed.status !== 'ACTIVE' || action === 'reset-password')) {
            const { rows } = await db.query(`SELECT count(*)::int AS active,
                count(*) FILTER (WHERE temporary_until IS NULL)::int AS usable FROM superez_admin.employees
              WHERE id<>$1 AND role='ADMIN' AND status='ACTIVE'`, [id]);
            if (!rows[0].active || (employee.temporary_until === null && !rows[0].usable)) {
              throw new ApiError(409, 'LAST_ACTIVE_ADMIN');
            }
          }
          if (invalidate) proposed.credential_generation++;
          const saved = await persistEmployee(db, id, proposed);
          if (invalidate) await revoke(db, id, event);
          await audit(db, request.id, event, current.id, id);
          return { employee: employeeDto(saved), clear: invalidate && current.id === id };
        });
        if (result.clear) sessionCookie(request, reply);
        return temporaryPassword ? { employee: result.employee, temporaryPassword } : result.employee;
      });
  }
}
