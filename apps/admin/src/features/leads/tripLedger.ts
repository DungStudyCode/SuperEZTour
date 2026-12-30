import type {BookingRow,Payment} from '../../../../../packages/contracts/booking.d.ts';
import type {Lead} from '../../api/types';

export type Trip=Lead&{quote?:string;date?:string;updated:string};
export type Ledger={bookings:BookingRow[];trips:Trip[]};
export const dead=(b:BookingRow)=>['REQUOTE','CANCELLED','EXPIRED'].includes(b.status);
export function stage(l:Trip,b?:BookingRow){
 if(!b)return l.status==='CLOSED'||l.quote==='CANCELLED'?7:l.quote||l.status==='QUOTED'?2:1;
 if(dead(b))return 7;
 if(b.status==='COMPLETED')return 6;
 if(b.departed)return 5;
 return ['CONFIRMED','VOUCHER'].includes(b.status)?4:3;
}
export type Entry={b:BookingRow;at:string;amount:number;deposit:number;tx?:Payment;kind:'deposit'|'rest'|'partial'|'full'|'reverse'|'debt'|'revenue'};
export const day=(iso:string)=>iso?new Date(Date.parse(iso)+7*3600000).toISOString().slice(0,10):'';
export const sum=(entries:Entry[])=>entries.reduce((s,x)=>s+x.amount,0);

export function ledger(books:BookingRow[],unit:string,from='',until=''){
 const cash:Entry[]=[],deposits:Entry[]=[],debt:Entry[]=[],revenue:Entry[]=[];
 const inside=(at:string)=>!!at&&(!from||day(at)>=from)&&(!until||day(at)<=until);
 for(const b of books){
  if(b.currency!==unit)continue;
  let paid=0,full=false;
  const allocated=(value:number)=>Math.min(b.deposit||0,Math.max(0,value));
  for(const tx of b.transactions||[]){
   const next=paid+tx.amount;
   if(!paid&&next===b.total)full=true;
   const deposit=full?0:allocated(next)-allocated(paid);
   if(!next)full=false;
   const entry:Entry={b,tx,amount:tx.amount,at:tx.at,deposit,
    kind:tx.reverse?'reverse':next===b.total?paid?'rest':'full':deposit===tx.amount?'deposit':'partial'};
   if(inside(tx.at)){
    cash.push(entry);
    if(deposit)deposits.push({...entry,amount:deposit,kind:deposit<0?'reverse':'deposit'});
   }
   paid=next;
  }
  if(dead(b))continue;
  if(b.balance>0)debt.push({b,at:b.due||b.updated,kind:'debt',amount:b.balance,deposit:0});
  if(b.status==='COMPLETED'&&b.completedAt&&inside(b.completedAt))revenue.push({b,at:b.completedAt,kind:'revenue',amount:b.total,deposit:0});
 }
 return [cash,deposits,debt,revenue].map(rows=>rows.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)));
}
