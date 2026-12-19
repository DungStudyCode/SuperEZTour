import {test} from 'node:test';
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
import {testConfig} from '../fixtures/setup.ts';

test('Honeymoon isolated catalog, revisions, CRM and replay',async()=>{
 const connection={host:'127.0.0.1',port:55436,user:'honeymoon_test',database:'postgres'};
 const control=new pg.Pool(connection);
 const {rows:[server]}=await control.query("SELECT current_user AS usr,current_setting('data_directory') AS dir");
 assert.equal(server.usr,connection.user);
 assert.equal(resolve(server.dir).toLowerCase(),resolve(import.meta.dirname,'../../../../.local/honeymoon01/db').toLowerCase());
 const name='hm_'+randomUUID().replaceAll('-',''),role='sez_it_'+name.slice(3,19)+'_runtime';
 await control.query('CREATE DATABASE '+name);
 await control.query('CREATE ROLE '+role+' LOGIN');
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
  const create={document:d,publication:'published',salesStatus:'open'};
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
  configuration.adults=3;
  await assert.rejects(transaction(pool,db=>snapshotMyTrip(db,myTrip,d.destination,new Date())));
 }finally{await app?.close();await runtime.end();await pool.end();await control.query('DROP DATABASE '+name);await control.query('DROP ROLE '+role);await control.end()}
});
