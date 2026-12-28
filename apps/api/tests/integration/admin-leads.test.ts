import assert from 'node:assert/strict';
import { randomBytes,randomUUID } from 'node:crypto';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { execFile,spawn } from 'node:child_process';
import { promisify } from 'node:util';
import { setTimeout as delay } from 'node:timers/promises';
import pg from 'pg';
import { test } from 'node:test';
import { buildApp } from '../../src/app.ts';
import { bootstrap } from '../../src/modules/admin/bootstrap.ts';
import { deliverNotification } from '../../src/modules/notifications/worker.ts';
import { synthetic } from '../fixtures/setup.ts';
import { disposableConfig } from '../support/disposable-config.ts';
import { roleFor,testClusterDir,verifyPool } from '../support/database-target-guard.ts';
import { insertCatalogFixtures } from '../support/seed-catalog.ts';

const origin='http://127.0.0.1:4302';
const mounted='/api/v1/admin';
test('Lead Management on the registered disposable PostgreSQL target', {timeout:60000}, async t=>{
  const {config,record}=await disposableConfig('runtime',{ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,ADMIN_SECURITY_KEY:randomBytes(32).toString('hex')});
  const {config:migrator}=await disposableConfig('migrator');
  const url=new URL(process.env.INTEGRATION_ADMIN_LEADS_URL??'');
  const role='sez_it_'+record.execution+'_leads';
  assert.deepEqual([url.protocol,url.hostname,url.port,url.pathname,url.username,url.search,url.hash],
    ['postgresql:','127.0.0.1','55432','/'+record.database,role,'','']);
  const owner=new pg.Pool(migrator.database);
  const runtime=new pg.Pool(config.database);
  const restrictedDb=new pg.Pool({connectionString:url.href});
  for(const pool of [owner,runtime,restrictedDb]) pool.on('error',()=>{
    if(process.env.ADMIN_LEADS_TEST_OUTAGE!=='true') t.diagnostic('Unexpected idle PostgreSQL connection error');
  });
  let app:Awaited<ReturnType<typeof buildApp>>|undefined;
  t.after(async()=>{await app?.close();await Promise.all([owner.end(),runtime.end(),restrictedDb.end()]);});
  await verifyPool(owner,record,'migrator');await verifyPool(runtime,record,'runtime');
  const {rows:[instance]}=await restrictedDb.query(`SELECT current_database() AS db,current_user AS role,host(inet_server_addr()) AS host,
    inet_server_port()::text AS port,d.oid::text AS oid,shobj_description(d.oid,'pg_database') AS marker
    FROM pg_database d WHERE d.datname=current_database()`);
  assert.deepEqual(instance,{db:record.database,role,host:'127.0.0.1',port:'55432',oid:record.oid,marker:record.registration});
  const log:string[]=[];
  app=await buildApp({...config,adminLeads:{connectionString:url.href,key:randomBytes(32)}},{pool:runtime,logStream:{write(line){log.push(line);}}});
  const api=app;
  type Session={cookie:string;csrf:string};
  const r=(method:'GET'|'PATCH'|'POST',path:string,s?:Session,data?:object,tag?:string)=>api.inject({
    method,url:mounted+path,headers:{
      ...(s?{cookie:s.cookie,'x-csrf-token':s.csrf}:{}),
      ...(method==='GET'?{}:{origin,'content-type':'application/json'}),...(tag?{'if-match':tag}:{}),
    },...(method==='GET'?{}:{payload:data??{}}),
  });
  const cookie=(res:Awaited<ReturnType<typeof r>>,name:string)=>{
    const h=res.headers['set-cookie']; const line=(Array.isArray(h)?h:[h]).find(v=>String(v).startsWith(name+'='));
    assert.ok(line); return String(line).split(';')[0];
  };
  const signIn=async(email:string,password:string)=>{
    const start=await r('GET','/auth/csrf');
    const response=await r('POST','/auth/login',{cookie:cookie(start,'sez_admin_local_login'),csrf:start.json().csrfToken},{email,password});
    assert.equal(response.statusCode,200);
    const c=cookie(response,'sez_admin_local');
    const csrf=(await r('GET','/auth/csrf',{cookie:c,csrf:''})).json().csrfToken;
    return {cookie:c,csrf};
  };
  const permanent='Synthetic local lead integration 2026';
  await bootstrap(owner,'lead-admin@example.test','Lead administrator',permanent);
  const admin=await signIn('lead-admin@example.test',permanent);
  const runtimeRole = roleFor(record,'runtime');
  await owner.query(`GRANT USAGE ON SCHEMA superez_catalog TO ${runtimeRole};
    GRANT SELECT(id,product_code,product_tier,category_id,revision,name_vi,name_ko,slug,publication,sales_status,illustrative,primary_destination_id) ON superez_catalog.products TO ${runtimeRole};
    GRANT SELECT ON superez_catalog.published_products,superez_catalog.public_private_tour_pricing,
      superez_catalog.currency_policy,superez_catalog.market_prices TO ${runtimeRole};
    GRANT SELECT(product_id,document) ON superez_catalog.honeymoon_management,
      superez_catalog.golf_management,superez_catalog.daily_tour_management TO ${runtimeRole}`);
  await t.test('My Trip v2 stores a multi-destination general request in existing CRM', async () => {
    const v2 = { ...synthetic(), schemaVersion: 2, entry: { source: 'my-trip', route: '/my-trip', locale: 'vi' },
      myTrip: { tripId: randomUUID(), destinationIds: ['ha-noi','da-nang'], requestKind: 'GENERAL', items: [] } };
    const key = randomUUID();
    const submit = () => api.inject({method:'POST',url:'/api/v2/leads',headers:{'idempotency-key':key},payload:v2});
    const response = await submit();
    assert.equal(response.statusCode,201,response.body);
    assert.equal((await submit()).statusCode,200);
    const list = await r('GET','/leads?reference='+response.json().reference,admin);
    const record = list.json().items[0];
    const detail = await r('GET','/leads/'+record.id,admin);
    assert.equal(detail.statusCode,200,detail.body);
    assert.deepEqual(detail.json().myTrip.destinationIds,['ha-noi','da-nang']);
    assert.equal(detail.json().myTrip.requestKind,'GENERAL');
    await owner.query('DELETE FROM superez_leads.leads WHERE id=$1',[record.id]);
  });
  await t.test('My Trip services validate canonical product revisions and preserve the snapshot', async () => {
    const db = await owner.connect();
    try { await insertCatalogFixtures(db); } finally { db.release(); }

    const { rows } = await owner.query(`INSERT INTO superez_catalog.products
      (id,slug,category_id,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
       cover_url,cover_alt_ko,cover_alt_vi,price_mode,publication,sales_status,verified_at,first_published_at)
      SELECT gen_random_uuid(),'mt03-'||CASE WHEN category_id='dining' THEN 'local-guides' ELSE category_id END,
       CASE WHEN category_id='dining' THEN 'local-guides' ELSE category_id END,primary_destination_id,name_ko,name_vi,
       summary_ko,summary_vi,overview_ko,overview_vi,cover_url,cover_alt_ko,cover_alt_vi,
       'quote-only','published','inquiry',now(),now()
      FROM superez_catalog.products WHERE slug IN ('shop03-demo-dining','shop03-demo-spa-wellness')
      RETURNING id,category_id,primary_destination_id,revision`);
    assert.equal(rows.length,2);
    const items = rows.map(row => ({ itemId: randomUUID(), productId: row.id, categoryId: row.category_id,
      destinationId: row.primary_destination_id, configuration: { kind: row.category_id }, quantity: 1,
      observedProductRevision: row.revision, estimate: null }));
    const v2 = { ...synthetic(), schemaVersion: 2, destinationId: 'phu-quoc',
      entry: { source: 'my-trip', route: '/my-trip', locale: 'vi' },
      myTrip: { tripId: randomUUID(), destinationIds: ['phu-quoc','nha-trang'], requestKind: 'SERVICES', items } };
    const submit = () => api.inject({method:'POST',url:'/api/v2/leads',headers:{'idempotency-key':randomUUID()},payload:v2});
    items[0].observedProductRevision++;
    const drift = await submit();
    assert.equal(drift.statusCode,422,drift.body);
    assert.equal(drift.json().error.fields[0].code,'PRODUCT_CHANGED');
    items[0].observedProductRevision--;
    const response = await submit();
    assert.equal(response.statusCode,201,response.body);
    const list = await r('GET','/leads?reference='+response.json().reference,admin);
    const path = '/leads/'+list.json().items[0].id;
    assert.equal((await r('GET',path)).statusCode,401);
    const detail = await r('GET',path,admin);
    assert.deepEqual(detail.json().myTrip.items.map((item:{productId:string})=>item.productId),items.map(item=>item.productId));
    await owner.query('DELETE FROM superez_leads.leads WHERE id=$1',[list.json().items[0].id]);

    const { rows: [tour] } = await owner.query(`INSERT INTO superez_catalog.products
      (id,slug,category_id,primary_destination_id,name_ko,name_vi,summary_ko,summary_vi,overview_ko,overview_vi,
       cover_url,cover_alt_ko,cover_alt_vi,price_mode,price_amount,price_unit,publication,sales_status,verified_at,first_published_at)
      SELECT gen_random_uuid(),'mt03-priced-tour',category_id,primary_destination_id,name_ko,name_vi,
       summary_ko,summary_vi,overview_ko,overview_vi,cover_url,cover_alt_ko,cover_alt_vi,
       'fixed',50000,'person','published','inquiry',now(),now()
      FROM superez_catalog.products WHERE slug='shop03-demo-private-tours' RETURNING id,revision`);
    await owner.query(`INSERT INTO superez_catalog.private_tour_pricing(product_id,currency,configuration)
      VALUES ($1,'KRW',$2)`, [tour.id, { mode:'fixed', currency:'KRW', fixed:50000, minGuests:1, maxGuests:10, tiers:[] }]);
    const future = new Date(Date.now()+7*86400000).toISOString().slice(0,10);
    const pricedItem = { itemId:randomUUID(),productId:tour.id,categoryId:'private-tours',destinationId:'da-nang',
      configuration:{kind:'private-tours',adults:2,departureDate:future},quantity:1,observedProductRevision:tour.revision,
      estimate:{amount:99000,currency:'KRW',displayCurrency:'KRW',pricingRevision:tour.revision} };
    const pricedPayload = { ...v2,destinationId:'da-nang',myTrip:{...v2.myTrip,destinationIds:['da-nang'],items:[pricedItem]} };
    const submitPrice = () => api.inject({method:'POST',url:'/api/v2/leads',headers:{'idempotency-key':randomUUID()},payload:pricedPayload});
    const priceDrift = await submitPrice();
    assert.equal(priceDrift.statusCode,422,priceDrift.body);
    assert.equal(priceDrift.json().error.fields[0].code,'ESTIMATE_CHANGED');
    pricedItem.estimate.amount=100000;
    const priced = await submitPrice();
    assert.equal(priced.statusCode,201,priced.body);
    const pricedList = await r('GET','/leads?reference='+priced.json().reference,admin);
    const pricedId = pricedList.json().items[0].id;
    assert.equal((await r('GET','/leads/'+pricedId,admin)).json().myTrip.items[0].estimate.amount,100000);
    await owner.query('DELETE FROM superez_leads.leads WHERE id=$1',[pricedId]);

    if (process.env.MY_TRIP_BROWSER_E2E === 'true') {
      const { chromium } = await import('@playwright/test');
      const { createServer } = await import('vite');
      const customer = await buildApp({ ...config, admin: undefined, adminLeads: undefined,
        catalogEnabled: true, adminCatalogEnabled: false }, { pool: runtime, logStream: { write() {} } });
      let frontend: Awaited<ReturnType<typeof createServer>> | undefined;
      let browser: Awaited<ReturnType<typeof chromium.launch>> | undefined;
      try {
        await owner.query(`GRANT SELECT ON superez_catalog.visible_categories,
          superez_catalog.published_tour_secondary_destinations,superez_catalog.published_closed_accommodation TO ${runtimeRole}`);
        const backend = await customer.listen({ host: '127.0.0.1', port: 0 });
        frontend = await createServer({ root: resolve(import.meta.dirname, '../../../web'),
          define: { 'import.meta.env.VITE_MY_TRIP_SYNTHETIC_POLICY': JSON.stringify(config.policy) },
          server: { host: '127.0.0.1', port: 0, hmr: false, proxy: { '^/api(?:/|$)': backend } } });
        await frontend.listen();
        browser = await chromium.launch({ channel: 'chrome' });
        const page = await browser.newPage();
        page.setDefaultTimeout(8000);
        await page.addInitScript(() => localStorage.setItem('superez_language', 'vi'));
        await page.goto(frontend.resolvedUrls!.local[0] + 'my-trip', { waitUntil: 'commit', timeout: 20000 });
        await page.getByRole('button', { name: 'Tạo chuyến đi', exact: true }).click();
        for (const id of ['phu-quoc','nha-trang']) {
          await page.getByRole('combobox', { name: 'Điểm đến', exact: true }).selectOption(id);
          const detailResponse = page.waitForResponse(response => /\/api\/v1\/catalog\/products\/mt03-/.test(response.url()));
          await page.getByRole('button', { name: 'Thêm', exact: true }).click();
          const productResponse = await detailResponse;
          assert.equal(productResponse.status(), 200, await productResponse.text());
          await page.locator('.my-trip article').last().waitFor();
        }
        const form = page.locator('.my-trip aside form');
        await form.getByLabel('Họ tên', { exact: true }).fill('Synthetic browser');
        await form.getByLabel('Email', { exact: true }).fill('mytrip@example.test');
        await form.getByLabel('Người lớn', { exact: true }).fill('2');
        await form.getByLabel('Trẻ em', { exact: true }).fill('0');
        await page.getByRole('checkbox', { name: 'Tôi đồng ý xử lý thông tin để tư vấn.' }).check();
        const intakeResponse = page.waitForResponse(response => response.url().endsWith('/api/v2/leads'));
        await page.getByRole('button', { name: 'Gửi yêu cầu tư vấn', exact: true }).click();
        const submitted = await intakeResponse;
        assert.equal(submitted.status(), 201, await submitted.text());
        const {reference} = await submitted.json();
        const crm = await r('GET','/leads?reference='+reference,admin);
        const {id} = crm.json().items[0];
        const captured = (await r('GET','/leads/'+id,admin)).json().myTrip;
        assert.deepEqual(captured.destinationIds, ['phu-quoc','nha-trang']);
        assert.equal(captured.items.length, 2);
        await owner.query('DELETE FROM superez_leads.leads WHERE id=$1',[id]);
      } finally {
        await browser?.close();
        await frontend?.close();
        await customer.close();
      }
    }
  });
  const {employee,temporaryPassword}=(await r('POST','/employees',admin,{email:'lead-consultant@example.test',displayName:'Lead consultant',role:'CONSULTANT'})).json();
  const temporary=await signIn(employee.email,temporaryPassword);
  assert.equal((await r('GET','/leads',temporary)).statusCode,403);
  const upgraded=await r('POST','/auth/change-password',temporary,{newPassword:permanent});
  assert.equal(upgraded.statusCode,200);
  let consultant=await signIn(employee.email,permanent);

  const input=synthetic();input.trip.specialRequests='Synthetic confidential request B';
  const attempt=randomUUID();
  const intake=await api.inject({method:'POST',url:'/api/v1/leads',headers:{'idempotency-key':attempt},payload:input});
  assert.equal(intake.statusCode,201,intake.body);
  const list=await r('GET','/leads?reference='+intake.json().reference,admin);
  assert.equal(list.statusCode,200,list.body);
  assert.equal(list.json().items.length,1);
  const lead=list.json().items[0]; const path='/leads/'+lead.id;
  assert.equal((await api.inject({method:'POST',url:'/api/v1/leads',headers:{'idempotency-key':attempt},payload:input})).statusCode,200);
  assert.deepEqual((await Promise.all([deliverNotification(restrictedDb),deliverNotification(restrictedDb)])).sort(),[false,true]);
  const adminNotices=await r('GET','/notifications?filter=unread',admin);
  assert.equal(adminNotices.statusCode,200,adminNotices.body);
  assert.ok(!adminNotices.body.includes(input.traveler.name)&&!adminNotices.body.includes(input.traveler.contact.value));
  const createdNotice=adminNotices.json().items[0];
  assert.deepEqual([createdNotice.kind,createdNotice.leadId,adminNotices.json().unreadCount],['CREATED',lead.id,1]);
  assert.deepEqual((await r('GET','/notifications',consultant)).json(),{items:[],nextCursor:null,unreadCount:0});
  assert.equal((await r('POST','/notifications/'+createdNotice.id+'/read',consultant)).statusCode,404);
  assert.equal((await r('POST','/notifications/'+createdNotice.id+'/read',{...admin,csrf:''})).statusCode,403);
  assert.equal((await r('POST','/notifications/'+createdNotice.id+'/read',admin)).statusCode,204);
  assert.equal((await r('GET','/notifications',admin)).json().unreadCount,0);
  assert.ok(!list.body.includes(input.traveler.name)&&!list.body.includes(input.traveler.contact.value));
  assert.equal((await r('GET',path,consultant)).statusCode,404);
  assert.deepEqual((await r('GET','/leads',consultant)).json(),{items:[],nextCursor:null,counts:[0,0,0,0]});
  const detail=await r('GET',path,admin);
  assert.equal(detail.statusCode,200,detail.body);
  const initial=detail.json();assert.equal(initial.hasSpecialRequests,true);
  assert.ok(!detail.body.includes(input.trip.specialRequests));
  const same=await r('PATCH',path+'/status',admin,{status:'NEW'},initial.mutationTag);
  assert.equal(same.statusCode,200,same.body);assert.equal(same.json().mutationTag,initial.mutationTag);
  const first=await r('GET','/leads?limit=1',admin);
  assert.equal(first.statusCode,200,first.body);
  const next=first.json().nextCursor;
  if(next){
    const page=await r('GET','/leads?limit=1&cursor='+encodeURIComponent(next),admin);
    assert.equal(page.statusCode,200,page.body);assert.notEqual(page.json().items[0]?.id,first.json().items[0].id);
    assert.equal((await r('GET','/leads?limit=1&sort=oldest&cursor='+encodeURIComponent(next),admin)).statusCode,422);
    assert.equal((await r('GET','/leads?limit=1&cursor='+encodeURIComponent('x'+next),admin)).statusCode,422);
  }
  assert.equal((await r('PATCH',path+'/assignment',admin,{assigneeId:employee.id})).statusCode,428);
  const assigned=await r('PATCH',path+'/assignment',admin,{assigneeId:employee.id},initial.mutationTag);
  assert.equal(assigned.statusCode,200,assigned.body);
  assert.equal(await deliverNotification(restrictedDb),true);
  const assignedNotice=(await r('GET','/notifications',consultant)).json().items[0];
  assert.deepEqual([assignedNotice.kind,assignedNotice.leadId],['ASSIGNED',lead.id]);
  assert.equal((await r('POST','/notifications/read-all',consultant)).statusCode,204);
  assert.equal((await r('GET','/notifications?filter=unread',consultant)).json().unreadCount,0);
  let tag=String(assigned.headers.etag);
  assert.equal((await r('GET',path,consultant)).statusCode,200);
  assert.equal((await r('PATCH',path+'/assignment',consultant,{assigneeId:null},tag)).statusCode,403);
  assert.equal((await api.inject({method:'POST',url:mounted+path+'/special-requests-reveal',
    headers:{cookie:consultant.cookie,origin:'https://other.invalid','content-type':'application/json','x-csrf-token':consultant.csrf},
    payload:{reasonCode:'FOLLOW_UP'}})).statusCode,403);
  assert.equal((await r('POST',path+'/special-requests-reveal',{...consultant,csrf:''},{reasonCode:'FOLLOW_UP'})).statusCode,403);
  assert.equal((await r('GET','/leads?assigneeId='+randomUUID(),consultant)).statusCode,403);

  const missing=(await r('POST',path+'/contact-reveal',consultant,{field:'PHONE',reasonCode:'OTHER'}));
  assert.equal(missing.statusCode,422);
  const auditMarker='QA final synthetic private explanation';
  const invalidExplanation=await r('POST',path+'/contact-reveal',consultant,{
    field:'PHONE',reasonCode:'OTHER',explanation:auditMarker+'x'.repeat(501),
  });
  assert.equal(invalidExplanation.statusCode,422);
  assert.ok(!invalidExplanation.body.includes(auditMarker));
  const reveal=await r('POST',path+'/contact-reveal',consultant,{field:'PHONE',reasonCode:'OTHER',explanation:auditMarker});
  assert.equal(reveal.statusCode,200,reveal.body);
  assert.equal(reveal.headers['cache-control'],'no-store');
  assert.match(reveal.json().value,/^\+82/);
  assert.ok(!reveal.body.includes(auditMarker));
  assert.equal((await owner.query(`SELECT count(*)::int AS n FROM superez_admin.lead_security_audit
    WHERE lead_id=$1 AND protected_explanation=$2`,[lead.id,auditMarker])).rows[0].n,1);
  for(const endpoint of [path,path+'/activity','/notifications']){
    const visible=await r('GET',endpoint,consultant);
    assert.equal(visible.statusCode,200);
    assert.ok(!visible.body.includes(auditMarker));
  }
  assert.equal((await r('POST',path+'/contact-reveal',consultant,{field:'KAKAO',reasonCode:'FOLLOW_UP'})).statusCode,422);
  const special=await r('POST',path+'/special-requests-reveal',consultant,{reasonCode:'CONSULTATION_PREPARATION'});
  assert.deepEqual(special.json(),{field:'SPECIAL_REQUESTS',value:input.trip.specialRequests});
  const audits=await owner.query('SELECT event_type,reason_code,disclosure_group FROM superez_admin.lead_security_audit WHERE lead_id=$1',[lead.id]);
  assert.ok(audits.rows.some(row=>row.disclosure_group==='PHONE')&&audits.rows.some(row=>row.disclosure_group==='SPECIAL_REQUESTS'));

  const forbidden=[
    'SELECT password_hash FROM superez_admin.employees',
    'DELETE FROM superez_leads.leads WHERE false',
    'DELETE FROM superez_leads.lead_private WHERE false',
    'UPDATE superez_admin.lead_notes SET body=body WHERE false',
    'DELETE FROM superez_admin.lead_notes WHERE false',
    'UPDATE superez_leads.lead_activity SET event_type=event_type WHERE false',
    'DELETE FROM superez_leads.lead_activity WHERE false',
    'UPDATE superez_admin.lead_security_audit SET event_type=event_type WHERE false',
    'DELETE FROM superez_admin.lead_security_audit WHERE false',
    'ALTER TABLE superez_leads.leads ADD COLUMN disposable_rejected_probe text',
    'CREATE TABLE superez_leads.disposable_rejected_probe(id integer)',
    'UPDATE superez_leads.migration_history SET checksum=checksum WHERE false',
    'UPDATE superez_leads.consent_receipts SET accepted=accepted WHERE false',
    'UPDATE superez_leads.lead_idempotency SET payload_digest=payload_digest WHERE false',
    'UPDATE superez_leads.notification_outbox SET event_key=event_key WHERE false',
  ];
  for(const statement of forbidden) await assert.rejects(restrictedDb.query(statement),{code:'42501'});
  await assert.rejects(runtime.query('SELECT contact_value FROM superez_leads.lead_private WHERE false'),{code:'42501'});
  await assert.rejects(runtime.query('SELECT body FROM superez_admin.lead_notes WHERE false'),{code:'42501'});
  t.diagnostic('17 negative PostgreSQL privilege checks rejected with 42501.');
  const eventCount=async()=> (await owner.query('SELECT count(*)::int AS n FROM superez_leads.lead_activity WHERE lead_id=$1',[lead.id])).rows[0].n;
  const beforeFault=await eventCount();
  await owner.query('REVOKE INSERT ON superez_admin.lead_security_audit FROM '+role);
  try {
    const deny=await r('POST',path+'/special-requests-reveal',consultant,{reasonCode:'FOLLOW_UP'});
    assert.equal(deny.statusCode,503);assert.ok(!deny.body.includes(input.trip.specialRequests));
    assert.equal((await r('PATCH',path+'/status',consultant,{status:'CONTACTED'},tag)).statusCode,503);
    assert.equal((await r('GET',path,consultant)).json().mutationTag,tag);
    assert.equal(await eventCount(),beforeFault);
  } finally {await owner.query('GRANT INSERT ON superez_admin.lead_security_audit TO '+role);}
  await owner.query('REVOKE INSERT ON superez_leads.lead_activity FROM '+role);
  try{
    const blockedAssignment=await r('PATCH',path+'/assignment',admin,{assigneeId:null},tag);
    assert.equal(blockedAssignment.statusCode,503,blockedAssignment.body);
    const blockedNote=await r('POST',path+'/notes',consultant,{operationId:randomUUID(),body:'Rolled back'});
    assert.equal(blockedNote.statusCode,503,blockedNote.body);
    assert.equal((await r('GET',path,consultant)).json().mutationTag,tag);
    assert.equal((await owner.query('SELECT count(*)::int AS n FROM superez_admin.lead_notes WHERE lead_id=$1',[lead.id])).rows[0].n,0);
    assert.equal(await eventCount(),beforeFault);
  }finally{await owner.query('GRANT INSERT ON superez_leads.lead_activity TO '+role);}
  assert.equal((await r('PATCH',path+'/status',consultant,{status:'QUOTED'},tag)).statusCode,409);
  const race=await Promise.all([1,2].map(()=>r('PATCH',path+'/status',consultant,{status:'CONTACTED'},tag)));
  assert.deepEqual(race.map(x=>x.statusCode).sort(),[200,412]);
  tag=String(race.find(x=>x.statusCode===200)!.headers.etag);
  const operationId=randomUUID();
  const notes=await Promise.all([1,2].map(()=>r('POST',path+'/notes',consultant,{operationId,body:'Synthetic internal note'})));
  assert.deepEqual(notes.map(x=>x.statusCode).sort(),[200,201]);
  assert.equal((await r('POST',path+'/notes',consultant,{operationId,body:'Different note'})).statusCode,409);
  assert.equal((await r('GET',path,consultant)).json().mutationTag,tag);
  assert.equal((await r('GET',path+'/notes',consultant)).json().items.length,1);

  assert.equal((await r('POST',path+'/close',consultant,{reasonCode:'OTHER'},tag)).statusCode,422);
  const closed=await r('POST',path+'/close',consultant,{reasonCode:'NO_RESPONSE'},tag);
  assert.equal(closed.statusCode,200,closed.body); tag=String(closed.headers.etag);
  assert.equal((await r('POST',path+'/notes',consultant,{operationId:randomUUID(),body:'Closed'})).statusCode,409);
  assert.equal((await r('PATCH',path+'/assignment',admin,{assigneeId:null},tag)).statusCode,409);
  assert.equal((await r('POST',path+'/reopen',consultant,{reason:'Resume'},tag)).statusCode,403);
  const reopened=await r('POST',path+'/reopen',admin,{reason:'Resume'},tag);
  assert.equal(reopened.statusCode,200,reopened.body);assert.equal(reopened.json().status,'CONTACTED');tag=String(reopened.headers.etag);
  await owner.query('REVOKE INSERT ON superez_admin.notifications FROM '+role);
  assert.equal((await api.inject('/health/ready')).statusCode,503);
  const deliveryFailures:string[]=[];
  assert.equal(await deliverNotification(restrictedDb,state=>deliveryFailures.push(state)),true);
  const {rows:[retry]}=await owner.query(`SELECT id,status,attempt_count FROM superez_leads.notification_outbox
    WHERE lead_id=$1 AND status='RETRY'`,[lead.id]);
  assert.deepEqual([retry.status,retry.attempt_count],['RETRY',1]);
  await owner.query(`UPDATE superez_leads.notification_outbox SET attempt_count=5,
    next_attempt_at=clock_timestamp()-interval '1 day' WHERE id=$1`,[retry.id]);
  assert.equal(await deliverNotification(restrictedDb,state=>deliveryFailures.push(state)),true);
  assert.deepEqual(deliveryFailures,['RETRY','EXHAUSTED']);
  const {rows:[exhausted]}=await owner.query('SELECT status,attempt_count FROM superez_leads.notification_outbox WHERE id=$1',[retry.id]);
  assert.deepEqual(exhausted,{status:'EXHAUSTED',attempt_count:6});
  await owner.query('GRANT INSERT ON superez_admin.notifications TO '+role);
  assert.equal((await api.inject('/health/ready')).statusCode,200);
  await owner.query(`UPDATE superez_leads.notification_outbox SET status='RETRY',attempt_count=0,
    next_attempt_at=clock_timestamp(),last_error_code=NULL WHERE id=$1 AND internal_delivery AND status='EXHAUSTED'`,[retry.id]);
  while(await deliverNotification(restrictedDb)) { /* Drain the verified disposable queue. */ }
  const kinds=async(session:Session)=>(await r('GET','/notifications',session)).json().items.map((item:{kind:string})=>item.kind);
  assert.ok((await kinds(admin)).includes('CLOSED'));
  assert.ok((await kinds(consultant)).includes('REOPENED'));
  const history=await r('GET',path+'/activity',consultant);
  assert.equal(history.statusCode,200,history.body);
  assert.ok(history.json().items.some((x:{eventType:string})=>x.eventType==='LEAD_REOPENED'));
  assert.ok(!history.body.includes('Synthetic internal note'));
  const dashboard=await r('GET','/dashboard/summary',consultant);
  assert.equal(dashboard.statusCode,200,dashboard.body);
  assert.equal(dashboard.json().receivedCount,1);assert.equal(dashboard.json().byStatus.CONTACTED,1);
  assert.ok(!('unassignedCount' in dashboard.json()));
  const blocker=await owner.connect();
  try {
    await blocker.query('BEGIN');
    await blocker.query("SELECT pg_advisory_xact_lock(hashtextextended('superez-admin-security',0))");
    const blocked=await r('PATCH',path+'/assignment',admin,{assigneeId:null},tag);
    assert.equal(blocked.statusCode,503,blocked.body);
  } finally {await blocker.query('ROLLBACK');blocker.release();}
  const [unassigned,disclosureRace]=await Promise.all([
    r('PATCH',path+'/assignment',admin,{assigneeId:null},tag),
    r('POST',path+'/contact-reveal',consultant,{field:'FULL_NAME',reasonCode:'FOLLOW_UP'}),
  ]);
  assert.equal(unassigned.statusCode,200,unassigned.body);
  assert.equal(await deliverNotification(restrictedDb),true);
  const revokedNotices=(await r('GET','/notifications',consultant)).json().items;
  assert.deepEqual(revokedNotices.map((item:{kind:string;leadId:string|null})=>[item.kind,item.leadId]),[['UNASSIGNED',null]]);
  assert.ok([200,404].includes(disclosureRace.statusCode),disclosureRace.body);
  for(const tail of ['','/notes','/activity'])assert.equal((await r('GET',path+tail,consultant)).statusCode,404);
  assert.equal((await r('POST',path+'/contact-reveal',consultant,{field:'PHONE',reasonCode:'FOLLOW_UP'})).statusCode,404);
  assert.ok(!log.join('').includes(input.trip.specialRequests));

  // Both requests enter the PostgreSQL lock queue before the blocker commits.
  async function orderedRace(firstCall:()=>ReturnType<typeof r>,secondCall:()=>ReturnType<typeof r>){
    const gate=await owner.connect();
    const wait=async(n:number)=>{
      for(let attempt=0;attempt<80;attempt++){
        const {rows:[result]}=await gate.query("SELECT count(*)::int AS n FROM pg_locks WHERE locktype='advisory' AND NOT granted AND database=(SELECT oid FROM pg_database WHERE datname=current_database())");
        if(result.n>=n)return;
        await delay(10);
      }
      throw Error('Requests did not enter the transaction lock queue');
    };
    let firstResult:ReturnType<typeof r>|undefined,secondResult:ReturnType<typeof r>|undefined;
    try{
      await gate.query('BEGIN');
      await gate.query("SELECT pg_advisory_xact_lock(hashtextextended('superez-admin-security',0))");
      firstResult=firstCall();await wait(1);
      secondResult=secondCall();await wait(2);
      await gate.query('COMMIT');
    }finally{await gate.query('ROLLBACK');gate.release();}
    return Promise.all([firstResult,secondResult]);
  }
  const nowTag=async()=>(await r('GET',path,admin)).json().mutationTag as string;
  const employeeVersion=async() => '"' + (await r('GET','/employees/'+employee.id,admin)).json().version + '"';
  const transfer=async(assigneeId:string|null)=>{
    const result=await r('PATCH',path+'/assignment',admin,{assigneeId},await nowTag());
    assert.equal(result.statusCode,200,result.body);
  };
  const staffPath='/employees/'+employee.id;
  const second=(await r('POST','/employees',admin,{email:'lead-second-admin@example.test',displayName:'Second administrator',role:'ADMIN'})).json();
  const secondTemporary=await signIn(second.employee.email,second.temporaryPassword);
  assert.equal((await r('POST','/auth/change-password',secondTemporary,{newPassword:permanent})).statusCode,200);
  const admin2=await signIn(second.employee.email,permanent);
  tag=await nowTag();
  const dual=await orderedRace(
    ()=>r('PATCH',path+'/assignment',admin,{assigneeId:employee.id},tag),
    ()=>r('PATCH',path+'/assignment',admin2,{assigneeId:null},tag));
  assert.deepEqual(dual.map(res=>res.statusCode),[200,412]);
  const afterAssignment=[
    ()=>r('PATCH',path+'/status',consultant,{status:'CONSULTING'},tag),
    ()=>r('POST',path+'/special-requests-reveal',consultant,{reasonCode:'FOLLOW_UP'}),
    ()=>r('POST',path+'/notes',consultant,{operationId:randomUUID(),body:'Reassignment race'}),
  ];
  for(const loser of afterAssignment){
    await transfer(employee.id);tag=await nowTag();
    const result=await orderedRace(()=>r('PATCH',path+'/assignment',admin,{assigneeId:null},tag),loser);
    assert.deepEqual(result.map(res=>res.statusCode),[200,404]);
  }
  let staffTag=await employeeVersion();
  tag=await nowTag();
  const disableVsAssign=await orderedRace(
    ()=>r('POST',staffPath+'/disable',admin,{},staffTag),
    ()=>r('PATCH',path+'/assignment',admin2,{assigneeId:employee.id},tag));
  assert.deepEqual(disableVsAssign.map(res=>res.statusCode),[200,409]);
  async function reactivate(){
    const response=await r('POST',staffPath+'/reactivate',admin,{},await employeeVersion());
    assert.equal(response.statusCode,200,response.body);
    consultant=await signIn(employee.email,permanent);
  }
  await reactivate();await transfer(employee.id);
  staffTag=await employeeVersion();
  const disableVsReveal=await orderedRace(()=>r('POST',staffPath+'/disable',admin,{},staffTag),
    ()=>r('POST',path+'/contact-reveal',consultant,{field:'PHONE',reasonCode:'FOLLOW_UP'}));
  assert.deepEqual(disableVsReveal.map(res=>res.statusCode),[200,401]);
  await reactivate();staffTag=await employeeVersion();tag=await nowTag();
  const roleRace=await orderedRace(()=>r('POST',staffPath+'/change-role',admin,{role:'ADMIN'},staffTag),
    ()=>r('PATCH',path+'/status',consultant,{status:'CONSULTING'},tag));
  assert.deepEqual(roleRace.map(res=>res.statusCode),[200,401]);
  assert.equal((await r('POST',staffPath+'/change-role',admin,{role:'CONSULTANT'},await employeeVersion())).statusCode,200);
  consultant=await signIn(employee.email,permanent);
  tag=await nowTag();
  const closedVsNote=await orderedRace(()=>r('POST',path+'/close',admin,{reasonCode:'NO_RESPONSE'},tag),
    ()=>r('POST',path+'/notes',consultant,{operationId:randomUUID(),body:'Close race'}));
  assert.deepEqual(closedVsNote.map(res=>res.statusCode),[200,409]);
  tag=String(closedVsNote[0].headers.etag);
  const reopenRace=await orderedRace(()=>r('POST',path+'/reopen',admin,{reason:'First review'},tag),
    ()=>r('POST',path+'/reopen',admin2,{reason:'Second review'},tag));
  assert.deepEqual(reopenRace.map(res=>res.statusCode),[200,412]);
  const distinct=await orderedRace(
    ()=>r('POST',path+'/notes',consultant,{operationId:randomUUID(),body:'Note A'}),
    ()=>r('POST',path+'/notes',consultant,{operationId:randomUUID(),body:'Note B'}));
  assert.deepEqual(distinct.map(res=>res.statusCode),[201,201]);
  assert.equal((await r('GET',path+'/notes',consultant)).json().items.length,3);
  staffTag=await employeeVersion();tag=await nowTag();
  const revokeRace=await orderedRace(()=>r('POST',staffPath+'/revoke-sessions',admin,{},staffTag),
    ()=>r('PATCH',path+'/status',consultant,{status:'CONSULTING'},tag));
  assert.deepEqual(revokeRace.map(res=>res.statusCode),[200,401]);
  assert.equal((await r('GET','/notifications',consultant)).statusCode,401);
  const newStaff=(await r('POST','/employees',admin,{
    email:'lead-reassigned-consultant@example.test',displayName:'Reassigned consultant',role:'CONSULTANT',
  })).json();
  const newTemporary=await signIn(newStaff.employee.email,newStaff.temporaryPassword);
  assert.equal((await r('POST','/auth/change-password',newTemporary,{newPassword:permanent})).statusCode,200);
  const newConsultant=await signIn(newStaff.employee.email,permanent);
  await transfer(newStaff.employee.id);
  while(await deliverNotification(restrictedDb)) { /* Drain the verified disposable queue. */ }
  const newNotices=(await r('GET','/notifications',newConsultant)).json().items;
  assert.deepEqual(newNotices.map((item:{kind:string;leadId:string|null})=>[item.kind,item.leadId]),[['ASSIGNED',lead.id]]);
  await transfer(null);
  const {rows:[pending]}=await owner.query(`UPDATE superez_leads.notification_outbox SET next_attempt_at=clock_timestamp()+interval '1 hour'
    WHERE lead_id=$1 AND status='PENDING' RETURNING id`,[lead.id]);
  assert.ok(pending);
  t.diagnostic('Deterministic PostgreSQL barriers proved assignment, reassignment, disablement, role, revocation, closure and notes ordering.');
  if(process.env.ADMIN_LEADS_TEST_OUTAGE==='true'){
    const dir=testClusterDir, bin=resolve(dir,'../distribution-17.12-2/pgsql/bin');
    const postgres=resolve(bin,'postgres.exe'),ctl=resolve(bin,'pg_ctl.exe');
    for(const [file,expected] of [[postgres,'009400781dbc21e147edaaffc0798d1815aa7dcc5ed58e3992bd7e5dc0893a1e'],
      [ctl,'4aedf7241b0708aa2d05c3c4d7d55ab18d9e9812a9d35ee20cadee2eb768ce2f']]){
      assert.equal(createHash('sha256').update(await readFile(file)).digest('hex'),expected);
    }
    await verifyPool(owner,record,'migrator');
    const [pid]=(await readFile(resolve(dir,'postmaster.pid'),'utf8')).split(/\r?\n/);
    assert.equal(pid,process.env.SUPEREZ_TEST_POSTMASTER_PID);
    assert.equal((await owner.query("SELECT count(*)::int AS n FROM pg_stat_activity WHERE datname IS DISTINCT FROM current_database() AND backend_type='client backend'")).rows[0].n,0);
    await promisify(execFile)(ctl,['stop','-D',dir,'-m','fast','-w','-t','20'],{windowsHide:true});
    try {
      assert.equal((await r('GET',path,admin)).statusCode,503);
      assert.equal((await r('POST',path+'/special-requests-reveal',admin,{reasonCode:'FOLLOW_UP'})).statusCode,503);
      assert.equal((await api.inject('/health/live')).statusCode,200);
      assert.equal((await api.inject('/health/ready')).statusCode,503);
    } finally {
      const child=spawn(postgres,['-D',dir],{windowsHide:true,stdio:'ignore',detached:true});
      child.once('error',()=>{});child.unref();
      for(let i=0;i<40;i++){
        try {await verifyPool(owner,record,'migrator');break;}
        catch(error){if(i===39)throw error;await delay(250);}
      }
    }
    assert.equal((await r('GET',path,admin)).statusCode,200);
    assert.equal((await r('GET',path,consultant)).statusCode,401);
    t.diagnostic('Actual isolated PostgreSQL stop/restart preserved reassignment and failed closed during outage.');
  }
  const endpoint=await api.listen({host:'127.0.0.1',port:0});
  const stream=await fetch(endpoint+mounted+'/notifications/stream',{headers:{cookie:newConsultant.cookie},signal:AbortSignal.timeout(15000)});
  assert.equal(stream.status,200);
  assert.match(stream.headers.get('content-type')??'',/^text\/event-stream/);
  const reader=stream.body!.getReader();
  const frame=new TextDecoder().decode((await reader.read()).value);
  assert.match(frame,/event: update\ndata: \{\}/);
  assert.ok(!frame.includes(auditMarker));
  const newStaffPath='/employees/'+newStaff.employee.id;
  const newStaffTag='"'+(await r('GET',newStaffPath,admin)).json().version+'"';
  assert.equal((await r('POST',newStaffPath+'/revoke-sessions',admin,{},newStaffTag)).statusCode,200);
  while(!(await reader.read()).done) { /* Allow the in-flight heartbeat to finish. */ }
  assert.equal((await r('GET','/notifications',newConsultant)).statusCode,401);
  await api.close();
  assert.ok(!log.join('').includes(auditMarker));
  for(const code of ['NOTIFICATION_WORKER_STARTED','NOTIFICATION_WORKER_STOPPED','NOTIFICATION_STREAM_OPENED','NOTIFICATION_STREAM_CLOSED']){
    assert.ok(log.some(line=>line.includes(code)),code);
  }
  await owner.query('UPDATE superez_leads.notification_outbox SET next_attempt_at=clock_timestamp() WHERE id=$1',[pending.id]);
  app=await buildApp({...config,adminLeads:{connectionString:url.href,key:randomBytes(32)}},{pool:runtime,logStream:{write(){}}});
  await app.listen({host:'127.0.0.1',port:0});
  let delivered=false;
  for(let i=0;i<25&&!delivered;i++){
    const {rows:[job]}=await owner.query(`SELECT status,
      (SELECT count(*)::int FROM superez_admin.notifications WHERE outbox_id=$1) AS recipients
      FROM superez_leads.notification_outbox WHERE id=$1`,[pending.id]);
    if(job.status==='DELIVERED'){
      assert.equal(job.recipients,1);
      delivered=true;
    }else await delay(100);
  }
  assert.ok(delivered);
  t.diagnostic('Verified notification isolation, exhausted-job recovery, worker restart, reassignment, and SSE closure on session revocation.');
  t.diagnostic('Verified masked query, assigned-only access, cursor scope, disclosure audit/rollback, assignment, lifecycle, note replay, dashboard and PostgreSQL races.');
});
