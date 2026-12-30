import test from 'node:test';
import assert from 'node:assert/strict';
import {createTripReader} from './tripCenterRead.js';
const active=()=>true;
test('modern gateway uses only the aggregate request',async()=>{
  const data={quotes:[],bookings:[]};
  const read=createTripReader(async body=>{assert.equal(body.action,'trips');return data});
  assert.equal(await read(active,true),data);
});
test('legacy gateway: use authorized conversation refs and never include drafts',async()=>{
  const calls=[];
  const read=createTripReader(async ({action,ref})=>{
    calls.push(action);
    if(action==='trips')throw {status:422};
    if(action==='list')return {items:[{ref:'owned'}]};
    if(action==='bookings')return {bookings:[]};
    assert.equal(ref,'owned');
    return {quotations:{draft:{note:'private'},versions:[{version:1,state:'SENT',snapshot:{title:'Trip',totalV:45,lines:[]}}]}};
  });
  const result=await read(active,true);
  assert.equal(result.quotes[0].totalV,45);
  assert.deepEqual(result.quotes[0].history,[1]);
  assert.equal(JSON.stringify(result).includes('private'),false);
  await read(active,false);
  assert.deepEqual(calls,['trips','list','bookings','quotes','list','bookings']);
});
test('permissions and transport failures never trigger legacy reads',async()=>{
  for(const status of [401,403,500,503]){
    const calls=[];
    await assert.rejects(createTripReader(async body=>{calls.push(body.action);throw {status}})(active,true));
    assert.deepEqual(calls,['trips']);
  }
});
