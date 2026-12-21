import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import pg from 'pg';
import {marketCategories} from '@superez/contracts/marketplace';
import {normalizeConfiguration} from '@superez/contracts/my-trip';
import {migrate} from '../../src/database/migrate.ts';
import {buildApp} from '../../src/app.ts';
import {bootstrap} from '../../src/modules/admin/bootstrap.ts';
import {testConfig} from '../fixtures/setup.ts';
import {dailyFixture,dailySelection} from '../fixtures/daily-tour.ts';

const browserMode=process.env.COMMERCE_BROWSER||'off';
const scenarios=['off','true','specialty','consultation','illustrative','da-nang','gallery','validation','stay-upgrade','unsaved'];
const publicQuotes=process.env.COMMERCE_PUBLIC_QUOTES==='true';
const packageHistory=process.env.COMMERCE_PACKAGE_HISTORY==='true';
const scenario=publicQuotes?'public-quotes':packageHistory?'package-history':browserMode;
test('Catalog, trip and CRM · '+scenario+' · '+(process.env.COMMERCE_LOCALE||'vi'),async()=>{
 assert.ok(scenarios.includes(browserMode),'Unknown COMMERCE_BROWSER');
 assert.ok([publicQuotes,packageHistory,browserMode!=='off'].filter(Boolean).length<=1,'Conflicting commerce scenarios');
 if(browserMode==='gallery')assert.ok(['vi','ko'].includes(process.env.COMMERCE_LOCALE||'vi'));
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
 const {mkdtemp,rm}=await import('node:fs/promises');
 const prior=process.env.SUPEREZ_MEDIA_DIRECTORY;
 const media=await mkdtemp((await import('node:path')).join((await import('node:os')).tmpdir(),'commerce-test-'));
 process.env.SUPEREZ_MEDIA_DIRECTORY=media;
 try{
  await migrate(pool);
  const probe=(await import('node:net')).createServer();
  await new Promise<void>((resolve,reject)=>probe.once('error',reject).listen(0,'127.0.0.1',resolve));
  const address=probe.address();
  assert.ok(address&&typeof address!=='string');
  await new Promise<void>(resolve=>probe.close(()=>resolve()));
  const origin='http://127.0.0.1:'+address.port,email='synthetic@example.test',password=randomUUID()+'Aa1!';
  await bootstrap(pool,email,'Synthetic',password);
  const api=app=await buildApp({...testConfig(undefined,{ADMIN_ENABLED:'true',ADMIN_ORIGIN:origin,
    ADMIN_SECURITY_KEY:randomBytes(32).toString('hex'),CATALOG_ENABLED:'true',ADMIN_CATALOG_ENABLED:'true',OPENAPI_ENABLED:'false'}),adminLeads:{connectionString:`postgresql://dual_test@127.0.0.1:${port}/${database}`,key:randomBytes(32)}},{pool,customer:{origin,pool},logStream:{write(){}}});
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
  const ui=browserMode!=='off';
  if(!ui&&process.env.COMMERCE_PUBLIC_QUOTES!=='true')for(const category of ['attraction-tickets','cruises','private-transport','local-guides','spa-wellness','dining','experiences']){
    const fields={destination:'phu-quoc',nameKo:'테스트',nameVi:'Kiểm tra',summaryKo:null,summaryVi:null};
    const created=(await request(admin+'drafts',{category,...fields,productTier:'PREMIUM'})).json();
    assert.equal(created.productTier,'PREMIUM');
    assert.equal(created.salesStatus,'closed');
    assert.equal(created.publication,'draft');
    const legacy=await api.inject({url:admin+'drafts/'+created.id,headers:{cookie,origin,accept:'application/json','sec-fetch-site':'same-origin'}});
    assert.equal(legacy.statusCode,200);
    assert.equal(legacy.json().productTier,undefined);
    assert.equal(legacy.json().marketSale,undefined);
    assert.ok(created.productCode);
    const path=admin+'drafts/'+created.id;
    for(const productTier of [undefined,null,'COMFORT']){
      const before=(await request(path)).json();
      const marketSale=before.marketSale?{version:before.marketSale.version,method:'manual',source:'VND',manualKrw:32000,amount:500000}:undefined;
      await request(path,{...fields,slug:created.slug,revision:before.revision,productTier,marketSale},'PATCH');
      const after=(await request(path)).json();
      assert.equal(after.productTier,productTier===undefined?'PREMIUM':productTier);
      if(['attraction-tickets','cruises'].includes(category)){
        assert.equal(after.marketSale.manualKrw,32000);
        assert.equal(after.marketSale.amount,500000);
      }
      assert.equal(after.productCode,created.productCode);
      assert.equal(after.publication,'draft');
    }
  }
  const t={ko:'휴양',vi:'Kỳ nghỉ'},opt={key:'villa',label:t};
  const sharp=(await import('sharp')).default;
  const png=await sharp({create:{width:1200,height:800,channels:3,background:'#087f81'}}).png().toBuffer();
  const image=(await request(admin+'media',{filename:'cover.png',data:png.toString('base64')})).json().id;
  const day={title:t,summary:t,images:[image],activities:[{title:t,description:t,period:'arrival',images:[]}]};
  const d={destination:'phu-quoc',name:t,summary:t,subtitle:t,overview:t,highlights:[t],days:[day,day],nights:1,
    coverId:image,gallery:[{id:image,alt:t,caption:t,concept:true,credit:'Studio'}],experiences:[{title:t,description:t,image}],
    includes:[t],excludes:[t],policies:[{title:t,body:t}],faq:[{question:t,answer:t}],stays:[opt],occasions:[opt],staysDefault:'villa',occasionsDefault:'villa',
    maxLength:1000,labels:Object.fromEntries('date help stay occasion notes placeholder cta trip quote'.split(' ').map(k=>[k,t])),supplier:'SECRET',internal:'SECRET'};

  const manual={amount:500000,method:'manual',manualKrw:31000,source:'VND',version:0};
  const live={publication:'published',salesStatus:'open'};
  const hm=(await request(admin+'honeymoon',{...live,document:{...d,price:manual}})).json();
  const daily=(await request(admin+'daily-tours',{...live,document:JSON.parse(JSON.stringify(dailyFixture()).replaceAll('a'.repeat(64),image))})).json();
  const golf=(await request(admin+'golf',{publication:'published',document:{name:t,summary:t,destination:'phu-quoc',overview:t,
    coverId:image,gallery:[{id:image,key:'cover'}],placements:['marketplace','destination'],
    course:{facts:{holes:18,par:72,terrain:t},location:{address:t},facilities:[],
      packages:[{title:t,key:'round',price:{amount:manual.amount},market:manual,cost:100000,supplier:'SECRET'}]}}})).json();
  async function seed(category:string,unit:string,destination='phu-quoc',illustrative=false){
    const id=randomUUID(),slug='qa-'+category;
    await pool.query(`INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko,
    summary_vi,summary_ko,overview_vi,overview_ko,cover_url,cover_alt_vi,cover_alt_ko,
    illustrative,price_mode,publication,verified_at,first_published_at,sales_status,price_amount,price_currency,price_unit)
    VALUES($1,$2::text,$3,$5,$2::text,$2::text,'QA','QA','QA','QA','/assets/qa.jpg','QA','QA',
    $6,'fixed','published',now(),now(),case when $6 then 'closed' else 'inquiry' end,400000,'VND',$4)`,[id,category,slug,unit,destination,illustrative]);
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
  const publicFields=/(?:^|_)(?:cost|margin|profit|supplier|purchasePrice|wholesale|internalNotes?)(?:_|$)|^(?:cost|margin|profit|supplier)(?:Amount|Price|Name|Id|Vnd|Krw)$/i;
  function checkPublic(value:unknown,path:string) {
    if(!value||typeof value!=='object')return;
    for(const [key,child] of Object.entries(value)){
      assert.doesNotMatch(key,publicFields,path+'.'+key);
      checkPublic(child,path+'.'+key);
    }
  }
  if(process.env.COMMERCE_PUBLIC_QUOTES==='true'){
    const anonymous=async(url:string,payload?:object)=>{
      const res=await api.inject({url:pub+url,method:payload?'POST':'GET',payload,headers:{origin}});
      assert.equal(res.statusCode,200,url);
      assert.doesNotMatch(res.body,/INTERNAL-SUPPLIER|SECRET/i,url);
      const value=res.json();
      checkPublic(value,url);
      return value;
    };
    await anonymous('currency');
    for(const endpoint of ['auth/me','catalog/drafts/'+tour.id,'catalog/media','leads','notifications/stream']){
      const response=await api.inject({url:'/api/v1/admin/'+endpoint,headers:{origin}});
      assert.equal(response.statusCode,401,endpoint);
      assert.doesNotMatch(response.body,/SECRET|INTERNAL-SUPPLIER/);
    }
    for(const entry of [tour,golf,hm,daily,tickets,cruise]){
      const path='products/'+entry.slug;
      const {revision}=await anonymous(path);
      await anonymous(path+'/related');
      for(const currency of ['KRW','VND']){
        const unit=currency==='KRW'?31000:500000;
        if(entry===daily){
          for(const [pickupZoneId,fee] of [['central',0],['north',currency==='KRW'?20000:350000],['unknown',null]] as const){
            const configuration={...dailySelection,currency,serviceDate:dayOfTrip,pickupZoneId};
            const result=await anonymous(path+'/daily-estimate',{revision,configuration});
            assert.equal(result.total,fee===null?null:(currency==='KRW'?187000:3230000)+fee);
            assert.equal(result.lines.length,fee?3:2);
            if(fee)assert.equal(result.lines[2].quantity,1);
          }
        }else if(entry===hm){
          const configuration={currency,stayId:'villa',adults:2,upgradeIds:[]};
          assert.equal((await anonymous(path+'/honeymoon-estimate',{revision,configuration})).total,unit);
        }else if(entry===tour){
          assert.equal((await anonymous(path+'/pricing/estimate?currency='+currency,{adults:2})).total,unit*2);
        }else if(entry===golf){
          assert.equal((await anonymous(path+'/golf-estimate?packageId=round&players=2&currency='+currency)).amount,unit*2);
        }else{
          const quote=await anonymous(path+'/estimate?units=2&currency='+currency);
          assert.equal(quote.total??quote.amount,unit*2);
        }
      }
    }
    return;
  }
  const runtimeChecks:[string,number][]=[];
  const browserPage=async()=>{
    const {chromium}=await import('playwright');
    browser=await chromium.launch({channel:'chrome'});
    await api.listen({host:'127.0.0.1',port:Number(new URL(origin).port)});
    const page=await browser.newPage();
    await page.context().addCookies([{name:'sez_admin_local',value:cookie.slice(cookie.indexOf('=')+1),url:origin,httpOnly:true}]);
    page.on('response',r=>{
      const path=new URL(r.url()).pathname;
      if(path.startsWith('/api/')&&r.status()>=400&&path!=='/api/v1/customer/session')console.log('QA response',path,r.status());
      if(path.endsWith('/notifications/stream')||path.endsWith('/customer/config'))runtimeChecks.push([path,r.status()]);
    });
    page.setDefaultTimeout(9500);
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url()),path=url.pathname;
      if(url.origin!==origin)return route.abort();
      if(path.startsWith('/api/'))return route.continue();
      const isAdmin=path.startsWith('/admin/');
      const file=isAdmin?path.slice(6):path;
      const override=process.env[isAdmin?'COMMERCE_ADMIN_DIST':'COMMERCE_WEB_DIST'];
      const root=override?(await import('node:url')).pathToFileURL(override+'/'):new URL(isAdmin?'../../../admin/dist/':'../../../web/dist/',import.meta.url);
      if(req.isNavigationRequest()||/^\/assets\/[a-zA-Z0-9_.-]+\.(css|js)$/.test(file)){
        const {fileURLToPath}=await import('node:url');
        return route.fulfill({path:fileURLToPath(new URL(req.isNavigationRequest()?'index.html':file.slice(1),root))});
      }
      return route.abort();
    });
    await page.addInitScript(({keep,lang})=>{if(location.protocol==='http:'&&(!keep||!localStorage.getItem('superez_language')))localStorage.setItem('superez_language',lang)},{keep:process.env.COMMERCE_BROWSER==='da-nang',lang:process.env.COMMERCE_BROWSER==='gallery'&&process.env.COMMERCE_LOCALE==='ko'?'ko':'vi'});
    page.on('pageerror',error=>console.log('UI error',error.message.slice(0,120)));
    return page;
  };
  const page=ui?await browserPage():null;
  if(process.env.COMMERCE_BROWSER==='stay-upgrade'){
    const {readFile}=await import('node:fs/promises');
    const sql=(file:string)=>readFile(new URL('../../migrations/'+file,import.meta.url),'utf8');
    const old=(await sql('037_accommodation_inquiry.sql')).match(/CREATE OR REPLACE FUNCTION superez_catalog\.request_stay_quote[\s\S]*?END \$\$;/);
    assert.ok(old);
    await pool.query(old[0]);
    const {id,slug}=await seed('accommodation','room-night');
    await pool.query("insert into superez_catalog.accommodation_profiles values($1,'{}')",[id]);
    await pool.query("update superez_catalog.products set name_ko='숙소',name_vi='Khách sạn',product_tier='PREMIUM' where id=$1",[id]);
    const send=async(locale:string,attempt:string,roomId:string|null=null)=>{
      const payload={locale,attempt,roomId,name:'Synthetic',email,adults:2,children:0,notes:'QA',consent:true,version:'stay-quote-v1'};
      const {reference}=(await request(pub+'products/'+slug+'/stay-quote',payload)).json();
      return (await pool.query('select id,preferences from superez_leads.leads where public_reference=$1',[reference])).rows[0];
    };
    const read=async(key:string)=>(await request('/api/v1/admin/leads/'+key)).json().accommodation;
    const attempt=randomUUID();
    const legacy=await send('ko',attempt);
    const before=await read(legacy.id);
    assert.equal(before.name,'숙소');
    assert.ok(before.productCode);
    await pool.query(await sql('049_stay_inquiry_snapshot.sql'));
    assert.deepEqual(await send('ko',attempt),legacy);
    assert.deepEqual(await read(legacy.id),before);
    const roomId=randomUUID();
    await pool.query('insert into superez_catalog.accommodation_rooms(product_id,id,position,details) values($1,$2,0,$3)',[id,roomId,{status:'visible',nameVi:'Phòng biển',supplier:'SECRET'}]);
    const current=await send('vi',randomUUID(),roomId);
    const noRoom=await send('ko',randomUUID());
    const general=await read(noRoom.id);
    assert.equal(general.roomId,null);
    assert.equal(general.nameKo,'숙소');
    const snapshot=await read(current.id);
    assert.equal(snapshot.roomId,roomId);
    assert.equal(snapshot.roomNameVi,'Phòng biển');
    assert.equal(snapshot.estimateState,'QUOTE_REQUIRED');
    assert.ok(!JSON.stringify(current.preferences).includes('SECRET'));
    await pool.query("update superez_catalog.accommodation_rooms set details=details||$2::jsonb where id=$1",[roomId,{nameVi:'Changed',status:'hidden'}]);
    assert.equal(snapshot.nameVi,'Khách sạn');
    assert.equal(snapshot.nameKo,'숙소');
    assert.equal(snapshot.productTier,'PREMIUM');
    assert.equal(snapshot.productCode,before.productCode);
    await pool.query("update superez_catalog.products set revision=revision+1,name_vi='Changed',name_ko='Changed',product_tier='SIGNATURE' where id=$1",[id]);
    const stale=await read(legacy.id);
    assert.equal(stale.productCode,before.productCode);
    assert.equal(stale.name,undefined);
    assert.equal(stale.productTier,undefined);
    assert.deepEqual(await read(current.id),snapshot);
    assert.deepEqual(await read(noRoom.id),general);
    if(page){
      for(const key of [legacy.id,current.id,noRoom.id]){
        await page.goto(origin+'/admin/leads/'+key,{waitUntil:'domcontentloaded'});
        const section=page.locator('section').filter({has:page.locator('strong').filter({hasText:before.productCode})}).last();
        await section.waitFor({timeout:6000});
        const text=await section.innerText();
        assert.ok(!text.includes('Changed'));
        assert.equal(text.includes('Phòng biển'),key===current.id);
        for(const label of ['숙소','Khách sạn'])assert.equal(text.includes(label),key!==legacy.id);
      }
    }
    return;
  }
  if(page){
    if(browserMode==='illustrative'){
      const {slug}=await seed('dining','person','phu-quoc',true);
      const path='/marketplace/products/'+slug;
      const response=page.waitForResponse(r=>r.url()===origin+pub+'products/'+slug);
      await page.goto(origin+path,{waitUntil:'domcontentloaded'});
      assert.equal((await response).status(),404);
      await page.locator('.header-primary-cta').click();
      await page.locator('#hqc-destination-picker').selectOption('phu-quoc');
      await page.locator('#hqc-name').fill('Synthetic');
      assert.equal(await page.locator('.hqc-consent input').count(),0);
      assert.ok(await page.locator('.hqc-submit').isDisabled());
      assert.equal((await pool.query('select count(*) from superez_leads.leads')).rows[0].count,'0');
      return;
    }
    if(process.env.COMMERCE_BROWSER==='validation'){
      const failed:string[]=[];
      page.on('response',r=>{if(r.status()>=400&&r.url().startsWith(origin+admin))failed.push(new URL(r.url()).pathname)});
      const targets:Record<string,string>={
        golf:'Thông tin chung','daily-tours':'Nhóm khách & giá',honeymoon:'Hình ảnh & Video',
        accommodation:'Thông tin & phân loại',
      };
      for(const {id:category} of marketCategories){
        const fields={category,destination:'phu-quoc',nameKo:'테스트',nameVi:'Kiểm tra',summaryKo:null,summaryVi:null,productTier:'PREMIUM'};
        const id=['golf','daily-tours','honeymoon'].includes(category)?'new':(await request(admin+'drafts',fields)).json().id;
        await page.goto(origin+'/admin/products/'+category+'/'+id,{waitUntil:'domcontentloaded'});
        await page.locator('.pe-nav button').last().click();
        await page.locator('.sez-checks button').first().click();
        assert.ok((await page.locator('.pe-nav button[aria-pressed=true]').innerText()).includes(targets[category]??'Nội dung giới thiệu'),category);
        if(category==='daily-tours')await page.waitForTimeout(600);
      }
      assert.deepEqual(failed,[]);
      return;
    }
    if(process.env.COMMERCE_BROWSER==='gallery'){
      const entries=[tour,golf,daily,hm,tickets,cruise];
      for(const [category,unit] of [['accommodation','room-night'],['private-transport','vehicle-trip'],['spa-wellness','session'],['local-guides','guide-day'],['dining','person'],['experiences','person']]){
        entries.push(await seed(category,unit));
      }
      const mediaPath=pub+'media/'+image;
      await pool.query("update superez_catalog.products set cover_url=$1,product_tier='PREMIUM' where id=any($2::uuid[])",[mediaPath,entries.map(x=>x.id)]);
      const failures:string[]=[];
      page.on('response',r=>{if(r.url().startsWith(origin+pub)&&r.status()>=400)failures.push(new URL(r.url()).pathname+' '+r.status())});
      for(const [i,entry] of entries.entries()){
        const product=(await request(pub+'products/'+entry.slug)).json();
        assert.ok(!JSON.stringify(product).includes('SECRET'));
        const code=product.productCode;
        await page.setViewportSize({width:[1366,768,390][i%3],height:880});
        await page.goto(origin+'/marketplace?q='+code,{waitUntil:'domcontentloaded'});
        const card=page.locator('article').filter({has:page.locator('.ppc-code').filter({hasText:code})}).first();
        await card.getByText('EZ PREMIUM',{exact:true}).first().waitFor();
        const photo='img[src="'+mediaPath+'"]';
        await card.locator(photo).first().evaluate((el:HTMLImageElement)=>el.decode());
        await card.locator('.ppc-detail-link').first().click();
        await page.waitForURL('**/marketplace/products/'+entry.slug);
        await page.getByText(code,{exact:false}).first().waitFor({state:'attached'});
        await page.getByText('EZ PREMIUM',{exact:true}).first().waitFor({state:'attached'});
        const opener=entry===golf?'.gf-hero button':entry===hm?'.hm-photo':entry===daily?'button.photo':'.pd-mosaic-tile,.pd-carousel-slide';
        await page.locator(opener.split(',').map(s=>s+':visible').join(',')).first().click();
        const dialog=page.locator('dialog[open]').first();
        await dialog.waitFor();
        const full=dialog.locator(photo).first();
        await full.evaluate((el:HTMLImageElement)=>el.decode());
        assert.ok(await full.evaluate((el:HTMLImageElement)=>el.naturalWidth>0));
        await page.keyboard.press('Escape');
        await dialog.waitFor({state:'hidden'});
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),code);
        console.log('Gallery',code);
      }
      assert.deepEqual(failures,[]);
      return;
    }
    if(process.env.COMMERCE_BROWSER==='da-nang'){
      for(const [cat,slug,closedId] of [
        ['private-tours','tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d',tour.id],
        ['golf','ba-na-hills-golf-club',golf.id]
      ]){
        await pool.query(`update superez_catalog.products set slug=$2,primary_destination_id='da-nang',
          sales_status='closed',name_vi='CLOSED',name_ko='CLOSED' where id=$1`,[closedId,slug]);
        const alt=await seed(cat,'person','da-nang');
        await pool.query('update superez_catalog.products set name_vi=$2,name_ko=$3 where id=$1',[alt.id,'ACTIVE '+cat,'활성 '+cat]);
      }
      await pool.query(`insert into superez_catalog.product_placements(product_id,placement,position)
        select id,'destination',0 from superez_catalog.products where primary_destination_id='da-nang' on conflict do nothing`);
      const queries:URL[]=[];
      page.on('request',r=>{
        const url=new URL(r.url());
        if(url.pathname===pub+'products'&&url.searchParams.get('destination')==='da-nang')queries.push(url);
      });
      await page.goto(origin+'/destinations/da-nang/itinerary',{waitUntil:'domcontentloaded'});
      for(const [lang,width] of [['vi',1366],['ko',390]] as const){
        await page.setViewportSize({width,height:850});
        if(lang==='ko'){
          await page.evaluate(()=>localStorage.setItem('superez_language','ko'));
          await page.reload({waitUntil:'domcontentloaded'});
        }
        for(const [selector,cat] of [['#private-packages','private-tours'],['#itinerary','golf']]){
          const section=page.locator(selector).first();
          await section.getByText((lang==='ko'?'활성 ':'ACTIVE ')+cat,{exact:true}).first().waitFor({timeout:8000});
          assert.ok(!(await section.textContent())?.includes('CLOSED'));
        }
      }
      assert.ok(queries.length>0&&queries.every(u=>u.searchParams.get('privateTourPlacement')==='destination'));
      return;
    }
    if(process.env.COMMERCE_BROWSER==='unsaved'){
      let index=0;
      for(const {id:category} of marketCategories){
        await page.setViewportSize({width:[390,768,1366,1920][index++%4],height:860});
        await page.goto(origin+'/admin/products/'+category+'/new',{waitUntil:'domcontentloaded'});
        if(category==='honeymoon')await page.getByText('Thông tin & phân loại',{exact:true}).first().click();
        const picker=page.locator('.ez-tier-picker button').nth(1);
        await picker.waitFor();
        assert.equal(await page.evaluate(()=>window.dispatchEvent(new Event('beforeunload',{cancelable:true}))),true,category);
        const required=page.locator('#private-start input[name=name]');
        if(await required.count()){
          await page.getByRole('button',{name:'Lưu nháp'}).first().click();
          assert.ok(await required.evaluate((el:HTMLInputElement)=>el.validity.valueMissing&&document.activeElement===el),category);
        }
        await picker.click();
        const name=page.locator('input:visible:not([type=checkbox]):not([type=radio]):not([type=number]):not([type=file]):not([disabled]):not([readonly])').first();
        const value='QA '+category;
        await name.fill(value);
        const warning:Promise<import('playwright').Dialog>=page.waitForEvent('dialog',{timeout:5000});
        const reload:Promise<unknown>=page.reload({waitUntil:'domcontentloaded',timeout:5000}).catch(()=>null);
        const dialog:import('playwright').Dialog=await warning;
        assert.equal(dialog.type(),'beforeunload',category);
        await dialog.dismiss();
        await reload;
        assert.equal(await name.inputValue(),value,category);
        console.log('Cancel reload preserved input',category);
      }
      return;
    }
    // Only the loopback test build with synthetic intake enabled can submit this form.
    if(process.env.COMMERCE_BROWSER==='consultation'){
      for(const [category,unit] of [['dining','person'],['experiences','person'],['private-transport','vehicle-trip'],['local-guides','guide-day'],['spa-wellness','session']]){
        const target=await seed(category,unit,'ha-noi');
        const card=(await request(pub+'products/'+target.slug)).json();
        await page.goto(origin+'/marketplace/products/'+card.slug,{waitUntil:'domcontentloaded'});
        await page.locator('.pa3-cta-primary').click();
        await page.getByRole('dialog').getByText(card.productCode,{exact:false}).first().waitFor();
        await page.locator('#hqc-name').fill('Synthetic');
        await page.locator('input[name=hqc-method][value=email]').check({force:true});
        await page.locator('#hqc-contact').fill('qa@example.test');
        await page.locator('.hqc-consent input').check();
        const [response]:[import('playwright').Response,void]=await Promise.all([
          page.waitForResponse(r=>r.url().endsWith('/api/v2/leads')),page.locator('.hqc-submit').click()
        ]);
        assert.equal(response.status(),201);
        const receipt=await response.json();
        const {rows:[row]}=await pool.query('SELECT id FROM superez_leads.leads ORDER BY received_at DESC LIMIT 1');
        const lead=(await request('/api/v1/admin/leads/'+row.id)).json();
        assert.equal(lead.myTrip.items[0].productId,card.id);
        assert.equal(lead.myTrip.items[0].productCode,card.productCode);
        await page.goto(origin+'/admin/leads/'+row.id,{waitUntil:'domcontentloaded'});
        await page.getByText(receipt.reference,{exact:false}).first().waitFor();
        await page.locator('li strong').filter({hasText:card.productCode}).first().waitFor();
        if(process.env.COMMERCE_EVIDENCE&&category==='dining')await page.screenshot({path:process.env.COMMERCE_EVIDENCE+'/crm-form.png'});
        console.log('Consultation through Lead Detail',card.productCode);
      }
      return;
    }
    async function tierCycle(page:import('playwright').Page,category:string,created:{id:string;productCode:string;slug:string}){
     const editor=origin+'/admin/products/'+category+'/'+created.id;
     const picker=page.locator('.ez-tier-picker:visible').first();
     async function openTier(){
       await page.getByText(created.productCode,{exact:false}).first().waitFor({state:'attached'});
       if(!await picker.count())await page.getByRole('button',{name:/phân loại|Thông tin cơ bản/}).first().click();
       await picker.waitFor();
     }
     await page.goto(editor,{waitUntil:'domcontentloaded'});
     await openTier();
     const tiers=['COMFORT','PREMIUM','SIGNATURE',null];
     for(const idx of [3,0,1,2,3,1]){
      // Repeated full page loads also exercise authentication and media rate limits.
      if(idx===2){
        await page.goto('about:blank');
        await new Promise(resolve=>setTimeout(resolve,61000));
        await page.goto(editor,{waitUntil:'domcontentloaded'});
        await openTier();
      }
      const expected=tiers[idx];
      const rev=async()=> (await pool.query('select revision,product_tier from superez_catalog.products where id=$1',[created.id])).rows[0];
      const before=await rev();
      if(before.product_tier!==expected){
       await picker.locator('button').nth(idx).click();
       const [response]=await Promise.all([page.waitForResponse(r=>r.url().includes('/catalog/')&&!/check|readiness|validate/.test(r.url())&&['PATCH','POST','PUT'].includes(r.request().method())&&Object.hasOwn(r.request().postDataJSON()??{},'productTier')),page.getByRole('button',{name:/^Lưu thay đổi/}).first().click()]);
       assert.equal(response.request().postDataJSON().productTier,expected);
       assert.ok(response.ok(),String(response.status()));
      }
      const db=await rev();
      assert.equal(db.product_tier,expected);
      if(before.product_tier!==expected)assert.ok(Number(db.revision)>Number(before.revision));
      await page.reload({waitUntil:'domcontentloaded'});await openTier();
      assert.equal(await picker.locator('[aria-pressed=true]').count(),expected?1:0);
      if(expected)assert.ok((await picker.locator('[aria-pressed=true]').innerText()).includes(expected));
      const dto=(await request(pub+'products/'+created.slug)).json();
      assert.equal(dto.productTier,expected);
      assert.deepEqual(dto.tiers,expected?[expected]:[]);
      for(const key of tiers.slice(0,3)){
       const result=(await request(pub+'products?q='+created.productCode+'&tiers='+key)).json();
       assert.equal(result.items.some((x:{id:string})=>x.id===created.id),dto.tiers.includes(key));
      }
      await page.goto(origin+'/marketplace?q='+created.productCode,{waitUntil:'domcontentloaded'});
      const card=page.locator('.ppc-card').filter({hasText:created.productCode}).first();
      await card.waitFor();assert.deepEqual((await card.innerText()).match(/EZ (COMFORT|PREMIUM|SIGNATURE)/g)??[],expected?['EZ '+expected]:[]);
      await card.locator('.ppc-detail-link').first().focus();await page.keyboard.press('Enter');
      await page.waitForURL('**/marketplace/products/**');
      await page.getByText(created.productCode,{exact:false}).first().waitFor({state:'attached'});
      await page.reload({waitUntil:'domcontentloaded'});await page.getByText(created.productCode,{exact:false}).first().waitFor({state:'visible'});
      const badges:string[]=(await page.getByText(created.productCode,{exact:false}).first().innerText()).match(/EZ (COMFORT|PREMIUM|SIGNATURE)/g)??[];
      if(expected)assert.ok(badges.includes('EZ '+expected),category+JSON.stringify(badges));else assert.equal(badges.length,0);
      console.log('tier',category,expected,db.revision);
      await page.goto(editor,{waitUntil:'domcontentloaded'});await openTier();
     }
     await picker.locator('button').nth(0).click();
     await page.reload({waitUntil:'domcontentloaded'});await openTier();
     assert.equal(await picker.locator('button').nth(1).getAttribute('aria-pressed'),'true');
     console.log('unsaved',category);
    }
    const uploadCover=async()=>{
      const [uploaded]:[import('playwright').Response,void]=await Promise.all([
        page.waitForResponse(r=>r.url().endsWith(admin+'media')&&r.request().method()==='POST'),
        page.locator('[role=dialog] input[type=file]').first().setInputFiles({name:'again.png',mimeType:'image/png',buffer:png})
      ]);
      assert.equal((await uploaded.json()).id,image);
      await page.locator('footer .ml-primary').click();
    };
    const trashAndRestore=async(created:{id:string;productCode:string})=>{
      await page.locator('summary[aria-label="Thao tác sản phẩm"]').click();
      for(const [action,label] of [['delete','Chuyển vào thùng rác'],['restore','Khôi phục']]){
        if(action==='restore')await page.goto(origin+'/admin/products/trash',{waitUntil:'domcontentloaded'});
        await page.getByRole('button',{name:label,exact:true}).first().click();
        const dialog=page.getByRole('dialog');
        await dialog.getByText(created.productCode,{exact:false}).first().waitFor();
        const [result]:[import('playwright').Response,void]=await Promise.all([
          page.waitForResponse(r=>r.url().endsWith('/products/'+created.id+'/'+action)),
          dialog.getByRole('button',{name:label,exact:true}).click()
        ]);
        assert.ok(result.ok(),action+' '+result.status());
        await dialog.waitFor({state:'hidden'});
      }
    };
    if(process.env.COMMERCE_BROWSER==='specialty'){
      for(const category of ['private-tours','accommodation','golf','daily-tours','honeymoon']){
        if(category==='daily-tours'){
          await page.goto('about:blank');
          await new Promise(resolve=>setTimeout(resolve,61000));
        }
        await page.goto(origin+'/admin/products/'+category+'/new',{waitUntil:'domcontentloaded'});
        if(category==='honeymoon')await page.getByText('Thông tin & phân loại',{exact:true}).first().click();
        await page.locator('.ez-tier-picker button').nth(1).click();
        const tour=category==='private-tours';
        if(tour){
          await page.locator('input[name=name]').fill('QA '+category);
          await page.locator('select').filter({has:page.locator('option[value=multi-day]')}).selectOption('multi-day');
          await page.locator('input[name=days]').fill('4');
        }else{
          const inputs=page.locator('input:visible:not([type=checkbox]):not([type=radio]):not([type=number]),textarea:visible');
          for(const index of [0,1]){
            const field=inputs.nth(index);
            const label=await field.evaluate(e=>e.closest('label')?.innerText);
            await field.fill(/KO|한국어/.test(label||'')?'테스트 '+category:'QA '+category);
          }
        }
        await page.locator('select:visible').filter({has:page.locator('option[value="phu-quoc"]')}).first().selectOption('phu-quoc');
        async function saveDraft(name:RegExp){
          const [response]=await Promise.all([
            page!.waitForResponse(r=>['POST','PATCH','PUT'].includes(r.request().method())&&r.url().includes('/catalog/')&&!/estimate|preview|profit/.test(r.url())),
            page!.getByRole('button',{name}).first().click()
          ]);
          assert.ok(response.ok(),category+' '+response.status());
          return response.json();
        }
        const created=await saveDraft(tour?/Tạo tour và tiếp tục/:/Lưu nháp/);
        assert.equal(created.productTier,'PREMIUM');
        await page.waitForURL('**/'+created.id);
        await page.reload({waitUntil:'domcontentloaded'});
        await page.getByText(created.productCode,{exact:false}).first().waitFor();
        await page.getByRole('button',{name:/Hình ảnh|Album|Media/i}).first().click();
        const choose=tour?'Thay đổi ảnh':category==='accommodation'?'Chọn ảnh đại diện':'Chọn từ Thư viện Media';
        await page.getByRole('button',{name:choose,exact:true}).first().click();
        await uploadCover();
        const saved=await saveDraft(/Lưu nháp/);
        assert.ok(JSON.stringify(saved).includes(image));
        await page.reload({waitUntil:'domcontentloaded'});
        await page.getByText(created.productCode,{exact:false}).first().waitFor();
        await trashAndRestore(created);
        const endpoint=tour||category==='accommodation'?'drafts':category;
        const restored=(await request(admin+endpoint+'/'+created.id)).json();
        assert.equal(restored.productCode,created.productCode);
        assert.equal(restored.productTier,'PREMIUM');
        assert.ok(JSON.stringify(restored).includes(image));
        console.log('Draft, media and restore',category);
      }
      return;
    }
    for(const category of ['attraction-tickets','cruises','private-transport','local-guides','spa-wellness','dining','experiences']){
      // Each navigation also refreshes the authenticated session and CSRF challenge.
      if(['private-transport','spa-wellness','experiences'].includes(category)){
        await page.goto('about:blank');
        await new Promise(resolve=>setTimeout(resolve,61000));
      }
      await page.goto(origin+'/admin/products/'+category+'/new',{waitUntil:'domcontentloaded'});
      await page.locator('.ez-tier-picker button').nth(1).click();
      await page.locator('input[name=name]').fill('QA '+category);
      await page.locator('select[name=destination]').selectOption('phu-quoc');
      const [result]:[import('playwright').Response,void]=await Promise.all([
        page.waitForResponse(r=>r.url().endsWith(admin+'drafts')&&r.request().method()==='POST'),
        page.getByRole('button',{name:'Lưu nháp'}).click()
      ]);
      assert.equal(result.status(),201);
      const created=await result.json();
      await page.waitForURL('**/'+created.id);
      await page.reload({waitUntil:'domcontentloaded'});
      await page.getByText(created.productCode,{exact:true}).first().waitFor().catch(async error=>{
        console.log((await page.locator('body').innerText()).slice(-350));throw error;
      });
      assert.equal((await request(admin+'drafts/'+created.id)).json().nameVi,'QA '+category);
      assert.equal(created.productTier,'PREMIUM');
      await page.getByRole('button',{name:/Nội dung giới thiệu/}).first().click();
      const intro=page.locator('[data-content-category]');
      await intro.locator('textarea').first().fill('Dịch vụ '+category);
      await intro.locator('[contenteditable=true]').first().fill('Thông tin '+category);
      await intro.getByText('한국어',{exact:true}).first().click();
      await intro.locator('input[type=text]').first().fill('테스트 '+category);
      await intro.locator('textarea').first().fill('서비스 소개');
      await intro.locator('[contenteditable=true]').first().fill('서비스 정보');
      await page.getByRole('button',{name:/Hình ảnh & Video/}).first().click();
      await page.getByRole('button',{name:'Thay đổi ảnh'}).first().click();
      await uploadCover();
      const [patched]:[import('playwright').Response,void]=await Promise.all([
        page.waitForResponse(r=>r.url().endsWith(admin+'drafts/'+created.id)&&r.request().method()==='PATCH'),
        page.getByRole('button',{name:'Lưu nháp'}).first().click()
      ]);
      assert.equal(patched.status(),200);
      await page.reload({waitUntil:'domcontentloaded'});
      assert.equal((await request(admin+'drafts/'+created.id)).json().nameKo,'테스트 '+category);
      assert.ok((await request(admin+'drafts/'+created.id)).json().coverUrl?.includes(image));

      if(category==='attraction-tickets'||category==='cruises'){
        await page.getByRole('button',{name:/Quản lý giá/}).first().click();
        await page.locator('input[aria-label="VND"]').fill('500000');
        await page.locator('input[aria-label="KRW"]').fill('32000');
        const [saved]:[import('playwright').Response,void]=await Promise.all([
          page.waitForResponse(r=>r.url().endsWith(admin+'drafts/'+created.id)&&r.request().method()==='PATCH'),
          page.getByRole('button',{name:'Lưu nháp'}).first().click()
        ]);
        assert.equal(saved.status(),200);
        const stored=(await request(admin+'drafts/'+created.id)).json();
        assert.equal(stored.marketSale.manualKrw,32000);
        assert.equal(stored.marketSale.amount,500000);
        if(process.env.COMMERCE_EVIDENCE&&category==='cruises')
          await page.screenshot({path:process.env.COMMERCE_EVIDENCE+'/admin-cruise.png'});
      }
      await page.getByRole('button',{name:'Xem trước',exact:true}).first().click();
      const preview=page.getByRole('dialog');
      await preview.getByText('QA '+category,{exact:true}).first().waitFor();
      await page.keyboard.press('Escape');
      await preview.waitFor({state:'hidden'});
      const [published]:[import('playwright').Response,void]=await Promise.all([
        page.waitForResponse(r=>r.url().endsWith('/products/'+created.id+'/publish')),
        page.getByRole('button',{name:/Công khai &/}).first().click()
      ]);
      assert.ok(published.ok(),(await published.text()).slice(0,450));
      const visible=(await request(pub+'products/'+created.slug)).json();
      assert.equal(visible.id,created.id);
      assert.equal(visible.salesStatus,['attraction-tickets','cruises'].includes(category)?'open':'inquiry');
      console.log('published',category,visible.salesStatus);
      await page.goto(origin+'/marketplace/products/'+created.slug,{waitUntil:'domcontentloaded'});
      await page.getByText(created.productCode,{exact:false}).first().waitFor({state:'attached'});
      if(process.env.COMMERCE_EVIDENCE&&category==='dining')await page.screenshot({path:process.env.COMMERCE_EVIDENCE+'/crud-dining.png'});
      await page.goto(origin+'/admin/products/'+category+'/'+created.id,{waitUntil:'domcontentloaded'});
      if(process.env.COMMERCE_TIER_CYCLE==='true')await tierCycle(page,category,created);
      await trashAndRestore(created);
      const restored=(await request(admin+'drafts/'+created.id)).json();
      assert.equal(restored.productCode,created.productCode);
      assert.equal(restored.productTier,'PREMIUM');
      assert.ok(restored.coverUrl.includes(image));
      console.log('Admin CRUD + Customer',category);
    }
  }
  const history=new Map<string,{leadId:string;item:unknown}>();
  const bundle=ui?(await (await import('esbuild')).build({
    entryPoints:[new URL('../../../web/src/features/my-trip/catalog.js',import.meta.url).pathname.replace(/^\/([A-Za-z]:)/,'$1')],
    bundle:true,write:false,format:'iife',globalName:'tripClient',define:{'import.meta.env':'{}'},logLevel:'silent'
  })).outputFiles[0].text:'';
  for(const entry of process.env.COMMERCE_PACKAGE_HISTORY==='true'?[golf]:[tour,golf,daily,hm,tickets,cruise]){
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
      await page.goto(origin+'/admin/products/'+route,{waitUntil:'domcontentloaded'});
      const tab=entry===hm?'Quản lý giá':entry===daily?'Nhóm khách & giá':entry===golf?'Gói dịch vụ & Giá':entry===tour?'Quản lý giá':null;
      try{
        if(tab)await page.getByRole('button',{name:new RegExp(tab)}).first().click();
        const scope=route==='prices'?page.locator('.market-card').filter({hasText:p.categoryId}):page;
        const input=scope.locator('input[aria-label$="KRW"]').first();
        await input.waitFor({state:'attached'});
        if(entry===hm)await input.evaluate(el=>{const section=el.closest('details');if(section)section.open=true});
        assert.equal((await input.inputValue()).replace(/\D/g,''),entry===daily?'69000':'31000');
        await input.fill(entry===daily?'71000':'32000');
        const name=route==='prices'?'Lưu giá':'Lưu thay đổi';
        const endpoint=entry===tour?'drafts/'+p.id:route==='prices'?'market-prices':section;
        const [saved]:[import('playwright').Response,void]=await Promise.all([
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
        await page.evaluate(()=>localStorage.removeItem('superez.marketCurrency.v1'));
        await page.goto(origin+'/marketplace/products/'+p.slug,{waitUntil:'domcontentloaded'});
        await page.getByText(entry===daily?/1[.]190[.]000/:/500[.]000/).first().waitFor({state:'attached'});
        const language=page.locator('.se-lang-selector--header button[aria-expanded]').first();
        await language.click();
        await page.locator('#shared-header-lang-menu button').filter({hasText:'KRW'}).click();
        await page.getByText(entry===daily?/71,000/:/32,000/).first().waitFor({state:'attached'});
        await language.click();
        await page.locator('#shared-header-lang-menu button[lang=ko]').click();
        await page.getByText(entry===daily?/71,000/:/32,000/).first().waitFor({state:'attached'});
        await language.click();
        if(process.env.COMMERCE_EVIDENCE&&entry===tour)
          await page.screenshot({path:process.env.COMMERCE_EVIDENCE+'/customer-currency.png'});
        await page.locator('#shared-header-lang-menu button').filter({hasText:'VND'}).click();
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
      const snapshot=lead.myTrip.items[0];
      assert.equal(snapshot.productId,p.id);
      assert.equal(snapshot.productCode,p.productCode);
      assert.equal(snapshot.productRevision,p.revision);
      assert.deepEqual(snapshot.configuration,normalizeConfiguration(p.categoryId,configuration));
      history.set(p.id,{leadId:row.id,item:snapshot});
      assert.equal(snapshot.estimate.currency,currency);
      assert.equal(snapshot.productTier,p.productTier??null);
      assert.equal(snapshot.actualTier,snapshot.packageTier??snapshot.productTier);
      if(entry===tickets)assert.equal(snapshot.priceSnapshot.unitAmount,expected/2);
      console.log(p.categoryId,p.slug.split('-')[0],currency,expected);
    }
  }
  if(process.env.COMMERCE_PACKAGE_HISTORY==='true'){
    const stored=history.get(golf.id)!;
    const current=(await request(admin+'golf/'+golf.id)).json();
    const pkg=current.document.course.packages[0];
    pkg.price.amount=750000;
    pkg.market={...pkg.market,method:'manual',amount:750000,manualKrw:49000};
    pkg.title={ko:'새 패키지',vi:'Gói mới'};
    await request(admin+'golf',current);
    const path=pub+'products/'+golf.slug+'/golf-estimate?packageId=round&players=2&currency=';
    for(const [currency,total] of [['KRW',98000],['VND',1500000]]){
      assert.equal((await request(path+currency)).json().amount,total);
    }
    const read=(await request('/api/v1/admin/leads/'+stored.leadId)).json();
    assert.deepEqual(read.myTrip.items[0],stored.item);
    return;
  }
  const details:{id:string;code:string}[]=[];
  for(const [category,unit] of [['accommodation','room-night'],['private-transport','vehicle-trip'],['spa-wellness','session'],['local-guides','guide-day'],['dining','person'],['experiences','person']]){
    const consultation=await seed(category,unit);
    const card=(await request(pub+'products/'+consultation.slug)).json();
    assert.equal(card.price.amount,null);assert.equal(card.price.mode,'quote-only');
    assert.equal(card.salesStatus,'inquiry');
    if(category!=='accommodation'){
      const item={itemId:randomUUID(),productId:card.id,categoryId:category,quantity:1,destinationId:'phu-quoc',
        configuration:{kind:category},observedProductRevision:card.revision,estimate:null};
      const payload={schemaVersion:2,requestId:randomUUID(),destinationId:'phu-quoc',
        entry:{source:'catalog-pdp',route:'/marketplace/products/'+card.slug,locale:'vi'},
        myTrip:{tripId:randomUUID(),requestKind:'SERVICES',destinationIds:['phu-quoc'],items:[item]},
        traveler:{name:'Synthetic',contact:{method:'email',value:email}},privacy:{accepted:true,policyVersion:'synthetic-v1'},
        trip:{departure:{status:'undecided',date:null},duration:{status:'undecided',days:null},guests:{adults:2,children:0},
          itineraryId:null,specialRequests:null,preferences:{attractionIds:[],culinaryIds:[]}}};
      const result=await api.inject({method:'POST',url:'/api/v2/leads',headers:{'idempotency-key':randomUUID()},payload});
      assert.equal(result.statusCode,201,category+' '+result.body);
      const {rows:[row]}=await pool.query("SELECT id FROM superez_leads.leads ORDER BY received_at DESC LIMIT 1");
      const lead=(await request('/api/v1/admin/leads/'+row.id)).json().myTrip.items[0];
      assert.equal(lead.productId,card.id);
      assert.equal(lead.productCode,card.productCode);
      assert.equal(lead.estimate,null);
      history.set(card.id,{leadId:row.id,item:lead});
      details.push({id:row.id,code:card.productCode});
    }else{
      await pool.query("insert into superez_catalog.accommodation_profiles values($1,'{}')",[card.id]);
      const attempt=randomUUID();
      const quote=async()=> (await pool.query(
        "select superez_catalog.request_stay_quote($1,null,'ko','Synthetic',$2,2,0,'QA','stay-quote-v1',$3) ref",
        [card.slug,email,attempt])).rows[0].ref;
      const ref=await quote();
      assert.ok(ref);
      assert.equal(await quote(),ref);
      const {rows:[stay]}=await pool.query(
        "select id,preferences->'accommodation' snapshot from superez_leads.leads where public_reference=$1",[ref]);
      assert.equal(stay.snapshot.productCode,card.productCode);
      assert.equal(stay.snapshot.nameKo,card.name.ko);
      assert.equal(stay.snapshot.nameVi,card.name.vi);
      const detail=(await request('/api/v1/admin/leads/'+stay.id)).json();
      assert.equal(detail.accommodation.revision,card.revision);
      history.set(card.id,{leadId:stay.id,item:detail.accommodation});
    }
    assert.ok(!(await request(pub+'currency')).json().prices.some((r:any)=>r.id===card.id));
  }
  const ticketPrice=(await request(pub+'currency')).json().prices.find((o:any)=>o.id===tickets.id);
  await request(admin+'market-prices',{id:tickets.id,packageKey:'',cost:null,version:ticketPrice.version,
    method:'automatic',source:'KRW',manualKrw:25000,amount:1});
  const tourPath=admin+'drafts/'+tour.id;
  const original=(await request(tourPath)).json();
  const tiers=[[2,3,460000,7900000],[4,5,380000,6500000],[6,8,320000,5500000],[9,12,285000,4900000]]
    .map(([from,to,amount,VND])=>({from,to,amount,prices:{KRW:amount,VND}}));
  await request(tourPath,{slug:tour.slug,destination:'phu-quoc',nameKo:'QA',nameVi:'QA',summaryKo:'QA',summaryVi:'QA',
    revision:original.revision,pricing:{mode:'tiered',currency:'KRW',fixed:null,tiers,minGuests:2,maxGuests:12}},'PATCH');
  async function verifyManualPrices(checkUpper=false){
    for(const tier of tiers)for(const currency of ['KRW','VND'] as const){
      for(const adults of (checkUpper?[tier.from,tier.to]:[tier.from])){
        const estimate=(await request(pub+'products/'+tour.slug+'/pricing/estimate?currency='+currency,{adults})).json();
        assert.equal(estimate.total,tier.prices[currency]*adults);
      }
    }
  }
  await verifyManualPrices();
  await request(admin+'currency',{rate:19,step:100,revision:2});
  await verifyManualPrices(true);
  const updated=(await request(pub+'currency')).json().prices;
  assert.equal(updated.find((o:any)=>o.id===tickets.id).vnd,475000);
  assert.equal(updated.find((o:any)=>o.id===cruise.id).vnd,500000);
  assert.equal(updated.find((o:any)=>o.id===cruise.id).krw,page?32000:31000);
  assert.ok((await pool.query('select 1 from superez_catalog.sale_price_history')).rowCount!>=6);
  if(page){
    for(const detail of details){
      await page.goto(origin+'/admin/leads/'+detail.id,{waitUntil:'domcontentloaded'});
      await page.locator('li strong').filter({hasText:detail.code}).first().waitFor();
      if(process.env.COMMERCE_EVIDENCE&&detail.code.startsWith('DN-'))await page.screenshot({path:process.env.COMMERCE_EVIDENCE+'/crm-dining.png'});
      console.log('CRM UI',detail.code);
    }
  }
  // The tour and ticket prices were edited above. Existing leads must never be re-priced or re-labelled.
  assert.equal(history.size,12);
  for(const [id,{leadId,item}] of history){
    const changed=await pool.query(`update superez_catalog.products
      set name_vi='Changed',name_ko='변경',sales_status='closed',
          product_tier=case when product_tier='SIGNATURE' then 'COMFORT' else 'SIGNATURE' end
      where id=$1`,[id]);
    assert.equal(changed.rowCount,1);
    const detail=(await request('/api/v1/admin/leads/'+leadId)).json();
    assert.deepEqual(detail.myTrip?.items[0]??detail.accommodation,item);
  }
  // Exercise every placement combination on the 12 managed fixtures, including explicit opt-out.
  const managedIds=[...history.keys()];
  const channels=['homepage','marketplace','destination'];
  const managed=await pool.query('select id,slug,product_code from superez_catalog.products where id=any($1::uuid[])',[managedIds]);
  for(const row of managed.rows){
    const result=(await request(pub+'products?q='+encodeURIComponent(row.product_code))).json();
    assert.deepEqual(result.items.map((p:{id:string})=>p.id),[row.id],row.product_code);
    checkPublic(result.items,row.product_code);
    checkPublic((await request(pub+'products/'+row.slug)).json(),row.product_code);
  }
  await pool.query('update superez_catalog.products set channels_configured=true where id=any($1::uuid[])',[managedIds]);
  for(let mask=0;mask<8;mask++){
    const enabled=channels.filter((_,i)=>mask&(1<<i));
    await pool.query('delete from superez_catalog.product_placements where product_id=any($1::uuid[])',[managedIds]);
    await pool.query(`insert into superez_catalog.product_placements(product_id,placement,position)
      select id,channel,0 from unnest($1::uuid[]) id cross join unnest($2::text[]) channel`,[managedIds,enabled]);
    for(const channel of channels){
      for(const source of ['products/featured?placement=','products?privateTourPlacement=']){
        const result=(await request(pub+source+channel+'&limit=50')).json();
        const ids=new Set(result.items.map((p:{id:string})=>p.id));
        for(const id of managedIds)assert.equal(ids.has(id),enabled.includes(channel),source+channel+' '+mask+' '+id);
        checkPublic(result.items,channel);
      }
    }
  }
  await pool.query("update superez_catalog.products set publication='draft' where id=any($1::uuid[])",[managedIds]);
  for(const channel of channels){
    const result=(await request(pub+'products/featured?placement='+channel+'&limit=50')).json();
    assert.ok(!result.items.some((p:{id:string})=>managedIds.includes(p.id)));
  }
  if(ui){
    for(const suffix of ['/notifications/stream','/customer/config']){
      const responses=runtimeChecks.filter(([path])=>path.endsWith(suffix));
      assert.ok(responses.length>0&&responses.every(([,status])=>status===200),JSON.stringify(responses));
      console.log(suffix,responses.length,'HTTP 200');
    }
  }
 }finally{
  await browser?.close();await app?.close();if(!pool.ended)await pool.end();
  await control.query('DROP DATABASE '+database);
  await control.end();
  if(prior===undefined)delete process.env.SUPEREZ_MEDIA_DIRECTORY;
  else process.env.SUPEREZ_MEDIA_DIRECTORY=prior;
  await rm(media,{recursive:true,force:true});
 }
});
