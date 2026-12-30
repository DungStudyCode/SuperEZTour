import test from 'node:test';
import assert from 'node:assert/strict';
import {ledger,sum,day} from '../src/features/leads/tripLedger.ts';

const at='2026-12-30T18:00:00Z';
function booking(amounts:number[],status='DEPOSIT',currency='VND'){
 const paid=amounts.reduce((s,n)=>s+n,0);
 return {currency,total:100,deposit:30,balance:100-paid,paid,status,completedAt:at,
 transactions:amounts.map(amount=>({at,amount,reverse:amount<0?'original':undefined}))} as Parameters<typeof ledger>[0][number];
}
test('currency separation, partial receipt, outstanding balance and completed revenue',()=>{
 const books=[booking([10,20,70],'COMPLETED'),booking([15]),booking([100],'CONFIRMED','KRW')];
 assert.deepEqual(ledger(books,'VND').map(sum),[115,45,85,100]);
 assert.deepEqual(ledger(books,'KRW').map(sum),[100,0,0,0]);
 assert.equal(day(at),'2026-12-31');
 assert.deepEqual(ledger(books,'VND','','2026-12-30').map(sum),[0,0,85,0]);
});
test('reversal offsets cash and deposit, cancelled booking contributes no debt or revenue',()=>{
 assert.deepEqual(ledger([booking([30,-30],'CANCELLED')],'VND').map(sum),[0,0,0,0]);
 assert.deepEqual(ledger([booking([100,-100,30])],'VND').map(sum),[30,30,70,0]);
});
