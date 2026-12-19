import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import pg from 'pg';
import {migrate} from '../../src/database/migrate.ts';
import {buildApp} from '../../src/app.ts';
import {bootstrap} from '../../src/modules/admin/bootstrap.ts';
import {testConfig} from '../fixtures/setup.ts';
import {dailyFixture,dailySelection} from '../fixtures/daily-tour.ts';

test('Admin sale prices through catalog, trip verification and CRM',async()=>{
 const port=Number(process.env.COMMERCE_DISPOSABLE_PORT);
 assert.ok(Number.isInteger(port)&&port>1024);
 const config={host:'127.0.0.1',port,database:'dual_test',user:'dual_test'};
 const control=new pg.Pool(config);
 const database='commerce_'+randomBytes(8).toString('hex');
 assert.equal((await control.query("select current_user||'/'||current_database() as identity")).rows[0].identity,'dual_test/dual_test');
 await control.query('CREATE DATABASE '+database);
 const pool=new pg.Pool({...config,database});
 let browser:import('playwright').Browser|undefined;
 let app:Awaited<ReturnType<typeof buildApp>>|undefined;
 try{
  await migrate(pool);
  const origin='http://127.0.0.1:4302',email='synthetic@example.test',password=randomUUID()+'Aa1!';
  const actor=await bootstrap(pool,email,'Synthetic',password);
  const api=app=await buildApp({...testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,
    ADMIN_SECURITY_KEY:randomBytes(32).toString('hex'),CATALOG_ENABLED:'true',ADMIN_CATALOG_ENABLED:'true',OPENAPI_ENABLED:'false'}),adminLeads:{connectionString:`postgresql://dual_test@127.0.0.1:${port}/${database}`,key:randomBytes(32)}},{pool,logStream:{write(){}}});
  let cookie='',csrf='';
  async function request(url:string,payload?:object,method:'GET'|'POST'|'PATCH'=payload?'POST':'GET'){
    const res=await api.inject({url,method,payload,headers:{origin,...(cookie?{cookie}:{}),...(csrf?{'x-csrf-token':csrf}:{})}});
    assert.ok(res.statusCode<300,url+' '+res.statusCode+' '+res.body.slice(0,240));
    if(url.startsWith('/api/v1/catalog'))assert.doesNotMatch(res.body,/INTERNAL-SUPPLIER|SECRET|"(cost|profit|supplier|cost_vnd|internal)"/);
    return res;
  }
  const auth='/api/v1/admin/auth/',admin='/api/v1/admin/catalog/',pub='/api/v1/catalog/';
  const challenge=await request(auth+'csrf');
  cookie=challenge.cookies[0].name+'='+challenge.cookies[0].value;csrf=challenge.json().csrfToken;
  const login=await request(auth+'login',{email,password});
  cookie='sez_admin_local='+login.cookies.find(c=>c.name==='sez_admin_local')!.value;
  csrf=(await request(auth+'csrf')).json().csrfToken;
  const t={ko:'휴양',vi:'Kỳ nghỉ'},opt={key:'villa',label:t},image='a'.repeat(64);
  await pool.query("INSERT INTO superez_catalog.media_assets(id,mime,width,height,byte_size,filename,created_by) VALUES($1,'image/png',100,100,100,$2,$3)",[image,image+'.png',actor]);
  const day={title:t,summary:t,images:[image],activities:[{title:t,description:t,period:'arrival',images:[]}]};
  const d={destination:'phu-quoc',name:t,summary:t,subtitle:t,overview:t,highlights:[t],days:[day,day],nights:1,
    coverId:image,gallery:[{id:image,alt:t,caption:t,concept:true,credit:'Studio'}],experiences:[{title:t,description:t,image}],
    includes:[t],excludes:[t],policies:[{title:t,body:t}],faq:[{question:t,answer:t}],stays:[opt],occasions:[opt],staysDefault:'villa',occasionsDefault:'villa',
    maxLength:1000,labels:Object.fromEntries('date help stay occasion notes placeholder cta trip quote'.split(' ').map(k=>[k,t])),supplier:'SECRET',internal:'SECRET'};

  const manual={amount:500000,method:'manual',manualKrw:31000,source:'VND',version:0};
  const live={publication:'published',salesStatus:'open'};
  const hm=(await request(admin+'honeymoon',{...live,document:{...d,price:manual}})).json();
  const daily=(await request(admin+'daily-tours',{...live,document:dailyFixture()})).json();
  const golf=(await request(admin+'golf',{publication:'published',document:{name:t,summary:t,destination:'phu-quoc',overview:t,
    coverId:image,gallery:[{id:image,key:'cover'}],placements:['marketplace','destination'],
    course:{facts:{holes:18,par:72,terrain:t},location:{address:t},facilities:[],
      packages:[{title:t,key:'round',price:{amount:manual.amount},market:manual,cost:100000,supplier:'SECRET'}]}}})).json();
  async function seed(category:string,unit:string){
    const id=randomUUID(),slug='qa-'+category;
    await pool.query(`INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko,
    summary_vi,summary_ko,overview_vi,overview_ko,cover_url,cover_alt_vi,cover_alt_ko,
    price_mode,publication,verified_at,first_published_at,sales_status,price_amount,price_currency,price_unit)
    VALUES($1,$2::text,$3,'phu-quoc',$2::text,$2::text,'QA','QA','QA','QA','/assets/qa.jpg','QA','QA',
    'fixed','published',now(),now(),'inquiry',400000,'VND',$4)`,[id,category,slug,unit]);
    return {id,slug};
  }
  const tour=await seed('private-tours','person');
  await request(admin+'drafts/'+tour.id,{slug:tour.slug,destination:'phu-quoc',nameKo:'QA',nameVi:'QA',summaryKo:'QA',summaryVi:'QA',
    revision:1,pricing:{mode:'fixed',currency:'VND',fixed:500000,fixedPrices:{VND:500000,KRW:31000},tiers:[],minGuests:1,maxGuests:9}},'PATCH');
  await pool.query("insert into superez_catalog.product_placements(product_id,placement,position) values ($1,'homepage',0),($1,'marketplace',0),($1,'destination',0)",[tour.id]);
  const tickets=await seed('attraction-tickets','ticket'),cruise=await seed('cruises','person-cruise');
  for(const product of [tickets,cruise])await request(admin+'market-prices',{...manual,id:product.id,packageKey:'',cost:1});
  await request(admin+'currency',{rate:20,step:100,revision:1});
  const offers=(await request(pub+'currency')).json().prices;
  for(const placement of ['homepage','marketplace','destination']){
    const featured=(await request(pub+'products/featured?category=private-tours&placement='+placement+'&limit=4')).json();
    assert.deepEqual(featured.items.find((p:any)=>p.id===tour.id).price.marketPrices,{KRW:31000,VND:500000});
  }
  const listing=(await request(pub+'products?destination=phu-quoc')).json().items;
  assert.equal(listing.length,6);
  for(const item of listing){
    const offer=offers.find((o:any)=>o.id===item.id);
    if(offer)assert.deepEqual(item.price.marketPrices,{KRW:offer.krw,VND:offer.vnd});
  }
  const dayOfTrip=new Date(Date.now()+86400000*3).toISOString().slice(0,10);
  const ui=process.env.COMMERCE_BROWSER==='true';
  const browserPage=async()=>{
    const {chromium}=await import('playwright');
    browser=await chromium.launch({channel:'chrome'});
    const page=await browser.newPage();
    page.setDefaultTimeout(4500);
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url()),path=url.pathname;
      if(url.origin!=='https://qa.invalid')return route.abort();
      if(path.startsWith('/api/')){
        if(path.includes('/media/'))return route.fulfill({status:404});
        const result=await api.inject({url:path+url.search,method:req.method() as 'GET'|'POST'|'PATCH',
          headers:{origin,...(path.includes('/admin/')?{cookie}:{}),
            ...(req.headers()['x-csrf-token']?{'x-csrf-token':req.headers()['x-csrf-token']}:{}),
            ...(req.postData()?{'content-type':'application/json'}:{})},payload:req.postData()??undefined});
        return route.fulfill({status:result.statusCode,contentType:'application/json',body:result.body});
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
  const page=ui?await browserPage():null;
  const bundle=ui?(await (await import('esbuild')).build({
    entryPoints:[new URL('../../../web/src/features/my-trip/catalog.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')],
    bundle:true,write:false,format:'iife',globalName:'tripClient',define:{'import.meta.env':'{}'},logLevel:'silent'
  })).outputFiles[0].text:'';
  for(const entry of [tour,golf,daily,hm,tickets,cruise]){
    const path=pub+'products/'+entry.slug;
    let p=(await request(path)).json();
    assert.equal(p.id,entry.id);
    assert.equal(p.price.amount,entry===daily?1190000:500000);
    let offer=offers.find((o:any)=>o.id===entry.id);
    assert.equal(offer.krw,entry===daily?69000:31000);
    assert.equal(offer.vnd,entry===daily?1190000:500000);
    if(page){
      const section=entry===hm?'honeymoon':entry===daily?'daily-tours':entry===tour?'private-tours':'golf';
      const route=entry===cruise||entry===tickets?'prices':section+'/'+p.id;
      await page.goto('https://qa.invalid/admin/products/'+route,{waitUntil:'domcontentloaded'});
      const tab=entry===hm?'Cấu hình tư vấn':entry===daily?'Nhóm khách & giá':entry===golf?'Gói dịch vụ & Giá':entry===tour?'Quản lý giá':null;
      try{
        if(tab)await page.getByRole('button',{name:new RegExp(tab)}).first().click();
        const scope=route==='prices'?page.locator('.market-card').filter({hasText:p.categoryId}):page;
        const input=scope.locator('input[aria-label$="KRW"]').first();
        await input.waitFor({state:'attached'});
        assert.equal((await input.inputValue()).replace(/\D/g,''),entry===daily?'69000':'31000');
        await input.fill(entry===daily?'71000':'32000');
        const name=entry===tour?'Lưu thay đổi':entry===hm?'Lưu và công khai':entry===daily?'Lưu tất cả':entry===golf?'Lưu sản phẩm':'Lưu giá';
        const endpoint=entry===tour?'drafts/'+p.id:route==='prices'?'market-prices':section;
        const [saved]=await Promise.all([
          page.waitForResponse(r=>r.url().endsWith(admin+endpoint)&&r.request().method()!=='GET'),
          scope.getByRole('button',{name,exact:true}).first().click(),
        ]);
        assert.ok(saved.ok(),await saved.text());
        offer=(await request(pub+'currency')).json().prices.find((o:any)=>o.id===p.id);
        assert.equal(offer.krw,entry===daily?71000:32000);
        const before=p;
        p=(await request(path)).json();
        assert.equal(p.salesStatus,before.salesStatus);
        assert.equal(p.id,before.id);
        await page.goto('https://qa.invalid/marketplace/products/'+p.slug,{waitUntil:'domcontentloaded'});
        await page.getByText(entry===daily?/1[.]190[.]000/:/500[.]000/).first().waitFor({state:'attached'});
        const language=page.locator('[data-nav-disclosure="language"] button[aria-expanded]').first();
        await language.click();
        await page.locator('#shared-header-languages button').filter({hasText:'KRW'}).click();
        await page.getByText(entry===daily?/71,000/:/32,000/).first().waitFor({state:'attached'});
        await language.click();
        await page.locator('#shared-header-languages button[lang=ko]').click();
        await page.getByText(entry===daily?/71,000/:/32,000/).first().waitFor({state:'attached'});
        await language.click();
        await page.locator('#shared-header-languages button').filter({hasText:'VND'}).click();
        await page.getByText(entry===daily?/1[.]190[.]000/:/500[.]000/).first().waitFor({state:'attached'});
        await page.addScriptTag({content:bundle});
      }catch(error){console.log((await page.locator('body').innerText()).slice(-600));throw error}
    }
    for(const currency of ['VND','KRW']){
      let configuration:Record<string,unknown>={kind:p.categoryId},amount:number;
      if(entry===tour){
        configuration={...configuration,adults:2,childAges:[],surchargeIds:[],departureDate:dayOfTrip};
        amount=(await request(path+'/pricing/estimate?currency='+currency,{adults:2})).json().total;
      }else if(entry===daily){
        configuration={...dailySelection,serviceDate:dayOfTrip,currency};
        const result=(await request(path+'/daily-estimate',{configuration,revision:p.revision})).json();
        configuration.estimateToken=result.token;amount=result.total;
      }else if(entry===hm){
        configuration={...configuration,stayId:'villa',occasionId:'villa',adults:2,childAges:[],serviceDate:null};
        amount=p.honeymoon.marketPrices[currency];
      }else if(entry===golf){
        configuration={...configuration,serviceDate:dayOfTrip,holes:18,players:2,preferredTimeWindow:'morning',packageId:'round',addOnIds:[]};
        amount=(await request(path+'/golf-estimate?packageId=round&players=2&currency='+currency)).json().amount;
      }else{
        configuration=entry===tickets?{...configuration,serviceDate:dayOfTrip}:
          {...configuration,departureDate:dayOfTrip,cabinCount:1,occupancy:[{adults:2,childAges:[]}]};
        amount=(await request(path+'/estimate?units=2&currency='+currency)).json().amount;
      }
      const expected=entry===daily?(currency==='VND'?3580000:(page?211000:207000)):(entry===hm?1:2)*(currency==='VND'?500000:(page?32000:31000));
      assert.equal(amount,expected);
      const item={itemId:randomUUID(),productId:p.id,categoryId:p.categoryId,quantity:entry===tickets?2:1,destinationId:'phu-quoc',
        configuration,observedProductRevision:p.revision,estimate:{amount,currency,displayCurrency:currency,pricingRevision:p.revision,
          rateRevision:2,...(entry!==daily?{marketVersion:offer.version}:{})}};
      if(page){
        const verified=await page.evaluate(async({p,configuration,item,currency})=>{
          const client=(globalThis as any).tripClient;
          const value=client.createItem(p,item.destinationId,configuration);
          value.quantity=item.quantity;
          return client.refreshItem(value,undefined,currency);
        },{p,configuration,item,currency});
        assert.equal(verified.state,'VALID',JSON.stringify(verified));
        assert.equal(verified.money.amount,amount);assert.equal(verified.money.currency,currency);
      }
      const payload={schemaVersion:2,requestId:randomUUID(),destinationId:'phu-quoc',entry:{source:'my-trip',route:'/my-trip',locale:'ko'},
        myTrip:{tripId:randomUUID(),requestKind:'SERVICES',destinationIds:['phu-quoc'],items:[item]},
        traveler:{name:'Synthetic',contact:{method:'email',value:email}},privacy:{accepted:true,policyVersion:'synthetic-v1'},
        trip:{departure:{status:'undecided',date:null},duration:{status:'undecided',days:null},guests:{adults:2,children:0},
          itineraryId:null,specialRequests:null,preferences:{attractionIds:[],culinaryIds:[]}}};
      const result=await api.inject({method:'POST',url:'/api/v2/leads',headers:{'idempotency-key':randomUUID()},payload});
      assert.equal(result.statusCode,201,p.slug+' '+result.body);
      const {rows:[row]}=await pool.query("select id,preferences#>'{myTrip,items,0,priceSnapshot}' as price from superez_leads.leads order by received_at desc limit 1");
      assert.equal(row.price.amount,expected);assert.equal(row.price.currency,currency);
      const lead=(await request('/api/v1/admin/leads/'+row.id)).json();
      assert.equal(lead.myTrip.items[0].estimate.amount,expected);
      assert.equal(lead.myTrip.items[0].estimate.currency,currency);
      console.log(p.categoryId,p.slug.split('-')[0],currency,expected);
    }
  }
  for(const [category,unit] of [['accommodation','room-night'],['private-transport','vehicle-trip'],['spa-wellness','session'],['local-guides','guide-day']]){
    const consultation=await seed(category,unit);
    const card=(await request(pub+'products/'+consultation.slug)).json();
    assert.equal(card.price.amount,null);assert.equal(card.price.mode,'quote-only');
    assert.equal(card.salesStatus,'inquiry');
    assert.ok(!(await request(pub+'currency')).json().prices.some((r:any)=>r.id===card.id));
  }
  const ticketPrice=(await request(pub+'currency')).json().prices.find((o:any)=>o.id===tickets.id);
  await request(admin+'market-prices',{id:tickets.id,packageKey:'',cost:null,version:ticketPrice.version,
    method:'automatic',source:'KRW',manualKrw:25000,amount:1});
  await request(admin+'currency',{rate:19,step:100,revision:2});
  const updated=(await request(pub+'currency')).json().prices;
  assert.equal(updated.find((o:any)=>o.id===tickets.id).vnd,475000);
  assert.equal(updated.find((o:any)=>o.id===cruise.id).vnd,500000);
  assert.equal(updated.find((o:any)=>o.id===cruise.id).krw,page?32000:31000);
  assert.ok((await pool.query('select 1 from superez_catalog.sale_price_history')).rowCount!>=6);
 }finally{
  await browser?.close();await app?.close();if(!pool.ended)await pool.end();
  await control.query('DROP DATABASE '+database);
  await control.end();
 }
});
