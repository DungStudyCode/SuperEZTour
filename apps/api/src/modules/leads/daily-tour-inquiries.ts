import {customerIdForLead} from '../customer/security.ts';
import { guestHash,linkNewInquiry } from './chat.ts';
import type {FastifyInstance} from 'fastify';
import type {Pool} from 'pg';
import {ApiError} from '../../shared/errors.ts';
import {transaction} from '../../database/pool.ts';
import {requireBrowserOrigin} from '../customer/security.ts';
import {myTripSchema,snapshotMyTrip,type MyTripRequest} from './my-trip.ts';

export function registerDailyInquiries(app:FastifyInstance,pool:Pool,quoteOrigins:ReadonlySet<string>,accounts?:Pool){
  const properties={locale:{enum:['ko','vi']},name:{type:'string',minLength:1,maxLength:100},email:{type:'string',maxLength:254,pattern:'^[^\\s@]+@[^\\s@]+[.][^\\s@]+$'},
    consent:{const:true},version:{const:'daily-tour-quote-v1'},trip:myTripSchema,attempt:{type:'string',pattern:'^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$'}};
  app.post<{Params:{slug:string};Body:{locale:'ko'|'vi';name:string;email:string;version:string;trip:MyTripRequest;attempt:string}}>('/api/v1/catalog/products/:slug/daily-quote',{
    bodyLimit:16384,config:{rateLimit:{max:5,timeWindow:60000}},schema:{params:{type:'object',required:['slug'],properties:{slug:{type:'string',pattern:'^[a-z][a-z0-9-]{0,79}$'}}},body:{type:'object',additionalProperties:false,required:Object.keys(properties),properties}},
    onRequest:async request=>{const origin=request.headers.origin;if(!origin||!quoteOrigins.has(origin))throw new ApiError(403,'INVALID_ORIGIN');requireBrowserOrigin(request,origin!)}
  },async (request,reply)=>{
    const b=request.body,item=b.trip.items[0];
    if(!b.name.trim()||/\p{Cc}/u.test(b.name+b.email)||b.trip.items.length!==1||b.trip.destinationIds.length!==1||!item?.configuration.tierCounts||!item.configuration.estimateToken)throw new ApiError(422,'VALIDATION_FAILED');
    try{return await transaction(pool,async db=>{
      const customer=accounts?await customerIdForLead(accounts,request):undefined;
      await db.query("SELECT set_config('superez.chat_guest',$1,true)",[customer?'':guestHash(request,reply)]);
      const snap=await snapshotMyTrip(db,b.trip,item.destinationId,new Date(),'/marketplace/products/'+request.params.slug,b.locale);
      if(!snap.items[0]?.dailyTour)throw new ApiError(422,'INVALID_CONFIGURATION');
      const {rows:[row]}=await db.query('SELECT superez_catalog.request_daily_tour($1,$2,$3,$4,$5,$6,$7) AS reference',
        [request.params.slug,b.locale,b.name.trim(),b.email.trim(),JSON.stringify(snap),b.version,b.attempt]);
      if(!row?.reference)throw new ApiError(409,'INQUIRY_UNAVAILABLE');await linkNewInquiry(db,row.reference,customer);return {reference:row.reference};
    })}catch(e){if((e as {code?:string}).code==='22023')throw new ApiError(409,'IDEMPOTENCY_CONFLICT');throw e}
  });
}
