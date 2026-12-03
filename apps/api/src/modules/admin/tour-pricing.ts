import type {PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';

const count={type:'integer',minimum:1,maximum:1000};
const amount={type:'integer',minimum:1,maximum:2147483647};
export const tourPricingSchema={type:'object',additionalProperties:false,
  required:['mode','currency','minGuests','maxGuests','fixed','tiers'],properties:{
    mode:{type:'string',enum:['fixed','tiered','quote-only']},currency:{type:'string',enum:['KRW','VND']},
    minGuests:{...count,type:['integer','null']},maxGuests:{...count,type:['integer','null']},fixed:{...amount,type:['integer','null']},
    tiers:{type:'array',maxItems:100,items:{type:'object',additionalProperties:false,required:['from','to','amount'],properties:{from:count,to:count,amount}}},
  }};
export type TourPricing={mode:'fixed'|'tiered'|'quote-only';currency:'KRW'|'VND';minGuests:number|null;maxGuests:number|null;fixed:number|null;
  tiers:{from:number;to:number;amount:number}[]};
export async function readPricing(db:Pick<PoolClient,'query'>,id:string){
  const {rows:[row]}=await db.query<{configuration:TourPricing}>('SELECT configuration FROM superez_catalog.private_tour_pricing WHERE product_id=$1',[id]);
  return row?.configuration;
}
export function projectPricing(input:TourPricing,requireComplete:boolean){
  const tiers=[...input.tiers].sort((a,b)=>a.from-b.from);
  const min=input.minGuests,max=input.maxGuests;
  if(min!==null&&max!==null&&min>max)throw new ApiError(422,'INVALID_TOUR_GUEST_RANGE');
  if(input.mode==='tiered'&&tiers.some((tier,i)=>tier.from>tier.to||(i>0&&tier.from<=tiers[i-1].to)||
    (min!==null&&tier.from<min)||(max!==null&&tier.to>max)))throw new ApiError(422,'INVALID_TOUR_PRICE_TIERS');
  if(requireComplete&&input.mode!=='quote-only'&&(min===null||max===null||
    (input.mode==='fixed'?input.fixed===null:!tiers.length||tiers[0].from!==min||tiers.at(-1)?.to!==max||
      tiers.some((tier,i)=>i>0&&tier.from!==tiers[i-1].to+1))))throw new ApiError(422,'INCOMPLETE_TOUR_PRICE');
  const starting=tiers.reduce<typeof tiers[number]|undefined>((best,tier)=>!best||tier.amount<best.amount?tier:best,undefined);
  const price=input.mode==='fixed'?input.fixed:input.mode==='tiered'?starting?.amount??null:null;
  return {configuration:{...input,tiers},price,mode:price===null?'quote-only':input.mode==='fixed'?'fixed':'starting',
    groupSize:input.mode==='tiered'?starting?.from??null:null};
}
export async function savePricing(db:PoolClient,id:string,input:TourPricing){
  await db.query(`INSERT INTO superez_catalog.private_tour_pricing(product_id,currency,configuration) VALUES($1,$2,$3)
    ON CONFLICT(product_id) DO UPDATE SET currency=excluded.currency, configuration=excluded.configuration`,[id,input.currency,input]);
}
export const pricingPreviewSchema={type:'object',additionalProperties:false,required:['pricing','guests'],properties:{pricing:tourPricingSchema,guests:count}};
export const pricingPreviewResult={type:'object',additionalProperties:false,required:['reference','each','total'],properties:{
  reference:{type:['integer','null']},each:{type:['integer','null']},total:{type:['integer','null']},
}};
export function previewPricing(input:TourPricing,guests:number){
  const config=projectPricing(input,false);
  const within=(input.minGuests===null||guests>=input.minGuests)&&(input.maxGuests===null||guests<=input.maxGuests);
  const each=!within||input.mode==='quote-only'?null:input.mode==='fixed'?input.fixed:
    config.configuration.tiers.find(row=>row.from<=guests&&guests<=row.to)?.amount??null;
  return {reference:config.price,each,total:each===null?null:each*guests};
}
