import ProductCode from '../../../../commerce/product-detail/ProductCode';
import { marketPrice } from '@superez/contracts/marketplace';
import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { TRAVEL_STYLE_LABELS } from '@superez/contracts';
import { ArrowUpRight, ShieldCheck, Sparkles } from 'lucide-react';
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
import { basisLabel, formatCatalogPriceAmount, privateTourSalesLabel } from '../../../../../pages/Marketplace/marketplaceData.js';
import PremiumProductCard from '../../../../commerce/components/PremiumProductCard';
import './DaNangPrivatePackages.css';

const emptyRepository = { getDestinationCollection: () => null };

const SUBTYPE_RUBRICS = Object.freeze({
  LUXURY_RESORT: { ko: 'LUXURY ESCAPE', vi: 'NGHỈ DƯỠNG BIỂN RIÊNG TƯ' },
  FAMILY: { ko: 'PRIVATE FAMILY', vi: 'GIA ĐÌNH NHIỀU THẾ HỆ' },
  GOLF: { ko: 'GOLF & LEISURE', vi: 'GOLF & NGHỈ DƯỠNG' },
  HONEYMOON: { ko: 'COUPLE & HONEYMOON', vi: 'CẶP ĐÔI & TRĂNG MẬT' },
});

function productRubric(product, locale) {
  if (Array.isArray(product.styles)) {
    return product.styles.map(id => TRAVEL_STYLE_LABELS[id]?.[locale]).filter(Boolean).join(' · ')
      || (locale === 'ko' ? '프라이빗 투어' : 'Tour riêng');
  }
  return SUBTYPE_RUBRICS[product.subtype]?.[locale] ?? product.subtype;
}

