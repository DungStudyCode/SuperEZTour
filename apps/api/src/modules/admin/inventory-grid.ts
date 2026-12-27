import {effectiveTiers} from '@superez/contracts/marketplace';
import type {PoolClient} from 'pg';
import {productRegistry,marketCategory,pricedCategory,salePrices,type CurrencyPolicy} from '@superez/contracts/marketplace';
import {currencyPolicy} from '../catalog/currency.ts';
import {marketPricing,projectPricing} from './tour-pricing.ts';
import type {InventoryQuery} from './catalog-drafts.ts';
import {ApiError} from '../../shared/errors.ts';

type Data=Record<string,any>;
type Money='KRW'|'VND';
const codes=['KRW','VND'] as const;
const available=(n:unknown):n is number=>Number.isSafeInteger(n)&&Number(n)>0;
function lowest(values:unknown[]){
  const valid=values.filter(available);
  return valid.length?Math.min(...valid):null;
}
function prices(r:Data,kind:string,policy:CurrencyPolicy|null){
  const tour=r.configuration, daily=r.daily, couple=r.couple, course=r.course;
  const mode=tour?.mode??r.price_mode;
  const quote=!pricedCategory(kind)||tour?.mode==='quote-only'||(mode==='quote-only'&&!tour&&!daily&&!course&&!couple&&
    (r.sales_status==='inquiry'||kind==='honeymoon'||!['private-tours','golf','daily-tours'].includes(kind)));
  const amounts={KRW:null,VND:null} as Record<Money,number|null>;
  const automatic:Money[]=[];
  const tiers:Data[]=tour?.mode==='tiered'?tour.tiers.map((t:Data)=>({from:t.from,to:t.to,manual:t.prices?Object.keys(t.prices):[tour.currency]})):[];
  const child={...amounts};
  let valid=true;
  if(tour)try{projectPricing(tour,true)}catch(e){if(!(e instanceof ApiError))throw e;valid=false}
  const offers=(course?.packages??[]).filter((p:Data)=>p.active!==false);
  for(const code of codes){
    if(quote||!tour&&!couple&&!daily&&!course&&mode==='quote-only')continue;
    if(tour){
      try{
        const market=marketPricing(tour,code,policy);
        const amount=projectPricing(market,true).price;
        market.tiers.forEach((t,i)=>{if(tiers[i])tiers[i][code]=t.amount});
        if(available(amount))amounts[code]=amount;
        const pair=tour.mode==='tiered'?market.tiers.find(t=>t.amount===amount)?.prices:tour.mode==='group'?tour.groupPrices:tour.fixedPrices;
        if(pair?pair[code]==null:tour.currency!==code)automatic.push(code);
      }catch(error){if(!(error instanceof ApiError))throw error}
      continue;
    }
    const candidates:Data[]=daily?daily.tiers.filter((t:Data)=>t.active!==false&&t.role==='adult').map((t:Data)=>t.price):
      couple?(r.stays??[]).filter((s:Data)=>s.active!==false).map((s:Data)=>s.price??couple):(course?offers:[{}]).map((pkg:Data)=>{
        const m=r.markets?.[pkg.key??''];
        const value=course?pkg.price?.amount:r.price_amount;
        return {amount:m?.vnd??(r.price_currency==='VND'?value:null),manualKrw:m?.krw??(r.price_currency==='KRW'?value:null),
          method:m?.method??'automatic',source:m?.source??r.price_currency};
      });
    const values=candidates.filter(Boolean).map(p=>({value:salePrices(p as Parameters<typeof salePrices>[0],policy)[code],auto:p.method!=='manual'&&(p.source??'VND')!==code}));
    amounts[code]=lowest(values.map(x=>x.value));
    if(values.find(x=>x.value===amounts[code])?.auto)automatic.push(code);
    if(daily){
      const children=daily.tiers.filter((t:Data)=>t.role==='child'&&t.active!==false&&t.price).map((t:Data)=>salePrices(t.price,policy)[code]);
      child[code]=children.includes(0)?0:lowest(children);
    }
  }
  return {...amounts,tiers,automatic,quote,valid,mode,child,unit:couple?'couple':tour?.mode==='group'?'group':r.price_unit,
    min:tour?.minGuests,max:tour?.maxGuests,starting:mode==='tiered'||mode==='starting'||!!daily||!!course};
}

