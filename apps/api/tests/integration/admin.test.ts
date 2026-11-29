import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/app.ts';
import { createPool } from '../../src/database/pool.ts';
import { migrate } from '../../src/database/migrate.ts';
import { bootstrap } from '../../src/modules/admin/bootstrap.ts';
import { synthetic, testConfig } from '../fixtures/setup.ts';

const origin = 'http://127.0.0.1:4302';
const base = '/api/v1/admin';
const permanent = 'Local synthetic passphrase 2026';
const key = randomBytes(32).toString('hex');
const command = promisify(execFile);

async function target(pool: ReturnType<typeof createPool>, variable: string, role: string) {
  const url = new URL(process.env[variable] ?? '');
  assert.equal(url.origin, 'null');
  assert.equal(url.protocol, 'postgresql:');
  assert.equal(url.hostname, '127.0.0.1');
  assert.equal(url.port, '55432');
  assert.equal(url.pathname, '/superez_lead_test');
  assert.equal(url.username, role);
  assert.equal(url.search, '');
  const dir = resolve('../../.local/postgres/test-data');
  const [, currentDir, start, port] = (await readFile(resolve(dir,'postmaster.pid'),'utf8')).split(/\r?\n/);
  assert.equal(resolve(currentDir).toLowerCase(), dir.toLowerCase());
  assert.equal(port, '55432');
  const { rows: [row] } = await pool.query(`SELECT current_database() AS db, current_user AS role,
    host(inet_server_addr()) AS host, inet_server_port() AS port, extract(epoch from pg_postmaster_start_time())::bigint::text AS start`);
  assert.deepEqual([row.db,row.role,row.host,row.port], ['superez_lead_test',role,'127.0.0.1',55432]);
  assert.ok(Math.abs(Number(start) - Number(row.start)) <= 2);
}

const slot = (headers: Record<string, unknown>, name: string) => {
  const value = headers['set-cookie'];
  const list = Array.isArray(value) ? value : [value];
  const cookie = list.find(x => typeof x === 'string' && x.startsWith(name + '='));
  assert.ok(cookie);
  return String(cookie).split(';')[0];
};

function browser(app: FastifyInstance) {
  const inj = (
    method: 'GET' | 'POST' | 'PATCH', route: string,
    args: { cookie?: string; csrf?: string; json?: object; version?: number; origin?: string } = {},
  ) => app.inject({
    method, url: base + route,
    headers: {
      ...(args.cookie ? { cookie: args.cookie } : {}), ...(args.csrf ? { 'x-csrf-token': args.csrf } : {}),
      ...(args.version ? { 'if-match': '"' + args.version + '"' } : {}),
      ...(method === 'GET' ? {} : { 'content-type':'application/json', origin:args.origin ?? origin }),
    },
    ...(method === 'GET' ? {} : { payload: args.json ?? {} }),
  });
  const challenge = async () => {
    const response = await inj('GET','/auth/csrf');
    assert.equal(response.statusCode, 200, response.body);
    assert.equal(response.headers['cache-control'], 'no-store');
    return { cookie:slot(response.headers,'sez_admin_local_login'), csrf:response.json().csrfToken as string };
  };
  const csrf = async (cookie: string) => {
    const response = await inj('GET','/auth/csrf',{cookie});
    assert.equal(response.statusCode,200,response.body);
    return response.json().csrfToken as string;
  };
  const login = async (email: string, password: string, pre?: { cookie:string; csrf:string }) =>
    inj('POST','/auth/login',{...(pre ?? await challenge()),json:{email,password}});
  const signIn = async (email: string, password: string) => {
    const response = await login(email,password);
    assert.equal(response.statusCode,200,response.body);
    const cookie = slot(response.headers,'sez_admin_local');
    return {cookie,csrf:await csrf(cookie),identity:response.json()};
  };
  return {inj,challenge,csrf,login,signIn};
}

