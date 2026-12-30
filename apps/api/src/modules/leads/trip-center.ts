import type {PoolClient} from 'pg';
import {bookings} from './bookings.ts';

// Use only lead IDs resolved on the server from the session or a valid legacy chat cookie.
export async function tripCenter(db:PoolClient, guest:string|undefined, ids:string[], enabled:boolean){
 const {rows}=await db.query(`SELECT l.id,l.public_reference AS ref,l.destination_id AS destination,
   l.adults,l.children,l.duration_days AS days,l.departure_date::text AS date,l.status,l.received_at AS received,
   coalesce(l.preferences#>>'{privateTour,name,vi}',l.preferences#>>'{myTrip,items,0,name,vi}') AS vi,
   coalesce(l.preferences#>>'{privateTour,name,ko}',l.preferences#>>'{myTrip,items,0,name,ko}') AS ko,
   l.preferences#>>'{myTrip,items,0,cover,url}' AS image,
   EXISTS (SELECT 1 FROM superez_leads.chat_messages m WHERE m.lead_id=l.id AND m.kind='quotation') AS quoted
   FROM superez_leads.leads l LEFT JOIN superez_leads.chat c ON l.id=c.lead_id
   WHERE ((c.guest_hash=$1 AND c.expires_at>now()) OR l.id=ANY($2::uuid[]))
   ORDER BY l.received_at DESC`,[guest,ids]);
 const quotes=[];
 // Quote RLS is scoped to one lead per transaction-local setting. Never read draft or finance rows.
 for(const lead of rows){
  if(!lead.quoted)continue;
  await db.query("SELECT set_config('superez.quote_lead',$1,true),set_config('superez.quote_staff','no',true),set_config('superez.quote_finance','no',true)",[lead.id]);
  const {rows:versions}=await db.query(`SELECT DISTINCT ON(e.version) e.version,e.state,s.created_at AS sent,
   s.snapshot->>'title' AS title,s.snapshot->>'currency' AS currency,s.snapshot->'totalK' AS "totalK",
   s.snapshot->'totalV' AS "totalV",s.snapshot->>'expires' AS expires,
   coalesce(nullif(s.snapshot#>>'{plan,start}',''),s.snapshot#>>'{lines,0,date}') AS date,
   s.snapshot#>'{plan,days}' AS days,
   (SELECT max(coalesce(nullif(x->>'end',''),x->>'date')) FROM jsonb_array_elements(s.snapshot->'lines') x) AS "lastDate",
   s.snapshot#>'{plan,adults}' AS adults,s.snapshot#>'{plan,children}' AS children,
   s.snapshot#>>'{lines,0,vi}' AS vi,s.snapshot#>>'{lines,0,ko}' AS ko,
   jsonb_path_query_first(s.snapshot,'$.lines[*].image ? (@ != "")') #>> '{}' AS image
   FROM superez_leads.quotation_events e JOIN superez_leads.quotation_events s
    ON e.lead_id=s.lead_id AND e.version=s.version AND s.state='SENT'
   WHERE e.lead_id=$1 AND e.state<>'DRAFT' ORDER BY e.version DESC,e.id DESC`,[lead.id]);
  if(versions.length)quotes.push({...versions[0],ref:lead.ref,history:versions.map(v=>v.version)});
 }
 const list=enabled&&rows.length?(await bookings(db,rows,false,true)).bookings:[];
 const inquiries=rows.map(({ref,destination,adults,children,days,date,status,received,vi,ko,image})=>({ref,destination,adults,children,days,date,status,received,vi,ko,image}));
 return {inquiries,quotes,bookings:list.map(({departed,guideAssigned,ref,version,code,status,title,currency,total,date,guests,updated,reported,balance,overdue,deposit,paid})=>
  ({departed,guideAssigned,ref,version,code,status,title,currency,total,date,guests,updated,reported,balance,overdue,deposit,paid}))};
}
