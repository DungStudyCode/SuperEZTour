import {transferFor} from '../../src/modules/leads/bookingTransfer.ts';
import test from 'node:test';
import assert from 'node:assert/strict';
import {transition} from '../../src/modules/leads/bookings.ts';
import type {Booking} from '../../../../packages/contracts/booking.d.ts';

const quote={totalV:1000001,totalK:71000,expires:'2030-01-01',lines:[{category:'spa'},{category:'golf'}]};
const now=Date.parse('2029-12-01'),due=new Date(now+3600000).toISOString();
function step(old:Booking|undefined,command:string,d={},staff=true,finance=true,at=now):Booking{
 return transition(old,{},quote,2,command,d,staff,finance,at);
}
function start(){
 return step(undefined,'CREATE',{name:'Guest',contact:'Guest',currency:'VND',adults:2,children:0,total:1},false);
}
function ready(){
 let b=start();
 for(const x of b.items)b=step(b,'ITEM',{item:x.id,state:'BOOKED',supplier:'Hotel',reference:'ABC'});
 return step(b,'DEPOSIT',{percent:20,due});
}
test('all required services must be available beyond the deposit deadline',()=>{
 let b=start();assert.equal(b.total,1000001);
 assert.throws(()=>step(b,'DEPOSIT',{due,amount:10}));
 for(const x of b.items)b=step(b,'ITEM',{item:x.id,state:'HELD',hold:due,supplier:'Hotel',reference:'abc'});
 assert.throws(()=>step(b,'DEPOSIT',{due,amount:10}));
 const issue=step(b,'ITEM',{item:b.items[0].id,state:'UNAVAILABLE',supplier:'Hotel'});
 assert.equal(issue.status,'ISSUE');
 assert.equal(step(issue,'REQUOTE',{reason:'Change'}).status,'REQUOTE');
 assert.throws(()=>step(b,'CREATE',{},false));
});
test('customer report is not money, partial payments and immutable adjustments',()=>{
 let b=ready();assert.equal(b.deposit,200001);
 b=step(b,'REPORT',{amount:100000,ref:'TX01'},false);
 assert.equal(b.paid,0);assert.throws(()=>step(b,'CONFIRM'));
 assert.throws(()=>step(b,'RECEIVE',{amount:100000,ref:'TX01'},false));
 assert.throws(()=>step(b,'RECEIVE',{amount:100000,ref:'TX01'},true,false));
 b=step(b,'RECEIVE',{amount:100000,ref:'TX01'});
 assert.throws(()=>step(b,'CONFIRM'));
 assert.throws(()=>step(b,'RECEIVE',{amount:b.total,ref:'TX02'}));
 b=step(b,'RECEIVE',{amount:100001,ref:'TX02'});
 b=step(step(step(b,'CONFIRM'),'GUIDE',{skip:'yes'}),'VOUCHER');assert.ok(b.voucher);
 const adjustment={reverse:b.payments[0].id,reason:'Error',ref:'REV1'};
 const updated=step(b,'REVERSE',adjustment);
 assert.equal(updated.paid,100001);assert.equal(updated.payments.length,3);assert.equal(b.payments.length,2);
 assert.throws(()=>step(updated,'REVERSE',adjustment));
});
test('late payments and cancellation requests block confirmation',()=>{
 const b=ready();
 assert.throws(()=>step(b,'REPORT',{amount:1,ref:'TX01'},false,false,Date.parse(due)));
 assert.equal(step(b,'EXPIRE',{},true,true,Date.parse(due)).status,'EXPIRED');
 const c=step(b,'CANCEL_REQUEST',{reason:'cancel'},false);
 assert.throws(()=>step(c,'RECEIVE',{amount:1,ref:'TX01'}));
 assert.equal(step(c,'CANCEL',{reason:'agreed'}).status,'CANCELLED');
});

test('fixed deposits, duplicate adjustments and access rules',()=>{
 const base=start();
 const heldUntil=new Date(now+7200000).toISOString();
 let b=base;
 for(const x of base.items)b=step(b,'ITEM',{item:x.id,state:'HELD',hold:heldUntil,supplier:'Hotel',reference:'H'});
 assert.throws(()=>step(b,'DEPOSIT',{due,amount:1,percent:20}));
 b=step(b,'DEPOSIT',{due,amount:12345});
 assert.equal(b.deposit,12345);
 b=step(b,'RECEIVE',{ref:'BANK-1',amount:12345});
 assert.throws(()=>step(b,'CONFIRM'));
 assert.throws(()=>step(b,'REQUOTE',{reason:'change'}));
 assert.throws(()=>step(b,'CANCEL',{reason:'change'}));
 assert.throws(()=>step(b,'RECEIVE',{ref:'BANK-2',amount:12345},true,true,Date.parse(heldUntil)));
 assert.equal(base.items[0].state,'CHECKING');
});

