import {CustomerBooking} from './CustomerBooking';
import {subscribeChat} from './chatStream';
import {useEffect,useRef,useState,type ReactNode,type FormEvent} from 'react';
import {Printer,CheckCircle2,Clock3,MessageCircle} from 'lucide-react';
import type {Detail,BookingRow} from '../contracts/booking.d.ts';
import type {Draft} from './Quotation';
import './Booking.css';

type Call=(args:Record<string,unknown>)=>Promise<{detail?:Detail;bookings?:BookingRow[];messages?:{id:string;kind:string;content:string}[]}>;
const words:Record<string,string[]>={
 PARTY:['일행 정보 변경','Cập nhật đoàn'],GUIDE:['가이드 배정','Bố trí HDV'],DEPART:['출발','Khởi hành'],
 COMPLETED:['여행 완료','Hoàn thành'],COMPLETE:['여행 완료 처리','Hoàn thành chuyến đi'],
 CHECKING:['확인 중','Đang kiểm tra'],AVAILABLE:['가능','Có chỗ'],HELD:['임시 확보','Giữ chỗ'],BOOKED:['예약 완료','Đã đặt'],UNAVAILABLE:['마감','Hết chỗ'],
 ISSUE:['대안 협의','Cần trao đổi'],DEPOSIT:['입금 대기','Chờ đặt cọc'],CONFIRMED:['예약 확정','Đã xác nhận'],VOUCHER:['확인서 발행','Đã phát hành phiếu'],
 CANCEL_REQUESTED:['취소 요청','Yêu cầu hủy'],CANCELLED:['취소됨','Đã hủy'],REQUOTE:['재견적','Báo giá lại'],EXPIRED:['만료','Hết hạn'],
 CREATE:['예약 신청','Gửi thông tin đoàn'],REPORT:['송금 신고','Báo chuyển tiền'],RECEIVE:['입금 확인','Đã đối soát'],REVERSE:['입금 정정','Bút toán đảo'],REJECT:['재확인 요청','Cần đối soát lại'],
 ITEM:['서비스 확인','Kiểm tra dịch vụ'],CONFIRM:['예약 확정','Xác nhận đơn'],CANCEL:['취소','Hủy đơn'],CANCEL_REQUEST:['취소 요청','Yêu cầu hủy'],EXPIRE:['만료 처리','Đóng quá hạn']
};
export const bookingLabel=(key:string,ko:boolean)=>words[key]?.[ko?0:1]||key;
const money=(n:number,c:string)=>new Intl.NumberFormat(c==='KRW'?'ko-KR':'vi-VN',{currency:c,style:'currency',maximumFractionDigits:0}).format(n);
const when=(s:string)=>new Date(s).toLocaleString();
export function BookingPanel({payment,pay,standalone,call,admin,ko,quote,version,back,chat,refresh}:{payment?:boolean;pay?:()=>void;standalone?:boolean;call:Call;admin:boolean;ko:boolean;quote:Draft;version:number;back:()=>void;chat:()=>void;refresh:()=>void}){
 const services=useRef<HTMLElement>(null),payments=useRef<HTMLDivElement>(null),history=useRef<HTMLDetailsElement>(null);
 const [alternate,showOther]=useState(false);
 const [data,set]=useState<Detail>(),[error,fail]=useState(false),[busy,lock]=useState(false),[currency,pick]=useState<string>(quote.currency||'KRW');
 const pending=useRef(false),op=useRef({key:'',id:''}),api=useRef(call);api.current=call;
 const t=(k:string,v:string)=>ko?k:v,label=(key:string)=>bookingLabel(key,ko);
 useEffect(()=>{
  let live=true,seq=0;
  async function read(){
   if(pending.current)return;
   const stamp=++seq;
   try{
    const r=await api.current({action:'booking',version});
    if(!r.detail)throw Error();
    if(live&&seq===stamp&&!pending.current)set(prev=>prev?.revision===r.detail?.revision?prev:r.detail);
   }catch{if(live){fail(true);set(undefined)}}
  }
  const off=subscribeChat(admin,read);return()=>{live=false;off()};
 },[version]);
 const b=data?.booking,unit=b?.currency||currency,fmt=(n:number)=>money(n,unit);
 const write=async(command:string,values:Record<string,unknown>={})=>{
  if(!data||pending.current)return;
  pending.current=true;lock(true);fail(false);
  try{
   const payload={command,...values},key=JSON.stringify([data.revision,payload]);
   if(op.current.key!==key)op.current={key,id:crypto.randomUUID()};
   const r=await call({action:'booking',version,op:op.current.id,revision:data.revision,quote:payload});
   if(!r.detail)throw Error();
   set(r.detail);if(command==='REQUOTE')refresh();
  }catch{fail(true)}finally{pending.current=false;lock(false)}
 };
 const submit=(command:string,extra:Record<string,unknown>={})=>async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();
  const values:Record<string,unknown>={...extra};
  if(command==='GUIDE'&&(e.nativeEvent as SubmitEvent).submitter?.getAttribute('value')==='skip')values.skip='yes';
  for(const [k,val] of new FormData(e.currentTarget)){
   if(typeof val!=='string'){
    if(!val.size)continue;
    if(val.size>1048576){fail(true);return}
    const file=await new Promise<string>((resolve,reject)=>{
     const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(val)
    }).catch(()=>'');
    const kind=val.type==='application/pdf'?'pdf':'image';
    try{
     const tag='receipt-'+crypto.randomUUID().slice(0,8)+(kind==='pdf'?'.pdf':'.jpg');
     const result=await call({action:'send',kind,op:crypto.randomUUID(),content:tag,file});
     const proof=result.messages?.find(x=>x.content===tag&&x.kind===kind)?.id;
     if(!proof)throw Error();
     values.proof=proof;
    }catch{fail(true);return}
    continue;
   }
   if(['cost','children','adults','amount','percent'].includes(k))values[k]=Number(val);
   else if(['due','hold','arrival'].includes(k)&&val)values[k]=new Date(val).toISOString();
   else values[k]=val;
  }
  if(['REVERSE','CANCEL','RECEIVE','REQUOTE','CREATE'].includes(command)&&!confirm(t('확인하시겠어요?','Xác nhận thao tác này?')))return;
  await write(command,values);
 };
 const other=unit==='KRW'?'VND':'KRW';
 const open=b&&['CHECKING','ISSUE'].includes(b.status),live=b&&!['COMPLETED','EXPIRED','CANCELLED','REQUOTE','CANCEL_REQUESTED'].includes(b.status);
 const ready=b?.items.every(x=>['AVAILABLE','HELD','BOOKED'].includes(x.state)),booked=b?.items.every(x=>x.state==='BOOKED');
 const paid=b&&b.paid>=b.deposit&&b.deposit>0,late=b?.status==='DEPOSIT'&&!paid&&Date.parse(b.due)<=Date.now();
 const step=!b?0:b.voucher?4:paid?3:b.status==='DEPOSIT'?2:1;
 const actions=(command:string,disabled=false)=><button data-command={command} className="qt-primary" disabled={busy||disabled}>{label(command)}</button>;
 if(standalone&&!admin&&b&&data)return <CustomerBooking rebook={async(op,content)=>{await call({action:'send',kind:'text',op,content})}} transfer={data.transfer} payment={payment} pay={pay} key={b.code} {...{b,quote,ko,version,back,chat,busy,error,late,open:!!open,live:!!live,submit,label}} history={data.history}/>;
 return <main className="bk" data-version={version}>
 <div className="bk-tools"><button onClick={back}>{t('견적서','Báo giá')}</button>
  {b&&!quote.currency&&<button type="button" aria-pressed={alternate} onClick={()=>showOther(!alternate)}>{unit} ⇄ {other}</button>}
 <button onClick={chat}><MessageCircle size={16}/> Chat</button>
 {b?.voucher&&!admin&&['VOUCHER','COMPLETED'].includes(b.status)&&<button onClick={()=>window.print()}><Printer size={16}/> PDF</button>}</div>
 {error&&<p role="alert">{t('정보와 기한, 처리 상태를 확인하고 다시 시도해 주세요.','Kiểm tra dữ liệu, thời hạn và trạng thái trước khi thử lại.')}</p>}
 {!data&&!error&&<p role="status">…</p>}
 <div className="qt-hero" style={quote.lines[0]?.image?{backgroundImage:'linear-gradient(90deg,#072741ed,#07274188),url("'+quote.lines[0].image+'")',backgroundSize:'cover'}:undefined}><small>SUPER EZ TOUR · {b?.code||quote.title}</small>
 <h2>{quote.title}</h2>{b?label(b.status):t('예약자 정보','Thông tin đặt dịch vụ')} {b?.voucher&&when(b.voucher)}</div>
 <ol>{[t('정보','Hồ sơ'),t('확인','Kiểm tra'),t('입금','Đặt cọc'),t('예약','Chốt đơn'),t('확정','Phiếu')].map((s,i)=><li key={s} aria-current={step===i?'step':undefined} className={i<=step?'bk-on':''}>{i<step?<CheckCircle2 size={15}/>:i+1} {s}</li>)}</ol>
 {data&&!b&&!admin&&<form onSubmit={submit('CREATE')}>
 <div className="qt-grid"><label>{t('대표자','Đại diện')}<input name="name" autoComplete="name" defaultValue={data.defaults?.name} required maxLength={100}/></label>
 <label>{t('연락처','Liên hệ')}<input name="contact" defaultValue={data.defaults?.contact} required maxLength={254}/></label>
 <label>{t('성인','Người lớn')}<input name="adults" type="number" min="1" max="999" required defaultValue={data.defaults?.adults||1}/></label>
 <label>{t('아동','Trẻ em')}<input name="children" type="number" min="0" max="999" required defaultValue={data.defaults?.children||0}/></label></div>
 <label>{t('동행자','Thành viên đoàn')}<textarea name="members" maxLength={3000}/></label>
 {quote.lines.some(l=>['private-tours','private-transport','accommodation','honeymoon'].includes(l.category))&&<div className="qt-grid">
 <label>{t('항공편','Chuyến bay')}<input name="flight" maxLength={60}/></label><label>{t('도착 시간','Giờ đến')}<input name="arrival" type="datetime-local"/></label></div>}
 <label>{t('요청 사항','Yêu cầu riêng')}<textarea name="notes" maxLength={2000}/></label>
 <label>{t('결제 통화','Đồng tiền thanh toán')}<select name="currency" value={currency} onChange={e=>pick(e.target.value)}>{(quote.currency?[quote.currency]:['KRW','VND']).map(c=><option key={c}>{c}</option>)}</select></label>
 <h3>{fmt((currency==='KRW'?quote.totalK:quote.totalV)!)}</h3>{actions('CREATE')}</form>}
 {data&&!b&&admin&&<p>{t('고객 정보 대기','Chờ khách gửi thông tin')}</p>}
 {b&&data&&<div key={data.revision}>
 <p><strong>{b.party.name} · {b.party.contact}</strong><br/>{t('성인','Người lớn')} {b.party.adults} · {t('아동','Trẻ em')} {b.party.children}<br/>{b.party.members} {b.party.flight} {b.party.arrival&&when(b.party.arrival)} {b.party.notes}</p>
 {admin&&<div className="bk-tools">
 <button onClick={()=>services.current?.scrollIntoView({block:'center'})}>{t('서비스','Dịch vụ')} · {b.items.length}</button>
 <button onClick={()=>payments.current?.scrollIntoView({block:'start'})}>{t('입금 내역','Thanh toán')}</button>
 <button onClick={()=>{if(history.current){history.current.open=true;history.current.scrollIntoView({block:'start'})}}}>{t('처리 내역','Lịch sử')}</button>
 </div>}
 {alternate&&!quote.currency&&<p className="bk-compare">{t('견적 비교','Đối chiếu báo giá')} · {money((other==='KRW'?quote.totalK:quote.totalV)!,other)}</p>}
 <div className="qt-total" ref={payments}><small>{t('결제 통화','Tiền thanh toán')} · {unit}</small><strong>{fmt(b.total)}</strong><p>{t('예약금','Cọc')} {fmt(b.deposit)} · {t('입금','Đã thu')} {fmt(b.paid)} · {t('잔액','Còn lại')} {fmt(['CANCELLED','EXPIRED','REQUOTE'].includes(b.status)?0:b.total-b.paid)}</p>
 {b.due&&<span><Clock3 size={14}/>{when(b.due)}</span>} {late?label('EXPIRED'):b.report?t('입금 확인 중','Chờ đối soát'):paid?t('예약금 확인','Đủ cọc'):''}</div>
 {b.report?.proof&&admin&&<button onClick={chat}>{t('증빙 열기 · 채팅','Xem chứng từ trong Chat')} #{b.report.proof}</button>}
 {b.reason&&<p>{b.reason}</p>}
 {b.items.map((x,i)=>{
 const line=quote.lines[i],check=data.internal?.[x.id];
 return <section key={x.id} ref={i===0?services:undefined}><div className="qt-row">{line.image&&<img alt="" src={line.image} onError={e=>e.currentTarget.hidden=true}/>}
 <div>{!admin&&quote.plan?.tour&&line.day!=null&&<small>{ko?(line.day+1)+'일차':'Ngày '+(line.day+1)}</small>}
 <strong>{ko?line.ko:line.vi} × {line.qty}</strong><small>{ko?line.optionKo:line.option} {line.date} {line.end} {line.from} {line.to}{!admin&&!line.from&&line.usage?.time?' · '+line.usage.time:''}</small></div>
 <div><strong>{label(x.state)}</strong><small>{x.hold&&when(x.hold)}</small>{!quote.plan?.bundle&&fmt((unit==='KRW'?line.sumK:line.sumV)!)}</div></div>
 {admin&&<details><summary>{check?.supplier||label('ITEM')} · {check?.reference}</summary><form onSubmit={submit('ITEM',{item:x.id})}>
 <div className="qt-grid"><label>{t('상태','Trạng thái')}<select name="state" defaultValue={x.state}>{['CHECKING','AVAILABLE','HELD','BOOKED','UNAVAILABLE'].map(s=><option value={s} key={s}>{label(s)}</option>)}</select></label>
 <label>{t('공급사','Nhà cung cấp')}<input name="supplier" defaultValue={check?.supplier}/></label>
 <label>{t('확인 번호','Mã xác nhận')}<input name="reference" defaultValue={check?.reference}/></label>
 <label>{t('보류 기한','Hạn giữ')}<input type="datetime-local" name="hold"/></label>
 {data.finance&&<label>{t('원가','Giá vốn')} {unit}<input name="cost" type="number" min={0} defaultValue={check?.cost}/></label>}</div>
 <label>{t('내부 메모','Ghi chú nội bộ')}<textarea name="note" defaultValue={check?.note}/></label>
 {live&&b.status!=='VOUCHER'&&actions('ITEM')}</form></details>}</section>})}
 {admin&&data.finance&&<p>{t('예상 이익','Lợi nhuận dự kiến')} {data.profit==null?t('원가 정보 부족','Chưa đủ dữ liệu tính lợi nhuận'):fmt(data.profit)}</p>}
 {admin&&open&&ready&&<form onSubmit={submit('DEPOSIT')}><div className="qt-grid">
 <label>{t('예약금 비율','Tỷ lệ cọc')} %<input name="percent" type="number" min={1} max={100}/></label>
 <label>{t('또는 금액','Hoặc số tiền')} {unit}<input name="amount" type="number" min={1}/></label>
 <label>{t('기한','Thời hạn')}<input type="datetime-local" name="due" required/></label></div>{actions('DEPOSIT',!!b.report)}</form>}
 {b.report&&<p>{label('REPORT')} · {b.report.ref} · {fmt(b.report.amount)} {b.report.proof&&'#'+b.report.proof}</p>}
 {admin&&data.finance&&b.report&&<form onSubmit={submit('REJECT')}><input name="reason" required placeholder={t('사유','Lý do')}/>{actions('REJECT')}</form>}
 {!late&&['DEPOSIT','CONFIRMED','VOUCHER'].includes(b.status)&&b.total>b.paid&&(admin?data.finance:!b.report)&&<form key={b.report?.ref||data.revision} onSubmit={submit(admin?'RECEIVE':'REPORT')}>
 <div className="qt-grid"><label>{t('금액','Số tiền')} {unit}<input name="amount" required type="number" min={1} max={b.total-b.paid} readOnly={!!b.report} defaultValue={b.report?.amount||Math.max(0,b.deposit-b.paid)||b.total-b.paid}/></label>
 <label>{t('거래 번호','Mã giao dịch')}<input name="ref" required minLength={3} readOnly={!!b.report} defaultValue={b.report?.ref}/></label></div>
 {!admin&&<label>{t('입금 증빙 · 채팅에 첨부','Chứng từ · đính kèm vào Chat')}<input name="proof" type="file" accept="application/pdf,image/jpeg,image/png,image/webp"/></label>}
 {actions(admin?'RECEIVE':'REPORT')}</form>}
 {b.payments.map(r=><div key={r.id}><p>{when(r.at)} · {r.ref} · {fmt(r.amount)}</p>
 {data.finance&&b.status!=='COMPLETED'&&!r.reverse&&!b.payments.some(p=>p.reverse===r.id)&&<details><summary>{label('REVERSE')}</summary><form onSubmit={submit('REVERSE',{reverse:r.id})}><input required name="ref" placeholder={t('거래 번호','Mã giao dịch')}/><input required name="reason" placeholder={t('사유','Lý do')}/>{actions('REVERSE')}</form></details>}</div>)}
 {admin&&b.status==='DEPOSIT'&&<button disabled={!paid||!booked||busy} data-command="CONFIRM" onClick={()=>write('CONFIRM')}>{label('CONFIRM')}</button>}
 {!admin&&open&&<details><summary>{t('추가 정보','Bổ sung thông tin đoàn')}</summary><form onSubmit={submit('PARTY')}>
 {(['members','flight','arrival','notes'] as const).map((k,i)=><label key={k}>{(ko?['일행','항공편','도착','요청']:['Thành viên','Chuyến bay','Giờ đến','Yêu cầu'])[i]}<input name={k} type={k==='arrival'?'datetime-local':'text'} defaultValue={k==='arrival'&&Number.isFinite(Date.parse(b.party.arrival))?new Date(Date.parse(b.party.arrival)-new Date(b.party.arrival).getTimezoneOffset()*60000).toISOString().slice(0,16):b.party[k]}/></label>)}<button>{t('저장','Lưu')}</button></form></details>}
 {b.guide&&<p>{t('가이드','Hướng dẫn viên')} · {b.guide.name} · {b.guide.contact}</p>}
 {b.guideSkipped&&<p>{t('가이드 없음','Không cần HDV')}</p>}
 {b.departed&&<p>{t('출발','Đã khởi hành')} · {when(b.departed)}</p>}
 {admin&&b.status==='CONFIRMED'&&<><form onSubmit={submit('GUIDE')}>
 <label>{t('가이드','Hướng dẫn viên')}<input name="guide" required maxLength={100} defaultValue={b.guide?.name}/></label>
 <label>{t('연락처','Liên hệ HDV')}<input name="contact" required maxLength={254} defaultValue={b.guide?.contact}/></label>
 <label>{t('전화번호','Điện thoại HDV')}<input name="phone" type="tel" maxLength={40} defaultValue={b.guide?.phone}/></label>
 <label>KakaoTalk<input name="kakao" maxLength={80} defaultValue={b.guide?.kakao}/></label>
 <label>{t('가이드 사진 경로','Đường dẫn ảnh HDV')}<input name="photo" placeholder="/media/…" maxLength={500} defaultValue={b.guide?.photo}/></label>
 <label>{t('픽업 시간','Giờ đón')} (UTC+7)<input name="meetingTime" type="time" defaultValue={b.meeting?.time}/></label>
 <label>{t('픽업 장소','Điểm đón')}<input name="place" maxLength={240} defaultValue={b.meeting?.place}/></label>
 <label>{t('차량 정보','Thông tin xe')}<input name="vehicle" maxLength={180} defaultValue={b.meeting?.vehicle}/></label>
 <label>{t('여행자 안내','Lưu ý cho khách')}<textarea name="meetingNote" maxLength={800} defaultValue={b.meeting?.note}/></label>
 <button disabled={busy}>{t('가이드 배정','Phân công HDV')}</button><button disabled={busy} value="skip" formNoValidate>{t('가이드 불필요','Không cần HDV')}</button></form></>}
 {admin&&b.status==='VOUCHER'&&!b.departed&&<button disabled={busy} onClick={()=>confirm(t('출발을 확인할까요?','Xác nhận đoàn đã khởi hành?'))&&write('DEPART')}>{t('출발','Khởi hành')}</button>}
 {admin&&b.status==='CONFIRMED'&&(b.guide||b.guideSkipped)&&<button disabled={busy} data-command="VOUCHER" onClick={()=>write('VOUCHER')}>{label('VOUCHER')}</button>}
 {admin&&b.status==='VOUCHER'&&b.departed&&b.paid===b.total&&!quote.lines.some(line=>(line.end||line.date)>new Date(Date.now()+7*3600000).toISOString().slice(0,10))&&<button disabled={busy} onClick={()=>confirm(t('여행이 종료되었나요?','Xác nhận chuyến đi đã kết thúc?'))&&write('COMPLETE')}>{label('COMPLETE')}</button>}
 {admin&&late&&<button disabled={busy||!!b.paid||!!b.report} onClick={()=>write('EXPIRE')}>{label('EXPIRE')}</button>}
 {(live||admin&&b.status==='CANCEL_REQUESTED')&&<details><summary>{t('변경 및 취소','Thay đổi và hủy')}</summary>
 {(admin?['CANCEL',...(live&&!b.paid&&!b.voucher?['REQUOTE']:[])]:['CANCEL_REQUEST']).map(cmd=><form key={cmd} onSubmit={submit(cmd)}><input name="reason" required placeholder={t('사유','Lý do')}/>{actions(cmd,admin&&!!(b.paid||b.report))}</form>)}</details>}
 <details ref={history}><summary>{t('처리 내역','Lịch sử xử lý')}</summary>{data.history.map((x,i)=><p key={i}>{when(x.at)} · {label(x.kind)}</p>)}</details></div>}
 </main>
}
export function BookingList({call,ko,open,manage,dashboard}:{dashboard?:(rows:BookingRow[])=>ReactNode;manage?:(row:BookingRow)=>void;call:Call;ko:boolean;open:(row:BookingRow)=>void}){
 const [items,set]=useState<BookingRow[]>(),[error,fail]=useState(false),[page,go]=useState(0),[filters,update]=useState<Record<string,string>>({});
 const t=(k:string,v:string)=>ko?k:v;
 useEffect(()=>{let live=true;async function load(){
 try{const r=await call({action:'bookings'});if(!r.bookings)throw Error();if(live){set(r.bookings);fail(false)}}catch{if(live){set(undefined);fail(true)}}}
 const off=subscribeChat(false,load);return()=>{live=false;off()}},[call]);
 const control=(key:string)=>({value:filters[key]||'',onChange:(e:{target:{value:string}})=>{update({...filters,[key]:e.target.value});go(0)}});
 if(!items)return <p role="status">{error?t('불러오지 못했습니다','Không tải được đơn'):'…'}</p>;
 const rows=items.filter(r=>(!filters.search||[r.code,r.name,r.lead,r.title,'V'+r.version].join(' ').toLowerCase().includes(filters.search.toLowerCase()))
 &&(['destination','status','agent','date'] as const).every(k=>!filters[k]||r[k]===filters[k])&&(!filters.category||r.categories.includes(filters.category))&&(!filters.debt||(r.balance?'due':'paid')===filters.debt));
 if(filters.order==='debt')rows.sort((a,b)=>a.currency.localeCompare(b.currency)||b.balance-a.balance);
 if(filters.order==='date')rows.sort((a,b)=>a.date.localeCompare(b.date));
 return <div className="bk-list">{dashboard?dashboard(rows):<h2>{manage?t('예약 관리','Quản lý đặt dịch vụ'):t('내 여행','Chuyến đi của tôi')} · {rows.length}</h2>}
 <div className="bk-filters"><input {...control('search')} type="search" placeholder={t('예약 번호, 고객, 상담, 견적','Mã đơn, khách, Lead, báo giá')}/>
 <input {...control('date')} type="date" aria-label={t('출발','Ngày đi')}/>
 {(['status','destination','category','agent'] as const).map((k,i)=><select key={k} {...control(k)}><option value="">{(ko?['상태','지역','서비스','상담사']:['Trạng thái','Điểm đến','Loại','Nhân viên'])[i]}</option>
 {[...new Set(items.flatMap(x=>k==='category'?x.categories:[x[k]]).filter(Boolean))].map(x=><option key={x} value={x}>{bookingLabel(x,ko)}</option>)}</select>)}
 <select {...control('debt')}><option value="">{t('수납','Công nợ')}</option><option value="due">{t('미수','Còn nợ')}</option><option value="paid">{t('완납','Đã thu đủ')}</option></select>
 <select {...control('order')}><option value="">{t('최근순','Mới cập nhật')}</option><option value="date">{t('출발일','Ngày đi')}</option><option value="debt">{t('통화별 잔액','Công nợ theo tiền tệ')}</option></select>
 <button onClick={()=>{update({});go(0)}}>{t('초기화','Xóa bộ lọc')}</button></div>
 <div className="scroll-table"><table><thead><tr>{(ko?['예약','고객','여행','서비스','합계','입금','잔액','상태','담당자','수정일']:['Mã đơn','Khách','Chuyến đi','Dịch vụ','Tổng','Đã thu','Còn lại','Trạng thái','Phụ trách','Cập nhật']).map(x=><th key={x}>{x}</th>)}</tr></thead>
 <tbody>{rows.slice(page*15,page*15+15).map(x=><tr key={x.code}><td><button className="link-button" onClick={()=>open(x)}>{x.code}</button></td><td>{x.name} · {x.guests}</td><td>{x.destination} {x.date}</td><td>{x.count}</td>{[x.total,x.paid,x.balance].map((n,i)=><td key={i}>{money(n,x.currency)}</td>)}<td>{(['ISSUE','CANCEL_REQUESTED'].includes(x.status)||x.overdue||x.reported)&&'⚠ '}{bookingLabel(x.status,ko)}</td><td>{manage?<button className="link-button" onClick={()=>manage(x)}>{x.agent||t('담당자 배정','Phân công')} · CRM</button>:x.agent}</td><td>{when(x.updated)}</td></tr>)}</tbody></table></div>
 {!rows.length&&<p>{manage?t('예약 내역이 없습니다','Chưa có đơn'):t('여행이 없습니다','Chưa có chuyến đi')}</p>}
 <button disabled={!page} onClick={()=>go(page-1)}>‹</button> {page+1} <button disabled={(page+1)*15>=rows.length} onClick={()=>go(page+1)}>›</button></div>
}
