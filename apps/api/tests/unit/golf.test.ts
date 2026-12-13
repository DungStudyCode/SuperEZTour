import test from 'node:test';
import assert from 'node:assert/strict';
import {readCourse,estimateGolf} from '../../src/modules/catalog/golf.ts';
import {normalizeConfiguration} from '@superez/contracts/my-trip';

test('Golf estimates require a published package, positive integer players and a reference price',()=>{
  const section=(amount:number)=>[{heading:{vi:'golf-travel-v1'},body:{vi:JSON.stringify({packages:[{key:'round',price:{amount,currency:'VND',unit:'PER_GOLFER',status:'REFERENCE_QUOTE'}}]})}}];
  const course=readCourse(section(500));
  assert.deepEqual(estimateGolf(course,'round',4,2),{amount:2000,currency:'VND',pricingRevision:2});
  for(const count of [0,-1,1.2,1000,'2'])assert.throws(()=>estimateGolf(course,'round',count,2));
  assert.throws(()=>estimateGolf(course,'other',2,2));
  assert.throws(()=>readCourse(section(0)));
});
test('Golf selection never accepts a vehicle or arbitrary time window',()=>{
  const cfg={kind:'golf',players:2,packageId:'round',preferredTimeWindow:'morning',notes:'호텔'};
  assert.equal(normalizeConfiguration('golf',cfg)?.notes,'호텔');
  assert.equal(normalizeConfiguration('golf',{...cfg,vehicle:'bus'}),null);
  assert.equal(normalizeConfiguration('golf',{...cfg,preferredTimeWindow:'12:00'}),null);
});
