import { readFileSync } from 'node:fs';
import { randomUUID } from 'node:crypto';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Pool, PoolClient } from 'pg';
import { transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import { lockSecurity } from '../admin/store.ts';
import type { Principal } from './policy.ts';
import { checkVersion,dateWindow,decodeCursor,encodeCursor,etag,leadStates,requireLeadPrincipal,safeText } from './policy.ts';
import { activity,actorParams,auditLead,detail,detailColumns,detailJoin,eventDto,lockedLead,maskedJoin,mutationDto,
  noteDto,scopedCte,stamp,summary,summaryColumns } from './store.ts';
import type { Row } from './store.ts';
import { enqueueNotification } from '../notifications/worker.ts';

const schema=JSON.parse(readFileSync(new URL(import.meta.resolve('@superez/contracts/admin/v1/lead-schemas.json')),'utf8'));
type Method='GET'|'POST'|'PATCH';
type Input=Record<string,string|undefined>;
export type LeadRoute=(method:Method,url:string,input:Record<string,unknown>,response:Record<number,unknown>,
  handler:(req:FastifyRequest,rep:FastifyReply,principal:Principal)=>Promise<unknown>)=>void;
const params={params:schema.id};
const leadId=(r:FastifyRequest)=>(r.params as {leadId:string}).leadId;
const body=(r:FastifyRequest)=>r.body as Record<string,string|undefined>;
const query=(r:FastifyRequest)=>r.query as Input;
const scopeKey=(p:Principal,values:unknown)=>JSON.stringify([p.id,p.role,values]);

export function registerManagedLeadRoutes(route:LeadRoute,pool:Pool,key:Buffer,customerPool?:Pool,catalogPool:Pool=pool) {
  const buckets=new Map<string,{count:number,until:number}>();
  function disclosureLimit(actor:string,id:string) {
    const now=Date.now();
    for(const [k,v] of buckets) if(v.until<=now)buckets.delete(k);
    const rules=[['actor:'+actor,30],['pair:'+actor+':'+id,5],['lead:'+id,15]] as const;
    if(buckets.size>=4096||rules.some(([k,n])=>(buckets.get(k)?.count??0)>=n))throw new ApiError(429,'DISCLOSURE_RATE_LIMITED');
    for(const [k] of rules){const value=buckets.get(k);if(value)value.count++;else buckets.set(k,{count:1,until:now+60000});}
  }
  function write<T>(p:Principal,id:string,onlyAdmin:boolean,action:(db:PoolClient,l:Row)=>Promise<T>){
    requireLeadPrincipal(p,onlyAdmin);
    return transaction(pool,async db=>{
      await lockSecurity(db);
      const l=await lockedLead(db,p,id);
      return action(db,l);
    });
  }
  route('GET','/leads',{querystring:schema.listQuery},{200:schema.list},async (r,_reply,p)=>{
    requireLeadPrincipal(p);
    const q=query(r);
    const direction=q.sort==='oldest'?'ASC':'DESC', comparison=direction==='ASC'?'>':'<';
    const size=Number(q.limit??25);
    const assigned=q.assignee??'all';
    if(p.role!=='ADMIN'&&(assigned==='unassigned'||(q.assigneeId&&q.assigneeId!==p.id)))throw new ApiError(403,'PERMISSION_DENIED');
    if(q.assigneeId&&assigned==='unassigned')throw new ApiError(422,'INVALID_ASSIGNMENT_FILTER');
    const {start,end}=dateWindow(q.from,q.to);
    const scope=scopeKey(p,['list',q.tier,q.status,q.destination,q.reference,q.from,q.to,assigned,q.assigneeId,direction]);
    const after=decodeCursor(key,scope,q.cursor);
    // The CRM connection has no catalog grants. Resolve the exact code through the catalog pool.
    const productId=q.reference?(await catalogPool.query('SELECT id FROM superez_catalog.products WHERE lower(product_code)=lower($1)',[q.reference])).rows[0]?.id:null;
    const {rows}=await pool.query(`${scopedCte}
      SELECT ${summaryColumns},l.source,l.departure_date::text AS trip_date,
        superez_leads.chat_agent(l.id) AS agent,
        l.preferences->'privateTour' AS tour,l.preferences->'myTrip'->'items' AS services
      FROM scoped l ${maskedJoin}
      WHERE ($5::text IS NULL OR l.status=$5) AND ($6::text IS NULL OR l.destination_id=$6)
        AND ($7::text IS NULL OR l.public_reference=$7 OR EXISTS (
          SELECT 1 FROM jsonb_array_elements(
            coalesce(l.preferences->'myTrip'->'items','[]'::jsonb) ||
            jsonb_build_array(l.preferences->'privateTour')) item
          WHERE item->>'productId'=$15::text OR lower(item->>'productCode')=lower($7)))
        AND ($8::timestamptz IS NULL OR (l.received_at >= $8 AND l.received_at < $9))
        AND ($10='all' OR ($10='mine' AND l.assignee_id=$1) OR ($10='unassigned' AND l.assignee_id IS NULL)
          OR ($10='overdue' AND l.status<>'CLOSED' AND EXISTS
            (SELECT FROM superez_leads.chat WHERE lead_id=l.id AND reminder<now())))
        AND ($11::timestamptz IS NULL OR (l.received_at,l.id) ${comparison} ($11,$12::uuid))
        AND ($14::uuid IS NULL OR l.assignee_id=$14)
        AND ($16::text IS NULL OR l.preferences->>'desiredTier'=$16
          OR l.preferences->'privateTour'->>'actualTier'=$16
          OR EXISTS (SELECT 1 FROM jsonb_array_elements(coalesce(l.preferences->'myTrip'->'items','[]'::jsonb)) it WHERE it->>'actualTier'=$16))
      ORDER BY l.received_at ${direction},l.id ${direction} LIMIT $13`,
    [...actorParams(p),q.status??null,q.destination??null,q.reference??null,start,end,assigned,after?.stamp??null,after?.id??null,size+1,q.assigneeId??null,productId??null,q.tier??null]);
    const last=rows[size-1];
    const {rows:[counts]}=await pool.query(scopedCte+`
      SELECT count(*)::int AS total,count(*) FILTER(WHERE assignee_id IS NULL)::int AS available,
        count(*) FILTER(WHERE assignee_id=$1)::int AS mine,
        count(*) FILTER(WHERE status<>'CLOSED' AND c.reminder<now())::int AS late
      FROM scoped s LEFT JOIN superez_leads.chat c ON c.lead_id=s.id`,actorParams(p));
    return {counts:[counts.total,counts.available,counts.mine,counts.late],items:rows.slice(0,size).map(l=>{
      const prices=l.tour?[{amount:l.tour.total,currency:l.tour.currency}]:
        Array.isArray(l.services)?l.services.map((i:{estimate?:unknown})=>i.estimate):[];
      const complete=prices.length&&prices.every((v:{amount:number;currency:string})=>
        v&&Number.isSafeInteger(v.amount)&&v.currency===prices[0].currency&&['KRW','VND'].includes(v.currency));
      const estimate=complete?prices.reduce((sum:bigint,v:{amount:number})=>sum+BigInt(v.amount),0n).toLocaleString('en-US')+' '+prices[0].currency:'';
      return {...summary(l),estimate,agent:l.agent||'',tripDate:l.trip_date||'',source:l.source};
    }),nextCursor:rows.length>size?encodeCursor(key,scope,{stamp:last.received_at,id:last.id}):null};
  });
  route('GET','/leads/:leadId',params,{200:schema.detail},async (r,_reply,p)=>{
    requireLeadPrincipal(p);
    const {rows:[l]}=await pool.query(`${scopedCte} SELECT ${detailColumns} FROM scoped l ${detailJoin} WHERE l.id=$5`,
      [...actorParams(p),leadId(r)]);
    if(!l)throw new ApiError(404,'LEAD_NOT_FOUND');
    const stay=l.preferences?.accommodation;
    const products=[stay,l.preferences?.privateTour,...(l.preferences?.myTrip?.items??[])].filter(item=>item?.productId&&!item.productCode);
    if(products.length){
      const {rows}=await catalogPool.query('SELECT id,product_code,category_id,revision,product_tier,name_vi,name_ko FROM superez_catalog.products WHERE id::text=ANY($1::text[])',[products.map(item=>item.productId)]);
      // A stay inquiry records identity and revision. Never project later edits into an old inquiry.
      const match=rows.find(row=>row.id===stay?.productId && row.category_id==='accommodation' && Number(row.revision)===stay.revision);
      if(match)l.stayDetails={name:l.locale==='ko'?match.name_ko:match.name_vi,productTier:match.product_tier};
      const codes=new Map(rows.map(row=>[row.id,row.product_code]));
      for(const item of products)if(codes.has(item.productId))item.productCode=codes.get(item.productId);
    }
    if(customerPool&&p.role==='ADMIN') {
      const {rows:[relation]}=await customerPool.query('SELECT customer_id FROM superez_customer.consultations WHERE lead_id=$1',[leadId(r)]);
      if(relation)return {...detail(l,p),customerId:relation.customer_id};
    }
    return detail(l,p);
  });

  for (const [suffix,isSpecial] of [['contact-reveal',false],['special-requests-reveal',true]] as const){
    route('POST','/leads/:leadId/'+suffix,{...params,body:isSpecial?schema.special:schema.reveal},{200:schema.revealed},async(r,_reply,p)=>{
      requireLeadPrincipal(p);
      const id=leadId(r),input=body(r),field=isSpecial?'SPECIAL_REQUESTS':input.field!;
      const explanation=safeText(input.explanation,500,input.reasonCode==='OTHER');
      const value=await write(p,id,false,async db=>{
        disclosureLimit(p.id,id);
        const {rows:[data]}=await db.query(`SELECT CASE WHEN $2='FULL_NAME' THEN customer_name
          WHEN $2='PHONE' AND contact_method='phone' THEN contact_value
          WHEN $2='EMAIL' AND contact_method='email' THEN contact_value
          WHEN $2='SPECIAL_REQUESTS' THEN special_requests END AS value FROM superez_leads.lead_private WHERE lead_id=$1`,[id,field]);
        if(!data?.value)throw new ApiError(404,'DISCLOSURE_FIELD_NOT_FOUND');
        await auditLead(db,p,id,r.id,isSpecial?'SPECIAL_REQUESTS_REVEALED':'CONTACT_REVEALED',input.reasonCode!,field,explanation);
        return data.value;
      });
      return {field,value};
    });
  }

  const mutations=[
    ['PATCH','assignment',schema.assignment,true],['PATCH','status',schema.status,false],
    ['POST','close',schema.close,false],['POST','reopen',schema.reopen,true],
  ] as const;
  for(const [method,op,requestSchema,admin] of mutations){
    route(method,'/leads/:leadId/'+op,{...params,body:requestSchema},{200:schema.mutation},async(r,rep,p)=>{
      const id=leadId(r),input=body(r);
      const saved=await write(p,id,admin,async(db,l)=>{
        checkVersion(r.headers['if-match'],l.record_version);
        if(op==='assignment'){
          if(l.status==='CLOSED')throw new ApiError(409,'LEAD_CLOSED');
          const assign=input.assigneeId??null;
          if(assign===l.assignee_id)return l;
          if(assign){
            const {rows:[target]}=await db.query("SELECT id FROM superez_admin.employees WHERE id=$1 AND status='ACTIVE' AND role='CONSULTANT'",[assign]);
            if(!target)throw new ApiError(409,'INVALID_ASSIGNEE');
          }
          const row=(await db.query(`UPDATE superez_leads.leads SET assignee_id=$2,record_version=record_version+1,updated_at=clock_timestamp()
            WHERE id=$1 RETURNING id,status,assignee_id,record_version,closure_reason,updated_at`,[id,assign])).rows[0];
          await activity(db,p,id,'LEAD_ASSIGNMENT_CHANGED',null,null,{oldAssigneeId:l.assignee_id,assigneeId:assign});
          await auditLead(db,p,id,r.id,'LEAD_ASSIGNMENT_CHANGED');
          await enqueueNotification(db,id,row.record_version,'lead.assignment.v1',p.id,l.assignee_id,assign);
          return row;
        }
        const previous=l.status;
        let next=input.status;
        let code=input.reasonCode??null;
        let explanation:string|null=null;
        let event='LEAD_STATUS_CHANGED';
        if(op==='status'){
          if(next===previous)return l;
          if(previous==='CLOSED'||leadStates.indexOf(next as typeof leadStates[number])!==leadStates.indexOf(previous)+1)
            throw new ApiError(409,'INVALID_STATUS_TRANSITION');
        }else if(op==='close'){
          if(previous==='CLOSED')throw new ApiError(409,'LEAD_CLOSED');
          next='CLOSED';event='LEAD_CLOSED';
          explanation=safeText(input.explanation,500,code==='OTHER');
        }else{
          if(previous!=='CLOSED'||!l.closure_previous_status||l.closure_previous_status==='CLOSED')
            throw new ApiError(409,'REOPEN_HISTORY_UNAVAILABLE');
          next=l.closure_previous_status;event='LEAD_REOPENED';code='ADMIN_REOPEN';
          explanation=safeText(input.reason,500,true);
        }
        const row=(await db.query(`UPDATE superez_leads.leads SET status=$2,closure_reason=CASE WHEN $2='CLOSED' THEN $3 ELSE NULL END,
          closure_previous_status=CASE WHEN $2='CLOSED' THEN $4 ELSE NULL END,
          closed_at=CASE WHEN $2='CLOSED' THEN clock_timestamp() ELSE NULL END,closed_by=CASE WHEN $2='CLOSED' THEN $5::uuid ELSE NULL END,
          closure_explanation=CASE WHEN $2='CLOSED' THEN $6 ELSE NULL END,record_version=record_version+1,updated_at=clock_timestamp()
          WHERE id=$1 RETURNING id,status,assignee_id,record_version,closure_reason,updated_at`,[id,next,code,previous,p.id,explanation])).rows[0];
        await activity(db,p,id,event,previous,next,{reasonCode:code});
        await auditLead(db,p,id,r.id,event,code,null,explanation);
        await enqueueNotification(db,id,row.record_version,'lead.'+op+'.v1',p.id,null,l.assignee_id);
        return row;
      });
      rep.header('ETag',etag(saved.record_version));
      return mutationDto(saved);
    });
  }

  route('POST','/leads/:leadId/notes',{...params,body:schema.newNote},{200:schema.note,201:schema.note},async(r,rep,p)=>{
    const id=leadId(r),input=body(r),content=safeText(input.body,2000,true);
    const result=await write(p,id,false,async(db,l)=>{
      const {rows:[existing]}=await db.query('SELECT id,author_id,body,created_at FROM superez_admin.lead_notes WHERE lead_id=$1 AND author_id=$2 AND operation_id=$3',[id,p.id,input.operationId]);
      if(existing){
        if(existing.body!==content)throw new ApiError(409,'NOTE_OPERATION_CONFLICT');
        return {row:existing,created:false};
      }
      if(l.status==='CLOSED')throw new ApiError(409,'LEAD_CLOSED');
      const {rows:[row]}=await db.query(`INSERT INTO superez_admin.lead_notes(id,lead_id,author_id,operation_id,body)
        VALUES($1,$2,$3,$4,$5) RETURNING id,author_id,body,created_at`,[randomUUID(),id,p.id,input.operationId,content]);
      await activity(db,p,id,'LEAD_NOTE_CREATED');
      await auditLead(db,p,id,r.id,'LEAD_NOTE_CREATED');
      return {row,created:true};
    });
    return rep.code(result.created?201:200).send(noteDto(result.row));
  });

  for(const notes of [true,false]){
    const suffix=notes?'notes':'activity';
    route('GET','/leads/:leadId/'+suffix,{...params,querystring:schema.childQuery},{200:schema[suffix]},async(r,_reply,p)=>{
      requireLeadPrincipal(p);
      const id=leadId(r),q=query(r),size=Number(q.limit??25);
      const scope=scopeKey(p,[suffix,id]),after=decodeCursor(key,scope,q.cursor);
      const table=notes?'superez_admin.lead_notes':'superez_leads.lead_activity';
      const columns=notes?'t.id,t.author_id,t.body':'t.id::text AS id,t.event_type,t.actor_id,t.from_status,t.to_status,t.metadata';
      const {rows}=await pool.query(`${scopedCte} SELECT n.* FROM scoped l LEFT JOIN LATERAL
        (SELECT ${columns},${stamp('t.created_at')} AS created_at FROM ${table} t
          WHERE t.lead_id=l.id AND ($6::timestamptz IS NULL OR (t.created_at,t.id)<($6,$7::${notes?'uuid':'bigint'}))
          ORDER BY t.created_at DESC,t.id DESC LIMIT $8) n ON true WHERE l.id=$5`,
        [...actorParams(p),id,after?.stamp??null,after?.id??null,size+1]);
      if(!rows.length)throw new ApiError(404,'LEAD_NOT_FOUND');
      const items=rows.filter(n=>n.id),last=items[size-1];
      return {items:items.slice(0,size).map(item=>notes?noteDto(item):eventDto(item)),nextCursor:items.length>size?encodeCursor(key,scope,{stamp:last.created_at,id:last.id}):null};
    });
  }
  route('GET','/dashboard/summary',{querystring:schema.dashboardQuery},{200:schema.dashboard},async(r,_reply,p)=>{
    requireLeadPrincipal(p);
    const q=query(r),{from,to,start,end}=dateWindow(q.from,q.to,true);
    const {rows:[row]}=await pool.query(`${scopedCte}, cohort AS (
      SELECT * FROM scoped WHERE received_at >= $5 AND received_at < $6),
      recent AS (SELECT ${summaryColumns} FROM cohort l ${maskedJoin} ORDER BY l.received_at DESC,l.id DESC LIMIT 10)
      SELECT ${stamp('statement_timestamp()')} AS as_of,
        (SELECT count(*)::int FROM cohort) AS total,
        (SELECT count(*)::int FROM cohort WHERE assignee_id IS NULL) AS unassigned,
        (SELECT json_object_agg(status,n) FROM (SELECT status,count(*)::int AS n FROM cohort GROUP BY status) counts) AS counts,
        (SELECT json_agg(recent) FROM recent) AS recent`,[...actorParams(p),start,end]);
    return {asOf:row.as_of,timezone:'Asia/Seoul',from,to,fromUtc:start!.toISOString(),toUtc:end!.toISOString(),receivedCount:row.total,
      byStatus:Object.fromEntries(leadStates.map(status=>[status,row.counts?.[status]??0])),
      ...(p.role==='ADMIN'?{unassignedCount:row.unassigned}:{}),recent:(row.recent??[]).map(summary)};
  });
}
