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

test('display currency uses locale defaults and supports a separate market choice',async()=>{
 const {displayCurrency,selectCurrency,clearLegacyCurrencyPreference,loadCurrency,moneyText,formattedMoney,comparablePrice}=await import('../displayCurrency.js');
 const original=globalThis.fetch;
 const originalLS=globalThis.localStorage;
 const store=new Map([['superez_currency','VND'],['preferredCurrency','KRW'],['currencyMode','manual']]);
 globalThis.localStorage={
  getItem:k=>store.has(k)?store.get(k):null,
  setItem:(k,v)=>store.set(k,String(v)),
  removeItem:k=>store.delete(k),
 };
 try {
  globalThis.fetch=async()=>({ok:true,json:async()=>({policy:{rate:20,step:100,revision:1},
   prices:[{id:'tour',packageKey:'',krw:31000,vnd:500000,amount:500000}]})});
  clearLegacyCurrencyPreference();
  assert.equal(store.has('superez_currency'),false);
  assert.equal(store.has('preferredCurrency'),false);
  assert.equal(store.has('currencyMode'),false);

  // Even if legacy key is injected later, locale remains the sole source of truth.
  store.set('superez_currency','VND');
  assert.equal(displayCurrency('ko'),'KRW');
  store.set('superez_currency','KRW');
  assert.equal(displayCurrency('vi'),'VND');

  selectCurrency('VND');
  assert.equal(displayCurrency('ko'),'VND');
  selectCurrency('KRW');
  assert.equal(displayCurrency('vi'),'KRW');
  selectCurrency(null);
  assert.equal(displayCurrency('vi'),'VND');

  await loadCurrency();
  assert.equal(moneyText(500000,'VND','ko',1,'tour'),formattedMoney(31000,'KRW','ko'));
  assert.equal(moneyText(31000,'KRW','vi',1,'tour'),formattedMoney(500000,'VND','vi'));
  assert.equal(comparablePrice({id:'tour'},{amount:500000,currency:'VND'},displayCurrency('vi')),500000);
  assert.equal(comparablePrice({id:'tour'},{amount:500000,currency:'VND'},displayCurrency('ko')),31000);
 } finally {
  globalThis.fetch=original;
  globalThis.localStorage=originalLS;
 }
});
