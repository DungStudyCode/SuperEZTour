import { transaction } from '../../database/pool.ts';
import {customerIdForLead} from '../customer/security.ts';
import { guestHash,linkNewInquiry } from './chat.ts';
import {isValidCalendarDate} from '@superez/contracts';
import type { FastifyInstance } from 'fastify';
import type { Pool } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import { requireBrowserOrigin } from '../customer/security.ts';

interface StayQuote {
  locale: 'ko'|'vi';
  name: string;
  email: string;
  roomId: string|null;
  adults: number;
  children: number;
  notes: string;
  consent: true;
  version: string;
  checkIn?:string; checkOut?:string;
  attempt: string;
}

const uuid = {type:'string', pattern:'^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$'};
const fields = {
  locale:{enum:['ko','vi']}, name:{type:'string',minLength:1,maxLength:100},
  email:{type:'string',maxLength:254,pattern:'^[^\\s@]+@[^\\s@]+[.][^\\s@]+$'},
  roomId:{anyOf:[uuid,{type:'null'}]}, adults:{type:'integer',minimum:1,maximum:99},
  children:{type:'integer',minimum:0,maximum:99}, notes:{type:'string',maxLength:500},
  consent:{const:true},version:{const:'stay-quote-v1'},attempt:uuid,
};

export function registerStayQuotes(app:FastifyInstance,pool:Pool,quoteOrigins:ReadonlySet<string>,accounts?:Pool) {
  app.post<{Body:StayQuote;Params:{slug:string}}>('/api/v1/catalog/products/:slug/stay-quote',{
    bodyLimit:4096,
    config:{rateLimit:{max:5,timeWindow:60000}},
    schema:{
      params:{type:'object',required:['slug'],properties:{slug:{type:'string',pattern:'^[a-z][a-z0-9-]{0,79}$'}}},
      body:{type:'object',additionalProperties:false,required:Object.keys(fields),properties:{...fields,checkIn:{type:"string",maxLength:10},checkOut:{type:"string",maxLength:10}}},
    },
    onRequest:async request=>{
      const origin=request.headers.origin;
      if(!origin||!quoteOrigins.has(origin))throw new ApiError(403,'INVALID_ORIGIN');
      requireBrowserOrigin(request,origin);
    },
  },async (request,reply)=>{
    const b=request.body;
    if((b.checkIn!==undefined||b.checkOut!==undefined)&&
      (!b.checkIn||!b.checkOut||!isValidCalendarDate(b.checkIn)||!isValidCalendarDate(b.checkOut)||b.checkIn>=b.checkOut))
      throw new ApiError(422,'VALIDATION_FAILED');
    if(!b.name.trim()||/\p{Cc}/u.test(b.name+b.email)||b.notes.includes('\0'))throw new ApiError(422,'VALIDATION_FAILED');
    try {
      return await transaction(pool,async db=>{
      const customer=accounts?await customerIdForLead(accounts,request):undefined;
      await db.query("SELECT set_config('superez.chat_guest',$1,true)",[customer?'':guestHash(request,reply)]);
      const {rows:[row]}=await db.query<{reference:string|null}>(
        'SELECT superez_catalog.request_stay_quote($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) AS reference',
        [request.params.slug,b.roomId,b.locale,b.name.trim(),b.email.trim(),b.adults,b.children,b.notes.trim(),b.version,b.attempt,b.checkIn??null,b.checkOut??null]);
      if(!row?.reference)throw new ApiError(409,'INQUIRY_UNAVAILABLE');
      await linkNewInquiry(db,row.reference,customer);return {reference:row.reference};
      });
    } catch(error) {
      if((error as {code?:string}).code==='22023')throw new ApiError(409,'IDEMPOTENCY_CONFLICT');
      throw error;
    }
  });
}
