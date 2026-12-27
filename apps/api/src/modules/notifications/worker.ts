import type { Pool, PoolClient } from 'pg';
import { transaction } from '../../database/pool.ts';

export async function enqueueNotification(db:PoolClient,lead:string,version:number,event:string,actor:string,previous:string|null,assigned:string|null) {
  await db.query(`INSERT INTO superez_leads.notification_outbox
    (lead_id,event_type,event_version,event_key,actor_id,previous_recipient_id,assigned_recipient_id)
    VALUES ($1,$2,1,$3,$4,$5,$6)`,[lead,event,`${event}:${lead}:${version}`,actor,previous,assigned]);
}

// Claim and deliver in one short transaction. The row lock is released on disconnect or rollback.
type DeliveryFailure='RETRY'|'EXHAUSTED';
export async function deliverNotification(pool:Pool,onFailure?:(state:DeliveryFailure)=>void) {
  const outcome=await transaction(pool,async db=>{
    const {rows:[job]}=await db.query<{id:string}>(`
      SELECT id FROM superez_leads.notification_outbox
      WHERE internal_delivery AND status IN ('PENDING','RETRY') AND next_attempt_at<=clock_timestamp()
      ORDER BY next_attempt_at,id LIMIT 1 FOR UPDATE SKIP LOCKED`);
    if(!job)return null;
    await db.query('SAVEPOINT delivery');
    try {
      await db.query(`INSERT INTO superez_admin.notifications (outbox_id,recipient_id,lead_id,kind)
        SELECT o.id,e.id,o.lead_id,CASE
          WHEN o.event_type='lead.chat.v1' THEN 'CHAT'
          WHEN o.event_type='lead.reminder.v1' THEN 'REMINDER'
          WHEN o.event_type='lead.created.v1' THEN 'CREATED'
          WHEN o.event_type='lead.assignment.v1' AND e.id=o.previous_recipient_id THEN 'UNASSIGNED'
          WHEN o.event_type='lead.assignment.v1' THEN 'ASSIGNED'
          WHEN o.event_type='lead.close.v1' THEN 'CLOSED'
          WHEN o.event_type='lead.reopen.v1' THEN 'REOPENED'
          ELSE 'STATUS' END
        FROM superez_leads.notification_outbox o
        JOIN superez_leads.leads l ON l.id=o.lead_id
        JOIN superez_admin.employees e ON e.status='ACTIVE' AND e.id IS DISTINCT FROM o.actor_id
        WHERE o.id=$1 AND o.event_version=1 AND (
          (o.event_type IN ('lead.chat.v1','lead.reminder.v1') AND
           (e.role='ADMIN' OR e.id=l.assignee_id) AND (o.event_type<>'lead.reminder.v1' OR l.status<>'CLOSED')) OR
          (o.event_type='lead.created.v1' AND e.role='ADMIN') OR
          (o.event_type='lead.assignment.v1' AND e.role='CONSULTANT' AND
            (e.id=o.previous_recipient_id OR (e.id=o.assigned_recipient_id AND e.id=l.assignee_id))) OR
          (o.event_type IN ('lead.status.v1','lead.close.v1','lead.reopen.v1') AND
            (e.role='ADMIN' OR (e.role='CONSULTANT' AND e.id=o.assigned_recipient_id AND e.id=l.assignee_id))))
        ON CONFLICT (outbox_id,recipient_id) DO NOTHING`,[job.id]);
      await db.query(`UPDATE superez_leads.notification_outbox
        SET status='DELIVERED',attempt_count=attempt_count+1,last_error_code=NULL WHERE id=$1`,[job.id]);
      return 'DELIVERED' as const;
    } catch {
      await db.query('ROLLBACK TO SAVEPOINT delivery');
      const {rows:[row]}=await db.query<{status:DeliveryFailure}>(`UPDATE superez_leads.notification_outbox SET
        status=CASE WHEN attempt_count>=5 THEN 'EXHAUSTED' ELSE 'RETRY' END,
        next_attempt_at=clock_timestamp()+make_interval(secs=>power(2,least(attempt_count,5))),
        attempt_count=attempt_count+1,last_error_code='INTERNAL_DELIVERY_FAILED' WHERE id=$1 RETURNING status`,[job.id]);
      return row.status;
    }
  });
  if(outcome==='RETRY'||outcome==='EXHAUSTED')onFailure?.(outcome);
  return outcome!==null;
}

export function startNotificationWorker(pool:Pool,onError:()=>void,onFailure:(state:DeliveryFailure)=>void) {
  let timer:ReturnType<typeof setTimeout>;
  let stopped=false;
  let current:Promise<void>|undefined;
  function schedule(delay:number) {
    timer=setTimeout(()=>{
      current=(async()=>{
        let delivered=false;
        try { delivered=await deliverNotification(pool,onFailure); } catch { onError(); }
        if(!stopped)schedule(delivered?25:1000);
      })();
    },delay);
    timer.unref();
  }
  schedule(0);
  return async()=>{stopped=true;clearTimeout(timer);await current;};
}
