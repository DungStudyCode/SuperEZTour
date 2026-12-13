import {displayMoney,tripUnits} from '@superez/contracts/marketplace';

let policy=null;
export async function loadCurrency(){
 try{
  const response=await fetch('/api/v1/catalog/currency',{cache:'no-store',signal:AbortSignal.timeout(3500)});
  if(response.ok)policy=(await response.json()).policy??null;
 }catch{ /* Keep the original denomination when the rate cannot be verified. */ }
}
export const rateRevision=()=>policy?.revision??0;
export const convertedItem=(item,money,locale)=>displayMoney(money.amount,money.currency,locale,policy,tripUnits(item));
export function moneyText(amount,currency,locale,units=1){
 const result=displayMoney(amount,currency||'KRW',locale,policy,units);
 return new Intl.NumberFormat(locale==='ko'?'ko-KR':'vi-VN',{style:'currency',currency:result.currency,
  ...(result.currency==='KRW'?{maximumFractionDigits:0}:{})}).format(result.amount);
}
