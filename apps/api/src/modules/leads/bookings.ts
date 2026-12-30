import {transferFor} from './bookingTransfer.ts';
import {randomUUID,createHash} from 'node:crypto';
import {readCourse} from '../catalog/golf.ts';
import {estimateDaily,readDailyTour} from '../catalog/daily-tour.ts';
import {currencyPolicy} from '../catalog/currency.ts';
import {marketCategory} from '@superez/contracts/marketplace';
import type {Pool,PoolClient} from 'pg';
import type {Booking,Detail,ItemState,SupplierCheck} from '../../../../../packages/contracts/booking.d.ts';
import {etag} from '../admin-leads/policy.ts';
import {ApiError} from '../../shared/errors.ts';

type Fields=Record<string,unknown>;
type Quote={currency?:string;plan?:{depositK:number;depositV:number};title?:string;totalK:number;totalV:number;expires:string;lines:{usage?:Record<string,string>;packageId?:string;category:string;productId?:string;revision?:string;date?:string;end?:string}[]};
type Input={op?:string;version?:number;revision?:string;quote?:unknown;kind?:string};
function reject():never{throw new ApiError(422,'INVALID_BOOKING')}
function stale():never{throw new ApiError(409,'BOOKING_CONFLICT')}
function deny():never{throw new ApiError(403,'PERMISSION_DENIED')}
function str(v:unknown,max=200,required=false){
 if(v===undefined&&!required)return '';
 if(typeof v!=='string'||v.length>max||v.includes('\0')||(required&&!v.trim()))reject();
 return v.trim();
}
function amount(v:unknown,max=1e14,min=1){
 if(typeof v!=='number'||!Number.isSafeInteger(v)||v>max||v<min)reject();
 return v;
}
function future(v:unknown,now:number){
 const s=str(v,40,true);
 if(!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(s)||!(Date.parse(s)>now)||new Date(s).toISOString()!==s)reject();
 return s;
}
function validHold(b:Booking,until:number){
 return b.items.every(x=>x.state==='BOOKED'||x.state==='AVAILABLE'||(x.state==='HELD'&&Date.parse(x.hold)>until));
}
function expired(b:Booking,now:number){
 return b.status==='DEPOSIT'&&b.paid<b.deposit&&Date.parse(b.due)<=now;
}
type Private=Record<string,SupplierCheck>;
export function transition(old:Booking|undefined,internal:Private,q:Quote,version:number,kind:string,d:Fields,staff:boolean,finance:boolean,now:number){
 if(!staff&&!['CREATE','PARTY','REPORT','CANCEL_REQUEST'].includes(kind))deny();
 if(staff&&['CREATE','PARTY','REPORT','CANCEL_REQUEST'].includes(kind))deny();
 if(kind==='CREATE'){
  if(old||Date.parse(q.expires+'T23:59:59+07:00')<=now)stale();
  const currency=d.currency;
  if(currency!=='KRW'&&currency!=='VND'||q.currency&&q.currency!==currency)reject();
  const id=randomUUID();
  return {id,title:q.title||'',code:'BK-'+id.replaceAll('-','').slice(0,16).toUpperCase(),version,currency,
    party:{name:str(d.name,100,true),contact:str(d.contact,254,true),adults:amount(d.adults,999),children:amount(d.children,999,0),
     members:str(d.members,3000),flight:str(d.flight,60),arrival:str(d.arrival,60),notes:str(d.notes,2000)},
    status:'CHECKING',items:q.lines.map((line,index)=>({
      id:randomUUID(),line:index,productId:line.productId||'',revision:line.revision||'',
      category:line.category,date:line.date||'',state:'CHECKING',hold:''
    })),
    total:currency==='KRW'?q.totalK:q.totalV,paid:0,deposit:(currency==='KRW'?q.plan?.depositK:q.plan?.depositV)??0,due:'',payments:[]} satisfies Booking;
 }
 if(!old||old.status==='COMPLETED')stale();
 const b=structuredClone(old);
 const open=b.status==='CHECKING'||b.status==='ISSUE';
 const active=!['CANCEL_REQUESTED','CANCELLED','EXPIRED','REQUOTE'].includes(b.status);
 const receiving=['DEPOSIT','CONFIRMED','VOUCHER'].includes(b.status);
 const late=expired(b,now);
 switch(kind){
 case 'PARTY':
  if(!open)stale();
  if(d.arrival&&!Number.isFinite(Date.parse(str(d.arrival,60))))reject();
  b.party={...b.party,members:str(d.members,3000),flight:str(d.flight,60),arrival:str(d.arrival,60),notes:str(d.notes,2000)};
  break;
 case 'GUIDE':{
  if(b.status!=='CONFIRMED'||b.paid<b.deposit||!b.paid)stale();
  b.guideSkipped=d.skip==='yes';
  const photo=str(d.photo,500),phone=str(d.phone,40),time=str(d.meetingTime,5);
  if(photo&&!/^\/(?:assets|media|api\/v1\/catalog\/media)\/[a-zA-Z0-9_/-]+\.(?:png|jpe?g|webp|avif)$/i.test(photo))reject();
  if(phone&&!/^\+?[0-9 ()-]{6,39}$/.test(phone))reject();
  if(time&&!/^([01]\d|2[0-3]):[0-5]\d$/.test(time))reject();
  b.guide=b.guideSkipped?undefined:{name:str(d.guide,100,true),contact:str(d.contact,254,true),phone,photo,kakao:str(d.kakao,80)};
  b.meeting={time,place:str(d.place,240),vehicle:str(d.vehicle,180),note:str(d.meetingNote,800)};
  break;
 }
 case 'DEPART':
  if(b.status!=='VOUCHER'||b.departed||b.paid<b.deposit)stale();
  if(q.lines.length&&q.lines.every(x=>x.date&&x.date>new Date(now+7*3600000).toISOString().slice(0,10)))stale();
  b.departed=new Date(now).toISOString();
  break;
 case 'ITEM':{
  const x=b.items.find(i=>i.id===d.item),state=str(d.state) as ItemState;
  if(!x||!active||!['CHECKING','AVAILABLE','HELD','UNAVAILABLE','BOOKED'].includes(state))reject();
  if(!open&&state!=='BOOKED'&&state!=='UNAVAILABLE')stale();
  if(!open&&b.status==='VOUCHER')stale();
  const prior=internal[x.id];
  internal[x.id]={supplier:str(d.supplier,160,state!=='CHECKING'),reference:str(d.reference,100,['HELD','BOOKED'].includes(state)),
    note:str(d.note,1200),cost:finance?amount(d.cost??0,1e14,0):prior?.cost};
  x.state=state;x.hold=state==='HELD'?future(d.hold,now):'';
  if(state==='UNAVAILABLE'||open)b.status=b.items.some(i=>i.state==='UNAVAILABLE')?'ISSUE':'CHECKING';
  break;
 }
 case 'DEPOSIT':{
  if(!open||b.report)stale();
  const due=future(d.due,now);
  if(!validHold(b,Date.parse(due)))reject();
  if(d.percent&&d.amount)reject();
  const value=d.percent?Number((BigInt(b.total)*BigInt(amount(d.percent,100))+99n)/100n):amount(d.amount,b.total);
  b.deposit=value;b.due=due;b.status='DEPOSIT';break;
 }
 case 'REPORT':
  if(!receiving||late||b.report||!validHold(b,now))stale();
  b.report={amount:amount(d.amount,b.total-b.paid),ref:str(d.ref,90,true),proof:str(d.proof,24)};
  break;
 case 'REJECT':
  if(!finance)deny();
  if(!b.report)stale();
  b.reason=str(d.reason,300,true);delete b.report;break;
 case 'RECEIVE':
 case 'REVERSE':{
  if(!finance)deny();
  const reversal=kind==='REVERSE';
  if(!reversal&&(!receiving||late||!validHold(b,now)))stale();
  const original=b.payments.find(x=>x.id===d.reverse);
  if(reversal&&(!original||original.reverse||b.payments.some(x=>x.reverse===original.id)))stale();
  const ref=str(d.ref,90,true).toUpperCase();
  if(!/^[\p{L}\d._/-]{3,90}$/u.test(ref))reject();
  const value=reversal?-original!.amount:amount(d.amount,b.total-b.paid);
  if(!reversal&&b.report&&(value!==b.report.amount||ref!==b.report.ref.toUpperCase()))reject();
  b.payments.push({id:randomUUID(),at:new Date(now).toISOString(),amount:value,ref,reverse:reversal?original!.id:undefined});
  b.paid+=value;
  if(!reversal)delete b.report;
  else{
   b.reason=str(d.reason,300,true);
   if(b.paid<b.deposit&&['CONFIRMED','VOUCHER'].includes(b.status)){b.status='DEPOSIT';delete b.meeting;delete b.guide;delete b.guideSkipped;delete b.departed;delete b.voucher}
  }
  break;
 }
 case 'CONFIRM':
  if(b.status!=='DEPOSIT'||b.paid<b.deposit||!b.items.every(x=>x.state==='BOOKED'))stale();
  b.status='CONFIRMED';break;
 case 'COMPLETE':
  if(b.status!=='VOUCHER'||!b.departed||b.paid!==b.total||b.report||q.lines.some(x=>(x.end||x.date||"")>new Date(now+7*3600000).toISOString().slice(0,10)))stale();
  b.status='COMPLETED';break;
 case 'VOUCHER':
  if(b.status!=='CONFIRMED'||(!b.guide&&!b.guideSkipped))stale();
  b.status='VOUCHER';b.voucher=new Date(now).toISOString();break;
 case 'CANCEL_REQUEST':
  if(!active)stale();
  b.reason=str(d.reason,300,true);b.status='CANCEL_REQUESTED';break;
 case 'CANCEL':
  if(!active&&b.status!=='CANCEL_REQUESTED'||b.paid||b.report)stale();
  b.reason=str(d.reason,300,true);b.status='CANCELLED';break;
 case 'EXPIRE':
  if(!late||b.paid||b.report)stale();
  b.status='EXPIRED';break;
 case 'REQUOTE':
  if(!active||b.paid||b.report||b.voucher||b.departed)stale();
  b.reason=str(d.reason,300,true);b.status='REQUOTE';break;
 default:reject();
 }
 return b;
}
// Called only after the session/assignment check and FOR UPDATE on the conversation.
// An agreed amount is not evidence that inventory can serve this party.
async function verifyQuotedCapacity(pool:Pool|undefined,q:Quote,b:Booking,itemId:unknown){
 const item=b.items.find(x=>x.id===itemId);
 if(!q.currency||!item?.productId)return;
 if(!pool)stale();
 const line=q.lines[item.line],use=line.usage??{};
 const {rows:[product]}=await pool.query(`SELECT slug,category_id AS "categoryId",service_format AS "serviceFormat",
 styles,revision,min_guests,max_guests,content FROM superez_catalog.published_products
 WHERE id::text=$1 AND revision::text=$2 AND NOT illustrative AND sales_status IN ('open','inquiry')`,[item.productId,item.revision]);
 if(!product)stale();
 const category=marketCategory(product);
 const daily=readDailyTour(product.content);
 const tiers=Object.fromEntries(Object.entries(use).filter(([key])=>key.startsWith('tier-')).map(([key,n])=>[key.slice(5),Number(n)]));
 const group=category==='golf'?Number(use.players):daily?Object.values(tiers).reduce((a,n)=>a+n,0):
  category==='private-tours'?Number(use.adults??b.party.adults)+Number(use.children??b.party.children):
  Number(use.guests||(['cruises','attraction-tickets'].includes(category)?use.units:null)||b.party.adults+b.party.children);
 if(!Number.isSafeInteger(group)||group<1||group<(product.min_guests??1)||group>(product.max_guests??Infinity))reject();
 if(!line.date)reject();
 if(category==='private-tours'&&!daily){
  const children=Number(use.children??b.party.children);
  const ages=use.ages?.split(',')??[];
  if(!Number.isInteger(children)||children<0||group<=children)reject();
  if(children>0){
   const {rows:[pricing]}=await pool.query("SELECT configuration FROM superez_catalog.public_private_tour_pricing WHERE slug=$1 AND revision=$2",[product.slug,product.revision]);
   const config=pricing?.configuration;
   const sameRate=config&&config.mode!=='quote-only'&&!(config.childRules??[]).length;
   if(!sameRate&&(ages.length!==children||ages.some(x=>!/^\d{1,2}$/.test(x)||Number(x)>17)))reject();
  }
 }
 if(category==='golf'){
  const course=readCourse(product.content);
  if(!line.date||!use.time||!course||Number(use.holes)!==course.facts.holes||!course.packages.some(p=>p.key===line.packageId))reject();
 }
 if(category==='accommodation'&&(!line.date||!line.end||line.end<=line.date||!use.room||!(Number(use.rooms)>0)))reject();
 if(category==='honeymoon'&&(!line.packageId||group!==2||b.party.children))reject();
 if(category==='private-transport'&&(!use.route||!use.time))reject();
 if(category==='local-guides'&&(!use.language||!use.time||!use.scope))reject();
 if(category==='spa-wellness'&&(!use.time||!(Number(use.duration)>0)))reject();
 if(daily){
  if(daily.transferEnabled&&!use.pickup)reject();
  estimateDaily(daily,{currency:q.currency,serviceDate:line.date,tierCounts:tiers,pickupZoneId:use.pickup||null,hotel:use.hotel||''},product.revision,await currencyPolicy(pool));
 }
}
export async function booking(db:PoolClient,id:string,input:Input,staff?:string,finance=false,catalog?:Pool){
 const v=input.version;if(!v)reject();
 await db.query(`SELECT set_config('superez.booking_scope',$1,true),set_config('superez.booking_write',$1,true),
 set_config('superez.booking_staff',$2,true),set_config('superez.quote_lead',$1,true)`,[id,staff?'yes':'no']);
 const {rows:[accepted]}=await db.query(`SELECT a.op,s.snapshot FROM superez_leads.quotation_events a
 JOIN superez_leads.quotation_events s USING(lead_id,version)
 WHERE a.lead_id=$1 AND a.version=$2 AND a.state='ACCEPTED' AND s.state='SENT'`,[id,v]);
 if(!accepted)stale();
 const {rows:[last]}=await db.query('SELECT op,snapshot FROM superez_leads.booking_events WHERE lead_id=$1 AND version=$2 ORDER BY seq DESC LIMIT 1',[id,v]);
 let current:Booking|undefined=last?.snapshot;
 const internal:Private=staff?(await db.query(`SELECT details FROM superez_leads.booking_internal i JOIN superez_leads.booking_events e USING(lead_id,op)
 WHERE e.lead_id=$1 AND version=$2 ORDER BY seq DESC LIMIT 1`,[id,v])).rows[0]?.details||{}:{};
 const d=(input.quote||{}) as Fields,kind=str(d.command,25),op=input.op;
 let revision=last?.op||accepted.op;
 if(kind){
  if(!op)reject();
  const key=createHash('sha256').update(JSON.stringify([v,d,staff])).digest('hex');
  const prior=await db.query('SELECT fingerprint FROM superez_leads.booking_events WHERE lead_id=$1 AND op=$2',[id,op]);
  if(prior.rowCount){if(prior.rows[0].fingerprint!==key)stale()}
  else{
   if(revision!==input.revision)stale();
   if(kind==='REPORT'&&(!current||!transferFor(current,revision)?.options.some(x=>x.ref===d.ref&&x.amount===d.amount)))stale();
   const b:Booking=transition(current,internal,accepted.snapshot,v,kind,d,!!staff,finance,Date.now());
   if(kind==='ITEM'&&['AVAILABLE','HELD','BOOKED'].includes(String(d.state)))await verifyQuotedCapacity(catalog,accepted.snapshot,b,d.item);
   if(b.report?.proof&&kind==='REPORT'){
    if(!/^\d{1,18}$/.test(b.report.proof)||!(await db.query("SELECT 1 FROM superez_leads.chat_messages WHERE lead_id=$1 AND id=$2 AND staff IS NULL AND kind IN ('pdf','image')",[id,b.report.proof])).rowCount)reject();
   }
   const receipt=['RECEIVE','REVERSE'].includes(kind)?b.payments.at(-1)?.ref:null;
   const inserted=await db.query(`INSERT INTO superez_leads.booking_events
    (lead_id,accepted_op,booking_id,code,version,op,actor,kind,snapshot,fingerprint,transaction_ref)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT DO NOTHING`,
    [id,accepted.op,b.id,b.code,v,op,staff,kind,b,key,receipt]);
   if(!inserted.rowCount)stale();
   if(staff)await db.query('INSERT INTO superez_leads.booking_internal VALUES($1,$2,$3)',[id,op,internal]);
   await db.query("INSERT INTO superez_leads.chat_messages(lead_id,op,staff,kind,content) VALUES($1,$2,$3,'booking',$4)",[id,op,staff,JSON.stringify({version:v,code:b.code,kind,status:b.status})]);
   revision=op;current=b;
  }
 }
 const detail:Detail={transfer:!staff&&current?transferFor(current,revision):undefined,booking:current,revision,finance,history:(await db.query('SELECT at,kind FROM superez_leads.booking_events WHERE lead_id=$1 AND version=$2 ORDER BY seq DESC',[id,v])).rows};

 if(staff){
  if(finance&&current&&current.items.every(x=>(internal[x.id]?.cost??0)>0))detail.profit=current.total-Object.values(internal).reduce((s,x)=>s+(x.cost||0),0);
  if(!finance)for(const item of Object.values(internal))delete item.cost;
  detail.internal=internal;
 }
 return {detail};
}

