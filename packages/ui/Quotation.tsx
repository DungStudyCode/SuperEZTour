import { bookingAvailable } from './bookingAvailability';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {FileText,Printer,Send,X,Trash2,Search} from 'lucide-react';
import './Quotation.css';
import {marketCategory} from '../contracts/marketplace.js';
import {BookingPanel} from './Booking';
import type {Detail} from '../contracts/booking.d.ts';

type Line={ko:string;vi:string;productId:string;code:string;category:string;revision:string;image:string;date:string;end:string;option:string;optionKo:string;qty:number;krw:number;vnd:number;extraK:number;extraV:number;costK?:number;costV?:number;sumK?:number;sumV?:number};
export type Draft={title:string;lines:Line[];termsKo:string;termsVi:string;expires:string;discountK:number;discountV:number;note?:string;totalK?:number;totalV?:number};
type Version={version:number;state:string;revision:string;feedback?:string;snapshot:Draft};
export type Ledger={bookingEnabled?:boolean;replaceable?:boolean;versions:Version[];draft?:Draft;revision:string;finance:boolean;internal?:{note:string;costs:{krw:number;vnd:number}[];profitK:number;profitV:number;costK:number;costV:number}};
type Request=(args:Record<string,unknown>)=>Promise<{quotations?:Ledger;detail?:Detail}>;
type Item={name?:{ko:string;vi:string};productId?:string;productRevision?:number;productCode?:string;categoryId?:string;quantity?:number;configuration?:{departureDate?:string|null;serviceDate?:string|null;checkIn?:string|null;checkOut?:string|null;packageId?:string|null;stayId?:string|null};estimate?:{currency:string;amount:number}|null;packageName?:{ko:string;vi:string}|null;cover?:{url?:string};id?:string;price?:{amount:number;currency:string};revision?:number};
export type Seed={departure?:string|null;days?:number|null;title:string;items:Item[]};
const labels:Record<string,string[]>={SENT:['전송됨','Đã gửi'],VIEWED:['검토 중','Đã xem'],ACCEPTED:['동의 완료','Đã đồng ý'],CANCELLED:['취소됨','Đã hủy'],CHANGE_REQUESTED:['수정 요청','Yêu cầu sửa'],SUPERSEDED:['이전 견적','Đã thay thế'],EXPIRED:['기간 만료','Hết hạn']};
const money=(n=0,v=false)=>n.toLocaleString('vi-VN')+(v?' ₫':' ₩');
function line(i:Item):Line{
 const c=i.configuration,p=i.estimate??i.price,qty=i.quantity||1;
 const unit=i.estimate?i.estimate.amount/qty:p?.amount||0;
 const opt=c?.packageId||c?.stayId||'';
 return {productId:i.productId||i.id||'',category:marketCategory(i)||'',revision:String(i.productRevision??i.revision??''),code:i.productCode||'',ko:i.name?.ko||'',vi:i.name?.vi||'',qty,
 image:/^\/(assets|api\/v1\/catalog\/media|media)\//.test(i.cover?.url||'')?i.cover!.url!:'',
 date:c?.departureDate||c?.serviceDate||c?.checkIn||'',end:c?.checkOut||'',option:i.packageName?.vi||opt,optionKo:i.packageName?.ko||opt,
 krw:p?.currency==='KRW'?Math.round(unit):0,vnd:p?.currency==='VND'?Math.round(unit):0,extraK:0,extraV:0};
}
export function QuoteCard({content,open,ko,book}:{book:(v:number)=>void;content:string;open:(n:number)=>void;ko:boolean}){
 const {version,state,feedback,totalK,totalV}=JSON.parse(content);
 return <><button className="qt-card" onClick={()=>open(version)}><FileText size={18}/><strong>{ko?'여행 견적서':'Báo giá chuyến đi'} · V{version}</strong>
 <span>{labels[state]?.[ko?0:1]}</span>{totalK!=null&&<span>{money(totalK)} · {money(totalV,true)}</span>} {feedback&&<span>{feedback}</span>}</button>
 {state==='ACCEPTED'&&bookingAvailable&&<button className="qt-card" onClick={()=>book(version)}>{ko?'예약 보기':'Xem Booking'}</button>}</>
}
export function Quotation({request,admin,ko,seed,close,initial,host,stamp,direct}:{direct?:boolean;stamp?:string;host?:Element|null;request:Request;admin:boolean;ko:boolean;seed?:Seed;close:()=>void;initial:number}){
 const [booking,book]=useState(!!direct);
 const lastStamp=useRef(stamp);
 const dialog=useRef<HTMLDialogElement>(null),[ledger,set]=useState<Ledger>(),[form,edit]=useState<Draft>(),[selected,select]=useState(initial),[preview,show]=useState(false);
 const [vi,language]=useState(!ko),[v,currency]=useState(!ko),[err,error]=useState(''),[busy,wait]=useState(false),[dirty,mark]=useState(false),[feedback,write]=useState(''),[query,search]=useState(''),[items,list]=useState<Item[]>([]),[replace,replaceAt]=useState(-1);
 const t=(k:string,s:string)=>vi?s:k;
 const latest=ledger?.versions[0],version=ledger?.versions.find(x=>x.version===selected),editing=admin&&!selected;
 const snap=editing?ledger?.draft:version?.snapshot;
 const retry=useRef<{action:string;args:Record<string,unknown>;op:string}|undefined>(undefined);
 const pending=useRef(false),current=useRef(form),api=useRef(request);
 api.current=request;
 const fail=t('저장되지 않았습니다. 연결과 입력값을 확인하고 최신 버전을 다시 확인하세요.','Chưa cập nhật. Kiểm tra kết nối, dữ liệu và phiên bản mới nhất.');
 async function send(action:string,args:Record<string,unknown>={}){
  if(pending.current)return;
  pending.current=true;wait(true);error('');
  try{
   const op=retry.current?.action===action&&retry.current.args===args?retry.current.op:crypto.randomUUID();
   retry.current={action,args,op};
   const result=(await api.current({action,op,...args})).quotations;
   if(!result)throw Error();
   retry.current=undefined;
   // Never adopt a newer revision for an older local form when returning from history.
   if(action==='quotes'&&form&&!editing&&ledger?.revision!==result.revision){
    edit(undefined);current.current=undefined;
   }
   set(result);
   if(action==='ACCEPTED'&&result.bookingEnabled)book(true);
   if(action==='DRAFT'&&current.current===args.quote)mark(false);
   if(action==='SENT'||action==='CANCELLED'){select(result.versions[0].version);show(false);edit(undefined);current.current=undefined}
   if(action==='CHANGE_REQUESTED')write('');
   if(action==='DRAFT'&&result.revision!==op){
    mark(true);error(fail);
   }
   return result;
  }catch{error(fail)}finally{pending.current=false;wait(false)}
 }
 useEffect(()=>{
  const el=dialog.current!;el.showModal();void send('quotes');
  return ()=>el.close()
 },[]);
 useEffect(()=>{
  if(!ledger)return;
  if(lastStamp.current!==stamp&&!busy&&!dirty&&!err){
   lastStamp.current=stamp;
   if(!editing)void send('quotes');
  }
  if(!admin&&version?.state==='SENT'&&!busy&&!err)void send('VIEWED',{version:selected,revision:version.revision});
  if(editing&&!ledger.replaceable&&latest?.state==='ACCEPTED'){select(latest.version);return}
  if(!editing||form)return;
  const base=ledger.draft||latest?.snapshot||{title:seed?.title||'',lines:seed?.items.map(line)||[],discountK:0,discountV:0,termsKo:'',termsVi:'',expires:''};
  const next={...base,note:ledger.internal?.note||'',lines:base.lines.map((l,i)=>({...l,costK:ledger.internal?.costs[i]?.krw||0,costV:ledger.internal?.costs[i]?.vnd||0}))};
  current.current=next;edit(next);mark(!ledger.draft)
 },[ledger,selected,busy,stamp,dirty,err]);
 function change(p:Partial<Draft>){if(!pending.current)retry.current=undefined;current.current={...form!,...p};edit(current.current);mark(true);error('')}
 const args={quote:form,version:(latest?.version||0)+1,revision:ledger?.revision};
 useEffect(()=>{
  if(!editing||!dirty||busy||err||!form)return;
  const timer=setTimeout(()=>void send('DRAFT',args),650);
  return ()=>clearTimeout(timer);
 },[editing,form,dirty,busy,err]);
 useEffect(()=>{
  list([]);if(!query.trim())return;
  const ac=new AbortController();
  const timer=setTimeout(async()=>{
   try{
    const r=await fetch('/api/v1/catalog/products?limit=12&page=1&privateTourPlacement=marketplace&q='+encodeURIComponent(query.trim()),{signal:ac.signal});
    if(!r.ok)throw Error();
    list((await r.json()).items)
   }catch{if(!ac.signal.aborted)error(fail)}
  },300);
  return ()=>{clearTimeout(timer);ac.abort()}
 },[query]);
 function dismiss(){if(!busy&&(!dirty||confirm(t('저장하지 않고 닫을까요?','Đóng và bỏ thay đổi chưa lưu?'))))close()}
 function act(action:string){
  if(confirm(action==='ACCEPTED'&&ledger?.bookingEnabled?t('견적에 동의하고 예약을 요청할까요?','Đồng ý và tạo yêu cầu Booking bằng '+(v?'VND':'KRW')+'?'):t('확인하시겠어요?','Xác nhận thao tác này?')))void send(action,action==='SENT'?args:{version:selected,revision:version?.revision,content:feedback,...(action==='ACCEPTED'?{quote:{currency:v?'VND':'KRW'}}:{})})
 }
 const previous=ledger?.versions.find(x=>x.version===(selected||args.version)-1)?.snapshot;
 const total=(d:Draft)=>v?d.totalV!:d.totalK!;
 const financial=ledger?.internal;
 const editable=editing&&form&&!preview;
 return createPortal(<dialog className="qt" onKeyDown={e=>e.stopPropagation()} ref={dialog} onCancel={e=>{e.preventDefault();dismiss()}}>
 <header><strong><FileText size={19}/> {booking?t('예약 관리','Đặt dịch vụ'):editing&&!preview?t('견적 작성','Tạo báo giá'):t('여행 견적서','Báo giá của bạn')} · V{selected||args.version}</strong>
 <button onClick={()=>language(!vi)}>{vi?'VI':'KO'} ⇄</button>
 <button hidden={booking} onClick={()=>currency(!v)}>{v?'VND':'KRW'} ⇄</button>
 {!booking&&!admin&&!editable&&<button onClick={()=>window.print()} aria-label="PDF"><Printer size={18}/></button>}
 <button disabled={busy} onClick={dismiss} aria-label={t('닫기','Đóng')}><X size={18}/></button></header>
 {booking&&ledger?.bookingEnabled&&version?.state==='ACCEPTED'&&snap?<BookingPanel call={request} admin={admin} ko={!vi} quote={snap} version={version.version}
 back={()=>book(false)} chat={close} refresh={()=>{book(false);void send('quotes')}}/>:<>
 <main>
 {err&&<p role="alert">{err} <button onClick={()=>{
   const attempt=retry.current;
   if(attempt&&(!dirty||attempt.args.quote===form))void send(attempt.action,attempt.args);
   else void send(dirty?'DRAFT':'quotes',dirty?args:{});
  }}>{t('다시 시도','Thử lại')}</button></p>}
 {busy&&<small role="status">{t('처리 중…','Đang cập nhật…')}</small>}
 {ledger&&<nav>{admin&&(ledger.replaceable||latest?.state!=='ACCEPTED')&&<button disabled={busy||dirty} onClick={()=>{select(0);show(false)}}>{t('초안','Bản nháp')}</button>}
 {ledger.versions.map(x=><button disabled={busy||dirty} aria-pressed={selected===x.version} key={x.version} onClick={()=>{select(x.version);show(false)}}>V{x.version} · {labels[x.state]?.[vi?1:0]}</button>)}</nav>}
 {latest?.feedback&&<p>{latest.feedback}</p>}
 {editable&&<><input aria-label={t('일정','Hành trình')} value={form.title} onChange={e=>change({title:e.target.value})}/>
 <h3>{t('견적 내역','Chi tiết báo giá')} · {form.lines.length}</h3>
 <label><Search size={16}/> {replace<0?t('서비스 추가','Thêm dịch vụ'):t('교체','Thay thế')+' #'+(replace+1)}<input type="search" maxLength={120} value={query} onChange={e=>search(e.target.value)}/></label>
 {items.map(i=><button key={i.id} onClick={()=>{const lines=form.lines.slice();const next=line(i);if(replace>=0){next.date=lines[replace].date;next.end=lines[replace].end}lines[replace<0?lines.length:replace]=next;change({lines});search('');list([]);replaceAt(-1)}}>{vi?i.name?.vi:i.name?.ko}</button>)}
 <div className="qt-days">
 {Array.from({length:Math.min(999,seed?.days||1)},(_,index)=>{
 const date=seed?.departure?new Date(Date.parse(seed.departure)+86400000*index).toISOString().slice(0,10):'';
 return <button key={index} disabled={form.lines.length>=40} onClick={()=>change({lines:[...form.lines,{...line({}),date}]})}>+ {t('일차','Ngày')} {index+1} · {date}</button>
 })}
 </div>
 {form.lines.map((l,i)=>{
  const move=(delta:number)=>{const lines=[...form.lines];lines.splice(i,1);lines.splice(i+delta,0,l);change({lines})};
  const patch=(p:Partial<Line>)=>change({lines:form.lines.map((r,j)=>i===j?{...r,...p}:r)});
  return <section key={i}><div className="qt-row">{l.image&&<img src={l.image} alt="" onError={e=>{e.currentTarget.hidden=true}}/>}<strong>{vi?l.vi:l.ko} · {l.code}</strong>
  {!dirty&&snap?.lines[i]&&<b>{money(v?snap.lines[i].sumV:snap.lines[i].sumK,v)}</b>}</div>
  <button disabled={!i} onClick={()=>move(-1)} aria-label={t('위로','Lên')}>↑</button>
  <button disabled={i===form.lines.length-1} onClick={()=>move(1)} aria-label={t('아래로','Xuống')}>↓</button>
  {!l.productId&&<div className="qt-grid"><label>KO<input value={l.ko} onChange={e=>patch({ko:e.target.value})}/></label><label>VI<input value={l.vi} onChange={e=>patch({vi:e.target.value})}/></label></div>}
  <div className="qt-grid">{(['qty','date','end','optionKo','option','krw','vnd','extraK','extraV',...ledger?.finance?['costK','costV'] as const:[]] as const).map((key,j)=>{
  const num=typeof l[key]==='number';
  return <label key={key}>{(vi?['SL','Ngày dùng','Kết thúc','Gói KO','Gói VI','Đơn giá ₩','Đơn giá ₫','Phụ thu ₩','Phụ thu ₫','Vốn ₩','Vốn ₫']:['수량','이용일','종료일','옵션 KO','옵션 VI','단가 ₩','단가 ₫','추가 ₩','추가 ₫','원가 ₩','원가 ₫'])[j]}
  <input type={num?'number':j===1||j===2?'date':'text'} min={num?0:undefined} value={l[key]??''} onChange={e=>patch({[key]:num?Number(e.target.value):e.target.value})}/></label>})}</div>
  <button onClick={()=>{replaceAt(i);dialog.current?.querySelector<HTMLInputElement>('input[type=search]')?.focus()}}>{t('교체','Thay thế')}</button>
  <button aria-label={t('삭제','Xóa')} onClick={()=>{if(confirm(t('삭제할까요?','Xóa dịch vụ?'))){replaceAt(-1);change({lines:form.lines.filter((_,j)=>j!==i)})}}}><Trash2 size={15}/></button>
  </section>})}
 <div className="qt-grid">{(['discountK','discountV'] as const).map(k=><label key={k}>{t('할인','Ưu đãi')} {k==='discountK'?'₩':'₫'}<input type="number" min="0" value={form[k]} onChange={e=>change({[k]:Number(e.target.value)})}/></label>)}
 <label>{t('유효 기간','Hiệu lực đến')}<input type="date" value={form.expires} onChange={e=>change({expires:e.target.value})}/></label></div>
 {(['termsKo','termsVi'] as const).map(k=><label key={k}>{t('조건','Điều kiện')} {k.slice(-2).toUpperCase()}<textarea value={form[k]} onChange={e=>change({[k]:e.target.value})}/></label>)}
 {ledger?.finance&&<details><summary>{t('내부 정보','Chi phí & ghi chú nội bộ')}</summary><textarea value={form.note} onChange={e=>change({note:e.target.value})}/>
 {financial&&!dirty&&(financial.costs.length&&financial.costs.every(x=>x.krw>0&&x.vnd>0)?<p>{t('원가','Vốn')} {money(financial.costK)} / {money(financial.costV,true)} · {t('이익','Lợi nhuận')} {money(financial.profitK)} / {money(financial.profitV,true)}</p>:<p>{t('원가 정보 부족','Chưa đủ dữ liệu tính lợi nhuận')}</p>)}</details>}
 </>}
 {!editable&&snap&&<>
 <div className="qt-hero" style={snap.lines[0]?.image?{backgroundImage:'linear-gradient(90deg,#102b40cb,transparent),url("'+snap.lines[0].image+'")'}:undefined}>
 <small>SUPER EZ · VIETNAM</small><h2>{snap.title}</h2>{t('유효 기간','Hiệu lực đến')} {snap.expires} (UTC+7)</div>
 <h3>{t('포함 서비스','Dịch vụ')} · {snap.lines.length}</h3>
 {snap.lines.map((l,i)=><section className="qt-row" key={i}>{l.image&&<img src={l.image} alt="" onError={e=>{e.currentTarget.hidden=true}}/>}
 <div><strong>{vi?l.vi:l.ko}</strong><small>{vi?l.option:l.optionKo} {l.date} {l.end}</small></div>
 <div><strong>{money(v?l.sumV:l.sumK,v)}</strong><small>{money(v?l.vnd:l.krw,v)} × {l.qty} + {money(v?l.extraV:l.extraK,v)}</small></div></section>)}
 {previous&&<details><summary>{t('이전 견적','So với phiên bản trước')} · Δ {money(total(snap)-total(previous),v)}</summary>
 {previous.lines.map((l,i)=><p key={i}>{vi?l.vi:l.ko} · {vi?l.option:l.optionKo} · {l.date} × {l.qty} · {money(v?l.sumV:l.sumK,v)}</p>)}</details>}
 </>}
 {snap&&(!dirty||!editing)&&<div className="qt-total"><p>{t('소계','Tạm tính')} · {money(total(snap)+(v?snap.discountV:snap.discountK),v)}</p>{t('할인','Ưu đãi')} −{money(v?snap.discountV:snap.discountK,v)}
 <h3>{t('총 견적 금액','Tổng báo giá')} · {money(total(snap),v)}</h3></div>}
 {!editable&&snap&&<><p>{vi?snap.termsVi:snap.termsKo}</p><small>{ledger?.bookingEnabled?t('동의 시 예약 요청이 생성됩니다. 서비스 확정 및 결제는 별도입니다.','Đồng ý sẽ tạo yêu cầu Booking. Dịch vụ và thanh toán cần xác nhận riêng.'):t('견적 동의는 예약 또는 결제가 아닙니다.','Đồng ý phương án tư vấn không tạo đặt chỗ hoặc thanh toán.')}</small></>}
 {!admin&&version&&['SENT','VIEWED'].includes(version.state)&&<textarea placeholder={t('수정 요청 사항','Nội dung cần điều chỉnh')} value={feedback} onChange={e=>write(e.target.value)}/>}
 </main>
 <footer><button disabled={busy} onClick={dismiss}>Chat</button>
 {ledger?.bookingEnabled&&version?.state==='ACCEPTED'&&<button className="qt-primary bk-open" onClick={()=>book(true)}>{admin?t('예약 관리','Quản lý đặt dịch vụ'):t('예약 보기','Xem Booking')}</button>}
 {editing&&form&&<><small>{dirty?t('미저장','Chưa lưu'):t('저장됨','Đã lưu')}</small>
 <button disabled={busy||dirty} onClick={()=>show(!preview)}>{preview?t('편집','Chỉnh sửa'):t('미리보기','Xem trước')}</button>
 <button className="qt-primary" disabled={busy||dirty||!form.lines.length} onClick={()=>act('SENT')}><Send size={14}/>{t('견적 보내기','Gửi báo giá')}</button></>}
 {admin&&version&&['SENT','VIEWED','CHANGE_REQUESTED'].includes(version.state)&&<button disabled={busy} onClick={()=>act('CANCELLED')}>{t('취소','Hủy báo giá')}</button>}
 {!admin&&version&&['SENT','VIEWED'].includes(version.state)&&<>
 <button disabled={busy||!feedback.trim()} onClick={()=>act('CHANGE_REQUESTED')}>{t('수정 요청','Yêu cầu sửa')}</button>
 <button className="qt-accept" disabled={busy} onClick={()=>act('ACCEPTED')}>{t('견적 동의','Đồng ý')}</button></>}
 </footer>
 </>}
 </dialog>,host||document.body)
}
