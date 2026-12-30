import {useEffect,useState} from 'react';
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

export default function TripDesk({payments=false}:{payments?:boolean}){
 const {api,state}=useSession(),{t,locale}=useLocale(),{leadId}=useParams(),navigate=useNavigate();
 const location=useLocation();
 const [tab,choose]=useState(0),[text,find]=useState('');
 const admin=state.kind==='ready'&&state.identity.role==='ADMIN',ko=locale==='ko';
 const {data,error,refetch}=useQuery({queryKey:['trip-desk',state.kind==='ready'?state.identity.id:'',admin],
  queryFn:async()=> (await api.write<Ledger>('/chat','lead_chat',{action:'bookings'})).data,
  enabled:!payments||admin,refetchInterval:20000});
 useEffect(()=>{
  if(payments&&!admin)return;
  let timer=0;
  const off=subscribeChat(true,()=>{if(!timer)timer=window.setTimeout(()=>{timer=0;void refetch()},350)});
  return()=>{off();clearTimeout(timer)};
 },[admin,payments,refetch]);
 if(payments&&!admin)return <p>{t('Không có quyền xem tài chính','재무 조회 권한이 없습니다.')}</p>;
 if(error)return <><ErrorMessage error={error}/><button onClick={()=>void refetch()}>{t('Thử lại','다시 시도')}</button></>;
 if(!data)return <StateView kind="loading"/>;
 if(!data.trips||!data.bookings)return <p>{t('Chưa tải được hồ sơ.','여행 정보를 불러오지 못했습니다.')} <Link to="/leads">{t('Mở danh sách tư vấn','상담 목록')}</Link></p>;
 if(payments)return <Payments books={data.bookings}/>;
 const labels=ko?['전체','상담','견적','결제 대기','확정','여행 중','완료','취소']:['Tất cả','Tư vấn','Báo giá','Chờ thanh toán','Đã xác nhận','Đang diễn ra','Hoàn thành','Đã hủy'];
 const latest=new Map([...data.bookings].reverse().map(b=>[b.ref,b]));
 const rows=data.trips.map(l=>{
  const b=latest.get(l.id),name=b?.name||l.nameMasked||l.reference,destination=getDestinationLabel(l.destination,ko?'ko':'vi')||l.destination;
  return {l,b,name,destination,step:stage(l,b)};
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
