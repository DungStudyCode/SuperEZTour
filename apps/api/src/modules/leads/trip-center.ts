import type {PoolClient} from 'pg';
import {bookings} from './bookings.ts';

// Use only lead IDs resolved on the server from the session or a valid legacy chat cookie.
export async function tripCenter(db:PoolClient, guest:string|undefined, ids:string[], enabled:boolean){
 const {rows}=await db.query(`SELECT l.id,l.public_reference AS ref,l.destination_id AS destination
   FROM superez_leads.chat c JOIN superez_leads.leads l ON l.id=c.lead_id
   WHERE ((c.guest_hash=$1 AND c.expires_at>now()) OR l.id=ANY($2::uuid[]))
   AND EXISTS (SELECT 1 FROM superez_leads.chat_messages m WHERE m.lead_id=l.id AND m.kind='quotation')
   ORDER BY l.received_at DESC`,[guest,ids]);
 const quotes=[];
 // Quote RLS is scoped to one lead per transaction-local setting. Never read draft or finance rows.
 for(const lead of rows){
  await db.query("SELECT set_config('superez.quote_lead',$1,true),set_config('superez.quote_staff','no',true),set_config('superez.quote_finance','no',true)",[lead.id]);
  const {rows:versions}=await db.query(`SELECT DISTINCT ON(e.version) e.version,e.state,s.created_at AS sent,
   s.snapshot->>'title' AS title,s.snapshot->>'currency' AS currency,s.snapshot->'totalK' AS "totalK",
   s.snapshot->'totalV' AS "totalV",s.snapshot->>'expires' AS expires,
   coalesce(nullif(s.snapshot#>>'{plan,start}',''),s.snapshot#>>'{lines,0,date}') AS date,
   s.snapshot#>'{plan,adults}' AS adults,s.snapshot#>'{plan,children}' AS children,
   s.snapshot#>>'{lines,0,vi}' AS vi,s.snapshot#>>'{lines,0,ko}' AS ko,
   jsonb_path_query_first(s.snapshot,'$.lines[*].image ? (@ != "")') #>> '{}' AS image
   FROM superez_leads.quotation_events e JOIN superez_leads.quotation_events s
    ON e.lead_id=s.lead_id AND e.version=s.version AND s.state='SENT'
   WHERE e.lead_id=$1 AND e.state<>'DRAFT' ORDER BY e.version DESC,e.id DESC`,[lead.id]);
  if(versions.length)quotes.push({...versions[0],ref:lead.ref,history:versions.map(v=>v.version)});
 }
 const list=enabled&&rows.length?(await bookings(db,rows,false,true)).bookings:[];
 return {quotes,bookings:list.map(({ref,version,code,status,title,currency,total,date,guests,updated,reported,balance,overdue,deposit,paid})=>
  ({ref,version,code,status,title,currency,total,date,guests,updated,reported,balance,overdue,deposit,paid}))};
}
