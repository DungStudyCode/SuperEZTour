import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';
import type { Principal } from './policy.ts';
import { etag, mask } from './policy.ts';

export type Row=Record<string,any>;
export const stamp=(column:string)=>"to_char("+column+" AT TIME ZONE 'UTC','YYYY-MM-DD\"T\"HH24:MI:SS.US\"Z\"')";
export const actorParams=(p:Principal)=>[p.id,p.sessionId,p.sessionDigest,p.role];
export const actorPredicate=`SELECT e.id,e.role FROM superez_admin.employees e JOIN superez_admin.employee_sessions s ON s.employee_id=e.id
  WHERE e.id=$1 AND s.id=$2 AND s.token_digest=$3 AND e.role=$4 AND e.status='ACTIVE'
  AND s.credential_generation=e.credential_generation AND NOT s.restricted AND s.revoked_at IS NULL
  AND s.idle_until>clock_timestamp() AND s.absolute_until>clock_timestamp()`;
export const scopedCte=`WITH actor AS (${actorPredicate}), scoped AS (
  SELECT l.id,l.public_reference,l.status,l.destination_id,l.assignee_id,l.record_version,l.received_at,l.updated_at,
    l.source,l.entry_route,l.closed_at,l.closure_reason,l.departure_date,l.duration_days,l.adults,l.children,l.locale,l.itinerary_id,l.preferences
  FROM superez_leads.leads l JOIN actor a ON (a.role='ADMIN' OR l.assignee_id=a.id))`;
const maskedColumns=`l.id,l.public_reference,l.status,l.destination_id,l.assignee_id,l.record_version,l.adults,l.children,
  ${stamp('l.received_at')} AS received_at,p.customer_name,p.contact_value,p.contact_method`;
export const maskedJoin='LEFT JOIN superez_leads.lead_private p ON p.lead_id=l.id';
export const summaryColumns=maskedColumns;
export const detailColumns=`${maskedColumns},${stamp('l.updated_at')} AS updated_at,${stamp('l.closed_at')} AS closed_at,
  l.source,l.entry_route,l.closure_reason,l.departure_date::text,l.duration_days,l.locale,l.itinerary_id,l.preferences,
  coalesce(char_length(p.special_requests)>0,false) AS has_special_requests,
  p.special_requests,
  c.policy_version,${stamp('c.accepted_at')} AS accepted_at,c.locale AS consent_locale`;
