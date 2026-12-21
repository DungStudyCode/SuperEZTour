import {marketCategory,marketCategories,pricedCategory} from '@superez/contracts/marketplace';
import {effectiveTiers,salePrices,type ProductTier} from '@superez/contracts/marketplace';
import {marketPricing} from '../admin/tour-pricing.ts';
import {estimateTourPricing} from './tour-pricing-routes.ts';
import { registerIslandGolfInquiries } from '../leads/island-golf.ts';
import { registerDailyInquiries } from '../leads/daily-tour-inquiries.ts';
import { registerStayQuotes } from '../leads/stay-quotes.ts';
import {marketRows,saleTotal} from './market-prices.ts';
import {currencyPolicy} from './currency.ts';
import {readCourse,isCourse,estimateGolf} from './golf.ts';
import {readHoneymoon,packageEstimate} from './honeymoon.ts';
import {readDailyTour,dailySection,estimateDaily,publicDailyTour,object} from './daily-tour.ts';
import {mediaKey,readDisplay} from './media-storage.ts';
import type {SupportedMediaMime} from './media-storage.ts';
﻿import type { FastifyInstance } from 'fastify';
import type { Pool } from 'pg';
import { KNOWN_DESTINATIONS, TRAVEL_STYLE_IDS } from '@superez/contracts';
import { readPublishedAccommodation } from '../admin/catalog-drafts.ts';
import { ApiError } from '../../shared/errors.ts';
import { registerPublicTourPricingRoutes } from './tour-pricing-routes.ts';

const categories = [
  'private-tours', 'accommodation', 'private-transport', 'golf', 'attraction-tickets',
  'experiences', 'dining', 'cruises', 'spa-wellness', 'local-guides',
];
const formats = ['multi-day', 'day', 'half-day', 'single-use', 'flexible'];
const units = ['person', 'group', 'room-night', 'vehicle-trip', 'vehicle-day', 'person-round', 'ticket', 'session', 'person-cruise', 'guide-day'];
const placements = ['homepage', 'marketplace', 'destination'];
const choice = (values: readonly string[]) => ({ type: 'string', enum: values });
const boundedDigits = (max: number) => ({ type: 'string', pattern: '^[1-9][0-9]*$', maxLength: max });
const emptyQuery = { type: 'object', additionalProperties: false, properties: {} };
const productQuery = {
  ...emptyQuery, properties: {
    tiers:{type:'string',pattern:'^(COMFORT|PREMIUM|SIGNATURE)(,(COMFORT|PREMIUM|SIGNATURE)){0,2}$'},
    category: choice(categories), destination: choice(KNOWN_DESTINATIONS), style: choice(TRAVEL_STYLE_IDS), format: choice(formats),
    q: { type: 'string', minLength: 1, maxLength: 120 }, unit: choice(units), groupSize: boundedDigits(4),
    minPrice: boundedDigits(10), maxPrice: boundedDigits(10),
    sort: choice(['recommended', 'name-ko', 'name-vi', 'price-asc', 'price-desc']),
    page: boundedDigits(4), limit: boundedDigits(2),
    privateTourPlacement: choice(placements),
  },
};
const featuredQuery = {
  ...productQuery, required: ['placement'], properties: { ...productQuery.properties, placement: choice(placements) },
};
const slugParams = {
  type: 'object', required: ['slug'], additionalProperties: false,
  properties: { slug: { type: 'string', pattern: '^[a-z][a-z0-9-]{0,79}$' } },
};

interface Query {
  tiers?: string; category?: string; destination?: string; style?: string; format?: string; q?: string;
  unit?: string; groupSize?: string; minPrice?: string; maxPrice?: string; sort?: string;
  page?: string; limit?: string; placement?: string; privateTourPlacement?: string;
}

