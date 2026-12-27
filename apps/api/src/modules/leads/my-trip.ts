import {activePublished} from '../catalog/category.ts';
import {marketRows,saleTotal} from '../catalog/market-prices.ts';
import {currencyPolicy} from '../catalog/currency.ts';
import {priceForMarket,tripMoney,tripUnits} from '@superez/contracts/marketplace';
import {readCourse,estimateGolf} from '../catalog/golf.ts';
import {readHoneymoon,coupleSelection,packageEstimate} from '../catalog/honeymoon.ts';
import {readDailyTour,estimateDaily} from '../catalog/daily-tour.ts';
﻿import { KNOWN_DESTINATIONS } from '@superez/contracts';
import { normalizeConfiguration, tripFields } from '@superez/contracts/my-trip';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import {marketPricing} from '../admin/tour-pricing.ts';
import { estimateTourPricing } from '../catalog/tour-pricing-routes.ts';
import type { TourPricing } from '../admin/tour-pricing.ts';
import { validDeparture } from './validation.ts';

export interface MyTripRequest {
  tripId: string;
  destinationIds: string[];
  requestKind: 'GENERAL' | 'SERVICES';
  items: {
    itemId: string; productId: string; categoryId: string; destinationId: string;
    configuration: Record<string, unknown>; quantity: number; observedProductRevision: number;
    estimate: { rateRevision?:number;marketVersion?:number;displayCurrency?:'VND'|'KRW'; pricingRevision: number; amount: number; currency: string } | null;
  }[];
}

const uuid = { type: 'string', pattern: '^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$' };
const destination = { type: 'string', enum: KNOWN_DESTINATIONS };
const revision = { type: 'integer', minimum: 1 };
function object(properties: Record<string, unknown>) {
  return { type: 'object', additionalProperties: false, required: Object.keys(properties), properties };
}

export const myTripSchema = object({
  tripId: uuid,
  destinationIds: { type: 'array', minItems: 1, maxItems: 10, uniqueItems: true, items: destination },
  requestKind: { enum: ['GENERAL', 'SERVICES'] },
  items: { type: 'array', maxItems: 15, items: object({
    itemId: uuid, productId: uuid, destinationId: destination,
    categoryId: { enum: Object.keys(tripFields) },
    configuration: { type: 'object', maxProperties: 20 },
    quantity: { type: 'integer', minimum: 1, maximum: 999 },
    observedProductRevision: revision,
    estimate: { anyOf: [{ type: 'null' }, {...object({
      displayCurrency:{enum:['VND','KRW']},marketVersion:{type:'integer',minimum:0},rateRevision:{type:'integer',minimum:0},pricingRevision: revision, amount: { type: 'number', exclusiveMinimum: 0 }, currency: { enum: ['KRW', 'VND', 'USD'] },
    }),required:['pricingRevision','amount','currency']}] },
  }) },
});

function reject(path: string, code: string): never {
  throw new ApiError(422, 'VALIDATION_FAILED', [{ path, code }]);
}

