import { useNavigate } from 'react-router-dom';
import { BriefcaseBusiness } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import './myTrip.css';
import { useTripCenter } from '../trip-center/TripCenterContext';
import '../trip-center/tripCenter.css';

export default function MyTripNavLink({
  className = 'home-commerce-trip',
  label,
  onClick,
  showIcon = true,
  badgeLimit,
}) {
  const { isKorean } = useLanguage();
  const navigate = useNavigate();
  const displayLabel = isKorean ? (label || '내 여행') : 'Chuyến đi';
  const center = useTripCenter();
  const total = (center?.quoteCount || 0) + (center?.bookingCount || 0);
  const badge = n => n>0 ? <span className="mt-nav-badge">{badgeLimit && n>badgeLimit ? badgeLimit+'+' : n}</span> : null;
  return <div className={'tc-nav'+(onClick?' tc-inline':'')}>
    <button type="button" className={className+' mt-nav-link'}
      aria-label={displayLabel+(total?' · '+total:'')} onClick={e=>{onClick?.(e);navigate('/bookings')}}>
      {showIcon&&<BriefcaseBusiness size={17} aria-hidden="true"/>}
      <span>{displayLabel}</span>{badge(total)}
    </button>
  </div>;
}