test('booking retains item identity, settlement currency and original quote revision',()=>{
 const original={...quote,lines:[{category:'golf',revision:'14',productId:'golf-1'}]};
 const b=transition(undefined,{},original,2,'CREATE',{currency:'KRW',adults:2,children:1,name:'Guest',contact:'Test'},false,false,now);
 original.lines[0].revision='15';
 assert.equal(b.items[0].revision,'14');
 assert.equal(b.items[0].productId,'golf-1');
 assert.equal(b.total,71000);
 assert.equal(b.version,2);
 assert.throws(()=>transition(undefined,{},original,2,'CREATE',{currency:'KRW',adults:2,children:1,name:'Guest',contact:'Test'},false,false,Date.parse('2031-01-01')));
});

test('settlement does not close travel and completion respects the last checkout',()=>{
 let b=ready();
 b=step(b,'RECEIVE',{amount:b.deposit,ref:'DEP'});
 b=step(step(step(b,'CONFIRM'),'GUIDE',{skip:'yes'}),'VOUCHER');
 assert.throws(()=>step(b,'COMPLETE'));
 b=step(b,'RECEIVE',{amount:b.total-b.paid,ref:'REST'});
 assert.equal(b.status,'VOUCHER');
 const itinerary={...quote,lines:[{category:'spa'},{category:'golf',date:'2029-12-01',end:'2029-12-04'}]};
 b=step(b,'DEPART');
 const finish=(at:number)=>transition(b,{},itinerary,2,'COMPLETE',{},true,true,at);
 assert.throws(()=>finish(now));
 b=finish(Date.parse('2029-12-05'));
 assert.equal(b.status,'COMPLETED');
 assert.throws(()=>step(b,'CANCEL',{reason:'late'}));
 assert.throws(()=>step(b,'REVERSE',{reverse:b.payments[0].id,ref:'REV',reason:'late'}));
});

test('a pending transfer must be resolved before expiry or cancellation',()=>{
 let b=step(ready(),'REPORT',{ref:'WAIT',amount:1000},false);
 const late=Date.parse(due)+1;
 assert.throws(()=>step(b,'EXPIRE',{},true,true,late));
 assert.throws(()=>step(b,'CANCEL',{reason:'cancel'}));
 assert.throws(()=>step(b,'RECEIVE',{ref:'WAIT',amount:1000},true,true,late));
 b=step(b,'REJECT',{reason:'not received'},true,true,late);
 assert.equal(step(b,'EXPIRE',{},true,true,late).status,'EXPIRED');
 assert.equal(b.payments.length,0);
});

test('a reversed deposit invalidates the voucher but reversing only the balance does not',()=>{
 let b=ready();
 assert.throws(()=>step(b,'RECEIVE',{ref:'DEP',amount:b.deposit},true,false));
 b=step(b,'RECEIVE',{ref:'DEP',amount:b.deposit});
 b=step(step(step(b,'CONFIRM'),'GUIDE',{skip:'yes'}),'VOUCHER');
 b=step(b,'RECEIVE',{ref:'REST',amount:b.total-b.paid});
 const reverse=(index:number)=>step(b,'REVERSE',{ref:'REV-'+index,reason:'correction',reverse:b.payments[index].id});
 b=reverse(1);
 assert.equal(b.status,'VOUCHER');
 assert.ok(b.voucher);
 assert.throws(()=>reverse(1));
 assert.throws(()=>reverse(2));
 b=reverse(0);
 assert.equal(b.status,'DEPOSIT');
 assert.equal(b.voucher,undefined);
 assert.equal(b.payments.reduce((sum,p)=>sum+p.amount,0),0);
 assert.equal(b.paid,0);
});

test('guide is independent of sales assignment and requires settled deposit and service confirmation',()=>{
 let b=ready();
 const guide={guide:'Guide',contact:'Contact'};
 assert.throws(()=>step(b,'GUIDE',guide));
 b=step(step(b,'RECEIVE',{amount:b.deposit,ref:'DEP'}),'CONFIRM');
 assert.throws(()=>step(b,'VOUCHER'));
 assert.throws(()=>step(b,'GUIDE',guide,false));
 b=step(b,'GUIDE',guide);
 assert.equal(b.guide?.name,guide.guide);
 b=step(step(b,'VOUCHER'),'DEPART');
 assert.ok(b.departed);
 assert.throws(()=>step(b,'DEPART'));
});

test('supplementing party details cannot change settlement, identity or services',()=>{
 const original=start();
 const input={members:'Family',notes:'Pickup',total:0,paid:1,contact:'changed'};
 assert.throws(()=>step(original,'PARTY',input,true));
 const updated=step(original,'PARTY',input,false);
 assert.equal(updated.party.notes,input.notes);
 assert.equal(updated.party.contact,original.party.contact);
 assert.equal(updated.total,original.total);
 assert.equal(updated.paid,0);
 assert.deepEqual(updated.items,original.items);
 assert.throws(()=>step(updated,'PARTY',{arrival:'bad date'},false));
 assert.throws(()=>step(ready(),'PARTY',input,false));
});

