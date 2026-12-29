import type {Pool,PoolClient} from 'pg';
import {ApiError} from '../../shared/errors.ts';

type Input={action:string;op?:string;revision?:string;version?:number;quote?:unknown;content?:string};
type Obj=Record<string,unknown>;
function invalid():never{throw new ApiError(422,'INVALID_QUOTATION')}
function conflict():never{throw new ApiError(409,'QUOTATION_CONFLICT')}
function obj(v:unknown):Obj{
 if(!v||typeof v!=='object'||Array.isArray(v))invalid();
 return v as Obj;
}
function str(v:unknown,max=250){
 if(v==null)return '';
 if(typeof v!=='string'||v.length>max||v.includes('\0'))invalid();
 return v.trim();
}
function amount(v:unknown,max=1e12){
 if(typeof v!=='number'||!Number.isSafeInteger(v)||v<0||v>max)invalid();
 return v;
}
function date(v:unknown){
 const s=str(v,10);
 if(s&&(!/^\d{4}-\d\d-\d\d$/.test(s)||!Number.isFinite(Date.parse(s))||new Date(s).toISOString().slice(0,10)!==s))invalid();
 return s;
}
export function calculateQuote(raw:unknown,publish:boolean,finance:boolean){
 const q=obj(raw),expires=date(q.expires);
 if(!Array.isArray(q.lines)||q.lines.length>(q.plan?180:40))invalid();
 if(publish&&(!q.lines.length||!expires||Date.parse(expires+'T23:59:59+07:00')<=Date.now()))invalid();
 const currency=str(q.currency,3);
 if(currency&&currency!=='KRW'&&currency!=='VND')invalid();
 const useK=currency!=='VND',useV=currency!=='KRW';
 const plan=q.plan==null?undefined:obj(q.plan);
 const tour=plan?.tour===true,deposit=amount(plan?.deposit??0,100);
 const days=amount(plan?.days??1,365),start=date(plan?.start);
 if(!days||publish&&tour&&!start)invalid();
 const slots=new Map<string,string[][]>();
 const costs:{krw:number;vnd:number}[]=[];
 const lines=q.lines.map((value,index)=>{
  const l=obj(value),qty=amount(l.qty,10000),ko=str(l.ko),vi=str(l.vi);
  const mode=str(l.mode,10);
  if(mode&&mode!=='manual'&&mode!=='catalog')invalid();
  const input=obj(l.usage??{}),usage:Record<string,string>={};
  for(const key of ['guests','players','holes','route','time','duration','language','scope','rooms','cabin','pickup','ticket','treatment','nights','upgrades','units','room','ages','adults','children','hotel','departure','package']){
   if(input[key]!=null)usage[key]=str(input[key],300);
  }
  for(const key of Object.keys(input))if(/^tier-[\w-]{1,80}$/.test(key))usage[key]=str(input[key],5);
  const billing=str(l.billing,12)||'extra';
  if(!['extra','included','free'].includes(billing)||tour&&!index&&billing!=='extra')invalid();
  const paid=billing==='extra',day=amount(l.day??0,days-1);
  const from=str(l.from,5),to=str(l.to,5);
  const when=plan&&start&&l.day!=null?new Date(Date.parse(start)+day*86400000).toISOString().slice(0,10):date(l.date);
  if(publish&&(from||to)){
   if(!when||![from,to].every(x=>/^([01]\d|2[0-3]):[0-5]\d$/.test(x))||from>=to)invalid();
   const seen=slots.get(when)||[];
   if(seen.some(([a,b])=>from<b&&to>a))invalid();
   slots.set(when,[...seen,[from,to]]);
  }
  const krw=paid&&useK?amount(l.krw):0,vnd=paid&&useV?amount(l.vnd):0,extraK=paid&&useK?amount(l.extraK):0,extraV=paid&&useV?amount(l.extraV):0;
  if(publish&&(!qty||!ko||!vi||paid&&((useK&&!krw)||(useV&&!vnd))))invalid();
  const image=str(l.image,512);
  if(image&&(!/^\/(?:assets|media|api\/v1\/catalog\/media)\/[\w./%-]+$/.test(image)||image.includes('..')||image.includes('%')))invalid();
  if(finance)costs.push({krw:amount(l.costK??0),vnd:amount(l.costV??0)});
  return {...(mode?{mode}:{}),...(Object.keys(usage).length?{usage}:{}),...(!publish&&currency?{manualK:amount(l.manualK??0),manualV:amount(l.manualV??0)}:{}),ko,vi,qty,krw,vnd,extraK,extraV,image,productId:str(l.productId),code:str(l.code),category:str(l.category),
   revision:str(l.revision),...(plan?{slug:str(l.slug,80),packageId:str(l.packageId),billing,from,to,...(l.day!=null?{day}:{})}:{}),date:when,end:tour&&!index&&start?new Date(Date.parse(start)+(days-1)*86400000).toISOString().slice(0,10):date(l.end),option:str(l.option,4000),optionKo:str(l.optionKo,4000),
   sumK:amount(qty*krw+extraK,1e14),sumV:amount(qty*vnd+extraV,1e14)};
 });
 if(lines.some(l=>l.date&&l.end&&l.end<l.date))invalid();
 const discountK=useK?amount(q.discountK):0,discountV=useV?amount(q.discountV):0;
 const totalK=amount(lines.reduce((a,l)=>a+l.sumK,0)-discountK,4e15);
 const totalV=amount(lines.reduce((a,l)=>a+l.sumV,0)-discountV,4e15);
 if(publish&&!tour&&plan&&lines.some(l=>l.category==="private-tours"&&!l.productId))invalid();
 if(publish&&tour&&(!lines[0]?.productId||!lines[0].revision||lines[0].date!==start))invalid();
 const pair=(value:unknown)=>{
  const text=obj(value??{});
  return {vi:str(text.vi,4000),ko:str(text.ko,4000)};
 };
 const depositK=Math.round(totalK*deposit/100),depositV=Math.round(totalV*deposit/100);
 if(publish&&currency&&(useK?!totalK:!totalV))invalid();
 const snapshot={...(currency?{currency}:{}),...(plan?{plan:{tour,start,days,deposit,bundle:plan.bundle===true,depositK,depositV,balanceK:totalK-depositK,balanceV:totalV-depositV,
  destination:pair(plan.destination),included:pair(plan.included),excluded:pair(plan.excluded),
  ...(plan.adults!=null?{adults:amount(plan.adults,1000),children:amount(plan.children??0,1000)}:{})}}:{}),lines,expires,totalK,totalV,discountK,discountV,title:str(q.title),termsKo:str(q.termsKo,2000),termsVi:str(q.termsVi,2000)};
 const costK=costs.reduce((s,c)=>s+c.krw,0),costV=costs.reduce((s,c)=>s+c.vnd,0);
 return {snapshot,internal:finance?{costs,costK,costV,profitK:totalK-costK,profitV:totalV-costV,note:str(q.note,2000)}:undefined};
}

