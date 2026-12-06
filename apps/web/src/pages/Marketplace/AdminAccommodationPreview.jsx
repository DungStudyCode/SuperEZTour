import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import ProductDetailFoundation from '../../features/commerce/product-detail/ProductDetailFoundation';
import getAccommodationExperience from '../../features/commerce/product-detail/accommodation/AccommodationExperience';
import { CatalogImage } from './CatalogState';
import { basisLabel, mediaUrl, productPlaceLabel } from './marketplaceData';
import './Marketplace.css';

const resolvePreviewMedia = (url) => (
  /^\/api\/v1\/admin\/catalog\/media\/[a-f0-9]{64}$/.test(url) ? url : mediaUrl(url)
);
const noRelated = { data: { items: [] } };
const PreviewImage = (props) => <CatalogImage {...props} resolve={resolvePreviewMedia} />;

export default function AdminAccommodationPreview() {
  const { productId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const [response, setResponse] = useState(null);
  const locale = searchParams.get('lang') === 'vi' ? 'vi' : 'ko';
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

  const experience = useMemo(
    () => (product ? getAccommodationExperience(product, { preview: true }) : undefined),
    [product],
  );

  const backHref = `/admin/products/accommodation/${encodeURIComponent(productId)}`;

  const switchLocale = (nextLang) => {
    const next = new URLSearchParams(searchParams);
    next.set('lang', nextLang);
    setSearchParams(next, { replace: true });
  };

  if (!product) {
    const message = !state
      ? tr('숙소 미리보기 데이터를 불러오는 중…', 'Đang tải bản xem trước lưu trú…')
      : state.status === 401 || state.status === 403
        ? tr('관리자(Admin) 로그인이 필요합니다. Admin Portal에 로그인한 뒤 다시 열어주세요.', 'Cần phiên đăng nhập Admin để xem bản xem trước này.')
        : state.status === 404
          ? tr('해당 숙소 초안을 찾을 수 없거나 보관된 상태입니다.', 'Không tìm thấy hồ sơ lưu trú hoặc hồ sơ đã lưu trữ.')
          : tr('미리보기를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.', 'Không thể tải bản xem trước. Vui lòng thử lại.');

    return (
      <main className="market" lang={locale}>
        <div className="market-wrap pd-missing">
          <p role="status" aria-live="polite">{message}</p>
          <a href="/admin/">{tr('Admin Portal로 이동', 'Mở Admin Portal')}</a>
        </div>
      </main>
    );
  }

  return (
    <div lang={locale}>
      <header className="acc-preview-topbar" role="region" aria-label={tr('관리자 미리보기 바', 'Thanh xem trước Admin')}>
        <div className="market-wrap acc-preview-topbar-inner">
          <div className="acc-preview-topbar-left">
            <strong>{tr('관리자 보호 미리보기 · Customer Renderer 공용', 'Protected Preview · Dùng chung Customer Renderer')}</strong>
            <span>·</span>
            <span>{tr(`리비전 #${product.revision ?? '—'}`, `Revision #${product.revision ?? '—'}`)}</span>
            <a href={backHref} className="acc-preview-back">
              {tr('편집 화면으로 돌아가기', 'Về màn chỉnh sửa Admin')}
            </a>
          </div>

          <div className="acc-preview-topbar-right">
            <div className="acc-preview-lang-group" role="group" aria-label={tr('언어 전환', 'Chuyển ngôn ngữ')}>
              <button
                type="button"
                className={`acc-preview-lang-btn${locale === 'ko' ? ' is-active' : ''}`}
                aria-pressed={locale === 'ko'}
                onClick={() => switchLocale('ko')}
              >
                KO
              </button>
              <button
                type="button"
                className={`acc-preview-lang-btn${locale === 'vi' ? ' is-active' : ''}`}
                aria-pressed={locale === 'vi'}
                onClick={() => switchLocale('vi')}
              >
                VI
              </button>
            </div>
          </div>
        </div>
      </header>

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
        Image={PreviewImage}
        resolveMedia={resolvePreviewMedia}
        formatPriceBasis={basisLabel}
        preview
        experience={experience}
      />
    </div>
  );
}
