import {inventoryGrid} from '../../src/modules/admin/inventory-grid.ts';
import {readDraft,updateDraft,changeInventory,publishProduct,unpublishProduct} from '../../src/modules/admin/catalog-drafts.ts';
import {test} from 'node:test';
import type {LightMyRequestResponse} from 'fastify';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {resolve} from 'node:path';
import pg from 'pg';
import {grantCatalogDraftRuntime} from '../../src/modules/admin/catalog-draft-grants.ts';
import {bootstrap} from '../../src/modules/admin/bootstrap.ts';
import {migrate} from '../../src/database/migrate.ts';
import {transaction} from '../../src/database/pool.ts';
import {savePackage,packageRead,decodePackage} from '../../src/modules/admin/honeymoon.ts';
import {gzipSync} from 'node:zlib';
import {snapshotMyTrip} from '../../src/modules/leads/my-trip.ts';
import {buildApp} from '../../src/app.ts';
import {simulatePackage} from '../../src/modules/admin/honeymoon.ts';
import {testConfig} from '../fixtures/setup.ts';

test('Shared Catalog editors, tiers, lifecycle, Honeymoon CRM and replay',async context=>{
 const connection={host:'127.0.0.1',port:Number(process.env.HM_DISPOSABLE_PORT||55436),user:'honeymoon_test',database:'postgres'};
 const control=new pg.Pool(connection);
 const {rows:[server]}=await control.query("SELECT current_user AS usr,current_setting('data_directory') AS dir");
 assert.equal(server.usr,connection.user);
 if(process.env.HM_DISPOSABLE_PORT)assert.equal(server.dir,'/tmp/sez-hm-commerce-03');
 else assert.equal(resolve(server.dir).toLowerCase(),resolve(import.meta.dirname,'../../../../.local/honeymoon01/db').toLowerCase());
 const name='hm_'+randomUUID().replaceAll('-',''),role='sez_it_'+name.slice(3,19)+'_runtime';
 await control.query('CREATE DATABASE '+name);
 await control.query('CREATE ROLE '+role+' LOGIN');
 if(process.env.HM_DISPOSABLE_PORT||process.env.PGPASSWORD){
   assert.match(process.env.PGPASSWORD!,/^[a-f0-9]{32}$/);
   await control.query("ALTER ROLE "+role+" PASSWORD '"+process.env.PGPASSWORD+"'");
 }
 const pool=new pg.Pool({...connection,database:name}),runtime=new pg.Pool({...connection,database:name,user:role});
 let app:Awaited<ReturnType<typeof buildApp>>|undefined;
 try{
  assert.equal((await migrate(pool)).at(-1),'049_stay_inquiry_snapshot.sql');
  assert.deepEqual(await migrate(pool),[]);
  await transaction(pool,db=>grantCatalogDraftRuntime(db,role));
  const actor=await bootstrap(pool,'synthetic@example.test','Synthetic',randomUUID()+'Aa1!');
  const t={ko:'휴양',vi:'Kỳ nghỉ'},opt={key:'villa',label:t},image='a'.repeat(64);
  await pool.query("INSERT INTO superez_catalog.media_assets(id,mime,width,height,byte_size,filename,created_by) VALUES($1,'image/png',100,100,100,$2,$3)",[image,image+'.png',actor]);
  const second='b'.repeat(64);
  await pool.query("INSERT INTO superez_catalog.media_assets(id,mime,width,height,byte_size,filename,created_by) VALUES($1,'image/png',100,100,100,$2,$3)",[second,second+'.png',actor]);
  for(const category of ['attraction-tickets','private-transport','local-guides','spa-wellness','cruises','dining','experiences','private-tours','accommodation']){
    const key=randomUUID(),slug='check-'+category;
    await pool.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id) VALUES($1,$2,$3,'phu-quoc')",[key,category,slug]);
    const before=await readDraft(runtime,key);
    const fields={slug,destination:'phu-quoc',nameKo:'테스트',nameVi:'Kiểm tra',summaryKo:'설명',summaryVi:'Mô tả',overviewKo:'안내',overviewVi:'Giới thiệu'};
    const activity={id:randomUUID(),titleVi:'Cảng',titleKo:'항구',descriptionVi:'',descriptionKo:'',startTime:'09:30',endTime:'11:00'};
    const day={id:randomUUID(),dayNumber:1,titleVi:'Ngày',titleKo:'일',overviewVi:'',overviewKo:'',
      meals:{breakfast:false,lunch:false,dinner:false},accommodationVi:'',accommodationKo:'',transportVi:'',transportKo:'',images:[],activities:[activity]};
    if(category==='cruises')await assert.rejects(transaction(runtime,db=>updateDraft(db,actor,key,before.revision,
      {...fields,itinerary:{days:[{...day,activities:[activity,{...activity,id:randomUUID()}]}]}})),{code:'INVALID_TOUR_ITINERARY'});
    await transaction(runtime,db=>updateDraft(db,actor,key,before.revision,{...fields,...(category==='cruises'?{itinerary:{days:[day]}}:{}),productTier:'PREMIUM',attachAssetIds:[image,second],mediaOrder:[second,image],coverAssetId:image}));
    const saved=await readDraft(runtime,key);
    assert.equal(saved.productTier,'PREMIUM',category);
    if(category==='cruises')assert.equal(saved.itinerary.days[0].activities[0].startTime,'09:30');
    assert.equal(saved.slug,slug);
    assert.equal(saved.productCode,before.productCode);
    assert.deepEqual(saved.gallery.map((x:{assetId:string})=>x.assetId),[second,image]);
    assert.equal(saved.publication,before.publication);
    await assert.rejects(transaction(runtime,db=>updateDraft(db,actor,key,before.revision,fields)));
    await transaction(runtime,db=>updateDraft(db,actor,key,saved.revision,{...fields,nameVi:'Đã sửa',galleryEdit:[{id:saved.gallery[1].id,altVi:'Ảnh',altKo:'사진',captionVi:null,captionKo:null}],mediaOrder:[image]}));
    const edited=await readDraft(runtime,key);
    assert.equal(edited.productTier,'PREMIUM');
    assert.equal(edited.nameVi,'Đã sửa');
    assert.equal(edited.gallery?.length,1);
    const cycle=(op:string,revision:number)=>runtime.query('SELECT superez_catalog.product_lifecycle($1,$2,$3,$4) AS result',[actor,op,key,revision]);
    assert.ok((await cycle('deleted',edited.revision)).rows[0].result);
    await assert.rejects(readDraft(runtime,key));
    assert.ok((await cycle('restored',edited.revision+1)).rows[0].result);
    const restored=await readDraft(runtime,key);
    assert.equal(restored.productCode,before.productCode);
    assert.equal(restored.productTier,'PREMIUM');
    assert.equal(restored.gallery?.length,1);
    if(!['private-tours','accommodation'].includes(category)){
      await pool.query("UPDATE superez_catalog.products SET price_mode='quote-only' WHERE id=$1",[key]);
      const draft=await readDraft(runtime,key);
      const live=await transaction(runtime,db=>publishProduct(db,actor,key,draft.revision));
      assert.equal(live.publication,'published');
      const changed=await transaction(runtime,db=>updateDraft(db,actor,key,live.revision,{...fields,productTier:'SIGNATURE'}));
      assert.equal(changed.publication,'published');
      const visible=await pool.query('SELECT sales_status,product_code FROM superez_catalog.published_products WHERE id=$1',[key]);
      assert.deepEqual(visible.rows,[{sales_status:'inquiry',product_code:before.productCode}]);
      const hidden=await transaction(runtime,db=>unpublishProduct(db,actor,key,changed.revision));
      assert.equal(hidden.publication,'unpublished');
    }
  }
  await context.test('Daily and Golf preserve tier and identity on draft edits',async()=>{
    const {saveDaily,dailyRead}=await import('../../src/modules/admin/daily-tour.ts');
    const {dailyFixture}=await import('../fixtures/daily-tour.ts');
    const {saveGolf,golfRead}=await import('../../src/modules/admin/golf.ts');
    const draft={publication:'draft',salesStatus:'inquiry',productTier:'PREMIUM'};
    const daily=await transaction(runtime,db=>saveDaily(db,actor,{...draft,document:dailyFixture()}));
    const golf=await transaction(runtime,db=>saveGolf(db,actor,{...draft,document:{destination:'phu-quoc',name:t,course:{packages:[],facilities:[]},gallery:[],placements:[]}}));
    for(const [record,save,load] of [[daily,saveDaily,dailyRead],[golf,saveGolf,golfRead]] as const){
      const saved=await load(runtime,record.id);
      const {productTier,...withoutTier}=saved;
      assert.equal(productTier,draft.productTier);
      await transaction(runtime,async db=>{await save(db,actor,withoutTier)});
      const next=await load(runtime,record.id);
      assert.equal(next.productCode,saved.productCode);
      assert.equal(next.productTier,'PREMIUM');
      assert.equal(next.publication,'draft');
    }
  });
  const day={title:t,summary:t,images:[image],activities:[{title:t,description:t,period:'arrival',images:[]}]};
  const d={destination:'phu-quoc',name:t,summary:t,subtitle:t,overview:t,highlights:[t],days:[day,day],nights:1,
    coverId:image,gallery:[{id:image,alt:t,caption:t,concept:true,credit:'Studio'}],experiences:[{title:t,description:t,image}],
    includes:[t],excludes:[t],policies:[{title:t,body:t}],faq:[{question:t,answer:t}],stays:[opt],occasions:[opt],staysDefault:'villa',occasionsDefault:'villa',
    maxLength:1000,labels:Object.fromEntries('date help stay occasion notes placeholder cta trip quote'.split(' ').map(k=>[k,t])),supplier:'SECRET',internal:'SECRET'};
  await context.test('incomplete honeymoon draft saves, reloads and rejects stale or incomplete publication',async()=>{
    const initial=await transaction(runtime,db=>savePackage(db,actor,{
      document:{...d,name:{ko:'draft',vi:'draft'},days:[],nights:3,stays:[],staysDefault:'',quoteOnly:true},
      publication:'draft',salesStatus:'closed'
    }));
    const reload=await packageRead(runtime,initial.id);
    assert.equal(reload.document.nights,3);
    assert.deepEqual(reload.document.days,[]);
    assert.deepEqual(reload.document.stays,[]);
    await assert.rejects(transaction(runtime,db=>savePackage(db,actor,{...reload,publication:'published'})),{status:422});
    const times:number[]=[];
    let latest=reload;
    for(let i=0;i<20;i++){
      const start=performance.now();
      latest=await transaction(runtime,db=>savePackage(db,actor,{...latest,document:{...latest.document,internal:'edit-'+i}}));
      times.push(performance.now()-start);
    }
    context.diagnostic('Honeymoon transaction p95 ms '+times.sort((a,b)=>a-b)[18].toFixed(1));
    await assert.rejects(transaction(runtime,db=>savePackage(db,actor,reload)),{code:'STALE_REVISION'});
    assert.equal((await packageRead(runtime,initial.id)).document.internal,'edit-19');
    await transaction(runtime,db=>savePackage(db,actor,{...latest,document:{...latest.document,internal:''}}));
    assert.equal((await packageRead(runtime,initial.id)).document.internal,'');
  });
  const create={document:{...d,quoteOnly:true},publication:'published',salesStatus:'open'};
  const saved=await transaction(runtime,db=>savePackage(db,actor,create));
  await assert.rejects(transaction(runtime,db=>savePackage(db,actor,create)));
  const mediaVersion=async()=>(await pool.query('SELECT id,xmin::text FROM superez_catalog.product_media WHERE product_id=$1',[saved.id])).rows;
  const beforeText=await mediaVersion();
  assert.equal(beforeText.length,1);
  const edited=await transaction(runtime,db=>savePackage(db,actor,{...saved,document:{...d,subtitle:{...t,vi:'Chuyến đi'}}}));
  assert.deepEqual(await mediaVersion(),beforeText);
  assert.equal(edited.id,saved.id);assert.ok(edited.revision>saved.revision);
  await assert.rejects(transaction(runtime,db=>savePackage(db,actor,saved)),{code:'STALE_REVISION'});
  assert.doesNotMatch(JSON.stringify(await packageRead(runtime,edited.id,true)),/SECRET/);
  app=await buildApp(testConfig(undefined,{CATALOG_ENABLED:'true',CATALOG_PREVIEW_ENABLED:'false',OPENAPI_ENABLED:'false'}),{pool,logStream:{write(){}}});
  const response=await app.inject({url:'/api/v1/catalog/products/'+saved.slug});
  assert.equal(response.statusCode,200,response.body);assert.doesNotMatch(response.body,/SECRET|supplier|internal/);
  assert.equal(response.json().price.amount,null);assert.equal(response.json().honeymoon.subtitle.vi,'Chuyến đi');
  const legacyId=randomUUID();
  await pool.query("INSERT INTO superez_catalog.products(id,category_id,slug,primary_destination_id) VALUES($1,'private-tours','sig-tour-honeymoon-isolated','phu-quoc')",[legacyId]);
  const legacy=await packageRead(runtime,legacyId);
  const compress=(data:unknown)=>({gzip:gzipSync(JSON.stringify(data)).toString('base64')});
  assert.throws(()=>decodePackage({gzip:'bad'}));
  assert.throws(()=>decodePackage(compress({document:'x'.repeat(524288)})));
  const converted=await transaction(runtime,db=>savePackage(db,actor,compress({...legacy,...create})));
  assert.equal(converted.id,legacyId);
  const legacyResponse=await app.inject({url:'/api/v1/catalog/products/'+converted.slug});
  assert.equal(legacyResponse.json().honeymoon.nights,1);
  const configuration={kind:'private-tours',stayId:'villa',occasionId:'villa',adults:2,childAges:[],serviceDate:null,coupleNotes:'Flowers'};
  const myTrip={tripId:randomUUID(),destinationIds:[d.destination],requestKind:'SERVICES' as const,items:[{itemId:randomUUID(),productId:converted.id,quantity:1,configuration,destinationId:d.destination,categoryId:'private-tours',estimate:null,observedProductRevision:converted.revision}]};
  const input={schemaVersion:2 as const,requestId:randomUUID(),myTrip,destinationId:d.destination,entry:{source:'honeymoon-pdp',route:'/marketplace/products/'+converted.slug,locale:'ko' as const},
   traveler:{name:'Synthetic',contact:{method:'email' as const,value:'synthetic@example.test'}},privacy:{accepted:true as const,policyVersion:'synthetic-v1'},
   trip:{departure:{status:'undecided' as const,date:null},duration:{status:'fixed' as const,days:2},guests:{adults:2,children:0},itineraryId:null,specialRequests:null,preferences:{attractionIds:[],culinaryIds:[]}}};
  const attempt=randomUUID(),send=()=>app!.inject({method:'POST',url:'/api/v2/leads',headers:{'idempotency-key':attempt},payload:input});
  const receipt=await send();assert.equal(receipt.statusCode,201,receipt.body);assert.equal((await send()).statusCode,200);
  const listing=await app.inject({url:'/api/v1/catalog/products?destination=phu-quoc'});
  assert.equal(listing.statusCode,200,listing.body);assert.doesNotMatch(listing.body,/SECRET/);
  const {rows:[lead]}=await pool.query('SELECT preferences FROM superez_leads.leads');
  assert.match(lead.preferences.myTrip.items[0].productCode,/^HM-PQC-/);
  assert.equal(lead.preferences.myTrip.items[0].honeymoon.notes,'Flowers');
  const sale=(amount:number,manualKrw:number)=>({method:'manual',source:'VND',amount,manualKrw});
  const commercial={...d,placements:['marketplace','destination','homepage'],price:sale(17000000,900000),stays:[opt,{...opt,key:'suite',price:sale(16000000,890000)}],
    seasons:[{from:'2030-01-01',to:'2030-01-07',price:sale(200000,10000)}],
    experiences:[{...d.experiences[0],optional:true,upgradeKey:'spa',upgradePrice:sale(400000,20000)}]};
  const preview={document:{price:commercial.price,stays:commercial.stays},configuration:{stayId:'suite',currency:'KRW'}};
  const dual=await simulatePackage(runtime,preview);
  assert.equal(dual.total,890000);
  assert.ok('alternate' in dual);
  assert.equal(dual.alternate.total,16000000);
  await assert.rejects(simulatePackage(runtime,{...preview,document:{...commercial,seasons:[...commercial.seasons,...commercial.seasons]}}));
  await assert.rejects(simulatePackage(runtime,{...preview,configuration:{...preview.configuration,upgradeIds:['unknown']}}));
  const offers={...commercial,costVnd:1234567,videos:[{url:'https://youtu.be/abcdefghijk',title:t}],price:sale(16500000,890000),stays:[
    {...opt,key:'romantic',packageTier:'COMFORT'}, {...opt,key:'premium',packageTier:'PREMIUM',price:sale(25500000,1390000),services:{spa:'included'}},
    {...opt,key:'signature',packageTier:'SIGNATURE',price:sale(40500000,2190000),services:{photo:'included',spa:'included',yacht:'included'}},
    {...opt,key:'paused',packageTier:'SIGNATURE',active:false,price:sale(100,10)}],
    staysDefault:'premium',experiences:[{...commercial.experiences[0],upgradePrice:sale(1650000,90000)},
      {...commercial.experiences[0],upgradeKey:'photo',upgradePrice:sale(2750000,150000)},
      {...commercial.experiences[0],upgradeKey:'yacht',upgradePrice:sale(4050000,220000)}]};
  const testOffer=(stayId:string,currency='KRW')=>simulatePackage(runtime,{document:offers,configuration:{stayId,currency,upgradeIds:['photo']}});
  assert.equal((await testOffer('premium')).total,1540000);
  assert.equal((await testOffer('premium','VND')).total,28250000);
  assert.equal((await testOffer('signature')).total,2190000);
  assert.equal((await testOffer('signature')).upgrades.length,0);
  await assert.rejects(testOffer('paused'));
  const priced=await transaction(runtime,db=>savePackage(db,actor,{...edited,productTier:"PREMIUM",document:commercial}));
  const path='/api/v1/catalog/products/'+priced.slug;
  const detail=await app.inject({url:path});
  assert.deepEqual(detail.json().honeymoon.marketPrices,{KRW:890000,VND:16000000});
  assert.deepEqual(detail.json().price.marketPrices,{KRW:890000,VND:16000000});
  assert.equal(detail.json().productTier,"PREMIUM");
  const grid=await app.inject({url:'/api/v1/catalog/products?destination=phu-quoc'});
  assert.deepEqual(grid.json().items.find((x:{id:string})=>x.id===priced.id).price.marketPrices,{KRW:890000,VND:16000000});
  const home=await app.inject({url:'/api/v1/catalog/products/featured?placement=homepage&limit=4'});
  assert.equal(home.json().items[0].price.marketPrices.KRW,890000);
  const selected={...configuration,kind:'experiences',stayId:'suite',upgradeIds:['spa'],packageRequest:true,serviceDate:'2030-01-07'};
  for(const currency of ['KRW','VND']){
    const quote:LightMyRequestResponse=await app.inject({method:'POST',url:path+'/honeymoon-estimate',payload:{revision:priced.revision,configuration:{...selected,currency}}});
    assert.equal(quote.statusCode,200,quote.body);
    assert.equal(quote.json().total,currency==='KRW'?920000:16600000);
  }
  const booking={...myTrip,items:[{...myTrip.items[0],categoryId:'experiences',productId:priced.id,observedProductRevision:priced.revision,
    configuration:selected,estimate:{amount:920000,currency:'KRW',displayCurrency:'KRW',pricingRevision:priced.revision}}]};
  const booked=await app.inject({method:'POST',url:'/api/v2/leads',headers:{'idempotency-key':randomUUID()},payload:{...input,requestId:randomUUID(),myTrip:booking,entry:{...input.entry,route:'/marketplace/products/'+priced.slug},trip:{...input.trip,departure:{status:'exact',date:selected.serviceDate}}}});
  assert.equal(booked.statusCode,201,booked.body);
  const savedItems=(await pool.query('SELECT preferences FROM superez_leads.leads')).rows.map(x=>x.preferences.myTrip.items[0]);
  assert.equal(savedItems.find(x=>x.productId===priced.id)?.honeymoon.breakdown.total,920000);
  assert.equal(savedItems.find(x=>x.productId===priced.id)?.actualTier,'PREMIUM');
  const live=await transaction(runtime,db=>savePackage(db,actor,{...priced,document:offers}));
  const reread=await packageRead(runtime,priced.id);
  assert.equal(reread.document.stays[2].services.photo,'included');
  assert.equal(reread.document.costVnd,1234567);
  const inventory=await inventoryGrid(runtime,{tiers:'SIGNATURE'});
  assert.deepEqual(inventory.items.find(x=>x.id===live.id)?.grid.tiers,['COMFORT','PREMIUM','SIGNATURE']);
  const filtered=await app.inject({url:'/api/v1/catalog/products?tiers=SIGNATURE&limit=1'});
  assert.equal(filtered.statusCode,200,filtered.body);
  assert.deepEqual(filtered.json().items[0].tiers,['SIGNATURE']);
  assert.deepEqual(filtered.json().items[0].price.marketPrices,{KRW:2190000,VND:40500000});
  assert.equal((await app.inject({url:'/api/v1/catalog/products?tiers=INVALID'})).statusCode,422);
  const listing04=await app.inject({url:path});
  assert.doesNotMatch(listing04.body,/costVnd|1234567|SECRET|paused/);
  assert.equal(listing04.json().honeymoon.videos[0].url,'https://www.youtube.com/watch?v=abcdefghijk');
  for(const [stayId,total] of [['premium',1540000],['signature',2190000]]){
    const quote:LightMyRequestResponse=await app.inject({method:'POST',url:path+'/honeymoon-estimate',payload:{revision:live.revision,configuration:{stayId,currency:'KRW',upgradeIds:['photo'],total:1}}});
    assert.equal(quote.json().total,total,quote.body);
  }
  const byStay={...offers,price:null,stays:offers.stays.map(x=>({...x,price:'price' in x?x.price:offers.price}))};
  const independent=await transaction(runtime,db=>savePackage(db,actor,{...live,document:byStay}));
  assert.equal(independent.document.price,null);
  assert.equal(independent.document.stays[0].price.manualKrw,890000);
  await assert.rejects(transaction(runtime,db=>savePackage(db,actor,{...independent,document:{...byStay,stays:[...byStay.stays,{...opt,key:'unpriced'}]}})));
  const multi=await app.inject({url:'/api/v1/catalog/products?tiers=SIGNATURE,PREMIUM&limit=1'});
  assert.deepEqual(multi.json().items[0].price.marketPrices,{KRW:1390000,VND:25500000});
  await transaction(runtime,db=>changeInventory(db,actor,independent.id,independent.revision,'tier',undefined,null));
  const after=await packageRead(runtime,independent.id);
  assert.equal(after.productTier,null);
  assert.equal(after.document.stays[2].packageTier,'SIGNATURE');
  assert.equal(after.salesStatus,independent.salesStatus);
  assert.equal(after.publication,independent.publication);
  await transaction(runtime,db=>savePackage(db,actor,{...after,productTier:'PREMIUM',document:{
    ...after.document,stays:after.document.stays.map((stay:any)=>({...stay,packageTier:null}))
  }}));
  const cleared=await packageRead(runtime,independent.id);
  assert.equal(cleared.productTier,'PREMIUM');
  assert.ok(cleared.document.stays.every((stay:any)=>stay.packageTier===null));
  const refreshed=(await app.inject({url:path})).json();
  assert.equal(refreshed.productTier,'PREMIUM');
  assert.deepEqual(refreshed.tiers,['PREMIUM']);
  configuration.adults=3;
  await assert.rejects(transaction(pool,db=>snapshotMyTrip(db,myTrip,d.destination,new Date())));
 }finally{await app?.close();await runtime.end();await pool.end();await control.query('DROP DATABASE '+name);await control.query('DROP ROLE '+role);await control.end()}
});
