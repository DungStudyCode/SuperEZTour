import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { test } from 'node:test';
import { buildApp } from '../../src/app.ts';
import { testConfig } from '../fixtures/setup.ts';

test('Notification reads, mutations and streams apply Admin authentication and origin guards',async t=>{
  const origin='http://127.0.0.1:4302';
  const config=testConfig(undefined,{
    ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,ADMIN_SECURITY_KEY:randomBytes(32).toString('hex'),
  });
  const app=await buildApp({...config,adminLeads:{connectionString:config.database.connectionString!,key:randomBytes(32)}},
    {logStream:{write(){}}});
  t.after(()=>app.close());
  for(const suffix of ['/notifications','/notifications/stream']){
    const url='/api/v1/admin'+suffix;
    assert.equal((await app.inject({url,headers:{origin}})).statusCode,401);
    const crossOrigin=await app.inject({url,headers:{origin:'http://127.0.0.1:3000'}});
    assert.equal(crossOrigin.statusCode,403);
    assert.equal(crossOrigin.json().error.code,'INVALID_ORIGIN');
  }
  for(const [source,status] of [[origin,401],['http://127.0.0.1:3000',403]] as const){
    const chat=await app.inject({method:'POST',url:'/api/v1/admin/chat',
      headers:{origin:source,'content-type':'application/json'},payload:{action:'list'}});
    assert.equal(chat.statusCode,status);
  }
  const invalid=await app.inject({method:'POST',url:'/api/v1/admin/notifications/read-all',
    headers:{origin,'content-type':'application/json'},payload:{}});
  assert.equal(invalid.statusCode,401);
});

test('Lead Management can run with notification routes and stream closed', async t => {
  const config = testConfig(undefined, {
    ADMIN_ENABLED: 'true', ADMIN_ORIGIN: 'http://127.0.0.1:4302', ADMIN_SECURITY_KEY: randomBytes(32).toString('hex'),
  });
  const app = await buildApp({ ...config, adminLeads: {
    connectionString: config.database.connectionString!, key: randomBytes(32), notificationsEnabled: false,
  } }, { logStream: { write() {} } });
  t.after(() => app.close());
  assert.equal((await app.inject('/api/v1/admin/leads')).statusCode, 401);
  assert.equal((await app.inject('/api/v1/admin/notifications')).statusCode, 404);
  assert.equal((await app.inject('/api/v1/admin/notifications/stream')).statusCode, 404);
});
