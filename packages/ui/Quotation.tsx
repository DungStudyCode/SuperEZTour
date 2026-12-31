import { bookingAvailable } from './bookingAvailability';
import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowLeft,FileText,Globe,Printer,Send,X,Undo2,MessageSquare,Check,Pencil} from 'lucide-react';
import './Quotation.css';
import {CustomerQuote} from './CustomerQuote';
import {Composer} from './QuoteComposer';
import {marketCategory} from '../contracts/marketplace.js';
import {BookingPanel} from './Booking';
import type {Detail} from '../contracts/booking.d.ts';

export type Line={mode?:'catalog'|'manual';usage?:Record<string,string>;manualK?:number;manualV?:number;slug?:string;packageId?:string;day?:number;from?:string;to?:string;billing?:string;ko:string;vi:string;productId:string;code:string;category:string;revision:string;image:string;date:string;end:string;option:string;optionKo:string;qty:number;krw:number;vnd:number;extraK:number;extraV:number;costK?:number;costV?:number;sumK?:number;sumV?:number};
type Pair={vi:string;ko:string};
export type Draft={currency?:"KRW"|"VND";plan?:{destination?:Pair;adults?:number;children?:number;balanceK?:number;balanceV?:number;included?:Pair;excluded?:Pair;tour:boolean;days:number;start:string;deposit:number;bundle:boolean;depositK?:number;depositV?:number};title:string;lines:Line[];termsKo:string;termsVi:string;expires:string;discountK:number;discountV:number;note?:string;totalK?:number;totalV?:number};
type Version={at?:string;version:number;state:string;revision:string;feedback?:string;snapshot:Draft};
export type Ledger={ages?:number[];bookingEnabled?:boolean;replaceable?:boolean;versions:Version[];draft?:Draft;revision:string;finance:boolean;internal?:{note:string;costs:{krw:number;vnd:number}[];profitK:number;profitV:number;costK:number;costV:number}};
type Request=(args:Record<string,unknown>)=>Promise<{quotations?:Ledger;detail?:Detail}>;
export type Item={slug?:string;name?:{ko:string;vi:string};productId?:string;productRevision?:number;productCode?:string;categoryId?:string;quantity?:number;configuration?:{tierCounts?:Record<string,number>;adults?:number;childAges?:number[];players?:number;holes?:number;upgradeIds?:string[];pickupZoneId?:string|null;preferredTimeWindow?:string|null;departureDate?:string|null;serviceDate?:string|null;checkIn?:string|null;checkOut?:string|null;packageId?:string|null;stayId?:string|null};estimate?:{currency:string;amount:number}|null;packageName?:{ko:string;vi:string}|null;cover?:{url?:string};id?:string;price?:{amount:number;currency:string};revision?:number};
export type Seed={destinationName?:(id:string)=>Pair;titleKo?:string;adults?:number;children?:number;ages?:number[];packageId?:string;surcharges?:string[];customer?:string;destination?:string;request?:string;tour?:boolean;budget?:{currency:string;maximum:number}|null;departure?:string|null;days?:number|null;title:string;items:Item[]};
const labels:Record<string,string[]>={SENT:['전송됨','Đã gửi'],VIEWED:['검토 중','Đã xem'],ACCEPTED:['동의 완료','Đã đồng ý'],CANCELLED:['취소됨','Đã hủy'],CHANGE_REQUESTED:['수정 요청','Yêu cầu sửa'],SUPERSEDED:['이전 견적','Đã thay thế'],EXPIRED:['기간 만료','Hết hạn']};
const money=(n=0,v=false)=>n.toLocaleString('vi-VN')+(v?' ₫':' ₩');
export function line(i:Item):Line{
 const c=i.configuration,p=i.estimate??i.price,qty=i.estimate?1:i.quantity||1;
 const unit=i.estimate?.amount||0;
 const opt=c?.packageId||c?.stayId||'';
 const cfg=(c||{}) as Record<string,unknown>;
 const data:Record<string,unknown>={adults:c?.adults,children:c?.childAges?.length,ages:c?.childAges?.join(','),players:c?.players,holes:c?.holes,
  time:cfg.startTime||cfg.pickupTime||c?.preferredTimeWindow,duration:cfg.durationMinutes,language:cfg.languageCode,scope:cfg.areaId,
  room:cfg.roomTypeId,rooms:cfg.roomCount,guests:cfg.guests??cfg.groupSize??cfg.passengers,
  route:[cfg.pickupPlaceId,cfg.dropoffPlaceId].filter(Boolean).join(' → '),cabin:cfg.cabinTypeId,pickup:c?.pickupZoneId,hotel:cfg.hotel,ticket:cfg.ticketTypeId,treatment:cfg.treatmentId,
  units:i.quantity,upgrades:c?.upgradeIds?.join(','),...Object.fromEntries(Object.entries(c?.tierCounts??{}).map(([k,n])=>['tier-'+k,n]))};
 const usage=Object.fromEntries(Object.entries(data).filter(([,x])=>x!=null&&x!=='').map(([k,x])=>[k,String(x)]));
 return {usage,slug:i.slug,packageId:c?.packageId||c?.stayId||'',productId:i.productId||i.id||'',category:marketCategory(i)||'',revision:String(i.productRevision??i.revision??''),code:i.productCode||'',ko:i.name?.ko||'',vi:i.name?.vi||'',qty,
 image:/^\/(assets|api\/v1\/catalog\/media|media)\//.test(i.cover?.url||'')?i.cover!.url!:'',
 date:c?.departureDate||c?.serviceDate||c?.checkIn||'',end:c?.checkOut||'',option:i.packageName?.vi||opt,optionKo:i.packageName?.ko||opt,
 krw:p?.currency==='KRW'?Math.round(unit):0,vnd:p?.currency==='VND'?Math.round(unit):0,extraK:0,extraV:0};
}
export function QuoteCard({content,open,ko,book,admin}:{admin?:boolean;book:(v:number)=>void;content:string;open:(n:number)=>void;ko:boolean}){
 const {version,state,feedback,totalK,totalV,currency}=JSON.parse(content);
 return <><button className="qt-card" onClick={()=>open(version)}><FileText size={18}/><strong>{ko?'여행 견적서':'Báo giá chuyến đi'}</strong>
 <span>{labels[state]?.[ko?0:1]}</span>{totalK!=null&&<span>{currency?money(currency==='VND'?totalV:totalK,currency==='VND'):money(totalK)+' · '+money(totalV,true)}</span>} {feedback&&<span>{feedback}</span>}</button>
 {state==='ACCEPTED'&&bookingAvailable&&<button className="qt-card" onClick={()=>book(version)}>{admin?(ko?'예약 보기':'Xem Booking'):(ko?'내 여행':'Chuyến đi của tôi')}</button>}</>
}
export function Quotation({page,chat,request,admin,ko,seed,close,initial,host,stamp,direct}: {page?:{payment?:boolean;pay?:()=>void;back:()=>void;visit:(version:number,booking:boolean)=>void};chat?:(ko:boolean)=>React.ReactNode;direct?:boolean;stamp?:string;host?:Element|null;request:Request;admin:boolean;ko:boolean;seed?:Seed;close:()=>void;initial:number}){
 const [booking,book]=useState(!!direct);
 const lastStamp=useRef(stamp);
 const dialog=useRef<HTMLDialogElement>(null),[ledger,set]=useState<Ledger>(),[form,edit]=useState<Draft>(),[selected,select]=useState(initial),[preview,show]=useState(false);
 const [vi,language]=useState(!ko),[pref,setPref]=useState(!ko),[err,error]=useState(''),[busy,wait]=useState(false),[dirty,mark]=useState(false),[feedback,write]=useState('');
 const t=(k:string,s:string)=>vi?s:k;
 const latest=ledger?.versions[0],version=ledger?.versions.find(x=>x.version===selected),editing=admin&&!selected;
 const snap=editing?ledger?.draft:version?.snapshot;
 const chosen=editing?form?.currency:snap?.currency;
 const v=chosen?chosen==='VND':pref;
 function currency(next:boolean){
  if(editing&&form&&!preview)change({currency:next?'VND':'KRW'});
  else setPref(next);
 }
 const retry=useRef<{action:string;args:Record<string,unknown>;op:string}|undefined>(undefined);
 const pending=useRef(false),current=useRef(form),api=useRef(request);
 api.current=request;
 const fail=t('저장되지 않았습니다. 연결과 입력값을 확인하고 최신 내용을 다시 확인하세요.','Chưa cập nhật. Kiểm tra kết nối, dữ liệu và thay đổi mới nhất.');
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
   set({...result,ages:result.ages??ledger?.ages});
   if(action==='ACCEPTED'&&result.bookingEnabled&&result.versions.some(x=>x.version===selected&&x.state==='ACCEPTED')){
    if(page)page.visit(selected,true);else book(true);
   }
   if(action==='DRAFT'&&current.current===args.quote)mark(false);
   if(action==='SENT'||action==='CANCELLED'){history.current=[];select(result.versions[0].version);show(false);edit(undefined);current.current=undefined}
   if(action==='CHANGE_REQUESTED')write('');
   if(action==='DRAFT'&&result.revision!==op){
    mark(true);error(fail);
   }
   return result;
  }catch{error(fail)}finally{pending.current=false;wait(false)}
 }
 useEffect(()=>{
  const el=dialog.current;el?.showModal();void send('quotes');
  return ()=>el?.close()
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
  const base:Draft=ledger.draft||latest?.snapshot||{title:seed?.title||'',lines:seed?.tour?[]:seed?.items.map(line)||[],discountK:0,discountV:0,termsKo:'',termsVi:'',expires:''};
   const next:Draft={...base,currency:base.currency??(pref?'VND':'KRW'),plan:base.plan??{tour:!!seed?.tour,adults:seed?.adults,children:seed?.children,destination:seed?.destinationName?.(seed?.destination||""),days:Math.max(1,seed?.days||1),start:seed?.departure||'',deposit:0,bundle:false},note:ledger.internal?.note||'',lines:base.lines.map((l,i)=>({...l,costK:ledger.internal?.costs[i]?.krw||0,costV:ledger.internal?.costs[i]?.vnd||0}))};
  current.current=next;edit(next);mark(!ledger.draft||!base.currency)
 },[ledger,selected,busy,stamp,dirty,err,form]);
 const history=useRef<Draft[]>([]);
 function change(p:Partial<Draft>,undo=false){if(!undo&&form)history.current=[...history.current.slice(-29),form];if(!pending.current)retry.current=undefined;current.current={...current.current!,...p};edit(current.current);mark(true);error('')}
 const args={quote:form,version:(latest?.version||0)+1,revision:ledger?.revision};
 useEffect(()=>{
  if(!editing||!dirty||busy||err||!form)return;
  const timer=setTimeout(()=>void send('DRAFT',args),650);
  return ()=>clearTimeout(timer);
 },[editing,form,dirty,busy,err]);

 function dismiss(){if(!busy&&(!dirty||confirm(t('저장하지 않고 닫을까요?','Đóng và bỏ thay đổi chưa lưu?'))))close()}
 function act(action:string){
  if(confirm(action==='ACCEPTED'&&ledger?.bookingEnabled?t('견적에 동의하고 예약을 요청할까요?','Đồng ý và thêm vào Chuyến đi của tôi bằng '+(v?'VND':'KRW')+'?'):t('확인하시겠어요?','Xác nhận thao tác này?')))void send(action,action==='SENT'?args:{version:selected,revision:version?.revision,content:feedback,...(action==='ACCEPTED'?{quote:{currency:v?'VND':'KRW'}}:{})})
 }
 const previous=ledger?.versions.find(x=>x.version===(selected||args.version)-1)?.snapshot;

 const editable=editing&&form&&!preview;
 const viewing=!booking&&!editable&&snap;
 const [revise,toggle]=useState(false);
 const [now,tick]=useState(Date.now);
 useEffect(()=>{
  toggle(false);write('');
  dialog.current?.querySelector('main')?.scrollTo(0,0);
  if(!viewing)return;
  tick(Date.now());
  const end=Date.parse(viewing.expires+'T23:59:59+07:00');
  let timer:ReturnType<typeof setTimeout>;
  function refresh(){const delay=end-Date.now();if(delay>0)timer=setTimeout(refresh,Math.min(delay,2147483647));else tick(Date.now())}
  refresh();return ()=>clearTimeout(timer);
 },[selected,preview,snap?.expires,!!viewing]);
 const expired=!!snap&&Date.parse(snap.expires+'T23:59:59+07:00')<=now;
 const actionable=!admin&&version&&version===latest&&['SENT','VIEWED'].includes(version.state)&&!expired;
 const historyNav=<> {ledger&&<nav>{admin&&(ledger.replaceable||latest?.state!=='ACCEPTED')&&<button disabled={busy||dirty} onClick={()=>{select(0);show(false)}}>{t('초안','Bản nháp')}</button>}
 {ledger.versions.map(x=><button disabled={busy||dirty} aria-pressed={selected===x.version} key={x.version} onClick={()=>{if(page)return page.visit(x.version,false);select(x.version);show(false)}}>{x.at?new Date(x.at).toLocaleString(vi?'vi-VN':'ko-KR')+' · ':''}{labels[x.state]?.[vi?1:0]}</button>)}</nav>}
