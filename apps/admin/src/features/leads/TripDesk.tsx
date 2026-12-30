import {useEffect,useState,useRef} from 'react';
import {Link,useNavigate,useParams,useLocation} from 'react-router-dom';
import {useQuery} from '@tanstack/react-query';
import {Search} from 'lucide-react';
import {subscribeChat} from '../../../../../packages/ui/chatStream';
import {bookingLabel} from '../../../../../packages/ui/Booking';
import {useLocale} from '../../app/locale';
import {useSession} from '../../app/session';
import {ErrorMessage,StateView} from '../../ui/components';
import {LeadDrawer} from './LeadDrawer';
import {getDestinationLabel} from '../products/tourOverviewModel';
import {stage,type Ledger} from './tripLedger';
import {Payments} from './Payments';
import './tripDesk.css';
import {apiQuery,type AdminClient} from '../../api/client';
import type {Lead,Page} from '../../api/types';
import type {Detail} from '../../../../../packages/contracts/booking.d.ts';

type DeskData=Ledger&{legacy?:boolean};
async function loadDesk(api:AdminClient,finance:boolean,signal:AbortSignal,previous?:Ledger):Promise<DeskData>{
 const {data}=await api.write<Ledger>('/chat','lead_chat',{action:'bookings'},{signal});
 if(Array.isArray(data.trips)||!Array.isArray(data.bookings))return data;
 // Older gateways serve leads and booking history separately.
 const trips:Ledger['trips']=[];
 if(!finance){
  let cursor='';
  do{
   const page:Page<Lead>=await api.get('/leads'+apiQuery({cursor}),'lead_list',signal);
   trips.push(...page.items.map(l=>({...l,date:l.tripDate,updated:l.receivedAt})));
   cursor=page.nextCursor||'';
  }while(cursor);
 }
 const cached=new Map(previous?.bookings.map(row=>[row.code,row]));
 const bookings=[...data.bookings];
 for(let i=0;i<bookings.length;i+=3){
  await Promise.all(bookings.slice(i,i+3).map(async(row,j)=>{
   if(!finance&&!['CONFIRMED','VOUCHER'].includes(row.status))return;
   const old=cached.get(row.code);
   if(old&&old.updated===row.updated&&old.status===row.status&&old.paid===row.paid){
    bookings[i+j]={...row,departed:old.departed,guideAssigned:old.guideAssigned,
     transactions:old.transactions,deposit:old.deposit,completedAt:old.completedAt};
    return;
   }
   const {data:{detail}}=await api.write<{detail:Detail}>('/chat','lead_chat',
    {action:'booking',ref:row.ref,version:row.version},{signal});
   const b=detail.booking;
   if(!b||b.code!==row.code||b.paid!==row.paid||b.status!==row.status||
      (finance&&(!detail.finance||!Array.isArray(b.payments))))throw new Error('Booking snapshot unavailable');
   bookings[i+j]={...row,departed:b.departed,guideAssigned:!!(b.guide||b.guideSkipped),
    ...(finance?{transactions:b.payments,deposit:b.deposit,completedAt:b.status==='COMPLETED'?row.updated:undefined}:{})};
  }));
 }
 return {trips,bookings,legacy:true};
}

