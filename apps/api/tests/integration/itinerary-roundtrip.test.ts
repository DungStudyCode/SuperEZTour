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
  const d=dailyFixture();
  d.gallery=ids.map(id=>({...d.gallery[0],id}));
  Object.assign(d.dailyTour.itinerary[0],{endTime:'10:00',extraAssetIds:ids.slice(1)});
  const result=(await request(admin+'daily-tours',{publication:'draft',salesStatus:'inquiry',document:d})).json();
  const daily=(await request(admin+'daily-tours/'+result.id)).json().document.dailyTour.itinerary[0];
  assert.equal(daily.endTime,'10:00');
  assert.deepEqual([daily.assetId,...daily.extraAssetIds],ids);
 }finally{
  await app?.close();if(!pool.ended)await pool.end();
  await control.query('DROP DATABASE '+database);
  await control.end();
 }
});