type Pair = { ko: string; vi: string };
interface ProductRow {
  id: string; product_code:string; slug: string; category_id: string; name_ko: string; name_vi: string;
  summary_ko: string; summary_vi: string; overview_ko: string; overview_vi: string;
  cover_url: string|null; cover_alt_ko: string|null; cover_alt_vi: string|null; destination_ids: string[]; styles: string[];
  price_currency: string; price_mode: string|null; price_amount: number | null; price_unit: string | null; price_group_size: number | null;
  price_group_size_to: number | null;
  service_format: string | null; duration_minutes: number | null; duration_nights: number | null; service_mode: string | null;
  min_guests: number | null; max_guests: number | null; sales_status: string; illustrative: boolean;
  revision: number; updated_at: Date; related_ids: string[];
  demo_cover_credit?: { credit: string; sourceUrl?: string; licenseUrl?: string; changes?: string };
  media: { id: string; kind: string; url: string; alt: Pair }[];
  content: { id: string; kind: string; heading: Pair | null; body: Pair }[];
  itinerary?: unknown[];
  secondary_destination_ids?: string[];
  placements: Record<string, number>;
}

const cardColumns = `id,product_code,slug,category_id,name_ko,name_vi,summary_ko,summary_vi,cover_url,cover_alt_ko,cover_alt_vi,
  destination_ids,styles,price_mode,price_amount,price_unit,price_group_size,service_format,duration_minutes,duration_nights,service_mode,min_guests,max_guests,sales_status,illustrative,to_jsonb(catalog)->>'price_currency' AS price_currency,
  to_jsonb(catalog)->'demo_cover_credit' AS demo_cover_credit,
  CASE WHEN category_id='private-tours' AND price_mode='starting' AND price_group_size IS NOT NULL THEN (
    SELECT (tier->>'to')::int
    FROM superez_catalog.public_private_tour_pricing AS pricing
    CROSS JOIN LATERAL jsonb_array_elements(pricing.configuration->'tiers') AS tier
    WHERE pricing.slug=catalog.slug AND pricing.configuration->>'mode'='tiered'
      AND (tier->>'from')::int=catalog.price_group_size AND (tier->>'amount')::int=catalog.price_amount
  ) END AS price_group_size_to`;
const detailColumns = `${cardColumns},overview_ko,overview_vi,revision,updated_at,media,content,placements,related_ids,COALESCE(to_jsonb(catalog)->'itinerary','[]'::jsonb) AS itinerary,
  (SELECT destination_ids FROM superez_catalog.published_tour_secondary_destinations s WHERE s.id=catalog.id) AS secondary_destination_ids`;
const pair = (ko: string, vi: string): Pair => ({ ko, vi });

function card(row: ProductRow) {
  return {
    productTier:null as ProductTier|null,tiers:[] as ProductTier[],id: row.id, productCode:row.product_code, slug: row.slug, categoryId: row.category_id, destinationIds: row.destination_ids,
    name: pair(row.name_ko, row.name_vi), summary: pair(row.summary_ko, row.summary_vi),
    cover: { url: row.cover_url ?? '', alt: pair(row.cover_alt_ko ?? row.name_ko, row.cover_alt_vi ?? row.name_vi) },
    styles: row.styles, serviceFormat: row.service_format, durationMinutes: row.duration_minutes,
    durationNights: row.duration_nights, serviceMode: row.service_mode,
    minGuests: row.min_guests, maxGuests: row.max_guests,
    price: !pricedCategory(marketCategory({categoryId:row.category_id,serviceFormat:row.service_format,styles:row.styles,slug:row.slug})) ? {mode:'quote-only',amount:null,currency:row.price_currency,unit:null,groupSize:null} : { mode: row.price_mode, currency: row.price_currency, amount: row.price_amount, unit: row.price_unit, groupSize: row.price_group_size,
      ...(row.price_group_size_to != null ? { groupSizeTo: row.price_group_size_to } : {}) },
    salesStatus: row.sales_status, illustrative: row.illustrative,
    ...(row.demo_cover_credit ? { demoCoverCredit: row.demo_cover_credit } : {}),
  };
}

