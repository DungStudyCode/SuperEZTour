import {priceForMarket,tripUnits} from '@superez/contracts/marketplace';

let policy=null,prices=[];
let preference;
try{preference=globalThis.localStorage?.getItem('superez_currency')}catch{}
export function displayCurrency(locale){
 return ['VND','KRW'].includes(preference)?preference:locale==='ko'?'KRW':'VND';
}
export function selectCurrency(value){
 preference=value;
 try{if(value)localStorage.setItem('superez_currency',value);else localStorage.removeItem('superez_currency')}catch{}
}
export async function loadCurrency(){
 try{
  const response=await fetch('/api/v1/catalog/currency',{cache:'no-store',signal:AbortSignal.timeout(5000)});
  if(response.ok){
   const data=await response.json();
   policy=data.policy??null;
   prices=data.prices??[];
  }
 }catch{ /* Retain the original denomination on an unavailable conversion. */ }
}
function offer(id,key){
 const rows=prices.filter(x=>x.id===id);
 if(key)return rows.find(x=>x.packageKey===key);
 return rows.sort((a,b)=>(a.krw??Infinity)-(b.krw??Infinity))[0];
}
export function estimateContext(locale,id,key){
 return {displayCurrency:displayCurrency(locale),rateRevision:policy?.revision??0,marketVersion:offer(id,key)?.version??0};
}
export function convertedItem(item,money,locale){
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
 const rule=offer(id,key);
 const base={currency:currency||'KRW',amount};
 if(target==='KRW'&&previewKrw)return formattedMoney(previewKrw*units,'KRW',locale);
 if(target==='KRW'&&!key&&rule?.packageKey&&rule.krw)return formattedMoney(rule.krw*units,'KRW',locale);
 const result=priceForMarket(base,target,policy,rule,units);
 return formattedMoney(result.amount,result.currency,locale);
}

export function comparablePrice(product,price,target){
 if(!price)return null;
 const rule=offer(product.id);
 if(target==='KRW'&&rule?.krw)return rule.krw;
 const result=priceForMarket(price,target,policy,rule);
 return result.currency===target?result.amount:null;
}
export function filterThreshold(value,target){
 return priceForMarket({currency:'KRW',amount:Number(value)},target,policy).amount;
}