test('03.3A PostgreSQL authentication, authorization, lifecycle, atomicity and concurrency', {timeout:60000}, async t => {
  const owner = createPool(testConfig(process.env.INTEGRATION_MIGRATION_URL), () => {});
  const runtime = createPool(testConfig(process.env.INTEGRATION_DATABASE_URL), () => {});
  let cleanup = false;
  let app: FastifyInstance | undefined;
  let restartedApp: FastifyInstance | undefined;
  t.after(async () => {
    try {
      await Promise.all([app?.close(),restartedApp?.close()]);
      if (cleanup) await owner.query('TRUNCATE superez_admin.employee_security_audit,superez_admin.employee_sessions,superez_admin.login_challenges,superez_admin.employees');
    } finally { await Promise.all([owner.end(),runtime.end()]); }
  });
  await target(owner,'INTEGRATION_MIGRATION_URL','superez_test_migrator');
  await target(runtime,'INTEGRATION_DATABASE_URL','superez_test_runtime');
  await migrate(owner);
  await owner.query(`
    GRANT USAGE ON SCHEMA superez_admin TO superez_test_runtime;
    GRANT SELECT,INSERT,UPDATE ON superez_admin.employees TO superez_test_runtime;
    GRANT SELECT,INSERT,UPDATE ON superez_admin.employee_sessions TO superez_test_runtime;
    GRANT SELECT,INSERT,DELETE ON superez_admin.login_challenges TO superez_test_runtime;
    GRANT INSERT ON superez_admin.employee_security_audit TO superez_test_runtime;
  `);
  const fixture = await owner.query('SELECT count(*)::int AS count FROM superez_admin.employees');
  if (fixture.rows[0].count) throw new Error('Use an empty isolated Admin fixture schema');
  cleanup = true;
  const config = testConfig(process.env.INTEGRATION_DATABASE_URL,{
    ADMIN_ENABLED:'true', ADMIN_ORIGIN:origin, ADMIN_SECURITY_KEY:key,
    LEAD_INTAKE_ENABLED:'false', OPENAPI_ENABLED:'false',
  });
  const logs: string[] = [];
  app = await buildApp(config,{pool:runtime,logStream:{ write(line) { logs.push(line); } }});
  const {inj,challenge,csrf,login,signIn} = browser(app);
  assert.equal((await owner.query('SELECT count(*)::int AS total FROM superez_admin.employees')).rows[0].total,0);
  await assert.rejects(bootstrap(owner,'bad-bootstrap@example.test','Rejected','short'), /INVALID_PASSWORD/);
  const address = 'foundation-admin@example.test';
  const otherAddress = 'other-admin@example.test';
  const consultantAddress = 'staff@example.test';
  const initial = await Promise.allSettled([bootstrap(owner,address,'First synthetic admin',permanent),
    bootstrap(owner,'second-bootstrap@example.test','Second bootstrap',permanent)]);
  assert.equal(initial.filter(x=>x.status==='fulfilled').length,1);
  const email = initial[0].status === 'fulfilled' ? address : 'second-bootstrap@example.test';
  assert.equal((await inj('GET','/auth/me')).statusCode,401);
  assert.equal((await inj('GET','/auth/me',{cookie:'sez_admin_local=malformed'})).statusCode,401);
  assert.equal((await inj('POST','/auth/register',{json:{email,password:permanent}})).statusCode,404);
  assert.equal((await inj('POST','/auth/login',{json:{email,password:permanent}})).statusCode,403);
  const pre = await challenge();
  assert.equal((await inj('POST','/auth/login',{...pre,origin:'https://other.invalid',json:{email,password:permanent}})).statusCode,403);
  const wrong = await login(email,'wrong',pre);
  assert.equal(wrong.statusCode,401,wrong.body);
  assert.equal(wrong.json().error.code,'INVALID_CREDENTIALS');
  assert.equal((await login(email,permanent,pre)).statusCode,403);
  const stale = await challenge();
  await owner.query('UPDATE superez_admin.login_challenges SET expires_at=clock_timestamp() WHERE browser_digest=$1',
    [createHash('sha256').update(stale.cookie.split('=')[1]).digest('hex')]);
  assert.equal((await login(email,permanent,stale)).statusCode,403);
  const independent = [await challenge(),await challenge()];
  assert.equal((await login(email,permanent,{...independent[0],csrf:independent[1].csrf})).statusCode,403);
  const noOrigin = await app.inject({method:'POST',url:base+'/auth/login',payload:{email,password:permanent},
    headers:{cookie:independent[0].cookie,'x-csrf-token':independent[0].csrf}});
  assert.equal(noOrigin.json().error.code,'INVALID_ORIGIN');
  const deduplicatedChallenge = await challenge();
  const rejected = await Promise.all([
    login('unknown@example.test',permanent,deduplicatedChallenge),
    login('unknown@example.test',permanent,deduplicatedChallenge),
  ]);
  assert.deepEqual(rejected.map(res=>res.statusCode).sort(),[401,403]);
  assert.equal(rejected.find(res=>res.statusCode===401)?.json().error.code,'INVALID_CREDENTIALS');
  const admin = await signIn(email.toUpperCase(),permanent);
  const admin2Session = await signIn(email,permanent);
  assert.equal((await inj('POST','/auth/logout',{cookie:admin.cookie,csrf:admin2Session.csrf})).statusCode,403);
  const adminId = admin.identity.id;
  const stored = await owner.query('SELECT token_digest,csrf_digest FROM superez_admin.employee_sessions WHERE employee_id=$1',[adminId]);
  const digest = createHash('sha256').update(admin.cookie.split('=')[1]).digest('hex');
  assert.ok(stored.rows.some(row=>row.token_digest===digest && row.csrf_digest!==admin.csrf));
  assert.equal((await inj('POST','/employees/'+adminId+'/disable',{...admin,version:1})).json().error.code,'LAST_ACTIVE_ADMIN');
  const create = async (name: string, employeeEmail: string, role: string) => {
    const response = await inj('POST','/employees',{...admin,json:{email:employeeEmail,displayName:name,role}});
    assert.equal(response.statusCode,201,response.body);
    return response.json();
  };
  const staff = await create('Synthetic consultant',consultantAddress,'CONSULTANT');
  const {rows:[temporary]} = await owner.query(`SELECT password_hash,
    extract(epoch from temporary_until-created_at)::int AS seconds FROM superez_admin.employees WHERE id=$1`,[staff.employee.id]);
  assert.match(temporary.password_hash, /^\$argon2id\$v=19\$/);
  assert.ok(!temporary.password_hash.includes(staff.temporaryPassword));
  assert.equal(temporary.seconds,86400);
  assert.equal((await inj('POST','/employees',{...admin,json:{email:consultantAddress.toUpperCase(),displayName:'duplicate',role:'CONSULTANT'}})).statusCode,409);
  const challenges = [await challenge(),await challenge()];
  const contested = await Promise.all(challenges.map(pre=>login(consultantAddress,staff.temporaryPassword,pre)));
  const restricted = contested.find(res=>res.statusCode===200);
  assert.ok(restricted, contested.map(res=>res.body).join(','));
  assert.equal(contested.filter(res=>res.statusCode===200).length,1);
  assert.equal(restricted.json().passwordChangeRequired,true);
  const oldCookie = slot(restricted.headers,'sez_admin_local');
  const oldCsrf = await csrf(oldCookie);
  assert.equal((await inj('GET','/employees',{cookie:oldCookie})).json().error.code,'PASSWORD_CHANGE_REQUIRED');
  const changed = await inj('POST','/auth/change-password',{cookie:oldCookie,csrf:oldCsrf,json:{newPassword:permanent}});
  assert.equal(changed.statusCode,200,changed.body);
  const staffCookie = slot(changed.headers,'sez_admin_local');
  assert.notEqual(staffCookie,oldCookie);
  assert.equal((await inj('GET','/auth/me',{cookie:oldCookie})).statusCode,401);
  assert.equal((await inj('POST','/auth/logout',{cookie:staffCookie,csrf:oldCsrf})).statusCode,403);
  assert.equal((await inj('GET','/employees',{cookie:staffCookie})).json().error.code,'PERMISSION_DENIED');
  const staffCsrf = await csrf(staffCookie);
  assert.equal((await inj('POST','/auth/change-password',{cookie:staffCookie,csrf:staffCsrf,json:{newPassword:permanent}})).statusCode,401);
  assert.equal((await inj('POST','/auth/change-password',{cookie:staffCookie,csrf:staffCsrf,json:{currentPassword:permanent,newPassword:'short'}})).statusCode,422);
  assert.equal((await inj('POST','/employees/'+adminId+'/reset-password',{cookie:staffCookie,csrf:staffCsrf,version:1})).statusCode,403);
  const duplicates = await Promise.all([1,2].map(() => inj('POST','/employees',{
    ...admin,json:{email:'parallel-staff@example.test',displayName:'Parallel synthetic employee',role:'CONSULTANT'},
  })));
  assert.deepEqual(duplicates.map(res=>res.statusCode).sort(),[201,409]);
  assert.equal((await owner.query("SELECT count(*)::int AS total FROM superez_admin.employees WHERE email='parallel-staff@example.test'")).rows[0].total,1);

  const nextAdmin = await create('Second admin',otherAddress,'ADMIN');
  const newAdmin = await signIn(otherAddress,nextAdmin.temporaryPassword);
  const activated = await inj('POST','/auth/change-password',{...newAdmin,json:{newPassword:permanent}});
  assert.equal(activated.statusCode,200,activated.body);
  const candidateCookie = slot(activated.headers,'sez_admin_local');
  const candidate = {cookie:candidateCookie,csrf:await csrf(candidateCookie)};
  const staffPath = '/employees/' + staff.employee.id;
  const staffDTO = (await inj('GET',staffPath,admin)).json();
  assert.equal((await inj('PATCH',staffPath+'/profile',{...admin,version:staffDTO.version-1,json:{displayName:'Stale'}})).statusCode,412);
  assert.equal((await inj('PATCH',staffPath+'/profile',{...admin,version:staffDTO.version,json:{displayName:'Spoofed',role:'ADMIN'}})).statusCode,422);

  const oldChallenge = await challenge();
  const [reset, competingLogin] = await Promise.all([
    inj('POST',staffPath+'/reset-password',{...admin,version:staffDTO.version}),
    login(consultantAddress,permanent,oldChallenge),
  ]);
  assert.equal(reset.statusCode,200,reset.body);
  assert.equal((await inj('GET','/auth/me',{cookie:staffCookie})).statusCode,401);
  if (competingLogin.statusCode === 200) {
    assert.equal((await inj('GET','/auth/me',{cookie:slot(competingLogin.headers,'sez_admin_local')})).statusCode,401);
  } else assert.equal(competingLogin.statusCode,401);
  restartedApp = await buildApp(config,{pool:runtime,logStream:{ write(line) { logs.push(line); } }});
  const freshBrowser = browser(restartedApp);
  const restrictedAfterReset = await freshBrowser.signIn(consultantAddress,reset.json().temporaryPassword);
  const versionAfterConsumption = (await inj('GET',staffPath,admin)).json().version;
  const [changeRace, resetRace] = await Promise.all([
    freshBrowser.inj('POST','/auth/change-password',{...restrictedAfterReset,json:{newPassword:permanent}}),
    inj('POST',staffPath+'/reset-password',{...admin,version:versionAfterConsumption}),
  ]);
  assert.ok([200,401].includes(changeRace.statusCode));
  assert.ok([200,412].includes(resetRace.statusCode));
  const currentStaff = (await inj('GET',staffPath,admin)).json();
  const finalReset = resetRace.statusCode === 200 ? resetRace
    : await inj('POST',staffPath+'/reset-password',{...admin,version:currentStaff.version});
  assert.equal(finalReset.statusCode,200,finalReset.body);
  assert.equal((await inj('GET','/auth/me',restrictedAfterReset)).statusCode,401);
  if (changeRace.statusCode === 200) {
    assert.equal((await inj('GET','/auth/me',{cookie:slot(changeRace.headers,'sez_admin_local')})).statusCode,401);
  }
  const resetData = finalReset.json();
  await owner.query("UPDATE superez_admin.employees SET temporary_until=clock_timestamp()-interval '1 minute' WHERE id=$1",[staff.employee.id]);
  assert.equal((await login(consultantAddress,resetData.temporaryPassword)).statusCode,401);
  const disabled = await inj('POST',staffPath+'/disable',{...admin,version:resetData.employee.version});
  assert.equal(disabled.statusCode,200,disabled.body);
  assert.equal((await login(consultantAddress,permanent)).statusCode,401);
  const reactivated = await inj('POST',staffPath+'/reactivate',{...admin,version:disabled.json().version});
  assert.equal(reactivated.statusCode,200,reactivated.body);
  const revoked = await inj('POST',staffPath+'/revoke-sessions',{...admin,version:reactivated.json().version});
  assert.equal(revoked.statusCode,200,revoked.body);

  await assert.rejects(runtime.query("DELETE FROM superez_admin.employee_security_audit WHERE false"), /permission denied/);
  await assert.rejects(runtime.query("UPDATE superez_admin.employee_security_audit SET outcome='REJECTED' WHERE false"), /permission denied/);
  await owner.query('REVOKE INSERT ON superez_admin.employee_security_audit FROM superez_test_runtime');
  try {
    const before = (await inj('GET',staffPath,admin)).json();
    const fail = await inj('PATCH',staffPath+'/profile',{...admin,version:before.version,json:{displayName:'Must roll back'}});
    assert.equal(fail.statusCode,503,fail.body);
    assert.deepEqual((await inj('GET',staffPath,admin)).json(),before);
    const denied = await login(email,permanent);
    assert.equal(denied.statusCode,503,denied.body);
    assert.ok(!JSON.stringify(denied.headers['set-cookie']).includes('sez_admin_local='));
  } finally { await owner.query('GRANT INSERT ON superez_admin.employee_security_audit TO superez_test_runtime'); }

  const candidateId = nextAdmin.employee.id;
  const candidateDto = (await inj('GET','/employees/'+candidateId,admin)).json();
  const currentDto = (await inj('GET','/employees/'+adminId,admin)).json();
  const last = await Promise.all([
    inj('POST','/employees/'+adminId+'/disable',{...admin,version:currentDto.version}),
    inj('POST','/employees/'+candidateId+'/change-role',{...candidate,version:candidateDto.version,json:{role:'CONSULTANT'}}),
  ]);
  assert.deepEqual(last.map(res=>res.statusCode).sort(),[200,409],last.map(res=>res.body).join(','));
  assert.equal((await owner.query("SELECT count(*)::int AS count FROM superez_admin.employees WHERE role='ADMIN' AND status='ACTIVE'")).rows[0].count,1);
  const removed = last[0].statusCode === 200 ? admin : candidate;
  assert.equal((await inj('GET','/employees',removed)).statusCode,401);

  const finalEmail = last[0].statusCode === 200 ? otherAddress : email;
  const expires = await freshBrowser.signIn(finalEmail,permanent);
  await owner.query(`UPDATE superez_admin.employee_sessions SET created_at=clock_timestamp()-interval '1 hour',
    last_activity_at=clock_timestamp()-interval '40 minutes',idle_until=clock_timestamp()-interval '10 minutes'
    WHERE token_digest=$1`,[createHash('sha256').update(expires.cookie.split('=')[1]).digest('hex')]);
  assert.equal((await inj('GET','/auth/me',{cookie:expires.cookie})).statusCode,401);
  const absolute = await freshBrowser.signIn(finalEmail,permanent);
  await owner.query(`UPDATE superez_admin.employee_sessions SET created_at=clock_timestamp()-interval '9 hours',
    last_activity_at=clock_timestamp()-interval '9 hours',idle_until=clock_timestamp()-interval '1 hour',
    absolute_until=clock_timestamp()-interval '30 minutes' WHERE token_digest=$1`,[createHash('sha256').update(absolute.cookie.split('=')[1]).digest('hex')]);
  assert.equal((await inj('GET','/auth/me',{cookie:absolute.cookie})).statusCode,401);
  const logOut = await freshBrowser.signIn(finalEmail,permanent);
  const ended = await inj('POST','/auth/logout',logOut);
  assert.equal(ended.statusCode,204);
  assert.match(String(ended.headers['set-cookie']), /Max-Age=0; HttpOnly; SameSite=Strict/);
  assert.equal((await inj('GET','/auth/me',{cookie:logOut.cookie})).statusCode,401);

  if (process.env.ADMIN_TEST_OUTAGE === 'true') {
    const recovery = await freshBrowser.signIn(finalEmail,permanent);
    const preOutage = await freshBrowser.challenge();
    const dir = resolve('../../.local/postgres/test-data');
    const bin = resolve('../../.local/postgres/distribution-17.12-2/pgsql/bin');
    const postgres = resolve(bin,'postgres.exe');
    const pgCtl = resolve(bin,'pg_ctl.exe');
    const hashes = [
      [postgres,'009400781dbc21e147edaaffc0798d1815aa7dcc5ed58e3992bd7e5dc0893a1e'],
      [pgCtl,'4aedf7241b0708aa2d05c3c4d7d55ab18d9e9812a9d35ee20cadee2eb768ce2f'],
    ];
    for (const [file, expected] of hashes) assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),expected);
    await target(owner,'INTEGRATION_MIGRATION_URL','superez_test_migrator');
    await command(pgCtl,['stop','-D',dir,'-m','fast','-w','-t','20'],{windowsHide:true});
    try {
      assert.equal((await freshBrowser.inj('GET','/auth/me',recovery)).statusCode,503);
      assert.equal((await freshBrowser.login(finalEmail,permanent,preOutage)).statusCode,503);
      assert.equal((await freshBrowser.inj('PATCH',staffPath+'/profile',{...recovery,version:revoked.json().version,json:{displayName:'Unavailable'}})).statusCode,503);
      assert.equal((await restartedApp.inject('/health/live')).statusCode,200);
      assert.equal((await restartedApp.inject('/health/ready')).statusCode,503);
    } finally {
      const process = spawn(postgres,['-D',dir],{windowsHide:true,stdio:'ignore',detached:true});
      process.once('error', () => {});
      process.unref();
      for (let retry = 0; retry < 40; retry++) {
        try { await target(owner,'INTEGRATION_MIGRATION_URL','superez_test_migrator'); break; }
        catch (error) {
          if (retry === 39) throw error;
          await delay(250);
        }
      }
    }
    assert.equal((await restartedApp.inject('/health/ready')).statusCode,200);
    assert.equal((await freshBrowser.inj('GET','/auth/me',recovery)).statusCode,200);
    assert.equal((await freshBrowser.inj('GET','/auth/me',logOut)).statusCode,401);
    t.diagnostic('Real PostgreSQL fast stop, 503 fail-closed authentication and mutations, live health, restart and persisted revocation verified');
  }

  for (let attempt = 0; attempt < 6; attempt++) {
    const response = await freshBrowser.login('bounded-login@example.test',permanent);
    assert.equal(response.statusCode,attempt < 5 ? 401 : 429);
    if (attempt === 5) assert.equal(response.headers['retry-after'],'60');
  }
  const audit = await owner.query('SELECT event_type,outcome,metadata FROM superez_admin.employee_security_audit');
  for (const event of ['FIRST_ADMIN_BOOTSTRAP','LOGIN','PASSWORD_CHANGED','LOGOUT','EMPLOYEE_CREATED','PASSWORD_RESET','EMPLOYEE_DISABLED','EMPLOYEE_REACTIVATED','SESSIONS_REVOKED','LAST_ACTIVE_ADMIN']) {
    assert.ok(audit.rows.some(row=>row.event_type===event),event);
  }
  const combined = JSON.stringify([...logs,...audit.rows]);
  for (const secret of [permanent,key,staff.temporaryPassword,admin.cookie.split('=')[1],admin.csrf,consultantAddress]) assert.ok(!combined.includes(secret));
  t.diagnostic('Verified bootstrap race, temporary consumption race, last usable ADMIN race, privilege denial and audit rollback');
});

