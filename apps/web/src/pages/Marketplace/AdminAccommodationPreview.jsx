import { useEffect, useMemo, useRef, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Header from '../../components/layout/Header/Header';
import Footer from '../../components/layout/Footer/Footer';
import { useLanguage } from '../../context/LanguageContext';
import ProductDetailFoundation from '../../features/commerce/product-detail/ProductDetailFoundation';
import getAccommodationExperience from '../../features/commerce/product-detail/accommodation/AccommodationExperience';
import { CatalogImage } from './CatalogState';
import { catalogPaths, useCatalog } from './catalogClient';
import { basisLabel, mediaUrl, productPlaceLabel } from './marketplaceData';
import { productDetailPath } from './paths';
import './Marketplace.css';

const resolvePreviewMedia = (url) => (
  /^\/api\/v1\/admin\/catalog\/media\/[a-f0-9]{64}$/.test(url) ? url : mediaUrl(url)
);
const noRelated = { data: { items: [] } };
const PreviewImage = (props) => <CatalogImage {...props} resolve={resolvePreviewMedia} />;

export default function AdminAccommodationPreview() {
  const { productId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, setLanguage } = useLanguage();
  const [response, setResponse] = useState(null);
  const syncedInitialUrl = useRef(false);

  // Sync URL ?lang=ko|vi into the shared LanguageContext on initial entry (single source of truth)
  useEffect(() => {
    const paramLang = searchParams.get('lang');
    if (!syncedInitialUrl.current) {
      syncedInitialUrl.current = true;
      if ((paramLang === 'ko' || paramLang === 'vi') && paramLang !== language) {
        setLanguage(paramLang);
      }
    }
  }, [searchParams, language, setLanguage]);

  // Keep ?lang query in sync whenever the user switches language in the main Navbar
  useEffect(() => {
    if (!syncedInitialUrl.current) return;
    if (searchParams.get('lang') !== language) {
      const next = new URLSearchParams(searchParams);
      next.set('lang', language);
      setSearchParams(next, { replace: true });
    }
  }, [language, searchParams, setSearchParams]);

  const locale = language === 'vi' ? 'vi' : 'ko';
  const tr = (ko, vi) => (locale === 'ko' ? ko : vi);

  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.append(robots);
    return () => robots.remove();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/v1/admin/catalog/accommodation/drafts/${encodeURIComponent(productId)}/preview`, {
      signal: controller.signal,
      credentials: 'same-origin',
      cache: 'no-store',
    })
      .then(async (result) => {
        const data = result.ok ? await result.json() : null;
        if (!controller.signal.aborted) setResponse({ productId, data, status: result.status });
      })
      .catch(() => {
        if (!controller.signal.aborted) setResponse({ productId, data: null, status: 0 });
      });
    return () => controller.abort();
  }, [productId]);

  const state = response?.productId === productId ? response : null;
  const rawProduct = state?.data ?? null;

  const product = useMemo(() => {
    if (!rawProduct) return null;
    return {
      ...rawProduct,
      price: rawProduct.price ?? {
        mode: 'quote-only',
        currency: 'KRW',
        amount: null,
        unit: 'room-night',
        groupSize: null,
      },
      salesStatus: rawProduct.salesStatus ?? 'inquiry',
      illustrative: false,
      styles: Array.isArray(rawProduct.styles) ? rawProduct.styles : [],
    };
  }, [rawProduct]);

  const primaryDestination = product?.destinationIds?.[0];
  const destinationCatalog = useCatalog(
    primaryDestination ? catalogPaths.products({ destination: primaryDestination }) : null,
  );

  const experience = useMemo(
    () => (product ? getAccommodationExperience(product, { preview: true }) : undefined),
    [product],
  );

  const backHref = `/admin/products/accommodation/${encodeURIComponent(productId)}`;

  const previewBanner = (
    <div className="acc-preview-topbar" role="status" aria-label={tr('관리자 보호 미리보기 안내', 'Thông báo chế độ xem trước Admin')}>
      <div className="market-wrap acc-preview-topbar-inner">
        <div className="acc-preview-topbar-left">
          <ShieldCheck size={15} className="acc-preview-shield" aria-hidden="true" />
          <strong>{tr('Protected Preview', 'Chế độ Xem trước Admin')}</strong>
          <span className="acc-preview-sep">·</span>
          <span>
            {product
              ? tr(`저장된 데이터 기준 (Revision #${product.revision ?? '—'}) · 실제 상담 리드 미전송`, `Dữ liệu đã lưu (Revision #${product.revision ?? '—'}) · Không gửi Lead thật`)
              : tr('관리자 세션 전용 미리보기', 'Bản xem trước bảo vệ bằng phiên Admin')}
          </span>
        </div>

        <div className="acc-preview-topbar-right">
          <a href={backHref} className="acc-preview-back">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{tr('Admin 편집으로 돌아가기', 'Về màn chỉnh sửa Admin')}</span>
          </a>
        </div>
      </div>
    </div>
  );

  if (!product) {
    const message = !state
      ? tr('숙소 미리보기 데이터를 불러오는 중…', 'Đang tải bản xem trước lưu trú…')
      : state.status === 401 || state.status === 403
        ? tr('관리자(Admin) 로그인이 필요합니다. Admin Portal에 로그인한 뒤 다시 열어주세요.', 'Cần phiên đăng nhập Admin để xem bản xem trước này.')
        : state.status === 404
          ? tr('해당 숙소 초안을 찾을 수 없거나 보관된 상태입니다.', 'Không tìm thấy hồ sơ lưu trú hoặc hồ sơ đã lưu trữ.')
          : tr('미리보기를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.', 'Không thể tải bản xem trước. Vui lòng thử lại.');

    return (
      <div className="acc-preview-shell" lang={locale}>
        {previewBanner}
        <Header onOpenQuoteModal={() => {}} />
        <main className="market">
          <div className="market-wrap pd-missing">
            <p role="status" aria-live="polite">{message}</p>
            <a href="/admin/">{tr('Admin Portal로 이동', 'Mở Admin Portal')}</a>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="acc-preview-shell" lang={locale}>
      {previewBanner}
      <Header onOpenQuoteModal={() => {}} />
      <ProductDetailFoundation
        key={product.id}
        product={product}
        locale={locale}
        tr={tr}
        returnTo={backHref}
        listSearch=""
        categoryName={tr('숙소 · 리조트', 'Lưu trú')}
        place={productPlaceLabel(product, locale)}
        related={noRelated}
        destinationCatalog={destinationCatalog}
        relatedPath={productDetailPath}
        Image={PreviewImage}
        resolveMedia={resolvePreviewMedia}
        formatPriceBasis={basisLabel}
        preview
        experience={experience}
      />
      <Footer />
    </div>
  );
}
