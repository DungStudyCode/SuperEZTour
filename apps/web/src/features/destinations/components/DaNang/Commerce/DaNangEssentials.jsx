import React, { useMemo } from 'react';
import {
  Car,
  ChevronRight,
  Plane,
  Smartphone,
  Sparkles,
  Ticket,
  Users,
} from 'lucide-react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { createCatalogRepository } from '../../../../commerce/catalog/catalogRepository.js';
import {
  DA_NANG_FIXTURE_COLLECTIONS,
  DA_NANG_FIXTURE_PRODUCTS,
} from '../../../../commerce/catalog/fixtures/daNangCatalog.fixtures.js';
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
import './DaNangEssentials.css';

const defaultDaNangRepository = createCatalogRepository({
  products: DA_NANG_FIXTURE_PRODUCTS,
  collections: DA_NANG_FIXTURE_COLLECTIONS,
});

const SUBTYPE_ICON_MAP = Object.freeze({
  AIRPORT_TRANSFER: Car,
  ESIM: Smartphone,
  FAST_TRACK: Plane,
  TICKET: Ticket,
  LOCAL_GUIDE: Users,
});

const SECTION_COPY = Object.freeze({
  ko: {
    illustrativeBadge: '예시 구성 · 참고 요금',
    quoteActionLabel: '문의하기',
    unavailableLabel: '준비 중',
    bundleHint: '단독 투어 · 공항 픽업 상담 시 필요한 항목을 한 번에 묶어 간편하게 안내받으실 수 있습니다.',
    bundleInquiryCta: '여행 필수템 묶음 상담 문의',
  },
  vi: {
    illustrativeBadge: 'Cấu hình & giá minh họa',
    quoteActionLabel: 'Liên hệ tư vấn',
    unavailableLabel: 'Đang cập nhật',
    bundleHint: 'Có thể đăng ký gộp các dịch vụ thiết yếu cùng xe đón sân bay hoặc gói tour riêng trong một lần tư vấn.',
    bundleInquiryCta: 'Tư vấn trọn gói dịch vụ thiết yếu',
  },
});

function resolveLocalized(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
}

const DaNangEssentials = ({
  id = 'essentials',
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

  const activeRepository = repository || defaultDaNangRepository;

  const collection = useMemo(
    () => activeRepository.getDestinationCollection('da-nang', 'essentials', visibilityContext),
    [activeRepository, visibilityContext]
  );

  const enrichedItems = useMemo(() => {
    if (!collection || !Array.isArray(collection.products) || collection.products.length === 0) {
      return [];
    }

    return collection.products.map((product) => {
      const startingOutcome = getProductStartingPrice(product);
      const priceDisplay = formatCalculationOutcome(startingOutcome, lang);
      const customUnitBasis = resolveLocalized(product.pricingConfig?.unitLabel, lang);
      const capability = resolveBookingCapability(product, {
        visibilityContext,
        entryRoute,
      });
      const detailHref = getProductDetailRoute(product, { visibilityContext });

      return {
        product,
        priceDisplay,
        basisLabel: customUnitBasis || priceDisplay.basisText,
        capability,
        detailHref,
      };
    });
  }, [collection, lang, visibilityContext, entryRoute]);

  if (!collection || enrichedItems.length === 0) {
    return null;
  }

  const hasIllustrativeItems = enrichedItems.some((entry) => entry.product.isIllustrative);

  const handleRowActivation = (entry, event) => {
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

    // Consultation-only / Quote-only rows (e.g. Korean-speaking Local Guide) route directly to consultation inquiry when wired
    if (
      (entry.priceDisplay.isQuoteRequired || product.intendedBookingMode === 'CONSULTATION') &&
      onRequestConsultation
    ) {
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

  const handleBundleInquiry = (event) => {
    if (onRequestCollectionInquiry) {
      onRequestCollectionInquiry({
        destinationId: 'da-nang',
        category: 'TRAVEL_ESSENTIAL',
        collectionId: collection.id,
        sectionId: id,
        triggerElement: event.currentTarget,
      });
    }
  };

  return (
    <section
      id={id}
      className="dn-commerce-essentials"
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div className="dn-commerce-essentials__container">
        <header className="dn-commerce-essentials__header">
          <div className="dn-commerce-essentials__eyebrow-row">
            <span className="dn-commerce-essentials__eyebrow">
              {collection.presentation?.eyebrow || '04 / TRAVEL ESSENTIALS'}
            </span>
            {hasIllustrativeItems && (
              <span className="dn-commerce-essentials__illustrative-pill">
                <Sparkles size={13} aria-hidden="true" />
                {copy.illustrativeBadge}
              </span>
            )}
          </div>
          <h2 id={`${id}-heading`} className="dn-commerce-essentials__title">
            {resolveLocalized(collection.title, lang)}
          </h2>
          <p className="dn-commerce-essentials__subtitle">
            {resolveLocalized(collection.subtitle, lang)}
          </p>
        </header>

        {/* Compact Service Hub List Card (Zero Heavy Photography, High-Speed Utility Rows) */}
        <div className="dn-commerce-essentials__hub-card" role="list">
          {enrichedItems.map((entry) => {
            const { product, priceDisplay, basisLabel, capability } = entry;
            const IconComponent = SUBTYPE_ICON_MAP[product.subtype] || Sparkles;
            const isUnavailable =
              capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE;

            return (
              <div key={product.id} className="dn-commerce-essentials__row-item" role="listitem">
                <button
                  type="button"
                  className="dn-commerce-essentials__row-btn"
                  disabled={isUnavailable}
                  onClick={(e) => handleRowActivation(entry, e)}
                >
                  <span className="dn-commerce-essentials__icon-box" aria-hidden="true">
                    <IconComponent size={22} strokeWidth={1.85} />
                  </span>

                  <span className="dn-commerce-essentials__row-copy">
                    <span className="dn-commerce-essentials__row-title">
                      {resolveLocalized(product.title, lang)}
                    </span>
                    <span className="dn-commerce-essentials__row-subtitle">
                      {resolveLocalized(product.subtitle, lang)}
                    </span>
                  </span>

                  <span className="dn-commerce-essentials__row-meta">
                    {isUnavailable ? (
                      <span className="dn-commerce-essentials__quote-label">
                        {copy.unavailableLabel}
                      </span>
                    ) : priceDisplay.isQuoteRequired ? (
                      <span className="dn-commerce-essentials__quote-group">
                        <span className="dn-commerce-essentials__quote-label">
                          {copy.quoteActionLabel}
                        </span>
                        <span className="dn-commerce-essentials__price-basis">
                          {priceDisplay.primaryText}
                        </span>
                      </span>
                    ) : (
                      <span className="dn-commerce-essentials__price-group">
                        <span className="dn-commerce-essentials__price-primary">
                          {priceDisplay.primaryText}
                        </span>
                        <span className="dn-commerce-essentials__price-basis">{basisLabel}</span>
                      </span>
                    )}

                    <ChevronRight
                      size={18}
                      className="dn-commerce-essentials__chevron"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </div>
            );
          })}
        </div>

        <footer className="dn-commerce-essentials__footer">
          <p className="dn-commerce-essentials__bundle-hint">{copy.bundleHint}</p>

          <button
            type="button"
            className="dn-commerce-essentials__bundle-btn"
            onClick={handleBundleInquiry}
          >
            <span>{copy.bundleInquiryCta}</span>
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </footer>

        {hasIllustrativeItems && (
          <p className="dn-commerce-essentials__disclaimer">{formatIllustrativeNotice(lang)}</p>
        )}
      </div>
    </section>
  );
};

export default DaNangEssentials;
