import {lazy,Suspense,useEffect,useRef,useState,type FormEvent} from 'react';
import {CalendarDays,Check,ChevronLeft,Copy,Download,Maximize,MessageSquare,Users,X,Clock3} from 'lucide-react';
import {QRCodeCanvas} from 'qrcode.react';
import type {Booking,Detail} from '../contracts/booking.d.ts';
import './CustomerPayment.css';

export type PaymentProps={
 b:Booking;transfer:Detail['transfer'];ko:boolean;back:()=>void;chat:()=>void;busy:boolean;error:boolean;
 submit:(command:string)=>(event:FormEvent<HTMLFormElement>)=>Promise<void>;
 period:string;people:string;money:(n:number)=>string;status:string;hint:string;canPay:boolean;
 history:Detail['history'];title:string;image?:string;
};
const LocalPayment=import.meta.env.DEV?lazy(()=>import('./LocalPayment')):null;

export function CustomerPayment(props:PaymentProps){
 if(LocalPayment&&['localhost','127.0.0.1','[::1]'].includes(location.hostname)){
  const {b,ko,back,chat,period,people,title,image}=props;
  return <Suspense fallback={null}><LocalPayment key={[b.id,b.currency,b.total,b.paid,b.deposit].join(':')}
    {...{b,ko,back,chat,period,people,title,image}}/></Suspense>;
 }
 return <ManualPayment {...props}/>;
}

