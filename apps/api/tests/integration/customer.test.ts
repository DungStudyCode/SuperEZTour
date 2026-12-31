import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { Pool } from 'pg';
import { buildApp } from '../../src/app.ts';
import { migrate } from '../../src/database/migrate.ts';
import { bootstrap } from '../../src/modules/admin/bootstrap.ts';
import { dispatchMail, maintainAccounts } from '../../src/modules/customer/delivery.ts';
import { randomBytes } from 'node:crypto';
import { customerOptions, type CustomerMail } from '../../src/modules/customer/options.ts';
import { synthetic, testConfig } from '../fixtures/setup.ts';

const origin='https://localhost:3443';
const p='/api/v1/customer';
const email=randomUUID()+'@example.invalid';
const second=randomUUID()+'@example.invalid';
const password='Isolated customer passphrase 2026.';
const replacement='Isolated replacement customer passphrase.';
const consent={name:'Travel customer',locale:'ko',terms:true,privacy:true,consentVersion:'customer-policy-qa'};
const cookie=(headers:Record<string,unknown>,prefix:string)=>{
  const values=Array.isArray(headers['set-cookie'])?headers['set-cookie']:[headers['set-cookie']];
  const value=values.find(line=>typeof line==='string'&&line.startsWith(prefix+'='));
  assert.ok(value);
  return String(value).split(';')[0];
};

