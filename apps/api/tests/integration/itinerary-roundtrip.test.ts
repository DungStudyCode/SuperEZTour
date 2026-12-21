import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import pg from 'pg';
import {migrate} from '../../src/database/migrate.ts';
import {buildApp} from '../../src/app.ts';
import {bootstrap} from '../../src/modules/admin/bootstrap.ts';
import {testConfig} from '../fixtures/setup.ts';
import {dailyFixture} from '../fixtures/daily-tour.ts';
test('Itinerary API round trip in disposable PostgreSQL',async()=>{
 const port=Number(process.env.PREVIEW_DISPOSABLE_PORT);
 assert.ok(Number.isInteger(port)&&port>1024);
 const config={host:'127.0.0.1',port,database:'dual_test',user:'dual_test'};
 const control=new pg.Pool(config);
 const database='preview_'+randomBytes(8).toString('hex');
 assert.equal((await control.query("select current_user||'/'||current_database() as identity")).rows[0].identity,'dual_test/dual_test');
 await control.query('CREATE DATABASE '+database);
 const pool=new pg.Pool({...config,database});

 let app:Awaited<ReturnType<typeof buildApp>>|undefined;
 try{
  await migrate(pool,'045_distribution.sql');
  const old=randomUUID(),legacy=randomUUID();
  await pool.query(`INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,product_code)
    VALUES ($1,'private-tours','missing-code','phu-quoc',null),($2,'private-tours','legacy-code','phu-quoc','pt-pqc-0001')`,[old,legacy]);
  const business=async()=> (await pool.query("SELECT to_jsonb(p)-'product_code' AS data FROM superez_catalog.products p WHERE id=ANY($1::uuid[]) ORDER BY id",[[old,legacy]])).rows;
  const original=await business();
  await migrate(pool);
  // Migration 047 adds a nullable tier after identity migration 046.
  assert.deepEqual(await business(),original.map(({data})=>({data:{...data,product_tier:null}})));
  const codes=await pool.query('SELECT product_code FROM superez_catalog.products WHERE id=ANY($1::uuid[]) ORDER BY slug',[[old,legacy]]);
  assert.deepEqual(codes.rows.map(x=>x.product_code),['pt-pqc-0001','PT-PQC-0002']);
  await assert.rejects(pool.query("UPDATE superez_catalog.products SET product_code='BAD' WHERE id=$1",[old]),{code:'23514'});
  const generated=await Promise.all(Array.from({length:24},async()=>{
    const id=randomUUID();
    const r=await pool.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id) VALUES($1,'private-tours',$2,'phu-quoc') RETURNING product_code",[id,'parallel-'+id]);
    return r.rows[0].product_code;
  }));
  assert.equal(new Set(generated).size,24);
  const origin='http://127.0.0.1:4302',email='synthetic@example.test',password=randomUUID()+'Aa1!';
  await bootstrap(pool,email,'Synthetic',password);
  const api=app=await buildApp({...testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,
    ADMIN_SECURITY_KEY:randomBytes(32).toString('hex'),CATALOG_ENABLED:'true',ADMIN_CATALOG_ENABLED:'true',OPENAPI_ENABLED:'false'}),adminLeads:{connectionString:`postgresql://dual_test@127.0.0.1:${port}/${database}`,key:randomBytes(32)}},{pool,logStream:{write(){}}});
  let cookie='',csrf='';
  async function request(url:string,payload?:object,method:'GET'|'POST'|'PATCH'=payload?'POST':'GET'){
    const res=await api.inject({url,method,payload,headers:{origin,...(cookie?{cookie}:{}),...(csrf?{'x-csrf-token':csrf}:{})}});
    assert.ok(res.statusCode<300,url+' '+res.statusCode+' '+res.body.slice(0,240));
    return res;
  }
  const auth='/api/v1/admin/auth/',admin='/api/v1/admin/catalog/';
  const challenge=await request(auth+'csrf');
  cookie=challenge.cookies[0].name+'='+challenge.cookies[0].value;csrf=challenge.json().csrfToken;
  const login=await request(auth+'login',{email,password});
  cookie='sez_admin_local='+login.cookies.find(c=>c.name==='sez_admin_local')!.value;
  csrf=(await request(auth+'csrf')).json().csrfToken;
  const created=(await request(admin+'drafts',{category:'private-tours',destination:'phu-quoc',nameVi:'Auto',nameKo:'Auto',summaryVi:null,summaryKo:null})).json();
  assert.match(created.productCode,/^PT-PQC-/);
  assert.ok(created.slug);
  assert.equal((await request('/api/v1/admin/leads?reference='+created.productCode)).json().items.length,0);
  const id=randomUUID();
  await pool.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko) VALUES($1,'private-tours','preview-qa','phu-quoc','QA','QA')",[id]);
  // Test the byte boundary before schema validation, without persisting other products.
  const limits: [string,number][]=[
    ['drafts',256],['drafts/'+id,1024],['golf',512],['golf/calculate',512],
    ['daily-tours',1024],['daily-tours/calculate',1024],['honeymoon',1024],
    ['accommodation/drafts',1024],['accommodation/drafts/'+id,1024],
    ['tours/pricing-preview',256],['preview/products/'+id,256],['currency',16]
  ];
  for(const [route,kib] of limits){
    for(const extra of [0,1]){
      const probe=await api.inject({url:admin+route,method:route.endsWith(id)?'PATCH':'POST',
        headers:{origin,cookie,'x-csrf-token':csrf,'content-type':'application/json'},
        payload:'!'.repeat(kib*1024+extra)});
      assert.equal(probe.statusCode,extra?413:400,route+' '+probe.statusCode);
    }
  }
  const path=admin+'drafts/'+id;
  const {slug,destination,nameVi,nameKo,summaryVi,summaryKo,revision}= (await request(path)).json();
  const ids=['a','b','c'].map(x=>x.repeat(64));
  for(const key of ids)await pool.query("INSERT INTO superez_catalog.media_assets(id,mime,width,height,byte_size,filename,created_by) SELECT $1,'image/png',100,100,100,$2,id FROM superez_admin.employees LIMIT 1",[key,key+'.png']);
  const prices={KRW:320000,VND:5500000};
  const pricing={mode:'tiered',currency:'VND',minGuests:6,maxGuests:8,fixed:null,tiers:[{from:6,to:8,amount:prices.VND,prices}]};
  const image={id:'picture',assetId:ids[0],url:'/api/v1/catalog/media/'+ids[0],altVi:'QA',altKo:'QA'};
  const activities=['09:00','10:00'].map((startTime,i)=>({id:'act-'+i,startTime,endTime:i?'11:00':'10:00',titleVi:'QA',titleKo:'QA',descriptionKo:'푸꾸옥 '.repeat(220).trim(),descriptionVi:'Phú Quốc '.repeat(120).trim(),image:i?image:null,location:null}));
  const days=[1,2,3,4].map(dayNumber=>({id:'day-'+dayNumber,dayNumber,titleVi:'QA',titleKo:'QA',overviewVi:'',overviewKo:'',meals:{breakfast:false,lunch:false,dinner:false},accommodationVi:'',accommodationKo:'',transportVi:'',transportKo:'',images:[],activities:activities.map(a=>({...a,id:a.id+'-'+dayNumber}))}));
  const fields={slug,destination,nameVi,nameKo,summaryVi,summaryKo,revision,pricing,itinerary:{days}};
  assert.ok(Buffer.byteLength(JSON.stringify(fields))>16384);
  const saved=(await request(path,fields,'PATCH')).json();
  const read=(await request(path)).json();
  assert.equal(saved.revision,read.revision);
  assert.deepEqual(read.pricing.tiers[0].prices,prices);
  assert.deepEqual(read.itinerary.days.map((d:any)=>d.activities),days.map(d=>d.activities));
  days[0].activities[1].startTime='09:59';
  const bad=await api.inject({url:path,method:'PATCH',headers:{origin,cookie,'x-csrf-token':csrf},payload:{...fields,revision:saved.revision}});
  assert.equal(bad.statusCode,422);
  assert.deepEqual((await request(path)).json().itinerary,read.itinerary);
  const rejected=async (payload:object)=>api.inject({url:path,method:'PATCH',headers:{origin,cookie,'x-csrf-token':csrf},payload});
  const oversized=await rejected({...fields,overviewVi:'x'.repeat(1024*1024)});
  assert.equal(oversized.statusCode,413);
  days[0].activities[1].startTime='10:00';
  days[2].activities[1].titleVi='X'.repeat(241);
  const invalid=await rejected({...fields,revision:saved.revision});
  assert.ok(invalid.json().error.fields.some((issue:{path:string;code:string})=>issue.path==='itinerary.days.2.activities.1.titleVi'&&issue.code==='TOO_LONG'));
  assert.equal((await request(path)).json().revision,saved.revision);
  const status=(await request(path+'/website-status')).json();
  assert.ok(status.issues.includes('cover'));
  const rejectedPublish=await rejected({...fields,itinerary:read.itinerary,publishNow:true,revision:read.revision});
  assert.equal(rejectedPublish.statusCode,422);
  assert.equal((await request(path)).json().revision,read.revision);
  const publishInput={...fields,itinerary:read.itinerary,overviewVi:'Test',overviewKo:'Test',summaryVi:'Test',summaryKo:'Test',
    serviceFormat:'multi-day',durationMinutes:5760,durationNights:3,coverAssetId:ids[0],placements:['marketplace','destination'],publishNow:true,revision:read.revision};
  const live=(await request(path,publishInput,'PATCH')).json();
  assert.equal(live.publication,'published');
  assert.equal(live.salesStatus,'open');
  assert.match(live.productCode,/^PT-PQC-[0-9]{4}$/);
  for(const term of [id,live.productCode.toLowerCase()]){
    const results=(await request(admin+'inventory?q='+term)).json();
    assert.deepEqual(results.items.map((p:{id:string})=>p.id),[id]);
  }
  const found=(await request('/api/v1/catalog/products?q='+live.productCode.toLowerCase())).json();
  assert.deepEqual(found.items.map((p:{id:string})=>p.id),[id]);
  assert.equal(found.items[0].productCode,live.productCode);
  const grid=(await request(admin+'inventory?grid=1&column=KRW&direction=asc&limit=20&q='+live.productCode)).json();
  assert.equal(grid.total,1);
  assert.ok(grid.metrics.all>grid.total);
  assert.equal(grid.items[0].grid.price.KRW,prices.KRW);
  assert.equal(grid.items[0].grid.price.VND,prices.VND);
  const batch=admin+'inventory/actions';
  const archived=(await request(batch,{items:[{id:created.id,revision:created.revision},{id,revision:1}],action:'archive'})).json();
  assert.deepEqual(archived.results.map((x:{status:string})=>x.status),['OK','CATALOG_REVISION_CONFLICT']);
  assert.equal((await request(path)).json().revision,live.revision);
  assert.equal((await api.inject({url:batch,method:'POST',headers:{origin},payload:{items:[{id,revision:live.revision}],action:'hide'}})).statusCode,401);
  const channels=(await request(batch,{items:[{id:old,revision:1}],action:'channels',placements:['destination']})).json();
  assert.equal(channels.results[0].status,'OK');
  assert.deepEqual((await request(admin+'drafts/'+old)).json().placements,['destination']);
  const publicPath='/api/v1/catalog/products/'+slug;
  assert.equal((await request(publicPath)).json().salesStatus,'open');
  const transitions=admin+'products/'+id;
  const pause=(await request(transitions+'/sales',{revision:live.revision,active:false})).json();
  assert.equal(pause.publication,'published');
  assert.equal((await request(publicPath)).json().salesStatus,'closed');
  const resumed=(await request(transitions+'/sales',{revision:pause.revision,active:true})).json();
  const changed=(await request(path,{...publishInput,revision:resumed.revision,publishNow:false,placements:['destination'],coverAssetId:undefined},'PATCH')).json();
  assert.equal(changed.productCode,live.productCode);
  assert.equal(changed.publication,'published');
  assert.equal(changed.salesStatus,'open');
  const listing=async()=> (await request('/api/v1/catalog/products?privateTourPlacement=marketplace')).json().items;
  assert.ok(!(await listing()).some((p:{id:string})=>p.id===id));
  await request(transitions+'/unpublish',{revision:changed.revision});
  assert.equal((await api.inject({url:publicPath})).statusCode,404);
  if(process.env.WEBSITE_UI==='1'){
    let browser:import('playwright').Browser|undefined;
  const browserPage=async()=>{
    const {chromium}=await import('playwright');
    browser=await chromium.launch({channel:'chrome'});
    const page=await browser.newPage({ignoreHTTPSErrors:false});
    page.setDefaultTimeout(process.env.GRID_LOCAL==='1'?20000:7000);
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url()),path=url.pathname;
      const local=process.env.GRID_LOCAL==='1'&&url.origin==='https://localhost:3443';
      if(!local&&url.origin!=='https://qa.invalid')return route.abort();
      if(local&&!path.startsWith('/api/')&&req.method()==='GET')return route.continue();
      if(path.startsWith('/api/')){

        const result=await api.inject({url:path+url.search,method:req.method() as 'GET'|'POST'|'PATCH',
          headers:{origin,...(path.includes('/admin/')?{cookie}:{}),
            ...(req.headers()['x-csrf-token']?{'x-csrf-token':req.headers()['x-csrf-token']}:{}),
            ...(req.postData()?{'content-type':'application/json'}:{})},payload:req.postData()??undefined});
        if(path.endsWith('pricing-preview')&&result.statusCode!==200)console.log(result.body.slice(0,260));
        return route.fulfill({status:result.statusCode,contentType:String(result.headers['content-type']||'application/json'),body:result.rawPayload});
      }
      const isAdmin=path.startsWith('/admin/');
      const file=isAdmin?path.slice(6):path;
      const root=new URL(isAdmin?'../../../admin/dist/':'../../../web/dist/',import.meta.url);
      if(req.isNavigationRequest()||/^\/assets\/[a-zA-Z0-9_.-]+\.(css|js)$/.test(file)){
        const {fileURLToPath}=await import('node:url');
        return route.fulfill({path:fileURLToPath(new URL(req.isNavigationRequest()?'index.html':file.slice(1),root))});
      }
      return route.abort();
    });
    await page.addInitScript(()=>localStorage.setItem('superez_language','vi'));
    page.on('pageerror',error=>console.log('UI error',error.message.slice(0,120)));
    return page;
  };


    const page=await browserPage();
    try{
      const host=process.env.GRID_LOCAL==='1'?'https://localhost:3443':'https://qa.invalid';
      await page.goto(host+'/admin/products/private-tours');
      await page.locator('.pg tbody tr[data-selected]').first().waitFor();
      await page.locator('.pg footer button').last().click();
      await page.waitForFunction(()=>document.querySelector('.pg footer')?.textContent?.includes('2 / 2'));
      await page.locator('.pg footer select').selectOption('50');
      await page.waitForFunction(()=>document.querySelectorAll('.pg tbody tr[data-selected]').length>=20);
      await page.locator('.pg [data-col=select] input').first().check();
      assert.equal(await page.locator('.pg-bulk').count(),1);
      await page.locator('.pg [data-col=select] input').first().uncheck();
      await page.getByTitle('Tùy chỉnh cột').click();
      await page.getByLabel('Số video',{exact:true}).check();
      await page.getByRole('button',{name:'Xong',exact:true}).click();
      await page.locator('.pg-search input').fill(live.productCode);
      await page.waitForFunction(()=>document.querySelectorAll('.pg tbody tr[data-selected]').length===1);
      await page.locator('.pg td[data-col=code]').getByText(live.productCode).waitFor();
      for(const width of [1366,1440,1920,820,390]){
        await page.setViewportSize({width,height:850});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
        const pinned=await page.locator('.pg-scroll').evaluate(el=>{
          el.scrollLeft=600;
          return el.scrollLeft>0 && getComputedStyle(el.querySelector('[data-col=actions]')!).position==='sticky' &&
            getComputedStyle(el.querySelector('[data-col=name]')!).position==='sticky';
        });
        assert.ok(pinned);
      }
      await page.setViewportSize({width:1440,height:900});
      await page.locator('.pg-line button').last().click();
      await page.reload();
      await page.locator('.pg[data-compact=false] td[data-col=code]').getByText(live.productCode).waitFor();
      await page.locator('.pg th[data-col=videos]').waitFor();
      await page.locator('td[data-col=KRW] .pg-tier').click();
      await page.locator('.pg-tiers').getByText('6–8').waitFor();
      await page.keyboard.press('Escape');
      await page.locator('.pg td[data-col=name] a').first().click();
      await page.waitForURL(host+'/admin/products/private-tours/'+id);
      await page.getByRole('button',{name:'Hiển thị website',exact:true}).first().click();
      await page.locator('.sez-checks [data-error]').first().waitFor();
      assert.equal(await page.locator('.sez-checks [data-error=true]').count(),0);
      const switches=page.getByRole('switch');
      assert.equal(await switches.count(),3);
      await switches.first().click();
      await page.locator('.sez-publish button').first().click();
      await page.locator('.sez-publish button').nth(1).waitFor();
      await page.locator('.sez-identity').getByText(live.productCode).first().waitFor();
      assert.equal(await page.locator('.sez-identity a').first().getAttribute('href'),'/marketplace/products/'+slug);
      assert.equal(await page.locator('.sez-identity a').first().getAttribute('target'),'_blank');
      assert.equal((await request(publicPath)).json().salesStatus,'open');
      assert.ok((await listing()).some((p:{id:string})=>p.id===id));
      await page.locator('.sez-publish button').first().click();
      await page.getByRole('button',{name:'Mở bán lại'}).waitFor();
      assert.equal((await request(publicPath)).json().salesStatus,'closed');
      await page.getByRole('button',{name:'Mở bán lại'}).click();
      await page.getByRole('button',{name:'Tạm ngừng bán'}).waitFor();
      await page.setViewportSize({width:390,height:844});
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      await page.goto(host+'/marketplace/products/'+slug);
      await page.getByText('QA',{exact:false}).first().waitFor();
      await page.getByText(live.productCode,{exact:false}).first().waitFor();
      console.log('Admin -> API -> PostgreSQL -> Customer OK');
    }catch(e){console.log((await page.locator('body').innerText()).slice(-650));throw e}
    finally{await page.context().browser()?.close()}
  }
  const d=dailyFixture();
  d.gallery=ids.map(id=>({...d.gallery[0],id}));
  Object.assign(d.dailyTour.itinerary[0],{endTime:'10:00',extraAssetIds:ids.slice(1)});
  const result=(await request(admin+'daily-tours',{publication:'draft',salesStatus:'inquiry',document:d})).json();
  const daily=(await request(admin+'daily-tours/'+result.id)).json().document.dailyTour.itinerary[0];
  const preflight=(await request(admin+'publication-check',{kind:'daily',document:d})).json();
  assert.deepEqual(preflight.issues,[]);
  const publishedDaily=(await request(admin+'daily-tours',{...result,publication:'published',salesStatus:'open'})).json();
  assert.ok((await listing()).some((p:{id:string})=>p.id===publishedDaily.id));
  await request(admin+'daily-tours',{...publishedDaily,document:{...publishedDaily.document,placements:['destination']}});
  assert.ok(!(await listing()).some((p:{id:string})=>p.id===publishedDaily.id));
  assert.equal(daily.endTime,'10:00');
  assert.deepEqual([daily.assetId,...daily.extraAssetIds],ids);
 }finally{
  await app?.close();if(!pool.ended)await pool.end();
  await control.query('DROP DATABASE '+database);
  await control.end();
 }
});
