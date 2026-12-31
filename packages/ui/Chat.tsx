import {subscribeChat} from './chatStream';
import {enqueue,restore,removePending,type Recovery} from './chatOutbox';
import {useState,useEffect,useRef} from 'react';
import {ArrowUp,Paperclip,MessageCircle,ChevronLeft,Copy} from 'lucide-react';
import './Chat.css';
import {bookingLabel} from './Booking';
import type {BookingRow,Detail} from '../contracts/booking.d.ts';
import {Quotation,QuoteCard,type Ledger,type Seed} from './Quotation';

type Call=(body:Record<string,unknown>)=>Promise<ChatResult>;
type Row={id:string;ref:string;unread:number;status:string;destination?:string;reminder?:string};
type Message={id:string;kind:string;content:string;sent:string;admin:boolean};
export type ChatResult={recovery?:Recovery;detail?:Detail;bookings?:BookingRow[];quotations?:Ledger;destination?:string;messages?:Message[];items?:Row[];file?:string;agent?:string;status?:string;seen?:string;typing?:boolean;templates?:{label:string;content:string}[];reminder?:string};
type Props={onTrip?:(version:number,booking:boolean)=>void;embedded?:boolean;cover?:(id:string)=>string|undefined;seed?:Seed;customerName?:string;replyKo?:boolean;active?:boolean;destination?:(id:string)=>string;call:Call;admin?:boolean;ko?:boolean};
const labels=(ko?:boolean)=>(kr:string,vi:string)=>ko?kr:vi;
export async function customerChat(body:Record<string,unknown>):Promise<ChatResult>{
 const r=await fetch('/api/v1/customer/chat',{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(9000)});
 if(!r.ok)throw Object.assign(new Error(),{status:r.status});
 return r.json();
}

export function Inbox({call,admin,ko,open,destination,compact}:{compact?:boolean;open:(id:string)=>void}&Props){
 const [state,status]=useState('');
 const [loading,load]=useState(true);
 const [unavailable,setUnavailable]=useState(false);
 const [items,set]=useState<Row[]>([]),[query,search]=useState(''),[only,filter]=useState(false),[error,fail]=useState(false);
 const t=labels(ko);
 useEffect(()=>{
  let active=true;
  async function list(){
   try{if(!document.hidden){const r=await call({action:'list'});if(active){set(r.items||[]);load(false);fail(false)}}}
   catch(e){
    if(active){
     set([]);load(false);fail(true);
     if(!admin&&(e as {status?:number}).status===404){setUnavailable(true);return}
    }
   }

  }
  const off=subscribeChat(!!admin,list);return()=>{active=false;off()};
 },[call,admin]);
 const states:Record<string,string>={NEW:t('신규','Mới'),CONTACTED:t('연락 완료','Đã liên hệ'),CONSULTING:t('상담 중','Đang tư vấn'),QUOTED:t('견적','Đã báo giá'),CONFIRMED:t('확정','Đã xác nhận'),CLOSED:t('종료','Đã đóng')};
 const rows=items.filter(x=>(!state||state===x.status)&&(!only||x.unread)&&x.ref.includes(query.toUpperCase()));
 if(unavailable)return <section className="sez-inbox"><span role="status">{t('현재 상담 메시지를 이용할 수 없습니다. 잠시 후 다시 시도해 주세요.','Tin nhắn tư vấn hiện chưa khả dụng. Vui lòng thử lại sau.')}</span></section>;
 return <section className="sez-inbox">
 {!admin&&<strong><MessageCircle size={18}/> {t('상담 채팅','Hội thoại')} · {items.reduce((n,x)=>n+x.unread,0)}</strong>}
 <input type="search" value={query} placeholder={t('상담 번호','Tìm mã yêu cầu')} onChange={e=>search(e.target.value)}/>
 <select aria-label={t('상태','Trạng thái')} value={state} onChange={e=>status(e.target.value)}>
 <option value="">{t('전체','Tất cả')}</option>
 {Object.entries(states).map(([k,v])=><option key={k} value={k}>{v}</option>)}
 </select>
 <button aria-pressed={only} onClick={()=>filter(!only)}>{t('읽지 않음','Chưa đọc')}</button>
 {loading?<small role="status">{t('불러오는 중…','Đang tải…')}</small>:error?<span role="alert">{t('다시 연결 중','Đang kết nối lại')}</span>:!rows.length&&<small>{t('대화가 없습니다','Chưa có hội thoại')}</small>}
 {admin&&!compact ? rows.length>0&&<div className="scroll-table"><table>
 <thead><tr><th>{t('상담 번호','Mã yêu cầu')}</th><th>{t('상태','Trạng thái')}</th><th>{t('읽지 않음','Chưa đọc')}</th><th>{t('알림','Nhắc lịch')}</th></tr></thead>
 <tbody>{rows.map(x=><tr key={x.ref}>
 <td><button className="link-button" onClick={()=>open(x.id)}>{x.ref}</button></td><td>{states[x.status]}</td>
 <td>{x.unread>0?<b>{x.unread}</b>:'0'}</td><td>{x.reminder?<time dateTime={x.reminder}>{new Date(x.reminder).toLocaleString(ko?'ko-KR':'vi-VN')}</time>:'—'}</td>
 </tr>)}</tbody></table></div>
 :rows.map(x=><button key={x.ref} onClick={()=>open(admin?x.id:x.ref)}><span><strong>{x.destination&&destination?.(x.destination)} · {states[x.status]}</strong><br/>{x.ref}</span>{x.unread>0&&<b>{x.unread}</b>}</button>)}
 </section>
}

