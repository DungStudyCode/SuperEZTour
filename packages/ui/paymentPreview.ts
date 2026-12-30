import type {Booking} from '../contracts/booking.d.ts';

export type Receipt={method:number;amount:number;kind:'deposit'|'full'|'rest'};
const key=(b:Booking)=>'sez.payment-preview:'+b.id;
const snapshot=(b:Booking)=>JSON.stringify([b.version,b.currency,b.total,b.deposit,b.paid,b.payments.map(p=>p.id)]);

export function readPreview(b:Booking):Receipt[]{
 if(!import.meta.env.DEV||!['localhost','127.0.0.1','[::1]'].includes(location.hostname))return [];
 try{
  const saved=JSON.parse(sessionStorage.getItem(key(b))||'null');
  if(saved?.snapshot!==snapshot(b)||!Array.isArray(saved.receipts)||saved.receipts.length>2)return [];
  let paid=b.paid;
  for(const r of saved.receipts){
   const expected=r.kind==='deposit'?b.deposit-paid:b.total-paid;
   if(![0,1,2].includes(r.method)||!['deposit','full','rest'].includes(r.kind)||
      r.amount!==expected||expected<=0||expected>b.total-paid)return [];
   paid+=expected;
  }
  return saved.receipts;
 }catch{return []}
}

export function savePreview(b:Booking,receipts:Receipt[]){
 try{
  if(receipts.length)sessionStorage.setItem(key(b),JSON.stringify({snapshot:snapshot(b),receipts}));
  else sessionStorage.removeItem(key(b));
  return true;
 }catch{return false}
}