const SECTION_COPY = Object.freeze({
  ko: {
    illustrativeBadge: '예시 구성 · 참고 요금',
    privateGuarantee: '100% PRIVATE · NO JOIN GROUP',
    privateSubnote: '우리 일행 단독 진행 · 타인 합승 없음',
    viewDetailsCta: '구성 · 예상 요금 보기',
    quoteOnlyCta: '맞춤 견적 상담 문의',
    unavailableCta: '현재 준비 중',
    allPackagesInquiryCta: '전체 패키지 맞춤 상담 문의',
    spotlightTag: 'CURATED FOR TWO',
  },
  vi: {
    illustrativeBadge: 'Cấu hình & giá minh họa',
    privateGuarantee: '100% PRIVATE · NO JOIN GROUP',
    privateSubnote: '100% Tour riêng theo đoàn · Không ghép khách lẻ',
    viewDetailsCta: 'Xem cấu hình & giá dự kiến',
    quoteOnlyCta: 'Tư vấn báo giá riêng',
    unavailableCta: 'Đang cập nhật',
    allPackagesInquiryCta: 'Tư vấn thiết kế gói tour riêng',
    spotlightTag: 'GỢI Ý CẶP ĐÔI',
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

const DaNangPrivatePackages = ({
  id = 'private-packages',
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

  const activeRepository = repository || emptyRepository;

  const collection = useMemo(
    () => activeRepository.getDestinationCollection('da-nang', 'privatePackages', visibilityContext),
    [activeRepository, visibilityContext]
  );

  const enrichedItems = useMemo(() => {
    if (!collection || !Array.isArray(collection.products) || collection.products.length === 0) {
      return [];
    }

    return collection.products.map((product) => {
      const price = product.catalogPrice;
      const paused = ['paused', 'closed'].includes(product.salesStatus);
      const salesLabel = privateTourSalesLabel(product.salesStatus, lang);
      const amount = paused ? null : formatCatalogPriceAmount(marketPrice(product), lang,product.id);
      const priceDisplay = price ? {
        primaryText: paused ? salesLabel
          : amount ? (price.mode === 'starting' ? `${lang === 'ko' ? '최저가' : 'Từ'} ${amount}` : amount)
            : (lang === 'ko' ? '별도 견적 문의' : 'Liên hệ báo giá'),
        basisText: amount && price.unit ? `/ ${basisLabel(price, lang)}` : '',
        isQuoteRequired: !amount,
        statusText: product.salesStatus === 'inquiry' ? salesLabel : '',
      } : formatCalculationOutcome(getProductStartingPrice(product), lang);
      const capability = resolveBookingCapability(product, {
        visibilityContext,
        entryRoute,
      });
      const detailHref = price ? product.detailRoute : getProductDetailRoute(product, { visibilityContext });

      return {
        product,
        priceDisplay,
        capability,
        detailHref,
      };
    });
  }, [collection, lang, visibilityContext, entryRoute]);

  if (!collection || enrichedItems.length === 0) {
    return null;
  }

  const byId = new Map(enrichedItems.map((entry) => [entry.product.id, entry]));
  const featuredEntry =
    (collection.featuredProduct && byId.get(collection.featuredProduct.id)) || enrichedItems[0];

  const secondaryEntries = (collection.secondaryProducts || [])
    .map((prod) => byId.get(prod.id))
    .filter(Boolean);

  const effectiveSecondary =
    secondaryEntries.length > 0
      ? secondaryEntries.slice(0, 2)
      : enrichedItems.filter((entry) => entry.product.id !== featuredEntry.product.id).slice(0, 2);

  const usedIds = new Set([
    featuredEntry.product.id,
    ...effectiveSecondary.map((entry) => entry.product.id),
  ]);

  const additionalEntries = enrichedItems.filter((entry) => !usedIds.has(entry.product.id));
  const hasIllustrativeItems = enrichedItems.some((entry) => entry.product.isIllustrative);

  const handleProductActivation = (entry, event) => {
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
        category: 'PRIVATE_PACKAGE',
        collectionId: collection.id,
        sectionId: id,
        triggerElement: event.currentTarget,
      });
    }
  };

  const renderCardCtaLabel = (entry) => {
    if (entry.capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE) {
      return copy.unavailableCta;
    }
    return entry.priceDisplay.isQuoteRequired ? copy.quoteOnlyCta : copy.viewDetailsCta;
  };

  const renderCardAction = (entry, primary = false) => {
    const className = `dn-commerce-packages__card-btn${primary ? ' dn-commerce-packages__card-btn--primary' : ''}`;
    if (entry.product.catalogPrice && entry.detailHref) {
      return <Link className={className} to={entry.detailHref}>
        <span>{copy.viewDetailsCta}</span><ArrowUpRight size={16} aria-hidden="true" />
      </Link>;
    }
    return <button type="button" className={className}
      disabled={entry.capability.actionAvailability === ACTION_AVAILABILITY.UNAVAILABLE}
      onClick={event => handleProductActivation(entry, event)}>
      <span>{renderCardCtaLabel(entry)}</span><ArrowUpRight size={16} aria-hidden="true" />
    </button>;
  };

  const featuredProduct = featuredEntry.product;
  const featuredImage = featuredProduct.images?.[0];
  const featuredRubric = productRubric(featuredProduct, lang);
  const featuredDuration = resolveLocalized(featuredProduct.duration?.label, lang);
  const featuredHighlights = resolveLocalizedList(featuredProduct.highlights, lang).slice(0, 3);
  const itemCount = enrichedItems.length;
  const layoutMode = itemCount === 1 ? 'single' : itemCount === 2 ? 'two' : 'bento';

  return (
    <section
      id={id}
      className={`dn-commerce-packages dn-commerce-packages--${layoutMode}`}
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div className="dn-commerce-packages__container">
        <header className="dn-commerce-packages__header">
          <div className="dn-commerce-packages__header-top">
            <span className="dn-commerce-packages__eyebrow">
              {collection.presentation?.eyebrow || '01 / PRIVATE COLLECTION'}
            </span>
            {hasIllustrativeItems && (
              <span className="dn-commerce-packages__illustrative-pill">
                <Sparkles size={13} aria-hidden="true" />
                {copy.illustrativeBadge}
              </span>
            )}
          </div>
          <h2 id={`${id}-heading`} className="dn-commerce-packages__title">
            {resolveLocalized(collection.title, lang)}
          </h2>
          <p className="dn-commerce-packages__subtitle">
            {resolveLocalized(collection.subtitle, lang)}
          </p>
        </header>

        <div className="dn-ppc-uniform-grid">
          {enrichedItems.map((entry) => {
            const { product, detailHref } = entry;
            const rubric = productRubric(product, lang);
            return (
              <PremiumProductCard
                key={product.id}
                product={product.rawDto || product}
                locale={lang}
                categoryName={rubric || undefined}
                to={detailHref || undefined}
                onClick={detailHref ? undefined : (e) => handleProductActivation(entry, e)}
              />
            );
          })}
        </div>

        {/* Uniform Grid renders all enrichedItems including additionalEntries */}

        {/* Editorial Guarantee & Custom Package Inquiry Footer Strip */}
        <footer className="dn-commerce-packages__footer-strip">
          <div className="dn-commerce-packages__guarantee">
            <ShieldCheck size={18} aria-hidden="true" />
            <span className="dn-commerce-packages__guarantee-code">{copy.privateGuarantee}</span>
            <span className="dn-commerce-packages__guarantee-divider" aria-hidden="true">
              ·
            </span>
            <span className="dn-commerce-packages__guarantee-note">{copy.privateSubnote}</span>
          </div>

          <button
            type="button"
            className="dn-commerce-packages__all-inquiry-btn"
            onClick={handleCollectionInquiry}
          >
            <span>{copy.allPackagesInquiryCta}</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </button>
        </footer>

        {hasIllustrativeItems && (
          <p className="dn-commerce-packages__disclaimer">{formatIllustrativeNotice(lang)}</p>
        )}
      </div>
    </section>
  );
};

export default DaNangPrivatePackages;
