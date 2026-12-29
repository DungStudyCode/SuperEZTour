import {currencyPolicy} from './currency.ts';
import type {FastifyInstance} from 'fastify';
import type {Pool} from 'pg';
import {ApiError} from '../../shared/errors.ts';
import {
  isSelectableSurcharge, isValidIsoDate, isWeekendIsoDate, marketPricing, previewPricing, projectPricing,
} from '../admin/tour-pricing.ts';
import type {TourPricing} from '../admin/tour-pricing.ts';

type Params={slug:string};
type Selection={adults:number; children?:number; childAges?:number[]; departureDate?:string|null;
  packageId?:string|null; surchargeIds?:string[]};

const id={type:'string',pattern:'^[A-Za-z0-9_-]{1,64}$'};
const params={type:'object',additionalProperties:false,required:['slug'],
  properties:{slug:{type:'string',pattern:'^[a-z][a-z0-9-]{0,79}$'}}};
type Query = {currency?:TourPricing['currency']};
const querystring={type:'object',additionalProperties:false,properties:{currency:{type:'string',enum:['KRW','VND']}}};
const body={type:'object',additionalProperties:false,required:['adults'],properties:{
  adults:{type:'integer',minimum:0,maximum:1000},
  children:{type:'integer',minimum:0,maximum:1000},
  childAges:{type:'array',maxItems:1000,items:{type:'integer',minimum:0,maximum:17}},
  departureDate:{type:['string','null'],pattern:'^\\d{4}-\\d{2}-\\d{2}$'},
  packageId:{...id,type:['string','null']},
  surchargeIds:{type:'array',maxItems:20,uniqueItems:true,items:id},
}};

function publicTerms(pricing:TourPricing){
  return {
    taxIncluded:pricing.notes?.taxIncluded??null,
    conditions:{vi:pricing.notes?.conditionsVi??'',ko:pricing.notes?.conditionsKo??''},
  };
}

function publicConfiguration(pricing:TourPricing){
  const projected=projectPricing(pricing,true);
  const referenceTier=pricing.mode==='tiered'
    ? projected.configuration.tiers.find(tier=>tier.from===projected.groupSize)
    : undefined;
  return {
    mode:pricing.mode,currency:pricing.currency,minGuests:pricing.minGuests,maxGuests:pricing.maxGuests,
    reference:{amount:projected.price,unit:projected.unit,mode:projected.mode,
      tier:referenceTier?{from:referenceTier.from,to:referenceTier.to,amount:referenceTier.amount}:null},
    fixed:pricing.mode==='fixed'?pricing.fixed:null,
    groupAmount:pricing.mode==='group'?pricing.groupAmount??null:null,
    tiers:pricing.mode==='tiered'?projected.configuration.tiers.map(({from,to,amount})=>({from,to,amount})):[],
    childRules:(pricing.childRules??[]).map(({id,labelVi,labelKo,ageFrom,ageTo,pricingType,value})=>({
      id,label:{vi:labelVi,ko:labelKo},ageFrom,ageTo,pricingType,value,
    })),
    packages:(pricing.packages??[]).map(({id,tier,packageTier,nameVi,nameKo,adjustmentType,adjustmentValue})=>({
      id,tier,packageTier,name:{vi:nameVi,ko:nameKo},adjustmentType,adjustmentValue,
    })),
    seasons:(pricing.seasons??[]).map(({id,nameVi,nameKo,dateFrom,dateTo,adjustmentType,adjustmentValue})=>({
      id,name:{vi:nameVi,ko:nameKo},dateFrom,dateTo,adjustmentType,adjustmentValue,
    })),
    surcharges:(pricing.surcharges??[]).map(rule=>({
      id:rule.id,kind:rule.kind,name:{vi:rule.nameVi,ko:rule.nameKo},chargeBasis:rule.chargeBasis,
      amount:rule.amount,dateFrom:rule.dateFrom??null,dateTo:rule.dateTo??null,selectable:isSelectableSurcharge(rule),
    })),
    terms:publicTerms(pricing),
  };
}

function invalid(path:string,code:string):never{
  throw new ApiError(422,'INVALID_PRICING_SELECTION',[{path,code}]);
}

