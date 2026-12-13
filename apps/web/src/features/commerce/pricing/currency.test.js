import test from 'node:test';
import assert from 'node:assert/strict';
import {displayMoney} from '@superez/contracts/marketplace';
test('reference currency rounds each payable unit before multiplication',()=>{
 for(const step of [1,10,100,1000]){
  const policy={revision:1,rate:18.88,step};
  const unit=displayMoney(3450000,'VND','ko',policy);
  assert.equal(unit.amount,Math.round(3450000/18.88/step)*step);
  assert.equal(unit.currency,'KRW');
  assert.deepEqual(displayMoney(3450000*3,'VND','ko',policy,3),{amount:unit.amount*3,currency:'KRW'});
  assert.equal(displayMoney(3450000,'VND','vi',policy).amount,3450000);
  assert.equal(displayMoney(100000,'KRW','vi',policy).amount,1888000);
 }
});
test('missing policy and unsupported currencies never relabel a price',()=>{
 assert.deepEqual(displayMoney(5,'VND','ko',null),{amount:5,currency:'VND'});
 assert.deepEqual(displayMoney(400,'USD','vi',{rate:18.88,step:1}),{amount:400,currency:'USD'});
});
