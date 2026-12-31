import test from 'node:test';
import assert from 'node:assert/strict';
import {myTrips} from './myTrips.js';
import {marketCategories} from '../../../../../packages/contracts/marketplace.js';

const ref='ref',lead={ref,date:'2026-12-30',days:4};
const quote={ref,state:'SENT',version:2};
const booking={ref,version:2,total:100,paid:0,balance:100,status:'DEPOSIT'};

test('a lead remains a single record after revisions, including requotes',()=>{
 const first=myTrips([lead])[0];
 assert.equal(first.action,'/consultation/chat#ref');
 assert.equal(first.finish,'2027-01-02');
 const old={...booking,version:1,status:'REQUOTE'};
 const rows=myTrips([lead],[quote,{...quote,version:1}],[old]);
 assert.equal(rows.length,1);
 assert.equal(rows[0].action,'/quotations/ref-v2');
 assert.equal(myTrips([lead],[quote],[booking,old])[0].action,'/bookings/ref-v2/payment');
});
test('all categories follow actual money and booking state, never a transfer report',()=>{
 assert.equal(marketCategories.length,10);
 for(const {id} of marketCategories){
  const get=fields=>myTrips([lead],[quote],[{...booking,categories:[id],...fields}])[0];
  assert.equal(get({}).step,2);
  assert.equal(get({reported:true}).action,'/bookings/ref-v2');
  assert.equal(get({paid:30,balance:70}).step,3);
  assert.equal(get({status:'VOUCHER',paid:100,balance:0}).action,'/bookings/ref-v2#voucher');
  assert.equal(get({status:'VOUCHER',departed:'2026-12-30'}).step,5);
  assert.equal(get({status:'COMPLETED'}).step,6);
  assert.equal(get({status:'CANCELLED'}).step,7);
 }
});
test('service end dates, missing dates and old records',()=>{
 assert.equal(myTrips([], [{...quote,date:'2027-02-28',lastDate:'2027-03-02'}])[0].nights,2);
 assert.equal(myTrips([],[],[booking])[0].nights,null);
 assert.equal(myTrips([],[],[]).length,0);
});

test('quote follow-up keeps the conversation, original document and group',()=>{
 for(const state of ['CHANGE_REQUESTED','EXPIRED']){
  const [row]=myTrips([lead],[{...quote,state}]);
  assert.equal(row.group,1);
  assert.equal(row.action,row.chat);
  assert.equal(row.detail,'/quotations/ref-v2');
 }
 assert.equal(myTrips([lead],[{...quote,state:'ACCEPTED'}])[0].group,2);
 assert.equal(myTrips([lead],[quote],[{...booking,status:'VOUCHER',paid:30,balance:70}])[0].step,4);
});
