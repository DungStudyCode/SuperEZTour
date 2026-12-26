import {priceForMarket,tripUnits} from '@superez/contracts/marketplace';

const LEGACY_CURRENCY_KEYS = Object.freeze([
 'superez_currency',
 'superez_display_currency',
 'preferredCurrency',
 'currencyMode',
]);

let policy=null,prices=[];
let currencyStatus='idle';
const currencyListeners=new Set();
let currencyLoadPromise=null;

/**
 * Safely clear deprecated manual currency preferences without touching
 * any financial, booking, transaction, or trip records.
 */
export function clearLegacyCurrencyPreference(){
 for(const storageName of ['localStorage','sessionStorage']){
  try{
   const store=globalThis[storageName];
   if(!store)continue;
   for(const key of LEGACY_CURRENCY_KEYS){
    store.removeItem(key);
   }
  }catch{}
 }
}

// Immediately purge any stale manual currency override on module load.
clearLegacyCurrencyPreference();

const preferenceKey='superez.marketCurrency.v1';
let preference=null;
try{const saved=globalThis.localStorage?.getItem(preferenceKey);if(['KRW','VND'].includes(saved))preference=saved}catch{}
// Editor links open in a dedicated tab. Initial display choices stay in memory.
const location=globalThis.location;
const params=new URLSearchParams(location?.search);
const fromEditor=params.get('view')==='editor'&&/^\/marketplace\/(products|admin-preview)\//.test(location?.pathname??'');
export const editorLanguage=fromEditor&&['vi','ko'].includes(params.get('lang'))?params.get('lang'):null;
if(fromEditor&&['KRW','VND'].includes(params.get('currency')))preference=params.get('currency');
export function getLocaleCurrency(locale){return locale==='ko'?'KRW':'VND'}
export function displayCurrency(locale){return preference??getLocaleCurrency(locale)}
export function selectCurrency(next){
 if(next!==null&&next!=='KRW'&&next!=='VND')return;
 preference=next;
 try{
  if(next===null)globalThis.localStorage?.removeItem(preferenceKey);
  else globalThis.localStorage?.setItem(preferenceKey,next);
 }catch{}
 for(const listener of currencyListeners)listener();
}
export function getCurrencyStatus(){
 return currencyStatus;
}
export function subscribeCurrencyLoaded(listener){
 if(typeof listener!=='function')return()=>{};
 currencyListeners.add(listener);
 return()=>{currencyListeners.delete(listener)};
}
export function loadCurrency(){
 if(currencyLoadPromise)return currencyLoadPromise;
 currencyStatus='loading';
 currencyLoadPromise=(async()=>{
  try{
   const response=await fetch('/api/v1/catalog/currency',{cache:'no-store',signal:AbortSignal.timeout(5000)});
   if(response.ok){
    const data=await response.json();
    policy=data.policy??null;
    prices=data.prices??[];
    currencyStatus=policy?'ready':'unavailable';
    currencyListeners.forEach((cb)=>{try{cb()}catch{}});
   }else{
    currencyStatus='unavailable';
   }
  }catch{
   currencyStatus='unavailable';
   /* Retain the original denomination on an unavailable conversion. */
  }
 })();
 return currencyLoadPromise;
}
function offer(id,key,target="KRW"){
 const rows=prices.filter(x=>x.id===id);
 if(key)return rows.find(x=>x.packageKey===key);
 const field=target==='KRW'?'krw':'vnd';
 return rows.sort((a,b)=>(a[field]??Infinity)-(b[field]??Infinity))[0];
}
export function estimateContext(locale,id,key){
 return {displayCurrency:displayCurrency(locale),rateRevision:policy?.revision??0,marketVersion:offer(id,key)?.version??0};
}
export function convertedItem(item,money,locale){
 if(item.configuration?.tierCounts||item.configuration?.stayId)return money;
 const units=item.categoryId==='private-tours'?money.units??1:tripUnits(item);
 return priceForMarket(money,displayCurrency(locale),policy,offer(item.productId,item.categoryId==='golf'?item.configuration.packageId:''),units);
}
export function formattedMoney(amount,currency,locale){
 if(currency==='KRW')return new Intl.NumberFormat('ko-KR',{maximumFractionDigits:0}).format(amount)+'원';
 if(currency==='VND')return new Intl.NumberFormat('vi-VN').format(amount)+' ₫';
 return new Intl.NumberFormat(locale==='ko'?'ko-KR':'vi-VN',{style:'currency',currency}).format(amount);
}
export function moneyText(amount,currency,locale,units=1,id,key,previewKrw){
 const target=displayCurrency(locale);
 const rule=offer(id,key,target);
 const base={currency,amount};
 if(rule?.vnd && target==='VND')return formattedMoney(rule.vnd*units,'VND',locale);
 if(rule?.vnd && target==='KRW' && rule.krw)return formattedMoney(rule.krw*units,'KRW',locale);
 if(target==='KRW'&&previewKrw)return formattedMoney(previewKrw*units,'KRW',locale);
 if(target==='KRW'&&!key&&rule?.packageKey&&rule.krw)return formattedMoney(rule.krw*units,'KRW',locale);
 if(!currency)return '—';
 const result=priceForMarket(base,target,policy,rule,units);
 return formattedMoney(result.amount,result.currency,locale);
}

export function comparablePrice(product,price,target){
 if(!price)return null;
 if(price.marketPrices?.[target]!=null)return price.marketPrices[target];
 const rule=offer(product.id,undefined,target);
 if(target==='VND'&&rule?.vnd)return rule.vnd;
 if(target==='KRW'&&rule?.krw)return rule.krw;
 const result=priceForMarket(price,target,policy,rule);
 return result.currency===target?result.amount:null;
}
export function filterThreshold(value,target){
 return priceForMarket({currency:'KRW',amount:Number(value)},target,policy).amount;
}