function project(r:Data,policy:CurrencyPolicy|null){
  const kind=marketCategory({categoryId:r.category_id,serviceFormat:r.service_format,slug:r.slug,styles:r.styles});
  const price=prices(r,kind,policy);
  const checks:Record<string,boolean>={
    classification:!!r.primary_destination_id&&!!kind,
    ko:r.ko===100,vi:r.vi===100,media:!!r.cover_url&&r.alt_ok,
  };
  if(pricedCategory(kind))checks.finance=price.valid&&(price.quote||!!(price.KRW||price.VND));
  if(kind==='private-tours'){
    checks.duration=!!r.service_format&&(r.service_format==='flexible'||!!r.duration_minutes);
    if(r.review_required)checks.review=!!r.verified_at;
    for(const k of ['included','excluded','policy','faq'])checks[k]=r.content.includes(k);
    checks.program=r.days>0||r.content.includes('section');
  }
  if(r.daily)Object.assign(checks,{included:!!r.daily.includes?.length,excluded:!!r.daily.excludes?.length,policy:!!r.daily.policies?.length,faq:!!r.daily.faq?.length,program:!!r.daily.itinerary?.length||!!r.daily.activities?.length||r.days>0||r.content.includes('section'),groups:!!r.daily.tiers?.length});
  if(r.course)Object.assign(checks,{holes:!!r.course.facts?.holes,packages:!!r.course.packages?.length});
  if(r.honey)Object.assign(checks,{included:!!r.honey.includes?.length,excluded:!!r.honey.excludes?.length,policy:!!r.honey.policies?.length,faq:!!r.honey.faq?.length,program:!!r.honey.days?.length,stays:!!r.honey.stays?.length});
  if(kind==='accommodation')checks.rooms=r.rooms>0;
  const missing=Object.keys(checks).filter(k=>!checks[k]);
  const completion=Math.round(100*(1-missing.length/Object.keys(checks).length));
  const placements:string[]=r.placements;
  if(!r.channels_configured&&!['private-tours','golf'].includes(r.category_id)&&!placements.includes('marketplace'))placements.push('marketplace');
  const grid={kind,price,ko:r.ko,vi:r.vi,checks,completion,placements,managed:r.managed,images:r.images,videos:r.videos,
    tiers:effectiveTiers(r.product_tier,r.stays??r.course?.packages??r.configuration?.packages),holes:r.course?.facts?.holes,packages:r.course?.packages?.length,groups:r.daily?.tiers?.length,zones:r.daily?.pickupZones?.length,
    stays:r.honey?.stays?.length,days:r.honey?.days?.length,nights:r.duration_nights,amenities:r.amenities,
    paused:r.publication==='published'&&r.sales_status==='closed'};
  return {id:r.id as string,slug:r.slug,productCode:r.product_code,productTier:r.product_tier,category:kind,destination:r.primary_destination_id,
    nameVi:r.name_vi,nameKo:r.name_ko,summaryVi:r.summary_vi,summaryKo:r.summary_ko,coverUrl:r.cover_url,
    serviceMode:r.service_mode,serviceFormat:r.service_format,durationMinutes:r.duration_minutes,updatedAt:r.updated_at.toISOString(),
    publication:r.publication,salesStatus:r.sales_status,revision:r.revision,needsReview:!!missing.length,editable:r.publication!=='archived',
    propertyType:r.property_type,starRating:r.stars,roomTypeCount:r.rooms,grid};
}

