import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { mkdtemp,readFile,rmdir,unlink } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFile, spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import { test } from 'node:test';
import type { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/app.ts';
import { createPool, transaction } from '../../src/database/pool.ts';
import { migrate } from '../../src/database/migrate.ts';
import { bootstrap } from '../../src/modules/admin/bootstrap.ts';
import { synthetic, testConfig } from '../fixtures/setup.ts';
import { disposableConfig } from '../support/disposable-config.ts';
import { cleanupAdminFixtures, roleFor, testClusterDir, verifyPool } from '../support/database-target-guard.ts';

const origin = 'http://127.0.0.1:4302';
const base = '/api/v1/admin';
const permanent = 'Local synthetic passphrase 2026';
const key = randomBytes(32).toString('hex');
const command = promisify(execFile);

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
  const { record,config:ownerConfig }=await disposableConfig('migrator');
  const owner = createPool(ownerConfig, () => {});
  const cleanupPool = createPool((await disposableConfig('cleanup')).config, () => {});
  const runtimeRole = roleFor(record,'runtime');
  const {record: runtimeRecord,config:runtimeConfig}=await disposableConfig('runtime');
  const runtime = createPool(runtimeConfig, () => {});
  let cleanup = false;
  let app: FastifyInstance | undefined;
  let restartedApp: FastifyInstance | undefined;
  t.after(async () => {
    try {
      await Promise.all([app?.close(),restartedApp?.close()]);
      if (cleanup) await cleanupAdminFixtures(cleanupPool,record);
    } finally { await Promise.all([owner.end(),runtime.end(),cleanupPool.end()]); }
  });
  await verifyPool(owner,record,'migrator');
  await verifyPool(runtime,runtimeRecord,'runtime');
  await migrate(owner);
  const fixture = await owner.query('SELECT count(*)::int AS count FROM superez_admin.employees');
  if (fixture.rows[0].count) throw new Error('Use an empty isolated Admin fixture schema');
  cleanup = true;
  const {config} = await disposableConfig('runtime',{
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
  await owner.query('REVOKE INSERT ON superez_admin.employee_security_audit FROM '+runtimeRole);
  try {
    const before = (await inj('GET',staffPath,admin)).json();
    const fail = await inj('PATCH',staffPath+'/profile',{...admin,version:before.version,json:{displayName:'Must roll back'}});
    assert.equal(fail.statusCode,503,fail.body);
    assert.deepEqual((await inj('GET',staffPath,admin)).json(),before);
    const denied = await login(email,permanent);
    assert.equal(denied.statusCode,503,denied.body);
    assert.ok(!JSON.stringify(denied.headers['set-cookie']).includes('sez_admin_local='));
  } finally { await owner.query('GRANT INSERT ON superez_admin.employee_security_audit TO '+runtimeRole); }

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
    const dir = testClusterDir;
    const bin = resolve('../../.local/postgres/distribution-17.12-2/pgsql/bin');
    const postgres = resolve(bin,'postgres.exe');
    const pgCtl = resolve(bin,'pg_ctl.exe');
    const hashes = [
      [postgres,'009400781dbc21e147edaaffc0798d1815aa7dcc5ed58e3992bd7e5dc0893a1e'],
      [pgCtl,'4aedf7241b0708aa2d05c3c4d7d55ab18d9e9812a9d35ee20cadee2eb768ce2f'],
    ];
    for (const [file, expected] of hashes) assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),expected);
    await verifyPool(owner,record,'migrator');
    const [postmaster] = (await readFile(resolve(dir,'postmaster.pid'),'utf8')).split(/\r?\n/);
    assert.equal(postmaster,process.env.SUPEREZ_TEST_POSTMASTER_PID,'Outage requires a task-owned PostgreSQL process');
    const {rows:[other]} = await owner.query(`SELECT count(*)::int AS count FROM pg_stat_activity
      WHERE datname IS DISTINCT FROM current_database() AND backend_type='client backend'`);
    assert.equal(other.count,0,'Another database has an active client');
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
        try { await verifyPool(owner,record,'migrator'); break; }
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
    if (attempt === 5) {
      const retryAfter=Number(response.headers['retry-after']);
      assert.ok(Number.isInteger(retryAfter)&&retryAfter>=1&&retryAfter<=60);
    }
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
  assert.throws(() => testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:'https://untrusted.invalid',ADMIN_SECURITY_KEY:key}), /approved ingress/);
  assert.throws(() => testConfig('postgresql://synthetic@example.test/db',{
    NODE_ENV:'production',ADMIN_ENABLED:'true',ADMIN_ORIGIN:'https://127.0.0.1:4302',ADMIN_SECURITY_KEY:key,
    LEAD_INTAKE_ENABLED:'false',OPENAPI_ENABLED:'false',LEAD_POLICY_VERSION:'',
  }), /approved ingress/);
  const existing = await buildApp(testConfig());
  t.after(() => existing.close());
  assert.equal((await existing.inject(base+'/auth/csrf')).statusCode,404);
  const {record: runtimeRecord,config:runtimeConfig}=await disposableConfig('runtime');
  const runtime = createPool(runtimeConfig, () => {});
  await verifyPool(runtime,runtimeRecord,'runtime');
  const {config:secureConfig}=await disposableConfig('runtime',{
    ADMIN_ENABLED:'true',ADMIN_ORIGIN:'https://127.0.0.1:4302',ADMIN_SECURITY_KEY:key,LEAD_INTAKE_ENABLED:'false',
  });
  const secure = await buildApp(secureConfig,{pool:runtime,logStream:{write() {}}});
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

