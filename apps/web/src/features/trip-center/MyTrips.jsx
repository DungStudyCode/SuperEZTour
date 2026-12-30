import {useState} from 'react';
import {Link} from 'react-router-dom';
import {MapPin,CalendarDays,Users,ArrowRight,ArrowUpDown,MessageCircle,Plane} from 'lucide-react';
import {VIETNAM_DESTINATIONS} from '../../data/vietnamDestinations';
import {myTrips} from './myTrips.js';
import './myTrips.css';

export default function MyTrips({inquiries,quotes,bookings,ko}){
 const [tab,setTab]=useState(0),[sort,order]=useState(0);
 const t=(vi,kr)=>ko?kr:vi;
 const tabs=t(['Tất cả','Tư vấn & báo giá','Thanh toán','Sắp đi','Đang đi','Lịch sử'],['전체','상담 및 견적','결제','예정','여행 중','지난 여행']);
 const states=t(['Đang tư vấn','Đã báo giá','Chờ thanh toán','Đã đặt cọc','Đã xác nhận','Đang diễn ra','Hoàn thành','Đã hủy'],['상담 중','견적 도착','결제 대기','예약금 결제','예약 확정','여행 중','여행 완료','취소됨']);
 const actions=t(['Tiếp tục trò chuyện','Xem báo giá','Thanh toán','Thanh toán còn lại','Xem phiếu chuyến đi','Xem lịch trình','Xem lại chuyến đi','Xem chi tiết'],['상담 계속하기','견적 보기','결제하기','잔금 결제','여행 바우처 보기','일정 보기','여행 다시 보기','상세 보기']);
 const locale=ko?'ko-KR':'vi-VN',date=value=>new Date(value).toLocaleDateString(locale,{timeZone:'UTC'});
 const all=myTrips(inquiries,quotes,bookings);
 const rows=all.filter(r=>!tab||r.group===tab);
 if(sort)rows.sort((a,b)=>!a.start||!b.start?Number(!a.start)-Number(!b.start):a.start.localeCompare(b.start)*(sort===1?1:-1));
 const chatLabel=t('Trò chuyện với tư vấn viên','상담사와 채팅');
 return <main className="my-trips"><div>
  <div className="mt-brand">SUPER <span>EZ</span> TOUR　 /　 {t('HÀNH TRÌNH','여행')}</div>
  <h1>{t('Chuyến đi của tôi','내 여행')}</h1>
  <p>{t('Xem lịch trình, quản lý thanh toán và trò chuyện với tư vấn viên.','일정과 결제 내역을 확인하고 상담사와 대화하세요.')}</p>
  <div className="mt-bar"><div>{tabs.map((name,i)=><button key={name} aria-pressed={tab===i} onClick={()=>setTab(i)}>{name} <small>{i?all.filter(x=>x.group===i).length:all.length}</small></button>)}</div>
  <button onClick={()=>order((sort+1)%3)}>{t(['Mặc định','Ngày đi tăng dần','Ngày đi giảm dần'],['기본순','출발일 빠른순','출발일 늦은순'])[sort]}<ArrowUpDown size={14}/></button></div>
  {!rows.length&&<div className="mt-empty"><Plane/><p>{t('Chưa có chuyến đi trong mục này.','이 항목에 여행이 없습니다.')}</p></div>}
  {rows.map(({lead,q,b,ref,step,chat,detail,action,start,finish,nights})=>{
   const dest=VIETNAM_DESTINATIONS.find(x=>x.id===lead?.destination);
   const city=dest?.[ko?'nameKr':'nameVi'];
   const localized=q?.[ko?'ko':'vi'];
   const generated=q?.title?.includes(' · '+q.date+' · ');
   const title=localized&&(generated||[q.vi,q.ko].includes(q.title))?localized:b?.title||q?.title||lead?.[ko?'ko':'vi'];
   const adults=q?.adults??lead?.adults,children=q?.children??lead?.children;
   const split=adults!=null&&(!b||adults+(children||0)===b.guests);
   const currency=b?.currency||q?.currency;
   const total=b?.total??(currency==='KRW'?q?.totalK:currency==='VND'?q?.totalV:null);
   const money=n=>n==null?'—':n.toLocaleString(locale)+(currency==='KRW'?' ₩':' ₫');
   const status=b?.status||q?.state;
   const extra={CANCEL_REQUESTED:t('Yêu cầu hủy','취소 요청'),EXPIRED:t('Hết hạn','만료'),REQUOTE:t('Báo giá lại','재견적'),CHANGE_REQUESTED:t('Đã yêu cầu sửa','수정 요청'),ACCEPTED:t('Đã đồng ý','동의 완료')};
   const label=b?.reported?t('Chờ đối soát','입금 확인 중'):extra[status]||states[step];
   const hint=b?.reported?t('Tư vấn viên đang kiểm tra khoản chuyển.','입금 내역을 확인하고 있습니다.'):
    b?.guideAssigned?t('Đã phân công hướng dẫn viên.','가이드가 배정되었습니다.'):
    b?.overdue?t('Đã quá hạn thanh toán. Vui lòng liên hệ tư vấn viên.','결제 기한이 지났습니다. 상담사에게 문의하세요.'):
    b?.deposit>b?.paid&&step===2?t('Tiền cọc còn thiếu','남은 예약금')+' · '+money(b.deposit-b.paid):
    !b&&q?.expires&&step===1?t('Hiệu lực đến ','유효 기한 ')+date(q.expires):
    !q&&!b?t('Trao đổi với tư vấn viên để lên lịch trình.','상담사와 여행 일정을 계획하세요.'):null;
   const image=q?.image||lead?.image||dest?.image;
   return <article key={ref} data-stage={step}>
    <Link className="mt-cover" to={detail} aria-label={title||city||label}>
     {image&&<img key={image} src={image} alt="" loading="lazy" onError={e=>{const el=e.currentTarget;if(dest?.image&&!el.dataset.fallback){el.dataset.fallback='1';el.src=dest.image}else el.hidden=true}}/>}
     <span>{city&&<><MapPin size={16}/> {city}</>}{nights!=null&&<>{city?' · ':''}{ko?(nights?nights+'박 ':'')+(nights+1)+'일':(nights+1)+' ngày'+(nights?' '+nights+' đêm':'')}</>}</span>
    </Link>
    <div className="mt-mid"><div><strong>{label}</strong> <small>{b?.code||ref}</small></div>
     <h2><Link to={detail}>{title||city||t('Tư vấn chuyến đi','여행 상담')}</Link></h2>
     <div className="mt-meta"><span><CalendarDays/>{start?date(start)+(finish!==start?' – '+date(finish):''):t('Chưa chốt ngày','날짜 미정')}</span>
     {split||b?.guests?<span><Users/>{split?t(adults+' người lớn','성인 '+adults+'명')+(children?' · '+t(children+' trẻ em','어린이 '+children+'명'):''):b.guests+t(' khách','명')}</span>:null}</div>
     {hint&&<p>{hint}</p>}
    </div>
    <div className="mt-price">
     <small>{b?b.balance>0?t('Còn phải thanh toán','남은 결제 금액'):t('Tổng giá trị chuyến đi','총 여행 금액'):q?t('Giá đề xuất cho cả đoàn','총 견적 금액'):t('Hỗ trợ chuyến đi','여행 지원')}</small>
     <b>{b?money(b.balance>0?b.balance:total):q?money(total):t('Tư vấn viên','여행 상담사')}</b>
     {b&&<><progress aria-label={t('Tiến độ thanh toán','결제 진행률')} max={total||1} value={b.paid}/><small>{t('Đã trả ','결제 완료 ')}{money(b.paid)} / {money(total)}{!b.balance&&step!==7?' · '+t('Còn lại ','잔액 ')+money(0):''}</small></>}
     <div><Link to={action}>{b?.reported||status==='CANCEL_REQUESTED'?actions[7]:actions[step]} <ArrowRight size={17}/></Link>
     {action!==chat&&<Link to={chat} aria-label={chatLabel}><MessageCircle size={19}/></Link>}</div>
     {detail!==action&&<Link to={detail}>{t('Chi tiết chuyến đi','여행 상세')}</Link>}
    </div>
   </article>
  })}
 </div></main>
}