export default function TripDesk({payments=false}:{payments?:boolean}){
 const {api,state}=useSession(),{t,locale}=useLocale(),{leadId}=useParams(),navigate=useNavigate();
 const location=useLocation();
 const [tab,choose]=useState(0),[text,find]=useState('');
 const admin=state.kind==='ready'&&state.identity.role==='ADMIN',ko=locale==='ko';
 const {data,error,refetch,dataUpdatedAt}=useQuery({queryKey:['trip-desk',state.kind==='ready'?state.identity.id:'',admin,payments],
  queryFn:({signal,client,queryKey}):Promise<DeskData>=>loadDesk(api,payments,signal,client.getQueryData<Ledger>(queryKey)),
  enabled:!payments||admin,refetchInterval:20000});
 useEffect(()=>{
  if(payments&&!admin)return;
  let timer=0;
  const off=subscribeChat(true,()=>{if(!timer)timer=window.setTimeout(()=>{timer=0;void refetch()},350)});
  return()=>{off();clearTimeout(timer)};
 },[admin,payments,refetch]);
 // Legacy summaries omit quote state. Enrich without blocking the first render.
 const [quotes,setQuotes]=useState(new Map<string,string>());
 const checked=useRef(new Map<string,number>());
 useEffect(()=>{
  if(!data?.legacy||payments)return;
  const booked=new Set(data.bookings.map(b=>b.ref));
  const controller=new AbortController(),signal=controller.signal;
  const pending=data.trips.filter(l=>!booked.has(l.id)&&l.status!=='CLOSED'&&
   (checked.current.get(l.id+':'+l.version)||0)<Date.now()-(leadId===l.id?10000:180000));
  async function enrich(){
   for(let i=0;i<pending.length&&!signal.aborted;i+=2){
    await Promise.all(pending.slice(i,i+2).map(async l=>{
     const {data:r}=await api.write<{quotations:{versions:{state:string}[]}}>('/chat','lead_chat',
      {action:'quotes',ref:l.id},{signal});
     if(signal.aborted)return;
     checked.current.set(l.id+':'+l.version,Date.now());
     const state=r.quotations.versions[0]?.state;
     setQuotes(old=>{
      if(old.get(l.id)===state)return old;
      const next=new Map(old);
      if(state)next.set(l.id,state);else next.delete(l.id);
      return next;
     });
    }));
   }
  }
  void enrich().catch(()=>controller.abort());
  return()=>controller.abort();
 },[api,data,payments,leadId,dataUpdatedAt]);
 if(payments&&!admin)return <p>{t('Không có quyền xem tài chính','재무 조회 권한이 없습니다.')}</p>;
 if(error)return <><ErrorMessage error={error}/><button onClick={()=>void refetch()}>{t('Thử lại','다시 시도')}</button></>;
 if(!data)return <StateView kind="loading"/>;
 if(!data.trips||!data.bookings)return <p>{t('Chưa tải được hồ sơ.','여행 정보를 불러오지 못했습니다.')} <Link to="/leads">{t('Mở danh sách tư vấn','상담 목록')}</Link></p>;
 if(payments)return <Payments books={data.bookings}/>;
 const labels=ko?['전체','상담','견적','결제 대기','확정','여행 중','완료','취소']:['Tất cả','Tư vấn','Báo giá','Chờ thanh toán','Đã xác nhận','Đang diễn ra','Hoàn thành','Đã hủy'];
 const latest=new Map([...data.bookings].reverse().map(b=>[b.ref,b]));
 const rows=data.trips.map(l=>{
  const b=latest.get(l.id),name=b?.name||l.nameMasked||l.reference,destination=getDestinationLabel(l.destination,ko?'ko':'vi')||l.destination;
  return {l,b,name,destination,step:stage(data.legacy?{...l,quote:quotes.get(l.id)}:l,b)};
 }).filter(({l,b,name,destination})=>[name,destination,l.reference,b?.code,l.contactMasked,b?.agent].join(' ').toLowerCase().includes(text.trim().toLowerCase()));
 const visible=rows.filter(r=>!tab||r.step===tab);
 const selected=leadId?visible.find(x=>x.l.id===leadId):visible[0];
 const version=Number(new URLSearchParams(location.search).get('booking'));
 const b=version?data.bookings.find(x=>x.ref===selected?.l.id&&x.version===version):selected?.b;
 const list=<aside className="td-list"><label><Search size={16}/><input type="search" value={text} onChange={e=>{find(e.target.value);if(leadId)navigate('/trips')}} placeholder={t('Tên, mã hồ sơ, điểm đến…','이름, 번호, 여행지…')}/></label>
  <div>{visible.map(r=><button key={r.l.id} aria-pressed={r===selected} onClick={()=>navigate('/trips/'+r.l.id)}>
   <span><b>{r.name}</b><small>{new Date(r.l.updated).toLocaleDateString(ko?'ko-KR':'vi-VN',{month:'2-digit',day:'2-digit'})}</small></span>
   <small>{r.destination} · {r.b?.code||r.l.reference}</small>
   <span><em>{labels[r.step]}</em><small>{r.b?.agent||t('Tư vấn','상담')}</small></span>
  </button>)}</div>
 </aside>;
 const summary=selected&&<section className="td-next">
  <strong>{t('Hồ sơ chuyến đi','여행 정보')}</strong>
  <small>{b?.code||selected.l.reference}</small>
  <progress value={selected.step===7?0:selected.step} max={6}/>
  <b>{b?bookingLabel(b.status,ko):labels[selected.step]}</b>
  <span>{selected.destination} · {(selected.l.date&&new Date(selected.l.date).toLocaleDateString(ko?'ko-KR':'vi-VN',{timeZone:'Asia/Ho_Chi_Minh'}))||t('Chưa chốt ngày','일정 미정')} · {selected.l.adults+selected.l.children} {t('khách','명')}</span>
  {b?<><span>{t('Đã thu','입금')}　{b.paid.toLocaleString(ko?'ko-KR':'vi-VN')} / {b.total.toLocaleString(ko?'ko-KR':'vi-VN')} {b.currency}</span>
   <span>{t('Còn lại','잔액')}　{b.balance.toLocaleString(ko?'ko-KR':'vi-VN')} {b.currency}</span>
   <Link className="td-main" to={'/trips/'+b.ref+'?booking='+b.version}>{b.status==='COMPLETED'||selected.step===7?t('Xem chi tiết','상세 보기'):b.reported?t('Đối soát','입금 확인'):b.status==='VOUCHER'?b.departed?t('Kiểm tra hoàn thành','완료 확인'):t('Voucher và khởi hành','바우처 및 출발'):b.status==='CONFIRMED'&&!b.guideAssigned?t('Phân công HDV','가이드 배정'):b.status==='DEPOSIT'?t('Quản lý thu tiền','입금 관리'):t('Chi tiết và điều hành','예약 상세 관리')}</Link>
   {admin&&<Link to={'/payments?code='+encodeURIComponent(b.code)}>{t('Lịch sử thanh toán','결제 내역')}</Link>}</>:<p>{t('Trao đổi với khách và lập báo giá trong hội thoại.','상담 채팅에서 견적서를 작성하세요.')}</p>}
 </section>;
 return <div className="td-admin">
  <h1>{t('Quản lý chuyến đi','여행 관리')}</h1>
  <nav>{labels.map((label,i)=><button key={label} aria-pressed={i===tab} onClick={()=>{choose(i);navigate('/trips')}}>{label} <small>{i?rows.filter(x=>x.step===i).length:rows.length}</small></button>)}</nav>
  <div className="td-columns">{list}{selected?<LeadDrawer key={selected.l.id+location.key} id={selected.l.id} inline close={()=>navigate('/trips')} desk={{booked:!!b,list:null,summary}}/>:<p>{t('Không tìm thấy hồ sơ','검색 결과가 없습니다.')}</p>}</div>
 </div>;
}
