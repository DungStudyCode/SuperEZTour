import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from 'node:crypto';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';

export interface Employee {
  id: string;
  email: string;
  display_name: string;
  role: 'ADMIN' | 'CONSULTANT';
  status: 'ACTIVE' | 'DISABLED';
  password_hash: string;
  temporary_until: Date | null;
  temporary_consumed_at: Date | null;
  credential_generation: number;
  record_version: number;
}
export interface Identity extends Employee {
  session_id: string;
  restricted: boolean;
  csrf_digest: string;
  token: string;
}

export const digest = (value: string) => createHash('sha256').update(value).digest('hex');
export const scopedDigest = (value: string, origin?: string) => digest(origin ? origin + '\n' + value : value);
export const opaque = () => randomBytes(32).toString('base64url');
export const validToken = (value: unknown): value is string => typeof value === 'string' && /^[A-Za-z0-9_-]{43}$/.test(value);
export const csrfFor = (key: Buffer, token: string) => createHmac('sha256', key).update('csrf:' + token).digest('base64url');
export const matches = (value: string, hash: string) => timingSafeEqual(Buffer.from(digest(value), 'hex'), Buffer.from(hash, 'hex'));
export const employeeDto = (row: Employee) => ({
  id: row.id, email: row.email, displayName: row.display_name, role: row.role, status: row.status, version: row.record_version,
});
export const identityDto = (row: Employee, passwordChangeRequired: boolean) => ({
  id: row.id, displayName: row.display_name, role: row.role, passwordChangeRequired,
});

export function normalizeEmail(input: string) {
  const email = input.trim().toLowerCase();
  if (email.length > 254 || !/^[a-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/.test(email) || email.split('@')[0].split('.').some(part => !part)) {
    throw new ApiError(422, 'INVALID_EMAIL');
  }
  return email;
}

export function displayName(input: string) {
  const name = input.trim().normalize('NFC');
  if (!name || [...name].length > 100 || /\p{Cc}/u.test(name)) throw new ApiError(422, 'INVALID_DISPLAY_NAME');
  return name;
}

export async function lockSecurity(db: PoolClient) {
  await db.query("SELECT pg_advisory_xact_lock(hashtextextended('superez-admin-security', 0))");
}

export async function audit(db: PoolClient, requestId: string, event: string, actor: string | null, target = actor, outcome = 'SUCCESS') {
  await db.query('INSERT INTO superez_admin.employee_security_audit(id,actor_id,target_id,event_type,outcome,request_id) VALUES($1,$2,$3,$4,$5,$6)',
    [randomUUID(), actor, target, event, outcome, requestId]);
}

export async function findIdentity(db: PoolClient, token: string, origin?: string): Promise<Identity> {
  const { rows } = await db.query<Omit<Identity, 'token'>>(`SELECT e.*, s.id AS session_id, s.restricted, s.csrf_digest
    FROM superez_admin.employee_sessions s JOIN superez_admin.employees e ON e.id=s.employee_id
    WHERE s.token_digest=$1 AND s.revoked_at IS NULL AND s.idle_until>clock_timestamp()
      AND s.absolute_until>clock_timestamp() AND e.status='ACTIVE' AND e.credential_generation=s.credential_generation`, [scopedDigest(token, origin)]);
  if (!rows[0]) throw new ApiError(401, 'SESSION_INVALID');
  return { ...rows[0], token };
}

export async function touch(db: PoolClient, id: string, idleSeconds = 1800) {
  await db.query(`UPDATE superez_admin.employee_sessions
    SET last_activity_at=statement_timestamp(), idle_until=LEAST(absolute_until, statement_timestamp()+make_interval(secs => $2))
    WHERE id=$1 AND revoked_at IS NULL AND idle_until>statement_timestamp() AND absolute_until>statement_timestamp()
    AND last_activity_at<statement_timestamp()-interval '1 minute'`, [id, idleSeconds]);
}

export async function session(
  db: PoolClient,
  key: Buffer,
  employee: Employee,
  restricted: boolean,
  ttl: { idleSeconds: number; absoluteSeconds: number } = { idleSeconds: 1800, absoluteSeconds: 28800 },
  origin?: string,
) {
  const token = opaque();
  await db.query(`INSERT INTO superez_admin.employee_sessions
    (id,employee_id,token_digest,csrf_digest,restricted,credential_generation,created_at,last_activity_at,idle_until,absolute_until)
    VALUES($1,$2,$3,$4,$5,$6,statement_timestamp(),statement_timestamp(),
      statement_timestamp()+make_interval(secs => $7),statement_timestamp()+make_interval(secs => $8))`,
  [randomUUID(), employee.id, scopedDigest(token, origin), digest(csrfFor(key, token)), restricted, employee.credential_generation, ttl.idleSeconds, ttl.absoluteSeconds]);
  return token;
}

export async function revoke(db: PoolClient, id: string, reason: string, ownSession?: string) {
  await db.query(`UPDATE superez_admin.employee_sessions SET revoked_at=clock_timestamp(),revoke_reason=$2
    WHERE employee_id=$1 AND revoked_at IS NULL AND ($3::uuid IS NULL OR id=$3)`, [id, reason, ownSession ?? null]);
}