export function estimateTourPricing(pricing:TourPricing, selection:Selection, allowLargeGroup=false){
  const {adults,childAges=[],departureDate=null,packageId=null,surchargeIds=[]}=selection;
  const children=selection.children??childAges.length;
  const separateRates=!!pricing.childRules?.length;
  if(children<childAges.length||separateRates&&children!==childAges.length)invalid('childAges','CHILD_AGE_NOT_CONFIGURED');
  const partySize=adults+children;
  const oversized=partySize>Math.min(pricing.maxGuests??1000,1000);
  if(partySize<Math.max(pricing.minGuests??1,1)||(oversized&&!allowLargeGroup)){
    invalid('partySize','GUEST_RANGE');
  }
  if(departureDate!==null&&!isValidIsoDate(departureDate))invalid('departureDate','INVALID_DATE');
  if(packageId!==null&&!(pricing.packages??[]).some(item=>item.id===packageId))invalid('packageId','UNKNOWN_OPTION');
  for(const [index,id] of surchargeIds.entries()){
    const rule=(pricing.surcharges??[]).find(item=>item.id===id);
    if(!rule||!isSelectableSurcharge(rule))invalid(`surchargeIds.${index}`,'UNKNOWN_OPTION');
    if((rule.dateFrom||rule.dateTo||rule.kind!=='addon')&&(
      !departureDate||(rule.dateFrom&&departureDate<rule.dateFrom)||(rule.dateTo&&departureDate>rule.dateTo)||
      (rule.kind==='weekend'&&!isWeekendIsoDate(departureDate))
    ))invalid(`surchargeIds.${index}`,'OPTION_UNAVAILABLE_FOR_DATE');
  }
  const counts=new Map<string,number>();
  if(separateRates)for(const [index,age] of childAges.entries()){
    const rule=(pricing.childRules??[]).find(item=>item.ageFrom<=age&&age<=item.ageTo);
    if(!rule){
      if(pricing.mode==='quote-only')continue;
      invalid(`childAges.${index}`,'CHILD_AGE_NOT_CONFIGURED');
    }
    counts.set(rule.id,(counts.get(rule.id)??0)+1);
  }
  const pricingForEstimate=oversized ? {...pricing,mode:'quote-only' as const} : pricing;
  const result=previewPricing(pricingForEstimate,separateRates?adults:partySize,{
    children:Array.from(counts,([ruleId,count])=>({ruleId,count})),departureDate,packageId,surchargeIds,
  },true);
  if(pricingForEstimate.mode!=='quote-only'&&result.total===null)throw new ApiError(409,'TOUR_PRICE_UNAVAILABLE');
  return {mode:pricingForEstimate.mode,currency:pricing.currency,partySize,departureDate,packageId,
    appliedTier:result.appliedTier?{from:result.appliedTier.from,to:result.appliedTier.to,amount:result.appliedTier.amount}:null,
    unit:result.unit,baseUnitAmount:result.baseUnitAmount,each:result.each,total:result.total,
    breakdown:result.breakdown,terms:publicTerms(pricing)};
}

export function registerPublicTourPricingRoutes(app:FastifyInstance,pool:Pool){
  const path='/api/v1/catalog/products/:slug/pricing';
  const config={rateLimit:{max:30,timeWindow:60000}};
  async function lookup(slug:string,target:Query['currency']){
    const {rows:[row]}=await pool.query<{revision:number;configuration:TourPricing}>(
      'SELECT revision,configuration FROM superez_catalog.public_private_tour_pricing WHERE slug=$1',[slug]);
    if(!row)throw new ApiError(404,'NOT_FOUND');
    row.configuration=marketPricing(row.configuration,target??row.configuration.currency,await currencyPolicy(pool));
    return row;
  }
  app.get<{Params:Params;Querystring:Query}>(path,{schema:{params,querystring},config},async request=>{
    const {revision,configuration}=await lookup(request.params.slug,request.query.currency);
    return {revision,...publicConfiguration(configuration)};
  });
  app.post<{Params:Params;Querystring:Query;Body:Selection}>(path+'/estimate',{schema:{params,querystring,body},bodyLimit:8192,config},async request=>{
    const {revision,configuration}=await lookup(request.params.slug,request.query.currency);
    return {revision,...estimateTourPricing(configuration,request.body)};
  });
}
