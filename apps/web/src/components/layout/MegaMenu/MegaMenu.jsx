import { customerCategoryVisible } from '../../../features/commerce/customerVisibility.js';
import { Link } from 'react-router-dom';
import { VIETNAM_DESTINATIONS, VIETNAM_REGIONS } from '../../../data/vietnamDestinations';
import { useLanguage } from '../../../context/LanguageContext';
import { marketplaceCategoryPath, marketplaceEnabled, marketplacePath } from '../../../pages/Marketplace/paths';
import {
  SignatureDestinationIcon,
  SignatureProductIcon,
} from '../../common/SignatureIcons';
import './MegaMenu.css';

const products = [
  { id: 'tours', href: '#signature-journeys', ko: ['프라이빗 투어', '우리 일행만을 위한 맞춤 일정'], vi: ['Tour riêng', 'Hành trình thiết kế riêng cho từng nhóm'] },
  { id: 'stays', to: '/destinations/da-nang/itinerary#accommodation', ko: ['호텔 · 리조트 · 빌라', '다낭의 추천 숙소 둘러보기'], vi: ['Khách sạn, Resort & Villa', 'Khám phá bộ sưu tập lưu trú Đà Nẵng'] },
  { id: 'transport', ko: ['전용 차량', '공항 픽업 및 전용 이동'], vi: ['Phương tiện riêng', 'Đưa đón sân bay và di chuyển riêng'] },
  { id: 'golf', ko: ['골프', '베트남 골프 여행'], vi: ['Golf', 'Hành trình golf tại Việt Nam'] },
  { id: 'dining', to: '/destinations/da-nang#culinary', ko: ['미식', '다낭의 현지 음식과 미식 이야기'], vi: ['Ẩm thực', 'Món ngon và câu chuyện ẩm thực Đà Nẵng'] },
  { id: 'experiences', ko: ['입장권 · 체험', '명소 입장권과 현지 액티비티'], vi: ['Vé & Trải nghiệm', 'Vé tham quan và hoạt động địa phương'] },
  { id: 'cruise', ko: ['크루즈', '바다와 강을 따라 즐기는 여행'], vi: ['Du thuyền', 'Hành trình trên biển và sông'] },
  { id: 'wellness', ko: ['스파 · 웰니스', '여행 중 즐기는 휴식과 케어'], vi: ['Spa & Wellness', 'Thư giãn và chăm sóc trong chuyến đi'] },
  { id: 'guide', ko: ['가이드', '현지 가이드와 함께하는 여행'], vi: ['Hướng dẫn viên', 'Khám phá cùng hướng dẫn viên địa phương'] },
];

const catalogCategories = {
  tours: 'private-tours',
  stays: 'accommodation',
  transport: 'private-transport',
  cruise: 'cruises',
  wellness: 'spa-wellness',
  guide: 'local-guides',
};

export function DestinationLinks({ onClose, onOpenQuoteModal, source }) {
  const { isKorean } = useLanguage();
  return (
    <div className="home-commerce-regions">
      {VIETNAM_REGIONS.filter(({ id }) => id !== 'all').map(region => (
        <div key={region.id} className="home-commerce-region-col">
          <h3>{isKorean ? region.nameKr : region.nameVi}</h3>
          <ul>
            {VIETNAM_DESTINATIONS.filter(({ region: id }) => id === region.id).map(dest => {
              const published = dest.experienceStatus === 'published' || (dest.id === 'da-nang' && dest.isAvailable);
              const name = isKorean ? dest.nameKr : dest.nameVi;
              const inner = (
                <>
                  <span className="home-commerce-dest-icon">
                    <SignatureDestinationIcon id={dest.id} size={48} />
                  </span>
                  <span className="home-commerce-dest-name">{name}</span>
                </>
              );
              return (
                <li key={dest.id}>
                  {published && dest.route ? (
                    <Link to={dest.route} onClick={onClose}>{inner}</Link>
                  ) : (
                    <button type="button" onClick={() => {
                      onClose();
                      onOpenQuoteModal?.({ source, destinationId: dest.id });
                    }}>{inner}</button>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </div>
  );
}

export function ProductLinks({ onClose }) {
  const { isKorean } = useLanguage();
  return (
    <ul className="home-commerce-products">
      {products.filter(item => customerCategoryVisible(catalogCategories[item.id])).map(({ id, href: fallbackHref, to: fallbackRoute, ko, vi }) => {
        const href = marketplaceEnabled ? undefined : fallbackHref;
        const to = marketplaceEnabled ? marketplaceCategoryPath(catalogCategories[id] ?? id) : fallbackRoute;
        const [title, description] = isKorean ? ko : vi;
        const content = (
          <>
            <span className="home-commerce-icon">
              <SignatureProductIcon id={id} size={68} />
            </span>
            <span className="home-commerce-product-copy">
              <strong>{title}</strong>
              <span>{description}</span>
              {!href && !to && <small>{isKorean ? '상품 준비 중' : 'Danh mục đang chuẩn bị'}</small>}
            </span>
          </>
        );
        return (
          <li key={id}>
            {href ? <a href={href} onClick={onClose}>{content}</a>
              : to ? <Link to={to} onClick={onClose}>{content}</Link>
              : <div className="home-commerce-unavailable">{content}</div>}
          </li>
        );
      })}
    </ul>
  );
}

export function CollectionLink({ type, onClose }) {
  const { isKorean } = useLanguage();
  const destination = type === 'destinations';
  const label = destination
    ? (isKorean ? '전체 여행지 보기' : 'Xem tất cả điểm đến')
    : (isKorean ? '여행 상품 및 서비스 둘러보기' : 'Khám phá sản phẩm và dịch vụ');
  if (!destination && marketplaceEnabled) {
    return <Link className="home-commerce-collection-link" to={marketplacePath} onClick={onClose}>{label}</Link>;
  }
  return <a className="home-commerce-collection-link" href={destination ? '#destinations' : '#travel-services'} onClick={onClose}>{label}</a>;
}

export default function MegaMenu({ type, label, onClose, onOpenQuoteModal }) {
  const modifier = type === 'destinations' ? 'home-commerce-panel--destinations' : 'home-commerce-panel--products';
  return (
    <div id={`home-mega-${type}`} className={`home-commerce-panel ${modifier}`}>
      <div className="home-commerce-panel-heading">
        <h2>{label}</h2>
        <CollectionLink type={type} onClose={onClose} />
      </div>
      {type === 'destinations'
        ? <DestinationLinks onClose={onClose} onOpenQuoteModal={onOpenQuoteModal} source="megamenu" />
        : <ProductLinks onClose={onClose} />}
    </div>
  );
}