</>;
 const display={quote:snap!,vi,v,previous,number:selected||args.version,status:version?labels[expired&&['SENT','VIEWED','CHANGE_REQUESTED'].includes(version.state)?'EXPIRED':version.state]?.[vi?1:0]||version.state:t('미리보기','Xem trước')};
 const content=<>
  {!(page&&viewing&&!admin)&&<header className={page&&booking&&!admin?'tc-booking-bar':undefined}>{page&&<button className="tc-back" onClick={page.back} aria-label={t('뒤로','Quay lại')}><ArrowLeft size={16}/><span className="tc-back-label">{t('뒤로','Quay lại')}</span></button>}<strong>{!viewing&&!(page&&booking&&!admin)&&<FileText size={19}/>}<span className="tc-doc-title">{booking?(admin?t('예약 관리','Đặt dịch vụ'):t('내 여행','Chuyến đi của tôi')):editing&&!preview?t('견적 작성','Soạn báo giá'):t('여행 견적서','Báo giá của bạn')}</span></strong>
 <button hidden={!!(page&&booking&&!admin)} className="tc-lang-btn" onClick={()=>language(!vi)} aria-label={vi?'Chuyển sang tiếng Hàn':'한국어/베트남어 전환'}><Globe size={15}/><span>{vi?'VI':'KO'}</span></button>
 <button hidden={booking} disabled={!!chosen&&(!editing||preview)} onClick={()=>currency(!v)}>{v?'VND':'KRW'} {chosen&&(!editing||preview)?'':'⇄'}</button>
 {viewing&&<button onClick={()=>window.print()} aria-label="PDF"><Printer size={18}/></button>}
 {!page&&<button disabled={busy} onClick={dismiss} aria-label={t('닫기','Đóng')}><X size={18}/></button>}</header>}
 {page&&ledger&&!version&&<p role="alert">{t('견적서를 찾을 수 없습니다.','Không tìm thấy báo giá.')}</p>}
 {booking&&ledger?.bookingEnabled&&version?.state==='ACCEPTED'&&snap?<BookingPanel payment={page?.payment} pay={page?.pay} standalone={!!page} call={request} admin={admin} ko={!vi} quote={snap} version={version.version}
 back={()=>page?page.visit(selected,!!page.payment):book(false)} chat={close} refresh={()=>{book(false);void send('quotes')}}/>:<>
 <main>
 {err&&<p role="alert">{err} <button onClick={()=>{
   const attempt=retry.current;
   if(attempt&&(!dirty||attempt.args.quote===form))void send(attempt.action,attempt.args);
   else void send(dirty?'DRAFT':'quotes',dirty?args:{});
  }}>{t('다시 시도','Thử lại')}</button>{editable&&<button onClick={async()=>{if(confirm(t('변경을 버릴까요?','Bỏ thay đổi và tải bản mới nhất?'))&&await send('quotes')){history.current=[];edit(undefined);mark(false);select(0);show(false)}}}>{t('다시 로드','Tải lại')}</button>}</p>}
 {busy&&<small role="status">{t('처리 중…','Đang cập nhật…')}</small>}
 {editable&&historyNav}
 {editable&&latest?.feedback&&<p>{latest.feedback}</p>}
 {editable&&ledger&&<Composer {...{form,change,seed:seed&&{...seed,ages:seed.ages??ledger.ages},vi,v,currency,ledger,chat:chat?.(!vi),dirty}} actions={<>
 <button disabled={!history.current.length} onClick={()=>change(history.current.pop()!,true)}><Undo2 size={15}/>{t('실행 취소','Hoàn tác')}</button>
 <button disabled={busy||dirty} onClick={()=>show(true)}>{t('미리보기','Xem trước')}</button>
 <button className="qt-primary" disabled={busy||dirty||!form.lines.length||!!(form.plan?.tour&&!form.lines[0]?.productId)} onClick={()=>act('SENT')}><Send size={15}/>{t('견적 보내기','Gửi báo giá')}</button>
 </>}/>}
 {viewing&&<CustomerQuote key={display.number} {...display} history={(ledger?.versions.length??0)>1||version?.feedback?<>{(ledger?.versions.length??0)>1&&historyNav}{version?.feedback&&<p>{version.feedback}</p>}</>:null} actions={<>
 {actionable&&<button className="cq-agree" disabled={busy} onClick={()=>act('ACCEPTED')}><Check size={17}/>{t('견적 동의','Đồng ý lịch trình và giá')}</button>}
 {ledger?.bookingEnabled&&version?.state==='ACCEPTED'&&<button className="cq-agree bk-open" disabled={busy} onClick={()=>page?page.visit(selected,true):book(true)}>{admin?t('예약 관리','Quản lý đặt dịch vụ'):t('내 여행','Chuyến đi của tôi')}</button>}
 {editing&&form&&<><button disabled={busy||dirty} onClick={()=>show(false)}>{t('편집','Chỉnh sửa')}</button>
 <button className="cq-agree" disabled={busy||dirty||!form.lines.length} onClick={()=>act('SENT')}><Send size={14}/>{t('견적 보내기','Gửi báo giá')}</button></>}
 <button disabled={busy} onClick={dismiss}><MessageSquare size={16}/> Chat</button>
 {admin&&version&&['SENT','VIEWED','CHANGE_REQUESTED'].includes(version.state)&&<button disabled={busy} onClick={()=>act('CANCELLED')}>{t('취소','Hủy báo giá')}</button>}
 {actionable&&<><button disabled={busy} onClick={()=>toggle(!revise)}><Pencil size={15}/>{t('수정 요청','Yêu cầu sửa')}</button>
 {revise&&<><textarea autoFocus aria-label={t('수정 요청 사항','Nội dung cần điều chỉnh')} placeholder={t('수정 요청 사항','Nội dung cần điều chỉnh')} value={feedback} onChange={e=>write(e.target.value)}/>
 <button className="cq-agree" disabled={busy||!feedback.trim()} onClick={()=>act('CHANGE_REQUESTED')}>{t('요청 보내기','Gửi yêu cầu sửa')}</button></>}</>}
 <small>{ledger?.bookingEnabled?t('동의 시 예약 요청이 생성됩니다. 결제는 별도입니다.','Đồng ý để thêm vào Chuyến đi của tôi, chưa phát sinh thanh toán.'):t('예약이나 결제는 진행되지 않습니다.','Đồng ý chưa tạo đặt chỗ hoặc thanh toán.')}</small>
 </>}/>}
 {viewing&&createPortal(<div className="qt cq cq-print"><CustomerQuote {...display} printing history={null} actions={null}/></div>,document.body)}
 </main>
 </>}
 </>;
 if(page)return <section className={viewing?'qt cq tc-document':'qt tc-document'}>{content}</section>;
 return createPortal(<dialog className={editable?"qt qt-wide":viewing?"qt cq":"qt"} onKeyDown={e=>e.stopPropagation()} ref={dialog} onCancel={e=>{if(e.target===e.currentTarget){e.preventDefault();dismiss()}}}>{content}</dialog>,host||document.body)
}
