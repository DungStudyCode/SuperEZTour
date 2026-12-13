import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BriefcaseBusiness,
  Calendar,
  Check,
  Clock,
  Info,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { catalogPaths, readCatalog } from '../../../../pages/Marketplace/catalogClient';
import { mediaUrl } from '../../../../pages/Marketplace/marketplaceData';
import { getLenis } from '../../../../utils/lenisManager';
import { checkProduct, createItem } from '../../../my-trip/catalog';
import { saveItemToActiveTrip } from '../../../my-trip/store';
import {
  canAddProductToMyTrip,
  formatCanonicalProductPrice,
  formatProductDurationMeta,
  formatProductGuestMeta,
  isProductClosedOrIllustrative,
  isProductOpen,
  resolveProductCoverSrc,
  resolveProductDetailUrl,
  resolveProductHighlights,
  resolveProductSummary,
  resolveProductTitle,
  sanitizeCustomerText,
} from './da-nang.commerce-hub.config';

/**
 * Canonical API Quick Preview Drawer for Da Nang Commerce Hub.
 * Lazy-loads full product detail (`GET /api/v1/catalog/products/:slug`) ONLY when opened
 * so upfront page load never fetches full galleries.
 */
export const CommerceQuickPreviewDrawer = ({
  product,
  locale = 'ko',
  destinationId = 'da-nang',
  onClose,
  onOpenConsultation,
}) => {
  const isKo = locale === 'ko';
  const [detail, setDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [activePhotoIndex, setActivePhotoIndex] = useState(0);
  const [tripState, setTripState] = useState('idle'); // idle | saving | saved | duplicate | error

  useEffect(() => {
    if (!product) return undefined;
    const lenis = getLenis();
    lenis?.stop?.();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      lenis?.start?.();
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [product, onClose]);

  useEffect(() => {
    if (!product?.slug) {
      setDetail(null);
      return undefined;
    }
    let cancelled = false;
    const controller = new AbortController();
    setLoadingDetail(true);
    setActivePhotoIndex(0);
    setTripState('idle');

    readCatalog(catalogPaths.detail(product.slug), controller.signal)
      .then((data) => {
        if (!cancelled) setDetail(data);
      })
      .catch(() => {
        if (!cancelled) setDetail(null);
      })
      .finally(() => {
        if (!cancelled) setLoadingDetail(false);
      });

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [product?.slug]);

  if (!product || typeof document === 'undefined') return null;

  const active = detail || product;
  const title = resolveProductTitle(active, locale);
  const summary = sanitizeCustomerText(resolveProductSummary(active, locale), '');
  const rawOverview =
    (locale === 'ko' ? active.overview?.ko || active.overview?.vi : active.overview?.vi || active.overview?.ko) ||
    summary;
  const overview = sanitizeCustomerText(rawOverview, summary);
  const priceInfo = formatCanonicalProductPrice(active, locale);
  const duration = formatProductDurationMeta(active, locale);
  const guests = formatProductGuestMeta(active, locale);
  const highlights = resolveProductHighlights(active, locale, 5)
    .map((h) => sanitizeCustomerText(h, ''))
    .filter(Boolean);
  const included = (Array.isArray(active.content) ? active.content : [])
    .filter((b) => b.kind === 'included')
    .map((b) => sanitizeCustomerText(locale === 'ko' ? b.body?.ko || b.body?.vi : b.body?.vi || b.body?.ko, ''))
    .filter(Boolean)
    .slice(0, 6);
  const excluded = (Array.isArray(active.content) ? active.content : [])
    .filter((b) => b.kind === 'excluded')
    .map((b) => sanitizeCustomerText(locale === 'ko' ? b.body?.ko || b.body?.vi : b.body?.vi || b.body?.ko, ''))
    .filter(Boolean)
    .slice(0, 4);

  const coverSrc = resolveProductCoverSrc(active);
  const galleryUrls = [
    coverSrc,
    ...(Array.isArray(active.media)
      ? active.media
          .filter((m) => m.kind === 'image')
          .map((m) => mediaUrl(m.url))
      : []),
  ].filter((url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx);

  const displayedPhoto = galleryUrls[activePhotoIndex] || coverSrc;
  const closed = isProductClosedOrIllustrative(active);
  const open = isProductOpen(active);
  const allowMyTrip = canAddProductToMyTrip(active);
  const detailUrl = resolveProductDetailUrl(active);

  const handleAddToMyTrip = async () => {
    if (!allowMyTrip || tripState === 'saving') return;
    setTripState('saving');
    try {
      const destId = active.destinationIds?.[0] || destinationId;
      const verified = await checkProduct(active.slug, active.id, destId);
      const item = createItem(verified, destId, { kind: verified.categoryId });
      const saved = await saveItemToActiveTrip(item, isKo ? '다낭 여행' : 'Chuyến đi Đà Nẵng');
      const activeTrip = saved.trips.find((t) => t.id === saved.activeTripId);
      setTripState(activeTrip?.items.some((i) => i.id === item.id) ? 'saved' : 'duplicate');
    } catch {
      setTripState('error');
    }
  };

  const handleConsult = () => {
    onClose?.();
    onOpenConsultation?.({
      destinationId,
      source: 'da-nang-commerce-quick-preview',
      notes: `${title} (${active.slug})`,
    });
  };

  return createPortal(
    <div
      className="dch-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dch-qp-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="dch-drawer">
        <div className="dch-drawer__header">
          <div className="dch-drawer__badges">
            {open && (
              <span className="dch-badge dch-badge--open">
                {isKo ? '예약 상담 가능' : 'Đang mở bán'}
              </span>
            )}
            {!open && !closed && (
              <span className="dch-badge dch-badge--inquiry">
                {isKo ? '1:1 맞춤 견적' : 'Nhận tư vấn'}
              </span>
            )}
            {closed && (
              <span className="dch-badge dch-badge--closed">
                {isKo ? '예시 상품 · 판매 준비 중' : 'Minh họa · Chưa mở bán'}
              </span>
            )}
          </div>
          <button
            type="button"
            className="dch-drawer__close"
            onClick={onClose}
            aria-label={isKo ? '닫기' : 'Đóng'}
          >
            <X size={20} />
          </button>
        </div>

        <div className="dch-drawer__body">
          {displayedPhoto && (
            <div className="dch-drawer__media">
              <img src={displayedPhoto} alt={title} className="dch-drawer__img" />
              {galleryUrls.length > 1 && (
                <div className="dch-drawer__thumbs">
                  {galleryUrls.slice(0, 5).map((url, idx) => (
                    <button
                      key={url}
                      type="button"
                      className={`dch-drawer__thumb ${idx === activePhotoIndex ? 'is-active' : ''}`}
                      onClick={() => setActivePhotoIndex(idx)}
                      aria-label={`${title} ${idx + 1}`}
                    >
                      <img src={url} alt="" loading="lazy" />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <h2 id="dch-qp-title" className="dch-drawer__title">
            {title}
          </h2>

          <div className="dch-drawer__meta">
            {duration && (
              <span>
                <Clock size={14} aria-hidden="true" />
                {duration}
              </span>
            )}
            {guests && (
              <span>
                <Users size={14} aria-hidden="true" />
                {guests}
              </span>
            )}
            <span>
              <ShieldCheck size={14} aria-hidden="true" />
              {isKo ? '100% 프라이빗 · 합류 없음' : 'Tour riêng 100% · Không ghép đoàn'}
            </span>
          </div>

          <div className="dch-drawer__price-box">
            <div className="dch-drawer__price-main">
              <strong>{priceInfo.primary}</strong>
              {priceInfo.basis && <small>{priceInfo.basis}</small>}
            </div>
            {priceInfo.condition && (
              <p className="dch-drawer__price-cond">{priceInfo.condition}</p>
            )}
            {closed && (
              <p className="dch-drawer__notice">
                <Info size={14} aria-hidden="true" />
                <span>
                  {isKo
                    ? '현재 예시 구성으로만 열람 가능하며 온라인 예약 및 내 여행 담기는 지원되지 않습니다.'
                    : 'Sản phẩm minh họa chưa mở bán — chỉ xem thông tin, không hỗ trợ đặt dịch vụ hoặc thêm vào Chuyến đi.'}
                </span>
              </p>
            )}
          </div>

          {overview && <p className="dch-drawer__overview">{overview}</p>}

          {loadingDetail && (
            <p className="dch-drawer__loading">
              {isKo ? '상세 정보를 불러오는 중...' : 'Đang tải thông tin chi tiết...'}
            </p>
          )}

          {highlights.length > 0 && (
            <div className="dch-drawer__list-block">
              <h3>{isKo ? '핵심 포인트' : 'Điểm nổi bật'}</h3>
              <ul>
                {highlights.map((h, i) => (
                  <li key={i}>
                    <Check size={14} aria-hidden="true" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {included.length > 0 && (
            <div className="dch-drawer__list-block">
              <h3>{isKo ? '포함 사항' : 'Dịch vụ bao gồm'}</h3>
              <ul>
                {included.map((item, i) => (
                  <li key={i}>
                    <Check size={14} aria-hidden="true" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {excluded.length > 0 && (
            <div className="dch-drawer__list-block dch-drawer__list-block--muted">
              <h3>{isKo ? '불포함 사항' : 'Không bao gồm'}</h3>
              <ul>
                {excluded.map((item, i) => (
                  <li key={i}>
                    <span>· {item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="dch-drawer__footer">
          <Link to={detailUrl} className="dch-btn dch-btn--primary" onClick={onClose}>
            <span>{isKo ? '상세 페이지 및 옵션 보기' : 'Xem chi tiết & cấu hình'}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </Link>

          {!closed && (
            <div className="dch-drawer__secondary-actions">
              {allowMyTrip && (
                <button
                  type="button"
                  className="dch-btn dch-btn--outline"
                  onClick={handleAddToMyTrip}
                  disabled={tripState === 'saving' || tripState === 'saved'}
                >
                  <BriefcaseBusiness size={15} aria-hidden="true" />
                  <span>
                    {tripState === 'saving'
                      ? isKo
                        ? '저장 중...'
                        : 'Đang lưu...'
                      : tripState === 'saved'
                        ? isKo
                          ? '내 여행에 담김'
                          : 'Đã thêm vào Chuyến đi'
                        : tripState === 'duplicate'
                          ? isKo
                            ? '이미 담긴 상품'
                            : 'Đã có trong Chuyến đi'
                          : isKo
                            ? '내 여행에 담기'
                            : 'Thêm vào chuyến đi'}
                  </span>
                </button>
              )}

              <button type="button" className="dch-btn dch-btn--ghost" onClick={handleConsult}>
                <MessageCircle size={15} aria-hidden="true" />
                <span>{isKo ? '1:1 맞춤 상담' : 'Tư vấn 1:1'}</span>
              </button>
            </div>
          )}

          {(tripState === 'saved' || tripState === 'duplicate') && (
            <Link to="/my-trip" className="dch-drawer__trip-link" onClick={onClose}>
              {isKo ? '내 여행(My Trip)에서 확인하기 →' : 'Mở Chuyến đi của tôi (My Trip) →'}
            </Link>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
};

/**
 * Editorial Recommended Itinerary Detail Modal (Strictly reference-only, zero pricing/booking).
 */
export const ItineraryReferenceModal = ({ plan, locale = 'ko', onClose, onOpenConsultation }) => {
  const isKo = locale === 'ko';

  useEffect(() => {
    if (!plan) return undefined;
    const lenis = getLenis();
    lenis?.stop?.();
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      lenis?.start?.();
      window.removeEventListener('keydown', onKey);
    };
  }, [plan, onClose]);

  if (!plan || typeof document === 'undefined') return null;

  return createPortal(
    <div
      className="dch-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="dch-itin-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <div className="dch-drawer">
        <div className="dch-drawer__header">
          <span className="dch-badge dch-badge--editorial">
            <Calendar size={13} aria-hidden="true" />
            <span>{isKo ? '에디토리얼 참고 일정' : 'Lịch trình tham khảo · Editorial'}</span>
          </span>
          <button
            type="button"
            className="dch-drawer__close"
            onClick={onClose}
            aria-label={isKo ? '닫기' : 'Đóng'}
          >
            <X size={20} />
          </button>
        </div>

        <div className="dch-drawer__body">
          <p className="dch-drawer__eyebrow">{plan.label}</p>
          <h2 id="dch-itin-modal-title" className="dch-drawer__title">
            {plan.title}
          </h2>
          {plan.overview && <p className="dch-drawer__overview">{plan.overview}</p>}

          <div className="dch-itin-days">
            {(plan.days || []).map((day, idx) => (
              <div key={day.day || idx} className="dch-itin-day">
                <div className="dch-itin-day__head">
                  <span className="dch-itin-day__num">
                    {isKo ? `DAY ${day.day || idx + 1}` : `Ngày ${day.day || idx + 1}`}
                  </span>
                  {day.locationTag && (
                    <span className="dch-itin-day__loc">
                      <MapPin size={12} aria-hidden="true" />
                      {day.locationTag}
                    </span>
                  )}
                </div>
                <h4 className="dch-itin-day__title">{day.title}</h4>
                {Array.isArray(day.highlights) && day.highlights.length > 0 && (
                  <ul className="dch-itin-day__list">
                    {day.highlights.map((hl, hi) => (
                      <li key={hi}>{hl}</li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="dch-drawer__footer">
          <button
            type="button"
            className="dch-btn dch-btn--primary"
            onClick={() => {
              onClose?.();
              onOpenConsultation?.({
                destinationId: 'da-nang',
                source: 'recommended-itinerary-editorial',
                notes: `${plan.label} — ${plan.title}`,
              });
            }}
          >
            <MessageCircle size={16} aria-hidden="true" />
            <span>
              {isKo ? '이 일정 기준으로 1:1 맞춤 상담 요청' : 'Tư vấn thiết kế theo lịch trình này'}
            </span>
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default CommerceQuickPreviewDrawer;