export async function snapshotMyTrip(db: PoolClient, input: MyTripRequest, primaryDestinationId: string, now: Date, golfRoute?:string, locale="ko") {
  if (!input.destinationIds.includes(primaryDestinationId) || (input.requestKind === 'GENERAL') !== (input.items.length === 0)
    || new Set(input.items.map(item => item.itemId)).size !== input.items.length) reject('myTrip', 'INVALID_TRIP');
  const items = [];
  if(input.items.some(i=>i.configuration.tierCounts))await db.query("SELECT pg_advisory_xact_lock_shared(hashtextextended('catalog.currency',0))");
  const policy=input.items.some(i=>i.estimate||i.configuration.tierCounts||i.categoryId==='private-tours')?await currencyPolicy(db):null;
  for (const item of input.items) {
    const path = 'myTrip.items.' + item.itemId;
    const configuration = normalizeConfiguration(item.categoryId, item.configuration);
    if (!configuration || !input.destinationIds.includes(item.destinationId)
      || (item.categoryId !== 'attraction-tickets' && item.quantity !== 1)) reject(path, 'INVALID_CONFIGURATION');
    for (const day of [configuration.serviceDate, configuration.departureDate, configuration.checkIn, configuration.checkOut]) {
      if (day && !validDeparture(day, now)) reject(path, 'INVALID_DEPARTURE');
    }
    const { rows: [product] } = await db.query<{
      cover_url:string; sales_status:string;product_tier:string|null;product_code:string;priceAmount:number;priceUnit:string;priceMode:string;priceCurrency:string;content:Parameters<typeof readCourse>[0]; slug:string; name_ko: string; name_vi: string; revision: number; pricing_revision: number | null; configuration: TourPricing | null;
    }>(`SELECT (SELECT product_tier FROM superez_catalog.products WHERE id=p.id) product_tier,p.cover_url,p.sales_status,p.product_code,p.price_amount AS "priceAmount",p.price_unit AS "priceUnit",p.price_mode AS "priceMode",p.price_currency AS "priceCurrency",p.content,p.slug,p.name_ko,p.name_vi,p.revision,q.revision AS pricing_revision,q.configuration
      FROM superez_catalog.published_products p
      LEFT JOIN superez_catalog.public_private_tour_pricing q ON p.slug=q.slug AND p.revision=q.revision
      WHERE ${activePublished} AND p.id=$1 AND p.category_id=$2 AND $3=ANY(p.destination_ids)
        AND p.sales_status IN ('open','inquiry') AND NOT p.illustrative`,
    [item.productId, item.categoryId, item.destinationId]);
    if (golfRoute && (!product || golfRoute!=='/marketplace/products/'+product.slug)) reject(path,'INVALID_ENTRY_ROUTE');
    if (!product) reject(path, 'PRODUCT_UNAVAILABLE');
    if (product.revision !== item.observedProductRevision) reject(path, 'PRODUCT_CHANGED');
    let estimate = null;
    let units=tripUnits(item);
    let tourBase:number|null=null;
    let golf;
    const course=item.categoryId==='golf'?readCourse(product.content):undefined;
    const daily=readDailyTour(product.content);
    let dailyResult;
    let honeymoon;
    const h=/(^|-)honeymoon(-|$)/.test(product.slug)?await readHoneymoon(db,item.productId,product.revision):undefined;
    if(h){
      if(item.quantity!==1)reject(path,'INVALID_CONFIGURATION');
      const currency=item.estimate?.displayCurrency??(locale==='ko'?'KRW':'VND');
      const breakdown=h.price?packageEstimate(h,{...configuration,currency}):undefined;
      if(breakdown)estimate={amount:breakdown.total,currency,pricingRevision:product.revision};
      if(configuration.packageRequest&&(!breakdown||!configuration.serviceDate||product.sales_status!=='open')||
        !breakdown&&Array.isArray(configuration.upgradeIds)&&configuration.upgradeIds.length)reject(path,'INVALID_CONFIGURATION');
      honeymoon={...coupleSelection(h,configuration),breakdown,packageRequest:configuration.packageRequest===true};
    }else if(configuration.stayId||configuration.occasionId||configuration.coupleNotes){
      reject(path,'INVALID_CONFIGURATION');
    }else if(daily){
      const {rows:[locked]}=await db.query('SELECT revision FROM superez_catalog.products WHERE id=$1 FOR SHARE',[item.productId]);
      if(locked?.revision!==product.revision)reject(path,'PRODUCT_CHANGED');
      dailyResult=estimateDaily(daily,configuration,product.revision,policy,now);
      if(!configuration.estimateToken||configuration.estimateToken!==dailyResult.token)reject(path,'ESTIMATE_CHANGED');
      if(dailyResult.total!==null)estimate={amount:dailyResult.total,currency:String(dailyResult.currency),pricingRevision:product.revision};
      units=1;
    }else if (item.categoryId === 'private-tours') {
      const { adults, childAges, departureDate, packageId, surchargeIds } = configuration;
      if (!product.configuration || !product.pricing_revision || !adults || !departureDate) reject(path, 'INVALID_CONFIGURATION');
      let price;
      const currency = item.estimate?.displayCurrency ?? (locale==='ko'?'KRW':'VND');
      try {
        const pricing = marketPricing(product.configuration,currency,policy);
        price = estimateTourPricing(pricing,{adults,childAges,departureDate,packageId,surchargeIds},true);
      }
      catch (error) { if (!(error instanceof ApiError)) throw error; reject(path, error.code); }
      units=price.unit==='person'?adults:1;
      tourBase=price.baseUnitAmount??null;
      if (price.total !== null) estimate = { amount: price.total, currency: price.currency, pricingRevision: product.pricing_revision };
    } else if(course) {
      const selected=course.packages.find(p=>p.key===configuration.packageId);
      if(!selected || !configuration.serviceDate || !configuration.preferredTimeWindow ||
         configuration.teeTime || configuration.courseId || configuration.addOnIds.length ||
         configuration.holes!==course.facts.holes)reject(path,'INVALID_CONFIGURATION');
      estimate=estimateGolf(course,selected.key,configuration.players,product.revision);
      golf={packageId:selected.key,title:selected.title,price:selected.price};
    } else if (item.categoryId==='accommodation') {
      if (configuration.ratePlanId || Boolean(configuration.checkIn)!==Boolean(configuration.checkOut)) reject(path,'INVALID_CONFIGURATION');
      if (configuration.roomTypeId) {
        const room=await db.query("SELECT 1 FROM superez_catalog.accommodation_rooms WHERE product_id=$1 AND id::text=$2 AND details->>'status'='visible'",[item.productId,configuration.roomTypeId]);
        if (!room.rowCount) reject(path,'OPTION_NOT_VERIFIED');
      }
    } else if (Object.entries(tripFields[item.categoryId]).some(([key, type]) =>
      (type === 'option' || type === 'options' && key !== 'dietaryRestrictionCodes') &&
      Boolean(Array.isArray(configuration[key]) ? configuration[key].length : configuration[key]))) {
      reject(path, 'OPTION_NOT_VERIFIED');
    }
    if(!daily && !estimate && item.estimate){
      const fixed=tripMoney({...product,categoryId:item.categoryId},item);
      if(fixed)estimate={...fixed,pricingRevision:product.revision};
    }
    if(item.estimate?.rateRevision!==undefined && item.estimate.rateRevision!==(policy?.revision??0))reject(path,'ESTIMATE_CHANGED');
    const offer=estimate&&!daily?(await marketRows(db,policy,false,item.productId)).find(row=>row.packageKey===(item.categoryId==='golf'?configuration.packageId??'':'')):undefined;
    if(item.estimate?.marketVersion!==undefined&&item.estimate.marketVersion!==(offer?.version??0))reject(path,'ESTIMATE_CHANGED');
    const target=daily?String(configuration.currency):item.estimate?.displayCurrency??(locale==='ko'?'KRW':'VND');
    const simple=estimate&&offer&&!daily&&!h&&['golf','attraction-tickets','cruises'].includes(item.categoryId);
    const selected=h&&estimate?{amount:estimate.amount,currency:estimate.currency}:simple?saleTotal(offer,target,units):estimate?priceForMarket(estimate,target,policy,offer,units):null;
    const priceSnapshot=estimate?{...selected,
      pricingUnit:daily?'tier':h?'couple':product.priceUnit,
      unitAmount:daily?null:honeymoon?.breakdown?.baseAmount??tourBase??
        (simple&&selected&&units>0&&selected.amount%units===0?selected.amount/units:null),
      method:offer?.method??'automatic',marketVersion:offer?.version??0,units,unitKrw:offer?.krw??null,
      baseAmount:estimate.amount,baseCurrency:estimate.currency,pricingRevision:estimate.pricingRevision,
      rate:policy?.rate??null,rateRevision:policy?.revision??null,roundingStep:policy?.step??null}:null;
    if(simple&&selected&&estimate&&item.estimate?.currency===target)
      estimate={...estimate,...selected};
    if (item.estimate?.amount !== estimate?.amount || item.estimate?.currency !== estimate?.currency
      || item.estimate?.pricingRevision !== estimate?.pricingRevision) reject(path, 'ESTIMATE_CHANGED');
    const tourPackage=product.configuration?.packages?.find(p=>p.id===configuration.packageId);
    const packageTier=h?.stays.find(s=>s.key===configuration.stayId)?.packageTier??
      course?.packages.find(p=>p.key===configuration.packageId)?.packageTier??tourPackage?.packageTier??null;
    const actualTier=packageTier??product.product_tier;
    items.push({ cover:{url:product.cover_url}, productTier:product.product_tier,packageTier,actualTier,...(tourPackage&&{packageName:{vi:tourPackage.nameVi,ko:tourPackage.nameKo}}), ...(honeymoon&&{honeymoon}), ...(priceSnapshot && {priceSnapshot}), ...(dailyResult&&{dailyTour:dailyResult}), ...(golf && {golf}), itemId: item.itemId, productId: item.productId, productCode:product.product_code, categoryId: item.categoryId,
      destinationId: item.destinationId, quantity: item.quantity, configuration, productRevision: product.revision,
      name: { ko: product.name_ko, vi: product.name_vi }, estimate, estimateState: estimate ? 'VALID' : 'QUOTE_REQUIRED' });
  }
  return { schemaVersion: 2, tripId: input.tripId, requestKind: input.requestKind,
    primaryDestinationId, destinationIds: input.destinationIds, items, capturedAt: now.toISOString() };
}
