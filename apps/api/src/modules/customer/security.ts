import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import type { FastifyRequest, FastifyReply } from 'fastify';
import type { Pool, PoolClient } from 'pg';
import { transaction } from '../../database/pool.ts';
import { ApiError } from '../../shared/errors.ts';

const cookieName = '__Host-superez-customer';
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const opaque = () => randomBytes(32).toString('base64url');
const credential = /^[A-Za-z0-9_-]{43}$/;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const isId = (value: unknown): value is string => typeof value === 'string' && uuidPattern.test(value);
export { digest, opaque, credential };

export interface AccountRow {
  id: string; email: string | null; password_hash: string | null; name: string; phone: string | null;
  avatar_key: string | null; avatar_mime: string | null; locale: 'ko' | 'vi';
  registered_method: 'EMAIL' | 'KAKAO'; status: 'active' | 'locked' | 'deleted';
  verified_at: Date | null; created_at: Date; updated_at: Date; last_login_at: Date | null;
  trip_revision: number; active_trip_id: string|null; trip_preferences: unknown;
}
export type Session = AccountRow & { session_id: string };
export function profile(row: AccountRow) {
  return {
    id: row.id, name: row.name, email: row.email, phone: row.phone,
    avatarUrl: row.avatar_key ? '/api/v1/customer/avatar' : null, locale: row.locale,
    emailVerified: Boolean(row.verified_at), revision: row.updated_at.toISOString(),
  };
}
export function readCookie(request: FastifyRequest, name = cookieName): string | undefined {
  const cookies = request.headers.cookie?.split(';').map(part => part.trim()).filter(part => part.startsWith(name + '='));
  if (!cookies || cookies.length !== 1) return undefined;
  const value = cookies[0].slice(name.length + 1);
  return credential.test(value) ? value : undefined;
}
export function setCookie(reply: FastifyReply, token?: string, maxAge?: number, name = cookieName) {
  reply.header('Set-Cookie', name + '=' + (token ?? '') +
    '; Path=/; HttpOnly; Secure; SameSite=Lax' + (token ? (maxAge ? '; Max-Age=' + maxAge : '') : '; Max-Age=0'));
}
export function requireBrowserOrigin(request: FastifyRequest, origin: string) {
  if (request.headers.origin !== origin || ['cross-site','same-site'].includes(String(request.headers['sec-fetch-site']))) {
    throw new ApiError(403, 'INVALID_ORIGIN');
  }
  if (request.headers['content-type']?.split(';')[0].trim() !== 'application/json') {
    throw new ApiError(415, 'UNSUPPORTED_CONTENT_TYPE');
  }
}
const origins = new WeakMap<FastifyRequest,string>();
export function customerOrigin(request:FastifyRequest) {
  const origin=origins.get(request);
  if(!origin) throw new ApiError(403,'INVALID_ORIGIN');
  return origin;
}
const publicPassword = new WeakSet<FastifyRequest>();
export function bindCustomerOrigin(request:FastifyRequest, fallback:string,
  ingress?:{proxyIp:string;key:Buffer;origins:ReadonlySet<string>}, publicMode=false) {
  let origin=fallback;
  if(ingress) {
    const proof=request.headers['x-superez-shared-ingress'];
    const browser=request.headers['x-superez-browser-origin'];
    const peer=request.raw.socket.remoteAddress;
    if((peer!==ingress.proxyIp && peer!=='::ffff:'+ingress.proxyIp) ||
      typeof proof!=='string'||!/^[a-f0-9]{64}$/.test(proof)||!timingSafeEqual(Buffer.from(proof,'hex'),ingress.key)||
      typeof browser!=='string'||!ingress.origins.has(browser)) throw new ApiError(403,'INVALID_ORIGIN');
    origin=browser;
  }
  const callback=request.routeOptions.url==='/api/v1/customer/kakao/callback';
  if((request.headers.origin && request.headers.origin!==origin) ||
    (!callback && ['cross-site','same-site'].includes(String(request.headers['sec-fetch-site']))))
    throw new ApiError(403,'INVALID_ORIGIN');
  if(publicMode) publicPassword.add(request);
  origins.set(request,origin);
}
export function scopedSecret(request:FastifyRequest,token:string) {
  const scope=publicPassword.has(request)?'public-password|':'';
  return digest(scope+customerOrigin(request)+'|'+token);
}
export async function identify(db: PoolClient, request: FastifyRequest, lock = false) {
  const token = readCookie(request);
  if (!token) throw new ApiError(401, 'AUTH_REQUIRED');
  const {rows:[session]} = await db.query<Session>(`
    SELECT a.*, s.id AS session_id FROM superez_customer.sessions s
    JOIN superez_customer.accounts a ON a.id=s.customer_id
    WHERE s.digest=$1 AND s.expires_at>clock_timestamp()
    ${lock ? 'FOR UPDATE OF a' : ''}`, [scopedSecret(request,token)]);
  if (!session) throw new ApiError(401, 'SESSION_EXPIRED');
  const expected=request.headers['x-customer-id'];
  if(expected!==undefined && expected!==session.id)throw new ApiError(401,'SESSION_CHANGED');
  if (session.status === 'locked') throw new ApiError(403, 'ACCOUNT_LOCKED');
  if (session.status !== 'active') throw new ApiError(401, 'SESSION_EXPIRED');
  if (lock) {
    const {rowCount} = await db.query('SELECT 1 FROM superez_customer.sessions WHERE id=$1 AND expires_at>clock_timestamp()', [session.session_id]);
    if (!rowCount) throw new ApiError(401, 'SESSION_EXPIRED');
  }
  return session;
}
export async function customerIdForLead(pool: Pool, request: FastifyRequest) {
  if (!readCookie(request)) {
    const expected = request.headers['x-customer-id'];
    if (expected !== undefined && expected !== 'guest') throw new ApiError(401, 'SESSION_CHANGED');
    return undefined;
  }
  requireBrowserOrigin(request, customerOrigin(request));
  return transaction(pool, async db => (await identify(db, request)).id);
}
// Existing conversations may still use a guest capability. New intake never may.
export async function requireConsultationCustomer(pool: Pool | undefined, request: FastifyRequest) {
  if (!pool) throw new ApiError(503, 'INTAKE_UNAVAILABLE');
  const id = await customerIdForLead(pool, request);
  if (!id) throw new ApiError(401, 'AUTH_REQUIRED');
  return id;
}
let pending = 0;
function derive(password: string, salt: Buffer) {
  if (pending >= 2) throw new ApiError(503, 'CUSTOMER_AUTH_BUSY');
  pending++;
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, 64, {N:32768,r:8,p:3,maxmem:64*1024*1024}, (error, value) =>
      error ? reject(error) : resolve(value));
  }).finally(() => { pending--; });
}
export function validatePassword(value: unknown): string {
  if (typeof value !== 'string' || [...value].length < 8 || Buffer.byteLength(value) > 1024) {
    throw new ApiError(422, 'INVALID_PASSWORD');
  }
  return value;
}
export async function hashPassword(value: string) {
  const salt = randomBytes(16);
  return salt.toString('base64url') + '.' + (await derive(value, salt)).toString('base64url');
}
export async function verifyPassword(value: string, record?: string | null) {
  const match = record && /^([A-Za-z0-9_-]{22})\.([A-Za-z0-9_-]{86})$/.exec(record);
  const actual = await derive(value, match ? Buffer.from(match[1],'base64url') : Buffer.alloc(16));
  return Boolean(match && timingSafeEqual(actual, Buffer.from(match[2],'base64url')));
}

