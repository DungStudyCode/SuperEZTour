import {createHash} from 'node:crypto';
import type {Booking,Transfer} from '../../../../../packages/contracts/booking.d.ts';

// VietQR NAPAS 247 account transfer. All payload fields are ASCII.
const field=(id:string,value:string)=>id+String(value.length).padStart(2,'0')+value;
export function vietQR(bin:string,account:string,amount:number,ref:string){
 const beneficiary=field('00',bin)+field('01',account);
 const merchant=field('00','A000000727')+field('01',beneficiary)+field('02','QRIBFTTA');
 const payload='000201010212'+field('38',merchant)+'5303704'+field('54',String(amount))+'5802VN'+field('62',field('08',ref))+'6304';
 let crc=0xffff;
 for(const char of payload){
  crc^=char.charCodeAt(0)<<8;
  for(let n=0;n<8;n++)crc=((crc<<1)^((crc&0x8000)?0x1021:0))&0xffff;
 }
 return payload+crc.toString(16).toUpperCase().padStart(4,'0');
}

export function transferFor(b:Booking,revision:string,now=Date.now()):Transfer|undefined{
 const balance=b.total-b.paid;
 if(b.report||balance<=0||!['DEPOSIT','CONFIRMED','VOUCHER'].includes(b.status)||
   (b.status==='DEPOSIT'&&b.paid<b.deposit&&!(Date.parse(b.due)>now))||
   !b.items.length||!b.items.every(x=>x.state==='AVAILABLE'||x.state==='BOOKED'||x.state==='HELD'&&Date.parse(x.hold)>now))return;
 const read=(key:string)=>process.env['SUPEREZ_TRANSFER_'+b.currency+'_'+key]?.trim()||'';
 const bank=read('BANK'),holder=read('HOLDER'),account=read('ACCOUNT'),bin=read('BIN');
 if(!bank||!holder||!/^\d{5,19}$/.test(account)||(b.currency==='VND'&&!/^\d{6}$/.test(bin)))return;
 const deposit=b.deposit-b.paid;
 const amounts=deposit>0&&deposit<balance?[deposit,balance]:[balance];
 return {bank,holder,account,options:amounts.map(amount=>{
  const hash=createHash('sha256').update(JSON.stringify([b.id,b.currency,revision,amount,bank,holder,account,bin])).digest('hex');
  const ref='EZ'+hash.slice(0,18).toUpperCase();
  return {amount,ref,qr:b.currency==='VND'?vietQR(bin,account,amount,ref):undefined};
 })};
}
