import React, { useMemo } from 'react';
import { ArrowUpRight, Sparkles } from 'lucide-react';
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
import './DaNangVouchers.css';

const defaultDaNangRepository = createCatalogRepository({
  products: DA_NANG_FIXTURE_PRODUCTS,
  collections: DA_NANG_FIXTURE_COLLECTIONS,
});

const SUBTYPE_EXPERIENCE_LABELS = Object.freeze({
  DINING: { ko: 'DINING EXPERIENCE', vi: 'TRẢI NGHIỆM ẨM THỰC' },
  WELLNESS: { ko: 'WELLNESS EXPERIENCE', vi: 'THƯ GIÃN & TRỊ LIỆU SPA' },
});

const SECTION_COPY = Object.freeze({
  ko: {
    illustrativeBadge: '예시 구성 · 참고 요금',
    cardCta: '바우처 구성 · 상담 문의',
    quoteCta: '맞춤 예약 상담 문의',
    unavailableCta: '현재 준비 중',
    editorialNote: '원하는 일정에 맞춰 사전 좌석 및 프라이빗 테라피 룸 배정을 함께 조율해 드립니다.',
    inquiryCta: '다이닝 · 스파 맞춤 예약 문의',
  },
  vi: {
    illustrativeBadge: 'Cấu hình & giá minh họa',
    cardCta: 'Xem chi tiết & tư vấn đặt chỗ',
    quoteCta: 'Tư vấn đặt chỗ riêng',
    unavailableCta: 'Đang cập nhật',
    editorialNote: 'Hỗ trợ kiểm tra và sắp xếp bàn ăn hoặc phòng trị liệu riêng theo lịch trình của đoàn.',
    inquiryCta: 'Tư vấn đặt chỗ Ẩm thực & Spa',
  },
});

function resolveLocalized(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
}

function resolveLocalizedList(field, lang) {
  if (!field || typeof field !== 'object') return [];
  const list = lang === 'vi' ? field.vi : field.ko;
  return Array.isArray(list) ? list : [];
}

const DaNangVouchers = ({
  id = 'vouchers',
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
    () => activeRepository.getDestinationCollection('da-nang', 'vouchers', visibilityContext),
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

  const handleVoucherActivation = (entry, event) => {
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

  const handleCollectionInquiry = (event) => {
    if (onRequestCollectionInquiry) {
      onRequestCollectionInquiry({
        destinationId: 'da-nang',
        category: 'VOUCHER',
        collectionId: collection.id,
        sectionId: id,
        triggerElement: event.currentTarget,
      });
    }
  };

  return (
    <section
      id={id}
      className="dn-commerce-vouchers"
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div className="dn-commerce-vouchers__container">
        <header className="dn-commerce-vouchers__header">
          <div className="dn-commerce-vouchers__eyebrow-row">
            <span className="dn-commerce-vouchers__eyebrow">
              {collection.presentation?.eyebrow || '03 / TASTE & RELAX'}
            </span>
            {hasIllustrativeItems && (
              <span className="dn-commerce-vouchers__illustrative-pill">
                <Sparkles size={13} aria-hidden="true" />
                {copy.illustrativeBadge}
              </span>
            )}
          </div>
          <h2 id={`${id}-heading`} className="dn-commerce-vouchers__title">
            {resolveLocalized(collection.title, lang)}
          </h2>
          <p className="dn-commerce-vouchers__subtitle">
            {resolveLocalized(collection.subtitle, lang)}
          </p>
        </header>

        {/* Two-Column Local Lifestyle Split (Dining vs. Wellness) */}
        <div className="dn-commerce-vouchers__split">
          {enrichedItems.map((entry) => {
            const { product, priceDisplay, basisLabel, capability } = entry;
            const img = product.images?.[0];
            const rubric =
              SUBTYPE_EXPERIENCE_LABELS[product.subtype]?.[lang] || product.subtype;
            const durationLabel = resolveLocalized(product.duration?.label, lang);
            const highlights = resolveLocalizedList(product.highlights, lang).slice(0, 2);
            const isUnavailable =
              capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE;

            return (
              <article key={product.id} className="dn-commerce-vouchers__panel">
                <div className="dn-commerce-vouchers__media">
                  {img?.src && (
                    <img
                      src={img.src}
                      alt={resolveLocalized(img.alt, lang)}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  {durationLabel && (
                    <span className="dn-commerce-vouchers__duration-chip">{durationLabel}</span>
                  )}
                </div>

                <div className="dn-commerce-vouchers__body">
                  <p className="dn-commerce-vouchers__rubric">{rubric}</p>
                  <h3 className="dn-commerce-vouchers__item-title">
                    {resolveLocalized(product.title, lang)}
                  </h3>
                  <p className="dn-commerce-vouchers__item-subtitle">
                    {resolveLocalized(product.subtitle, lang)}
                  </p>

                  {highlights.length > 0 && (
                    <ul className="dn-commerce-vouchers__highlights">
                      {highlights.map((item, idx) => (
                        <li key={`${product.id}-vh-${idx}`}>{item}</li>
                      ))}
                    </ul>
                  )}

                  <div className="dn-commerce-vouchers__panel-footer">
                    <div className="dn-commerce-vouchers__price-group">
                      <span className="dn-commerce-vouchers__price-primary">
                        {priceDisplay.primaryText}
                      </span>
                      {!priceDisplay.isQuoteRequired && (
                        <span className="dn-commerce-vouchers__price-basis">{basisLabel}</span>
                      )}
                    </div>

                    <button
                      type="button"
                      className="dn-commerce-vouchers__action-btn"
                      disabled={isUnavailable}
                      onClick={(e) => handleVoucherActivation(entry, e)}
                    >
                      <span>
                        {isUnavailable
                          ? copy.unavailableCta
                          : priceDisplay.isQuoteRequired
                            ? copy.quoteCta
                            : copy.cardCta}
                      </span>
                      <ArrowUpRight size={15} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        <footer className="dn-commerce-vouchers__footer">
          <p className="dn-commerce-vouchers__editorial-note">{copy.editorialNote}</p>

          <button
            type="button"
            className="dn-commerce-vouchers__inquiry-link"
            onClick={handleCollectionInquiry}
          >
            <span>{copy.inquiryCta}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </footer>

        {hasIllustrativeItems && (
          <p className="dn-commerce-vouchers__disclaimer">{formatIllustrativeNotice(lang)}</p>
        )}
      </div>
    </section>
  );
};

export default DaNangVouchers;
