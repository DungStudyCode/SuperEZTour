import assert from 'node:assert/strict';
import test from 'node:test';
import { buildApp } from '../../src/app.ts';
import { loadConfig } from '../../src/config/env.ts';
import { csrfFor, digest, scopedDigest } from '../../src/modules/admin/store.ts';
import type { Pool } from 'pg';

const first = 'https://127.0.0.1:3443';
const second = 'https://127.0.0.1:3444';
const proof = 'b'.repeat(64);
const env = {
  NODE_ENV: 'test',
  ADMIN_ENABLED: 'true',
  ADMIN_ORIGIN: first,
  ADMIN_SECURITY_KEY: 'a'.repeat(64),
  ADMIN_REHEARSAL_INGRESS_KEY: proof,
  ADMIN_REHEARSAL_ORIGINS: first + ',' + second,
  DATABASE_URL: 'postgresql://test:placeholder@127.0.0.1:1/superez_lead_test',
};

test('rehearsal ingress only accepts two exact local HTTPS origins in test mode', () => {
  assert.equal(loadConfig(env).admin?.secure, true);
  assert.throws(() => loadConfig({ ...env, NODE_ENV: 'production' }));
  assert.throws(() => loadConfig({ ...env, ADMIN_REHEARSAL_ORIGINS: first + ',*' }));
  assert.throws(() => loadConfig({ ...env, ADMIN_REHEARSAL_ORIGINS: first + ',' + second + '/' }));
  assert.throws(() => loadConfig({ ...env, ADMIN_REHEARSAL_INGRESS_KEY: env.ADMIN_SECURITY_KEY }));
  assert.notEqual(scopedDigest('token', first), scopedDigest('token', second));
});

test('both protected origins reach Admin authentication; missing proof and origin mismatches are denied', async t => {
  const app = await buildApp(loadConfig(env), { logStream: { write() {} } });
  t.after(() => app.close());
  const url = '/api/v1/admin/auth/me';
  for (const origin of [first, second]) {
    const headers = { host: new URL(origin).host, origin, 'x-superez-rehearsal-ingress': proof };
    assert.equal((await app.inject({ url, headers })).json().error.code, 'AUTH_REQUIRED');
    assert.equal((await app.inject({ url, headers: { ...headers, 'x-superez-rehearsal-ingress': '' } })).statusCode, 403);
    assert.equal((await app.inject({ url, headers: { ...headers, host: '127.0.0.1:3445' } })).statusCode, 403);
    assert.equal((await app.inject({ url, headers: { ...headers, origin: origin === first ? second : first } })).statusCode, 403);
    assert.equal((await app.inject({ url, headers: { ...headers, 'sec-fetch-site': 'same-site' } })).statusCode, 403);
    assert.equal((await app.inject({ method: 'POST', url: '/api/v1/admin/auth/logout',
      headers: { ...headers, origin: '', 'content-type': 'application/json' }, payload: {} })).statusCode, 403);
  }
});

test('a session cookie replayed under the second origin cookie name is rejected', async t => {
  const token = 'a'.repeat(43);
  const key = Buffer.from(env.ADMIN_SECURITY_KEY, 'hex');
  const pool = {
    async connect() {
      return {
        release() {},
        async query(sql: string, params: unknown[] = []) {
          if (sql.includes('FROM superez_admin.employee_sessions s')) {
            return { rows: params[0] === scopedDigest(token, first) ? [{
              id: '00000000-0000-4000-8000-000000000001', display_name: 'Synthetic consultant',
              role: 'CONSULTANT', restricted: false, csrf_digest: digest(csrfFor(key, token)),
              session_id: '00000000-0000-4000-8000-000000000002',
            }] : [] };
          }
          return { rows: [] };
        },
      };
    },
  } as unknown as Pool;
  const app = await buildApp(loadConfig(env), { pool, logStream: { write() {} } });
  t.after(() => app.close());
  const headers = (origin: string) => ({
    origin, host: new URL(origin).host, 'x-superez-rehearsal-ingress': proof,
    cookie: '__Secure-sez_admin_' + digest(origin).slice(0, 16) + '=' + token,
  });
  assert.equal((await app.inject({ url: '/api/v1/admin/auth/me', headers: headers(first) })).statusCode, 200);
  assert.equal((await app.inject({ url: '/api/v1/admin/auth/me', headers: headers(second) })).json().error.code, 'SESSION_INVALID');
  assert.equal((await app.inject({ url: '/api/v1/admin/employees', headers: headers(first) })).json().error.code, 'PERMISSION_DENIED');
  assert.equal((await app.inject({ method: 'POST', url: '/api/v1/admin/auth/logout',
    headers: { ...headers(first), 'x-csrf-token': 'b'.repeat(43) }, payload: {} })).json().error.code, 'INVALID_CSRF_TOKEN');
});
