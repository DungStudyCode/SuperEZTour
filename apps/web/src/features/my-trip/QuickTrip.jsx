import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { loadTrips } from './store';
import './myTrip.css';

export default function QuickTrip() {
  const [drawer, setDrawer] = useState(null);
  const { isKorean } = useLanguage();
  const tr = (ko, vi) => isKorean ? ko : vi;

  function toggle() {
    if (drawer) return setDrawer(null);
    try {
      const data = loadTrips();
      setDrawer({ trip: data.trips.find(entry => entry.id === data.activeTripId) });
    } catch {
      setDrawer({});
    }
  }

  return <aside className="my-trip-quick">
    <button aria-expanded={Boolean(drawer)} aria-controls="quick-trip-drawer" onClick={toggle}>
      {tr('내 여행', 'Chuyến đi của tôi')}
    </button>
    {drawer && <section id="quick-trip-drawer" aria-label={tr('여행 요약', 'Tóm tắt chuyến đi')}
      onKeyDown={event => { if (event.key === 'Escape') setDrawer(null); }}>
      {drawer.trip && <><strong>{drawer.trip.name}</strong><ul>
        {drawer.trip.items.map(item => <li key={item.id}>{item.displaySnapshot.name[isKorean ? 'ko' : 'vi']}</li>)}
      </ul></>}
      <Link to="/my-trip" onClick={() => setDrawer(null)}>{tr('여행 열기', 'Mở chuyến đi')}</Link>
    </section>}
  </aside>;
}