test('customer account end-to-end API and isolated PostgreSQL', {timeout:120000}, async t=>{
  const connectionString=process.env.AUTH_ISOLATED_TEST_URL;
  assert.ok(connectionString,'Explicit disposable AUTH target required');
  const url=new URL(connectionString);
  assert.equal(url.origin,'null');
  assert.equal(url.hostname,'127.0.0.1');
  assert.equal(url.port,'35437');
  assert.equal(url.pathname,'/superez_auth_test');
  assert.equal(url.username,'postgres');
  assert.equal(url.search+url.hash,'');
  const pool=new Pool({connectionString,max:4,connectionTimeoutMillis:2000});
  t.after(()=>pool.end());
  const guard=await pool.query(`SELECT current_database() AS database,
    shobj_description(oid,'pg_database') AS marker FROM pg_database WHERE datname=current_database()`);
  assert.deepEqual(guard.rows,[{database:'superez_auth_test',marker:'superez-auth-disposable-031'}]);
  await migrate(pool);
  assert.deepEqual(await migrate(pool),[]);
  const migrationClient=await pool.connect();
  try {
    await migrationClient.query('BEGIN');
    await migrationClient.query('DROP SCHEMA superez_customer CASCADE');
    assert.equal((await migrationClient.query("SELECT to_regclass('superez_customer.accounts') AS accounts")).rows[0].accounts,null);
  } finally {
    await migrationClient.query('ROLLBACK');
    migrationClient.release();
  }
  assert.equal((await pool.query("SELECT to_regclass('superez_customer.accounts') AS accounts")).rows[0].accounts,'superez_customer.accounts');
  const adminPassword='Employee isolated secret for QA.';
  const adminEmail='staff@example.invalid';
  if (!(await pool.query('SELECT 1 FROM superez_admin.employees WHERE email=$1',[adminEmail])).rowCount)
    await bootstrap(pool,adminEmail,'Synthetic operator',adminPassword);
  const inbox:CustomerMail[]=[];
  const logs:string[]=[];
  const app=await buildApp(testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,ADMIN_SECURITY_KEY:'ea'.repeat(32),OPENAPI_ENABLED:'false'}),{
    pool, customer:{origin,pool,allowDeletion:true,kakao:{clientId:'isolated'},consentVersion:'customer-policy-qa',
      termsUrl:origin+'/terms',privacyUrl:origin+'/privacy',deliver:async message=>{inbox.push(message);}},
    logStream:{write:line=>logs.push(line)},
  });
  t.after(()=>app.close());
  async function call(method:'GET'|'POST'|'PUT',path:string,payload?:object,session?:string,extra:Record<string,string>={},remoteAddress?:string) {
    return app.inject({method,url:path,remoteAddress,headers:{
      ...(payload ? {origin,'content-type':'application/json'} : {}),
      ...(session ? {cookie:session} : {}),...extra,
    },payload});
  }
  const take=(purpose:string,address:string)=>{
    const message=inbox.findLast(x=>x.purpose===purpose&&x.to===address);
    assert.ok(message?.link);
    return new URLSearchParams(new URL(message.link).hash.slice(1)).get('token')!;
  };
  async function register(address:string) {
    assert.equal((await call('POST',p+'/register',{...consent,email:address,password})).statusCode,202);
    const token=take('verify',address);
    assert.equal((await call('POST',p+'/verify',{token})).statusCode,200);
    assert.equal((await call('POST',p+'/verify',{token})).statusCode,422);
  }
  const login=async(address:string,value=password)=>call('POST',p+'/login',{email:address,password:value,remember:true});
  const session=async(address:string,value=password)=>{
    const response=await login(address,value);
    assert.equal(response.statusCode,200,response.body);
    return cookie(response.headers,'__Host-superez-customer');
  };

  await register(email);
  const prior=inbox.length;
  assert.equal((await call('POST',p+'/register',{...consent,email,password})).statusCode,202);
  assert.equal(inbox.length,prior);
  assert.equal((await login(email,'Incorrect isolated secret')).statusCode,401);
  const rateEmail=randomUUID()+'@example.invalid';
  const rateLogin=()=>call('POST',p+'/login',{email:rateEmail,password:'Incorrect isolated secret'},undefined,{},'127.0.0.2');
  for(let i=0;i<8;i++)assert.equal((await rateLogin()).statusCode,401);
  assert.equal((await rateLogin()).statusCode,429);
  const s1=await session(email);
  const s2=await session(email);
  assert.equal((await call('POST',p+'/logout',{},s1,{origin:'https://invalid.example'})).statusCode,403);
  const self=(await call('GET',p+'/session',undefined,s1)).json();
  assert.equal(self.emailVerified,true);
  assert.equal((await call('GET',p+'/session',undefined,s1,{'x-customer-id':randomUUID()})).statusCode,401);
  const renamed=await call('POST',p+'/profile',{name:'New synthetic name',email,phone:'+82 10 1234 5678',locale:'vi',revision:self.revision},s1);
  assert.equal(renamed.statusCode,200,renamed.body);
  assert.equal(renamed.json().phone,'+82 10 1234 5678');
  process.env.SUPEREZ_MEDIA_DIRECTORY=resolve('.local/auth-full-isolated-media');
  const avatar=(await readFile('apps/web/public/assets/brand/zizi-mascot.png')).toString('base64');
  const uploaded=await call('POST',p+'/profile',{name:'New synthetic name',email,phone:'+82 10 1234 5678',revision:renamed.json().revision,avatar},s1);
  assert.equal(uploaded.statusCode,200,uploaded.body);
  assert.equal((await call('GET',p+'/avatar',undefined,s1)).statusCode,200);
  assert.equal((await call('GET',p+'/avatar')).statusCode,401);
  const stale=await call('POST',p+'/profile',{name:'Stale',email,phone:'',revision:self.revision},s1);
  assert.equal(stale.statusCode,409);

  const timestamp=new Date().toISOString();
  const trip={id:randomUUID(),name:'Đà Nẵng',destinationIds:['da-nang','hanoi'],primaryDestinationId:'da-nang',
    items:[],createdAt:timestamp,updatedAt:timestamp,travelWindow:null,party:null};
  const read=async(current:string)=> (await call('GET',p+'/trips',undefined,current)).json();
  const before=await read(s1);
  assert.equal(before.trips.length,0);
  assert.equal((await call('POST',p+'/trips/merge',{confirm:false,trips:[trip]},s1)).statusCode,422);
  assert.deepEqual((await call('POST',p+'/trips/merge',{confirm:true,trips:[trip]},s1)).json().acceptedIds,[trip.id]);
  assert.deepEqual((await call('POST',p+'/trips/merge',{confirm:true,trips:[trip]},s1)).json().acceptedIds,[trip.id]);
  const fromOther=await read(s2);
  assert.equal(fromOther.trips.length,1);
  assert.equal((await call('PUT',p+'/trips',{...before,trips:[trip]},s1)).statusCode,409);
  const updated=await call('PUT',p+'/trips',{...fromOther,trips:[{...trip,name:'Trip renamed'}]},s1);
  assert.equal(updated.statusCode,200,updated.body);
  assert.equal((await read(s2)).trips[0].name,'Trip renamed');

  await register(second);
  const other=await session(second);
  assert.deepEqual((await read(other)).trips,[]);
  for(const headers of [{},{'x-customer-id':self.id}] as Record<string,string>[]) {
    const guest=await call('POST','/api/v1/leads',synthetic(),undefined,{'idempotency-key':randomUUID(),...headers});
    assert.equal(guest.statusCode,401);
  }
  const switched=await call('POST','/api/v1/leads',synthetic(),other,{'idempotency-key':randomUUID(),'x-customer-id':self.id});
  assert.equal(switched.statusCode,401);
  const lead=await call('POST','/api/v1/leads',synthetic(),s1,{'idempotency-key':randomUUID()});
  assert.equal(lead.statusCode,201,lead.body);
  assert.equal((await call('GET',p+'/account',undefined,s1)).json().requests.length,1);
  assert.equal((await call('GET',p+'/account',undefined,other)).json().requests.length,0);
  assert.equal((await call('GET','/api/v1/admin/customers',undefined,s1)).statusCode,401);

  const csrf=await call('GET','/api/v1/admin/auth/csrf');
  const admin=await call('POST','/api/v1/admin/auth/login',{email:adminEmail,password:adminPassword},
    cookie(csrf.headers,'__Secure-sez_admin_login'),{'x-csrf-token':csrf.json().csrfToken});
  assert.equal(admin.statusCode,200,admin.body);
  const adminCookie=cookie(admin.headers,'__Secure-sez_admin');
  const adminCsrf=(await call('GET','/api/v1/admin/auth/csrf',undefined,adminCookie)).json().csrfToken;
  const listing=await call('GET','/api/v1/admin/customers?search='+encodeURIComponent(email),undefined,adminCookie);
  assert.equal(listing.statusCode,200,listing.body);
  assert.equal(listing.json().items.length,1);
  const avatarPath='/api/v1/admin/customers/'+self.id+'/avatar';
  assert.equal(listing.json().items[0].avatarUrl,avatarPath);
  assert.equal((await call('GET',avatarPath,undefined,adminCookie)).statusCode,200);
  assert.equal((await call('GET',avatarPath,undefined,s1)).statusCode,401);
  assert.ok(!listing.body.includes('password_hash'));
  const detail=await call('GET','/api/v1/admin/customers/'+self.id,undefined,adminCookie);
  assert.equal(detail.json().consultationRequests.length,1);
  const asAdmin=(kind:string)=>call('POST','/api/v1/admin/customers/'+self.id+'/action',{kind,reason:'Synthetic verification'},adminCookie,{'x-csrf-token':adminCsrf});
  assert.equal((await asAdmin('delete')).statusCode,422); // No typed account confirmation.
  assert.equal((await asAdmin('lock')).statusCode,200);
  assert.equal((await call('GET',p+'/session',undefined,s1)).statusCode,401);
  assert.equal((await login(email)).json().error.code,'ACCOUNT_LOCKED');
  assert.equal((await asAdmin('unlock')).statusCode,200);
  const unlocked=await session(email);
  assert.equal((await call('POST',p+'/forgot',{email})).statusCode,202);
  const reset=take('reset',email);
  assert.equal((await call('POST',p+'/reset',{token:reset,password:replacement})).statusCode,200);
  assert.equal((await call('POST',p+'/reset',{token:reset,password})).statusCode,422);
  assert.equal((await call('GET',p+'/session',undefined,unlocked)).statusCode,401);
  const changed=await session(email,replacement);
  const changedOther=await session(email,replacement);
  assert.equal((await call('POST',p+'/password',{currentPassword:replacement,password},changed)).statusCode,200);
  assert.equal((await call('GET',p+'/session',undefined,changedOther)).statusCode,401);
  assert.equal((await call('POST',p+'/sessions/revoke',{all:true},changed)).statusCode,200);
  assert.equal((await call('GET',p+'/session',undefined,changed)).statusCode,401);
  const deleted=await session(email);
  assert.equal((await call('POST',p+'/delete',{confirm:true,password},deleted)).statusCode,200);
  assert.equal((await call('GET',p+'/session',undefined,deleted)).statusCode,401);
  const retained=await pool.query('SELECT count(*)::int AS n FROM superez_customer.consultations WHERE customer_id=$1',[self.id]);
  assert.equal(retained.rows[0].n,1);
  const retired=await pool.query('SELECT media_key FROM superez_customer.retired_avatars WHERE customer_id=$1',[self.id]);
  assert.equal(retired.rowCount,1);
  await maintainAccounts(pool,{origin,allowDeletion:true,avatarRetentionDays:0});
  assert.equal((await pool.query('SELECT 1 FROM superez_customer.retired_avatars WHERE customer_id=$1',[self.id])).rowCount,0);
  assert.equal(logs.join('').includes(password),false);
  assert.equal(logs.join('').includes(reset),false);
  let subject=Date.now();
  t.mock.method(globalThis,'fetch',async (url:string)=>{
    if(url==='https://kauth.kakao.com/oauth/token')return Response.json({access_token:'isolated'});
    assert.equal(url,'https://kapi.kakao.com/v2/user/me');
    return Response.json({id:subject});
  });
  async function kakao(input:object, actor?:string, cancel=false) {
    const start=await call('POST',p+'/kakao',input,actor);
    assert.equal(start.statusCode,200,start.body);
    const params=new URL(start.json().url).searchParams;
    const browser=[cookie(start.headers,'__Host-superez-kakao'),actor].filter(Boolean).join('; ');
    const callback=p+'/kakao/callback?state='+params.get('state')+(cancel?'&error=access_denied':'&code=isolated');
    const result=await call('GET',callback,undefined,browser);
    assert.match(String((await call('GET',callback,undefined,browser)).headers.location),/kakao-error/);
    return result;
  }
  assert.match(String((await kakao(consent,undefined,true)).headers.location),/kakao-error/);
  const kakaoSession=cookie((await kakao(consent)).headers,'__Host-superez-customer');
  const social=(await call('GET',p+'/session',undefined,kakaoSession)).json();
  assert.equal(social.email,null);
  const returning=cookie((await kakao({})).headers,'__Host-superez-customer');
  assert.equal((await call('GET',p+'/session',undefined,returning)).json().id,social.id);
  subject++;
  assert.match(String((await kakao({mode:'link',password},other)).headers.location),/account\/security/);
  const linked=cookie((await kakao({})).headers,'__Host-superez-customer');
  assert.equal((await call('GET',p+'/session',undefined,linked)).json().email,second);
  assert.match(String((await kakao({mode:'delete',confirm:true},kakaoSession)).headers.location),/kakao-error/);
  subject--;
  assert.equal((await kakao({mode:'delete',confirm:true},kakaoSession)).headers.location,origin+'/');
  assert.equal((await call('GET',p+'/session',undefined,kakaoSession)).statusCode,401);

  const apex='https://superez.site';
  const key=randomBytes(32);
  const config=testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,ADMIN_SECURITY_KEY:'ea'.repeat(32),OPENAPI_ENABLED:'false'});
  config.admin!.sharedIngress={proxyIp:'127.0.0.1',origins:new Set([origin,apex]),key};
  let failed=true;
  const queued={origin,pool,mailKey:randomBytes(32),deliver:async(message:CustomerMail)=>{
    if(failed)throw Error('isolated interruption');
    inbox.push(message);
  }};
  const shared=await buildApp(config,{pool,customer:queued,logStream:{write(){}}});
  t.after(()=>shared.close());
  const headers=(site:string)=>({'x-superez-shared-ingress':key.toString('hex'),'x-superez-browser-origin':site,origin:site});
  const settings={
    CUSTOMER_AUTH_ENABLED:'true',CUSTOMER_AUTH_MODE:'public-password',CUSTOMER_AUTH_ORIGIN:apex,
    CUSTOMER_TERMS_URL:apex+'/terms', CUSTOMER_PRIVACY_URL:apex+'/privacy',
    CUSTOMER_CONSENT_VERSION:'public-policy-qa', CUSTOMER_PUBLIC_POLICY_APPROVED:'true'
  };
  assert.throws(()=>customerOptions({...settings,CUSTOMER_PUBLIC_POLICY_APPROVED:'false'}));
  assert.throws(()=>customerOptions({...settings,CUSTOMER_CONSENT_VERSION:'AUTH06-2026-12-13'}));
  assert.throws(()=>customerOptions({...settings,CUSTOMER_AUTH_MODE:'controlled'}));
  const opts=customerOptions(settings);
  assert.ok(opts);
  const publicApp=await buildApp(config,{pool,customer:{...opts,pool},logStream:{write(){}}});
  t.after(()=>publicApp.close());
  const send=(site:string,path:string,payload:object,session?:string)=>publicApp.inject({
    method:'POST',url:p+path,headers:{...headers(site),...(session&&{cookie:session})},payload});
  const readPublic=(site:string,path:string,session:string)=>publicApp.inject({
    url:p+path,headers:{...headers(site),cookie:session}});
  assert.equal((await send(origin,'/login',{email:second,password})).statusCode,401);
  for(const site of [origin,apex]){
    const cfg=(await publicApp.inject({url:p+'/config',headers:headers(site)})).json();
    assert.ok(cfg.registrationEnabled && !cfg.emailEnabled && !cfg.kakaoEnabled);
    const address=randomUUID()+'+tour@example.com';
    const signup={...consent,email:address,password,consentVersion:cfg.consentVersion};
    assert.equal((await send(site,'/register',{...signup,email:'a@bad..domain'})).statusCode,422);
    assert.equal((await send(site,'/register',{...signup,privacy:false})).statusCode,422);
    const registered=await send(site,'/register',signup);
    assert.equal(registered.statusCode,201);
    const initial=cookie(registered.headers,'__Host-superez-customer');
    assert.match(String(registered.headers['set-cookie']),/HttpOnly; Secure; SameSite=Lax$/);
    const fresh=await readPublic(site,'/session',initial);
    assert.equal(fresh.statusCode,200);
    assert.equal(fresh.json().emailVerified,false);
    assert.equal((await readPublic(site===origin?apex:origin,'/session',initial)).statusCode,401);
    assert.equal((await send(site,'/logout',{},initial)).statusCode,200);
    assert.equal((await readPublic(site,'/session',initial)).statusCode,401);
    assert.equal((await send(site,'/register',{...signup,email:address.toUpperCase()})).statusCode,409);
    const login=await send(site,'/login',{email:address,password});
    assert.equal(login.statusCode,200);
    assert.equal(login.json().id,fresh.json().id);
    assert.equal(login.json().emailVerified,false);
    const token=cookie(login.headers,'__Host-superez-customer');
    const otherSite=site===origin?apex:origin;
    assert.equal((await readPublic(otherSite,'/session',token)).statusCode,401);
    assert.equal((await send(otherSite,'/login',{email:address,password})).json().id,login.json().id);
    assert.deepEqual((await readPublic(site,'/trips',token)).json().trips,[]);
    assert.deepEqual((await readPublic(site,'/account',token)).json().requests,[]);
    assert.equal((await publicApp.inject({method:'POST',url:p+'/logout',headers:{...headers(site),origin:otherSite,cookie:token},payload:{}})).statusCode,403);
    assert.equal((await send(site,'/logout',{},token)).statusCode,200);
    assert.equal((await readPublic(site,'/session',token)).statusCode,401);
    assert.equal((await send(site,'/forgot',{email:address})).statusCode,404);
  }
  for(let i=0;i<13;i++){
    const attempt=await publicApp.inject({method:'POST',url:p+'/register',headers:headers(origin),
      payload:{...consent,email:'rate@example.com',password,privacy:false}});
    if(attempt.statusCode===429) break;
    assert.equal(attempt.statusCode,422);
    assert.ok(i<12,'Registration should be rate limited');
  }
  const signIn=(site:string)=>shared.inject({method:'POST',url:p+'/login',headers:headers(site),payload:{email:second,password}});
  const local=await signIn(origin);
  const online=await signIn(apex);
  assert.equal(local.statusCode,200);
  assert.equal(online.statusCode,200);
  assert.equal(local.json().id,online.json().id);
  const localCookie=cookie(local.headers,'__Host-superez-customer');
  assert.equal((await shared.inject({url:p+'/session',headers:{...headers(apex),cookie:localCookie}})).statusCode,401);
  assert.equal((await shared.inject({url:p+'/config'})).statusCode,403);
  assert.equal((await shared.inject({url:p+'/config',headers:{...headers(origin),origin:apex}})).statusCode,403);
  assert.equal((await shared.inject({method:'POST',url:p+'/forgot',headers:headers(apex),payload:{email:second}})).statusCode,202);
  await assert.rejects(dispatchMail(pool,queued),/deferred/);
  const pending=await pool.query('SELECT payload,attempts FROM superez_customer.delivery WHERE customer_id=$1',[online.json().id]);
  assert.equal(pending.rows[0].attempts,1);
  assert.ok(!pending.rows[0].payload.includes(second));
  await pool.query('UPDATE superez_customer.delivery SET next_at=now() WHERE customer_id=$1',[online.json().id]);
  failed=false;
  assert.equal(await dispatchMail(pool,queued),true);
  assert.equal(new URL(inbox.at(-1)!.link!).origin,apex);
  assert.equal(await dispatchMail(pool,queued),false);
  const newEmail=randomUUID()+'@example.invalid';
  const update=await shared.inject({method:'POST',url:p+'/profile',headers:{...headers(origin),cookie:localCookie},
    payload:{name:'Isolated change',revision:local.json().revision,email:newEmail}});
  assert.equal(update.statusCode,200);
  assert.equal(update.json().emailChangePending,true);
  assert.equal(await dispatchMail(pool,queued),true);
  assert.equal(await dispatchMail(pool,queued),true);
  const changeToken=take('email-changed',newEmail);
  const confirm=()=>shared.inject({method:'POST',url:p+'/change-email',headers:headers(origin),payload:{token:changeToken}});
  assert.equal((await confirm()).statusCode,200);
  assert.equal((await confirm()).statusCode,422);
  assert.equal((await shared.inject({url:p+'/session',headers:{...headers(apex),cookie:cookie(online.headers,'__Host-superez-customer')}})).statusCode,401);
});

