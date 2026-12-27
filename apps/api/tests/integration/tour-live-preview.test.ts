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
const textCategories=['private-tours','honeymoon','golf','daily-tours','accommodation','attraction-tickets','cruises','private-transport','local-guides','spa-wellness'];
for(const scenario of [...textCategories.map(category=>'summary-'+category),'retired','special','golf','daily','couple','catalog','services','trips','entry','media','actions','latency','validation','recovery','create','lodging','drafts'])test('Chrome product editor '+scenario,async()=>{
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
      if(req.isNavigationRequest()||/^\/assets\/(?:brand\/)?[a-zA-Z0-9_.-]+\.(css|js|png|svg|webp)$/.test(file)){
        const {fileURLToPath}=await import('node:url');
        return route.fulfill({path:fileURLToPath(new URL(req.isNavigationRequest()?'index.html':file.slice(1),root))});
      }
      return route.abort();
    });
    await page.addInitScript(()=>{
      if(new URL(location.href).searchParams.get('view')!=='editor')localStorage.setItem('superez_language',new URL(location.href).searchParams.get('lang')||'vi');
    });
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
   if(scenario==='retired'){
     const catalog='/api/v1/catalog/';
     const expected=['private-tours','golf','daily-tours','honeymoon','attraction-tickets','cruises','accommodation','private-transport','spa-wellness','local-guides'];
     assert.deepEqual((await request(catalog+'categories')).json().items.map((c:{id:string})=>c.id),expected);
     for(const category of ['dining','experiences']){
       const id=randomUUID(),slug='legacy-'+category;
       await pool.query(`INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko,
       summary_vi,summary_ko,overview_vi,overview_ko,cover_url,cover_alt_vi,cover_alt_ko,
       illustrative,price_mode,publication,verified_at,first_published_at,sales_status,service_format)
       VALUES($1,$2::text,$3,'phu-quoc',$2::text,$2::text,'QA','QA','QA','QA','/assets/qa.jpg','QA','QA',
       false,'quote-only','published',now(),now(),'inquiry','half-day')`,[id,category,slug]);
       for(const url of [catalog+'products/'+slug,catalog+'products/'+slug+'/related',admin+'drafts/'+id]){
         const reply=await api.inject({url,headers:{origin,cookie}});
         assert.equal(reply.statusCode,404,url+' '+reply.body.slice(0,140));
       }
       for(const url of [catalog+'products?category='+category,admin+'inventory?category='+category,admin+'drafts']){
         const reply=await api.inject({url,headers:{origin,cookie,'x-csrf-token':csrf},...(url.endsWith('drafts')?{method:'POST' as const,payload:{category,destination:'phu-quoc',nameVi:'hidden'}}:{})});
         assert.ok([400,422].includes(reply.statusCode),url+' '+reply.statusCode);
       }
       for(const url of [catalog+'products',catalog+'products/featured?placement=marketplace',admin+'inventory',admin+'inventory?grid=1']){
         const result=(await request(url)).json();
         assert.ok(!result.items.some((item:{id:string})=>item.id===id),url);
       }
       assert.equal((await pool.query('SELECT 1 FROM superez_catalog.products WHERE id=$1 AND publication=$2',[id,'published'])).rowCount,1);
     }
     for(const legacy of ['dining','experiences']){
       for(const path of ['', '/new']){
         await page.goto('https://qa.invalid/admin/products/'+legacy+path);
         await page.waitForURL(/\/admin\/products$/);
       }
     }
     for(const width of [1366,390]){
       await page.setViewportSize({width,height:900});
       await page.goto('https://qa.invalid/admin/products');
       await page.locator('.pe-header,main h1,main h2').first().waitFor();
       assert.equal(await page.locator('a[href*="/products/dining"],a[href*="/products/experiences"]').count(),0);
       if(process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'category-admin-'+width+'.png')});
       await page.locator('button.pg-main').first().click();
       const choices=page.locator('a[href$="/new"][href*="/products/"]');
       await choices.first().waitFor();
       assert.deepEqual((await choices.evaluateAll(links=>links.map(a=>a.getAttribute('href')!.split('/').at(-2)))).sort(),[...expected].sort());
       if(process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'category-create-'+width+'.png')});
       for(const lang of ['vi','ko']){
         await page.goto('https://qa.invalid/marketplace?lang='+lang);
         await page.locator('.market-cat-tab').nth(10).waitFor();
         assert.equal(await page.locator('.market-cat-tab').count(),11);
         assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
         await page.locator('.market-cat-tab').nth(3).click();
         await page.waitForURL(/category=daily-tours/);
         if(process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'category-'+lang+'-'+width+'.png')});
       }
     }
     return;
   }
   if(scenario==='entry'){
     await page.setViewportSize({width:1366,height:900});
     await page.goto('https://qa.invalid/admin/products/private-tours/new');
     await page.locator('#private-start [name=name]').fill('Phú Quốc • Hành trình Nam đảo');
     await page.locator('[name=destination]').selectOption('phu-quoc');
     await page.locator('[name=hours]').fill('8');
     await page.locator('.pe-header').getByRole('button',{name:'Lưu nháp'}).click();
     await page.waitForURL(/private-tours\/[a-f0-9-]{36}$/);
     const key=page.url().split('/').at(-1);
     await page.locator('.pe-nav button').filter({hasText:'Quản lý giá'}).click();
     assert.equal(await page.locator('[name=tour-pricing-mode]:checked').count(),0);
     assert.equal(await page.locator('.pe-nav button[aria-pressed=true] [aria-label="Cần kiểm tra"]').count(),1);
     assert.ok(!(await page.locator('.pe-progress').innerText()).includes('Không có cảnh báo'));
     await page.getByLabel('Liên hệ báo giá',{exact:true}).click();
     await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor({timeout:6500});
     assert.equal((await request(admin+'drafts/'+key)).json().priceMode,'quote-only');
     await page.locator('.pe-nav button').filter({hasText:'Lịch trình'}).click();
     const field=(name:string)=>page.locator('[data-itinerary-field="itinerary.days.0.'+name+'"]');
     await field('titleVi').fill('Khám phá Nam đảo');
     await field('titleKo').fill('푸꾸옥 남부 탐방');
     await page.locator('.act-add').first().click();
     await field('activities.0.titleVi').fill('Ăn sáng tại resort');
     await field('activities.0.titleKo').fill('리조트 조식');
     await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor({timeout:6500});
     assert.ok(await field('activities.0.titleKo').evaluate(el=>document.activeElement===el));
     await page.keyboard.press('Control+Enter');
     await field('activities.1.titleVi').fill('Cáp treo Hòn Thơm');
     await field('activities.1.titleKo').fill('혼똠 케이블카');
     await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor({timeout:7000});
     for(const width of [390,768,1024,1366,1920]){
       await page.setViewportSize({width,height:900});
       await field('activities.1.titleVi').scrollIntoViewIfNeeded();
       assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Tour entry '+width);
       if(process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'studio-tour-'+width+'.png')});
     }
     await page.reload();
     await page.locator('.pe-customer').getByText('Cáp treo Hòn Thơm',{exact:false}).waitFor();
     const saved=(await request(admin+'drafts/'+key)).json();
     assert.equal(saved.itinerary.days[0].activities[1].titleKo,'혼똠 케이블카');
     return;
   }
   if(scenario==='actions'){
     for(const batch of [false,true]){
       const draft=await browserPage();
       await draft.goto('https://qa.invalid/admin/products/honeymoon/new');
       await draft.locator('.pe-nav button').filter({hasText:'Lịch trình'}).click();
       await draft.evaluate(()=>{
         const count=()=>{document.body.dataset.actions=String(Number(document.body.dataset.actions||0)+1)};
         document.addEventListener('click',count,true);
         document.addEventListener('input',count,true);
       });
       if(batch){
         await draft.getByLabel('Tổng số ngày').click();
         await draft.keyboard.type('5');
         await draft.getByRole('button',{name:'Tạo các ngày còn thiếu'}).click();
       }else for(let index=0;index<5;index++)await draft.getByRole('button',{name:'Thêm ngày',exact:true}).click();
       assert.equal(await draft.locator('.he-day').count(),5);
       const actions=Number(await draft.locator('body').getAttribute('data-actions'));
       console.info(batch?'Batch days':'Single days',actions);
       assert.equal(actions,batch?3:5);
       await draft.close();
     }
     return;
   }
   if(scenario==='media'){
     await page.goto('https://qa.invalid/admin/products/honeymoon/new');
     const tab=(name:string)=>page.locator('.pe-nav button').filter({hasText:name}).click();
     await tab('Thông tin & phân loại');
     await page.locator('[name="name.vi"]').fill('Trăng mật ở Phú Quốc');
     await page.locator('[name="name.ko"]').fill('푸꾸옥 신혼여행');
     await page.locator('[name=destination]').selectOption('phu-quoc');
     await tab('Hình ảnh');
     await page.locator('.he-summary .ml-launch').click();
     const browser=page.locator('.ml-browser');
     const second=await sharp({create:{width:1100,height:750,channels:3,background:'#846528'}}).png().toBuffer();
     await browser.locator('input[type=file]').setInputFiles([png,second].map((buffer,i)=>({name:'beach-'+i+'.png',mimeType:'image/png',buffer})));
     await browser.locator('.ml-primary:enabled').last().click({timeout:8000});
     const album=page.locator('.he-gallery article');
     await album.nth(1).waitFor({timeout:5000});
     const next=await album.nth(1).locator('img').getAttribute('src');
     await album.nth(1).getByTitle('Đặt làm ảnh bìa').click();
     await album.nth(1).getByTitle('Lên',{exact:true}).click();
     assert.equal(await album.first().locator('img').getAttribute('src'),next);
     assert.equal(await page.locator('.pe-customer img').getAttribute('src'),next);
     if(process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'studio-album.png')});
     await tab('Lịch trình');
     await page.getByLabel('Tổng số ngày').fill('5');
     await page.getByRole('button',{name:'Tạo các ngày còn thiếu'}).click();
     await page.getByRole('button',{name:'Thêm hoạt động'}).first().click();
     const pick=page.locator('[data-pick="days.0.activities.0.images"]');
     await pick.locator('..').locator('summary').click({timeout:6000});
     await pick.locator('button').first().click();
     await page.locator('[name="days.0.activities.0.title.vi"]').fill('Đón tại sân bay');
     await page.locator('[name="days.0.activities.0.title.ko"]').fill('공항 픽업');
     await page.locator('[name="days.0.activities.0.title.ko"]').press('Control+Enter');
     await page.locator('[name="days.0.activities.1.title.vi"]').waitFor();
     if(process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'studio-itinerary.png')});
     await page.locator('.pe-header').getByRole('button',{name:'Lưu nháp'}).click();
     await page.waitForURL(/honeymoon\/[a-f0-9-]{36}$/,{timeout:7000});
     await page.reload();
     await page.locator('.pe-customer img').waitFor();
     const record=(await request(admin+'honeymoon/'+page.url().split('/').at(-1))).json();
     assert.equal(record.document.days.length,5);
     assert.equal(record.document.days[0].activities.length,2);
     assert.equal(record.document.gallery.length,2);
     assert.equal(record.document.coverId,next?.split('/').at(-1));
     assert.deepEqual(record.document.days[0].activities[0].images,[record.document.coverId]);
     return;
   }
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
     for(const category of ['honeymoon','golf','daily-tours','accommodation','private-tours','attraction-tickets','cruises','local-guides','spa-wellness','private-transport']){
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
   async function createInEditor(category:string){
     const specialized=['honeymoon','daily-tours','golf'].includes(category);
     const name={vi:'Initial '+category,ko:'초기 '+category};
     let key:string;
     if(specialized||category==='accommodation'){
       await page.goto('https://qa.invalid/admin/products/'+category+'/new');
       if(category==='honeymoon'){
         await page.locator('.pe-nav button').filter({hasText:'Lịch trình'}).click();
         await page.getByLabel('Tổng số ngày').fill('4');
         await page.getByRole('button',{name:'Tạo các ngày còn thiếu'}).click();
         await page.locator('.pe-nav button').nth(1).click();
       }
       for(const lang of ['vi','ko'] as const){
         await page.locator(category==='daily-tours'?'[data-field="document.name.'+lang+'"] input':'input[name="name.'+lang+'"]').fill(name[lang],{timeout:6000});
       }
       await page.locator('select:has(option[value="phu-quoc"])').first().selectOption('phu-quoc',{timeout:6000});
       await page.locator('.pe-header').getByRole('button',{name:'Lưu nháp'}).click();
       await page.waitForURL(new RegExp(category+'/[a-f0-9-]{36}$'),{timeout:8000});
       key=page.url().split('/').at(-1)!;
     }else{
       await page.goto('https://qa.invalid/admin/products/'+category+'/new');
       await page.locator('#private-start [name=name]').fill(name.vi);
       if(category==='private-tours')await page.locator('[name=hours]').fill('6');
       await page.locator('#private-start [name=destination]').selectOption('phu-quoc');
       await page.locator('.pe-header').getByRole('button',{name:'Lưu nháp'}).click();
       await page.waitForURL(new RegExp(category+'/[a-f0-9-]{36}$'),{timeout:8000});
       key=page.url().split('/').at(-1)!;
       const initial=(await pool.query('SELECT name_vi,publication FROM superez_catalog.products WHERE id=$1',[key])).rows[0];
       assert.deepEqual(initial,{name_vi:name.vi,publication:'draft'});

     }
     return {key,name,specialized};
   }
   if(['special','golf','daily','couple','catalog','services','trips'].includes(scenario)){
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
     for(const category of scenario==='couple'?['honeymoon']:scenario==='special'?['private-tours']:scenario==='daily'?['daily-tours']:scenario==='golf'?['golf']:scenario==='catalog'?['accommodation','attraction-tickets']:scenario==='trips'?['private-transport','local-guides']:['spa-wellness','cruises']){
       const {key:id}=await createInEditor(category);
       const endpoint=admin+(special[category]?category:'drafts')+'/'+id;
       const initial=(await request(endpoint)).json();
       if(special[category]){
         await request(admin+category,{id,revision:initial.revision,publication:'draft',salesStatus:'closed',document:special[category]});
       }else{
         const path=admin+(category==='accommodation'?'accommodation/':'')+'drafts/'+id;
         await request(path,{revision:initial.revision,slug:initial.slug,destination:'phu-quoc',nameVi:'Test VI',nameKo:'Test KO',
           summaryVi:'Tóm tắt',summaryKo:'요약',overviewKo:'소개',overviewVi:'Giới thiệu',coverAssetId:image,
           ...(['attraction-tickets','cruises'].includes(category)?{marketSale:market}:{}),
           ...(category==='accommodation'?{accommodation:{...initial.accommodation,profile:{...initial.accommodation.profile,mediaRightsStatus:'demo-licensed'}}}:{}),
           ...(category==='private-tours'?{serviceFormat:'day',durationMinutes:360,pricing:{mode:'quote-only',currency:'KRW',minGuests:null,maxGuests:null,fixed:null,tiers:[]},
             content:[{id:randomUUID(),kind:'section',headingKo:'여행',headingVi:'Ngày 1',bodyKo:'여행 일정',bodyVi:'Lịch trình'}]}:{})},'PATCH');
       }
       const slug=(await request(endpoint)).json().slug;
       await page.goto('https://qa.invalid/admin/products/'+category+'/'+id);
       const draftUrl=await page.locator('.pe-full').getAttribute('href');
       assert.ok(draftUrl?.startsWith('/marketplace/admin-preview/'));
       await customer.goto('https://qa.invalid'+draftUrl);
       await customer.locator('h1').first().waitFor({timeout:6500});
       if(['attraction-tickets','cruises'].includes(category)){
         await customer.waitForFunction(()=>document.querySelector('#product-config p')?.textContent?.replace(/[^0-9]/g,'').includes('31000'));
       }
       if(process.env.EDITOR_SCREENSHOTS==='1'&&['attraction-tickets','private-tours','honeymoon'].includes(category)){
         await customer.waitForFunction(()=>Array.from(document.images).some(img=>img.naturalWidth>0),undefined,{timeout:5000});
         await customer.locator('h1').first().evaluate(async el=>{await Promise.allSettled(el.getAnimations().filter(a=>a.effect?.getTiming().iterations!==Infinity).map(a=>a.finished))});
         assert.ok((await customer.locator('h1').first().innerText()).trim());
         await customer.screenshot({path:join(tmpdir(),'studio-draft-'+category+'.png')});
       }
       await page.locator('.pe-header .pe-primary').click({timeout:6000});
       await page.locator('.pe-header a[href*="/marketplace/products/"]').waitFor({timeout:8000});
       const before=(await pool.query('SELECT sales_status,product_code FROM superez_catalog.products WHERE id=$1',[id])).rows[0];
       const url='https://qa.invalid/admin/products/'+category+'/'+id;
       const picker=page.locator('.ez-tier-picker').first();
       async function open(){
         await page.goto(url);
         if(category!=='accommodation')await page.locator('.pe-nav button').nth(['daily-tours','golf'].includes(category)?0:1).click();
         await picker.waitFor();
       }
       await open();
       if(!special[category]&&!['private-tours','accommodation'].includes(category)){
         await page.locator('.pe-nav button').filter({hasText:'Nội dung giới thiệu'}).click();
       }
       const originalName=(special[category] as {name:{vi:string}}|undefined)?.name.vi??'Test VI';
       const baselineLive=(await request(endpoint)).json();
       const nameInput=page.locator('input:visible');
       const index=await nameInput.evaluateAll((els,v)=>els.findIndex(el=>(el as HTMLInputElement).value===v),originalName);
       assert.ok(index>=0,category);
       const input=nameInput.nth(index);
       await page.locator('.pe-live-toggle').click();
       const liveTitle=page.frameLocator('.pe-live').locator('h1').first();
       await liveTitle.waitFor();
       await input.fill('Bản chưa lưu '+category);
       await page.frameLocator('.pe-live').locator('h1').filter({hasText:category}).first().waitFor();
       assert.equal((await request(endpoint)).json().revision,baselineLive.revision);
       assert.equal((await pool.query('select name_vi from superez_catalog.products where id=$1',[id])).rows[0].name_vi,originalName);
       await input.fill(originalName);
       if(category==='private-tours'||category==='honeymoon'){
         await page.locator('.pe-nav button').filter({hasText:'Lịch trình'}).first().click();
         const marker='Khám phá lúc hoàng hôn';
         if(category==='private-tours'){
           const set=async(k:string,v:string)=>page.locator('[data-itinerary-field="itinerary.days.0.'+k+'"]').fill(v);
           await set('titleVi',marker);
           await set('titleKo','노을');
           await page.locator('.act-add').first().click();
           await set('activities.0.titleVi','Nhìn ra biển');
           await set('activities.0.titleKo','바다');
         }else await page.locator('[name="days.0.title.vi"]').fill(marker);
         await page.frameLocator('.pe-live').getByText(marker,{exact:false}).first().waitFor({state:'attached'});
         assert.equal((await request(endpoint)).json().revision,baselineLive.revision);
       }
       await page.locator('.pe-live-toggle').click();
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
           await preview.getByRole('button',{name:locale.toUpperCase(),exact:true}).click();
           if(category==='honeymoon'&&locale==='ko')await preview.locator('.pe-cost button').click();
           const href=await preview.locator('.pe-full').getAttribute('href');
           assert.ok(href&&href.startsWith('/marketplace/products/'+slug+'?lang='+locale));
           assert.ok(href.includes('&view=editor'));
           await customer.goto('https://qa.invalid'+href);
           await customer.waitForFunction(lang=>document.documentElement.lang===lang,locale,{timeout:6000});
           const details=await res;
           assert.equal(details.status(),200,category);
           if(category==='honeymoon'){
             await customer.waitForFunction(expected=>Array.from(document.querySelectorAll('.hm-total b')).some(
               node=>node.textContent?.replace(/[^0-9]/g,'')===expected),href?.includes('currency=VND')?'500000':'31000');
             if(process.env.EDITOR_SCREENSHOTS==='1'&&tier==='PREMIUM')await customer.screenshot({path:join(tmpdir(),'studio-pdp-'+locale+'.png')});
           }
           assert.equal((await details.json()).productTier,tier,category);
           await customer.locator('main h1').first().waitFor();
           if(tier)await customer.getByText('EZ '+tier,{exact:true}).first().waitFor({state:'attached'});
           else assert.equal(await customer.getByText(/^EZ (PREMIUM|SIGNATURE)$/).count(),0);
         }
       }
       if(!special[category]){
         await page.locator('.pe-menu summary').click();
         await page.getByRole('button',{name:'Nhân bản sản phẩm'}).click();
         const dialog=page.getByRole('dialog');
         if(category==='private-tours'){
           await dialog.getByLabel('Lịch trình',{exact:true}).uncheck();
           await dialog.getByLabel('Giá và phụ thu',{exact:true}).uncheck();
         }else await dialog.getByLabel(/Quyền lợi/).uncheck();
         if(category==='private-tours'&&process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'studio-duplicate.png')});
         await dialog.getByRole('button',{name:'Tạo bản sao'}).click();
         await page.waitForURL(url=>url.pathname.includes(category+'/')&&!url.pathname.endsWith(id),{timeout:7000});
         const copyId=page.url().split('/').at(-1);
         const clone=(await request(admin+'drafts/'+copyId)).json();
         assert.equal(clone.publication,'draft');
         assert.notEqual(clone.productCode,before.product_code);
         assert.equal(clone.content.some((item:{kind:string})=>item.kind==='section'),false);
         assert.equal(clone.category,category);
         assert.equal(clone.coverUrl,'/api/v1/catalog/media/'+image);
         if(category==='private-tours')assert.equal((await pool.query('SELECT 1 FROM superez_catalog.product_content WHERE product_id=$1',[id])).rowCount,1);
         if(category==='accommodation')assert.equal(clone.accommodation.profile.mediaRightsStatus,'demo-licensed');
         if(['cruises','attraction-tickets'].includes(category)){
           assert.equal(clone.marketSale.manualKrw,31000);
           assert.equal(clone.marketSale.amount,500000);
         }
       }
       if(special[category]){
         await page.locator('.pe-menu summary').click();
         await page.getByRole('button',{name:'Nhân bản sản phẩm'}).click();
         const dialog=page.getByRole('dialog');
         await dialog.getByLabel('Mô tả và tổng quan').uncheck();
         await dialog.getByRole('button',{name:'Tạo bản sao'}).click();
         await page.waitForURL(url=>url.searchParams.get('copy')===id);
         await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu tạm'}).waitFor();
         if(category==='honeymoon')await page.locator('.pe-nav button').nth(1).click();
         const name=page.locator(category==='daily-tours'?'[data-field="document.name.vi"] input':'input[name="name.vi"]');
         await name.fill('Bản sao riêng '+category);
         await page.reload();
         if(category==='honeymoon')await page.locator('.pe-nav button').nth(1).click();
         await page.waitForFunction(value=>Array.from(document.querySelectorAll('input')).some(el=>el.value===value),'Bản sao riêng '+category);
         await page.locator('.pe-header').getByRole('button',{name:'Lưu nháp'}).click();
         await page.waitForURL(url=>!url.search&&url.pathname.includes(category+'/')&&!url.pathname.endsWith(id)&&!url.pathname.endsWith('new'));
         const saved=(await request(admin+category+'/'+page.url().split('/').at(-1))).json();
         assert.equal(saved.publication,'draft');
         assert.equal(saved.document.summary.vi,'');
         assert.equal(saved.document.coverId,image);
       }
       if(category==='honeymoon'){
         await page.goto('https://qa.invalid/admin/products/honeymoon/new');
         await page.locator('.pe-reuse').click();
         const library=page.locator('.pe-library');
         await library.locator('select').selectOption(id,{timeout:6000});
         const choices=library.locator('input[type=checkbox]');
         await choices.first().waitFor({timeout:6000});
         assert.equal(await choices.count(),4);
         await choices.last().check();
         await library.getByRole('button',{name:/Thêm vào sản phẩm/}).click();
         await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu tạm'}).waitFor();
         await page.reload();
         await page.getByRole('button',{name:'Khôi phục thay đổi'}).click();
         await page.locator('.pe-reuse').click();
         await library.locator('select').selectOption(id);
         await choices.first().waitFor();
         assert.equal(await choices.count(),3);
         if(process.env.EDITOR_SCREENSHOTS==='1')await page.screenshot({path:join(tmpdir(),'studio-library.png')});
         await page.keyboard.press('Escape');
         await page.locator('.pe-nav button').nth(1).click();
         await page.locator('[name="name.vi"]').fill('Dịch vụ');
         await page.locator('[name="name.ko"]').fill('신혼 여행');
         await page.locator('[name=destination]').selectOption('phu-quoc',{timeout:5000});
         await page.locator('.pe-reuse').filter({hasText:'Tên tương tự'}).waitFor({timeout:5000});
         await page.locator('[name="name.vi"]').fill('Kỳ nghỉ Phú Quốc');
         await page.locator('.pe-header').getByRole('button',{name:'Lưu nháp'}).click();
         await page.waitForURL(/honeymoon\/[a-f0-9-]{36}$/,{timeout:8000});
         const added=page.url().split('/').at(-1);
         assert.notEqual(added,id);
         const saved=(await request(admin+'honeymoon/'+added)).json();
         assert.equal(saved.publication,'draft');
         assert.equal(saved.document.faq.length,1);
         assert.equal(saved.document.includes.length,0);
         assert.equal(saved.document.name.ko,'신혼 여행');
       }
       console.info('Tier create/update/clear',category);
     }
     return;
   }
   if(scenario.startsWith('summary-')){
     const category=scenario.slice('summary-'.length);
     const {key,specialized}=await createInEditor(category);
     const tab=async()=>{
       await page.reload();
       await page.locator('.pe-nav button').first().waitFor();
       if(category!=='accommodation')await page.locator('.pe-nav button').filter({hasText:['golf','daily-tours'].includes(category)?'Thông tin chung':'Nội dung giới thiệu'}).first().click();
     };
     const field=(l:string)=>page.locator(category==='daily-tours'?'[data-field="document.summary.'+l+'"] :is(input,textarea)':category==='golf'?'label:has-text("Tóm tắt"):has-text("'+l.toUpperCase()+'") input':'[name="summary.'+l+'"]').first();
     await tab();
     for(const step of ['A','B','']){
       for(const l of ['vi','ko'])await field(l).fill(step?step+' '+category+' '+l:'');
       await page.locator('.pe-header [role=status]').filter({hasText:'Đã lưu'}).waitFor({timeout:5500});
       await tab();
       const result=(await request(admin+(specialized?category:'drafts')+'/'+key)).json();
       for(const l of ['vi','ko']){
         const expected=step?step+' '+category+' '+l:'';
         assert.equal(await field(l).inputValue(),expected);
         assert.equal((specialized?result.document.summary?.[l]:result[l==='vi'?'summaryVi':'summaryKo'])||'',expected);
       }
       console.info('CRUD',category,step||'CLEAR');
     }
     return;
   }
   if(scenario==='create'||scenario==='lodging')for(const category of scenario==='lodging'?['accommodation']:['honeymoon','golf','daily-tours','attraction-tickets','private-transport','local-guides','spa-wellness','cruises']){
     const {key,name,specialized}=await createInEditor(category);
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
       assert.equal(reload.document.days.length,4);
       await page.locator('.pe-nav button').first().click();
       await page.getByRole('button',{name:'Tóm tắt VI và KO'}).first().click();
       await page.waitForFunction(()=>document.activeElement?.getAttribute('name')?.startsWith('summary.'));
     }
     console.info('Chrome draft',category);
   }
   if(scenario==='create'||scenario==='lodging')return;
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
