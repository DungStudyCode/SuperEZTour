import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';
import { chromium } from 'playwright';
import { randomBytes } from 'node:crypto';
import { Pool } from 'pg';
import { buildApp } from '../../src/app.ts';
import { migrate } from '../../src/database/migrate.ts';
import { testConfig, synthetic } from '../fixtures/setup.ts';
import { bootstrap } from '../../src/modules/admin/bootstrap.ts';
import type { Page } from 'playwright';
import type { CustomerMail } from '../../src/modules/customer/options.ts';

const origin='https://localhost:3443';

const review=process.env.AUTH_OWNER_REVIEW==='1';
test('localhost browser to disposable PostgreSQL: verification, profile and two-device My Trip', {timeout:review?Infinity:120000}, async t=>{
  const connectionString=process.env.AUTH_ISOLATED_TEST_URL;
  assert.ok(connectionString);
  const url=new URL(connectionString);
  assert.deepEqual([url.protocol,url.hostname,url.port,url.pathname,url.username,url.search,url.hash],
    ['postgresql:','127.0.0.1','35437','/superez_auth_test','postgres','','']);
  const pool=new Pool({connectionString,connectionTimeoutMillis:2000});
  const cleanup: (()=>Promise<unknown>)[]=[()=>pool.end()];
  t.after(async()=>{ for(const close of cleanup.reverse())await close(); });
  assert.equal((await pool.query("SELECT shobj_description(oid,'pg_database') AS marker FROM pg_database WHERE datname=current_database()")).rows[0].marker,
    'superez-auth-disposable-031');
  await migrate(pool);
  for(const role of ['superez_customer_runtime','superez_consultation_runtime']) {
    if(!(await pool.query('SELECT 1 FROM pg_roles WHERE rolname=$1',[role])).rowCount)
      await pool.query('CREATE ROLE '+role+' NOLOGIN');
  }
  await pool.query(await readFile('scripts/deployment/customer-runtime-grants.sql','utf8'));
  const customerPool=new Pool({connectionString,options:'-c role=superez_customer_runtime'});
  cleanup.push(()=>customerPool.end());
  assert.equal((await customerPool.query('SELECT current_user')).rows[0].current_user,'superez_customer_runtime');
  const inbox:CustomerMail[]=[];
  const admin={email:'staff@example.invalid',password:'Employee isolated secret for QA.'};
  if (!(await pool.query('SELECT 1 FROM superez_admin.employees WHERE email=$1',[admin.email])).rowCount)
    await bootstrap(pool,admin.email,'Synthetic operator',admin.password);
  process.env.SUPEREZ_MEDIA_DIRECTORY=resolve('.local/auth-full-isolated-media');
  const config=testConfig(undefined,{CATALOG_ENABLED:'true',ADMIN_CATALOG_ENABLED:'false',OPENAPI_ENABLED:'false',ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,ADMIN_SECURITY_KEY:'ea'.repeat(32)});
  config.adminLeads={connectionString,key:Buffer.from('ab'.repeat(32),'hex'),notificationsEnabled:true};
  const publicPassword=process.env.AUTH_PUBLIC_PASSWORD_TEST==='1';
  const address='browser-'+Date.now()+(publicPassword?'@example.com':'@example.invalid');
  const immediate=publicPassword;
  const app=await buildApp(config,{pool,
    customer:{origin,pool:customerPool,publicPassword,allowDeletion:!immediate,avatarRetentionDays:0,mailKey:review?randomBytes(32):undefined,
      consentVersion:'browser-qa',termsUrl:origin+'/terms',privacyUrl:origin+'/privacy',
      deliver:immediate?undefined:async message=>{inbox.push(message);}},
    logStream:{write(){}},
  });
  cleanup.push(()=>app.close());
  const endpoint=await app.listen({host:'127.0.0.1',port:0});
  const executablePath=process.env.AUTH_CHROMIUM_PATH;
  const browser=await chromium.launch({headless:!review,...(executablePath&&{executablePath})});
  cleanup.push(()=>browser.close());
  async function open(locale:'ko'|'vi',viewport:{width:number;height:number}) {
    const context=await browser.newContext({serviceWorkers:'block',viewport,reducedMotion:'reduce'});
    if(process.env.AUTH_BOOKING_HTTP==='1'){
      // Empty, same-origin browser documents. Only the isolated API below receives requests.
      await context.route('**/*',route=>route.fulfill({contentType:'text/html',body:'<main></main>'}));
    }
    await context.addInitScript(value=>localStorage.setItem('superez_language',value),locale);
    await context.route(url=>url.pathname.startsWith('/api/'),async route=>{
      const request=route.request(),target=new URL(request.url());
      // All browser mutations in this test terminate at this in-process API and disposable PostgreSQL.
      if(target.origin!==origin)return route.abort();
      const headers=await request.allHeaders();
      if(target.pathname==='/api/v1/admin/notifications/stream') {
        const signal=AbortSignal.timeout(8000);
        const response=await fetch(endpoint+target.pathname,{headers:{cookie:headers.cookie||''},signal});
        const reader=response.body!.getReader();
        const {value}=await reader.read();
        await reader.cancel();
        return route.fulfill({status:response.status,contentType:'text/event-stream',body:Buffer.from(value??[])});
      }
      const response=await app.inject({
        method:request.method() as 'GET'|'POST'|'PUT',
        url:target.pathname+target.search,headers,remoteAddress:'127.0.0.'+(viewport.width===1440?1:viewport.width===390?2:3),
        payload:request.postData()??undefined,
      });
      const outgoing:Record<string,string>={};
      for(const [name,value] of Object.entries(response.headers)) {
        if(value!==undefined&&name!=='content-length')outgoing[name]=Array.isArray(value)?value.join('\n'):String(value);
      }
      await route.fulfill({status:response.statusCode,headers:outgoing,body:response.rawPayload});
    });
    const tab=await context.newPage();
    tab.on('pageerror',error=>t.diagnostic(error.message.slice(0,140)));
    tab.on('response',response=>{
      const path=new URL(response.url()).pathname;
      if(response.status()>=500)t.diagnostic(path+' '+response.status());
    });
    return tab;
  }
  if(process.env.AUTH_BOOKING_HTTP==='1'){
    const guest=await open('ko',{width:390,height:844});
    const staff=await open('vi',{width:1440,height:900});
    await Promise.all([guest.goto(origin),staff.goto(origin+'/admin/')]);
    const csrf=async()=>({'x-csrf-token':(await request(staff,'admin/auth/csrf',200)).csrfToken});
    await request(staff,'admin/auth/login',200,admin,await csrf());
    for(const currency of ['KRW','VND']){
      const key={'idempotency-key':crypto.randomUUID()},body=synthetic();
      const {reference}=await request(guest,'leads',201,body,key);
      assert.equal((await request(guest,'leads',200,body,key)).reference,reference);
      const {rows:[{id}]}=await pool.query('select id from superez_leads.leads where public_reference=$1',[reference]);
      assert.equal((await pool.query('select 1 from superez_leads.notification_outbox where lead_id=$1',[id])).rowCount,1);
      const chat=async(adminSide:boolean,b:object,status=200)=>adminSide?
        request(staff,'admin/chat',status,{ref:id,...b},await csrf()):
        request(guest,'customer/chat',status,{ref:reference,...b});
      const msg={action:'send',kind:'text',content:'QA',op:crypto.randomUUID()};
      await chat(false,msg);
      await chat(false,msg);
      assert.equal((await chat(true,{action:'sync'})).messages.length,1);
      const quote={expires:'2099-12-31',discountK:0,discountV:0,lines:[{ko:'Tour',vi:'Tour',qty:1,krw:60000,vnd:1000000,extraK:0,extraV:0}]};
      let revision=crypto.randomUUID();
      await chat(true,{action:'SENT',version:1,revision:'',op:revision,quote});
      const op=crypto.randomUUID();
      const accept={action:'ACCEPTED',version:1,revision,op,quote:{currency}};
      await chat(false,accept);
      const {detail:created}=await chat(false,{action:'booking',version:1});
      await chat(false,accept);
      const {detail:again}=await chat(false,{action:'booking',version:1});
      assert.equal(again.booking.id,created.booking.id);
      assert.equal(again.booking.currency,currency);
      assert.equal(again.history.filter((e:{kind:string})=>e.kind==='CREATE').length,1);
      revision=created.revision;
      const step=async(side:boolean,command:string,data:object={})=>{
        const req={action:'booking',version:1,revision,op:crypto.randomUUID(),quote:{command,...data}};
        const {detail}=await chat(side,req);
        revision=detail.revision;
        if(command==='RECEIVE')assert.equal((await chat(side,req)).detail.booking.paid,detail.booking.paid);
        return detail.booking;
      };
      const b=created.booking;
      assert.equal(b.status,'CHECKING');
      await step(true,'ITEM',{item:b.items[0].id,state:'BOOKED',supplier:'QA',reference:'QA1'});
      await step(true,'DEPOSIT',{percent:20,due:new Date(Date.now()+3600000).toISOString()});
      const payment={amount:b.total,ref:'TEST-'+currency};
      assert.equal((await step(false,'REPORT',payment)).paid,0);
      await step(true,'RECEIVE',payment);
      await step(true,'CONFIRM');
      await step(true,'GUIDE',{skip:'yes'});
      await step(true,'VOUCHER');
      await step(true,'DEPART');
      await step(true,'COMPLETE');
      assert.equal((await chat(false,{action:'booking',version:1})).detail.booking.status,'COMPLETED');
      console.info(currency,'completed');
    }
    return;
  }
  if(review) {
    const owner=await open('vi',{width:1440,height:900});
    const mailbox=await owner.context().newPage();
    await mailbox.setContent('<title>AUTH-05 Inbox</title><main><h1>AUTH-05 Inbox</h1></main>');
    const timer=setInterval(async()=>{
      const letters=inbox.splice(0);
      if(!letters.length||mailbox.isClosed())return;
      await mailbox.evaluate(messages=>{
        for(const message of messages){
          const link=document.createElement('a');
          link.textContent=message.purpose+' - '+message.to;
          if(message.link){link.href=message.link;link.target='_blank';link.rel='noopener';}
          document.querySelector('main')?.append(link,document.createElement('hr'));
        }
      },letters).catch(()=>{});
    },1000);
    t.after(()=>clearInterval(timer));
    await owner.goto(origin,{waitUntil:'domcontentloaded'});
    const staff=await owner.context().newPage();
    await staff.goto(origin+'/admin/customers',{waitUntil:'domcontentloaded'});
    await request(staff,'admin/auth/login',200,admin,{'x-csrf-token':(await request(staff,'admin/auth/csrf',200)).csrfToken});
    await staff.goto(origin+'/admin/customers',{waitUntil:'domcontentloaded'});
    await staff.locator('table').waitFor();
    await owner.bringToFront();
    await owner.locator('.header-account-trigger').waitFor();
    console.info('AUTH-05 isolated browser ready');
    await new Promise<void>(resolve=>browser.once('disconnected',()=>resolve()));
    return;
  }
  const page=await open('ko',{width:1440,height:900});

  const password='Synthetic browser account phrase 2026.';
  const auth=page.locator('.customer-account-dialog');

  await page.goto(origin+'/my-trip?isolated-auth-review=1',{waitUntil:'commit'});
  await page.getByRole('button',{name:'첫 여행 만들기',exact:true}).click();
  const tripName=await page.locator('.mt-journey-title').textContent();
  assert.ok(tripName);
  const signupUrl=page.url();
  const signupScroll=await page.evaluate(()=>window.scrollY);
  await page.locator('.header-account-trigger').click();
  await auth.getByRole('button',{name:'회원가입',exact:true}).click();
  if(immediate) assert.equal(await auth.locator('.customer-account-kakao').count(),0);
  await auth.locator('[name=name]').fill('Synthetic browser customer');
  await auth.locator('[name=email]').fill(address);
  await auth.locator('[name=password]').fill(password);
  await auth.locator('[name=confirmation]').fill(password);
  await auth.locator('[name=terms]').check();
  await auth.locator('[name=privacy]').check();
  await auth.locator('[type=submit]').click();
  if(immediate) {
    await auth.waitFor({state:'hidden'});
    await page.locator('.header-account-trigger[aria-expanded]').waitFor();
    assert.equal(page.url(),signupUrl);
    assert.equal(await page.evaluate(()=>window.scrollY),signupScroll);
    assert.equal(inbox.length,0);

  } else {
    await auth.locator('h2').filter({hasText:'이메일을 확인해 주세요'}).waitFor();
    const verification=inbox.find(message=>message.to===address&&message.purpose==='verify')?.link;
    assert.ok(verification);
    await page.goto(verification,{waitUntil:'commit'});
    await auth.locator('h2').filter({hasText:'이메일 인증이 완료되었습니다'}).waitFor();
    await auth.getByRole('button',{name:'로그인',exact:true}).click();
    await auth.locator('[name=email]').fill(address);
    await auth.locator('[name=password]').fill(password);
    await auth.locator('[type=submit]').click();
    await auth.waitFor({state:'hidden'});
  }
  if(immediate) {
    await page.locator('.header-account-trigger[aria-expanded]').click();
    await page.locator('#shared-header-account a[href="/account/profile"]').click();
  } else await page.locator('.ac-nav a[href="/account/profile"]').click();
  const workspace=page.locator('.ac-workspace');
  const merge=workspace.locator('.ac-merge');
  await merge.getByRole('checkbox').check();
  await merge.locator('[type=submit]').click();
  await workspace.locator('dialog button[type=submit]').click();
  await merge.waitFor({state:'hidden'});
  const profile=workspace.locator('form').filter({has:page.locator('[name=phone]')});
  await profile.locator('[name=phone]').fill('+82 10 1234 5678');
  await profile.locator('[name=avatar]').setInputFiles('apps/web/public/assets/brand/zizi-mascot.png');
  await profile.locator('[type=submit]').click();
  await workspace.getByText('변경 사항을 저장했습니다.',{exact:true}).waitFor();

  const second=await open('vi',{width:390,height:844});
  await second.goto(origin+'/my-trip',{waitUntil:'commit'});
  await second.locator('.header-account-trigger').click();
  const secondAuth=second.locator('.customer-account-dialog');
  await secondAuth.locator('[name=email]').fill(address);
  await secondAuth.locator('[name=password]').fill(password);
  await secondAuth.locator('[type=submit]').click();
  await secondAuth.waitFor({state:'hidden'});
  await second.locator('.mt-journey-title').waitFor();
  const row=await pool.query('SELECT snapshot FROM superez_customer.trips t JOIN superez_customer.accounts a ON a.id=t.customer_id WHERE a.email=$1',[address]);
  assert.equal(row.rowCount,1);
  assert.equal(row.rows[0].snapshot.name,tripName);
  async function request(tab:Page,path:string,status:number,body?:object,headers:Record<string,string>={}) {
    const result=await tab.evaluate(async args=>{
      const response=await fetch('/api/v1/'+args.path,{
        method:args.body?'POST':'GET',body:JSON.stringify(args.body),
        headers:{...(args.body && {'Content-Type':'application/json'}),...args.headers},
      });
      return {status:response.status,data:await response.json()};
    },{path,body,headers});
    assert.equal(result.status,status,path+' '+result.data?.error?.code);
    return result.data;
  }
  const customer=await request(page,'customer/session',200);
  assert.ok(customer.avatarUrl);
  const registration={name:'Customer',email:address,password,terms:true,privacy:true,locale:'vi',consentVersion:'browser-qa'};
  if(immediate) {
    assert.equal(customer.emailVerified,false);
    await page.reload({waitUntil:'domcontentloaded'});
    await profile.locator('[name=email]').waitFor();
    assert.equal((await request(page,'customer/session',200)).id,customer.id);
    assert.equal(await profile.locator('[name=email]').isEditable(),false);
    await request(page,'customer/register',409,registration);
    await request(page,'customer/forgot',404,{email:address});
    await page.locator('.header-account-trigger').click();
    await page.locator('#shared-header-account button').click({timeout:5000});
    await page.waitForFunction(async()=> (await fetch('/api/v1/customer/session')).status===401,undefined,{timeout:5000});
    await request(page,'customer/session',401);
    const csrfToken=(await request(page,'admin/auth/csrf',200)).csrfToken;
    await request(page,'admin/auth/login',200,admin,{'x-csrf-token':csrfToken});
    const list=await request(page,'admin/customers?search='+encodeURIComponent(address),200);
    assert.equal(list.items[0].id,customer.id);
    assert.equal(list.items[0].emailVerified,false);
    await page.goto(origin+'/admin/customers',{waitUntil:'domcontentloaded'});
    await page.getByText(address,{exact:true}).first().waitFor();
    return;
  }
  const count=inbox.length;
  await request(page,'customer/register',202,registration);
  assert.equal(inbox.length,count);
  await request(page,'leads',201,synthetic(),{'Idempotency-Key':crypto.randomUUID(),'X-Customer-Id':customer.id});
  assert.equal((await request(second,'customer/account',200)).requests.length,1);
  const other=await open('vi',{width:1366,height:768});
  await other.goto(origin+'/account/profile',{waitUntil:'domcontentloaded'});
  const email='second-'+address;
  await request(other,'customer/register',202,{...registration,email});
  const token=(to:string,purpose:string)=>new URLSearchParams(new URL(inbox.findLast(x=>x.to===to&&x.purpose===purpose)!.link!).hash.slice(1)).get('token');
  await request(other,'customer/verify',200,{token:token(email,'verify')});
  await request(other,'customer/login',200,{email,password});
  assert.deepEqual((await request(other,'customer/account',200)).requests,[]);
  assert.deepEqual((await request(other,'customer/trips',200)).trips,[]);
  const csrf=async()=>({'x-csrf-token':(await request(other,'admin/auth/csrf',200)).csrfToken});
  await request(other,'admin/auth/login',200,admin,await csrf());
  const notices=await request(other,'admin/notifications',200);
  assert.ok(Array.isArray(notices.items));
  const event=await other.evaluate(async()=> {
    const response=await fetch('/api/v1/admin/notifications/stream');
    return {status:response.status,text:await response.text()};
  });
  assert.equal(event.status,200);
  assert.match(event.text,/event: update/);
  const items=(await request(other,'admin/customers?search='+encodeURIComponent(address),200)).items;
  assert.ok(items.some((item:{id:string})=>item.id===customer.id));
  const detail='admin/customers/'+customer.id;
  const history=(await request(other,detail,200)).consultationRequests;
  assert.equal(history.length,1);
  const leadId=history[0].leadId;
  assert.equal((await request(other,'admin/leads/'+leadId,200)).customerId,customer.id);
  await other.waitForFunction(async id=>{
    const response=await fetch('/api/v1/admin/notifications');
    return (await response.json()).items.some((notice:{leadId:string})=>notice.leadId===id);
  },leadId,{polling:500,timeout:15000});
  await other.goto(origin+'/admin/customers/'+customer.id,{waitUntil:'domcontentloaded'});
  await other.getByRole('button',{name:/Khóa tài khoản|계정 잠금/}).waitFor({timeout:12000}).catch(async error=>{
    t.diagnostic((await other.locator('body').innerText()).slice(-240));
    throw error;
  });
  await other.getByRole('button',{name:/Yêu cầu tư vấn|상담 요청/,exact:true}).last().click();
  await other.getByText(/^SEZ-/).first().waitFor();
  await request(other,detail+'/action',200,{kind:'lock',reason:'Isolated check'},await csrf());
  await request(page,'customer/session',401);
  await request(other,detail+'/action',200,{kind:'unlock'},await csrf());
  await request(page,'customer/login',200,{email:address,password});
  await request(page,'customer/forgot',202,{email:address});
  const replacement=password+'2';
  await request(page,'customer/reset',200,{token:token(address,'reset'),password:replacement});
  await request(page,'customer/login',200,{email:address,password:replacement});
  await request(page,'customer/password',200,{currentPassword:replacement,password});
  await request(page,'customer/sessions/revoke',200,{all:true});
  await request(page,'customer/session',401);
  await request(page,'customer/login',200,{email:address,password});
  await request(page,'customer/delete',200,{confirm:true,password});
  await request(page,'customer/session',401);
  for(let i=0;i<9;i++)await request(second,'customer/login',i<8?401:429,{email,password:'wrong'});
});

