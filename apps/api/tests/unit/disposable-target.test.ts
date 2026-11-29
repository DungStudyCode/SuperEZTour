import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Pool, PoolClient } from 'pg';
import { assertLive, cleanupAdminFixtures, cleanupSql, guardedUrl, registration, roleFor } from '../support/database-target-guard.ts';

const execution='0123456789abcdef';
const record={execution,database:'superez_it_03_3b_'+execution,oid:'101',created:Date.now(),registration:execution.repeat(2)};
const env={SUPEREZ_DISPOSABLE_MODE:'true',SUPEREZ_EXECUTION_ID:execution};
const url='postgresql://'+roleFor(record,'runtime')+':synthetic@127.0.0.1:55432/'+record.database;
test('disposable static target guard rejects unsafe configuration',async()=>{
  assert.equal(guardedUrl(url,record,'runtime',env),url);
  for (const target of [undefined,'invalid', url.replace('127.0.0.1','example.invalid'),
    url.replace('55432','55431'),url.replace(record.database,'superez_lead_dev'),
    url.replace(record.database,'superez_lead_test'),url.replace(record.database,'random'),
    url.replace('_runtime','_cleanup'),url+'?options=x',url+'#x']) {
    assert.throws(()=>guardedUrl(target,record,'runtime',env));
  }
  assert.throws(()=>guardedUrl(url,record,'runtime',{}));
  assert.throws(()=>guardedUrl(url,{...record,created:0},'runtime',env));
  assert.throws(()=>guardedUrl(url,{...record,registration:''},'runtime',env));
  assert.throws(()=>guardedUrl(url,record,'cleanup',env));
  if(!process.env.SUPEREZ_DISPOSABLE_REGISTRATION) await assert.rejects(registration());
});
test('live identity guard denies mismatched cluster, OID, role and privilege',()=>{
  const role=roleFor(record,'runtime');
  const live={db:record.database,role,session_role:role,oid:record.oid,marker:record.registration,addr:'127.0.0.1',port:'55432',version:'17.12',start:'100',super:false,create_role:false,create_db:false,replication:false,bypass:false};
  assert.doesNotThrow(()=>assertLive(live,record,'runtime','100'));
  for(const patch of [{start:'200'},{oid:'102'},{marker:'bad'},{role:'postgres'},{session_role:'postgres'},{super:true},{bypass:true}]) {
    assert.throws(()=>assertLive({...live,...patch},record,'runtime','100'));
  }
});
test('cleanup rejects unknown table and blocks execution through an unverified connection',async()=>{
  assert.throws(()=>cleanupSql(['superez_leads.leads']));
  const statements:string[]=[];
  const fake={query:async(sql:string)=>{statements.push(sql);return {rows:[{}]};},release(){}} as unknown as PoolClient;
  await assert.rejects(cleanupAdminFixtures({connect:async()=>fake} as unknown as Pool,record));
  assert.ok(statements.every(q=>!q.startsWith('TRUNCATE')&&!q.startsWith('DELETE')));
});
