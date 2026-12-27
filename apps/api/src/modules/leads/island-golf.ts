import {customerIdForLead} from '../customer/security.ts';
import { guestHash,linkNewInquiry } from './chat.ts';
import type { FastifyInstance } from 'fastify';
import type { Pool } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import { transaction } from '../../database/pool.ts';
import { requireBrowserOrigin } from '../customer/security.ts';
import { myTripSchema, snapshotMyTrip, type MyTripRequest } from './my-trip.ts';

interface GolfInquiry {
  locale:'ko'|'vi'; name:string; email:string; consent:true; version:string;
  attempt:string; trip:MyTripRequest;
}

export function registerIslandGolfInquiries(app:FastifyInstance,pool:Pool,quoteOrigins:ReadonlySet<string>,accounts?:Pool) {
  const properties={
    locale:{enum:['ko','vi']},name:{type:'string',minLength:1,maxLength:100},
    email:{type:'string',maxLength:254,pattern:'^[^\\s@]+@[^\\s@]+[.][^\\s@]+$'},
    consent:{const:true},version:{const:'golf-quote-v1'},trip:myTripSchema,
    attempt:{type:'string',pattern:'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'},
  };
  app.post<{Body:GolfInquiry;Params:{slug:string}}>('/api/v1/catalog/products/:slug/golf-quote',{
    bodyLimit:8192,config:{rateLimit:{max:5,timeWindow:60000}},
    schema:{
      params:{type:'object',required:['slug'],properties:{slug:{type:'string',pattern:'^[a-z][a-z0-9-]{0,79}$'}}},
      body:{type:'object',additionalProperties:false,required:Object.keys(properties),properties},
    },
    onRequest:async request=>{
      const origin=request.headers.origin;
      if(!origin||!quoteOrigins.has(origin))throw new ApiError(403,'INVALID_ORIGIN');
      requireBrowserOrigin(request,origin);
    },
  },async (request,reply)=>{
    const {slug}=request.params;
    const {trip,locale,name,email,version,attempt}=request.body;
    const [item]=trip.items;
    if(!name.trim()||/\p{Cc}/u.test(name+email)||trip.requestKind!=='SERVICES'||trip.items.length!==1||
       trip.destinationIds.length!==1||item?.categoryId!=='golf'||item.destinationId!=='phu-quoc'||
       !item.estimate?.displayCurrency||item.estimate.marketVersion===undefined||item.estimate.rateRevision===undefined||
       !item.configuration.packageId||JSON.stringify(item.configuration).includes('\\u0000'))throw new ApiError(422,'VALIDATION_FAILED');
    try {
      return await transaction(pool,async db=>{
      const customer=accounts?await customerIdForLead(accounts,request):undefined;
      await db.query("SELECT set_config('superez.chat_guest',$1,true)",[customer?'':guestHash(request,reply)]);
        const snap=await snapshotMyTrip(db,trip,'phu-quoc',new Date(),'/marketplace/products/'+slug,locale);
        if(!snap.items[0]?.golf)throw new ApiError(422,'INVALID_CONFIGURATION');
        const {rows:[row]}=await db.query<{reference:string|null}>(
          'SELECT superez_catalog.request_island_golf($1,$2,$3,$4,$5,$6,$7) AS reference',
          [slug,locale,name.trim(),email.trim(),JSON.stringify(snap),version,attempt]);
        if(!row?.reference)throw new ApiError(409,'INQUIRY_UNAVAILABLE');
        await linkNewInquiry(db,row.reference,customer);return {reference:row.reference};
      });
    } catch(error) {
      if((error as {code?:string}).code==='22023')throw new ApiError(409,'IDEMPOTENCY_CONFLICT');
      throw error;
    }
  });
}