export const detailJoin=maskedJoin+' LEFT JOIN superez_leads.consent_receipts c ON c.lead_id=l.id';
export function summary(l:Row) {
  return {id:l.id,reference:l.public_reference,status:l.status,destination:l.destination_id,receivedAt:l.received_at,
    assigneeId:l.assignee_id,version:l.record_version,mutationTag:etag(l.record_version),adults:l.adults,children:l.children,
    contactMethod:l.contact_method,...mask(l.customer_name,l.contact_value,l.contact_method)};
}
export function detail(l:Row,p:Principal) {
  const choices=(key:string)=>Array.isArray(l.preferences?.[key])
    ? l.preferences[key].filter((item:unknown)=>typeof item==='string'&&/^[a-z0-9-]{1,80}$/.test(item)).slice(0,16):[];
  return {...summary(l),source:l.source,entryRoute:l.entry_route,mutationTag:etag(l.record_version),updatedAt:l.updated_at,closureReason:l.closure_reason,closedAt:l.closed_at,
    departureDate:l.departure_date,durationDays:l.duration_days,adults:l.adults,children:l.children,locale:l.locale,itineraryId:l.itinerary_id,
    preferences:{...(['KRW','VND'].includes(l.preferences?.preferredCurrency)&&{preferredCurrency:l.preferences.preferredCurrency}),
      ...(l.preferences?.budget&&{budget:l.preferences.budget}),
      ...(l.preferences?.services&&{services:choices('services')}),...(l.preferences?.interests&&{interests:choices('interests')}),
      ...(l.preferences?.desiredTier&&{desiredTier:l.preferences.desiredTier}),attractionIds:choices('attractionIds'),culinaryIds:choices('culinaryIds')},
    ...(l.preferences?.accommodation ? {accommodation:{
      productId:l.preferences.accommodation.productId,productCode:l.preferences.accommodation.productCode,
      revision:l.preferences.accommodation.revision,roomId:l.preferences.accommodation.roomId,
      ...(l.preferences.accommodation.categoryId==='accommodation'?{
        categoryId:'accommodation',destinationId:l.preferences.accommodation.destinationId,
        nameKo:l.preferences.accommodation.nameKo,nameVi:l.preferences.accommodation.nameVi,
        productTier:l.preferences.accommodation.productTier,roomNameVi:l.preferences.accommodation.roomNameVi,checkIn:l.preferences.accommodation.checkIn,checkOut:l.preferences.accommodation.checkOut,
        estimateState:'QUOTE_REQUIRED'
      }:l.stayDetails)
    }} : {}),
    ...(l.preferences?.privateTour ? { privateTour:l.preferences.privateTour } : {}),
    ...(l.preferences?.myTrip ? { myTrip:l.preferences.myTrip } : {}),
    permissions:{assign:p.role==='ADMIN'&&l.status!=='CLOSED',changeStatus:l.status!=='CLOSED',addNote:l.status!=='CLOSED',
      reopen:p.role==='ADMIN'&&l.status==='CLOSED',reveal:true},
    hasSpecialRequests:l.has_special_requests,
    specialRequests:typeof l.special_requests==='string'&&l.special_requests.trim()?l.special_requests.trim().slice(0,1000):null,
    consent:l.policy_version?{policyVersion:l.policy_version,acceptedAt:l.accepted_at,locale:l.consent_locale}:null};
}
export const mutationDto=(l:Row)=>({id:l.id,status:l.status,assigneeId:l.assignee_id,version:l.record_version,mutationTag:etag(l.record_version),
  closureReason:l.closure_reason,updatedAt:l.updated_at instanceof Date?l.updated_at.toISOString():l.updated_at});
export const noteDto=(n:Row)=>({id:n.id,authorId:n.author_id,body:n.body,createdAt:n.created_at instanceof Date?n.created_at.toISOString():n.created_at});
export const eventDto=(e:Row)=>({id:e.id,eventType:e.event_type,actorId:e.actor_id,fromStatus:e.from_status,toStatus:e.to_status,
  createdAt:e.created_at,reasonCode:e.metadata.reasonCode??null,oldAssigneeId:e.metadata.oldAssigneeId??null,assigneeId:e.metadata.assigneeId??null});

export async function lockedLead(db:PoolClient,p:Principal,id:string,mode:'update'|'chat'='update'){
  const {rows:[a]}=await db.query(actorPredicate,actorParams(p));
  if(!a) throw new ApiError(401,'SESSION_INVALID');
  // Chat also locks its thread. Allow the customer notification FK to acquire KEY SHARE.
  const {rows:[l]}=await db.query(`SELECT id,status,assignee_id,record_version,updated_at,closure_previous_status,closure_reason
    FROM superez_leads.leads WHERE id=$1 AND ($2='ADMIN' OR assignee_id=$3) FOR ${mode==='chat'?'NO KEY UPDATE':'UPDATE'}`,[id,p.role,p.id]);
  if(!l)throw new ApiError(404,'LEAD_NOT_FOUND');
  return l;
}
export async function auditLead(db:PoolClient,p:Principal,lead:string,request:string,event:string,reason:string|null=null,group:string|null=null,explanation:string|null=null) {
  await db.query(`INSERT INTO superez_admin.lead_security_audit(id,lead_id,actor_id,request_id,event_type,reason_code,disclosure_group,protected_explanation)
    VALUES($1,$2,$3,$4,$5,$6,$7,$8)`,[randomUUID(),lead,p.id,request,event,reason,group,explanation]);
}
export async function activity(db:PoolClient,p:Principal,lead:string,event:string,from:string|null=null,to:string|null=null,metadata:object={}) {
  await db.query(`INSERT INTO superez_leads.lead_activity(lead_id,event_type,actor_id,from_status,to_status,metadata)
    VALUES($1,$2,$3,$4,$5,$6)`,[lead,event,p.id,from,to,metadata]);
}
