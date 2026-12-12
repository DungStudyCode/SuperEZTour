import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BriefcaseBusiness } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { loadTrips } from './store';
import './myTrip.css';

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

/**
 * Direct Navbar entry link to `/my-trip` with live active-trip item counter.
 * Zero popover/drawer, zero hover/click popup — clicking always navigates directly to `/my-trip`.
 */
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
  const isCurrent = location.pathname === '/my-trip';

  return (
    <Link
      to="/my-trip"
      className={`${className} mt-nav-link`}
      aria-current={isCurrent ? 'page' : undefined}
      onClick={onClick}
    >
      {showIcon && <BriefcaseBusiness size={17} aria-hidden="true" />}
      <span>{displayLabel}</span>
      {itemCount > 0 && (
        <span
          className="mt-nav-badge"
          aria-label={isKorean ? `담은 서비스 ${itemCount}개` : `${itemCount} dịch vụ đã lưu`}
        >
          {badgeLimit && itemCount > badgeLimit ? badgeLimit + '+' : itemCount}
        </span>
      )}
    </Link>
  );
}