export async function quotations(db:PoolClient,id:string,b:Input,staff?:string,finance=false,enabled=false,catalog?:Pool){
 await db.query("SELECT set_config('superez.quote_lead',$1,true),set_config('superez.quote_staff',$2,true),set_config('superez.quote_finance',$3,true)",[id,staff?'yes':'no',finance?'yes':'no']);
 const load=async()=>{
  const {rows}=await db.query(`SELECT DISTINCT ON (e.version) e.version,e.state,e.feedback,e.op,
      sent.snapshot,sent.created_at
    FROM superez_leads.quotation_events e JOIN superez_leads.quotation_events sent
      ON sent.lead_id=e.lead_id AND sent.version=e.version AND sent.state='SENT'
    WHERE e.lead_id=$1 AND e.state<>'DRAFT' ORDER BY e.version DESC,e.id DESC`,[id]);
  const latest=rows[0]?.version??0;
  const versions=[];
  for(const row of rows){
   const terminal=['ACCEPTED','CANCELLED'].includes(row.state);
   const state=terminal?row.state:row.version<latest?'SUPERSEDED':Date.parse(row.snapshot.expires+'T23:59:59+07:00')<=Date.now()?'EXPIRED':row.state;
   if(!staff&&row.snapshot.plan?.bundle){
    row.snapshot.lines=row.snapshot.lines.map((l:Obj)=>({...l,krw:0,vnd:0,sumK:0,sumV:0,extraK:0,extraV:0}));
   }
   const quote=row.snapshot;
   if(quote.plan){
    quote.plan.balanceK=quote.totalK-quote.plan.depositK;
    quote.plan.balanceV=quote.totalV-quote.plan.depositV;
   }
   versions.push({version:row.version,state,feedback:row.feedback,at:row.created_at,snapshot:row.snapshot,revision:row.op});
  }
  const draft=staff?(await db.query("SELECT snapshot,op FROM superez_leads.quotation_events WHERE lead_id=$1 AND version=$2 AND state='DRAFT' ORDER BY id DESC LIMIT 1",[id,latest+1])).rows[0]:undefined;
  const revision=draft?.op||versions[0]?.revision||'';
  const internal=finance?(await db.query(`SELECT details FROM superez_leads.quotation_events e LEFT JOIN superez_leads.quotation_internal i USING(lead_id,op)
   WHERE lead_id=$1 AND state IN ('SENT','DRAFT') ORDER BY e.id DESC LIMIT 1`,[id])).rows[0]?.details:undefined;
  let replaceable=false;
  if(enabled&&versions[0]?.state==='ACCEPTED'){
   await db.query("SELECT set_config('superez.booking_scope',$1,true)",[id]);
   const last=await db.query("SELECT snapshot->>'status' AS status FROM superez_leads.booking_events WHERE lead_id=$1 AND version=$2 ORDER BY seq DESC LIMIT 1",[id,latest]);
   replaceable=last.rows[0]?.status==='REQUOTE';
  }
  const ages=staff&&b.action==='quotes'?(await db.query("SELECT preferences->'quoteAges' AS ages FROM superez_leads.leads WHERE id=$1",[id])).rows[0]?.ages:undefined;
  return {ages,versions,revision,bookingEnabled:enabled,replaceable,draft:draft?.snapshot,internal,finance};
 };
 const current=await load();
 if(b.action==='quotes')return current;
 if(!b.op)invalid();
 const latest=current.versions[0],next=(latest?.version??0)+1;
 const state=b.action;
 const writing=['DRAFT','SENT'].includes(state);
 if(staff?!writing&&state!=='CANCELLED':!['VIEWED','CHANGE_REQUESTED','ACCEPTED'].includes(state))throw new ApiError(403,'PERMISSION_DENIED');
 const version=writing?next:latest?.version;
 const feedback=state==='CHANGE_REQUESTED'?str(b.content,1500):null;
 if(state==='CHANGE_REQUESTED'&&!feedback)invalid();
 const prior=await db.query('SELECT state,actor,version,feedback FROM superez_leads.quotation_events WHERE lead_id=$1 AND op=$2',[id,b.op]);
 if(prior.rowCount){
  const recorded=prior.rows[0];
  if(recorded.state!==state||recorded.actor!==(staff??null)||recorded.version!==b.version||recorded.feedback!==feedback)conflict();
  if(writing){
   if(state==='DRAFT'&&current.revision!==b.op)conflict();
   const retry=calculateQuote(b.quote,state==='SENT',finance);
   const same=await db.query('SELECT 1 FROM superez_leads.quotation_events WHERE lead_id=$1 AND op=$2 AND snapshot=$3::jsonb',[id,b.op,retry.snapshot]);
   if(!same.rowCount)conflict();
   if(finance){
    const sameInternal=await db.query('SELECT 1 FROM superez_leads.quotation_internal WHERE lead_id=$1 AND op=$2 AND details=$3::jsonb',[id,b.op,retry.internal]);
    if(!sameInternal.rowCount)conflict();
   }
  }
  return current;
 }
 if(latest?.state==='ACCEPTED'&&!current.replaceable)conflict();
 if(writing){
  if(b.revision!==current.revision||b.version!==next)conflict();
 }else if(!latest||b.version!==latest.version||b.revision!==latest.revision||
   !(state==='VIEWED'?['SENT']:state==='CANCELLED'?['SENT','VIEWED','CHANGE_REQUESTED']:['SENT','VIEWED']).includes(latest.state))conflict();
 if(state==='ACCEPTED'&&latest?.snapshot.currency&&obj(b.quote).currency!==latest.snapshot.currency)invalid();
 const result=writing?calculateQuote(b.quote,state==='SENT',finance):undefined;
 if(state==='SENT'&&result?.snapshot.plan){
  const {rows:[lead]}=await db.query("SELECT preferences ? 'privateTour' AND NOT preferences ? 'myTrip' AS requires_tour FROM superez_leads.leads WHERE id=$1",[id]);
  if(lead?.requires_tour&&!result.snapshot.plan.tour)invalid();
  if(!result.snapshot.currency&&(!result.snapshot.totalK||!result.snapshot.totalV))invalid();
 }
 if(state==='SENT'&&result?.snapshot.plan?.tour){
  const base=result.snapshot.lines[0];
  const found=await catalog?.query("SELECT 1 FROM superez_catalog.published_products WHERE id::text=$1 AND revision::text=$2 AND category_id='private-tours' AND NOT illustrative AND sales_status IN ('open','inquiry')",[base.productId,base.revision]);
  if(!found?.rowCount)conflict();
 }
 await db.query('INSERT INTO superez_leads.quotation_events(lead_id,op,version,actor,state,snapshot,feedback) VALUES($1,$2,$3,$4,$5,$6,$7)',[id,b.op,version,staff,state,result?.snapshot,feedback]);
 if(result?.internal)await db.query('INSERT INTO superez_leads.quotation_internal VALUES($1,$2,$3)',[id,b.op,result.internal]);
 if(state!=='DRAFT')await db.query("INSERT INTO superez_leads.chat_messages(lead_id,op,staff,kind,content) VALUES($1,$2,$3,'quotation',$4)",[id,b.op,staff,JSON.stringify({version,state,feedback,currency:result?.snapshot.currency,totalK:result?.snapshot.totalK,totalV:result?.snapshot.totalV})]);
 return load();
}