test('a negotiated single-currency quote cannot change currency or confirm inventory on acceptance',()=>{
 const q={...quote,currency:'VND',totalK:0};
 const create=(currency:string)=>transition(undefined,{},q,1,'CREATE',{name:'Guest',contact:'Guest',adults:2,children:1,currency},false,false,now);
 assert.throws(()=>create('KRW'));
 const b=create('VND');
 assert.equal(b.total,q.totalV);
 assert.equal(b.paid,0);
 assert.ok(b.items.every(i=>i.state==='CHECKING'));
 assert.throws(()=>transition(b,{},q,1,'ITEM',{item:b.items[0].id,state:'BOOKED'},true,true,now));
});

test('customer transfer is bound to the booking, receiver, amount and revision',t=>{
 const b=ready();
 const env={BANK:'Isolated',BIN:'000000',HOLDER:'TEST',ACCOUNT:'0000000000'};
 for(const [key,value] of Object.entries(env)){
  const name='SUPEREZ_TRANSFER_VND_'+key,old=process.env[name];
  t.after(()=>{if(old===undefined)delete process.env[name];else process.env[name]=old});
  process.env[name]=value;
 }
 const options=transferFor(b,'first',now)!.options;
 assert.deepEqual(options.map(x=>x.amount),[200001,1000001]);
 assert.notEqual(options[0].ref,options[1].ref);
 assert.ok(options[0].qr?.includes('5406200001'));
 assert.ok(options[0].qr?.includes(options[0].ref));
 assert.notEqual(transferFor(ready(),'first',now)?.options[0].ref,options[0].ref);
 assert.notEqual(transferFor(b,'next',now)?.options[0].ref,options[0].ref);
 assert.equal(transferFor(start(),'first',now),undefined);
 assert.equal(transferFor(b,'first',now+3600001),undefined);
 const pending=step(b,'REPORT',options[0],false);
 assert.equal(pending.paid,0);
 assert.equal(transferFor(pending,'second',now),undefined);
 assert.throws(()=>step(pending,'REJECT',{reason:'mismatch'},true,false));
 assert.throws(()=>step(pending,'RECEIVE',options[1]));
 const paid=step(pending,'RECEIVE',options[0]);
 assert.deepEqual(transferFor(paid,'third',now)?.options.map(x=>x.amount),[800000]);
 delete process.env.SUPEREZ_TRANSFER_VND_BIN;
 assert.equal(transferFor(b,'first',now),undefined);
});

test('KRW uses its own configured manual account without a VND QR',t=>{
 const b={...ready(),currency:'KRW' as const};
 for(const [k,v] of Object.entries({BANK:'Isolated',ACCOUNT:'0000000000',HOLDER:'TEST'})){
  const key='SUPEREZ_TRANSFER_KRW_'+k,old=process.env[key];
  t.after(()=>{if(old===undefined)delete process.env[key];else process.env[key]=old});
  process.env[key]=v;
 }
 const instructions=transferFor(b,'first',now)!;
 assert.equal(instructions.options[0].qr,undefined);
 assert.equal(instructions.options[0].amount,b.deposit);
 delete process.env.SUPEREZ_TRANSFER_KRW_ACCOUNT;
 assert.equal(transferFor(b,'first',now),undefined);
});

test('approved meeting details, optional guide and revocation after deposit reversal',()=>{
 const initial=ready();
 const paid=step(initial,'RECEIVE',{amount:initial.deposit,ref:'LIFE01'});
 const confirmed=step(paid,'CONFIRM');
 const data={guide:'Guide',contact:'Contact',kakao:'guide1',photo:'/media/guide.webp',phone:'+84 123456789',meetingTime:'08:00',place:'Lobby',vehicle:'Bus',meetingNote:'Bring ticket'};
 assert.throws(()=>step(confirmed,'GUIDE',{...data,photo:'https://external.example/guide.jpg'}));
 assert.throws(()=>step(confirmed,'GUIDE',{...data,meetingTime:'25:30'}));
 const assigned=step(confirmed,'GUIDE',data);
 assert.equal(assigned.meeting?.time,'08:00');
 assert.equal(assigned.guide?.kakao,'guide1');
 const skipped=step(assigned,'GUIDE',{skip:'yes',place:'Gate'});
 assert.equal(skipped.guide,undefined);
 assert.equal(skipped.meeting?.place,'Gate');
 const reversed=step(assigned,'REVERSE',{reverse:paid.payments[0].id,ref:'REV01',reason:'Correction'});
 assert.equal(reversed.meeting,undefined);
 assert.equal(reversed.guide,undefined);
});