export async function bookings(db:PoolClient,leads:{id:string;ref:string;destination:string;assignee_id?:string;record_version?:number}[],admin:boolean,includeDeposit=false,finance=false){
 const ids=leads.map(x=>x.id);
 await db.query("SELECT set_config('superez.booking_scope',$1,true)",[ids.join(',')]);
 const {rows}=await db.query(`WITH latest AS (
 SELECT DISTINCT ON (lead_id,version) lead_id,version,code,snapshot,at FROM superez_leads.booking_events
 WHERE lead_id=ANY($1::uuid[]) ORDER BY lead_id,version,seq DESC)
 SELECT *,superez_leads.chat_agent(lead_id) AS agent FROM latest ORDER BY at DESC`,[ids]);
 const index=new Map(leads.map(l=>[l.id,l]));
 const result=[];
 for(const r of rows){
  const l=index.get(r.lead_id)!;
  const b:Booking=r.snapshot;
  const balance=['CANCELLED','REQUOTE','EXPIRED'].includes(b.status)?0:b.total-b.paid;
  result.push({...(admin?{assignee:l.assignee_id,tag:etag(l.record_version!)}:{}),
    ...(admin||includeDeposit?{departed:b.departed,guideAssigned:admin?!!b.guide||b.guideSkipped:!!b.guide}:{}),
    ...(admin&&finance?{transactions:b.payments,completedAt:b.status==='COMPLETED'?r.at:undefined}:{}),
    ...(includeDeposit?{deposit:b.deposit}:{}),ready:b.items.filter(i=>i.state==='BOOKED'||i.state==='AVAILABLE'||i.state==='HELD'&&Date.parse(i.hold)>Date.now()).length,balance,reported:!!b.report,overdue:expired(b,Date.now()),code:b.code,status:b.status,total:b.total,paid:b.paid,version:b.version,currency:b.currency,ref:admin?l.id:l.ref,lead:l.ref,
    destination:l.destination,agent:r.agent||'',updated:r.at,name:b.party.name,guests:b.party.adults+b.party.children,due:b.due,
    count:b.items.length,title:b.title,categories:b.items.map(x=>x.category),
    date:b.items.map(x=>x.date).filter(Boolean).sort()[0]||''});
 }
 return {bookings:result};
}
