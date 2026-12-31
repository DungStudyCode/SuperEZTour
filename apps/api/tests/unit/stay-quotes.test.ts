import assert from 'node:assert/strict';
import test from 'node:test';
import {bindCustomerOrigin} from '../../src/modules/customer/security.ts';
import Fastify from 'fastify';
import type { Pool } from 'pg';
import { registerCatalogRoutes } from '../../src/modules/catalog/routes.ts';
import { registerStayQuotes } from '../../src/modules/leads/stay-quotes.ts';
import { readPublishedAccommodation } from '../../src/modules/admin/catalog-drafts.ts';

test('stay inquiry is origin bound, consent required and success requires a CRM receipt', async () => {
  const app=Fastify();
  let calls=0;
  const reference='SEZ-'+'1'.repeat(32);
  const cookie='__Host-superez-customer='+'a'.repeat(43);
  app.addHook('onRequest',async request=>bindCustomerOrigin(request,'https://localhost:3443'));
  const accounts={connect:async()=>({release(){},query:async(sql:string)=>({
    rows:sql.includes('superez_customer.sessions')?[{id:'customer',status:'active'}]:[]
  })})} as unknown as Pool;
  let linked=0;
  registerStayQuotes(app,{connect:async()=>({
    release(){},
    query:async(sql:string)=>sql.includes('request_stay_quote')?{rows:[{reference:++calls===1?reference:null}]}:
      sql.includes('SELECT l.id')?{rows:[{id:'lead'}],rowCount:1}:
      sql.includes('INSERT INTO superez_customer.consultations')?{rowCount:++linked}:{rows:[]}
  })} as unknown as Pool,new Set(['https://localhost:3443','https://superez.site']),accounts);
  const payload={name:'Guest',email:'test@example.invalid',adults:2,children:0,roomId:null,notes:'',
    locale:'vi',version:'stay-quote-v1',consent:true,attempt:'00000000-0000-4000-8000-000000000001'};
  const send=(origin:string,body=payload,session=cookie)=>app.inject({method:'POST',url:'/api/v1/catalog/products/resort/stay-quote',headers:{origin,cookie:session},payload:body});
  try {
    assert.ok((await send('https://example.invalid')).statusCode>=400);
    assert.ok((await send('https://superez.site',{...payload,consent:false})).statusCode>=400);
    assert.equal((await send('https://localhost:3443',payload,'')).statusCode,401);
    assert.equal(calls,0);
    const response=await send('https://localhost:3443');
    assert.equal(response.json().reference,reference);
    assert.equal(response.headers['set-cookie'],undefined);
    assert.equal(linked,1);
    assert.ok((await send('https://localhost:3443')).statusCode>=400);
    assert.equal(calls,2);
  } finally { await app.close(); }
});

test('public stay details exclude draft rooms, hidden rooms and private fields',async()=>{
  const db={query:async()=>({rows:[{profile:{supplierName:'private'},rooms:[{status:'hidden'},{status:'draft'}],sales_status:'inquiry'}]})};
  const result=await readPublishedAccommodation(db as unknown as Pool,'example');
  assert.deepEqual(result?.rooms,[]);
  assert.equal(JSON.stringify(result).includes('private'),false);
});

test('incomplete and reversed stay dates cannot reach storage',async()=>{
  const app=Fastify();
  let calls=0;
  registerStayQuotes(app,{query:async()=>{calls++;return {rows:[]}}} as unknown as Pool,new Set(['https://localhost:3443']));
  try{
    for(const checkOut of [undefined,'2027-01-01','2027-01-02','2027-02-30']){
      const response=await app.inject({url:'/api/v1/catalog/products/resort/stay-quote',method:'POST',
        headers:{origin:'https://localhost:3443'},payload:{name:'Guest',email:'qa@example.invalid',adults:2,children:0,roomId:null,
        notes:'',locale:'ko',version:'stay-quote-v1',consent:true,attempt:'00000000-0000-4000-8000-000000000003',checkIn:'2027-01-02',checkOut}});
      assert.ok(response.statusCode>=400);
    }
    assert.equal(calls,0);
  }finally{await app.close()}
});

test('the isolated HTTPS gateway is available only when configured for catalog inquiry tests', async () => {
  const origin = 'https://localhost:3444';
  for (const testOrigin of [undefined, origin]) {
    const app = Fastify();
    registerCatalogRoutes(app, {} as Pool, false, testOrigin);
    try {
      const base = await app.listen({host: '127.0.0.1', port: 0});
      for (const channel of ['stay', 'daily', 'golf']) {
        // An empty body stops at schema validation, before any database operation.
        const response = await fetch(base + '/api/v1/catalog/products/resort/' + channel + '-quote', {
          method: 'POST', headers: {origin, 'content-type': 'application/json'}, body: '{}'
        });
        const result = await response.json() as {message: string};
        if (testOrigin) assert.equal(response.status, 400, result.message);
        else assert.equal(result.message, 'INVALID_ORIGIN');
      }
    } finally {
      await app.close();
    }
  }
});
