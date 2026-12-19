import {validateSale} from '../../src/modules/catalog/currency.ts';
import assert from 'node:assert/strict';
import test from 'node:test';
import {snapshotMyTrip} from '../../src/modules/leads/my-trip.ts';
import {marketRows} from '../../src/modules/catalog/market-prices.ts';
import {salePrices,priceForMarket} from '@superez/contracts/marketplace';

const policy={revision:2,rate:18.88,step:100};
const row={id:'round',categoryId:'golf',packageKey:'course',amount:3450000,currency:'VND',method:'manual',manualKrw:198000,version:3,cost:1};
const product={slug:'round',revision:9,content:[{heading:{vi:'golf-travel-v1'},body:{vi:JSON.stringify({facts:{holes:18},packages:[{key:'course',price:{amount:row.amount,currency:'VND',status:'REFERENCE_QUOTE',unit:'PER_GOLFER'},title:{ko:'코스',vi:'Sân'}}]})}}]};
const db={query:async (sql:string)=>({rows:[sql.includes('currency_policy')?policy:sql.includes('market_prices')?row:product]})};
test('public projections omit finance, normalize manual KRW and preserve base VND',async()=>{
 const [offer]=await marketRows(db as never,policy);
 assert.equal('cost' in offer,false);
 assert.equal('manualKrw' in offer,false);
 const money={amount:6900000,currency:'VND'};
 for(const rate of [12,20]){
  assert.deepEqual(priceForMarket(money,'KRW',{...policy,rate},offer,2),{currency:'KRW',amount:396000});
  assert.deepEqual(priceForMarket(money,'VND',{...policy,rate},offer,2),money);
 }
});
test('snapshot selection is independent of language and rejects stale manual prices',async()=>{
 const item={itemId:'item',productId:'round',categoryId:'golf',destinationId:'da-nang',configuration:{kind:'golf',packageId:'course',players:2,serviceDate:'2027-03-11',holes:18,preferredTimeWindow:'morning',notes:''},quantity:1,observedProductRevision:9,estimate:{currency:'VND',amount:6900000,pricingRevision:9,rateRevision:2,displayCurrency:'KRW' as const,marketVersion:3}};
 const run=()=>snapshotMyTrip(db as never,{tripId:'trip',items:[item],destinationIds:['da-nang'],requestKind:'SERVICES'},'da-nang',new Date('2026-12-13'),'/marketplace/products/round','vi');
 const snapshot=(await run()).items[0].priceSnapshot;
 assert.equal(snapshot?.amount,396000);
 assert.equal(snapshot?.method,'manual');
 assert.equal(snapshot?.baseAmount,6900000);
 assert.equal(snapshot?.marketVersion,3);
 item.estimate.marketVersion=1;await assert.rejects(run());
 item.estimate.marketVersion=3;item.estimate.amount=1;await assert.rejects(run());
});
test('manual markets, one-sided rates, zero fees and invalid prices',()=>{
 const manual={method:'manual' as const,amount:1000000,manualKrw:55500};
 for(const rate of [17,21]){
   assert.deepEqual(salePrices(manual,{...policy,rate}),{VND:1000000,KRW:55500});
 }
 const reverse=validateSale({...manual,method:'automatic',source:'KRW',amount:1},policy,'price');
 assert.equal(reverse.amount,1047840);
 assert.equal(salePrices(reverse,{...policy,rate:20}).VND,1110000);
 const forward=validateSale({...manual,method:'automatic',source:'VND'},policy,'price');
 assert.equal(salePrices(forward,policy).KRW,53000);
 assert.equal(forward.manualKrw,null);
 assert.deepEqual(salePrices({...manual,amount:0,manualKrw:0},null),{KRW:0,VND:0});
 for(const input of [{...manual,amount:-1},{...manual,manualKrw:2.5},{...manual,source:'USD'},
    {...manual,manualKrw:2147483648},{...manual,amount:null}]){
   assert.throws(()=>validateSale(input,policy,'price'));
 }
 assert.throws(()=>validateSale({...manual,method:'automatic'},null,'price'));
});
