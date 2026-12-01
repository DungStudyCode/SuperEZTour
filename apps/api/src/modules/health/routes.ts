import type { FastifyInstance } from 'fastify';
import type { Pool } from 'pg';
import { databaseReady } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';
import { errorSchema } from '../../shared/contracts.ts';

const statusSchema = (status: string) => ({
  type: 'object', additionalProperties: false, required: ['status'],
  properties: { status: { type: 'string', const: status } },
});

export function registerHealthRoutes(app: FastifyInstance, pool: Pool, managedPool?: Pool, notificationsEnabled = true) {
  app.get('/health/live', { schema: { response: { 200: statusSchema('live') } } }, async () => ({ status: 'live' }));
  app.get('/health/ready', { schema: { response: { 200: statusSchema('ready'), 503: errorSchema } } }, async () => {
    if (!await databaseReady(pool)) throw new ApiError(503, 'DATABASE_UNAVAILABLE');
    if (managedPool && !notificationsEnabled) {
      const { rows: [managed] } = await managedPool.query<{ ready: boolean }>(`
        SELECT has_column_privilege(to_regclass('superez_leads.leads'), 'id', 'SELECT')
          AND has_column_privilege(to_regclass('superez_leads.leads'), 'status', 'UPDATE')
          AND has_column_privilege(to_regclass('superez_leads.notification_outbox'), 'event_key', 'INSERT') AS ready
      `);
      if (managed?.ready !== true) throw new ApiError(503, 'DATABASE_UNAVAILABLE');
    }
    if (managedPool && notificationsEnabled) {
      const { rows: [managed] } = await managedPool.query<{ ready: boolean }>(`
        WITH relations AS (
          SELECT to_regclass('superez_admin.notifications') AS notifications,
            to_regclass('superez_leads.notification_outbox') AS outbox
        )
        SELECT has_table_privilege(notifications, 'SELECT')
          AND has_table_privilege(notifications, 'INSERT')
          AND NOT EXISTS (
            SELECT FROM (VALUES (notifications,'read_at','UPDATE'), (outbox,'status','UPDATE'),
              (outbox,'actor_id','INSERT'), (outbox,'internal_delivery','SELECT')) AS required(relid, name, privilege)
            LEFT JOIN pg_attribute a ON a.attrelid=required.relid AND a.attname=required.name AND NOT a.attisdropped
            WHERE a.attnum IS NULL OR NOT has_column_privilege(required.relid,a.attnum,required.privilege)
          ) AS ready
        FROM relations
      `);
      if (managed?.ready !== true) throw new ApiError(503, 'DATABASE_UNAVAILABLE');
    }
    return { status: 'ready' };
  });
}
