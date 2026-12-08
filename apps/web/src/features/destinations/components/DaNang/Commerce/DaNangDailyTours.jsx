import React, { useMemo, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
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
import './DaNangDailyTours.css';

const emptyRepository = { getDestinationCollection: () => null };

const FILTER_LABELS = Object.freeze({
  ALL: { ko: '전체', vi: 'Tất cả' },
  FULL_DAY: { ko: '종일투어', vi: 'Cả ngày' },
  HALF_DAY: { ko: '반나절', vi: 'Nửa ngày' },
  MORNING: { ko: '모닝투어', vi: 'Buổi sáng' },
  CHECKOUT: { ko: '체크아웃', vi: 'Trả phòng' },
});

const DEFAULT_FILTER_ORDER = Object.freeze(['FULL_DAY', 'HALF_DAY', 'MORNING', 'CHECKOUT']);

const SECTION_COPY = Object.freeze({
  ko: {
    illustrativeBadge: '예시 구성 · 참고 요금',
    prevAria: '이전 데이투어 보기',
    nextAria: '다음 데이투어 보기',
    filterGroupAria: '데이투어 유형 필터',
    cardCta: '코스 · 예상 요금 보기',
    quoteCta: '맞춤 견적 문의',
    unavailableCta: '현재 준비 중',
    resetAllCta: '전체 데이투어 보기',
    customTourCta: '희망 코스 맞춤 데이투어 문의',
  },
  vi: {
    illustrativeBadge: 'Cấu hình & giá minh họa',
    prevAria: 'Xem tour trong ngày trước đó',
    nextAria: 'Xem tour trong ngày tiếp theo',
    filterGroupAria: 'Bộ lọc loại tour trong ngày',
    cardCta: 'Xem lộ trình & giá dự kiến',
    quoteCta: 'Tư vấn báo giá riêng',
    unavailableCta: 'Đang cập nhật',
    resetAllCta: 'Xem tất cả tour trong ngày',
    customTourCta: 'Tư vấn lộ trình trong ngày riêng',
  },
});

function resolveLocalized(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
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

  const [activeSubtype, setActiveSubtype] = useState('ALL');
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
      const startingOutcome = getProductStartingPrice(product);
      const priceDisplay = formatCalculationOutcome(startingOutcome, lang);
      const capability = resolveBookingCapability(product, {
        visibilityContext,
        entryRoute,
      });
      const detailHref = getProductDetailRoute(product, { visibilityContext });

      return {
        product,
        priceDisplay,
        capability,
        detailHref,
      };
    });
  }, [collection, lang, visibilityContext, entryRoute]);

  const availableSubtypes = useMemo(() => {
    if (!collection || enrichedItems.length === 0) return [];
    const presentSet = new Set(enrichedItems.map((entry) => entry.product.subtype));
    const configuredOrder = Array.isArray(collection.presentation?.filterSubtypes)
      ? collection.presentation.filterSubtypes
      : DEFAULT_FILTER_ORDER;
    return configuredOrder.filter((subtype) => presentSet.has(subtype));
  }, [collection, enrichedItems]);

  if (!collection || enrichedItems.length === 0) {
    return null;
  }

  const effectiveFilter =
    activeSubtype === 'ALL' || availableSubtypes.includes(activeSubtype) ? activeSubtype : 'ALL';

  const filteredItems =
    effectiveFilter === 'ALL'
      ? enrichedItems
      : enrichedItems.filter((entry) => entry.product.subtype === effectiveFilter);

  const hasIllustrativeItems = enrichedItems.some((entry) => entry.product.isIllustrative);

  const scrollTrackByDirection = (direction) => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const step = Math.max(280, Math.round(trackEl.clientWidth * 0.72));
    trackEl.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const handleFilterChange = (nextSubtype) => {
    setActiveSubtype(nextSubtype);
    if (trackRef.current) {
      trackRef.current.scrollTo({
        left: 0,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  };

  const handleCardActivation = (entry, event) => {
    const { product, capability, detailHref } = entry;
    if (capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE) {
      return;
    }

    const payload = {
      product,
      capability,
      detailHref,
      sectionId: id,
      triggerElement: event.currentTarget,
    };

    if (entry.priceDisplay.isQuoteRequired && onRequestConsultation) {
      onRequestConsultation(product, payload);
      return;
    }

    if (onSelectProduct) {
      onSelectProduct(product, payload);
      return;
    }

    if (onRequestConsultation) {
      onRequestConsultation(product, payload);
    }
  };

  const handleFooterAction = (event) => {
    if (effectiveFilter !== 'ALL') {
      handleFilterChange('ALL');
      return;
    }

    if (onRequestCollectionInquiry) {
      onRequestCollectionInquiry({
        destinationId: 'da-nang',
        category: 'DAILY_TOUR',
        collectionId: collection.id,
        sectionId: id,
        triggerElement: event.currentTarget,
      });
    }
  };

  const itemCount = filteredItems.length;
  const trackMode = itemCount === 1 ? 'single' : itemCount === 2 ? 'two' : itemCount === 3 ? 'three' : 'carousel';
  const showCarouselArrows = trackMode === 'carousel';

  return (
    <section
      id={id}
      className="dn-commerce-daily"
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div className="dn-commerce-daily__container">
        <header className="dn-commerce-daily__header">
          <div className="dn-commerce-daily__header-copy">
            <div className="dn-commerce-daily__eyebrow-row">
              <span className="dn-commerce-daily__eyebrow">
                {collection.presentation?.eyebrow || '02 / EXPLORE MORE'}
              </span>
              {hasIllustrativeItems && (
                <span className="dn-commerce-daily__illustrative-pill">
                  <Sparkles size={13} aria-hidden="true" />
                  {copy.illustrativeBadge}
                </span>
              )}
            </div>
            <h2 id={`${id}-heading`} className="dn-commerce-daily__title">
              {resolveLocalized(collection.title, lang)}
            </h2>
            <p className="dn-commerce-daily__subtitle">
              {resolveLocalized(collection.subtitle, lang)}
            </p>
          </div>

          {showCarouselArrows && (
            <div className="dn-commerce-daily__nav-controls">
              <button
                type="button"
                className="dn-commerce-daily__arrow-btn"
                aria-label={copy.prevAria}
                onClick={() => scrollTrackByDirection(-1)}
              >
                <ChevronLeft size={20} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="dn-commerce-daily__arrow-btn"
                aria-label={copy.nextAria}
                onClick={() => scrollTrackByDirection(1)}
              >
                <ChevronRight size={20} aria-hidden="true" />
              </button>
            </div>
          )}
        </header>

        {/* Quick Subtype Filter Pills */}
        {availableSubtypes.length > 1 && (
          <div
            className="dn-commerce-daily__filters"
            role="group"
            aria-label={copy.filterGroupAria}
          >
            {['ALL', ...availableSubtypes].map((filterKey) => {
              const isSelected = effectiveFilter === filterKey;
              const label = FILTER_LABELS[filterKey]?.[lang] || filterKey;

              return (
                <button
                  key={filterKey}
                  type="button"
                  className={`dn-commerce-daily__filter-pill${
                    isSelected ? ' dn-commerce-daily__filter-pill--active' : ''
                  }`}
                  aria-pressed={isSelected}
                  onClick={() => handleFilterChange(filterKey)}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Adaptive Product Stage: 1 = Horizontal Showcase, 2/3 = Balanced Grid, 4+ = Swipeable Carousel */}
        <div className={`dn-commerce-daily__stage dn-commerce-daily__stage--${trackMode}`}>
          <div ref={trackRef} className={`dn-commerce-daily__track dn-commerce-daily__track--${trackMode}`}>
            {filteredItems.map((entry) => {
              const { product, priceDisplay, capability } = entry;
              const img = product.images?.[0];
              const durationLabel = resolveLocalized(product.duration?.label, lang);
              const isUnavailable =
                capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE;

              return (
                <article key={product.id} className="dn-commerce-daily__card">
                  <button
                    type="button"
                    className="dn-commerce-daily__card-trigger"
                    disabled={isUnavailable}
                    onClick={(e) => handleCardActivation(entry, e)}
                  >
                    <div className="dn-commerce-daily__card-media">
                      {img?.src && (
                        <img
                          src={img.src}
                          alt={resolveLocalized(img.alt, lang)}
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </div>

                    <div className="dn-commerce-daily__card-body">
                      {durationLabel && (
                        <span className="dn-commerce-daily__card-meta">{durationLabel}</span>
                      )}
                      <h3 className="dn-commerce-daily__card-title">
                        {resolveLocalized(product.title, lang)}
                      </h3>
                      <p className="dn-commerce-daily__card-subtitle">
                        {resolveLocalized(product.subtitle, lang)}
                      </p>

                      <div className="dn-commerce-daily__card-footer">
                        <div className="dn-commerce-daily__price-group">
                          <span className="dn-commerce-daily__price-primary">
                            {priceDisplay.primaryText}
                          </span>
                          {!priceDisplay.isQuoteRequired && (
                            <span className="dn-commerce-daily__price-basis">
                              {priceDisplay.basisText}
                            </span>
                          )}
                        </div>

                        <span className="dn-commerce-daily__card-cta">
                          {isUnavailable
                            ? copy.unavailableCta
                            : priceDisplay.isQuoteRequired
                              ? copy.quoteCta
                              : copy.cardCta}
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        </div>

        <footer className="dn-commerce-daily__footer">
          {hasIllustrativeItems ? (
            <p className="dn-commerce-daily__disclaimer">{formatIllustrativeNotice(lang)}</p>
          ) : (
            <span />
          )}

          <button
            type="button"
            className="dn-commerce-daily__view-all-btn"
            onClick={handleFooterAction}
          >
            <span>
              {effectiveFilter !== 'ALL' ? copy.resetAllCta : copy.customTourCta}
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </section>
  );
};

export default DaNangDailyTours;
