import {marketCategory,productRegistry} from '@superez/contracts/marketplace';
import type { Pool, PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';

const active = (product:unknown)=>Boolean(productRegistry[marketCategory(product as Parameters<typeof marketCategory>[0])]);
const projection = 'superez_catalog.admin_approved_draft_preview';

export async function listApprovedCatalogPreview(db: Pool, destination: string) {
  const { rows } = await db.query<{ product: unknown }>(
    `SELECT product FROM ${projection} WHERE destination_id=$1 ORDER BY position,id LIMIT 50`, [destination]);
  return { items: rows.map(row => row.product).filter(active) };
}

export async function readApprovedCatalogPreview(db: Pool | PoolClient, id: string) {
  const { rows: [row] } = await db.query<{ product: unknown }>(
    `SELECT product FROM ${projection} WHERE id=$1`, [id]);
  if (!row || !active(row.product)) throw new ApiError(404, 'NOT_FOUND');
  return row.product;
}

export const previewCopyFields = ['nameKo','nameVi','summaryKo','summaryVi','overviewKo','overviewVi'] as const;
const copy = { type: 'string', minLength: 1, maxLength: 1000, pattern: '\\S' };
export const previewCopySchema = {
  type: 'object', additionalProperties: false, required: ['revision', ...previewCopyFields],
  properties: {
    revision: { type: 'integer', minimum: 1, maximum: 2147483647 },
    ...Object.fromEntries(previewCopyFields.map(field => [field, copy])),
  },
};
type PreviewCopy = Record<(typeof previewCopyFields)[number], string> & { revision: number };

export async function updateApprovedCatalogPreview(db: PoolClient, id: string, actor: string, body: unknown) {
  await readApprovedCatalogPreview(db,id);
  const { revision, ...fields } = body as PreviewCopy;
  const { rows: [row] } = await db.query<{ updated: boolean }>(
    'SELECT superez_catalog.update_approved_draft_preview($1,$2,$3,$4) AS updated', [id, revision, actor, fields]);
  if (!row?.updated) {
    await readApprovedCatalogPreview(db, id);
    throw new ApiError(409, 'STALE_REVISION');
  }
  return readApprovedCatalogPreview(db, id);
}
