import {tripCenter} from './trip-center.ts';
import { linkConsultation } from './customer-link.ts';
import {chatStreams} from './chat-stream.ts';
import {readCookie} from '../customer/security.ts';
import {booking,bookings} from './bookings.ts';
import {quotations} from './quotations.ts';
import {createHash,randomUUID} from 'node:crypto';
import type {FastifyInstance,FastifyRequest} from 'fastify';
import type {Pool,PoolClient} from 'pg';
import sharp from 'sharp';
import {prepareMedia} from '../catalog/media-storage.ts';
import {transaction} from '../../database/pool.ts';
import {ApiError} from '../../shared/errors.ts';
import {customerIdForLead,customerOrigin,requireBrowserOrigin} from '../customer/security.ts';
import {lockedLead,scopedCte,actorParams,summary,summaryColumns,maskedJoin} from '../admin-leads/store.ts';
import {requireLeadPrincipal} from '../admin-leads/policy.ts';
import type {LeadRoute} from '../admin-leads/routes.ts';

function guestHash(r:FastifyRequest){
 const token=r.headers.cookie?.match(/(?:^|;\s*)__Host-sezchat=([\w-]{43})(?:;|$)/)?.[1];
 if(!token)return;
 return createHash('sha256').update(token).digest('hex');
}
const body={type:'object',additionalProperties:false,properties:{
 action:{type:'string',enum:['watch','trips','booking','bookings','quotes','DRAFT','SENT','VIEWED','CHANGE_REQUESTED','ACCEPTED','CANCELLED','list','sync','send','file','template','remove','remind']},
 owner:{type:'string',maxLength:64},revision:{type:'string',maxLength:36},version:{type:'integer',minimum:1},quote:{type:'object',additionalProperties:true},
 ref:{type:'string',maxLength:60},op:{type:'string',format:'uuid'},kind:{type:'string',enum:['text','image','pdf','kakao','contact']},
 content:{type:'string',maxLength:3000},file:{type:'string',maxLength:1398104},label:{type:'string',maxLength:60},
 before:{type:'string',pattern:'^[0-9]{1,18}$'},seen:{type:'string',pattern:'^[0-9]{1,18}$'},typing:{type:'boolean'}
},required:['action']};
type Input={action:string;owner?:string;revision?:string;version?:number;quote?:unknown;ref?:string;op?:string;kind?:string;content?:string;file?:string;label?:string;before?:string;seen?:string;typing?:boolean};
// Specialized intake functions may return a previous receipt. Only link a new
// conversation inserted by this transaction, never a supplied public reference.
export async function linkNewInquiry(db:PoolClient,ref:string,customer:string,accounts:Pool|undefined){
 const fresh=await db.query(`SELECT l.id FROM superez_leads.leads l JOIN superez_leads.chat c ON c.lead_id=l.id
 WHERE l.public_reference=$1 AND c.xmin::text=pg_current_xact_id()::xid::text AND c.guest_hash IS NULL`,[ref]);
 if(fresh.rowCount) return linkConsultation(db,fresh.rows[0].id,customer);
 {
  // The intake role can insert links but has no permission to read account history.
  const owned=await accounts?.query(`SELECT 1 FROM superez_customer.consultations a JOIN superez_leads.leads l ON l.id=a.lead_id WHERE l.public_reference=$1 AND a.customer_id=$2`,[ref,customer]);
  if(!owned?.rowCount)throw new ApiError(409,'IDEMPOTENCY_CONFLICT');
 }
}

