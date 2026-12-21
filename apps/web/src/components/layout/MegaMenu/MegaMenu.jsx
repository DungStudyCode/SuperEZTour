import { productCategories } from '../../../pages/Home/sections/ProductCollection/productCategories';
import { Link } from 'react-router-dom';
import { VIETNAM_DESTINATIONS, VIETNAM_REGIONS } from '../../../data/vietnamDestinations';
import { useLanguage } from '../../../context/LanguageContext';
import { marketplaceCategoryPath, marketplaceEnabled, marketplacePath } from '../../../pages/Marketplace/paths';
import {
  SignatureDestinationIcon,
  SignatureProductIcon,
} from '../../common/SignatureIcons';
import './MegaMenu.css';

const products = productCategories.map(({id,name,description,navigation}) => ({
  id, ko:[name.ko,description.ko], vi:[name.vi,description.vi],
  href:navigation?.kind === 'anchor' ? navigation.href : undefined,
  to:navigation?.kind === 'route' ? navigation.href : undefined,
}));

export function DestinationLinks({ onClose, onOpenQuoteModal, source }) {
  const { isKorean } = useLanguage();
  return (
    <div className="home-commerce-regions">
      {VIETNAM_REGIONS.filter(({ id }) => id !== 'all').map(region => (
        <div key={region.id} className="home-commerce-region-col">
          <h3>{isKorean ? region.nameKr : region.nameVi}</h3>
          <ul>
            {VIETNAM_DESTINATIONS.filter(({ region: id }) => id === region.id).map(dest => {
              const published = dest.experienceStatus === 'published'
                || (dest.id === 'da-nang' && dest.isAvailable)
                || dest.id === 'phu-quoc';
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
      {products.map(({ id, href: fallbackHref, to: fallbackRoute, ko, vi }) => {
        const href = marketplaceEnabled ? undefined : fallbackHref;
        const to = marketplaceEnabled ? marketplaceCategoryPath(id) : fallbackRoute;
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