test('Admin availability, production gates and secure-cookie/OpenAPI contract', async t => {
  assert.throws(() => testConfig(undefined,{ADMIN_ENABLED:'true'}), /ADMIN_ORIGIN/);
  assert.throws(() => testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:'https://untrusted.invalid',ADMIN_SECURITY_KEY:key}), /loopback/);
  assert.throws(() => testConfig('postgresql://synthetic@example.test/db',{
    NODE_ENV:'production',ADMIN_ENABLED:'true',ADMIN_ORIGIN:'https://127.0.0.1:4302',ADMIN_SECURITY_KEY:key,
    LEAD_INTAKE_ENABLED:'false',OPENAPI_ENABLED:'false',LEAD_POLICY_VERSION:'',
  }), /loopback/);
  const existing = await buildApp(testConfig());
  t.after(() => existing.close());
  assert.equal((await existing.inject(base+'/auth/csrf')).statusCode,404);
  const runtime = createPool(testConfig(process.env.INTEGRATION_DATABASE_URL), () => {});
  await target(runtime,'INTEGRATION_DATABASE_URL','superez_test_runtime');
  const secure = await buildApp(testConfig(process.env.INTEGRATION_DATABASE_URL,{
    ADMIN_ENABLED:'true',ADMIN_ORIGIN:'https://127.0.0.1:4302',ADMIN_SECURITY_KEY:key,LEAD_INTAKE_ENABLED:'false',
  }),{pool:runtime,logStream:{write() {}}});
  t.after(async () => { await secure.close(); await runtime.end(); });
  const challenge = await secure.inject(base+'/auth/csrf');
  assert.equal(challenge.statusCode,200);
  assert.match(String(challenge.headers['set-cookie']), /^__Secure-sez_admin_login=.*; Path=\/api\/v1\/admin\/; Max-Age=300; HttpOnly; SameSite=Strict; Secure$/);
  assert.equal((await secure.inject({method:'POST',url:'/api/v1/leads',payload:synthetic()})).statusCode,503);
  const docs = await secure.inject('/docs/json');
  assert.equal(docs.statusCode,200);
  assert.ok(docs.json().paths[base+'/auth/login'].post);
  assert.ok(docs.json().paths[base+'/employees/{employeeId}/reset-password'].post);
});
