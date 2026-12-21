import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import sharp from 'sharp';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID,randomBytes} from 'node:crypto';
import pg from 'pg';
import {migrate} from '../../src/database/migrate.ts';
import {buildApp} from '../../src/app.ts';
import {bootstrap} from '../../src/modules/admin/bootstrap.ts';
import {testConfig} from '../fixtures/setup.ts';
test('Shared media in Chrome with disposable PostgreSQL and storage',async()=>{
 const root=await mkdtemp(join(tmpdir(),'sez-media-test-'));
 const previous=process.env.SUPEREZ_MEDIA_DIRECTORY;
 process.env.SUPEREZ_MEDIA_DIRECTORY=root;
 const port=Number(process.env.MEDIA_DISPOSABLE_PORT);
 assert.ok(Number.isInteger(port)&&port>1024);
 const config={host:'127.0.0.1',port,database:'dual_test',user:'dual_test'};
 const control=new pg.Pool(config);
 const database='media_'+randomBytes(8).toString('hex');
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
  if(process.env.MEDIA_API_ONLY==='true'){
    const path=admin+'media';
    const image=async(filename:string,background:string)=>{
      const data=await sharp({create:{width:80,height:64,channels:3,background}}).png().toBuffer();
      return (await request(path,{filename,data:data.toString('base64')})).json();
    };
    const old=await image('phu-quoc-beach.png','blue');
    const duplicate=await image('copy.png','blue');
    assert.equal(duplicate.duplicate,true);
    assert.equal(duplicate.id,old.id);
    const other=await image('other.png','red');
    const list=(await request(path+'?kind=image&prefer=phu-quoc&page=1')).json();
    assert.equal(list.filtersVersion,1);
    assert.deepEqual(list.items.map((x:any)=>x.id),[old.id,other.id]);
    assert.equal((await request(path+'?destination=phu-quoc')).json().items[0].id,old.id);
    assert.equal((await request(path+'?q=Ph%C3%BA%20Qu%E1%BB%91c&place=phu-quoc')).json().items[0].id,old.id);
    assert.equal((await request(path+'?q=beach&from=2020-01-01&to=2040-01-01')).json().totals.count,1);
    await request(path+'/'+other.id+'/details',{action:'save',revision:0,category:'golf',destination:'ha-noi',tags:'club'});
    assert.equal((await request(path+'?category=golf&destination=ha-noi&q=club')).json().items[0].id,other.id);
    assert.equal((await request(path+'?page=2')).json().items.length,0);
    assert.equal((await api.inject({url:path+'?from=2026-12-01&to=2025-01-01',headers:{origin,cookie}})).statusCode,422);
    for(const format of ['png','jpeg','webp'] as const){
      const bytes=await sharp({create:{width:960,height:540,channels:3,background:'green'}})
        .toFormat(format).toBuffer();
      const uploaded=(await request(path,{filename:'wide.'+format,data:bytes.toString('base64')})).json();
      const url=path+'/'+uploaded.id+'/thumbnail';
      const thumb=await request(url);
      assert.match(String(thumb.headers['content-type']),/^image\/webp/);
      const meta=await sharp(thumb.rawPayload).metadata();
      assert.deepEqual([meta.format,meta.width,meta.height],['webp',480,270]);
      assert.deepEqual((await request(url)).rawPayload,thumb.rawPayload);
      assert.equal((await api.inject({url,headers:{origin}})).statusCode,401);
    }
    return;
  }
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
  await page.goto('https://qa.invalid/admin/media');
  try{
   const png=async(name:string,background:string)=>({name,mimeType:'image/png',buffer:await sharp({create:{width:640,height:400,channels:3,background}}).png().toBuffer()});
   const a=await png('sea.png','blue'),b=await png('sand.png','orange');
   const upload=page.locator('.ml-browser input[type=file]');
   await page.locator('.ml-browser').evaluate((node,files)=>{
     const dataTransfer=new DataTransfer();
     for(const file of files)dataTransfer.items.add(new File([Uint8Array.from(file.bytes)],file.name,{type:'image/png'}));
     for(const type of ['dragover','drop'])node.dispatchEvent(new DragEvent(type,{dataTransfer,bubbles:true,cancelable:true}));
   },[a,b,{...a,name:'same.png'}].map(file=>({name:file.name,bytes:Array.from(file.buffer)})));
   await page.locator('.ml-jobs>div').filter({hasText:'Đã dùng lại'}).waitFor();
   const tile=(name:string)=>page.locator('.ml-tile[aria-label="'+name+'"]');
   await tile('sea.png').waitFor();
   await tile('sand.png').waitFor();
   await page.locator('.ml-eye[aria-label$="sea.png"]').click();
   await page.getByText('Xem kích thước lớn',{exact:true}).click();
   await page.locator('.ml-full img').waitFor();
   await page.keyboard.press('Escape');
   await page.locator('input[name=tags]').fill('beach-qa');
   await page.locator('select[name=destination]').selectOption('phu-quoc');
   await page.locator('select[name=category]').selectOption('private-tours');
   await page.locator('input[name=altVi]').fill('Bãi biển');
   await page.locator('input[name=altKo]').fill('해변');
   await page.getByText('Lưu thông tin',{exact:true}).click();
   await page.getByText('Đã lưu',{exact:true}).waitFor();
   const list=(await request(admin+'media')).json().items;
   assert.equal(list.length,2);
   const filtered=(await request(admin+'media?destination=phu-quoc&category=private-tours&kind=image&from=2020-01-01')).json().items;
   assert.equal(filtered.length,1);
   assert.equal(filtered[0].altKo,'해변');
   assert.equal((await request(admin+'media?to=2020-01-01')).json().items.length,0);
   const sea=list.find((x:any)=>x.filename==='sea.png').id;
   const sand=list.find((x:any)=>x.filename==='sand.png').id;
   assert.equal((await request(admin+'media/'+sea+'/thumbnail')).headers['content-type'],'image/webp');
   assert.equal((await api.inject(pub+'media/'+sea)).statusCode,404);
   await request(admin+'site-media',{slot:'homepage',assetId:sea,revision:0});
   assert.equal((await request(pub+'site-media')).json().homepage,pub+'media/'+sea);
   assert.equal((await api.inject(pub+'media/'+sea)).statusCode,200);
   await request(admin+'site-media',{slot:'website',assetId:sand,revision:0});
   await page.goto('https://qa.invalid/',{waitUntil:'domcontentloaded'});
   await page.locator('.brand-artwork-img[src$="'+sea+'"]').first().waitFor({state:'attached'});
   await page.locator('meta[property="og:image"][content$="'+sand+'"]').waitFor({state:'attached'});
   await request(admin+'site-media',{slot:'website',assetId:null,revision:1});
   await request(admin+'site-media',{slot:'homepage',assetId:null,revision:1});
   await page.goto('https://qa.invalid/admin/media');
   const {Output,WebMOutputFormat,BufferTarget,EncodedVideoPacketSource,EncodedPacket}=await import('mediabunny');
   const target=new BufferTarget();
   const output=new Output({format:new WebMOutputFormat(),target});
   const source=new EncodedVideoPacketSource('vp8');
   output.addVideoTrack(source);await output.start();
   const frame=await sharp(a.buffer).resize(320,180).webp().toBuffer();
   assert.equal(frame.toString('ascii',12,16),'VP8 ');
   await source.add(new EncodedPacket(new Uint8Array(frame.subarray(20,20+frame.readUInt32LE(16))),'key',0,1),{decoderConfig:{codec:'vp8',codedWidth:320,codedHeight:180}});
   await output.finalize();
   const video=target.buffer!;
   await upload.setInputFiles([{name:'clip.webm',mimeType:'video/webm',buffer:Buffer.from(video)},{...a,name:'broken.png',buffer:Buffer.from('invalid')}]);
   await tile('clip.webm').waitFor();
   const retry=page.getByText('Thử lại',{exact:true});
   await retry.click();await retry.waitFor();
   const clip=(await request(admin+'media?kind=video')).json().items[0];
   assert.equal(clip.width,320);assert.equal(clip.height,180);
   const clipPath=admin+'media/'+clip.id+'/details';
   await request(clipPath,{action:'remove',revision:0});
   assert.equal((await request(admin+'media?trash=1')).json().items[0].id,clip.id);
   await request(clipPath,{action:'restore',revision:1});
   const id=randomUUID();
   await pool.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id,name_vi,name_ko) VALUES($1,'private-tours','media-qa','phu-quoc','QA','QA')",[id]);
   await page.goto('https://qa.invalid/admin/products/private-tours/'+id);
   await page.getByText('Hình ảnh & Video',{exact:true}).first().click();
   await page.getByRole('button',{name:'Thư viện Media',exact:true}).first().click();
   await tile('sand.png').waitFor();
   const box=await page.locator('.ml-browser').boundingBox();
   assert.ok(box&&box.width>1100);
   await page.setViewportSize({width:390,height:844});
   const mobile=await page.locator('.ml-browser footer .ml-primary').boundingBox();
   assert.ok(mobile&&mobile.x>=0&&mobile.x+mobile.width<=390&&mobile.y+mobile.height<=844);
   await page.setViewportSize({width:1280,height:720});
   await tile('sand.png').click();
   await page.locator('.ml-search input').fill('beach-qa');
   await tile('sand.png').waitFor({state:'detached'});
   await tile('sea.png').click();
   const tray=page.locator('.ml-tray button');
   await tray.last().dragTo(tray.first());
   assert.equal(await tray.first().getAttribute('title'),'sea.png');
   await page.locator('.ml-browser footer .ml-primary').click();
   await page.getByLabel('Menu thao tác ảnh').last().click();
   await page.getByText('Đặt làm ảnh đại diện',{exact:true}).first().click();
   const saved=page.waitForResponse(r=>r.request().method()==='PATCH');
   await page.getByText('Lưu nháp',{exact:true}).first().click();
   assert.ok((await saved).ok());
   await page.reload();
   const row=(await pool.query('select cover_url,publication from superez_catalog.products where id=$1',[id])).rows[0];
   assert.equal(row.cover_url,pub+'media/'+sand);assert.equal(row.publication,'draft');
   const gallery=(await pool.query('SELECT asset_id FROM superez_catalog.product_media WHERE product_id=$1 ORDER BY position',[id])).rows;
   assert.deepEqual(gallery.map(x=>x.asset_id),[sea,sand]);
   const detail=admin+'media/'+sea+'/details';
   assert.ok((await request(detail)).json().usage.length);
   assert.equal((await api.inject({method:'POST',url:detail,headers:{origin,cookie,'x-csrf-token':csrf},payload:{action:'remove',revision:1}})).statusCode,409);
  }catch(error){console.log((await page.locator('body').innerText()).slice(-520));throw error}
 }finally{
  await browser?.close();await app?.close();if(!pool.ended)await pool.end();
  await control.query('DROP DATABASE '+database);
  await control.end();
  if(previous===undefined)delete process.env.SUPEREZ_MEDIA_DIRECTORY;else process.env.SUPEREZ_MEDIA_DIRECTORY=previous;
  await rm(root,{recursive:true,force:true});
 }
});
