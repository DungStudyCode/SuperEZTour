import {useRef,useState,useEffect,type FormEvent} from 'react';
import {CalendarDays,Check,FileText,MessageSquare,UserRound,Printer,Clock3,TicketCheck} from 'lucide-react';
import {marketCategories} from '@superez/contracts/marketplace';
import type {Booking,Detail} from '../contracts/booking.d.ts';
import type {Draft} from './Quotation';
import {CustomerQuote} from './CustomerQuote';
import './CustomerBooking.css';

type Props={
 b:Booking;quote:Draft;ko:boolean;version:number;back:()=>void;chat:()=>void;
 busy:boolean;error:boolean;late:boolean;open:boolean;live:boolean;
 submit:(command:string)=>(event:FormEvent<HTMLFormElement>)=>Promise<void>;
 label:(s:string)=>string;history:Detail['history'];
};

export function CustomerBooking({b,quote,ko,version,back,chat,busy,error,late,open,live,submit,label,history}:Props){
 const t=(vi:string,kr:string)=>ko?kr:vi;
 const money=(n:number)=>n.toLocaleString(ko?'ko-KR':'vi-VN')+(b.currency==='KRW'?' ₩':' ₫');
 const date=(s:string,time=false)=>new Intl.DateTimeFormat(ko?'ko-KR':'vi-VN',{
  year:'numeric',month:'2-digit',day:'2-digit',hour:time?'2-digit':undefined,minute:time?'2-digit':undefined,timeZone:'Asia/Ho_Chi_Minh'
 }).format(new Date(s));
 const [panel,show]=useState<'detail'|'payment'|'voucher'>();
 const dialog=useRef<HTMLDialogElement>(null);
 const price=useRef<HTMLElement>(null);
 const party=b.party;
 const completed=b.status==='COMPLETED';
 const voucher=!!b.voucher&&(completed||b.status==='VOUCHER');
 const closed=['EXPIRED','CANCELLED','REQUOTE'].includes(b.status);
 const canPay=!late&&['DEPOSIT','CONFIRMED','VOUCHER'].includes(b.status)&&b.total>b.paid&&!b.report;
 const balance=closed?0:b.total-b.paid;
 const step=completed?4:b.voucher||b.status==='CONFIRMED'?3:b.status==='DEPOSIT'?2:1;
 const warning=closed||b.status==='ISSUE'||b.status==='CANCEL_REQUESTED'||late;
 const status=b.report&&!closed?t('Đang đối soát','입금 확인 중'):late?t('Đã quá hạn cọc','예약금 기한 경과'):
   b.departed&&!completed&&!warning?t('Đang khởi hành','여행 중'):b.status==='CHECKING'?t('Đang kiểm tra dịch vụ','서비스 확인 중'):label(b.status);
 const hint=b.report&&!closed?t('Chúng tôi đã nhận thông báo chuyển khoản. Số tiền đã thu chỉ cập nhật sau khi đối soát.','송금 신고를 받았습니다. 확인 후 결제 금액에 반영됩니다.'):
  warning?b.reason||t('Vui lòng liên hệ tư vấn viên để kiểm tra đơn.','상담원에게 예약 상태를 문의해 주세요.'):
  completed?t('Chuyến đi đã hoàn thành. Cảm ơn bạn đã đồng hành cùng Super EZ Tour.','여행이 완료되었습니다. 함께해 주셔서 감사합니다.'):
  b.status==='CHECKING'?t('Tư vấn viên đang kiểm tra chỗ cho bạn. Bạn chưa cần chuyển tiền.','예약 가능 여부를 확인하고 있습니다. 아직 송금하지 마세요.'):
  b.status==='DEPOSIT'&&b.paid>=b.deposit?t('Đã thu đủ cọc. Đang chờ xác nhận đơn.','예약금 확인 완료. 예약 확정 대기 중입니다.'):
  canPay?t('Kiểm tra số tiền và thông tin chuyển khoản trước khi thanh toán.','송금 전 금액과 계좌 정보를 확인하세요.'):
  voucher?t('Bạn có thể xem và in Voucher của chuyến đi.','바우처를 확인하고 인쇄할 수 있습니다.'):
  t('Đơn của bạn đã được xác nhận.','예약이 확정되었습니다.');
 const lines=quote.lines.map(l=>({...l,from:l.from||l.usage?.time||''}));
 const base=lines[0],plan=quote.plan;
 const first=plan?.start||base?.date;
 const last=base?.end||(plan?.tour&&first&&plan.days>1?new Date(Date.parse(first)+(plan.days-1)*86400000).toISOString().slice(0,10):'');
 const period=[first,last].filter((s,i,a)=>s&&a.indexOf(s)===i).map(s=>date(s)).join(' – ');
 const people=ko?'성인 '+party.adults+'명 · 아동 '+party.children+'명':party.adults+' người lớn · '+party.children+' trẻ em';
 const category=marketCategories.find(x=>x.id===base?.category)?.name[ko?'ko':'vi'];
 const snapshot={...quote,lines,plan:plan?{...plan,adults:party.adults,children:party.children}:plan};
 const payLabel=t('Hướng dẫn chuyển khoản','송금 안내');
 const chatLabel=t('Chat với tư vấn viên','상담원과 채팅');
 const voucherLabel=t('Xem Voucher','바우처 보기');
 const detailLabel=t('Chi tiết đơn','예약 정보');
 const guide=b.guide&&<p><b>{t('Hướng dẫn viên','가이드')}</b><br/>{b.guide.name} · {b.guide.contact}</p>;
 const progress=<div className="cb-steps">{(ko?['예약 요청','확인','결제','준비 완료','완료']:['Đã đặt','Xác nhận','Thanh toán','Sẵn sàng','Hoàn thành']).map((name,i)=>
  <div key={i} className={!closed&&i<=step?'cb-on':''} aria-current={!closed&&i===step?'step':undefined}>
    <span>{!closed&&(i<step||completed)?<Check size={16}/>:i+1}</span>{name}
  </div>)}</div>;
 const notice=<section className={'cq-box cb-notice'+(warning?' cb-warning':'')} role="status">
  <span><CalendarDays size={22}/></span><div><strong>{status}</strong><p>{hint}</p>
  {b.status==='DEPOSIT'&&b.due&&b.paid<b.deposit&&<p>{t('Hạn cọc','예약금 기한')} · {date(b.due,true)} (UTC+7)</p>}
  {b.status==='ISSUE'&&b.items.filter(i=>i.state==='UNAVAILABLE').map(i=><p key={i.id}>{lines[i.line]?.[ko?'ko':'vi']} · {label(i.state)}</p>)}
  {guide}</div></section>;
 const amounts=<div className="qt-total cb-amounts">
  {b.deposit>0&&<div>{t('Tiền cọc','예약금')}<b>{money(b.deposit)}</b></div>}
  <div>{t('Đã thanh toán','결제 금액')}<b>{money(b.paid)}</b></div>
  <div>{t('Còn lại','잔금')}<b>{money(balance)}</b></div>
 </div>;
 const actions=<div className="cb-actions">
  {canPay&&<button className="cb-primary" onClick={()=>show('payment')}>{payLabel}</button>}
  {voucher&&<button className="cb-primary" onClick={()=>show('voucher')}><TicketCheck size={17}/>{voucherLabel}</button>}
  <button className={!canPay&&!voucher?'cb-primary':''} onClick={chat}><MessageSquare size={16}/>{chatLabel}</button>
  <div><button onClick={back}><FileText size={15}/>{t('Báo giá','견적')} V{version}</button>
  <button onClick={()=>show('detail')}><UserRound size={15}/>{detailLabel}</button></div>
 </div>;
 const summary=<aside className="cq-box cq-summary" ref={price}>
  <div className="cq-row"><span>{b.code}</span>{category&&<b>{category}</b>}</div>
  <h3>{t('Tổng tiền chuyến đi','총 여행 금액')}</h3>
  <strong className="cq-amount">{money(b.total)}</strong><p>{people} · {b.currency}</p>
  {amounts}
  {period&&<div className="cb-period"><CalendarDays size={16}/>{period}</div>}
  {base?.from&&<p><Clock3 size={14}/> {base.from} {base.usage?.pickup}</p>}
  {actions}
 </aside>;
 const mobile=<div className="cq-bottom"><strong>{money(b.total)}</strong>
  <button onClick={()=>price.current?.scrollIntoView({block:'start'})}>{t('Xem đơn','예약 보기')}</button></div>;
 useEffect(()=>{
  const el=dialog.current;
  if(!el||!panel)return;
  el.showModal();
  return ()=>el.close();
 },[panel]);
 const errorText=error&&<p role="alert">{t('Không thể cập nhật. Kiểm tra lại thông tin và thời hạn.','내용과 기한을 확인한 후 다시 시도하세요.')}</p>;
 const ticket=<div className="cb-ticket">
  <small>SUPER EZ TOUR · {b.code}</small>
  <h2>{b.title}</h2><p>{period}</p><p>{party.name} · {party.contact}</p><p>{people}</p>
  {guide}
  {voucher&&<p>Voucher · {date(b.voucher!,true)} (UTC+7)</p>}
  {panel==='voucher'&&voucher&&<ul>{lines.map((l,i)=><li key={i}>{l.date&&date(l.date)} {l.from} {l[ko?'ko':'vi']} {l.qty>1?' × '+l.qty:''}</li>)}</ul>}
 </div>;
 return <main className="bk cq cb-detail" data-version={version}>
  <CustomerQuote quote={snapshot} vi={!ko} v={b.currency==='VND'} number={version} status={status} history={null} actions={null}
   bookingView={{progress,notice,summary,mobile,details:errorText}}/>
  {panel&&<dialog ref={dialog} className="cb-dialog" aria-labelledby="cb-heading" data-lenis-prevent
   onCancel={e=>{e.preventDefault();show(undefined)}}>
   <div className="cb-dialog-title"><h2 id="cb-heading">{panel==='payment'?payLabel:panel==='voucher'?'Voucher':detailLabel}</h2>
    <button type="button" onClick={()=>show(undefined)} aria-label={t('Đóng','닫기')}>×</button></div>
   {errorText}
   {panel==='voucher'&&voucher&&<>{ticket}<button className="cb-primary" onClick={()=>window.print()}><Printer size={16}/> PDF</button></>}
   {panel==='payment'&&<>{amounts}
    {canPay?<><p>{t('Nhận thông tin tài khoản từ tư vấn viên trong Chat. Khi chuyển khoản, ghi mã đơn trong nội dung. Sau đó gửi mã giao dịch để đối soát.','채팅에서 송금 계좌를 확인하세요. 예약 번호를 송금 메모에 기재한 후 거래 번호를 보내 주세요.')}</p>
     <strong>{b.code} · {b.currency}</strong>
     <button onClick={()=>{show(undefined);chat()}}>{chatLabel}</button>
     <form onSubmit={submit('REPORT')}>
      <label>{t('Số tiền','금액')} {b.currency}<input type="number" name="amount" required min={1} max={balance} defaultValue={Math.max(0,b.deposit-b.paid)||balance}/></label>
      <label>{t('Mã giao dịch','거래 번호')}<input name="ref" required minLength={3} maxLength={90}/></label>
      <label>{t('Chứng từ · đính kèm vào Chat','입금 증빙 · 채팅에 첨부')}<input name="proof" type="file" accept="application/pdf,image/jpeg,image/png,image/webp"/></label>
      <button className="cb-primary" disabled={busy} data-command="REPORT">{label('REPORT')}</button>
     </form></>:<p role="status">{hint}</p>}
   </>}
   {panel==='detail'&&<>{ticket}
    <p>{[party.members,party.flight,party.arrival&&date(party.arrival,true),party.notes].filter(Boolean).join(' · ')}</p>
    {b.reason&&<p>{b.reason}</p>}
    {open&&<details><summary>{t('Bổ sung thông tin đoàn','추가 정보')}</summary><form onSubmit={submit('PARTY')}>
     {(['members','flight','arrival','notes'] as const).map((key,i)=><label key={key}>{(ko?['일행','항공편','도착','요청']:['Thành viên','Chuyến bay','Giờ đến','Yêu cầu'])[i]}
      <input name={key} type={key==='arrival'?'datetime-local':'text'} defaultValue={key==='arrival'&&party.arrival?new Date(Date.parse(party.arrival)-new Date(Date.parse(party.arrival)).getTimezoneOffset()*60000).toISOString().slice(0,16):party[key]}/></label>)}
     <button disabled={busy}>{t('Lưu','저장')}</button></form></details>}
    {b.report&&<p>{label('REPORT')} · {b.report.ref} · {money(b.report.amount)}</p>}
    {b.payments.map(r=><p key={r.id}>{date(r.at,true)} · {r.ref} · {money(r.amount)}</p>)}
    {live&&<details><summary>{t('Thay đổi và hủy','변경 및 취소')}</summary><form onSubmit={submit('CANCEL_REQUEST')}>
     <label>{t('Lý do','사유')}<input name="reason" required maxLength={300}/></label>
     <button disabled={busy} data-command="CANCEL_REQUEST">{label('CANCEL_REQUEST')}</button></form></details>}
    <details><summary>{t('Lịch sử xử lý','처리 내역')}</summary>{history.map((x,i)=><p key={i}>{date(x.at,true)} · {label(x.kind)}</p>)}</details>
   </>}
  </dialog>}
 </main>;
}
