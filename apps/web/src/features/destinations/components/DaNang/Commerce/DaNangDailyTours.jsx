import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Compass, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { getProductStartingPrice } from '../../../../commerce/pricing/priceCalculator.js';
import {
  formatCalculationOutcome,
  formatIllustrativeNotice,
} from '../../../../commerce/pricing/priceFormatter.js';
import {
  ACTION_AVAILABILITY,
  resolveBookingCapability,
} from '../../../../commerce/booking/bookingModeResolver.js';
import { getProductDetailRoute } from '../../../../commerce/booking/productRoutingPolicy.js';
import { basisLabel, formatCatalogPriceAmount } from '../../../../../pages/Marketplace/marketplaceData.js';
import './DaNangDailyTours.css';

const emptyRepository = { getDestinationCollection: () => null };

const EXPERIENCE_FILTERS = Object.freeze([
  { id: 'ALL', ko: '전체', vi: 'Tất cả' },
  { id: 'DAILY_TOUR', ko: '데이투어', vi: 'Tour trong ngày' },
  { id: 'GOLF', ko: '골프', vi: 'Golf' },
  { id: 'CRUISE', ko: '크루즈', vi: 'Du thuyền' },
  { id: 'LOCAL_EXPERIENCE', ko: '로컬 체험', vi: 'Trải nghiệm bản địa' },
]);

const SUBTYPE_BADGE_LABELS = Object.freeze({
  DAILY_TOUR: { ko: '데이투어', vi: 'Tour trong ngày' },
  GOLF: { ko: '골프', vi: 'Golf' },
  CRUISE: { ko: '크루즈', vi: 'Du thuyền' },
  LOCAL_EXPERIENCE: { ko: '로컬 체험', vi: 'Trải nghiệm bản địa' },
  FULL_DAY: { ko: '종일 데이투어', vi: 'Tour trong ngày' },
  HALF_DAY: { ko: '반나절 투어', vi: 'Tour nửa ngày' },
  MORNING: { ko: '모닝 투어', vi: 'Tour buổi sáng' },
  CHECKOUT: { ko: '체크아웃 투어', vi: 'Tour ngày trả phòng' },
});

const SECTION_COPY = Object.freeze({
  ko: {
    eyebrow: 'EXPERIENCE COLLECTION',
    title: '나만의 방식으로 즐기는 다낭 체험',
    subtitle: '데이투어, 골프, 크루즈, 로컬 체험을 우리 일행의 리듬에 맞춰 자유롭게 조합해 보세요.',
    illustrativeBadge: '상품 예시',
    closedBadge: '판매 종료',
    pausedBadge: '일시 중단',
    prevAria: '이전 체험 보기',
    nextAria: '다음 체험 보기',
    filterGroupAria: '체험 유형 필터',
    exploreDetailCta: '상세 보기',
    quoteCta: '맞춤 견적 문의',
    resetAllCta: '전체 체험 보기',
    customConsultCta: '맞춤 체험 상담 문의',
    emptyTitle: '원하시는 다낭 체험을 1:1로 설계해 드립니다',
    emptyDesc:
      '현재 해당 분류에 공개된 상품이 준비 중입니다. 데이투어, 골프, 선셋 크루즈 및 프라이빗 로컬 체험 일정을 전담 컨시어지가 맞춤 제안해 드립니다.',
    emptyFilterDesc: '선택하신 분류의 공개 체험이 준비 중입니다. 전체 보기로 돌아가거나 맞춤 체험을 문의해 보세요.',
  },
  vi: {
    eyebrow: 'EXPERIENCE COLLECTION',
    title: 'Trải nghiệm Đà Nẵng theo cách của bạn',
    subtitle: 'Linh hoạt kết hợp tour trong ngày, golf, du thuyền và trải nghiệm bản địa theo nhịp điệu riêng của đoàn.',
    illustrativeBadge: 'Sản phẩm minh họa',
    closedBadge: 'Đóng bán',
    pausedBadge: 'Tạm ngưng',
    prevAria: 'Xem trải nghiệm trước đó',
    nextAria: 'Xem trải nghiệm tiếp theo',
    filterGroupAria: 'Bộ lọc loại trải nghiệm',
    exploreDetailCta: 'Khám phá chi tiết',
    quoteCta: 'Tư vấn báo giá riêng',
    resetAllCta: 'Xem tất cả trải nghiệm',
    customConsultCta: 'Tư vấn trải nghiệm riêng',
    emptyTitle: 'Thiết kế trải nghiệm Đà Nẵng theo nhịp điệu riêng của bạn',
    emptyDesc:
      'Tour trong ngày, golf, du thuyền và trải nghiệm bản địa tại Đà Nẵng sẽ sớm có thêm lựa chọn để bạn khám phá.',
    emptyFilterDesc: 'Hiện chưa có sản phẩm công khai ở nhóm này. Bạn có thể xem tất cả hoặc yêu cầu tư vấn trải nghiệm riêng.',
  },
});

