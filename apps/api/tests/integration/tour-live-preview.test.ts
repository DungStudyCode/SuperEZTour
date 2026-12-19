import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import pg from 'pg';
import {migrate} from '../../src/database/migrate.ts';
import {buildApp} from '../../src/app.ts';
import {bootstrap} from '../../src/modules/admin/bootstrap.ts';
import {testConfig} from '../fixtures/setup.ts';
test('Unsaved tier prices in both markets through Chrome and Pricing Engine',async()=>{
 const port=Number(process.env.PREVIEW_DISPOSABLE_PORT);
 assert.ok(Number.isInteger(port)&&port>1024);
 const config={host:'127.0.0.1',port,database:'dual_test',user:'dual_test'};
 const control=new pg.Pool(config);
 const database='preview_'+randomBytes(8).toString('hex');
 assert.equal((await control.query("select current_user||'/'||current_database() as identity")).rows[0].identity,'dual_test/dual_test');
 await control.query('CREATE DATABASE '+database);
 const pool=new pg.Pool({...config,database});
 let browser:import('playwright').Browser|undefined;
 let app:Awaited<ReturnType<typeof buildApp>>|undefined;
 try{
  await migrate(pool);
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
  const browserPage=async()=>{
    const {chromium}=await import('playwright');
    browser=await chromium.launch({channel:'chrome'});
    const page=await browser.newPage();
    page.setDefaultTimeout(4500);
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url()),path=url.pathname;
      if(url.origin!=='https://qa.invalid')return route.abort();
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
  }catch(error){console.log((await page.locator('body').innerText()).slice(-480));throw error}
 }finally{
  await browser?.close();await app?.close();if(!pool.ended)await pool.end();
  await control.query('DROP DATABASE '+database);
  await control.end();
 }
});
