import test from 'node:test';
import assert from 'node:assert/strict';
import {tripUrl,resolveTrip,pending,needsPayment,quoteState} from './tripCenterModel.js';
const ref='SEZ-'+'A'.repeat(32);
const q={ref,version:2,history:[2,1],state:'SENT',expires:'2027-01-01'};
test('Trip links preserve the exact version and reject missing records',()=>{
  const id=tripUrl(ref,1).split('/').pop();
  assert.equal(resolveTrip(id,[q],[],false).version,1);
  assert.equal(resolveTrip(id,[],[],false),null);
  assert.equal(resolveTrip(id,[q],[{ref,version:2}],true),null);
  assert.equal(resolveTrip(id,[q],[{ref,version:1}],true).version,1);
  assert.equal(resolveTrip(ref+'-v3',[q],[],false),null);
  assert.equal(tripUrl(ref,2,true),'/bookings/'+ref+'-v2');
});
test('Pending quote badges expire at the same instant as CustomerQuote',()=>{
  const end=Date.parse('2027-01-01T16:59:59Z');
  assert.ok(pending(quoteState(q,end-1)));
  assert.ok(!pending(quoteState(q,end)));
  assert.ok(pending('VIEWED'));
  for (const state of ['ACCEPTED','CANCELLED']) assert.equal(quoteState({...q,state},end),state);
});
test('Deposit badges exclude paid, reported, overdue and closed bookings',()=>{
  const b={status:'DEPOSIT',deposit:500,paid:100};
  assert.ok(needsPayment(b));
  for (const field of [{paid:500},{reported:true},{overdue:true},{status:'COMPLETED'}])
    assert.ok(!needsPayment({...b,...field}));
});
