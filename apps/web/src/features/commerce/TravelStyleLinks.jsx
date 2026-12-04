import { Link } from 'react-router-dom';
import { TRAVEL_STYLES } from '@superez/contracts';
import { marketplacePath } from '../../pages/Marketplace/paths';
import { StyleCategoryIcon } from '../../components/common/SignatureIcons';
import './TravelStyleLinks.css';

export default function TravelStyleLinks({ codes, locale, destination, category = 'private-tours', showIcons = false }) {
  const available = codes === undefined ? null : new Set(codes);
  const entries = TRAVEL_STYLES.filter(style => available ? available.has(style.id) : !style.legacy);
  if (!entries.length) return null;

  return (
    <ul className="travel-style-links" aria-label={locale === 'ko' ? '여행 스타일' : 'Phong cách du lịch'}>
      {entries.map((style, idx) => {
        const query = new URLSearchParams({ style: style.id });
        if (category) query.set('category', category);
        if (destination) query.set('destination', destination);
        return (
          <li key={style.id} style={{ '--cat-idx': idx }}>
            <Link to={`${marketplacePath}?${query}`}>
              {showIcons && <StyleCategoryIcon styleId={style.id} size={18} className="pd-cat-svg" />}
              <span>{style[locale]}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
