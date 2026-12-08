import { Link } from 'react-router-dom';
import { useLanguage } from '../../../context/LanguageContext';
import { catalogPaths, useCatalog } from '../../../pages/Marketplace/catalogClient';
import { CatalogImage } from '../../../pages/Marketplace/CatalogState';
import { marketplaceEnabled, productDetailPath } from '../../../pages/Marketplace/paths';
import { useProtectedAccommodationPreviewCard } from '../product-detail/accommodation/useProtectedAccommodationPreviewCard';
import css from './FeaturedAccommodationPlacement.module.css';

export default function FeaturedAccommodationPlacement({ placement, destination }) {
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const label = isKorean ? '추천 숙소' : 'Lưu trú nổi bật';
  const request = useCatalog(marketplaceEnabled ? catalogPaths.featured({
    placement, ...(destination ? { destination } : {}), category: 'accommodation', limit: 12,
  }) : null);
  const previewCard = useProtectedAccommodationPreviewCard({ destination });
  const published = (request.data?.items ?? []).filter(product => product.salesStatus === 'closed');
  const products = previewCard && !published.some(item => item.id === previewCard.id)
    ? [previewCard, ...published]
    : published;
  if (!products.length) return null;

  return <section className={css.section} aria-label={label}>
    <h2>{label}</h2>
    <div className={css.grid}>
      {products.map(product => <Link key={product.id} to={product.previewHref ? `${product.previewHref}?lang=${locale}` : productDetailPath(product.slug)} className={css.card}>
        <div className={css.media}><CatalogImage url={product.cover?.url} alt={product.cover?.alt?.[locale] ?? ''} /></div>
        <h3>{product.name[locale]}</h3>
        <p>{product.summary[locale]}</p>
      </Link>)}
    </div>
  </section>;
}