test('Catalog Admin drafts persist with restricted runtime permissions', {timeout:30000}, async t => {
  const {record,config}=await disposableConfig('runtime',{
    ADMIN_ENABLED:'true', ADMIN_ORIGIN:origin, ADMIN_SECURITY_KEY:key, CATALOG_ENABLED:'true',
  });
  const owner=createPool((await disposableConfig('migrator')).config,()=>{});
  const runtime=createPool(config,()=>{});
  t.after(async()=>{await Promise.all([owner.end(),runtime.end()]);});
  await verifyPool(owner,record,'migrator');
  await verifyPool(runtime,record,'runtime');
  const {grantCatalogDraftRuntime}=await import('../../src/modules/admin/catalog-draft-grants.ts');
  await transaction(owner,async db=>{
    await grantCatalogDraftRuntime(db,roleFor(record,'runtime'));
    await db.query(`GRANT SELECT ON superez_catalog.visible_categories, superez_catalog.published_products TO ${roleFor(record,'runtime')}`);
  });
  await bootstrap(owner,'catalog-admin@example.test','Synthetic Catalog Admin',permanent);
  const app=await buildApp(config,{pool:runtime,logStream:{write(){}}});
  try {
    const {inj,signIn}=browser(app);
    const auth=await signIn('catalog-admin@example.test',permanent);
    const route='/catalog/drafts';
    assert.equal((await inj('GET',route)).statusCode,401);
    const fields={slug:'apm-disposable-draft',destination:'ha-noi',nameKo:null,nameVi:null,summaryKo:null,summaryVi:null};
    const json={...fields,category:'accommodation'};
    assert.equal((await inj('POST',route,{...auth,csrf:'invalid',json})).statusCode,403);
    const created=await inj('POST',route,{...auth,json});
    assert.equal(created.statusCode,201,created.body);
    const {id,revision}=created.json();
    assert.equal(revision,1);
    assert.equal((await inj('POST',route,{...auth,json})).statusCode,409);
    const content=[{id:'90dd6df1-2f7c-4e0b-b305-cea5507a0450',kind:'faq',headingKo:'FAQ (KO)',headingVi:'FAQ (VI)',bodyKo:'Answer (KO)',bodyVi:'Answer (VI)'}];
    const updated=await inj('PATCH',route+'/'+id,{...auth,json:{...fields,nameVi:'Test',revision,overviewVi:'Overview',content}});
    assert.equal(updated.statusCode,200,updated.body);
    assert.equal(updated.json().revision,2);
    const reopened=await inj('GET',route+'/'+id,auth);
    assert.equal(reopened.statusCode,200,reopened.body);
    assert.deepEqual(reopened.json().content,content);
    assert.equal(reopened.json().overviewVi,'Overview');
    const bad=await inj('PATCH',route+'/'+id,{...auth,json:{...fields,revision:2,content:[{...content[0],headingKo:null}]}});
    assert.equal(bad.statusCode,422,bad.body);
    assert.equal((await inj('GET',route+'/'+id,auth)).json().revision,2);
    const list=await inj('GET',route+'?page=1&category=accommodation',auth);
    assert.equal(list.statusCode,200,list.body);
    assert.equal(list.json().items.find((item:{id:string})=>item.id===id)?.revision,2);
    const inventory=await inj('GET','/catalog/inventory?category=accommodation&q=apm-disposable&publication=draft&sort=slug',auth);
    assert.equal(inventory.statusCode,200,inventory.body);
    assert.equal(inventory.json().total,1);
    assert.equal(inventory.json().counts.draft,1);
    assert.equal(inventory.json().items[0].id,id);
    assert.equal(inventory.json().items[0].salesStatus,'closed');
    await owner.query(`INSERT INTO superez_catalog.products
      (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
       cover_url,cover_alt_ko,cover_alt_vi,price_mode,publication,sales_status,verified_at,first_published_at)
      VALUES(gen_random_uuid(),'accommodation','apm-disposable-published','ha-noi',
       'Fixture','Fixture','Fixture','Fixture','Fixture','Fixture',
       '/assets/test.jpg','Fixture','Fixture','quote-only','published','inquiry',now(),now())`);
    const published=await inj('GET','/catalog/inventory?publication=published',auth);
    assert.equal(published.statusCode,200,published.body);
    assert.equal(published.json().total,1);
    assert.equal(published.json().items[0].slug,'apm-disposable-published');
    assert.equal(published.json().items[0].editable,true);
    const start='/catalog/tours';
    const attempt={attempt:randomBytes(16).toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5'),
      name:'Disposable wizard tour',locale:'vi',destination:'ha-noi',format:'day',durationMinutes:180};
    const wizard=await inj('POST',start,{...auth,json:attempt});
    assert.equal(wizard.statusCode,201,wizard.body);
    assert.equal((await inj('POST',start,{...auth,json:attempt})).json().id,wizard.json().id);
    assert.equal((await inj('POST',start,{...auth,json:{...attempt,format:'multi-day'}})).statusCode,422);
    const wizardId=wizard.json().id;
    const fixture=await readFile(new URL('../../../web/public/assets/brand/zizi-mascot.png',import.meta.url));
    const mediaDir=await mkdtemp(resolve(testClusterDir,'../shared-media-test-'));
    const previousMediaDir=process.env.SUPEREZ_MEDIA_DIRECTORY;
    process.env.SUPEREZ_MEDIA_DIRECTORY=mediaDir;
    const checksum=createHash('sha256').update(fixture).digest('hex');
    t.after(async()=>{
      if(previousMediaDir===undefined)delete process.env.SUPEREZ_MEDIA_DIRECTORY;
      else process.env.SUPEREZ_MEDIA_DIRECTORY=previousMediaDir;
      for(const sub of ['original','display']){
        await unlink(resolve(mediaDir,sub,checksum+'.png')).catch(()=>{});
        await rmdir(resolve(mediaDir,sub)).catch(()=>{});
      }
      await unlink(resolve(mediaDir,'thumbnail',checksum+'.webp'));
      await rmdir(resolve(mediaDir,'thumbnail'));
      await rmdir(mediaDir);
    });
    const uploaded=await inj('POST','/catalog/media',{...auth,json:{filename:'fixture.png',data:fixture.toString('base64')}});
    assert.equal(uploaded.statusCode,201,uploaded.body);
    assert.equal(uploaded.json().id,checksum);
    assert.equal((await inj('POST','/catalog/media',{...auth,json:{filename:'duplicate.png',data:fixture.toString('base64')}})).json().id,checksum);
    assert.equal((await inj('POST','/catalog/media',{...auth,json:{filename:'bad.png',data:'AAAA'}})).statusCode,422);
    assert.equal((await inj('POST','/catalog/media',{...auth,csrf:'invalid',json:{filename:'bad.png',data:'AAAA'}})).statusCode,403);
    const mediaPath='/api/v1/catalog/media/'+checksum;
    assert.equal((await app.inject({url:mediaPath})).statusCode,404);
    const privateImage=await inj('GET','/catalog/media/'+checksum,auth);
    assert.equal(privateImage.statusCode,200);
    assert.equal(privateImage.headers['content-type'],'image/png');
    await owner.query("INSERT INTO superez_catalog.product_source_review(product_id,source_key,source_snapshot) VALUES($1,'test:tour','{}')",[wizardId]);
    const denied=await inj('POST','/catalog/products/'+wizardId+'/publish',{...auth,json:{revision:1}});
    assert.equal(denied.statusCode,422,denied.body);
    assert.equal(denied.json().error.code,'TOUR_SOURCE_REVIEW_REQUIRED');
    const {rows:[image]}=await owner.query(`INSERT INTO superez_catalog.product_media
      (id,product_id,kind,url,alt_ko,alt_vi,position)
      VALUES(gen_random_uuid(),$1,'image','/assets/test.jpg','Test','Test',0) RETURNING id`,[wizardId]);
    const {rows:[secondImage]}=await owner.query(`INSERT INTO superez_catalog.product_media
      (id,product_id,kind,url,alt_ko,alt_vi,position)
      VALUES(gen_random_uuid(),$1,'image','/assets/test-2.jpg','Second','Second',1) RETURNING id`,[wizardId]);
    const savedTour=await inj('PATCH',route+'/'+wizardId,{...auth,json:{...fields,slug:wizard.json().slug,revision:1,
      nameVi:'Tour test VI',nameKo:'Tour test KO',summaryVi:'Summary VI',summaryKo:'Summary KO',overviewVi:'Details VI',overviewKo:'Details KO',
      finance:{unit:'person',costAmount:60000,costCurrency:'KRW',saleAmount:100000,saleCurrency:'KRW'},
      pricing:{mode:'tiered',currency:'VND',minGuests:1,maxGuests:4,fixed:100000,tiers:[{from:3,to:4,amount:80000},{from:1,to:2,amount:100000}]},
      coverMediaId:image.id,
      attachAssetIds:[checksum],
      addVideo:{url:'https://youtu.be/aaaaaaaaaaa',titleVi:'Video VI',titleKo:'Video KO'},
      placements:['homepage','marketplace'],styles:['family'],
      galleryEdit:[{id:secondImage.id,altKo:'Second KO',altVi:'Second VI',captionKo:'Caption KO',captionVi:'Caption VI'},{id:image.id,altKo:'First KO',altVi:'First VI'}],
      content:[{...content[0],kind:'section'}].map(item=>({...item,id:randomBytes(16).toString('hex').replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/,'$1-$2-$3-$4-$5')}))}});
    assert.equal(savedTour.statusCode,200,savedTour.body);
    assert.equal(savedTour.json().finance.profit,40000);
    assert.equal(savedTour.json().priceAmount,80000);
    assert.equal(savedTour.json().pricing.tiers[0].from,1);
    const simulation=await inj('POST','/catalog/tours/pricing-preview',{...auth,json:{pricing:savedTour.json().pricing,guests:3}});
    const {reference,each,total}=simulation.json();
    assert.deepEqual({reference,each,total},{reference:80000,each:80000,total:240000});
    const invalidPricing=await inj('POST','/catalog/tours/pricing-preview',{...auth,json:{
      pricing:{...savedTour.json().pricing,tiers:[{from:1,to:3,amount:10},{from:3,to:4,amount:10}]},guests:3,
    }});
    assert.equal(invalidPricing.statusCode,422);
    assert.deepEqual(savedTour.json().placements,['homepage','marketplace']);
    assert.deepEqual(savedTour.json().styles,['family']);
    assert.equal(savedTour.json().coverUrl,'/assets/test.jpg');
    assert.equal(savedTour.json().gallery[0].id,secondImage.id);
    assert.equal(savedTour.json().gallery[0].captionVi,'Caption VI');
    assert.equal(savedTour.json().videos[0].url,'https://www.youtube.com/watch?v=aaaaaaaaaaa');
    const duplicateRoute='/catalog/tours/'+wizardId+'/duplicate';
    const copied=await inj('POST',duplicateRoute,{...auth,json:{revision:savedTour.json().revision}});
    assert.equal(copied.statusCode,201,copied.body);
    const clone=copied.json(),source=savedTour.json();
    assert.notEqual(clone.id,source.id);
    assert.notEqual(clone.slug,source.slug);
    assert.equal(clone.publication,'draft');
    assert.equal(clone.salesStatus,'closed');
    assert.equal(clone.coverUrl,source.coverUrl);
    assert.deepEqual(clone.styles,source.styles);
    assert.deepEqual(clone.pricing,source.pricing);
    assert.deepEqual(clone.placements,[]);
    assert.deepEqual(clone.gallery.map((item:{url:string})=>item.url),source.gallery.map((item:{url:string})=>item.url));
    assert.equal(clone.gallery[0].captionVi,'Caption VI');
    assert.notEqual(clone.gallery[0].id,source.gallery[0].id);
    assert.notEqual(clone.content[0].id,source.content[0].id);
    assert.equal(clone.videos[0].url,source.videos[0].url);
    assert.equal((await inj('POST',duplicateRoute,{...auth,json:{revision:1}})).statusCode,409);
    const clonePath=route+'/'+clone.id;
    const publicPricing='/api/v1/catalog/products/'+clone.slug+'/pricing';
    const getPublicPricing=()=>app.inject({url:publicPricing});
    const estimatePublic=(payload:Record<string,unknown>)=>app.inject({method:'POST',url:publicPricing+'/estimate',payload});
    assert.equal((await getPublicPricing()).statusCode,404);
    assert.equal((await estimatePublic({adults:2})).statusCode,404);
    const cloneFields={slug:clone.slug,destination:clone.destination,nameVi:clone.nameVi,nameKo:clone.nameKo,
      summaryVi:clone.summaryVi,summaryKo:clone.summaryKo};
    const patchClone=(revision:number,data:Record<string,unknown>)=>inj('PATCH',clonePath,{...auth,json:{...cloneFields,revision,...data}});
    const invalidNights=await patchClone(clone.revision,{serviceFormat:'multi-day',durationMinutes:7200,durationNights:9});
    assert.equal(invalidNights.statusCode,422,invalidNights.body);
    assert.deepEqual(invalidNights.json().error.fields,[{path:'durationNights',code:'NIGHTS_EXCEED_DURATION'}]);
    const tooManyGuests=await patchClone(clone.revision,{pricing:{...clone.pricing,maxGuests:2}});
    assert.equal(tooManyGuests.statusCode,422);
    assert.ok(tooManyGuests.json().error.fields[0].path.startsWith('pricing.tiers.'));

    const cover=clone.gallery.find((item:{url:string})=>item.url===clone.coverUrl);
    assert.ok(cover);
    const galleryEdit=clone.gallery.map((item:{id:string;altVi:string;altKo:string})=>({
      id:item.id,altVi:item.id===cover.id?'Cover caption revised':item.altVi,altKo:item.altKo,
    }));
    const firstMediaSave=await patchClone(clone.revision,{galleryEdit});
    assert.equal(firstMediaSave.statusCode,200,firstMediaSave.body);
    assert.equal(firstMediaSave.json().revision,(await inj('GET',clonePath,auth)).json().revision);
    const days=[1,2].map(dayNumber=>({id:'day-'+dayNumber,dayNumber,titleVi:'Test day '+dayNumber,titleKo:'Test day '+dayNumber,
      overviewVi:'',overviewKo:'',meals:{breakfast:false,lunch:false,dinner:false},
      accommodationVi:'',accommodationKo:'',transportVi:'',transportKo:'',images:[],activities:[]}));
    const secondMediaSave=await patchClone(firstMediaSave.json().revision,{galleryEdit,itinerary:{days}});
    assert.equal(secondMediaSave.statusCode,200,secondMediaSave.body);
    const publishClone='/catalog/products/'+clone.id+'/publish';
    const excess=await inj('POST',publishClone,{...auth,json:{revision:secondMediaSave.json().revision}});
    assert.equal(excess.statusCode,422,excess.body);
    assert.equal(excess.json().error.code,'TOUR_ITINERARY_EXCEEDS_DURATION');
    assert.deepEqual(excess.json().error.fields,[{path:'itinerary.days.1',code:'EXCEEDS_DURATION'}]);
    assert.equal((await inj('GET',clonePath,auth)).json().itinerary.days.length,2);
    const corrected=await patchClone(secondMediaSave.json().revision,{itinerary:{days:[days[0]]}});
    assert.equal(corrected.statusCode,200,corrected.body);
    const clonePublished=await inj('POST',publishClone,{...auth,json:{revision:corrected.json().revision}});
    assert.equal(clonePublished.statusCode,200,clonePublished.body);
    const tierConfig=(await getPublicPricing()).json();
    assert.equal(tierConfig.mode,'tiered');
    assert.equal(tierConfig.currency,'VND');
    assert.deepEqual(tierConfig.reference.tier,{from:3,to:4,amount:80000});
    const vndEstimate=await estimatePublic({adults:3});
    assert.equal(vndEstimate.statusCode,200,vndEstimate.body);
    assert.equal(vndEstimate.json().total,total);
    assert.deepEqual(vndEstimate.json().appliedTier,tierConfig.reference.tier);
    for(const data of [
      {adults:5},{adults:-1},{adults:3,departureDate:'2027-02-29'},{adults:3,childAges:[18]},
      {adults:2,childAges:[11]},{adults:3,packageId:'unknown'},{adults:3,surchargeIds:['unknown']},
      {adults:3,surchargeIds:['duplicate','duplicate']},{adults:3,total:1},{adults:'3'},
    ]){
      const invalid=await estimatePublic(data);
      assert.equal(invalid.statusCode,422,JSON.stringify(data)+' '+invalid.body);
    }
    const closedClone=await inj('POST','/catalog/tours/'+clone.id+'/sales',{...auth,json:{revision:clonePublished.json().revision,active:false}});
    assert.equal(closedClone.statusCode,200,closedClone.body);
    assert.equal((await estimatePublic({adults:3})).statusCode,404);
    const openClone=await inj('POST','/catalog/tours/'+clone.id+'/sales',{...auth,json:{revision:closedClone.json().revision,active:true}});
    assert.equal(openClone.statusCode,200,openClone.body);
    let quoteRevision=openClone.json().revision;
    for(const [mode,expected] of [['fixed',300000],['group',200000],['quote-only',null]] as const){
      if(mode==='quote-only'){
        const rejected=await patchClone(quoteRevision,{pricing:{...clone.pricing,mode,tiers:[]}});
        assert.equal(rejected.statusCode,422);
        assert.equal(rejected.json().error.code,'INCOMPLETE_TOUR_PRICE');
        const paused=await inj('POST','/catalog/tours/'+clone.id+'/sales',{...auth,json:{revision:quoteRevision,active:false}});
        assert.equal(paused.statusCode,200,paused.body);
        quoteRevision=paused.json().revision;
      }
      const updated=await patchClone(quoteRevision,{pricing:{...clone.pricing,currency:'KRW',mode,tiers:[],
        fixed:100000,groupAmount:200000,notes:{taxIncluded:true,conditionsVi:'Public',conditionsKo:'Public KO',
          notesVi:'ADMIN-ONLY PRIVATE NOTE',notesKo:'ADMIN-ONLY PRIVATE NOTE'}}});
      assert.equal(updated.statusCode,200,updated.body);
      quoteRevision=updated.json().revision;
      if(mode==='quote-only'){
        const inquiry=await inj('POST','/catalog/tours/'+clone.id+'/sales',{...auth,json:{revision:quoteRevision,active:true}});
        assert.equal(inquiry.statusCode,200,inquiry.body);
        quoteRevision=inquiry.json().revision;
      }
      const config=await getPublicPricing();
      assert.equal(config.statusCode,200,config.body);
      assert.equal(config.json().revision,quoteRevision);
      assert.equal(config.json().mode,mode);
      assert.equal(config.json().terms.taxIncluded,true);
      assert.ok(!config.body.includes('ADMIN-ONLY'));
      assert.ok(!('finance' in config.json()));
      const quote=await estimatePublic({adults:3,departureDate:'2027-03-15'});
      assert.equal(quote.statusCode,200,quote.body);
      assert.equal(quote.json().mode,mode);
      assert.equal(quote.json().currency,'KRW');
      assert.equal(quote.json().total,expected);
      assert.ok(!quote.body.includes('ADMIN-ONLY'));
    }
    const cloneHidden=await inj('POST','/catalog/products/'+clone.id+'/unpublish',{...auth,json:{revision:quoteRevision}});
    assert.equal(cloneHidden.statusCode,200,cloneHidden.body);
    assert.equal((await getPublicPricing()).statusCode,404);
    assert.equal((await estimatePublic({adults:3})).statusCode,404);
    const illustrativeSlug='apm-price-preview-only';
    const {rows:[illustrative]}=await owner.query(`INSERT INTO superez_catalog.products
      (id,category_id,slug,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
        cover_url,cover_alt_ko,cover_alt_vi,publication,sales_status,first_published_at,illustrative,price_mode)
      SELECT gen_random_uuid(),category_id,$2,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
        cover_url,cover_alt_ko,cover_alt_vi,'published','closed',now(),true,'quote-only'
      FROM superez_catalog.products WHERE id=$1 RETURNING id`,[clone.id,illustrativeSlug]);
    await owner.query(`INSERT INTO superez_catalog.private_tour_pricing(product_id,currency,configuration)
      SELECT $1,currency,configuration FROM superez_catalog.private_tour_pricing WHERE product_id=$2`,[illustrative.id,clone.id]);
    assert.equal((await app.inject({url:'/api/v1/catalog/products/'+illustrativeSlug+'/pricing'})).statusCode,404);
    let rateStatus=200;
    for(let index=0;index<31;index++){
      const check=await app.inject({url:publicPricing,remoteAddress:'192.0.2.44'});
      rateStatus=check.statusCode;
    }
    assert.equal(rateStatus,429);
    const refusedVideo=await inj('PATCH',route+'/'+wizardId,{...auth,json:{...fields,slug:wizard.json().slug,revision:2,
      addVideo:{url:'https://www.youtube.com.example.test/watch?v=aaaaaaaaaaa',titleVi:'Video VI',titleKo:'Video KO'},
    }});
    assert.equal(refusedVideo.statusCode,422,refusedVideo.body);
    const refusedCover=await inj('PATCH',route+'/'+wizardId,{...auth,json:{...fields,slug:wizard.json().slug,revision:2,
      galleryEdit:[{id:secondImage.id,altKo:'Second KO',altVi:'Second VI'}],
    }});
    assert.equal(refusedCover.statusCode,422,refusedCover.body);
    assert.equal(refusedCover.json().error.code,'CATALOG_COVER_MUST_BE_REPLACED');
    assert.equal(savedTour.json().gallery[1].altVi,'First VI');
    assert.equal(savedTour.json().gallery[2].url,mediaPath);
    assert.equal((await inj('GET',route+'/'+wizardId,auth)).json().finance.margin,40);
    await owner.query(`UPDATE superez_catalog.products SET verified_at=now(),cover_url='/assets/test.jpg',
      cover_alt_vi='Test',cover_alt_ko='Test' WHERE id=$1`,[wizardId]);
    const publicPath='/api/v1/catalog/products/'+wizard.json().slug;
    assert.equal((await app.inject({url:publicPath})).statusCode,404);
    const live=await inj('POST','/catalog/products/'+wizardId+'/publish',{...auth,json:{revision:3}});
    assert.equal(live.statusCode,200,live.body);
    assert.equal(live.json().salesStatus,'open');
    const publicTour=await app.inject({url:publicPath});
    assert.equal(publicTour.statusCode,200);
    assert.equal((await app.inject({url:mediaPath})).statusCode,200);
    assert.equal(publicTour.json().price.currency,'VND');
    assert.equal(publicTour.json().price.amount,80000);
    assert.equal(publicTour.json().finance,undefined);
    assert.equal(publicTour.json().costAmount,undefined);
    assert.equal((await inj('GET',route+'/'+wizardId,auth)).json().content.length,1);
    const introPayload={...fields,slug:wizard.json().slug,revision:live.json().revision,
      nameVi:'Tour test VI',nameKo:'Tour test KO',summaryVi:'Summary VI',summaryKo:'Summary KO'};
    const retained=live.json().content;
    const first={id:crypto.randomUUID(),kind:'highlight',headingVi:null,headingKo:null,bodyVi:'Điểm một',bodyKo:'첫 번째'};
    const second={...first,id:crypto.randomUUID(),bodyVi:'Điểm hai',bodyKo:'두 번째'};
    const invalidIntro=await inj('PATCH',route+'/'+wizardId,{...auth,json:{...introPayload,
      content:[...retained,{...first,bodyKo:''}]}});
    assert.equal(invalidIntro.statusCode,422,invalidIntro.body);
    assert.ok(invalidIntro.json().error.fields.some((issue:{path:string})=>issue.path==='content.1.bodyKo'));
    const savedIntro=await inj('PATCH',route+'/'+wizardId,{...auth,json:{...introPayload,content:[...retained,first,second]}});
    assert.equal(savedIntro.statusCode,200,savedIntro.body);
    const edited={...first,bodyVi:'Điểm đã sửa',bodyKo:'수정'};
    const reordered=await inj('PATCH',route+'/'+wizardId,{...auth,json:{...introPayload,
      revision:savedIntro.json().revision,content:[second,...retained,edited]}});
    assert.equal(reordered.statusCode,200,reordered.body);
    const highlights=(items:typeof first[])=>items.filter(item=>item.kind==='highlight').map(item=>[item.bodyVi,item.bodyKo]);
    assert.deepEqual(highlights((await inj('GET',route+'/'+wizardId,auth)).json().content),
      [[second.bodyVi,second.bodyKo],[edited.bodyVi,edited.bodyKo]]);
    const removed=await inj('PATCH',route+'/'+wizardId,{...auth,json:{...introPayload,
      revision:reordered.json().revision,content:[...retained,edited]}});
    assert.equal(removed.statusCode,200,removed.body);
    assert.deepEqual((await app.inject({url:publicPath})).json().content
      .filter((item:{kind:string})=>item.kind==='highlight').map((item:{body:unknown})=>item.body),
    [{vi:edited.bodyVi,ko:edited.bodyKo}]);
    const salesRoute='/catalog/tours/'+wizardId+'/sales';
    const paused=await inj('POST',salesRoute,{...auth,json:{revision:removed.json().revision,active:false}});
    assert.equal(paused.statusCode,200,paused.body);
    assert.equal(paused.json().salesStatus,'closed');
    assert.equal((await app.inject({url:publicPath})).json().salesStatus,'closed');
    const pausedInventory=await inj('GET','/catalog/inventory?category=private-tours&closedPublished=true',auth);
    assert.equal(pausedInventory.statusCode,200,pausedInventory.body);
    assert.equal(pausedInventory.json().metrics.closedPublished,1);
    assert.equal(pausedInventory.json().items[0].priceCurrency,'VND');
    const privateInventory=await inj('GET','/catalog/inventory?category=private-tours&nonPublic=true',auth);
    assert.equal(privateInventory.statusCode,200,privateInventory.body);
    assert.deepEqual(privateInventory.json().items.map((item:{id:string})=>item.id),[clone.id]);
    assert.equal((await inj('POST',salesRoute,{...auth,json:{revision:live.json().revision,active:true}})).statusCode,409);
    const resumed=await inj('POST',salesRoute,{...auth,json:{revision:paused.json().revision,active:true}});
    assert.equal(resumed.statusCode,200,resumed.body);
    assert.equal(resumed.json().salesStatus,'open');
    const hidden=await inj('POST','/catalog/products/'+wizardId+'/unpublish',{...auth,json:{revision:resumed.json().revision}});
    assert.equal(hidden.statusCode,200,hidden.body);
    assert.equal((await app.inject({url:publicPath})).statusCode,404);
    assert.equal((await app.inject({url:mediaPath})).statusCode,404);
    const tour=await inj('POST',route,{...auth,json:{...fields,category:'private-tours',slug:'apm-disposable-bulk-tour'}});
    assert.equal(tour.statusCode,201,tour.body);
    const bulk='/catalog/tours/archive';
    const selection={id:tour.json().id,revision:tour.json().revision};
    assert.equal((await inj('POST',bulk,{...auth,csrf:'invalid',json:{items:[selection]}})).statusCode,403);
    assert.equal((await inj('POST',bulk,{...auth,json:{items:[selection,{id,revision:2}]}})).statusCode,409);
    assert.equal((await inj('GET',route+'/'+selection.id,auth)).json().publication,'draft');
    const bulkResult=await inj('POST',bulk,{...auth,json:{items:[selection]}});
    assert.equal(bulkResult.statusCode,200,bulkResult.body);
    assert.equal(bulkResult.json().archived,1);
    assert.equal((await inj('PATCH',route+'/'+id,{...auth,json:{...fields,revision}})).statusCode,409);
    await assert.rejects(runtime.query("UPDATE superez_catalog.products SET publication='published' WHERE id=$1",[id]),{code:'23514'});
    const archived=await inj('POST',route+'/'+id+'/archive',{...auth,json:{revision:2}});
    assert.equal(archived.statusCode,200,archived.body);
    assert.equal(archived.json().publication,'archived');
    const {rows}=await owner.query('SELECT action FROM superez_catalog.admin_product_audit WHERE product_id=$1 ORDER BY revision',[id]);
    assert.deepEqual(rows.map(row=>row.action),['created','updated','archived']);
    assert.equal((await app.inject({url:'/api/v1/catalog/products/'+fields.slug})).statusCode,404);
  }finally{await app.close();}
});
