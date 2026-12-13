import type {PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';
import type {CurrencyPolicy} from '@superez/contracts/marketplace';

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
