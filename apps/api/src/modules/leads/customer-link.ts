import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';

// Call only inside the transaction that created the lead. Neither ID comes from the body.
export async function linkConsultation(db: PoolClient, leadId: string, customerId: string) {
  await db.query(`SELECT set_config('superez.intake_customer',$1,true),
                         set_config('superez.intake_lead',$2,true)`, [customerId, leadId]);
  const linked = await db.query(`INSERT INTO superez_customer.consultations(lead_id,customer_id)
    SELECT $1,id FROM superez_customer.accounts WHERE id=$2 AND status='active'`, [leadId,customerId]);
  if (linked.rowCount !== 1) throw new ApiError(403,'ACCOUNT_UNAVAILABLE');
}
