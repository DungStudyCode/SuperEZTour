import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../../src/config/env.ts';
import { buildApp } from '../../src/app.ts';

const env = {
  NODE_ENV: 'production',
  HOST: '0.0.0.0',
  DATABASE_URL: 'postgresql://runtime:placeholder@database.example/postgres',
  ADMIN_ENABLED: 'true',
  ADMIN_PRODUCTION_TUNNEL_ONLY: 'true',
  ADMIN_ORIGIN: 'https://admin.superez.site',
  ADMIN_SECURITY_KEY: 'a'.repeat(64),
};

test('production Admin is opt-in, HTTPS and independent of Lead Management', () => {
  const config = loadConfig(env);
  assert.equal(config.admin?.secure, true);
  assert.equal(config.admin?.origin, env.ADMIN_ORIGIN);
  assert.equal(config.adminLeads, undefined);
  assert.equal(config.intake, false);
  assert.equal(loadConfig({ ...env, ADMIN_ENABLED: 'false' }).admin, undefined);
});

test('production Admin rejects a missing tunnel gate, a different origin or another feature gate', () => {
  assert.throws(() => loadConfig({ ...env, ADMIN_PRODUCTION_TUNNEL_ONLY: 'false' }));
  assert.throws(() => loadConfig({ ...env, ADMIN_ORIGIN: 'http://admin.superez.site' }));
  assert.equal(loadConfig({ ...env, ADMIN_ORIGIN: 'https://superez.site' }).admin?.origin, 'https://superez.site');
  assert.throws(() => loadConfig({ ...env, ADMIN_ORIGIN: 'https://example.test' }));
  assert.throws(() => loadConfig({ ...env, ADMIN_SECURITY_KEY: '' }));
  assert.throws(() => loadConfig({ ...env, ADMIN_LEADS_ENABLED: 'true' }));
  assert.throws(() => loadConfig({ ...env, LEAD_INTAKE_ENABLED: 'true' }));
  assert.equal(loadConfig({ ...env, CATALOG_ENABLED: 'true' }).catalogEnabled, true);
  assert.throws(() => loadConfig({ ...env, CATALOG_PREVIEW_ENABLED: 'true' }));
  assert.equal(loadConfig({ ...env, CATALOG_ENABLED: 'true', CATALOG_PREVIEW_ENABLED: 'true' }).catalogPreview, true);
});

test('Lead Management uses a separate role for the same TLS target and leaves notifications off by default', () => {
  const config = {
    ...env,
    DATABASE_URL: 'postgresql://superez_api_runtime:placeholder@database.example:5432/postgres',
    ADMIN_LEADS_ENABLED: 'true',
    ADMIN_LEADS_DATABASE_URL: 'postgresql://superez_admin_leads:placeholder@database.example:5432/postgres',
    ADMIN_LEADS_CURSOR_KEY: 'b'.repeat(64),
  };
  const loaded = loadConfig(config);
  assert.equal(loaded.adminLeads?.notificationsEnabled, false);
  assert.deepEqual(loaded.database.ssl, { rejectUnauthorized: true, ca: undefined });
  assert.equal(loadConfig({ ...config, ADMIN_NOTIFICATIONS_ENABLED: 'true' }).adminLeads?.notificationsEnabled, true);
  assert.throws(() => loadConfig({ ...config, ADMIN_NOTIFICATIONS_ENABLED: 'true', ADMIN_LEADS_ENABLED: 'false' }));
  assert.throws(() => loadConfig({ ...config, ADMIN_LEADS_DATABASE_URL: config.DATABASE_URL }));
  assert.throws(() => loadConfig({ ...config, ADMIN_LEADS_DATABASE_URL: config.ADMIN_LEADS_DATABASE_URL.replace('/postgres', '/other') }));
});