function invalid():never{throw new ApiError(422,'INVALID_CHAT_MESSAGE')}
const denied=():never=>{throw new ApiError(404,'LEAD_NOT_FOUND')};
const budget=new Map<string,number[]>();
function limit(key:string,max:number){
 const now=Date.now();
 if(budget.size>4096)for(const [k,v] of budget)if(v.at(-1)!<now-60000)budget.delete(k);
 const times=(budget.get(key)||[]).filter(x=>x>now-60000);
 if(times.length>=max||budget.size>8192)throw new ApiError(429,'RATE_LIMITED');
 times.push(now);budget.set(key,times);
}
async function attachment(b:Input){
 if(!b.file||!['pdf','image'].includes(b.kind||''))return invalid();
 const data=Buffer.from(b.file,'base64');
 if(data.length>1048576||!data.length)return invalid();
 if(b.kind==='pdf'){
  if(!data.subarray(0,5).equals(Buffer.from('%PDF-'))||!data.subarray(-1024).includes('%%EOF')||/\/(JavaScript|JS|OpenAction|Launch|EmbeddedFile|RichMedia)\b/i.test(data.toString('latin1')))return invalid();
  return data;
 }
 try{
  const upload=await prepareMedia(b.content||'image',b.file);
  if(!upload.mime.startsWith('image/'))return invalid();
  const image=sharp(upload.safe,{limitInputPixels:16000000});
  if(!['jpeg','png','webp'].includes((await image.metadata()).format||''))return invalid();
  const clean=await image.rotate().resize(1600,1600,{fit:'inside',withoutEnlargement:true}).jpeg({quality:80}).toBuffer();
  if(clean.length<=1048576)return clean;
 }catch{ /* Reject malformed or oversized images. */ }
 return invalid();
}
function recovery(owner:string,ref:string){
 const key=createHash('sha256').update(JSON.stringify(['chat-outbox',owner,ref])).digest('hex');
 return {key,tag:createHash('sha256').update(key).digest('hex')};
}
async function conversation(db:PoolClient,id:string,status:string,b:Input,owner:string,staff?:string,finance=false,enabled=false,catalog?:Pool){
 const mine=staff?'staff':'customer',other=staff?'customer':'staff';
 const text=b.content?.trim()||'';
 if(text.includes('\0'))invalid();
 const {rows:[chat]}=await db.query('SELECT *,CASE WHEN $2 THEN superez_leads.chat_agent(lead_id) END AS agent_name FROM superez_leads.chat WHERE lead_id=$1 FOR UPDATE',[id,['sync','send','template','remove','remind'].includes(b.action)]);
 if(!chat)return denied();
 const session=recovery(owner,id);
 if(b.owner&&b.owner!==session.tag)throw new ApiError(401,'SESSION_CHANGED');
 const changed=()=>db.query("SELECT pg_notify('sez_chat',$1)",[id]);
 if(['SENT','VIEWED','CHANGE_REQUESTED','ACCEPTED','CANCELLED','template','remove','remind'].includes(b.action)||b.action==='booking'&&b.quote)await changed();
 if(b.action==='booking'){
  if(!enabled)return denied();
  limit((staff||id)+':booking:'+id,100);
  if(status==='CLOSED'&&b.quote)throw new ApiError(409,'CHAT_CLOSED');
  return booking(db,id,b,staff,finance,catalog);
 }
 if(['quotes','DRAFT','SENT','VIEWED','CHANGE_REQUESTED','ACCEPTED','CANCELLED'].includes(b.action)){
  if(!b.ref)invalid();
  limit((staff||id)+':quote:'+id,60);
  if(status==='CLOSED'&&!['quotes','VIEWED'].includes(b.action))throw new ApiError(409,'QUOTATION_CONFLICT');
  return {quotations:await quotations(db,id,b,staff,finance,enabled,catalog)};
 }
 if(b.action==='file'){
  const {rows:[file]}=await db.query("SELECT encode(attachment,'base64') AS file FROM superez_leads.chat_messages WHERE lead_id=$1 AND id=$2 AND kind IN ('pdf','image')",[id,b.before]);
  return file||denied();
 }
 if(b.action==='send'){
  if(status==='CLOSED')throw new ApiError(409,'CHAT_CLOSED');
  if(!text||!b.op||!b.kind||(!staff&&b.kind==='contact')||(staff&&b.kind==='kakao')||(b.kind==='kakao'&&!/^[a-zA-Z0-9._-]{2,30}$/.test(text)))invalid();
  limit((staff||id)+':send',40);
  const data=['image','pdf'].includes(b.kind)?await attachment(b):null;
  const result=await db.query(`INSERT INTO superez_leads.chat_messages(lead_id,op,staff,kind,content,attachment)
   VALUES($1,$2,$3,$4,$5,$6) ON CONFLICT DO NOTHING RETURNING id`,[id,b.op,staff,b.kind,text,data]);
  if(!result.rowCount){
   const same=await db.query('SELECT 1 FROM superez_leads.chat_messages WHERE lead_id=$1 AND op=$2 AND staff IS NOT DISTINCT FROM $3 AND kind=$4 AND content=$5 AND attachment IS NOT DISTINCT FROM $6',[id,b.op,staff,b.kind,text,data]);
   if(!same.rowCount)throw new ApiError(409,'IDEMPOTENCY_CONFLICT');
  }
 }else if(staff&&b.action==='remind'){
  if(text&&!Number.isFinite(Date.parse(text)))invalid();
  await db.query('UPDATE superez_leads.chat SET reminder=$2 WHERE lead_id=$1',[id,text||null]);
  chat.reminder=text||null;
 }else if(staff&&b.label&&b.action==='template'&&text){
  await db.query('INSERT INTO superez_leads.chat_templates(staff,label,content) VALUES($1,$2,$3) ON CONFLICT(staff,label) DO UPDATE SET content=excluded.content',[staff,b.label,text]);
 }else if(staff&&b.label&&b.action==='remove'){
  await db.query('DELETE FROM superez_leads.chat_templates WHERE staff=$1 AND label=$2',[staff,b.label]);
 }else if(b.action!=='sync')invalid();
 if((b.seen&&BigInt(b.seen)>BigInt(chat[mine+'_seen']))||b.typing||b.action==='send'){
  await db.query(`UPDATE superez_leads.chat SET ${mine}_seen=greatest(${mine}_seen, (SELECT id FROM superez_leads.chat_messages WHERE lead_id=$1 AND id=$2 AND ($4 OR kind<>'contact'))),
   ${mine}_typing=CASE WHEN $3 THEN now()+interval '3 seconds' END WHERE lead_id=$1 RETURNING pg_notify('sez_chat',lead_id::text)`,[id,b.seen,b.typing===true,!!staff]);
 }
 const messages=await db.query(`SELECT id,staff IS NOT NULL AS admin,sent,kind,content FROM superez_leads.chat_messages WHERE lead_id=$1 AND ($2 OR kind<>'contact') AND ($3::bigint IS NULL OR id<$3) ORDER BY id DESC LIMIT 40`,[id,!!staff,b.before]);
 return {...(b.action==='sync'?{recovery:session}:{}),messages:messages.rows.reverse(),status,agent:chat.agent_name,
 typing:chat[other+'_typing']>new Date(),seen:chat[other+'_seen'],
 ...(staff?{reminder:chat.reminder,templates:(await db.query('SELECT label,content FROM superez_leads.chat_templates WHERE staff=$1 ORDER BY label',[staff])).rows}:{})};
}