const replies=[
 ['안녕하세요. 여행 상담을 도와드리겠습니다.','Xin chào, mình có thể hỗ trợ gì cho chuyến đi của bạn?'],
 ['예약 가능 여부를 확인해 드릴게요.','Mình sẽ kiểm tra tình trạng còn chỗ.'],
 ['여행 날짜를 알려 주세요.','Bạn cho mình xin ngày đi nhé.']
];
export function Chat({desk,onTrip,embedded,seed,cover,call,destination,customerName,active:visible=true,admin=false,ko=false,replyKo=ko,reference,back}:{desk?:boolean;reference:string;back?:()=>void}&Props){
 const t=labels(ko);
 const [direct,directBooking]=useState(!!new URLSearchParams(location.search).get('booking'));
 const [quote,openQuote]=useState<number>();
 function visit(version:number,booking=false){
  if(!admin&&onTrip)return onTrip(version,booking);
  directBooking(booking);openQuote(version);
 }
 // Resolve the Lead Detail portal after the chat feed has mounted.
 useEffect(()=>{
  const version=Number(new URLSearchParams(location.search).get('booking'));
  if(Number.isSafeInteger(version)&&version>0)visit(version,true);
 },[]);
 const [draft,edit]=useState(''),[data,set]=useState<ChatResult>({}),[messages,show]=useState<Message[]>([]);
 const [error,fail]=useState(''),[busy,wait]=useState(false),[lang,switchLang]=useState(replyKo),[mode,choose]=useState('text'),[more,page]=useState(false);
 const [file,attach]=useState<File>(),[tools,toggle]=useState(false);
 const feed=useRef<HTMLDivElement>(null),seen=useRef('0'),typing=useRef(0),seq=useRef(0),retry=useRef<Record<string,unknown>|null>(null);
 const identity=useRef<Recovery|null>(null),recovering=useRef(false);
 const signal=useRef<()=>void>(()=>{}),attemptTimer=useRef<number>(0);
 const nextRetry=useRef(0),attempts=useRef(0);
 const pending=useRef(false),last=useRef(''),fileInput=useRef<HTMLInputElement>(null);
 const request=(args:Record<string,unknown>)=>call({ref:reference,...args});
 const offline=t('연결을 확인하고 다시 시도해 주세요.','Kiểm tra kết nối và thử lại.');
 function apply(r:ChatResult,older=false){
  if(!r.messages)return;
  if(!older)set(r);
  const rows=r.messages;
  if(older||!last.current)page(rows.length===40);
  const box=feed.current,atEnd=!box||box.scrollHeight-box.clientHeight-box.scrollTop<65;
  const latest=rows.at(-1)?.id;
  if(!older&&latest===last.current)return;
  if(!older&&latest)last.current=latest;
  const height=box?.scrollHeight||0;
  show(old=>Array.from(new Map([...old,...rows].map(x=>[x.id,x])).values()).sort((a,b)=>Number(a.id)-Number(b.id)));
  requestAnimationFrame(()=>{if(box){if(older)box.scrollTop+=box.scrollHeight-height;else if(atEnd)box.scrollTop=box.scrollHeight}});
 }
 async function resume(){
  const owner=identity.current;
  if(!owner||pending.current||retry.current||recovering.current)return;
  recovering.current=true;
  try{
   const saved=await restore(owner);
   if(saved&&identity.current===owner&&!pending.current&&!retry.current){
    retry.current=saved;
    attempts.current=0;
    void send();
   }
  }catch{/* Private browsing may disable IndexedDB. */}
  finally{recovering.current=false}
 }
 async function send(){
  if(pending.current)return;
  pending.current=true;wait(true);
  try{
   if(!retry.current){
    if(!draft.trim()&&!file)return;
    const payload:Record<string,unknown>={action:'send',op:crypto.randomUUID(),kind:mode,content:draft.trim()};
    if(file){
     payload.kind=file.type==='application/pdf'?'pdf':'image';
     payload.content=file.name;
     payload.file=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onerror=reject;reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.readAsDataURL(file)});
    }
    attempts.current=0;
    const owner=identity.current;
    if(!owner)throw Error();
    payload.owner=owner.tag;
    await enqueue(owner,payload).catch(()=>undefined);
    retry.current=payload;
   }
   nextRetry.current=0;
   const result=await request(retry.current);
   void removePending(String(retry.current.op)).catch(()=>undefined).then(resume);
   seq.current++;apply(result);fail('');retry.current=null;attach(undefined);edit('');choose('text');typing.current=0;
  }catch(e){
   const code=(e as {status?:number}).status;
   if(code&&code>=400&&code<500&&code!==429){if(retry.current)void removePending(String(retry.current.op)).catch(()=>undefined);retry.current=null;fail(t('내용 또는 파일을 확인해 주세요.','Kiểm tra nội dung, tệp và quyền gửi.'))}
   else{
    // A gateway outage need not change navigator.onLine. Retry the same op
    // only after a successful sync, with a bounded backoff.
    if(retry.current&&code!==429&&attempts.current<3)
     nextRetry.current=Date.now()+2000*2**attempts.current++;
    if(nextRetry.current)attemptTimer.current=window.setTimeout(()=>signal.current(),Math.max(0,nextRetry.current-Date.now()));
    fail(offline);
   }
  }finally{pending.current=false;wait(false)}
 }
 useEffect(()=>{
  let active=true,timer=0,typed=0,ack=0,running=false,queued=false;
  // Keep the first response usable even while typing, read receipts and SSE overlap.
  async function sync(){
   if(!active)return;
   if(running){queued=true;return}
   running=true;
   try{await read()}finally{
    running=false;
    if(active&&queued){queued=false;void sync()}
   }
  }
  async function read(){
   if(visible&&(!document.hidden||!admin)){
    const current=++seq.current;
    const box=feed.current;
    if(!document.hidden&&box&&box.scrollHeight-box.clientHeight-box.scrollTop<50&&last.current&&box.getBoundingClientRect().top<innerHeight&&box.getBoundingClientRect().bottom>0)seen.current=last.current;
    try{
     const typingNow=typing.current>Date.now()&&Date.now()-typed>1200;
     if(typingNow)typed=Date.now();
     const r=await call({ref:reference,action:'sync',seen:seen.current,typing:typingNow});
     if(active&&current===seq.current){
      if(r.recovery&&identity.current?.tag!==r.recovery.tag){
       if(identity.current){seen.current="0";retry.current=null;edit('');attach(undefined);show([]);last.current='';openQuote(undefined)}
       identity.current=r.recovery;
       void resume();
      }
      const previous=last.current;
      apply(r);
      if(previous!==last.current&&!document.hidden){
       clearTimeout(ack);
       ack=window.setTimeout(()=>{if(active&&seen.current!==last.current)signal.current()},120);
      }
      clearTimeout(timer);
      if(r.typing)timer=window.setTimeout(()=>set(old=>({...old,typing:false})),3100);if(!retry.current)fail(x=>x===offline?'':x);
      else if(nextRetry.current&&Date.now()>=nextRetry.current)void send()}
    }catch(e){
     if(active){if([401,403,404].includes(Number((e as {status?:number}).status))){identity.current=null;openQuote(undefined);show([]);set({});last.current='';retry.current=null;edit('');attach(undefined);fail(t('접근 권한이 없습니다','Không có quyền truy cập'));return}fail(offline)}
    }
   }

  }
  signal.current=()=>{if(active)void sync()};
  const online=()=>{if(retry.current)nextRetry.current=Date.now();signal.current()};
  const warn=(event:BeforeUnloadEvent)=>{
   if(!pending.current&&!retry.current)return;
   event.preventDefault();
   event.returnValue=true;
  };
  window.addEventListener('beforeunload',warn);
  window.addEventListener('online',online);const off=subscribeChat(admin,sync,reference);
  return()=>{active=false;off();clearTimeout(ack);clearTimeout(attemptTimer.current);clearTimeout(timer);window.removeEventListener('beforeunload',warn);window.removeEventListener('online',online)};
 },[reference,call,visible]);
 async function action(args:Record<string,unknown>){
  try{
   const r=await request(args);
   if(r.file){
    const pdf=args.label==='pdf';
    const blob=new Blob([Uint8Array.from(atob(r.file),c=>c.charCodeAt(0))],{type:pdf?'application/octet-stream':'image/jpeg'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=pdf?'document.pdf':'image.jpg';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
   }else apply(r,!!args.before);
  }catch{fail(offline)}
 }
 const [trip,setTrip]=useState<{proposal?:Ledger['versions'][number];booking?:Detail['booking']}>({});
 const event=messages.filter(m=>m.kind==='quotation'||m.kind==='booking').at(-1)?.id;
 useEffect(()=>{
  if((admin&&(!desk||!event))||!visible||!identity.current)return;
  let active=true;
  async function load(){
   const ledger=(await call({ref:reference,action:'quotes'})).quotations;
   const proposal=ledger?.versions[0];
   const booking=!admin&&proposal?.state==='ACCEPTED'&&ledger?.bookingEnabled?
    (await call({ref:reference,action:'booking',version:proposal.version})).detail?.booking:undefined;
   if(active)setTrip({proposal,booking});
  }
  void load().catch(()=>{if(active)setTrip({})});
  return()=>{active=false};
 },[admin,desk,visible,reference,event,call,data.destination]);
 const proposal=trip.proposal,booking=trip.booking;
 const hero=desk&&(proposal?.snapshot.lines.find(line=>line.image)?.image||seed?.items.find(item=>item.cover?.url)?.cover?.url);
 const locked=busy||!!retry.current||!identity.current;
 useEffect(()=>{
  if(admin)return;
  const original=document.title;
  const update=()=>{document.title=document.hidden&&messages.at(-1)?.admin?'● '+original:original};
  document.addEventListener('visibilitychange',update);update();
  return()=>{document.title=original;document.removeEventListener('visibilitychange',update)};
 },[admin,messages]);
 const title=admin?(customerName||t('고객','Khách hàng')):data.agent||t('상담사 배정 대기 중','Đang chờ tiếp nhận');
 const copy=(s:string)=>navigator.clipboard.writeText(s).catch(()=>fail(t('복사할 수 없습니다','Không thể sao chép')));
 const conversation=<section className={'sez-chat '+(admin?'sez-staff':'')} data-lenis-prevent>
 <header>{back&&<button aria-label={t('뒤로','Quay lại')} onClick={back}><ChevronLeft size={20}/></button>}<b>{title[0]}</b><div><strong>{title}</strong><small>{admin?(data.agent||t('배정 대기 중','Chưa phân công')):t('여행 상담','Tư vấn chuyến đi')}</small></div>
 {admin&&!embedded&&<button onClick={()=>openQuote(0)}>{t('견적 작성','Tạo báo giá')}</button>}
 {quote!==undefined&&<Quotation chat={lang=>admin&&!embedded?<Chat embedded admin reference={reference} call={call} ko={lang} replyKo={replyKo} customerName={customerName}/>:null} stamp={messages.filter(x=>x.kind==='quotation'&&x.admin!==admin).at(-1)?.id} host={admin?feed.current?.closest('[role="dialog"]'):null} seed={seed} direct={direct} initial={quote} request={request} admin={admin} ko={ko} close={()=>{directBooking(false);openQuote(undefined)}}/>}
 <button className="kakao"  disabled={locked} onClick={()=>{choose(admin?'contact':'kakao');attach(undefined);edit('')}}>KakaoTalk</button></header>
 {desk&&seed&&<div className="td-banner">
  {hero&&<img key={hero} src={hero} alt="" onError={e=>{e.currentTarget.hidden=true}}/>}
  <div><strong>{proposal?.snapshot.title||(ko?seed.titleKo:seed.title)||seed.title}</strong>
  <span>{[seed.departure,seed.days&&seed.days+t('일',' ngày'),((seed.adults||0)+(seed.children||0))+t('명',' khách')].filter(Boolean).join(' · ')}</span></div>
  {proposal&&<button onClick={()=>visit(proposal.version)}>{t('일정 보기','Xem lịch trình')}</button>}
 </div>}
 {!admin&&<div className="sez-ref">{data.destination&&<strong>{destination?.(data.destination)} · </strong>}{reference}</div>}
 <div ref={feed} className="sez-feed" role="log" onScroll={e=>{
  const box=e.currentTarget;
  if(last.current&&last.current!==seen.current&&box.scrollHeight-box.scrollTop-box.clientHeight<50)signal.current();
 }}>
 {more&&<button onClick={()=>action({action:'sync',before:messages[0]?.id})}>{t('이전 메시지','Tin trước')}</button>}
 {messages.map(x=><article key={x.id} className={x.kind==='contact'?'internal':x.admin===admin?'out':''}>
 <small>{x.kind==='contact'?t('카카오톡 · 내부 기록','KakaoTalk · Nội bộ'):x.admin?t('상담사','Nhân viên'):t('고객','Khách hàng')}</small>
 {x.kind==='booking'?<button className="qt-card" onClick={()=>{visit(JSON.parse(x.content).version,true)}}>{JSON.parse(x.content).code} · {bookingLabel(JSON.parse(x.content).kind,!!ko)}</button>:x.kind==='quotation'?<QuoteCard admin={admin} content={x.content} ko={ko} open={v=>visit(v)} book={v=>visit(v,true)}/>:['image','pdf'].includes(x.kind)?<button onClick={()=>action({action:'file',before:x.id,label:x.kind})}><Paperclip size={14}/> {x.content} · #{x.id}</button>:<p>{x.kind==='kakao'&&'KakaoTalk ID · '}{x.content}</p>}
 {admin&&x.kind==='kakao'&&<button onClick={()=>copy(x.content)}><Copy size={14}/> ID</button>}
 <small>{new Date(x.sent).toLocaleString(ko?'ko-KR':'vi-VN',{dateStyle:'short',timeStyle:'short'})} {x.admin===admin&&x.kind!=='contact'&&(BigInt(data.seen||0)>=BigInt(x.id)?t('읽음','Đã đọc'):t('전송됨','Đã gửi'))}</small>
 </article>)}
 </div>
 {data.typing&&<small>{t('입력 중…','Đang nhập…')}</small>}
 {error&&<small role="alert">{error}</small>}
 {data.status==='CLOSED'?<strong>{t('상담이 종료되었습니다','Đã kết thúc tư vấn')}</strong>:<>
 {admin&&<div className="sez-tools"><button onClick={()=>switchLang(!lang)}>{lang?'KO':'VI'}</button>
 {replies.map(pair=><button key={pair[0]} disabled={locked} onClick={()=>{choose('text');edit(pair[lang?0:1])}}>{pair[lang?0:1]}</button>)}
 <button onClick={()=>toggle(!tools)}>{t('답변 양식 · 알림','Mẫu · Nhắc lịch')}</button></div>}
 {admin&&tools&&<div className="sez-tools">
 {data.templates?.map(x=><span key={x.label}><button disabled={locked} onClick={()=>edit(x.content)}>{x.label}</button><button onClick={()=>confirm(t('양식을 삭제하시겠습니까?','Xóa mẫu?'))&&action({action:'remove',label:x.label})}>×</button></span>)}
 <button disabled={!draft.trim()} onClick={()=>{const label=prompt(t('양식 이름','Tên mẫu'));if(label)void action({action:'template',label,content:draft})}}>{t('양식 저장','Lưu mẫu')}</button>
 <input aria-label={t('알림','Nhắc lịch')} type="datetime-local" onChange={e=>action({action:'remind',content:e.target.value?new Date(e.target.value).toISOString():''})}/>
 {data.reminder&&new Date(data.reminder).toLocaleString()}</div>}
 {mode!=='text'&&<div className="sez-tools">{admin?t('연락 결과 · 내부 전용','Ghi kết quả liên hệ · Chỉ nội bộ'):t('카카오톡 ID 공유','Chia sẻ KakaoTalk ID')}{admin&&<button onClick={()=>copy(replies[0][0])}>{t('한국어 인사말 복사','Sao chép lời chào KO')}</button>}<button disabled={locked} onClick={()=>{choose('text');edit('')}}>×</button></div>}
 {file&&<button disabled={locked} onClick={()=>attach(undefined)}>{file.name} ×</button>}
 <footer>
 <input hidden ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp,application/pdf" onChange={e=>{const f=e.target.files?.[0];e.target.value='';if(f&&f.size>1048576)fail(t('최대 1 MB','Tối đa 1 MB'));else attach(f)}}/>
 <button disabled={locked||mode!=='text'||!!draft} aria-label={t('첨부','Đính kèm')} onClick={()=>fileInput.current?.click()}><Paperclip size={18}/></button>
 <textarea disabled={locked||!!file} maxLength={3000} placeholder={mode==='kakao'?'KakaoTalk ID':t('메시지를 입력하세요','Nhập tin nhắn')} value={draft} onChange={e=>{edit(e.target.value);if(mode!=='contact'&&typing.current<Date.now()){typing.current=Date.now()+1400;signal.current()}}} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();void send()}}}/>
 <button className="sez-send" aria-label={t('보내기','Gửi')} disabled={busy||!identity.current||(!retry.current&&!draft.trim()&&!file)} onClick={()=>void send()}>{busy?'…':retry.current?'↻':<ArrowUp size={18}/>}</button>
 </footer></>}
 </section>;
 if(admin)return conversation;
 return <div className="sez-journey">{conversation}
 <aside aria-label={t('나의 여행','Chuyến đi của bạn')}>
 <h3>{t('나의 여행','Chuyến đi của bạn')}</h3>
 <strong style={data.destination&&cover?.(data.destination)?{backgroundImage:"linear-gradient(#09223d33,#09223df0),url("+cover(data.destination)+")",backgroundSize:"cover",backgroundPosition:"center",paddingTop:78}:undefined}>{proposal?.snapshot.title||destination?.(data.destination||'')}</strong>
 {!proposal&&<p>{t('상담 후 이곳에서 일정을 확인하세요.','Lịch trình và báo giá sẽ xuất hiện tại đây khi tư vấn viên gửi phương án.')}</p>}
 {proposal&&<>
 <ol>{proposal.snapshot.lines.map((x,i)=><li key={i}><small>{x.date} {x.end}</small><br/>{ko?x.ko:x.vi}<p>{ko?x.optionKo:x.option}</p></li>)}</ol>
 <button onClick={()=>{visit(proposal.version)}}>{t('견적서','Báo giá')} / PDF</button>
 {booking&&<>
 <h4>{booking.code}</h4><strong>{bookingLabel(booking.status,ko)}</strong>
 <p>{t('잔액','Còn lại')} · {(booking.total-booking.paid).toLocaleString(ko?'ko-KR':'vi-VN')} {booking.currency}</p>
 {booking.status==='DEPOSIT'&&<p>{t('상담사에게 송금 정보를 확인하고 이체 후 신고해 주세요.','Xác nhận thông tin chuyển khoản với tư vấn viên. Sau khi chuyển, báo giao dịch trong Chuyến đi của tôi và chờ đối soát.')}</p>}
 {booking.guide&&<p>{t('가이드','HDV')} · {booking.guide.name} · {booking.guide.contact}</p>}
 <button onClick={()=>{visit(proposal.version,true)}}>{t('내 여행','Chuyến đi của tôi')}</button>
 </>}
 </>}
 </aside></div>
}
