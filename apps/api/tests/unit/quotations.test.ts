import test from 'node:test';
import assert from 'node:assert/strict';
import {calculateQuote} from '../../src/modules/leads/quotations.ts';

const line={vi:'Dịch vụ',ko:'서비스',qty:2,vnd:500000,krw:30000,extraK:2000,extraV:30000,costK:10000,costV:300000,supplier:'private'};
const draft={expires:'2099-12-31',lines:[line],totalK:1,totalV:1,discountV:10000,discountK:1000,note:'internal'};

test('computes the two currencies independently and projects customer fields',()=>{
 const {snapshot,internal}=calculateQuote(draft,true,true);
 assert.equal(snapshot.totalV,1020000);
 assert.equal(snapshot.totalK,61000);
 assert.equal(internal?.profitV,720000);
 assert.equal(internal?.profitK,51000);
 assert.doesNotMatch(JSON.stringify(snapshot),/supplier|cost|internal|profit/);
 assert.equal(calculateQuote(draft,true,false).internal,undefined);
});
test('incomplete drafts cannot be published',()=>{
 const empty={...draft,expires:'',lines:[],discountK:0,discountV:0};
 assert.doesNotThrow(()=>calculateQuote(empty,false,false));
 for(const q of [empty,{...draft,expires:'2022-01-01'},{...draft,expires:'2099-02-31'},{...draft,discountV:2000000}])
  assert.throws(()=>calculateQuote(q,true,false));
});
test('rejects invalid units, overflow, reversed dates and unsafe media paths',()=>{
 for(const patch of [{qty:0},{qty:1.2},{vnd:0},{krw:-1},{extraK:1e15},{date:'2030-01-02',end:'2030-01-01'},{image:'https://example.org/'},{image:'/assets/../admin'}])
  assert.throws(()=>calculateQuote({...draft,lines:[{...line,...patch}]},true,false));
});
