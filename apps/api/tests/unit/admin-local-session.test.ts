import assert from 'node:assert/strict';
import test from 'node:test';
import type { PoolClient } from 'pg';
import { loadConfig } from '../../src/config/env.ts';
import { session, touch } from '../../src/modules/admin/store.ts';
import type { Employee } from '../../src/modules/admin/store.ts';

const THIRTY_DAYS_SECONDS = 30 * 24 * 60 * 60;

test('Local development uses persistent 30-day Admin session TTL while test and production keep strict 30m/8h TTL', () => {
  const base = {
    HOST: '127.0.0.1',
    PORT: '3103',
    ADMIN_ENABLED: 'true',
    ADMIN_ORIGIN: 'http://localhost:3000',
    ADMIN_SECURITY_KEY: 'a'.repeat(64),
    DATABASE_URL: 'postgresql://u:p@127.0.0.1:55431/superez_lead_dev',
  };

  const dev = loadConfig({ ...base, NODE_ENV: 'development' });
  assert.equal(dev.admin?.sessionIdleSeconds, THIRTY_DAYS_SECONDS);
  assert.equal(dev.admin?.sessionAbsoluteSeconds, THIRTY_DAYS_SECONDS);

  const testCfg = loadConfig({
    ...base,
    NODE_ENV: 'test',
    DATABASE_URL: 'postgresql://u:p@127.0.0.1:55432/superez_lead_test',
  });
  assert.equal(testCfg.admin?.sessionIdleSeconds, 1800);
  assert.equal(testCfg.admin?.sessionAbsoluteSeconds, 28800);

  const prod = loadConfig({
    ...base,
    NODE_ENV: 'production',
    HOST: '0.0.0.0',
    ADMIN_ORIGIN: 'https://admin.superez.site',
    ADMIN_PRODUCTION_TUNNEL_ONLY: 'true',
    DATABASE_URL: 'postgresql://superez_api_runtime:p@db.internal:5432/superez_prod',
    DATABASE_SSL_MODE: 'verify-full',
  });
  assert.equal(prod.admin?.sessionIdleSeconds, 1800);
  assert.equal(prod.admin?.sessionAbsoluteSeconds, 28800);
});

test('session() and touch() persist configured TTL intervals to PostgreSQL', async () => {
  const calls: Array<{ sql: string; params: unknown[] }> = [];
  const fakeDb = {
    query: async (sql: string, params: unknown[] = []) => {
      calls.push({ sql, params });
      return { rows: [], rowCount: 1 };
    },
  } as unknown as PoolClient;

  const employee: Employee = {
    id: '00000000-0000-4000-8000-000000000001',
    email: 'admin@example.com',
    display_name: 'Local Admin',
    role: 'ADMIN',
    status: 'ACTIVE',
    password_hash: 'hash',
    temporary_until: null,
    temporary_consumed_at: null,
    credential_generation: 1,
    record_version: 1,
  };

  const token = await session(fakeDb, Buffer.alloc(32, 1), employee, false, {
    idleSeconds: THIRTY_DAYS_SECONDS,
    absoluteSeconds: THIRTY_DAYS_SECONDS,
  });
  assert.equal(token.length, 43);
  assert.equal(calls[0].params[6], THIRTY_DAYS_SECONDS);
  assert.equal(calls[0].params[7], THIRTY_DAYS_SECONDS);

  await touch(fakeDb, '00000000-0000-4000-8000-000000000002', THIRTY_DAYS_SECONDS);
  assert.equal(calls[1].params[1], THIRTY_DAYS_SECONDS);
});
