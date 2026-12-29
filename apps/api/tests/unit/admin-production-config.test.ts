import assert from 'node:assert/strict';
import test from 'node:test';
import { loadConfig } from '../../src/config/env.ts';
import { buildApp } from '../../src/app.ts';
import { csrfFor, digest, scopedDigest } from '../../src/modules/admin/store.ts';
import type { Pool } from 'pg';

const env = {
  NODE_ENV: 'production',
  HOST: '0.0.0.0',
  DATABASE_URL: 'postgresql://runtime:placeholder@database.example/postgres',
  ADMIN_ENABLED: 'true',
  ADMIN_PRODUCTION_TUNNEL_ONLY: 'true',
  ADMIN_ORIGIN: 'https://admin.superez.site',
  ADMIN_SECURITY_KEY: 'a'.repeat(64),
};

test('Shared API production candidate pins peer and exact browser origins', async t => {
  const settings = { ...env, ADMIN_ORIGIN: 'https://superez.site', ADMIN_PUBLIC_INGRESS: 'true',
    ADMIN_PRODUCTION_TUNNEL_ONLY: 'false', TRUSTED_PROXY_IPV4: '172.19.0.1', ADMIN_SHARED_INGRESS_KEY: 'b'.repeat(64) };
  const config = loadConfig(settings);
  assert.equal(config.mode, 'production');
  assert.equal(config.admin?.rehearsalIngress, undefined);
  assert.throws(() => loadConfig({ ...settings, ADMIN_SHARED_INGRESS_KEY: env.ADMIN_SECURITY_KEY }));
  assert.throws(() => loadConfig({ ...settings, TRUSTED_PROXY_IPV4: '' }));
  assert.throws(() => loadConfig({ ...settings, NODE_ENV: 'test' }));
  const token = 'a'.repeat(43);
  const localOrigin = 'https://localhost:3443';
  const csrfDigest = digest(csrfFor(config.admin!.key, token));
  const pool = {
    async connect() {
      return {
        release() {},
        async query(sql: string, params: unknown[] = []) {
          return { rows: sql.includes('FROM superez_admin.employee_sessions s')
            && params[0] === scopedDigest(token, localOrigin) ? [{
              id: '00000000-0000-4000-8000-000000000001', display_name: 'G2 fixture',
              role: 'CONSULTANT', restricted: false, csrf_digest: csrfDigest,
              session_id: '00000000-0000-4000-8000-000000000002',
            }] : [] };
        },
      };
    },
  } as unknown as Pool;
  const app = await buildApp(config, { pool, logStream: { write() {} } });
  t.after(() => app.close());
  for (const origin of ['https://localhost:3443', 'https://superez.site']) {
    const headers = { origin, 'x-superez-browser-origin': origin, 'x-superez-shared-ingress': settings.ADMIN_SHARED_INGRESS_KEY };
    const url = '/api/v1/admin/auth/me';
    const probe = (overrides = {}, remoteAddress = settings.TRUSTED_PROXY_IPV4) =>
      app.inject({ url, remoteAddress, headers: { ...headers, ...overrides } });
    assert.equal((await probe()).json().error.code, 'AUTH_REQUIRED');
    assert.equal((await probe({}, '172.19.0.9')).statusCode, 403);
    assert.equal((await probe({ 'x-superez-shared-ingress': '' })).statusCode, 403);
    assert.equal((await probe({ 'x-superez-browser-origin': 'https://127.0.0.1:3443' })).statusCode, 403);
    assert.equal((await probe({ origin: origin === 'https://superez.site' ? 'https://localhost:3443' : 'https://superez.site' })).statusCode, 403);
    const cookie='__Secure-sez_admin_'+digest(origin).slice(0,16)+'='+token;
    const session=await probe({cookie});
    assert.equal(session.statusCode,origin===localOrigin?200:401);
    if(origin===localOrigin){
      assert.equal((await app.inject({url:'/api/v1/admin/employees',remoteAddress:settings.TRUSTED_PROXY_IPV4,
        headers:{...headers,cookie}})).json().error.code,'PERMISSION_DENIED');
      assert.equal((await app.inject({url:'/api/v1/admin/auth/logout',method:'POST',payload:{},
        remoteAddress:settings.TRUSTED_PROXY_IPV4,headers:{...headers,cookie,'x-csrf-token':'b'.repeat(43)}})).json().error.code,
      'INVALID_CSRF_TOKEN');
    }
  }
});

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

test('live consultation requires a separate digest, protected apex, Customer and CRM notifications', async () => {
  const live = {...env, ADMIN_ORIGIN:'https://superez.site', ADMIN_PUBLIC_INGRESS:'true',
    ADMIN_PRODUCTION_TUNNEL_ONLY:'false', TRUSTED_PROXY_IPV4:'172.19.0.1', ADMIN_SHARED_INGRESS_KEY:'c'.repeat(64),
    DATABASE_URL:'postgresql://superez_api_runtime:placeholder@database.example:5432/postgres',
    ADMIN_LEADS_ENABLED:'true', ADMIN_NOTIFICATIONS_ENABLED:'true',
    ADMIN_LEADS_DATABASE_URL:'postgresql://superez_admin_leads:placeholder@database.example:5432/postgres',
    ADMIN_LEADS_CURSOR_KEY:'b'.repeat(64), CUSTOMER_AUTH_ENABLED:'true', CUSTOMER_AUTH_ORIGIN:'https://superez.site',
    LEAD_POLICY_VERSION:'consultation-v1', LEAD_INTAKE_ENABLED:'true', LEAD_DIGEST_KEY:'d'.repeat(64),
    LEAD_ALLOWED_CONTACT_METHODS:'phone,email,kakao,whatsapp'};
  assert.equal(loadConfig(live).intake,true);
  const pool = { on() {}, async query() { throw Error('No DB access expected'); } } as unknown as Pool;
  const app = await buildApp(loadConfig(live), {pool,customer:{origin:live.ADMIN_ORIGIN,pool}});
  try {
    for (const url of ['/api/v1/leads','/api/v2/leads']) {
      for (const origin of [live.ADMIN_ORIGIN, 'https://localhost:3443']) {
        const headers = {origin,'x-superez-browser-origin':origin,'x-superez-shared-ingress':live.ADMIN_SHARED_INGRESS_KEY,
          'sec-fetch-site':'same-origin','content-type':'text/plain'};
        const probe = (override: Record<string,string> = {}, remoteAddress=live.TRUSTED_PROXY_IPV4) =>
          app.inject({method:'POST',url,remoteAddress,headers:{...headers,...override}});
        assert.equal((await probe()).statusCode,415);
        assert.equal((await probe({'x-superez-shared-ingress':''})).statusCode,403);
        assert.equal((await probe({origin:'https://localhost:3444'})).statusCode,403);
        assert.equal((await probe({'sec-fetch-site':'cross-site'})).statusCode,403);
        assert.equal((await probe({},'172.19.0.9')).statusCode,403);
      }
    }
  } finally { await app.close(); }
  for(const override of [{ADMIN_SHARED_INGRESS_KEY:undefined},{CUSTOMER_AUTH_ENABLED:'false'},
    {ADMIN_NOTIFICATIONS_ENABLED:'false'},{LEAD_POLICY_VERSION:'synthetic-v1'},{LEAD_DIGEST_KEY:live.ADMIN_SECURITY_KEY}])
    assert.throws(()=>loadConfig({...live,...override}));
});