function resolveLocalized(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
}

function normalizeFilterBucket(subtype) {
  if (subtype === 'GOLF' || subtype === 'CRUISE' || subtype === 'LOCAL_EXPERIENCE') {
    return subtype;
  }
  return 'DAILY_TOUR';
}

function prefersReducedMotion() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const DaNangDailyTours = ({
  id = 'daily-tours',
  repository,
  visibilityContext,
  entryRoute = '/destinations/da-nang',
  onSelectProduct,
  onRequestConsultation,
  onRequestCollectionInquiry,
}) => {
  const { language } = useLanguage();
  const lang = language === 'vi' ? 'vi' : 'ko';
  const copy = SECTION_COPY[lang];

  const [activeFilter, setActiveFilter] = useState('ALL');
  const trackRef = useRef(null);

  const activeRepository = repository || emptyRepository;

  const collection = useMemo(
    () => activeRepository.getDestinationCollection('da-nang', 'dailyTours', visibilityContext),
    [activeRepository, visibilityContext]
  );

  const enrichedItems = useMemo(() => {
    if (!collection || !Array.isArray(collection.products) || collection.products.length === 0) {
      return [];
    }

    return collection.products.map((product) => {
      const price = product.catalogPrice;
      const isClosed = product.salesStatus === 'closed';
      const isPaused = product.salesStatus === 'paused';
      const amount = product.categoryId === 'golf' || isClosed || isPaused ? null : formatCatalogPriceAmount(price, lang);
      const priceDisplay = product.categoryId === 'golf'
        ? { primaryText: lang === 'ko' ? '골프 여행' : 'Du lịch Golf', basisText: '', isQuoteRequired: true }
        : price
        ? {
            primaryText: amount
              ? price.mode === 'starting'
                ? `${lang === 'ko' ? '최저가' : 'Từ'} ${amount}`
                : amount
              : lang === 'ko'
                ? '별도 견적 문의'
                : 'Liên hệ báo giá',
            basisText: amount && price.unit ? `/ ${basisLabel(price, lang)}` : '',
            isQuoteRequired: !amount,
          }
        : formatCalculationOutcome(getProductStartingPrice(product), lang);

      const capability = resolveBookingCapability(product, {
        visibilityContext,
        entryRoute,
      });
      const detailHref = price
        ? product.detailRoute
        : getProductDetailRoute(product, { visibilityContext });
      const filterBucket = normalizeFilterBucket(product.subtype);

      return {
        product,
        priceDisplay,
        capability,
        detailHref,
        filterBucket,
        isClosed,
        isPaused,
      };
    });
  }, [collection, lang, visibilityContext, entryRoute]);

  const filteredItems = useMemo(() => {
    if (activeFilter === 'ALL') return enrichedItems;
    return enrichedItems.filter((entry) => entry.filterBucket === activeFilter);
  }, [enrichedItems, activeFilter]);

  const hasIllustrativeItems = enrichedItems.some((entry) => entry.product.isIllustrative);
  const itemCount = filteredItems.length;
  const trackMode =
    itemCount === 0
      ? 'empty'
      : itemCount === 1
        ? 'single'
        : itemCount === 2
          ? 'two'
          : itemCount === 3
            ? 'three'
            : 'carousel';
  const showCarouselArrows = trackMode === 'carousel';

  const scrollTrackByDirection = (direction) => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const step = Math.max(280, Math.round(trackEl.clientWidth * 0.72));
    trackEl.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const handleFilterChange = (nextFilter) => {
    setActiveFilter(nextFilter);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  };

  const handleCardActivation = (entry, event) => {
    const { product, capability, detailHref } = entry;
    const payload = {
      product,
      capability,
      detailHref,
      sectionId: id,
      triggerElement: event.currentTarget,
    };

    if (onSelectProduct && capability.actionAvailability !== ACTION_AVAILABILITY.UNAVAILABLE) {
      onSelectProduct(product, payload);
      return;
    }

    if (onRequestConsultation) {
      onRequestConsultation(product, payload);
    }
  };

  const handleConsultationCta = (event) => {
    if (onRequestCollectionInquiry) {
      onRequestCollectionInquiry({
        destinationId: 'da-nang',
        category: 'DAILY_TOUR',
        collectionId: collection?.id || 'dailyTours',
        sectionId: id,
        triggerElement: event.currentTarget,
      });
    }
  };

  return (
    <section
      id={id}
      className="dn-commerce-daily dn-exp-collection"
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div className="dn-commerce-daily__container">
        <header className="dn-commerce-daily__header">
          <div className="dn-commerce-daily__header-copy">
            <div className="dn-commerce-daily__eyebrow-row">
              <span className="dn-commerce-daily__eyebrow">{copy.eyebrow}</span>
              {hasIllustrativeItems && (
                <span className="dn-commerce-daily__illustrative-pill">
                  <Sparkles size={13} aria-hidden="true" />
                  {copy.illustrativeBadge}
                </span>
              )}
            </div>
            <h2 id={`${id}-heading`} className="dn-commerce-daily__title">
              {copy.title}
            </h2>
            <p className="dn-commerce-daily__subtitle">{copy.subtitle}</p>
          </div>

          {showCarouselArrows && (
            <div className="dn-commerce-daily__nav-controls">
              <button
                type="button"
                className="dn-commerce-daily__arrow-btn"
                aria-label={copy.prevAria}
                onClick={() => scrollTrackByDirection(-1)}
              >
                <ChevronLeft size={19} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="dn-commerce-daily__arrow-btn"
                aria-label={copy.nextAria}
                onClick={() => scrollTrackByDirection(1)}
              >
                <ChevronRight size={19} aria-hidden="true" />
              </button>
            </div>
          )}
        </header>

        {/* PA1 Experience Category Filter Bar */}
        <div
          className="dn-commerce-daily__filters"
          role="group"
          aria-label={copy.filterGroupAria}
        >
          {EXPERIENCE_FILTERS.map((filter) => {
            const isSelected = activeFilter === filter.id;
            const bucketCount =
              filter.id === 'ALL'
                ? enrichedItems.length
                : enrichedItems.filter((e) => e.filterBucket === filter.id).length;

            return (
              <button
                key={filter.id}
                type="button"
                className={`dn-commerce-daily__filter-pill${
                  isSelected ? ' dn-commerce-daily__filter-pill--active' : ''
                }`}
                aria-pressed={isSelected}
                onClick={() => handleFilterChange(filter.id)}
              >
                <span>{filter[lang]}</span>
                {bucketCount > 0 && (
                  <span className="dn-exp-filter-count">{bucketCount}</span>
                )}
              </button>
            );
          })}
        </div>

        {/* Empty State (0 matching published products — Consultation CTA, never fake products) */}
        {trackMode === 'empty' ? (
          <div className="dn-exp-empty-card">
            <div className="dn-exp-empty-copy">
              <span className="dn-exp-empty-icon" aria-hidden="true">
                <Compass size={20} strokeWidth={1.65} />
              </span>
              <div>
                <h3 className="dn-exp-empty-title">{copy.emptyTitle}</h3>
                <p className="dn-exp-empty-desc">
                  {activeFilter !== 'ALL' && enrichedItems.length > 0
                    ? copy.emptyFilterDesc
                    : copy.emptyDesc}
                </p>
              </div>
            </div>
            <div className="dn-exp-empty-actions">
              {activeFilter !== 'ALL' && enrichedItems.length > 0 && (
                <button
                  type="button"
                  className="dn-exp-btn-secondary"
                  onClick={() => handleFilterChange('ALL')}
                >
                  {copy.resetAllCta}
                </button>
              )}
              <button
                type="button"
                className="dn-exp-btn-primary"
                onClick={handleConsultationCta}
              >
                <span>{copy.customConsultCta}</span>
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        ) : (
          /* Adaptive Experience Stage: 1 = Horizontal Featured Showcase, 2 = 2-Col, 3 = 3-Col, 4+ = Carousel */
          <div className={`dn-commerce-daily__stage dn-commerce-daily__stage--${trackMode}`}>
            <div
              ref={trackRef}
              className={`dn-commerce-daily__track dn-commerce-daily__track--${trackMode}`}
            >
              {filteredItems.map((entry) => {
                const { product, priceDisplay, detailHref, isClosed, isPaused } = entry;
                const img = product.images?.[0];
                const categoryLabel =
                  SUBTYPE_BADGE_LABELS[product.subtype]?.[lang] ||
                  SUBTYPE_BADGE_LABELS[entry.filterBucket]?.[lang] ||
                  copy.eyebrow;
                const durationLabel = resolveLocalized(product.duration?.label, lang);

                return (
                  <article key={product.id} className="dn-commerce-daily__card">
                    <div className="dn-exp-card-shell">
                      <div className="dn-commerce-daily__card-media">
                        {img?.src && (
                          <img
                            src={img.src}
                            alt={resolveLocalized(img.alt, lang)}
                            loading="lazy"
                            decoding="async"
                          />
                        )}
                        <div className="dn-exp-card-badges">
                          <span className="dn-exp-cat-pill">{categoryLabel}</span>
                          {(isClosed || isPaused) && (
                            <span className="dn-exp-status-pill">
                              {isClosed ? copy.closedBadge : copy.pausedBadge}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="dn-commerce-daily__card-body">
                        <div className="dn-exp-card-copy">
                          {durationLabel && (
                            <span className="dn-commerce-daily__card-meta">{durationLabel}</span>
                          )}
                          <h3 className="dn-commerce-daily__card-title">
                            {resolveLocalized(product.title, lang)}
                          </h3>
                          <p className="dn-commerce-daily__card-subtitle">
                            {resolveLocalized(product.subtitle, lang)}
                          </p>
                        </div>

                        <div className="dn-commerce-daily__card-footer">
                          <div className="dn-commerce-daily__price-group">
                            <span className="dn-commerce-daily__price-primary">
                              {priceDisplay.primaryText}
                            </span>
                            {!priceDisplay.isQuoteRequired && priceDisplay.basisText && (
                              <span className="dn-commerce-daily__price-basis">
                                {priceDisplay.basisText}
                              </span>
                            )}
                          </div>

                          {/* Published/Closed remains fully viewable via detailHref; transactional booking stays disabled */}
                          {detailHref ? (
                            <Link className="dn-exp-card-cta" to={detailHref}>
                              <span>{copy.exploreDetailCta}</span>
                              <ArrowUpRight size={15} aria-hidden="true" />
                            </Link>
                          ) : (
                            <button
                              type="button"
                              className="dn-exp-card-cta"
                              onClick={(e) => handleCardActivation(entry, e)}
                            >
                              <span>
                                {priceDisplay.isQuoteRequired
                                  ? copy.quoteCta
                                  : copy.exploreDetailCta}
                              </span>
                              <ArrowUpRight size={15} aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {trackMode !== 'empty' && (
          <footer className="dn-commerce-daily__footer">
            {hasIllustrativeItems ? (
              <p className="dn-commerce-daily__notice">{formatIllustrativeNotice(lang)}</p>
            ) : (
              <span />
            )}
            <button
              type="button"
              className="dn-commerce-daily__view-all-btn"
              onClick={handleConsultationCta}
            >
              <span>{copy.customConsultCta}</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </footer>
        )}
      </div>
    </section>
  );
};

export default DaNangDailyTours;