export function registerChat(app:FastifyInstance,pool:Pool,accounts:Pool,enabled=false){
 const watch=chatStreams(app,pool);
 app.post('/api/v1/customer/chat',{bodyLimit:1450000,config:{rateLimit:{max:480,timeWindow:60000}},schema:{body}},async(r,reply)=>{
  reply.header('cache-control','private, no-store');
  requireBrowserOrigin(r,customerOrigin(r));
  const customer=await customerIdForLead(accounts,r);
  const guest=customer?undefined:guestHash(r),b=r.body as Input;
  const ids=customer?(await accounts.query('SELECT lead_id FROM superez_customer.consultations WHERE customer_id=$1',[customer])).rows.map(x=>x.lead_id):[];
  if(b.action==='trips'){
   if(!customer&&!guest)return {quotes:[],bookings:[]};
   return transaction(pool,db=>tripCenter(db,guest,ids,enabled));
  }
  if(b.action==='watch'){
   const rows=await pool.query('SELECT lead_id AS id FROM superez_leads.chat WHERE (guest_hash=$1 AND expires_at>now()) OR lead_id=ANY($2::uuid[])',[guest,ids]);
   return watch(reply,rows.rows);
  }
  return transaction(pool,async db=>{
   const rows=await db.query(`SELECT l.id,l.public_reference AS ref,l.status,l.destination_id AS destination,
    (SELECT count(*)::integer FROM superez_leads.chat_messages m WHERE m.lead_id=l.id AND m.staff IS NOT NULL AND m.kind<>'contact' AND m.id>c.customer_seen) AS unread
    FROM superez_leads.chat c JOIN superez_leads.leads l ON l.id=c.lead_id
    WHERE ((c.guest_hash=$1 AND c.expires_at>now()) OR l.id=ANY($2::uuid[])) AND ($3::text IS NULL OR l.public_reference=$3)
    ORDER BY l.received_at DESC LIMIT $4`,[guest,ids,['list','bookings'].includes(b.action)?null:b.ref||'',b.action==='bookings'?null:100]);
   if(b.action==='bookings'&&enabled)return bookings(db,rows.rows,false);
   if(b.action==='list')return {items:rows.rows.map(({ref,destination,status,unread})=>({ref,destination,status,unread}))};
   const lead=rows.rows[0];if(!lead)return denied();
   const response=await conversation(db,lead.id,lead.status,b,customer?readCookie(r)!:guest!,undefined,false,enabled);
   // The conversation lock and the enclosing transaction cover both events.
   if(enabled && b.action==='ACCEPTED' && b.op && b.version){
    const existing=await booking(db,lead.id,{version:b.version});
    if(!existing.detail.booking){
     const {rows:[party]}=await db.query('SELECT * FROM superez_leads.booking_party($1,$2,$3)',[lead.id,guest,customer]);
     if(!party) return denied();
     const currency=(b.quote as {currency?:unknown}|undefined)?.currency??'KRW';
     if(currency!=='VND'&&currency!=='KRW')return invalid();
     await booking(db,lead.id,{version:b.version,revision:b.op,op:randomUUID(),quote:{...party,command:'CREATE',currency}});
    }
   }
   if('detail' in response&&response.detail&&!response.detail.booking){
    response.detail.defaults=(await db.query('SELECT * FROM superez_leads.booking_party($1,$2,$3)',[lead.id,guest,customer])).rows[0];
   }
   return {...response,destination:lead.destination};
  });
 });
}
export function registerStaffChat(app:FastifyInstance,route:LeadRoute,pool:Pool,enabled=false,catalog?:Pool){
 const response={200:{type:'object',additionalProperties:true}};
 const watch=chatStreams(app,pool);
 route('GET','/chat/stream',{}, {},async(_r,reply,p)=>{
  requireLeadPrincipal(p);limit(p.id,480);
  const rows=await pool.query(scopedCte+' SELECT id FROM scoped',actorParams(p));
  return watch(reply,rows.rows);
 });
 route('POST','/chat',{body},response,async(r,reply,p)=>{
  reply.header('cache-control','private, no-store');
  requireLeadPrincipal(p);limit(p.id,480);
  const b=r.body as Input;
  return transaction(pool,async db=>{
   if(b.action==='bookings'&&enabled){
    const leads=await db.query(`${scopedCte} SELECT ${summaryColumns},l.departure_date,l.updated_at,
      q.content AS quote,m.sent AS recent FROM scoped l ${maskedJoin}
      LEFT JOIN LATERAL (SELECT content FROM superez_leads.chat_messages WHERE lead_id=l.id AND kind='quotation' ORDER BY id DESC LIMIT 1) q ON true
      LEFT JOIN LATERAL (SELECT sent FROM superez_leads.chat_messages WHERE lead_id=l.id ORDER BY id DESC LIMIT 1) m ON true
      ORDER BY greatest(l.updated_at,m.sent) DESC,l.id`,actorParams(p));
    const trips=leads.rows.map(row=>({...summary(row),date:row.departure_date,updated:row.recent||row.updated_at,
      quote:row.quote?JSON.parse(row.quote).state:undefined}));
    const data=await bookings(db,leads.rows.map(l=>({...l,ref:l.public_reference,destination:l.destination_id})),true,true,p.role==='ADMIN');
    return {...data,trips};
   }
   if(b.action==='list'){
    const items=await db.query(`${scopedCte}
      SELECT s.id,s.public_reference AS ref,s.status,s.destination_id AS destination,c.reminder,count(*) FILTER(WHERE m.staff IS NULL AND m.id>c.staff_seen)::integer AS unread
      FROM scoped s JOIN superez_leads.chat c ON c.lead_id=s.id LEFT JOIN superez_leads.chat_messages m ON m.lead_id=s.id
      GROUP BY s.id,s.public_reference,s.status,s.destination_id,s.received_at,c.reminder ORDER BY unread DESC,coalesce(max(m.sent),s.received_at) DESC,s.id LIMIT 100`,actorParams(p));
    return {items:items.rows};
   }
   if(!b.ref||!/^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(b.ref))return denied();
   const lead=await lockedLead(db,p,b.ref,'chat');
   return conversation(db,b.ref,lead.status,b,p.sessionDigest,p.id,p.role==='ADMIN',enabled,catalog);
  });
 });
}
