import test from 'node:test';
import {marketCategories} from '../../../../packages/contracts/marketplace.js';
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

test('catalog itinerary keeps included activities out of independent totals and dates follow departure',()=>{
 const plan={tour:true,start:'2099-01-31',days:3,deposit:20,bundle:true,adults:2,children:1,destination:{vi:"A",ko:"B",supplier:"private"}};
 const base={...line,productId:'tour',revision:'1',day:0};
 const activity={...line,day:1,billing:'included',from:'09:00',to:'10:00'};
 const q={...draft,plan,lines:[base,activity,{...activity,from:'10:00',to:'11:00',billing:'free'}]};
 const {snapshot}=calculateQuote(q,true,true);
 assert.equal(snapshot.lines[1].date,'2099-02-01');
 assert.equal(snapshot.lines[0].end,'2099-02-02');
 assert.equal(snapshot.totalV,1020000);
 assert.equal(snapshot.totalK,61000);
 assert.equal(snapshot.plan?.balanceV,816000);
 assert.equal(snapshot.plan?.balanceK,48800);
 assert.equal(snapshot.plan?.children,1);
 assert.deepEqual(snapshot.plan?.destination,{vi:"A",ko:"B"});
 assert.equal(snapshot.plan?.depositV,204000);
 assert.equal(snapshot.plan?.depositK,12200);
 assert.throws(()=>calculateQuote({...q,lines:[base,activity,activity]},true,true));
 assert.throws(()=>calculateQuote({...q,lines:[line]},true,true));
 assert.throws(()=>calculateQuote({...q,plan:{...plan,deposit:101}},true,true));
});

test('service and mixed My Trip quotes retain all registry categories without requiring a tour schedule',()=>{
 const plan={tour:false,days:1,start:'',bundle:false,deposit:15,balanceV:1,excluded:{vi:'A',ko:'B',supplier:'private'}};
 const lines=marketCategories.map(({id})=>({...line,category:id,productId:id,revision:'1'}));
 for(const items of [...lines.map(l=>[l]),lines]){
  const {snapshot}=calculateQuote({...draft,plan,lines:items},true,true);
  assert.deepEqual(snapshot.lines.map(x=>x.category),items.map(x=>x.category));
  assert.equal(snapshot.plan?.balanceV,snapshot.totalV-Math.round(snapshot.totalV*0.15));
  assert.doesNotMatch(JSON.stringify(snapshot),/supplier|costK|profit|internal/);
 }
});

test('single settlement currency supports negotiated quotes without ages or inactive prices',()=>{
 for(const currency of ['KRW','VND']){
  const active=currency==='VND'?'vnd':'krw',other=active==='vnd'?'krw':'vnd';
  const item={...line,mode:'manual',manualK:22,manualV:33,[other]:undefined,usage:{supplier:'private',children:'1'}};
  const request={...draft,currency,plan:{tour:false,deposit:20,children:1,adults:2},lines:[item,{...item,billing:'included'}]};
  const {snapshot}=calculateQuote(request,true,false);
  assert.equal(snapshot.lines[1].sumV+snapshot.lines[1].sumK,0);
  assert.equal(snapshot.totalV,currency==='VND'?1020000:0);
  assert.equal(snapshot.totalK,currency==='KRW'?61000:0);
  assert.doesNotMatch(JSON.stringify(snapshot),/supplier|manualK|manualV|costK|profit|internal/);
  assert.throws(()=>calculateQuote({...request,lines:[{...item,[active]:0}]},true,false));
  assert.throws(()=>calculateQuote({...request,currency:'USD'},true,false));
 }
});
