import { resolveTrip } from './tripCenterModel';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useMatch, useParams } from 'react-router-dom';
import { CalendarDays, Users, ArrowRight, FileText, CalendarCheck, MessageCircle } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useCustomerAccount } from '../customer-account/CustomerAccount';
import { customerChat } from '../../../../../packages/ui/Chat';
import { Quotation } from '../../../../../packages/ui/Quotation';
import { bookingLabel } from '../../../../../packages/ui/Booking';
import { pending, tripUrl, useTripCenter } from './TripCenterContext';
import './tripCenter.css';

const labels = {
  PENDING:['Chờ xác nhận','확인 대기'], CHANGE_REQUESTED:['Yêu cầu chỉnh sửa','수정 요청'],
  ACCEPTED:['Đã đồng ý','동의 완료'], EXPIRED:['Hết hạn','기간 만료'], CANCELLED:['Đã hủy','취소됨'],
};
const date = (day,ko) => day && Number.isFinite(Date.parse(day)) ? new Intl.DateTimeFormat(ko?'ko-KR':'vi-VN',{timeZone:'UTC'}).format(new Date(day)) : '—';
const state = row => pending(row.state)?'PENDING':row.state||row.status;
const refresh=()=>window.dispatchEvent(new Event('trip-center-refresh'));

function Document({row,version,booking,ko}){
  const navigate=useNavigate();
  const payment=useMatch('/bookings/:id/payment');
  const {ref}=row;
  const request=useCallback(async body=>{
    try {
      const data=await customerChat({...body,ref});
      if (!['quotes','booking'].includes(body.action)||body.quote) refresh();
      return data;
    } catch(e){
      if(e.status===401)window.dispatchEvent(new Event('customer-session-changed'));
      if([403,404].includes(e.status))refresh();
      throw e;
    }
  },[ref]);
  return <div className="tc-reader">
    <Quotation initial={version} direct={booking} request={request} admin={false} ko={ko}
      stamp={row.version+'-'+row.state} close={()=>navigate('/consultation/chat#'+ref)}
      page={{payment:!!payment, pay:()=>navigate(tripUrl(ref,version,true)+'/payment'),back:()=>navigate(booking?'/bookings':'/quotations'),visit:(v,b)=>navigate(tripUrl(ref,v,b))}}/>
  </div>;
}

export default function TripCenter({booking=false}){
  const {id}=useParams();
  const {isKorean:ko}=useLanguage();
  const account=useCustomerAccount();
  const {owner,quotes,bookings,loading,error,retry,refs}=useTripCenter();
  const [filter,select]=useState('');
  const prompt=useRef(false);
  const t=(vi,kr)=>ko?kr:vi;
  const title=booking?t('Đơn đặt dịch vụ','예약 내역'):t('Báo giá của tôi','내 견적서');
  const {row,version}=resolveTrip(id,quotes,bookings,booking)||{};
  useEffect(()=>{window.scrollTo(0,0)},[id,booking]);
  const direct=id?.match(/^(SEZ-[A-F0-9]{32})-v([1-9]\d*)$/);
  const fallback=direct && (owner!=='guest' ? loading||error||refs?.includes(direct[1]) : refs?.includes(direct[1]));
  const allowed=fallback && (!booking || bookings.some(b=>b.ref===direct[1]&&b.version===Number(direct[2])));
  const blocked=owner==='guest'&&!loading&&!error&&(id?!row&&!allowed:!quotes.length&&!bookings.length&&!refs?.length);
  useEffect(()=>{
    if(!blocked){prompt.current=false;return}
    if(!prompt.current&&!account.panel){prompt.current=true;account.open(document.activeElement)}
  },[account,blocked]);
  const message=(text,action,button)=><main className="tc-index"><h1>{title}</h1><p role="status">{text}</p>
    {action&&<button type="button" onClick={action}>{button}</button>}</main>;
  // The authenticated quotes endpoint checks ownership and version independently.
  if (account?.sessionCheck && allowed) {
    return <Document key={owner+id+ko} row={row||{ref:direct[1]}} version={Number(direct[2])} booking={booking} ko={ko}/>;
  }
  if(loading)return message(t('Đang tải…','불러오는 중…'));
  if(error)return message(t('Không thể tải dữ liệu.','불러오지 못했습니다.'),retry,t('Thử lại','다시 시도'));
  if(blocked)return message(t('Đăng nhập để xem chuyến đi của bạn.','여행 정보를 보려면 로그인하세요.'),
    e=>account.open(e.currentTarget),t('Đăng nhập','로그인'));
  if(id){
    if(!row)
      return message(t('Không tìm thấy thông tin hoặc bạn không có quyền truy cập.','정보가 없거나 접근 권한이 없습니다.'),retry,t('Tải lại','새로고침'));
    return <Document key={owner+id+ko} {...{row,version,booking,ko}}/>;
  }
  const list=booking?bookings:quotes;
  const filters=booking?[...new Set(bookings.map(state))]:Object.keys(labels);
  const label=s=>!s?t('Tất cả','전체'):booking?bookingLabel(s,ko):labels[s]?.[ko?1:0]||s;
  const active=filters.includes(filter)?filter:'';
  const rows=list.filter(x=>!active||state(x)===active).sort((a,b)=>Date.parse(b.updated||b.sent)-Date.parse(a.updated||a.sent));
  const Icon=booking?CalendarCheck:FileText;
  return <main className="tc-index">
    <h1>{title} <small>{list.length}</small></h1>
    <div className="tc-filter">{['',...filters].map(key=><button key={key} aria-pressed={key===active}
      onClick={()=>select(key)}>{label(key)}</button>)}</div>
    {!rows.length&&<div className="tc-empty"><Icon size={34}/><p>{t('Chưa có kết quả.','표시할 내역이 없습니다.')}</p>
      <Link to="/consultation/chat"><MessageCircle size={16}/> Chat</Link></div>}
    <div className="tc-grid">{rows.map(item=>{
      const quote=booking?quotes.find(q=>q.ref===item.ref&&q.version===item.version):item;
      const currency=item.currency||(ko?'KRW':'VND');
      const amount=item.total??(currency==='KRW'?item.totalK:item.totalV);
      const guests=item.guests??(item.adults!=null?item.adults+(item.children||0):null);
      const name=quote&&[quote.vi,quote.ko].includes(item.title)?quote[ko?'ko':'vi']:item.title;
      const link=tripUrl(item.ref,item.version,booking);
      return <Link key={link} to={link} className="tc-card">
        <div className="tc-photo"><Icon size={34}/>{quote?.image&&<img src={quote.image} alt="" loading="lazy" onError={e=>e.target.hidden=true}/>}</div>
        <div className="tc-info">
          <div><strong>{label(state(item))}</strong> {item.code} · V{item.version}</div>
          <h2>{name||item.title||title}</h2>
          <div><CalendarDays size={15}/>{date(item.date,ko)} {guests!=null&&<><Users size={15}/>{guests}{t(' khách','명')}</>}</div>
          {!booking&&<small>{t('Hiệu lực đến','유효 기한')} {date(item.expires,ko)}</small>}
          <footer><b>{amount==null?'—':amount.toLocaleString(ko?'ko-KR':'vi-VN')+' '+currency}</b><ArrowRight size={19}/></footer>
        </div>
      </Link>;
    })}</div>
  </main>;
}
