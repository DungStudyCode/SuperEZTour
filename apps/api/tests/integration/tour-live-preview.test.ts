import {test} from 'node:test';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import pg from 'pg';
import {migrate} from '../../src/database/migrate.ts';
import {buildApp} from '../../src/app.ts';
import {bootstrap} from '../../src/modules/admin/bootstrap.ts';
import {testConfig} from '../fixtures/setup.ts';
for(const scenario of ['special','catalog','services','latency','validation','recovery','drafts'])test('Chrome product editor '+scenario,async()=>{
 const port=Number(process.env.PREVIEW_DISPOSABLE_PORT);
 assert.ok(Number.isInteger(port)&&port>1024);
 const config={host:'127.0.0.1',port,database:'dual_test',user:'dual_test'};
 const control=new pg.Pool(config);
 const database='preview_'+randomBytes(8).toString('hex');
 assert.equal((await control.query("select current_user||'/'||current_database() as identity")).rows[0].identity,'dual_test/dual_test');
 await control.query('CREATE DATABASE '+database);
 const pool=new pg.Pool({...config,database});
 const media=await mkdtemp(join(tmpdir(),'editor-media-'));
 const prior=process.env.SUPEREZ_MEDIA_DIRECTORY;
 process.env.SUPEREZ_MEDIA_DIRECTORY=media;
 let browser:import('playwright').Browser|undefined;
 let app:Awaited<ReturnType<typeof buildApp>>|undefined;
 try{
  await migrate(pool);
  const origin='http://127.0.0.1:4302',email='synthetic@example.test',password=randomUUID()+'Aa1!';
  await bootstrap(pool,email,'Synthetic',password);
  const api=app=await buildApp({...testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,
    ADMIN_SECURITY_KEY:randomBytes(32).toString('hex'),CATALOG_ENABLED:'true',ADMIN_CATALOG_ENABLED:'true',OPENAPI_ENABLED:'false'}),adminLeads:{connectionString:`postgresql://dual_test@127.0.0.1:${port}/${database}`,key:randomBytes(32)}},{pool,logStream:{write(){}}});
  const writes:number[]=[];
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
  const browserPage=async()=>{
    const {chromium}=await import('playwright');
    browser??=await chromium.launch({channel:'chrome'});
    const page=await browser.newPage({serviceWorkers:'block'});
    page.setDefaultTimeout(4500);
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url()),path=url.pathname;
      if(url.origin!=='https://qa.invalid')return route.abort();
      // inject buffers responses and cannot model an open SSE socket.
      if(path==='/api/v1/admin/notifications/stream')return route.fulfill({status:204});
      if(path.startsWith('/api/')){

        const start=performance.now();
        const result=await api.inject({url:path+url.search,method:req.method() as 'GET'|'POST'|'PATCH',
          headers:{origin,...(path.includes('/admin/')?{cookie}:{}),
            ...(req.headers()['x-csrf-token']?{'x-csrf-token':req.headers()['x-csrf-token']}:{}),
            ...(req.postData()?{'content-type':'application/json'}:{})},payload:req.postData()??undefined});
        if(req.method()==='PATCH'&&result.statusCode===200)writes.push(performance.now()-start);
        if(result.statusCode>=400&&path.includes('/admin/'))console.info(path,result.statusCode);
        return route.fulfill({status:result.statusCode,contentType:String(result.headers['content-type']||'application/json'),body:result.rawPayload});
      }
      const isAdmin=path.startsWith('/admin/');
      const file=isAdmin?path.slice(6):path;
      const surface=isAdmin?'admin':'web';
      const root=new URL(process.env.ADMIN_TEST_DIST==='isolated'
        ? '../../../../.local/uxv2-'+surface+'/' : '../../../'+surface+'/dist/',import.meta.url);
      if(req.isNavigationRequest()||/^\/assets\/[a-zA-Z0-9_.-]+\.(css|js|png|svg|webp)$/.test(file)){
        const {fileURLToPath}=await import('node:url');
        return route.fulfill({path:fileURLToPath(new URL(req.isNavigationRequest()?'index.html':file.slice(1),root))});
      }
      return route.abort();
    });
    await page.addInitScript(()=>localStorage.setItem('superez_language',new URL(location.href).searchParams.get('lang')||'vi'));
    page.on('pageerror',error=>console.log('UI error',error.message.slice(0,120)));
    return page;
  };

  const page=await browserPage();

  try{
   const {dailyFixture}=await import('../fixtures/daily-tour.ts');
   const sharp=(await import('sharp')).default;
   const png=await sharp({create:{width:1200,height:800,channels:3,background:'#087f81'}}).png().toBuffer();
   const image=(await request(admin+'media',{filename:'cover.png',data:png.toString('base64')})).json().id;
   const daily=()=>JSON.parse(JSON.stringify(dailyFixture()).replaceAll('a'.repeat(64),image));
   if(scenario==='latency'){
     let requests=0;
     const blocked='https://qa.invalid/api/v1/catalog/products?*';
     await page.route(blocked,route=>{
       requests++;
       return new Promise<void>(resolve=>setTimeout(()=>{void route.abort().catch(()=>{});resolve()},15000));
     });
     const started=performance.now();
     const first=page.waitForRequest(blocked);
     await page.goto('https://qa.invalid/marketplace',{waitUntil:'domcontentloaded'});
     await first;
     for(let i=0;i<4;i++){
       await page.evaluate(()=>window.dispatchEvent(new Event('focus')));
       await page.waitForTimeout(120);
     }
     console.info('Catalog requests after four focus events',requests);
     assert.equal(requests,1);
     await page.getByRole('button',{name:'Thử lại'}).first().waitFor({timeout:13500});
     console.info('Catalog retry available ms',Math.round(performance.now()-started));
     await page.unroute(blocked);
     const retry=page.waitForResponse(r=>r.url().includes('/api/v1/catalog/products?')&&r.status()===200);
     await page.getByRole('button',{name:'Thử lại'}).first().click();
     await retry;
     return;
   }
   if(scenario==='validation'){
     for(const category of ['honeymoon','golf','daily-tours','accommodation','experiences','private-tours','attraction-tickets','cruises','local-guides','spa-wellness','private-transport','dining']){
       await page.goto('https://qa.invalid/admin/products/'+category+'/new');
       const starter=!['honeymoon','golf','daily-tours','accommodation'].includes(category);
       if(starter)await page.locator('#private-start [name=name]').fill('Test');
       else{
         await page.locator('.pe-header').getByRole('button',{name:/Cần bổ sung/}).click();
         const dialog=page.getByRole('dialog');
         if(process.env.EDITOR_SCREENSHOTS==='1')await dialog.screenshot({path:join(tmpdir(),'uxv2-errors-'+category+'.png')});
         assert.ok(await dialog.locator('.stack button').count()>=3);
         await dialog.getByRole('button',{name:/Tên VI và KO/}).click();
         await page.waitForFunction(()=>document.activeElement?.matches('input')&&
           (document.activeElement.getAttribute('name')?.startsWith('name.')||
            document.activeElement.closest('[data-field]')?.getAttribute('data-field')?.includes('name')));
         await page.keyboard.type('Test');
       }
       await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu tạm'}).waitFor();
       await page.reload();
       await page.getByRole('button',{name:'Khôi phục thay đổi'}).click();
       if(category==='honeymoon')await page.locator('.pe-nav button').nth(1).click();
       await page.waitForFunction(()=>Array.from(document.querySelectorAll('input')).some(el=>el.value==='Test'));
       console.info('No ID reload',category);
     }
     assert.equal((await pool.query('SELECT 1 FROM superez_catalog.products')).rowCount,0);
     return;
   }
   if(scenario==='recovery'){
     const url='https://qa.invalid/admin/products/private-tours/new';
     await page.goto(url);
     const name=page.locator('#private-start [name=name]');
     await name.fill('New tour');
     await page.locator('[name=destination]').selectOption('phu-quoc');
     await page.locator('[name=hours]').fill('6');
     await page.reload();
     await page.getByRole('button',{name:'Khôi phục thay đổi'}).click();
     assert.equal(await name.inputValue(),'New tour');
     assert.equal(await page.locator('[name=hours]').inputValue(),'6');
     assert.equal((await pool.query('SELECT 1 FROM superez_catalog.products')).rowCount,0);
     await page.locator('.pe-header').getByRole('button',{name:'Lưu nháp'}).click();
     await page.waitForURL(/private-tours\/[a-f0-9-]{36}$/);
     const editor=page.url(),id=editor.split('/').at(-1)!;
     const second=await browserPage();
     await second.goto(editor);
     for(const tab of [page,second])await tab.locator('.pe-nav button').nth(1).click();
     await page.locator('#cls-name-vi').fill('First writer');
     await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor();
     await second.locator('#cls-name-vi').fill('Second writer');
     await second.locator('.pe-header [role=status]').filter({hasText:'Lỗi lưu'}).waitFor();
     assert.equal(await second.locator('#cls-name-vi').inputValue(),'Second writer');
     assert.equal((await request(admin+'drafts/'+id)).json().nameVi,'First writer');
     await second.reload();
     await second.getByRole('button',{name:'Xem bản xung đột'}).click();
     if(process.env.EDITOR_SCREENSHOTS==='1')await second.getByRole('dialog').screenshot({path:join(tmpdir(),'uxv2-conflict.png')});
     assert.ok((await second.locator('textarea[readonly]').inputValue()).includes('Second writer'));
     assert.equal((await request(admin+'drafts/'+id)).json().nameVi,'First writer');
     return;
   }
   if(['special','catalog','services'].includes(scenario)){
     const t={vi:'Dịch vụ',ko:'서비스'},opt={key:'villa',label:t},day={title:t,summary:t,activities:[{title:t,description:t,period:'arrival'}]};
     const market={amount:500000,method:'manual',manualKrw:31000,source:'VND',version:0};
     const special:Record<string,unknown>={
       'daily-tours':daily(),
       golf:{name:t,summary:t,destination:'phu-quoc',overview:t,coverId:image,gallery:[{id:image,key:'cover'}],placements:['marketplace','destination'],
         course:{facts:{holes:18,par:72,terrain:t},location:{address:t},facilities:[],packages:[{title:t,key:'round',price:{amount:500000},market}]}},
       honeymoon:{destination:'phu-quoc',name:t,summary:t,subtitle:t,overview:t,highlights:[t],days:[day,day],nights:1,
         price:market,coverId:image,gallery:[{id:image,alt:t,caption:t,credit:'Studio'}],experiences:[{title:t,description:t,image}],
         includes:[t],excludes:[t],policies:[{title:t,body:t}],faq:[{question:t,answer:t}],stays:[opt],occasions:[opt],staysDefault:'villa',occasionsDefault:'villa',
         maxLength:1000,labels:Object.fromEntries('date help stay occasion notes placeholder cta trip quote'.split(' ').map(k=>[k,t]))}
     };
     const customer=await browserPage();
     for(const category of scenario==='special'?['private-tours',...Object.keys(special)]:scenario==='catalog'?['accommodation','attraction-tickets','private-transport','local-guides']:['spa-wellness','cruises','dining','experiences']){
       let id:string=randomUUID(),slug='published-'+category;
       if(special[category]){
         const created=(await request(admin+category,{publication:'published',salesStatus:'open',document:special[category]})).json();
         id=created.id;slug=created.slug;
       }else{
         await pool.query(`INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko,summary_vi,summary_ko,overview_vi,overview_ko,
          cover_url,cover_alt_vi,cover_alt_ko,price_mode,publication,verified_at,first_published_at,sales_status,service_format)
          VALUES($1,$2,$3,'phu-quoc','Test VI','Test KO','QA','QA','QA','QA',$5,'QA','QA','quote-only','published',now(),now(),'inquiry',$4)`,
          [id,category,slug,category==='private-tours'?'flexible':null,'/api/v1/catalog/media/'+image]);

       }
       const before=(await pool.query('SELECT sales_status,product_code FROM superez_catalog.products WHERE id=$1',[id])).rows[0];
       const url='https://qa.invalid/admin/products/'+category+'/'+id;
       const picker=page.locator('.ez-tier-picker').first();
       async function open(){
         await page.goto(url);
         if(category!=='accommodation')await page.locator('.pe-nav button').nth(['daily-tours','golf'].includes(category)?0:1).click();
         await picker.waitFor();
       }
       await open();
       const preview=page.locator('.pe-customer');
       for(const width of [1920,1366,1024,768,390]){
         await page.setViewportSize({width,height:900});
         await preview.waitFor();
         const spill=await page.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
         assert.ok(spill<=1,category+' overflow '+width+' by '+spill);
         if(process.env.EDITOR_SCREENSHOTS==='1'&&['private-tours','honeymoon'].includes(category))
           await page.screenshot({path:join(tmpdir(),'studio-'+category+'-'+width+'.png')});
       }
       await page.setViewportSize({width:1366,height:900});
       for(const label of ['KO','VI']){
         await preview.getByRole('button',{name:label,exact:true}).click();
         assert.equal(await preview.locator('section').getAttribute('lang'),label.toLowerCase());
       }
       if(await preview.locator('.pe-cost').count()){
         const toggle=preview.locator('.pe-cost button');
         await toggle.click();
         assert.match(await toggle.innerText(),/VND/);
         await toggle.click();
         assert.match(await toggle.innerText(),/KRW/);
       }
       await preview.locator('[aria-expanded=true]').click();
       assert.equal(await preview.locator('section').count(),0);
       await preview.locator('[aria-expanded=false]').click();
       for(const tier of ['PREMIUM','SIGNATURE',null]){
         await picker.getByRole('button',{name:tier?new RegExp('EZ '+tier):/Chưa phân hạng/}).first().click();
         await page.locator('.pe-header').getByRole('button',{name:'Lưu thay đổi'}).click();
         await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor();
         const db=(await pool.query('SELECT product_tier,publication,sales_status,product_code FROM superez_catalog.products WHERE id=$1',[id])).rows[0];
         assert.deepEqual(db,{...before,product_tier:tier,publication:'published'},category);
         await open();
         assert.equal(await picker.locator('button[aria-pressed=true]').count(),tier?1:0);
         if(tier)assert.ok((await picker.locator('button[aria-pressed=true]').innerText()).includes(tier));
         for(const locale of ['ko','vi']){
           const res=customer.waitForResponse(r=>new URL(r.url()).pathname==='/api/v1/catalog/products/'+slug);
           await customer.goto('https://qa.invalid/marketplace/products/'+slug+'?lang='+locale);
           const details=await res;
           assert.equal(details.status(),200,category);
           assert.equal((await details.json()).productTier,tier,category);
           await customer.locator('main h1').first().waitFor();
           if(tier)await customer.getByText('EZ '+tier,{exact:true}).first().waitFor({state:'attached'});
           else assert.equal(await customer.getByText(/^EZ (PREMIUM|SIGNATURE)$/).count(),0);
         }
       }
       console.info('Tier create/update/clear',category);
     }
     return;
   }
   for(const category of ['honeymoon','golf','daily-tours','attraction-tickets','private-transport','local-guides','spa-wellness','cruises','dining','experiences','accommodation']){
     const specialized=['honeymoon','daily-tours','golf'].includes(category);
     const name={vi:'Initial '+category,ko:'초기 '+category};
     let key=randomUUID() as string;
     if(specialized){
       const document=category==='daily-tours'?{...daily(),name}:category==='golf'?
         {destination:'phu-quoc',name,course:{packages:[],facilities:[]},gallery:[],placements:[]}:
         {destination:'phu-quoc',name,nights:3,maxLength:1000,labels:{},quoteOnly:true};
       key=(await request(admin+category,{publication:'draft',salesStatus:'inquiry',document})).json().id;
     }else{
       await pool.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko) VALUES($1,$2,$3,'phu-quoc',$4,$5)",[key,category,'test-'+category,name.vi,name.ko]);
     }
     await page.goto('https://qa.invalid/admin/products/'+category+'/'+key);
     if(category!=='accommodation'){
       const tab=category==='honeymoon'?'Thông tin & phân loại':specialized?'Thông tin chung':'Nội dung giới thiệu';
       await page.locator('.pe-nav button').filter({hasText:tab}).first().click();
     }
     const field=page.locator('input').filter({visible:true});
     await page.waitForFunction(value=>Array.from(document.querySelectorAll('input')).some(el=>el.value===value),name.vi);
     const index=await field.evaluateAll((nodes,value)=>nodes.findIndex(el=>(el as HTMLInputElement).value===value),name.vi);
     assert.ok(index>=0,category);
     await field.nth(index).fill('Updated '+category);
     await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor();
     const row=(await pool.query('SELECT name_vi,publication FROM superez_catalog.products WHERE id=$1',[key])).rows[0];
     assert.deepEqual(row,{name_vi:'Updated '+category,publication:'draft'});
     const reload=(await request(admin+(specialized?category:'drafts')+'/'+key)).json();
     assert.equal(specialized?reload.document.name.vi:reload.nameVi,row.name_vi);
     if(category==='honeymoon'){
       assert.equal(reload.document.nights,3);
       assert.equal(reload.document.days.length,0);
       await page.locator('.pe-nav button').first().click();
       await page.getByRole('button',{name:'Tóm tắt VI và KO'}).first().click();
       await page.waitForFunction(()=>document.activeElement?.getAttribute('name')?.startsWith('summary.'));
     }
     console.info('Chrome draft',category);
   }
   const copy={ko:'둘만의 여행',vi:'Kỳ nghỉ riêng'},option={key:'villa',label:copy};
   const day={title:copy,summary:copy,images:[image],activities:[{title:copy,description:copy,period:'arrival',images:[]}]};
   const live=(await request(admin+'honeymoon',{publication:'published',salesStatus:'open',document:{
     destination:'phu-quoc',name:copy,summary:copy,subtitle:copy,overview:copy,highlights:[copy],days:[day,day],nights:1,
     price:{method:'manual',source:'VND',amount:15100000,manualKrw:849000},
     coverId:image,gallery:[{id:image,alt:copy,caption:copy,concept:true,credit:'Studio'}],
     experiences:[{title:copy,description:copy,image}],includes:[copy],excludes:[copy],
     policies:[{title:copy,body:copy}],faq:[{question:copy,answer:copy}],stays:[option],occasions:[option],
     staysDefault:'villa',occasionsDefault:'villa',maxLength:1000,
     labels:Object.fromEntries('date help stay occasion notes placeholder cta trip quote'.split(' ').map(k=>[k,copy]))
   }})).json();
   await page.goto('https://qa.invalid/admin/products/honeymoon/'+live.id);
   await page.locator('.pe-nav button').nth(1).click();
   await page.locator('[name="name.vi"]').fill('Trọn gói cho hai người');
   await page.waitForTimeout(1900);
   assert.equal((await request(admin+'honeymoon/'+live.id)).json().revision,live.revision);
   await page.locator('.pe-header').getByRole('button',{name:'Lưu thay đổi'}).click();
   await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor();
   const updated=(await request(admin+'honeymoon/'+live.id)).json();
   assert.equal(updated.document.name.vi,'Trọn gói cho hai người');
   for(const language of ['vi','ko']){
     await page.goto('https://qa.invalid/marketplace/products/'+live.slug+'?lang='+language);
     await page.getByText(updated.document.name[language],{exact:true}).first().waitFor();
     await page.waitForFunction(expected=>Array.from(document.querySelectorAll('.hm-total b')).some(
       node=>node.textContent?.replace(/[^0-9]/g,'')===expected),language==='vi'?'15100000':'849000');
   }
   const id=randomUUID();
   await pool.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko) VALUES($1,'private-tours','preview-qa','phu-quoc','QA','QA')",[id]);
   const rows=[[2,3,420000,7000000],[4,5,360000,6000000],[6,8,320000,5500000],[9,12,300000,5000000]];
   const pricing={mode:'tiered',currency:'VND',minGuests:2,maxGuests:12,fixed:null,
     tiers:rows.map(([from,to,KRW,VND])=>({from,to,prices:{KRW,VND}}))};
   const path=admin+'tours/pricing-preview';
   for(const currency of ['KRW','VND']){
     for(const [from,to,krw,vnd] of rows){
       for(const guests of [from,to]){
         const result=(await request(path,{pricing,guests,currency})).json();
         assert.equal(result.total,guests*(currency==='KRW'?krw:vnd));
         assert.equal(result.alternate.total,guests*(currency==='KRW'?vnd:krw));
       }
     }
   }
   const stale={...pricing,tiers:pricing.tiers.map(row=>({...row,amount:0}))};
   assert.equal((await request(path,{pricing:stale,guests:6,currency:'VND'})).json().total,33000000);
   const overlap=await api.inject({url:path,method:'POST',headers:{origin,cookie,'x-csrf-token':csrf},
     payload:{pricing:{...pricing,tiers:[...pricing.tiers,{from:8,to:12,amount:10}]},guests:6}});
   assert.equal(overlap.statusCode,422);
   assert.equal(overlap.json().error.code,'INVALID_TOUR_PRICE_TIERS');
   const bad=await api.inject({url:path,method:'POST',headers:{origin,cookie,'x-csrf-token':csrf},
     payload:{pricing:{...pricing,tiers:[{from:2,to:12,amount:0}]},guests:6}});
   assert.equal(bad.statusCode,422);
   assert.ok(bad.json().error.fields.some((f:any)=>f.path.startsWith('pricing.tiers.0')));
   await page.goto('https://qa.invalid/admin/products/private-tours/'+id);
   const classification=page.getByText('Thông tin & phân loại',{exact:true}).first();
   await classification.click();
   const name=page.locator('#cls-name-vi');
   const patch=(r:import('playwright').Response)=>r.request().method()==='PATCH'&&r.url().endsWith('/drafts/'+id);
   const times:number[]=[];
   for(let i=0;i<20;i++){
     const start=performance.now();
     const done=page.waitForResponse(patch);
     await name.fill('Draft '+i);
     if(i>0)await page.getByRole('button',{name:'Lưu nháp',exact:true}).first().click();
     const res=await done;
     assert.equal(res.status(),200,await res.text().then(s=>s.slice(0,120)));
     await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor();
     if(i>0)times.push(performance.now()-start);
     else console.info('Autosave ms',Math.round(performance.now()-start));
   }
   console.info('Fastify PATCH p95 ms',writes.sort((a,b)=>a-b)[Math.ceil(writes.length*.95)-1].toFixed(1));
   console.info('Manual text save p95 ms',Math.round(times.sort((a,b)=>a-b)[Math.ceil(times.length*.95)-1]));
   assert.equal((await pool.query('SELECT name_vi FROM superez_catalog.products WHERE id=$1',[id])).rows[0].name_vi,'Draft 19');
   await page.route('**/drafts/'+id,route=>route.request().method()==='PATCH'?route.abort('internetdisconnected'):route.fallback());
   await name.fill('Offline edit');
   await page.locator('.pe-header [role=status]').filter({hasText:'Lỗi lưu'}).waitFor();
   await page.unroute('**/drafts/'+id);
   await page.reload();
   await page.getByRole('button',{name:'Khôi phục thay đổi'}).click();
   await classification.click();
   assert.equal(await name.inputValue(),'Offline edit');
   await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor();
   assert.equal((await pool.query('SELECT name_vi FROM superez_catalog.products WHERE id=$1',[id])).rows[0].name_vi,'Offline edit');
   await page.getByText('Quản lý giá',{exact:true}).first().click();
   await page.getByText('Giá theo số lượng khách',{exact:true}).first().click();
   for(const [i,[from,to,krw,vnd]] of rows.entries()){
     await page.getByText('Thêm khoảng số khách').click();
     await page.getByLabel('Từ khách '+(i+1),{exact:true}).fill(String(from));
     await page.getByLabel('Đến khách '+(i+1),{exact:true}).fill(String(to));
     await page.getByLabel('Giá mỗi khách '+(i+1)+' KRW').fill(String(krw));
     await page.getByLabel('Giá mỗi khách '+(i+1)+' VND').fill(String(vnd));
   }
   // A newly added, untouched row must not invalidate the four completed tiers.
   await page.getByText('Thêm khoảng số khách').click();
   await page.locator('#sim-adult-guests').selectOption('6');
   for(const [currency,each,total,reference] of [['VND',5500000,33000000,5000000],['KRW',320000,1920000,300000]] as const){
     const response=page.waitForResponse(r=>r.url().endsWith('/pricing-preview')&&r.request().postDataJSON().currency===currency&&r.request().postDataJSON().guests===6);
     await page.getByLabel('Tiền tệ tính thử').selectOption(currency);
     const res=await response;
     assert.equal(res.status(),200);
     const result=await res.json();
     assert.equal(result.total,total);assert.equal(result.each,each);assert.equal(result.reference,reference);
     await page.waitForFunction(([sum,price])=>{
       const digits=(s:string)=>s.replace(/[^0-9]/g,'');
       return Array.from(document.querySelectorAll('dd')).some(el=>digits(el.textContent||'')===sum)&&
        Array.from(document.querySelectorAll('strong')).some(el=>digits(el.textContent||'')===price)
     },[String(total),String(reference)]);
   }
   await page.getByLabel('Giá mỗi khách 4 KRW').fill('290000');
   await page.getByRole('button',{name:'Xem trước',exact:true}).first().click();
   const modal=page.getByLabel('Giá xem trước');
   await modal.locator('strong').nth(1).waitFor();
   assert.deepEqual((await modal.locator('strong').allTextContents()).map(x=>x.replace(/[^0-9]/g,'')),['290000','5000000']);
   assert.equal((await pool.query('SELECT 1 FROM superez_catalog.private_tour_pricing WHERE product_id=$1',[id])).rowCount,0);
  }catch(error){console.log('Focus',await page.evaluate(()=>document.activeElement?.outerHTML.slice(0,140)));console.log((await page.locator('body').innerText()).slice(-480));throw error}
 }finally{
  await browser?.close();await app?.close();if(!pool.ended)await pool.end();
  await control.query('DROP DATABASE '+database);
  await control.end();
  if(prior===undefined)delete process.env.SUPEREZ_MEDIA_DIRECTORY;
  else process.env.SUPEREZ_MEDIA_DIRECTORY=prior;
  await rm(media,{recursive:true,force:true});
 }
});
