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

test('Honeymoon isolated catalog, revisions, CRM and replay',async()=>{
 const connection={host:'127.0.0.1',port:Number(process.env.HM_DISPOSABLE_PORT||55436),user:'honeymoon_test',database:'postgres'};
 const control=new pg.Pool(connection);
 const {rows:[server]}=await control.query("SELECT current_user AS usr,current_setting('data_directory') AS dir");
 assert.equal(server.usr,connection.user);
 if(process.env.HM_DISPOSABLE_PORT)assert.equal(server.dir,'/tmp/sez-hm-commerce-03');
 else assert.equal(resolve(server.dir).toLowerCase(),resolve(import.meta.dirname,'../../../../.local/honeymoon01/db').toLowerCase());
 const name='hm_'+randomUUID().replaceAll('-',''),role='sez_it_'+name.slice(3,19)+'_runtime';
 await control.query('CREATE DATABASE '+name);
 await control.query('CREATE ROLE '+role+' LOGIN');
 if(process.env.HM_DISPOSABLE_PORT){
   assert.match(process.env.PGPASSWORD!,/^[a-f0-9]{32}$/);
   await control.query("ALTER ROLE "+role+" PASSWORD '"+process.env.PGPASSWORD+"'");
 }
 const pool=new pg.Pool({...connection,database:name}),runtime=new pg.Pool({...connection,database:name,user:role});
 let app:Awaited<ReturnType<typeof buildApp>>|undefined;
 try{
  assert.equal((await migrate(pool)).at(-1),'046_product_identity.sql');
  assert.deepEqual(await migrate(pool),[]);
  await transaction(pool,db=>grantCatalogDraftRuntime(db,role));
  const actor=await bootstrap(pool,'synthetic@example.test','Synthetic',randomUUID()+'Aa1!');
  const t={ko:'휴양',vi:'Kỳ nghỉ'},opt={key:'villa',label:t},image='a'.repeat(64);
  await pool.query("INSERT INTO superez_catalog.media_assets(id,mime,width,height,byte_size,filename,created_by) VALUES($1,'image/png',100,100,100,$2,$3)",[image,image+'.png',actor]);
  const day={title:t,summary:t,images:[image],activities:[{title:t,description:t,period:'arrival',images:[]}]};
  const d={destination:'phu-quoc',name:t,summary:t,subtitle:t,overview:t,highlights:[t],days:[day,day],nights:1,
    coverId:image,gallery:[{id:image,alt:t,caption:t,concept:true,credit:'Studio'}],experiences:[{title:t,description:t,image}],
    includes:[t],excludes:[t],policies:[{title:t,body:t}],faq:[{question:t,answer:t}],stays:[opt],occasions:[opt],staysDefault:'villa',occasionsDefault:'villa',
    maxLength:1000,labels:Object.fromEntries('date help stay occasion notes placeholder cta trip quote'.split(' ').map(k=>[k,t])),supplier:'SECRET',internal:'SECRET'};
  const create={document:{...d,quoteOnly:true},publication:'published',salesStatus:'open'};
  const saved=await transaction(runtime,db=>savePackage(db,actor,create));
  await assert.rejects(transaction(runtime,db=>savePackage(db,actor,create)));
  const edited=await transaction(runtime,db=>savePackage(db,actor,{...saved,document:{...d,subtitle:{...t,vi:'Chuyến đi'}}}));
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
  assert.equal((await simulatePackage(runtime,preview)).total,890000);
  await assert.rejects(simulatePackage(runtime,{...preview,document:{...commercial,seasons:[...commercial.seasons,...commercial.seasons]}}));
  await assert.rejects(simulatePackage(runtime,{...preview,configuration:{...preview.configuration,upgradeIds:['unknown']}}));
  const offers={...commercial,costVnd:1234567,videos:[{url:'https://youtu.be/abcdefghijk',title:t}],price:sale(16500000,890000),stays:[
    {...opt,key:'romantic'}, {...opt,key:'premium',price:sale(25500000,1390000),services:{spa:'included'}},
    {...opt,key:'signature',price:sale(40500000,2190000),services:{photo:'included',spa:'included',yacht:'included'}},
    {...opt,key:'paused',active:false,price:sale(100,10)}],
    staysDefault:'premium',experiences:[{...commercial.experiences[0],upgradePrice:sale(1650000,90000)},
      {...commercial.experiences[0],upgradeKey:'photo',upgradePrice:sale(2750000,150000)},
      {...commercial.experiences[0],upgradeKey:'yacht',upgradePrice:sale(4050000,220000)}]};
  const testOffer=(stayId:string,currency='KRW')=>simulatePackage(runtime,{document:offers,configuration:{stayId,currency,upgradeIds:['photo']}});
  assert.equal((await testOffer('premium')).total,1540000);
  assert.equal((await testOffer('premium','VND')).total,28250000);
  assert.equal((await testOffer('signature')).total,2190000);
  assert.equal((await testOffer('signature')).upgrades.length,0);
  await assert.rejects(testOffer('paused'));
  const priced=await transaction(runtime,db=>savePackage(db,actor,{...edited,document:commercial}));
  const path='/api/v1/catalog/products/'+priced.slug;
  const detail=await app.inject({url:path});
  assert.deepEqual(detail.json().honeymoon.marketPrices,{KRW:890000,VND:16000000});
  assert.deepEqual(detail.json().price.marketPrices,{KRW:890000,VND:16000000});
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
  const live=await transaction(runtime,db=>savePackage(db,actor,{...priced,document:offers}));
  const reread=await packageRead(runtime,priced.id);
  assert.equal(reread.document.stays[2].services.photo,'included');
  assert.equal(reread.document.costVnd,1234567);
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
  configuration.adults=3;
  await assert.rejects(transaction(pool,db=>snapshotMyTrip(db,myTrip,d.destination,new Date())));
 }finally{await app?.close();await runtime.end();await pool.end();await control.query('DROP DATABASE '+name);await control.query('DROP ROLE '+role);await control.end()}
});