function ManualPayment({b,transfer,ko,back,chat,busy,error,submit,period,people,money,status,hint,canPay,history,title,image}:PaymentProps){
 const t=(vi:string,kr:string)=>ko?kr:vi;
 const [choice,choose]=useState(''),[modal,open]=useState(''),[copied,copy]=useState('');
 const [badImage,hide]=useState(false);
 const canvas=useRef<HTMLCanvasElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const balance=['EXPIRED','CANCELLED','REQUOTE'].includes(b.status)?0:b.total-b.paid,options=transfer?.options||[];
 const deadline=Math.min(b.status==='DEPOSIT'&&b.paid<b.deposit?Date.parse(b.due):Infinity,
  ...b.items.map(x=>x.state==='HELD'?Date.parse(x.hold):Infinity));
 const [now,tick]=useState(Date.now);
 useEffect(()=>{
  if(!Number.isFinite(deadline)||deadline<=now)return;
  const timer=setTimeout(()=>tick(Date.now()),Math.min(2147483647,deadline-now));
  return()=>clearTimeout(timer);
 },[deadline,now]);
 const expired=deadline<=now;
 const target=canPay&&!expired&&!error?(options.find(o=>o.ref===choice)||options[0]):undefined;
 const split=options.length===2;
 const ref=target?.ref;
 const deposit=target&&target.amount<balance;
 const pending=!!b.report,settled=b.total===b.paid;
 const rejected=history[0]?.kind==='REJECT';
 const full=t('Thanh toán toàn bộ','전액 결제'),part=t('Đặt cọc','예약금');
 const amountLabel=deposit?t('Tiền cọc cần chuyển','송금할 예약금'):t('Số tiền cần chuyển','송금할 금액');
 const report=t('Tôi đã chuyển khoản','송금 완료');
 const close=t('Đóng','닫기');
 useEffect(()=>{
  const el=dialog.current;
  if(!el||!modal||!ref)return;
  el.showModal();return ()=>el.close();
 },[modal,ref]);
 useEffect(()=>{open('');copy('')},[ref,error]);
 useEffect(()=>{if(copied){const timer=setTimeout(()=>copy(''),2000);return()=>clearTimeout(timer)}},[copied]);
 const row=(label:string,value:string,raw?:string)=><div className="pay-field"><div><small>{label}</small><b>{value}</b></div>
  {raw&&<button aria-label={t('Sao chép ','복사 ')+label} onClick={async()=>{
   try{await navigator.clipboard.writeText(raw);copy(label)}catch{copy('failed')}
  }}>{copied===label?<Check/>:<Copy/>}</button>}</div>;
 const download=()=>{
  if(!canvas.current)return;
  const link=document.createElement('a');
  link.download=ref+'.png';link.href=canvas.current.toDataURL();link.click();
 };
 const qr=target?.qr;
 return <main className="sez-payment">
  <div className="pay-heading"><div><h1>{t('Thanh toán chuyến đi','여행 결제')}</h1><small>{b.code}　·　{status}</small></div>
   <button onClick={back}><ChevronLeft/>{t('Chuyến đi của tôi','내 여행')}</button></div>
  <div className="pay-grid"><div>
   {error&&<p role="alert">{t('Chưa thể cập nhật. Hãy tải lại để kiểm tra trước khi chuyển tiền.','새로고침 후 입금 상태를 확인하세요.')}</p>}
   {rejected&&<p className="pay-warning" role="status">{t('Chưa xác nhận được giao dịch','입금 확인이 거절되었습니다')} · {b.reason}</p>}
   {target&&transfer?<>{split&&<section><h2><i>1</i>{t('Chọn khoản thanh toán','결제 금액 선택')}</h2>
    <div className="pay-options">{options.map(o=><button key={o.ref} aria-pressed={ref===o.ref} onClick={()=>choose(o.ref)}>
     {o.amount<balance?part:full}<strong>{money(o.amount)}</strong><small>{o.amount===balance?t('Không còn số dư','잔액 없음'):t('Còn lại ','잔액 ')+money(balance-o.amount)}</small>
    </button>)}</div></section>}
    <section><h2><i>{split?2:1}</i>{t('Chuyển khoản ngân hàng','계좌 이체')}</h2>
     <div className={qr?'pay-transfer':''}>
      {qr&&<div className="pay-qr"><button aria-label={t('Phóng to QR','QR 확대')} onClick={()=>open('qr')}>
       <QRCodeCanvas value={qr} size={640} level="M" marginSize={4} ref={canvas}/></button>
       <b>{money(target.amount)}</b><div><button onClick={()=>open('qr')}><Maximize/>{t('Phóng to','확대')}</button>
        <button onClick={download}><Download/>{t('Tải QR','QR 저장')}</button></div></div>}
      <div>{row(t('Ngân hàng','은행'),transfer.bank)}
       {row(t('Chủ tài khoản','예금주'),transfer.holder)}
       {row(t('Số tài khoản','계좌번호'),transfer.account,transfer.account)}
       {row(t('Số tiền chuyển','송금액'),money(target.amount),String(target.amount))}
       {row(t('Nội dung chuyển khoản','입금자명'),target.ref,target.ref)}
      </div></div>
     {copied&&<small role="status">{copied==='failed'?t('Vui lòng sao chép thủ công','직접 복사해 주세요'):t('Đã sao chép ','복사 완료 ')+copied}</small>}
     <p className="pay-warning">{t('Kiểm tra chủ tài khoản, số tiền và nội dung trước khi chuyển. Nếu đã chuyển, không chuyển lại.','송금 전 예금주, 금액과 입금자명을 확인하세요. 이미 송금했다면 다시 보내지 마세요.')}</p>
    </section></>:<section className="pay-state" role="status">
     {settled?<Check/>:<Clock3/>}
     <h2>{pending?t('Đang đối soát','입금 확인 중'):settled?t('Đã thanh toán đủ','결제 완료'):expired?t('Đã hết thời hạn chuyển khoản','송금 기한 만료'):canPay&&!transfer?t('Chưa có thông tin nhận tiền','입금 계좌 미설정'):status}</h2>
     {b.report&&<strong>{money(b.report.amount)} · {b.report.ref}</strong>}
     <p>{!pending&&!settled&&canPay?t('Vui lòng chưa chuyển tiền và liên hệ tư vấn viên.','송금하지 마시고 상담원에게 문의해 주세요.'):hint}</p>
    </section>}
  </div>
  <aside><div className="pay-cover">{image&&!badImage&&<img alt="" src={image} onError={()=>hide(true)}/>}<b>{title}</b></div>
   <div className="pay-body">
    {period&&<p><CalendarDays/>{period}</p>}<p><Users/>{people}</p>
    <div className="pay-totals">
     <div>{t('Tổng tiền chuyến đi','여행 총액')}<b>{money(b.total)}</b></div>
     <div>{t('Đã thu','결제 완료')}<b>{money(b.paid)}</b></div>
     <div>{t('Còn lại','잔액')}<b>{money(balance)}</b></div>
    </div>
    {target&&<><b>{amountLabel}</b><strong>{money(target.amount)}</strong>
     <small>{t('Sau đợt này còn lại','송금 후 잔액')}　{money(balance-target.amount)}</small>
     <button className="pay-main" disabled={busy} onClick={()=>open('confirm')}><Check/>{report}</button></>}
    <button onClick={chat}><MessageSquare/>{t('Chat với tư vấn viên','상담원과 채팅')}</button>
    {!settled&&<small>{t('Nhân viên sẽ kiểm tra và xác nhận khoản thu.','담당자가 입금 내역을 확인합니다.')}</small>}
   </div>
  </aside></div>
  {modal&&target&&<dialog ref={dialog} aria-labelledby="pay-title" onCancel={()=>open('')} data-lenis-prevent>
   <div className="pay-heading"><h2 id="pay-title">{modal==='qr'?t('Quét bằng ứng dụng ngân hàng','은행 앱으로 스캔'):t('Xác nhận thông báo chuyển khoản','입금 알림 확인')}</h2>
    <button onClick={()=>open('')} aria-label={close}><X/></button></div>
   {modal==='qr'&&qr&&<QRCodeCanvas value={qr} size={720} marginSize={4} level="M"/>}
   <strong>{money(target.amount)}</strong><p>{transfer?.bank} · {transfer?.account}</p><p>{target.ref}</p>
   {modal==='confirm'&&<form onSubmit={submit('REPORT')}>
    <input type="hidden" name="amount" value={target.amount}/><input type="hidden" name="ref" value={target.ref}/>
    <p>{t('Chỉ xác nhận sau khi đã chuyển tiền. Khoản thu sẽ được cập nhật sau đối soát.','송금 후에만 확인하세요. 입금액은 담당자 확인 후 반영됩니다.')}</p>
    <button className="pay-main" disabled={busy} data-command="REPORT">{t('Xác nhận','확인')}</button>
   </form>}
  </dialog>}
 </main>;
}
