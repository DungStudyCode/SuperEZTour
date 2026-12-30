import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BriefcaseBusiness, ChevronDown, FileText, CalendarCheck } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { loadTrips } from './store';
import './myTrip.css';
import { useTripCenter } from '../trip-center/TripCenterContext';
import '../trip-center/tripCenter.css';

function readActiveTripItemCount() {
  try {
    const data = loadTrips();
    const active =
      data?.trips?.find((entry) => entry.id === data.activeTripId) || data?.trips?.[0] || null;
    if (!Array.isArray(active?.items)) return 0;
    return active.items.reduce((sum, item) => sum + (Number.isInteger(item.quantity) ? item.quantity : 1), 0);
  } catch {
    return 0;
  }
}

export default function MyTripNavLink({
  className = 'home-commerce-trip',
  label,
  onClick,
  showIcon = true,
  badgeLimit,
}) {
  const { isKorean } = useLanguage();
  const location = useLocation();
  const [itemCount, setItemCount] = useState(readActiveTripItemCount);

  useEffect(() => {
    const sync = () => setItemCount(readActiveTripItemCount());
    sync();
    window.addEventListener('storage', sync);
    window.addEventListener('my-trip-updated', sync);
    return () => {
      window.removeEventListener('storage', sync);
      window.removeEventListener('my-trip-updated', sync);
    };
  }, []);

  const displayLabel = label || (isKorean ? '내 여행' : 'Chuyến đi của tôi');
  const [expanded, toggle] = useState(false);
  const root = useRef(null);
  const center = useTripCenter();
  const entries = [
    ['/my-trip',isKorean?'내 여행':'Chuyến đi của tôi',BriefcaseBusiness,itemCount],
    ['/quotations',isKorean?'내 견적서':'Báo giá của tôi',FileText,center?.quoteCount || 0],
    ['/bookings',isKorean?'예약 내역':'Đơn đặt dịch vụ',CalendarCheck,center?.bookingCount || 0],
  ];
  const total = entries.reduce((n,entry)=>n+entry[3],0);
  const badge = n => n>0 ? <span className="mt-nav-badge">{badgeLimit && n>badgeLimit ? badgeLimit+'+' : n}</span> : null;
  useEffect(()=>toggle(false),[location.key]);
  useEffect(()=>{
    if (!expanded) return;
    const close = e => { if (!root.current?.contains(e.target)) toggle(false); };
    document.addEventListener('pointerdown',close);
    document.addEventListener('focusin',close);
    return ()=>{document.removeEventListener('pointerdown',close);document.removeEventListener('focusin',close)};
  },[expanded]);
  return <div className={'tc-nav'+(onClick?' tc-inline':'')} ref={root}
    onKeyDown={e=>{if(expanded&&e.key==='Escape'){e.stopPropagation();toggle(false);root.current.querySelector('button').focus()}}}>
    <button type="button" className={className+' mt-nav-link'} aria-expanded={expanded}
      aria-label={displayLabel+(total?' · '+total:'')} onClick={()=>toggle(!expanded)}>
      {showIcon&&<BriefcaseBusiness size={17} aria-hidden="true"/>}
      <span>{displayLabel}</span>{badge(total)}<ChevronDown size={14} aria-hidden="true"/>
    </button>
    {expanded&&<div className="tc-options">
      {entries.map(([to,title,Icon,count])=><Link key={to} to={to} aria-current={location.pathname.split('/')[1]===to.slice(1)?'page':undefined}
        onClick={e=>{toggle(false);onClick?.(e)}}><Icon size={17}/>{title}{badge(count)}</Link>)}
    </div>}
  </div>;
}