// Only projected fields leave the server. Evaluate market prices before sorting/paging.
export async function inventoryGrid(db:Pick<PoolClient,'query'>,q:InventoryQuery){
  const policy=await currencyPolicy(db);
  const {rows}=await db.query(`SELECT p.id,p.slug,p.product_code,p.product_tier,p.primary_destination_id,p.category_id,
    p.name_vi,p.name_ko,p.summary_vi,p.summary_ko,p.cover_url,p.service_mode,p.service_format,p.duration_minutes,p.duration_nights,
    p.updated_at,p.publication,p.sales_status,p.revision,p.price_mode,p.price_amount,p.price_currency,p.price_unit,p.channels_configured,p.verified_at,
    coalesce(btrim(p.cover_alt_vi)<>'' AND btrim(p.cover_alt_ko)<>'',false) alt_ok,
    round(100.0*num_nonnulls(nullif(btrim(p.name_ko),''),nullif(btrim(p.summary_ko),''),nullif(btrim(p.overview_ko),''))/3)::int ko,
    round(100.0*num_nonnulls(nullif(btrim(p.name_vi),''),nullif(btrim(p.summary_vi),''),nullif(btrim(p.overview_vi),''))/3)::int vi,
    EXISTS(SELECT 1 FROM superez_catalog.product_source_review WHERE product_id=p.id) review_required,
    ARRAY(SELECT style FROM superez_catalog.product_styles WHERE product_id=p.id) styles,
    ARRAY(SELECT destination_id FROM superez_catalog.product_destinations WHERE product_id=p.id) destinations,
    ARRAY(SELECT placement FROM superez_catalog.product_placements WHERE product_id=p.id) placements,
    ARRAY(SELECT kind FROM superez_catalog.product_content WHERE product_id=p.id) content,
    (SELECT count(*)::int FROM superez_catalog.product_media WHERE product_id=p.id AND kind='image') images,
    (SELECT count(*)::int FROM superez_catalog.product_media WHERE product_id=p.id AND kind='video') videos,
    (SELECT count(*)::int FROM superez_catalog.accommodation_rooms WHERE product_id=p.id) rooms,
    a.profile->>'propertyType' property_type,nullif(a.profile->>'starRating','')::int stars,
    CASE WHEN jsonb_typeof(a.profile->'propertyAmenities')='array' THEN jsonb_array_length(a.profile->'propertyAmenities') END amenities,
    t.configuration,jsonb_array_length(i.days) days,
    d.document->'dailyTour' daily,g.document->'course' course,h.document->'price' couple,h.document->'stays' stays,
    CASE WHEN h.product_id IS NOT NULL THEN jsonb_build_object('days',h.document->'days','stays',h.document->'stays','includes',h.document->'includes','excludes',h.document->'excludes','policies',h.document->'policies','faq',h.document->'faq') END honey,
    coalesce(d.product_id,g.product_id,h.product_id) IS NOT NULL managed,
    (SELECT jsonb_object_agg(package_key,jsonb_build_object('vnd',sale_vnd,'krw',manual_krw,'method',method,'source',source_currency))
       FROM superez_catalog.market_prices WHERE product_id=p.id) markets
    FROM superez_catalog.products p
    LEFT JOIN superez_catalog.private_tour_pricing t ON t.product_id=p.id
    LEFT JOIN superez_catalog.private_tour_itinerary i ON i.product_id=p.id
    LEFT JOIN superez_catalog.accommodation_profiles a ON a.product_id=p.id
    LEFT JOIN superez_catalog.golf_management g ON g.product_id=p.id
    LEFT JOIN superez_catalog.daily_tour_management d ON d.product_id=p.id
    LEFT JOIN superez_catalog.honeymoon_management h ON h.product_id=p.id
    WHERE NOT p.illustrative AND ($1::text IS NULL OR p.category_id=$1 OR ($1 IN ('honeymoon','daily-tours') AND p.category_id IN ('private-tours','experiences')))`,[q.category||null]);
  const scope=rows.map(r=>({...project(r,policy),destinations:r.destinations,styles:r.styles})).filter(x=>productRegistry[x.grid.kind]&&(!q.category||x.grid.kind===q.category));
  const count=(fn:(r:typeof scope[number])=>boolean)=>scope.filter(fn).length;
  const counts=Object.fromEntries(['draft','published','unpublished','archived'].map(k=>[k,count(x=>x.publication===k)]));
  const metrics={all:scope.length,open:count(x=>x.salesStatus==='open'),closed:count(x=>x.salesStatus==='closed'&&!x.grid.paused),closedPublished:count(x=>x.grid.paused),needsReview:count(x=>x.needsReview)};
  const term=q.q?.trim().toLowerCase()||'';
  const filtered=scope.filter(x=>(!q.tiers||q.tiers.split(',').some(t=>t==='NONE'?!x.grid.tiers.length:x.grid.tiers.some(k=>k===t)))&&(!term||[x.id,x.nameVi,x.nameKo,x.slug,x.productCode].some(s=>s?.toLowerCase().includes(term)))&&
    (!q.destination||x.destination===q.destination||x.destinations.includes(q.destination))&&
    (!q.publication||x.publication===q.publication)&&(!q.sales||x.salesStatus===q.sales)&&
    (!q.closedPublished||x.grid.paused=== (q.closedPublished==='true'))&&(!q.review||x.needsReview===(q.review==='needed'))&&
    (!q.format||x.serviceFormat===q.format)&&(!q.channel||x.grid.placements.includes(q.channel))&&
    (!q.style||x.styles.includes(q.style))&&(!q.minMinutes||x.durationMinutes>=Number(q.minMinutes))&&(!q.maxMinutes||x.durationMinutes<=Number(q.maxMinutes))&&
    (!q.minPrice||Number(x.grid.price[q.money==='VND'?'VND':'KRW'])>=Number(q.minPrice))&&(!q.maxPrice||!!x.grid.price[q.money==='VND'?'VND':'KRW']&&Number(x.grid.price[q.money==='VND'?'VND':'KRW'])<=Number(q.maxPrice)));
  const sortValue=(x:typeof scope[number])=>({code:x.productCode,name:q.lang==='ko'?x.nameKo:x.nameVi,destination:x.destination,
    duration:x.durationMinutes,KRW:x.grid.price.KRW,VND:x.grid.price.VND,completion:x.grid.completion,publication:x.publication,
    sales:x.salesStatus,updated:x.updatedAt,images:x.grid.images,videos:x.grid.videos,rooms:x.roomTypeCount,stars:x.starRating} as Data)[q.column||'updated'];
  const collator=new Intl.Collator(q.lang||'vi',{numeric:true});
  filtered.sort((a,b)=>{
    const exact=(x:typeof a)=>Number(x.productCode?.toLowerCase()===term||x.id===term);
    const l=sortValue(a),r=sortValue(b);
    return exact(b)-exact(a)||Number(l==null)-Number(r==null)||(q.direction==='asc'?1:-1)*
      (typeof l==='number'&&typeof r==='number'?l-r:collator.compare(String(l),String(r)))||a.id.localeCompare(b.id);
  });
  const size=Number(q.limit||20),offset=(Number(q.page||1)-1)*size;
  return {items:filtered.slice(offset,offset+size).map(({destinations,styles,...row})=>row),counts,metrics,total:filtered.length};
}
