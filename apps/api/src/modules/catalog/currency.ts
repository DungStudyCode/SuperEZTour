import type {PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';
import {salePrices,type SalePrice,type CurrencyPolicy} from '@superez/contracts/marketplace';

export async function currencyPolicy(db: Pick<PoolClient,'query'>) {
 const {rows}=await db.query<CurrencyPolicy>('SELECT revision,rate::float8 AS rate,step FROM superez_catalog.currency_policy ORDER BY revision DESC LIMIT 1');
 return rows[0]??null;
}

export async function setCurrency(db:PoolClient, actor:string, input:CurrencyPolicy){
 await db.query("SELECT pg_advisory_xact_lock(hashtextextended('catalog.currency',0))");
 const current=await currencyPolicy(db);
 if((current?.revision??0)!==input.revision)throw new ApiError(409,'STALE_REVISION');
 await db.query('INSERT INTO superez_catalog.currency_policy(revision,rate,step,actor_id) VALUES ($1,$2,$3,$4)',
   [input.revision+1,input.rate,input.step,actor]);
 return {policy:await currencyPolicy(db)};
}

export function validateSale(raw:unknown,policy:CurrencyPolicy|null,path:string,allowZero=false):SalePrice{
 const x=raw as SalePrice;
 const fail=():never=>{throw new ApiError(422,'VALIDATION_FAILED',[{path,code:'INVALID_PRICE'}])};
 if(!x||!['manual','automatic'].includes(x.method)||!['VND','KRW'].includes(x.source??'VND'))fail();
 const required=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=(allowZero?0:1)&&n<=2147483647;
 if((x.method==='manual'||x.source!=='KRW')&&!required(x.amount))fail();
 if((x.method==='manual'||x.source==='KRW')&&!required(x.manualKrw))fail();
 const prices=salePrices(x,policy);
 if(!required(prices.VND)||!required(prices.KRW))fail();
 return {amount:prices.VND,method:x.method,source:x.source??'VND',
   manualKrw:x.method==='manual'||x.source==='KRW'?prices.KRW:null};
}
