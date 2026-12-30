import {useRef,useState} from 'react';
import {CalendarDays,Check,ChevronLeft,ChevronRight,MessageCircle,MessageSquare,Users,X} from 'lucide-react';
import type {PaymentProps} from './CustomerPayment';
import './LocalPayment.css';

type Props=Pick<PaymentProps,'b'|'ko'|'back'|'chat'|'period'|'people'|'title'|'image'>;
import {readPreview,savePreview,type Receipt} from './paymentPreview';

export default function LocalPayment({b,ko,back,chat,period,people,title,image}:Props){
 const t=(vi:string,kr:string)=>ko?kr:vi;
 const money=(value:number)=>b.currency==='KRW'?'₩'+value.toLocaleString('ko-KR'):value.toLocaleString('vi-VN')+' ₫';
 const [receipts,record]=useState<Receipt[]>(()=>readPreview(b));
 const [storageError,warn]=useState(false);
 const update=(next:Receipt[])=>{
  warn(!savePreview(b,next));
  record(next);
 };
 const [method,select]=useState(0);
 const [full,chooseFull]=useState(false);
 const [success,finish]=useState(false);
 const [missing,hideImage]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null);
 const paid=b.paid+receipts.reduce((sum,r)=>sum+r.amount,0);
 const due=Math.max(0,b.total-paid);
 const deposit=Math.max(0,b.deposit-paid);
 const split=deposit>0&&deposit<due;
 const kind=split&&!full?'deposit':paid?'rest':'full';
 const amount=kind==='deposit'?deposit:due;
 const active=due>0&&!success;
 const percent=b.total?b.deposit*100/b.total:0;
 const names={
  deposit:t('Đặt cọc','예약금')+(Number.isInteger(percent)&&percent>0?' '+percent+'%':''),
  full:t('Thanh toán toàn bộ','전액 결제'),
  rest:t('Thanh toán phần còn lại','잔금 결제')
 };
 const demo=t('Mô phỏng · Không thu tiền thật','모의 결제 · 실제 청구 없음');
 const methods=[
  [t('Kakao Pay','카카오페이'),t('Thanh toán qua ứng dụng KakaoTalk','카카오톡으로 간편결제')],
  [t('Naver Pay','네이버페이'),t('Thanh toán qua tài khoản Naver','네이버 계정으로 간편결제')],
  [t('Thẻ quốc tế','신용·체크카드'),'Visa · Mastercard · JCB']
 ];
 const mark=(i:number)=><span aria-hidden="true" className={'lp-mark lp-brand-'+i}>
  {i===0?<><MessageCircle size={19} fill="currentColor"/>pay</>:i===1?'N Pay':'VISA'}
 </span>;
 const row=(label:string,value:string)=><div><span>{label}</span><b>{value}</b></div>;
 const goTop=()=>window.scrollTo(0,0);
 const settle=()=>{
  if(!dialog.current?.open||!active||amount<=0||amount>due)return;
  dialog.current.close();
  update([...receipts,{method,amount,kind}]);
  finish(true);
  goTop();
 };
 const option=(all:boolean,value:number)=><button type="button" aria-pressed={full===all} onClick={()=>chooseFull(all)}>
  {all?names.full:names.deposit}<strong>{money(value)}</strong>
  <small>{all?t('Không còn số dư','잔액 없음'):t('Còn lại ','잔액 ')+money(due-value)}</small>
 </button>;
 return <main className="sez-payment lp">
  <div className="pay-heading"><div><h1>{t('Thanh toán chuyến đi','여행 결제')}</h1><small>{b.code}　·　{demo}</small></div>
   <button onClick={back}><ChevronLeft/>{t('Chuyến đi của tôi','내 여행')}</button></div>
  {storageError&&<p role="alert">{t('Trình duyệt không lưu được mô phỏng trong tab này.','이 탭에 모의 결제 내역을 저장할 수 없습니다.')}</p>}
  <div className="pay-grid"><div>
   {active?<>{split&&<section><h2><i>1</i>{t('Chọn khoản thanh toán','결제 금액 선택')}</h2>
    <div className="pay-options">{option(false,deposit)}{option(true,due)}</div></section>}
    <section><h2><i>{split?2:1}</i>{t('Phương thức thanh toán','결제 수단 선택')}</h2>
     {methods.map(([name,desc],i)=><button key={i} className="lp-method" aria-pressed={i===method} onClick={()=>select(i)}>
      {mark(i)}<span><b>{name}</b><small>{desc}</small></span></button>)}
     <p className="lp-info">{t('Trải nghiệm thanh toán mô phỏng. Không cần đăng nhập hoặc nhập thông tin thẻ.','결제 화면을 미리 체험해 보세요. 계정이나 카드 정보가 필요하지 않습니다.')}</p>
    </section></>:<section className="pay-state" role="status"><Check/>
     <h2>{due?t('Đã đặt cọc thành công','예약금 결제 완료'):t('Đã thanh toán toàn bộ','전액 결제 완료')}</h2>
     <p>{demo}</p>
     <div className="pay-totals">{row(t('Tổng đã thanh toán','누적 결제 금액'),money(paid))}{row(t('Còn lại','잔액'),money(due))}</div>
     {due>0&&<button className="pay-main" onClick={()=>{finish(false);goTop()}}>{names.rest}<ChevronRight/></button>}
     <button onClick={back}>{t('Về chuyến đi của tôi','내 여행 보기')}</button>
    </section>}
   {!!receipts.length&&<section className="lp-history"><h2>{t('Lịch sử thanh toán mô phỏng','모의 결제 내역')}</h2>
    {receipts.map((r,i)=><div key={i}><span><Check/>{methods[r.method][0]}<small>{names[r.kind]}</small></span><b>{money(r.amount)}</b></div>)}
    <button onClick={()=>{update([]);finish(false);chooseFull(false);select(0);goTop()}}>{t('Đặt lại mô phỏng','모의 결제 초기화')}</button>
   </section>}
  </div>
  <aside><div className="pay-cover">{image&&!missing&&<img alt="" src={image} onError={()=>hideImage(true)}/>}<b>{title}</b></div>
   <div className="pay-body">
    {period&&<p><CalendarDays/>{period}</p>}<p><Users/>{people}</p>
    <div className="pay-totals">
     {row(t('Tổng tiền chuyến đi','총 여행 금액'),money(b.total))}
     {row(t('Đã thanh toán','결제 금액'),money(paid))}
     {row(t('Còn lại','잔액'),money(due))}
    </div>
    {active&&<><b>{names[kind]}</b><strong>{money(amount)}</strong>
     <small>{t('Sau đợt này còn lại','결제 후 잔액')}　{money(due-amount)}</small>
     <button className="pay-main" onClick={()=>dialog.current?.showModal()}><ChevronRight/>{money(amount)}{t(' · Thanh toán',' 결제하기')}</button></>}
    <button onClick={chat}><MessageSquare/>{t('Chat với tư vấn viên','상담원 채팅')}</button>
    <small>{demo}</small>
   </div>
  </aside></div>
  <dialog ref={dialog} aria-labelledby="lp-confirm" data-lenis-prevent>
   <div className="pay-heading"><h2 id="lp-confirm">{t('Kiểm tra thanh toán','결제 확인')}</h2>
    <button aria-label={t('Đóng','닫기')} onClick={()=>dialog.current?.close()}><X/></button></div>
   <div className="lp-center">{mark(method)}<strong>{money(amount)}</strong><small>{methods[method][0]} · {b.currency}</small></div>
   <div className="pay-totals">{row(t('Mã chuyến đi','예약 번호'),b.code)}
    {row(t('Khoản thanh toán','결제 구분'),names[kind])}{row(t('Còn lại sau khi trả','결제 후 잔액'),money(due-amount))}</div>
   <p>{t('Đây là thao tác mô phỏng. Không mở ứng dụng, không thu tiền hoặc yêu cầu thông tin thẻ.','모의 결제입니다. 앱을 실행하거나 카드 정보를 요청하지 않으며 실제로 청구되지 않습니다.')}</p>
   <button className="pay-main" onClick={settle}><Check/>{t('Mô phỏng thanh toán','모의 결제하기')}</button>
   <button onClick={()=>dialog.current?.close()}>{t('Hủy và quay lại','취소하고 돌아가기')}</button>
  </dialog>
 </main>;
}