test('public Admin requires an exclusive gate and one pinned private proxy', () => {
  const candidate = { ...env, ADMIN_PRODUCTION_TUNNEL_ONLY: 'false', ADMIN_PUBLIC_INGRESS: 'true' };
  assert.throws(() => loadConfig(candidate));
  assert.throws(() => loadConfig({ ...candidate, TRUSTED_PROXY_IPV4: '198.51.100.5' }));
  assert.throws(() => loadConfig({ ...candidate, TRUSTED_PROXY_IPV4: '172.19.0.1/16' }));
  assert.throws(() => loadConfig({ ...candidate, TRUSTED_PROXY_IPV4: '172.19.0.1', ADMIN_PRODUCTION_TUNNEL_ONLY: 'true' }));
  assert.equal(loadConfig({ ...candidate, TRUSTED_PROXY_IPV4: '172.19.0.1' }).admin?.secure, true);
});

test('only the exact first proxy hop supplies the rate-limit address', async t => {
  const app = await buildApp(loadConfig({ ...env, TRUSTED_PROXY_IPV4: '172.19.0.1' }), { logStream: { write() {} } });
  t.after(() => app.close());
  app.get('/proxy-test', async request => ({ ip: request.ip }));
  const headers = { 'x-forwarded-for': '192.0.2.111, 198.51.100.7' };
  const trusted = await app.inject({ url: '/proxy-test', remoteAddress: '172.19.0.1', headers });
  const untrusted = await app.inject({ url: '/proxy-test', remoteAddress: '172.19.0.2', headers });
  assert.equal(trusted.json().ip, '198.51.100.7');
  assert.equal(untrusted.json().ip, '172.19.0.2');
});

test('apex Admin keeps secure cookies and rejects requests from the legacy origin', async t => {
  const config = loadConfig({
    ...env,
    ADMIN_ORIGIN: 'https://superez.site',
    ADMIN_PRODUCTION_TUNNEL_ONLY: 'false',
    ADMIN_PUBLIC_INGRESS: 'true',
    TRUSTED_PROXY_IPV4: '172.19.0.1',
  });
  const app = await buildApp(config, { logStream: { write() {} } });
  t.after(() => app.close());
  assert.equal(config.admin?.secure, true);
  const url = '/api/v1/admin/auth/csrf';
  assert.equal((await app.inject({ url, headers: { origin: env.ADMIN_ORIGIN } })).statusCode, 403);
  assert.equal((await app.inject({
    url: '/api/v1/admin/auth/me',
    headers: { origin: config.admin?.origin ?? '' },
  })).statusCode, 401);
});

test('the approved production profile starts with Admin, Lead and SSE gated by auth', async t => {
  const config = loadConfig({
    ...env,
    ADMIN_PRODUCTION_TUNNEL_ONLY: 'false',
    ADMIN_PUBLIC_INGRESS: 'true',
    TRUSTED_PROXY_IPV4: '172.19.0.1',
    DATABASE_URL: 'postgresql://superez_api_runtime:placeholder@database.example:5432/postgres',
    ADMIN_LEADS_ENABLED: 'true',
    ADMIN_NOTIFICATIONS_ENABLED: 'true',
    ADMIN_LEADS_DATABASE_URL: 'postgresql://superez_admin_leads:placeholder@database.example:5432/postgres',
    ADMIN_LEADS_CURSOR_KEY: 'b'.repeat(64),
    CATALOG_ENABLED: 'false',
    CATALOG_PREVIEW_ENABLED: 'false',
    LEAD_INTAKE_ENABLED: 'false',
  });
  const app = await buildApp(config, { logStream: { write() {} } });
  t.after(() => app.close());
  for (const route of ['/auth/me', '/employees', '/leads', '/notifications/stream']) {
    assert.equal((await app.inject('/api/v1/admin' + route)).statusCode, 401);
  }
  assert.equal((await app.inject({ method: 'POST', url: '/api/v1/leads', payload: {} })).statusCode, 503);
  assert.equal((await app.inject('/api/v1/catalog/products')).statusCode, 404);
});