export function composeListing(query: Query) {
  const low = query.minPrice === undefined ? null : Number(query.minPrice);
  const high = query.maxPrice === undefined ? null : Number(query.maxPrice);
  const group = query.groupSize === undefined ? null : Number(query.groupSize);
  const page = Number(query.page ?? 1);
  const limit = Number(query.limit ?? 20);
  const priceOrder = query.sort === 'price-asc' || query.sort === 'price-desc';
  if ((!query.unit && (group !== null || low !== null || high !== null || priceOrder))
    || (group !== null && (query.unit !== 'person' || group > 1000)) || limit > 50
    || (low !== null && low > 2147483647) || (high !== null && high > 2147483647)
    || (low !== null && high !== null && low > high)) {
    throw new ApiError(422, 'VALIDATION_FAILED');
  }
  const conditions = [];
  const args: (string | string[] | number | null)[] = [];
  const bind = (value: string | string[] | number | null) => { args.push(value); return '$' + args.length; };
  if (query.category) conditions.push(`category_id=${bind(query.category)}`);
  if (query.destination) conditions.push(`${bind(query.destination)}=ANY(destination_ids)`);
  if (query.style) conditions.push(`${bind(query.style)}=ANY(styles)`);
  if (query.format) conditions.push(`service_format=${bind(query.format)}`);
  if (query.q?.trim()) {
    const search = bind(query.q.trim().normalize('NFC'));
    conditions.push(`(lower(product_code)=lower(${search}) OR strpos(lower(name_ko),lower(${search}))>0 OR strpos(lower(name_vi),lower(${search}))>0)`);
  }
  if (query.unit) {
    // Legacy dining/spa prices must not enter a priced result or displace items before pagination.
    const priced=marketCategories.filter(category=>pricedCategory(category.id)).map(category=>category.id);
    conditions.push(`(category_id=ANY(${bind(priced)}::text[]) OR
      (category_id='experiences' AND (service_format IN ('day','half-day') OR 'honeymoon'=ANY(styles)
        OR slug ~* '(^|-)(honeymoon|(day|daily)-tour)(-|$)')))`);
    conditions.push(`price_unit=${bind(query.unit)}`);
    conditions.push(`price_group_size IS NOT DISTINCT FROM ${bind(group)}::int`);
  }
  if (!query.tiers && low !== null) conditions.push(`price_amount>=${bind(low)}`);
  if (!query.tiers && high !== null) conditions.push(`price_amount<=${bind(high)}`);
  let rank = '';
  if (query.placement) {
    const placement = bind(query.placement);
    conditions.push(`placements ? ${placement}`);
    rank = `(placements->>${placement})::int,`;
  }
  if (query.privateTourPlacement) {
    const placement = bind(query.privateTourPlacement);
    conditions.push(`(placements ? ${placement} OR (
      category_id<>'private-tours' AND (category_id<>'golf' OR illustrative)
      AND NOT EXISTS (SELECT 1 FROM superez_catalog.products configured
        WHERE configured.id=catalog.id AND configured.channels_configured)))`);
    if (!query.placement) rank = `CASE WHEN category_id='private-tours' THEN (placements->>${placement})::int END,`;
  }
  const order = query.sort === 'name-ko' ? 'name_ko,' : query.sort === 'name-vi' ? 'name_vi,'
    : priceOrder ? (query.sort === 'price-asc' ? 'price_amount ASC,' : 'price_amount DESC,') : rank;
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  if(query.tiers)return {sql:`${where} ORDER BY ${order}display_order,id`,args,page,limit};
  return { sql: `${where} ORDER BY ${order}display_order,id LIMIT ${bind(limit + 1)} OFFSET ${bind((page - 1) * limit)}`, args, page, limit };
}

