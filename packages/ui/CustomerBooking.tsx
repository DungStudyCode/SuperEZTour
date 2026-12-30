import {readPreview} from './paymentPreview';
import {useRef,useState,useEffect,type FormEvent} from 'react';
import {CalendarDays,Check,MessageSquare,Printer,Clock3} from 'lucide-react';
import {marketCategories} from '@superez/contracts/marketplace';
import type {Booking,Detail} from '../contracts/booking.d.ts';
import type {Draft} from './Quotation';
import {CustomerQuote} from './CustomerQuote';
import './CustomerBooking.css';
import {CustomerPayment} from './CustomerPayment';

type Props={
 rebook:(op:string,content:string)=>Promise<void>;
 transfer?:Detail['transfer'];payment?:boolean;pay?:()=>void;
 b:Booking;quote:Draft;ko:boolean;version:number;back:()=>void;chat:()=>void;
 busy:boolean;error:boolean;late:boolean;open:boolean;live:boolean;
 submit:(command:string)=>(event:FormEvent<HTMLFormElement>)=>Promise<void>;
 label:(s:string)=>string;history:Detail['history'];
};

export function CustomerBooking({rebook,transfer,payment,pay,b,quote,ko,version,back,chat,busy,error,late,open,live,submit,label,history}:Props){
 const t=(vi:string,kr:string)=>ko?kr:vi;
 const money=(n:number)=>n.toLocaleString(ko?'ko-KR':'vi-VN')+(b.currency==='KRW'?' ₩':' ₫');
 const date=(s:string,time=false)=>new Intl.DateTimeFormat(ko?'ko-KR':'vi-VN',{
  year:'numeric',month:'2-digit',day:'2-digit',hour:time?'2-digit':undefined,minute:time?'2-digit':undefined,timeZone:'Asia/Ho_Chi_Minh'
 }).format(new Date(s));
 const [panel,show]=useState<'detail'|'guide'|'voucher'>();
 const dialog=useRef<HTMLDialogElement>(null);
 const party=b.party;
 const completed=b.status==='COMPLETED';
 const voucher=!!b.voucher&&(completed||b.status==='VOUCHER');
 const closed=['EXPIRED','CANCELLED','REQUOTE'].includes(b.status);
 const ready=b.items.length>0&&b.items.every(x=>x.state==='BOOKED'||x.state==='AVAILABLE'||(x.state==='HELD'&&Date.parse(x.hold)>Date.now()));
 const canPay=ready&&!late&&['DEPOSIT','CONFIRMED','VOUCHER'].includes(b.status)&&b.total>b.paid&&!b.report;
 const confirmed=['CONFIRMED','VOUCHER','COMPLETED'].includes(b.status);
 const underway=!!b.departed&&confirmed&&!completed;
 const localDay=()=>new Date(Date.now()+7*3600000).toISOString().slice(0,10);
 const [today,setToday]=useState(localDay);
 useEffect(()=>{
  if(!underway)return;
  setToday(localDay());
  const timer=setInterval(()=>setToday(localDay()),60000);
  return ()=>clearInterval(timer);
 },[underway]);
 const [request,setRequest]=useState<'idle'|'sending'|'sent'|'failed'>('idle');
 const requestId=useRef('');
 async function again(){
  const content=t('Tôi muốn đặt lại chuyến đi ','여행 재예약을 요청합니다. ')+b.code+' · '+b.title;
  if(request==='sending'||request==='sent'||!confirm(content+'\n'+t('Gửi yêu cầu qua Chat?','채팅으로 요청을 보낼까요?')))return;
  requestId.current||=crypto.randomUUID();
  setRequest('sending');
  try{await rebook(requestId.current,content);setRequest('sent')}
  catch{setRequest('failed')}
 }
 const simulated=import.meta.env.DEV&&!payment&&!closed&&!confirmed&&!b.paid&&!b.report?readPreview(b).reduce((sum,r)=>sum+r.amount,0):0;
 const displayedPaid=b.paid+simulated;
 const balance=closed?0:b.total-displayedPaid;
 const previewLabel=import.meta.env.DEV&&simulated>0
  ?balance?t('Mô phỏng · Đã đặt cọc','모의 결제 · 예약금 결제 완료'):t('Mô phỏng · Đã thanh toán đủ','모의 결제 · 전액 결제 완료')
  :'';
 const step=completed?4:confirmed?3:b.status==='DEPOSIT'||previewLabel?2:1;
 const warning=closed||b.status==='ISSUE'||b.status==='CANCEL_REQUESTED'||late;
 const status=completed?t('Hoàn thành','여행 완료'):underway?t('Đang diễn ra','여행 중'):confirmed?t('Sẵn sàng','준비 완료'):b.report&&!closed?t('Đang đối soát','입금 확인 중'):late?t('Đã quá hạn cọc','예약금 기한 경과'):
   b.status==='DEPOSIT'&&b.paid>=b.deposit?t('Chờ xác nhận dịch vụ','서비스 확정 대기'):
   b.status==='CHECKING'?t('Đang kiểm tra dịch vụ','서비스 확인 중'):label(b.status);
 const hint=b.report&&!closed?t('Chúng tôi đã nhận thông báo chuyển khoản. Số tiền đã thu chỉ cập nhật sau khi đối soát.','송금 신고를 받았습니다. 확인 후 결제 금액에 반영됩니다.'):
  warning?b.reason||t('Vui lòng liên hệ tư vấn viên để kiểm tra đơn.','상담원에게 예약 상태를 문의해 주세요.'):
  completed?t('Chuyến đi đã hoàn thành. Cảm ơn bạn đã đồng hành cùng Super EZ Tour.','여행이 완료되었습니다. 함께해 주셔서 감사합니다.'):
  underway?t('Chúc bạn có một hành trình tuyệt vời!','즐거운 여행 되세요!'):
  confirmed?(voucher?t('Phiếu chuyến đi đã sẵn sàng.','여행 바우처가 준비되었습니다.'):t('Dịch vụ đã được xác nhận.','서비스 예약이 확정되었습니다.')):
  b.paid===b.total?t('Đã thanh toán đủ. Đang chờ xác nhận dịch vụ.','결제가 완료되었습니다. 서비스 확정을 기다리고 있습니다.'):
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
 const payLabel=t('Thanh toán','결제');
 const chatLabel=t('Chat với tư vấn viên','상담원과 채팅');
 const detailLabel=t('Quản lý đặt dịch vụ','예약 관리');
 const guideLabel=t('Thông tin HDV','가이드 정보');
 const g=confirmed&&!b.guideSkipped?b.guide:undefined;
 const meeting=confirmed?b.meeting:undefined;
 const pickup=lines.find(l=>l.usage?.pickup);
 const place=meeting?.place||(confirmed?pickup?.usage?.hotel||pickup?.usage?.pickup:'');
 const time=meeting?.time||(confirmed?pickup?.from:'');
 const guide=<>
  {g&&<div className="cb-person">{g.photo&&<img src={g.photo} alt="" onError={e=>e.currentTarget.hidden=true}/>}
   <div><b>{guideLabel} · {g.name}</b>
    {g.contact!==g.phone&&g.contact!==g.kakao&&<p>{g.contact}</p>}
    {g.phone&&<p><a href={'tel:'+g.phone.replace(/[^+0-9]/g,'')}>{g.phone}</a></p>}
    {g.kakao&&<p>KakaoTalk · {g.kakao}</p>}</div></div>}
  {(time||place)&&<p><b>{t('Đón khách','픽업')}</b> · {[time&&time+' (UTC+7)',place].filter(Boolean).join(' · ')}</p>}
  {meeting?.vehicle&&<p><b>{t('Xe','차량')}</b> · {meeting.vehicle}</p>}
  {meeting?.note&&<p><b>{t('Lưu ý','안내')}</b> · {meeting.note}</p>}
 </>;
 const ticketLabel=t('Xem Voucher','바우처 보기');
 const settled=b.paid===b.total;
 const review=()=>document.querySelector('.cb-detail .cq-row h2')?.scrollIntoView({block:'center'});
 const progress=<div className="cb-steps">{(ko?['예약 요청','확인','결제','준비 완료','완료']:['Đã đặt','Xác nhận','Thanh toán','Sẵn sàng','Hoàn thành']).map((name,i)=>
  <div key={i} className={!closed&&i<=step?'cb-on':''} aria-current={!closed&&i===step?'step':undefined}>
    <span>{!closed&&(i<step||completed||(i===2&&previewLabel&&!balance))?<Check size={16}/>:i+1}</span>{import.meta.env.DEV&&i===2&&previewLabel?t('Thanh toán (mô phỏng)','모의 결제'):name}
  </div>)}</div>;
 const notice=<section className={'cq-box cb-notice'+(warning?' cb-warning':'')} role="status">
  <span><CalendarDays size={22}/></span><div><strong>{previewLabel||status}</strong><p>{previewLabel?status+' · '+t('Không thu tiền thật.','실제 청구 없음.'):hint}</p>
  {b.status==='DEPOSIT'&&b.due&&displayedPaid<b.deposit&&<p>{t('Hạn cọc','예약금 기한')} · {date(b.due,true)} (UTC+7)</p>}
  {b.status==='ISSUE'&&b.items.filter(i=>i.state==='UNAVAILABLE').map(i=><p key={i.id}>{lines[i.line]?.[ko?'ko':'vi']} · {label(i.state)}</p>)}
  {confirmed&&<p>{settled?t('Đã thanh toán đủ','결제 완료'):t('Còn lại ','잔액 ')+money(b.total-b.paid)}</p>}
  {guide}
  {confirmed&&b.report&&<p>{t('Đang đối soát','입금 확인 중')} · {money(b.report.amount)}</p>}
  {voucher&&(!settled||completed)&&<button type="button" onClick={()=>show('voucher')}>{ticketLabel}</button>}
  {completed&&<><p>{period} · {people} · {money(b.total)}</p>
   <details><summary>{t('Lịch sử thanh toán','결제 내역')}</summary>
    {b.payments.map(r=><p key={r.id}>{date(r.at,true)} · {r.reverse?t('Đảo giao dịch','결제 취소'):t('Đã thu','수납')} · {money(r.amount)}</p>)}
   </details>
   <button type="button" disabled={request==='sending'||request==='sent'} onClick={again}>{request==='sent'?t('Đã gửi yêu cầu','요청 전송 완료'):request==='failed'?t('Gửi lại yêu cầu','다시 보내기'):t('Yêu cầu đặt lại','재예약 요청')}</button></>}
  </div></section>;
 const amounts=<div className="qt-total cb-amounts">
  {b.deposit>0&&<div>{t('Tiền cọc','예약금')}<b>{money(b.deposit)}</b></div>}
  <div>{previewLabel?t('Đã thanh toán (mô phỏng)','결제 금액 (모의)'):t('Đã thanh toán','결제 금액')}<b>{money(displayedPaid)}</b></div>
  <div>{t('Còn lại','잔금')}<b>{money(balance)}</b></div>
 </div>;
 const primary=completed||closed?<button type="button" className="cb-primary" onClick={review}>{t('Xem lại chuyến đi','여행 다시 보기')}</button>:
  settled||b.report||b.status==='CANCEL_REQUESTED'?<button type="button" className="cb-primary" onClick={()=>show(voucher?'voucher':'detail')}>{voucher?ticketLabel:t('Xem chi tiết','상세 보기')}</button>:
  <button type="button" className="cb-primary" onClick={pay}>{b.paid?t("Thanh toán còn lại","잔금 결제"):payLabel}</button>;
 const actions=<div className="cb-actions">
  {primary}
  <button type="button" onClick={chat}><MessageSquare size={16}/>{chatLabel}</button>
 </div>;
 const summary=<aside className="cq-box cq-summary">
  <div className="cq-row"><span>{b.code}</span>{category&&<b>{category}</b>}</div>
  <h3>{t('Tổng tiền chuyến đi','총 여행 금액')}</h3>
  <strong className="cq-amount">{money(b.total)}</strong><p>{people} · {b.currency}</p>
  {amounts}
  {period&&<div className="cb-period"><CalendarDays size={16}/>{period}</div>}
  {!place&&base?.from&&<p><Clock3 size={14}/> {base.from} {base.usage?.pickup}</p>}
  {actions}
 </aside>;
 const mobile=<div className="cq-bottom"><strong>{money(b.total)}</strong>
  {primary}
  <button className="cb-chat" onClick={chat} aria-label={chatLabel}><MessageSquare size={18}/></button></div>;
 useEffect(()=>{
  const el=dialog.current;
  if(!el||!panel)return;
  el.showModal();
  return ()=>el.close();
 },[panel]);
 const errorText=error&&<p role="alert">{t('Không thể cập nhật. Kiểm tra lại thông tin và thời hạn.','내용과 기한을 확인한 후 다시 시도하세요.')}</p>;
 useEffect(()=>{
  if(payment)return;
  if(location.hash==='#voucher'&&voucher)show('voucher');
  if(location.hash==='#itinerary'){
   const frame=requestAnimationFrame(()=>document.querySelector('.cb-detail .cq-row h2')?.scrollIntoView({block:'center'}));
   return ()=>cancelAnimationFrame(frame);
  }
 },[payment,voucher]);
 const ticket=<div className="cb-ticket">
  <small>SUPER EZ TOUR · {b.code}</small>
  <h2>{b.title}</h2><p>{period}</p><p>{party.name} · {party.contact}</p><p>{people}</p>
  {guide}
  {voucher&&<p>Voucher · {date(b.voucher!,true)} (UTC+7)</p>}
  {panel==='voucher'&&voucher&&<ul>{lines.map((l,i)=><li key={i}>{l.date&&date(l.date)} {l.from} {l[ko?'ko':'vi']} {l.qty>1?' × '+l.qty:''}</li>)}</ul>}
 </div>;
 if(payment)return <CustomerPayment {...{b,transfer,ko,back,chat,busy,error,submit,period,people,money,status,hint,canPay,history}}
  title={base?.[ko?'ko':'vi']||b.title} image={lines.find(l=>l.image)?.image} />;
 return <main className="bk cq cb-detail" data-version={version}>
  <CustomerQuote quote={snapshot} vi={!ko} v={b.currency==='VND'} number={version} status={status} history={null} actions={null}
   bookingView={{today:underway?today:undefined,progress,notice,summary,mobile,details:errorText}}/>
  {panel&&<dialog ref={dialog} className="cb-dialog" aria-labelledby="cb-heading" data-lenis-prevent
   onCancel={e=>{e.preventDefault();show(undefined)}}>
   <div className="cb-dialog-title"><h2 id="cb-heading">{panel==='guide'?guideLabel:panel==='voucher'?'Voucher':detailLabel}</h2>
    <button type="button" onClick={()=>show(undefined)} aria-label={t('Đóng','닫기')}>×</button></div>
   {errorText}
   {panel==='voucher'&&voucher&&<>{ticket}<button className="cb-primary" onClick={()=>window.print()}><Printer size={16}/> {t('In / Lưu PDF','인쇄 / PDF 저장')}</button></>}
   {panel==='guide'&&guide}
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
