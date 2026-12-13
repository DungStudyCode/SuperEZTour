import type {PoolClient} from 'pg';
import {displayMoney,marketCategory,pricedCategory,type CurrencyPolicy} from '@superez/contracts/marketplace';
import {ApiError} from '../../shared/errors.ts';
import {currencyPolicy} from './currency.ts';

type DB=Pick<PoolClient,'query'>;
type Method='automatic'|'manual';
type Input={id:string;packageKey:string;version:number;method:Method;manualKrw:number|null;cost:number|null};
const valid=(n:unknown,min=1)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=min&&n<=2147483647;
export async function saveMarket(db:DB,actor:string,x:Input){
 if(!['manual','automatic'].includes(x.method)||!valid(x.version,0)||
 (x.method==='manual'&&!valid(x.manualKrw))||(x.cost!=null&&!valid(x.cost,0)))
   throw new ApiError(422,'VALIDATION_FAILED');
 const args=[x.id,x.packageKey,x.method,x.method==='manual'?x.manualKrw:null,x.cost,actor];
 const result=x.version===0?
 await db.query('INSERT INTO superez_catalog.market_prices(product_id,package_key,method,manual_krw,cost_vnd,actor_id) VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING',args):
 await db.query(`UPDATE superez_catalog.market_prices SET method=$3,manual_krw=COALESCE($4,manual_krw),cost_vnd=$5,
 actor_id=$6,version=version+1,updated_at=clock_timestamp() WHERE product_id=$1 AND package_key=$2 AND version=$7`,[...args,x.version]);
 if(!result.rowCount)throw new ApiError(409,'STALE_REVISION');
}
export async function golfPrices(db:DB,id:string){
 const {rows}=await db.query('SELECT package_key AS key,method,manual_krw AS "manualKrw",version FROM superez_catalog.market_prices WHERE product_id=$1',[id]);
 return new Map(rows.map(r=>[r.key,r]));
}
export async function marketRows(db:DB,policy:CurrencyPolicy|null,admin=false,id?:string){
 const {rows}=await db.query(`SELECT p.id,p.slug,p.category_id AS "categoryId",p.name_vi AS name,p.name_ko AS ko,
 p.service_format AS "serviceFormat",p.styles,p.price_unit AS unit,p.price_currency AS currency,
 CASE WHEN pkg IS NULL THEN p.price_amount ELSE (pkg->'price'->>'amount')::int END AS amount,
 COALESCE(pkg->>'key','') AS "packageKey",m.version,m.method,m.manual_krw AS "manualKrw"
 ${admin?',m.cost_vnd AS cost':''}
 FROM superez_catalog.published_products p
 LEFT JOIN superez_catalog.golf_management g ON g.product_id=p.id AND p.category_id='golf'
 LEFT JOIN LATERAL jsonb_array_elements(g.document->'course'->'packages') pkg ON true
 LEFT JOIN superez_catalog.market_prices m ON m.product_id=p.id AND m.package_key=COALESCE(pkg->>'key','')
 WHERE NOT p.illustrative AND p.sales_status IN ('open','inquiry') AND p.price_mode IN ('starting','fixed')
 AND (pkg IS NULL OR COALESCE((pkg->>'active')::boolean,true)) AND ($1::uuid IS NULL OR p.id=$1)`,[id??null]);
 return rows.filter(r=>pricedCategory(marketCategory(r))&&valid(r.amount)&&r.currency==='VND').map(r=>{
  const converted=displayMoney(r.amount,'VND','ko',policy);
  const krw=r.method==='manual'?r.manualKrw:converted.currency==='KRW'?converted.amount:null;
  return {id:r.id,packageKey:r.packageKey,amount:r.amount,krw,method:r.method??'automatic',version:r.version??0,
   ...(admin?{name:r.name,ko:r.ko,category:marketCategory(r),cost:r.cost,manualKrw:r.manualKrw}:{} )};
 });
}
export async function marketAdmin(db:DB){
 const policy=await currencyPolicy(db);
 return {policy,items:(await marketRows(db,policy,true)).filter(x=>x.category!=='golf')};
}
export async function updateMarket(db:DB,actor:string,x:Input){
 const current=await marketAdmin(db);
 if(!current.items.some(item=>item.id===x.id&&item.packageKey===x.packageKey))throw new ApiError(404,'NOT_FOUND');
 await saveMarket(db,actor,x);
 return marketAdmin(db);
}