export function registerCatalogRoutes(app: FastifyInstance, pool: Pool, preview: boolean, testOrigin?: string) {
  registerPublicTourPricingRoutes(app,pool);
  if (!preview) {
    const quoteOrigins = new Set(['https://superez.site','https://localhost:3443']);
    if(testOrigin && /^http:\/\/127\.0\.0\.1:[0-9]+$/.test(testOrigin)) quoteOrigins.add(testOrigin);
    registerStayQuotes(app,pool,quoteOrigins);
    registerIslandGolfInquiries(app,pool,quoteOrigins);
    registerDailyInquiries(app,pool,quoteOrigins);
  }
  const prefix = '/api/v1/catalog';
  const source = preview
    ? `(SELECT * FROM superez_catalog.published_products UNION ALL
        SELECT preview.* FROM superez_catalog.preview_products preview
        WHERE NOT EXISTS (SELECT 1 FROM superez_catalog.published_products public_product WHERE public_product.id=preview.id)) catalog`
    : 'superez_catalog.published_products catalog';
  const rate = { rateLimit: { max: 120, timeWindow: 60000 } };
  app.get(prefix+'/site-media',{config:rate},async(_request,reply)=>{
    reply.header('Cache-Control','no-store');
    const {rows}=await pool.query('SELECT slot,asset_id FROM superez_catalog.media_placements WHERE asset_id IS NOT NULL');
    return Object.fromEntries(rows.map(r=>[r.slot,prefix+'/media/'+r.asset_id]));
  });
  app.get<{Params:{key:string}}>(prefix+'/media/:key',{schema:{params:{type:'object',required:['key'],properties:{key:mediaKey}}},config:rate},async(request,reply)=>{
    const url=prefix+'/media/'+request.params.key;
    const {rowCount}=await pool.query(`SELECT 1 FROM superez_catalog.published_products p
      WHERE p.cover_url=$1
        OR (p.category_id='accommodation' AND NOT p.illustrative AND EXISTS (
          SELECT 1 FROM superez_catalog.accommodation_rooms r
          WHERE r.product_id=p.id AND r.details->>'status'='visible'
            AND r.details->'gallery' @> jsonb_build_array(jsonb_build_object('url',$1::text))
        ))
        OR p.media @> jsonb_build_array(jsonb_build_object('url',$1::text))
        OR strpos(coalesce(p.overview_ko,''),$1)>0
        OR strpos(coalesce(p.overview_vi,''),$1)>0
        OR strpos(coalesce((to_jsonb(p)->>'itinerary'),''),$1)>0
      UNION ALL SELECT 1 FROM superez_catalog.media_usage WHERE asset_id=$2 AND site_public
      LIMIT 1`,[url,request.params.key]);
    if(!rowCount)throw new ApiError(404,'NOT_FOUND');
    const {rows:[asset]}=await pool.query<{mime:SupportedMediaMime}>('SELECT mime FROM superez_catalog.media_assets WHERE id=$1',[request.params.key]);
    const mime:SupportedMediaMime=asset?.mime??'image/png';
    const file=await readDisplay(request.params.key,mime).catch(()=>{throw new ApiError(404,'NOT_FOUND');});
    return reply.header('Cache-Control','no-store').header('X-Content-Type-Options','nosniff').header('Accept-Ranges','bytes').type(mime).send(file);
  });
  app.get(prefix+'/currency',{config:rate},async(_,reply)=>{reply.header('Cache-Control','no-store');const policy=await currencyPolicy(pool);return {policy,prices:await marketRows(pool,policy)}});
  app.get(prefix + '/categories', { schema: { querystring: emptyQuery }, config: rate }, async () => {
    const { rows } = await pool.query(`SELECT id,name_ko,name_vi,description_ko,description_vi,cover_url,display_order,sales_open
      FROM superez_catalog.visible_categories ORDER BY display_order,id`);
    return { items: rows.map(row => ({
      id: row.id, name: pair(row.name_ko, row.name_vi), description: pair(row.description_ko, row.description_vi),
      coverUrl: row.cover_url, displayOrder: row.display_order, salesOpen: row.sales_open,
    })) };
  });
  async function pricedCards(rows:ProductRow[],filter?:string){
    const items=rows.map(card);
    const ids=items.filter(item=>!item.illustrative&&item.price.amount!=null).map(item=>item.id);
    if(!items.length)return items;
    const {rows:meta}=await pool.query(`SELECT p.id,p.product_tier,h.document->'stays' stays,h.document->'price' base,
      g.document->'course'->'packages' golf,q.configuration pricing
      FROM superez_catalog.products p
      LEFT JOIN superez_catalog.honeymoon_management h ON h.product_id=p.id
      LEFT JOIN superez_catalog.golf_management g ON g.product_id=p.id
      LEFT JOIN superez_catalog.public_private_tour_pricing q ON q.slug=p.slug
      WHERE p.id=ANY($1::uuid[])`,[items.map(x=>x.id)]);
    const requested=filter?.split(',');
    const policy=await currencyPolicy(pool);
    const offers=ids.length?await marketRows(pool,policy,false,ids):[];
    for(const item of items){
      const data=meta.find(m=>m.id===item.id);
      if(!data)continue;
      const packages:{key?:string;id?:string;packageTier?:ProductTier|null;active?:boolean;price?:Parameters<typeof salePrices>[0]}[]=
        (data.stays??data.golf??data.pricing?.packages??[]).filter((p:{active?:boolean})=>p.active!==false);
      item.productTier=data.product_tier;
      if(packages.length)Object.assign(item,{packageTiers:packages.map(x=>({key:x.key??x.id,tier:x.packageTier??item.productTier}))});
      item.tiers=effectiveTiers(item.productTier,packages);
      if(!packages.some(x=>x.packageTier)&&!item.productTier&&requested)continue;
      const matching=packages.filter(x=>!requested||requested.includes(x.packageTier??item.productTier??''));
      if(requested&&packages.length)item.tiers=matching.length?effectiveTiers(item.productTier,matching):[];
      let choices=offers.filter(o=>o.id===item.id);
      if(packages.length&&item.tiers.length&&item.price.amount!=null){
        if(!choices.length){if(requested)item.price.amount=null;continue;}
        if(data.golf)choices=choices.filter(o=>matching.some(x=>x.key===o.packageKey));
        else {
          const min=(code:'KRW'|'VND')=>{
            const values=matching.map(pkg=>{
              if(data.stays)return salePrices(pkg.price??data.base,policy)[code];
              try{
                const config=marketPricing(data.pricing,code,policy);
                const adults=item.price.groupSize??config.minGuests??1;
                const estimate=estimateTourPricing(config,{adults,packageId:pkg.id});
                return item.price.unit==='person'?estimate.each:estimate.total;
              }catch(error){if(error instanceof ApiError)return null;throw error}
            }).filter((x):x is number=>x!=null&&x>0);
            return values.length?Math.min(...values):null;
          };
          choices=[{...choices[0],krw:min('KRW'),vnd:min('VND')}];
        }
        if(!choices.some(o=>o.vnd||o.krw)){
          item.price.amount=null;continue;
        }
      }
      if(!choices.length)continue;
      const minimum=(key:'krw'|'vnd')=>{
        const values=choices.map(row=>row[key]).filter((n):n is number=>n!=null&&n>0);
        return values.length?Math.min(...values):null;
      };
      const prices={KRW:minimum('krw'),VND:minimum('vnd')};
      const currency=item.price.currency;
      if(currency==='VND'||currency==='KRW'){
        item.price.amount=prices[currency]??(requested&&packages.length?null:item.price.amount);
        Object.assign(item.price,{marketPrices:prices,rateRevision:policy?.revision??0});
      }
    }
    return requested?items.filter(x=>x.tiers.some(t=>requested.includes(t))):items;
  }
  const listing = async (query: Query) => {
    const { sql, args, page, limit } = composeListing(query);
    const { rows } = await pool.query<ProductRow>(`SELECT ${cardColumns} FROM ${source} ${sql}`, args);
    let items=await pricedCards(query.tiers?rows:rows.slice(0,limit),query.tiers);
    let hasMore=rows.length>limit;
    if(query.tiers){
      items=items.filter(({price})=>(!query.minPrice||price.amount!=null&&price.amount>=Number(query.minPrice))&&
        (!query.maxPrice||price.amount!=null&&price.amount<=Number(query.maxPrice)));
      if(query.sort?.startsWith('price-'))items.sort((a,b)=>((a.price.amount??0)-(b.price.amount??0))*(query.sort==='price-asc'?1:-1));
      hasMore=items.length>page*limit;
      items=items.slice((page-1)*limit,page*limit);
    }
    const couples=items.filter(x=>/(^|-)honeymoon(-|$)/.test(x.slug)&&!x.illustrative);
    if(couples.length){
      const result=await pool.query(`SELECT h.product_id,h.document->'highlights' AS highlights
        FROM superez_catalog.honeymoon_management h JOIN superez_catalog.published_products p ON p.id=h.product_id
        WHERE h.product_id=ANY($1::uuid[])`,[couples.map(x=>x.id)]);
      for(const {product_id,highlights} of result.rows){
        const product=couples.find(x=>x.id===product_id);
        if(product&&Array.isArray(highlights))Object.assign(product,{highlights:{ko:highlights.map(x=>x.ko),vi:highlights.map(x=>x.vi)}});
      }
    }
    return {items,page,limit,hasMore};
  };
  app.get<{ Querystring: Query }>(prefix + '/products', { schema: { querystring: productQuery }, config: rate },
    async request => listing(request.query));
  app.get<{ Querystring: Query }>(prefix + '/products/featured', { schema: { querystring: featuredQuery }, config: rate },
    async request => listing(request.query));

  async function lookup(slug: string) {
    const { rows: [row] } = await pool.query<ProductRow>(`SELECT ${detailColumns} FROM ${source} WHERE slug=$1`, [slug]);
    if (!row) throw new ApiError(404, 'NOT_FOUND');
    return row;
  }
  app.get<{Params:{slug:string};Querystring:{packageId:string;players:string;currency?:string}}>(prefix+'/products/:slug/golf-estimate',{
    schema:{params:slugParams,querystring:{type:'object',additionalProperties:false,required:['packageId','players'],
      properties:{currency:{enum:['VND','KRW']},packageId:slugParams.properties.slug,players:boundedDigits(3)}}},config:rate
  },async request=>{
    const row=await lookup(request.params.slug);
    if(row.category_id!=='golf'||row.illustrative||!['open','inquiry'].includes(row.sales_status))throw new ApiError(404,'NOT_FOUND');
    const {currency,packageId,players}=request.query;
    const base=estimateGolf(readCourse(row.content),packageId,Number(players),row.revision);
    if(!currency)return base;
    const offers=await marketRows(pool,await currencyPolicy(pool),false,row.id);
    return {...base,...saleTotal(offers.find(o=>o.packageKey===packageId),currency,Number(players))};
  });
  app.get<{Params:{slug:string};Querystring:{currency:string;units:string}}>(prefix+'/products/:slug/estimate',{
    schema:{params:slugParams,querystring:{type:'object',additionalProperties:false,required:['units','currency'],
      properties:{currency:{enum:['KRW','VND']},units:boundedDigits(4)}}},config:rate
  },async request=>{
    const row=await lookup(request.params.slug);
    const {currency,units}=request.query;
    if(row.illustrative||row.price_mode!=='fixed'||!['open','inquiry'].includes(row.sales_status)||
       !((row.category_id==='attraction-tickets'&&row.price_unit==='ticket')||
         (row.category_id==='cruises'&&row.price_unit==='person-cruise')))throw new ApiError(404,'NOT_FOUND');
    const [offer]=await marketRows(pool,await currencyPolicy(pool),false,row.id);
    return {...saleTotal(offer,currency,Number(units)),pricingRevision:row.revision};
  });
  app.post<{Params:{slug:string}}>(prefix+'/products/:slug/honeymoon-estimate',{
    schema:{params:slugParams,body:{type:'object',additionalProperties:false,required:['configuration','revision'],properties:{configuration:{type:'object',maxProperties:15},revision:{type:'integer',minimum:1}}}},config:rate,
  },async request=>{
    const row=await lookup(request.params.slug),input=object(request.body);
    if(row.illustrative||!['open','inquiry'].includes(row.sales_status))throw new ApiError(404,'NOT_FOUND');
    if(input.revision!==row.revision)throw new ApiError(409,'STALE_REVISION');
    const h=await readHoneymoon(pool,row.id,row.revision);
    if(!h)throw new ApiError(404,'NOT_FOUND');
    return packageEstimate(h,object(input.configuration));
  });
  app.post<{Params:{slug:string}}>(prefix+'/products/:slug/daily-estimate',{
    schema:{params:slugParams,body:{type:'object',additionalProperties:false,required:['configuration','revision'],properties:{configuration:{type:'object',maxProperties:15},revision:{type:'integer',minimum:1}}}},config:rate,
  },async request=>{
    const row=await lookup(request.params.slug),tour=readDailyTour(row.content),input=object(request.body);
    if(!tour||row.illustrative||!['open','inquiry'].includes(row.sales_status))throw new ApiError(404,'NOT_FOUND');
    if(input.revision!==row.revision)throw new ApiError(409,'STALE_REVISION');
    return estimateDaily(tour,input.configuration,row.revision,await currencyPolicy(pool));
  });
  app.get<{ Params: { slug: string } }>(prefix + '/products/:slug', { schema: { params: slugParams, querystring: emptyQuery }, config: rate },
    async request => {
      const row = await lookup(request.params.slug);
      const honeymoon=/(^|-)honeymoon(-|$)/.test(row.slug)&&!row.illustrative?await readHoneymoon(pool,row.id,row.revision):undefined;
      const accommodation = row.category_id==='accommodation'&&!row.illustrative
        ? await readPublishedAccommodation(pool, row.id)
        : undefined;
      return {
        ...(await pricedCards([row]))[0], overview: pair(row.overview_ko, row.overview_vi), revision: row.revision,
        updatedAt: row.updated_at.toISOString(), media: row.media, content: honeymoon?[]:row.content.filter(s=>!dailySection(s)&&!(row.category_id==='golf'&&isCourse(s))), itinerary: row.itinerary ?? [], placements: row.placements,
        ...(honeymoon?{honeymoon}:{}),
        ...(readDailyTour(row.content)?{dailyTour:publicDailyTour(readDailyTour(row.content)!,await currencyPolicy(pool))}:{}),
        ...(row.secondary_destination_ids?.length ? {secondaryDestinationIds:row.secondary_destination_ids} : {}),
        ...(row.category_id==='golf' ? {golf:readCourse(row.content)} : {}),
        ...(accommodation ? {accommodation} : {}),
      };
    });
  app.get<{ Params: { slug: string } }>(prefix + '/products/:slug/related', { schema: { params: slugParams, querystring: emptyQuery }, config: rate },
    async request => {
      const product = await lookup(request.params.slug);
      const { rows } = await pool.query<ProductRow>(`SELECT ${cardColumns} FROM ${source}
        WHERE id=ANY($1::uuid[]) ORDER BY array_position($1::uuid[],id) LIMIT 20`, [product.related_ids]);
      return { items:await pricedCards(rows) };
    });
}
