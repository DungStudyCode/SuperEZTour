import { marketCategory } from '@superez/contracts/marketplace';
import { useEffect } from 'react';
import { lazyWithRetry } from '../../core/performance';
import { Link, useLocation, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useConsultation } from '../../context/ConsultationContext';
import { useLanguage } from '../../context/LanguageContext';
import ProductDetailFoundation from '../../features/commerce/product-detail/ProductDetailFoundation';
import getAccommodationExperience from '../../features/commerce/product-detail/accommodation/AccommodationExperience';
import getPrivateTourExperience from '../../features/commerce/product-detail/private-tour/PrivateTourExperience';
import { productPlaceLabel, basisLabel, mediaUrl } from './marketplaceData';
import { listQuery } from './productDetailData';
import { catalogPaths, useCatalog } from './catalogClient';
import { CatalogImage, CatalogState } from './CatalogState';
import { marketplacePath, productDetailPath } from './paths';
import './Marketplace.css';

const GolfExperience = lazyWithRetry(() => import('../../features/commerce/product-detail/golf/GolfExperience'));
const Honeymoon = lazyWithRetry(() => import('../../features/commerce/product-detail/Honeymoon'));
const DailyTourExperience = lazyWithRetry(() => import('../../features/commerce/product-detail/daily-tour/DailyTourExperience'));

export default function ProductDetail() {
  const { slug } = useParams();
  const { state } = useLocation();
  const { isKorean, setLanguage } = useLanguage();
  const { search } = useLocation();
  useEffect(()=>{
    const params=new URLSearchParams(search);
    if(params.get('view')==='editor')return;
    const lang=params.get('lang');
    if (/(^|-)honeymoon(-|$)/.test(slug)&&['ko','vi'].includes(lang)) setLanguage(lang);
  },[slug,search,setLanguage]);
  const { openNewConsultation, productDestination } = useConsultation();
  const locale = isKorean ? 'ko' : 'vi';
  const tr = (ko, vi) => isKorean ? ko : vi;
  const detail = useCatalog(catalogPaths.detail(slug));
  const categories = useCatalog(catalogPaths.categories);
  const standalone = detail.data && (detail.data.honeymoon || marketCategory(detail.data) === 'daily-tours');
  const related = useCatalog(detail.data && !standalone && detail.data.categoryId !== 'golf' ? catalogPaths.related(slug) : null);
  const primaryDestination = !standalone && detail.data?.destinationIds?.[0];
  const destinationCatalog = useCatalog(primaryDestination ? catalogPaths.products({ destination: primaryDestination }) : null);
  const product = detail.data;
  useEffect(() => {
    if (product?.slug !== slug) return;
    productDestination.current = product.destinationIds?.[0] || null;
    return () => { productDestination.current = null; };
  }, [product, productDestination, slug]);
  const categoryName = categories.data?.items.find(item => item.id === marketCategory(product))?.name[locale];
  const place = product && productPlaceLabel(product,locale);
  const listSearch = listQuery(state);
  const returnTo = marketplacePath + listSearch;
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, [slug]);
  return <>
    {product?.honeymoon ? <Honeymoon key={product.id} {...{product,tr,locale,place,openNewConsultation}} />
    : product && marketCategory(product)==='daily-tours' ? <DailyTourExperience key={product.id} {...{product,tr,locale,returnTo,place,openNewConsultation}} />
    : product?.categoryId === 'golf' ? <GolfExperience key={product.id} {...{product, tr, locale, returnTo, place, openNewConsultation}}
      suggestions={destinationCatalog.data?.items ?? []} />
    : product ? <ProductDetailFoundation key={product.id} product={product} tr={tr} locale={locale}
      returnTo={returnTo} listSearch={listSearch} categoryName={categoryName} place={place}
      related={related} destinationCatalog={destinationCatalog}
      relatedPath={productDetailPath} relatedStatus={<CatalogState request={related} text={tr} />}
      Image={CatalogImage} resolveMedia={mediaUrl} formatPriceBasis={basisLabel}
      experience={product.illustrative ? undefined :
        product.categoryId === 'accommodation' ? getAccommodationExperience(product) : getPrivateTourExperience(product)} />
      : <main className="market pd"><div className="market-wrap pd-missing">
        <CatalogState request={detail} text={tr} missing />
        <Link className="pd-back" to={returnTo}><ArrowLeft size={17} />{tr('상품 목록으로', 'Quay lại Marketplace')}</Link>
      </div></main>}
  </>;
}
