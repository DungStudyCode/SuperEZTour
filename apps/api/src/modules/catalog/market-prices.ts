import type {PoolClient} from 'pg';
import {salePrices,marketCategory,pricedCategory,type CurrencyPolicy} from '@superez/contracts/marketplace';
import {ApiError} from '../../shared/errors.ts';
import {currencyPolicy,validateSale} from './currency.ts';

import {marketPricing,projectPricing} from '../admin/tour-pricing.ts';
type DB=Pick<PoolClient,'query'>;
type Method='automatic'|'manual';
type Input={source?:"KRW"|"VND";amount?:number|null;id:string;packageKey:string;version:number;method:Method;manualKrw:number|null;cost:number|null};
const valid=(n:unknown,min=1)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=2147483647;
export async function saveMarket(db:DB,actor:string,x:Input){
 if(!['manual','automatic'].includes(x.method)||!valid(x.version,0)||
 (x.source!=null&&!['KRW','VND'].includes(x.source))||(x.amount!=null&&!valid(x.amount))||
 ((x.method==='manual'||x.source==='KRW')&&!valid(x.manualKrw))||(x.cost!=null&&!valid(x.cost,0)))
   throw new ApiError(422,'VALIDATION_FAILED');
 const args=[x.id,x.packageKey,x.method,x.method==='manual'||x.source==='KRW'?x.manualKrw:null,x.cost,actor,x.source??null,x.amount??null];
 const result=x.version===0?
 await db.query('INSERT INTO superez_catalog.market_prices(product_id,package_key,method,manual_krw,cost_vnd,actor_id,source_currency,sale_vnd) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING',args):
 await db.query(`UPDATE superez_catalog.market_prices SET method=$3,manual_krw=COALESCE($4,manual_krw),cost_vnd=$5,
 actor_id=$6,source_currency=$7,sale_vnd=$8,version=version+1,updated_at=clock_timestamp() WHERE product_id=$1 AND package_key=$2 AND version=$9`,[...args,x.version]);
 if(!result.rowCount)throw new ApiError(409,'STALE_REVISION');
}
export async function golfPrices(db:DB,id:string){
 const {rows}=await db.query('SELECT package_key AS key,method,source_currency AS source,manual_krw AS "manualKrw",version FROM superez_catalog.market_prices WHERE product_id=$1',[id]);
 return new Map(rows.map(r=>[r.key,r]));
}
export async function marketRows(db:DB,policy:CurrencyPolicy|null,admin=false,id?:string|string[]){
 const {rows}=await db.query(`SELECT q.configuration,h.document->'price' AS couple,h.document->'stays' AS stays,d.document->'dailyTour'->'tiers' AS daily,
 m.sale_vnd,m.source_currency,p.id,p.slug,p.category_id AS "categoryId",p.name_vi AS name,p.name_ko AS ko,
 p.service_format AS "serviceFormat",p.styles,p.price_unit AS unit,p.price_currency AS currency,
 CASE WHEN pkg IS NULL THEN p.price_amount ELSE (pkg->'price'->>'amount')::int END AS amount,
 COALESCE(pkg->>'key','') AS "packageKey",m.version,m.method,m.manual_krw AS "manualKrw"
 ${admin?',m.cost_vnd AS cost':''}
 FROM superez_catalog.published_products p
 LEFT JOIN superez_catalog.public_private_tour_pricing q ON q.slug=p.slug AND p.category_id='private-tours'
 LEFT JOIN superez_catalog.honeymoon_management h ON h.product_id=p.id
 LEFT JOIN superez_catalog.daily_tour_management d ON d.product_id=p.id
 LEFT JOIN superez_catalog.golf_management g ON g.product_id=p.id AND p.category_id='golf'
 LEFT JOIN LATERAL jsonb_array_elements(g.document->'course'->'packages') pkg ON true
 LEFT JOIN superez_catalog.market_prices m ON m.product_id=p.id AND m.package_key=COALESCE(pkg->>'key','')
 WHERE NOT p.illustrative AND p.sales_status IN ('open','inquiry') AND p.price_mode IN ('starting','fixed')
 AND (pkg IS NULL OR COALESCE((pkg->>'active')::boolean,true)) AND ($1::uuid[] IS NULL OR p.id=ANY($1))`,[typeof id==="string"?[id]:id??null]);
 return rows.filter(r=>pricedCategory(marketCategory(r))&&valid(r.amount)&&['VND','KRW'].includes(r.currency)&&(!admin||!(r.configuration||r.daily||r.couple))).map(r=>{
  if (!admin && r.configuration && !r.daily && !r.couple) {
    const reference = (target:'KRW'|'VND')=>{
      try { return projectPricing(marketPricing(r.configuration,target,policy),false).price; }
      catch(error) { if(error instanceof ApiError)return null; throw error; }
    };
    const pricing = r.configuration;
    const base = pricing.mode==='tiered'
      ? pricing.tiers.find((tier:{amount:number})=>tier.amount===r.amount)?.prices
      : pricing.mode==='group' ? pricing.groupPrices : pricing.fixedPrices;
    return {id:r.id,packageKey:'',amount:r.amount,krw:reference('KRW'),vnd:reference('VND'),
      source:base?.KRW!=null&&base.VND==null?'KRW':pricing.currency,
      method:base ? (base.KRW!=null&&base.VND!=null?'manual':'automatic') : r.method??'automatic',version:r.version??0};
  }
  const source=r.source_currency??r.currency;
  const method=r.method??'automatic';
  const price=r.couple??{source,method,amount:r.sale_vnd??(r.currency==='VND'?r.amount:null),
    manualKrw:r.manualKrw??(r.currency==='KRW'?r.amount:null)};
  const prices=salePrices(price,policy);
  if(r.couple){
    const offers=(r.stays??[]).filter((s:any)=>s.active!==false).map((s:any)=>salePrices(s.price??price,policy));
    for(const code of ['KRW','VND'] as const){
      const amounts=offers.map((p:any)=>p[code]).filter(valid);
      if(amounts.length)prices[code]=Math.min(...amounts);
    }
  }
  if(r.daily){
    const adults=r.daily.filter((t:any)=>t.active!==false&&t.role==='adult').map((t:any)=>salePrices(t.price,policy));
    for(const code of ['VND','KRW'] as const){
      const amounts=adults.map((p:any)=>p[code]).filter((n:unknown)=>valid(n));
      if(amounts.length)prices[code]=Math.min(...amounts);
    }
  }
  return {id:r.id,packageKey:r.packageKey,amount:prices.VND??r.amount,krw:prices.KRW,vnd:prices.VND,
    method:price.method,source:price.source??'VND',version:r.version??0,
    ...(admin?{name:r.name,ko:r.ko,category:marketCategory(r),cost:r.cost,manualKrw:price.manualKrw}:{} )};
 });
}
export async function marketAdmin(db:DB){
 const policy=await currencyPolicy(db);
 return {policy,items:(await marketRows(db,policy,true)).filter(x=>'category' in x && x.category!=='golf')};
}
export async function updateMarket(db:DB,actor:string,x:Input){
 await db.query('SELECT id FROM superez_catalog.products WHERE id=$1 FOR UPDATE',[x.id]);
 const current=await marketAdmin(db);
 const row=current.items.find(item=>item.id===x.id&&item.packageKey===x.packageKey);
 if(!row)throw new ApiError(404,'NOT_FOUND');
 const price=validateSale({...x,amount:x.amount??row.amount,source:x.source??row.source},current.policy,'price');
 await saveMarket(db,actor,{...x,...price});
 return marketAdmin(db);
}

// Quantities are verified by the product engine before extending a sale price.
export function saleTotal(offer:{vnd?:number|null;krw:number|null}|undefined,currency:string,units:number){
 const unit=currency==='KRW'?offer?.krw:currency==='VND'?offer?.vnd:null;
 if(!unit||!valid(units)||!Number.isSafeInteger(unit*units))throw new ApiError(422,'TOUR_PRICE_UNAVAILABLE');
 return {amount:unit*units,currency};
}
