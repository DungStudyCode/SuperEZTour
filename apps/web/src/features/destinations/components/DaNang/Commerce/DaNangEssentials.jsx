import React, { useEffect, useMemo, useRef } from 'react';
import { customerProductVisible } from '../../../../commerce/customerVisibility.js';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowRight, ArrowUpRight, Sparkles } from 'lucide-react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { getProductStartingPrice } from '../../../../commerce/pricing/priceCalculator.js';
import {
  formatCalculationOutcome,
  formatIllustrativeNotice,
} from '../../../../commerce/pricing/priceFormatter.js';
import { resolveBookingCapability } from '../../../../commerce/booking/bookingModeResolver.js';
import { getProductDetailRoute } from '../../../../commerce/booking/productRoutingPolicy.js';
import { scheduleScrollTriggerRefresh } from '../ViewportLazySection';
import './DaNangEssentials.css';

gsap.registerPlugin(ScrollTrigger);

const emptyRepository = { getDestinationCollection: () => null };

/* Deterministic travel-journey sequence: Fast Track -> Private Transfer -> eSIM -> Local Guide */
const JOURNEY_ORDER = Object.freeze({
  FAST_TRACK: 0,
  AIRPORT_TRANSFER: 1,
  ESIM: 2,
  LOCAL_GUIDE: 3,
  TICKET: 4,
});

/* Bespoke Navy (#173C62) & Champagne Gold (#B89352) Duotone Service Icons */
const FastTrackIcon = () => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <rect x="3" y="6" width="22" height="16" rx="3.5" stroke="#173C62" strokeWidth="1.7" />
    <path d="M3 11.5H25" stroke="#173C62" strokeWidth="1.5" />
    <path d="M8 16.5H13.5" stroke="#173C62" strokeWidth="1.6" strokeLinecap="round" />
    <path
      d="M19.5 14.2L20.3 15.8L22.1 16.05L20.8 17.3L21.1 19.1L19.5 18.25L17.9 19.1L18.2 17.3L16.9 16.05L18.7 15.8L19.5 14.2Z"
      fill="#D4B478"
      stroke="#B89352"
      strokeWidth="1"
      strokeLinejoin="round"
    />
  </svg>
);

const PrivateTransferIcon = () => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path
      d="M5 16.5L7.4 10.6C7.9 9.35 9.1 8.5 10.45 8.5H17.55C18.9 8.5 20.1 9.35 20.6 10.6L23 16.5"
      stroke="#173C62"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <rect x="3.5" y="15.5" width="21" height="5.5" rx="2" stroke="#173C62" strokeWidth="1.7" />
    <circle cx="8" cy="18.25" r="1.25" fill="#B89352" />
    <circle cx="20" cy="18.25" r="1.25" fill="#B89352" />
    <path d="M11 18.25H17" stroke="#D4B478" strokeWidth="1.5" strokeLinecap="round" />
    <path d="M7 21V22.8M21 21V22.8" stroke="#173C62" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);

const EsimSignalIcon = () => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <path
      d="M7.5 4.5H16.8L21.5 9.2V21.5C21.5 22.6 20.6 23.5 19.5 23.5H7.5C6.4 23.5 5.5 22.6 5.5 21.5V6.5C5.5 5.4 6.4 4.5 7.5 4.5Z"
      stroke="#173C62"
      strokeWidth="1.7"
      strokeLinejoin="round"
    />
    <rect x="9.5" y="12.5" width="8" height="6.5" rx="1.2" stroke="#B89352" strokeWidth="1.5" />
    <path d="M13.5 12.5V19M9.5 15.75H17.5" stroke="#D4B478" strokeWidth="1.2" />
    <path
      d="M10.2 8.7C11.9 7.6 14.1 7.6 15.8 8.7"
      stroke="#B89352"
      strokeWidth="1.5"
      strokeLinecap="round"
    />
  </svg>
);

const LocalGuideIcon = () => (
  <svg width="26" height="26" viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <circle cx="14" cy="14" r="9.5" stroke="#173C62" strokeWidth="1.7" />
    <path
      d="M17.8 10.2L15.6 15.6L10.2 17.8L12.4 12.4L17.8 10.2Z"
      fill="rgba(212, 180, 120, 0.28)"
      stroke="#B89352"
      strokeWidth="1.5"
      strokeLinejoin="round"
    />
    <circle cx="14" cy="14" r="1.2" fill="#173C62" />
  </svg>
);

const SUBTYPE_ICON_MAP = Object.freeze({
  FAST_TRACK: FastTrackIcon,
  AIRPORT_TRANSFER: PrivateTransferIcon,
  ESIM: EsimSignalIcon,
  LOCAL_GUIDE: LocalGuideIcon,
});

const SUBTYPE_STEP_TAG = Object.freeze({
  FAST_TRACK: { vi: 'Sân bay · Fast Track', ko: '공항 · 패스트트랙' },
  AIRPORT_TRANSFER: { vi: 'Di chuyển · Xe riêng', ko: '이동 · 전용 차량' },
  ESIM: { vi: 'Kết nối · eSIM 5G', ko: '연결 · 베트남 eSIM' },
  LOCAL_GUIDE: { vi: 'Đồng hành · Hướng dẫn viên', ko: '동행 · 전담 가이드' },
  TICKET: { vi: 'Tiện ích chuyến đi', ko: '트래블 에센셜' },
});

const SECTION_COPY = Object.freeze({
  vi: {
    eyebrow: 'TRAVEL ESSENTIALS',
    title: 'Sẵn sàng cho hành trình riêng',
    subtitle:
      'Từ lúc hạ cánh đến khi kết thúc chuyến đi, mọi dịch vụ nền tảng đều được sắp xếp liền mạch theo đúng lịch trình của đoàn.',
    illustrativeBadge: 'Sản phẩm minh họa',
    viewDetailLabel: 'Xem chi tiết',
    quoteActionLabel: 'Tư vấn riêng',
    closedBadge: 'Tạm ngừng bán',
    pausedBadge: 'Tạm ngừng mở bán',
    bundleHint:
      'Có thể gộp Fast Track, eSIM và hướng dẫn viên trong cùng một yêu cầu tư vấn.',
    bundleInquiryCta: 'Tư vấn trọn gói dịch vụ thiết yếu',
  },
  ko: {
    eyebrow: 'TRAVEL ESSENTIALS',
    title: '프라이빗 여정을 위한 필수 케어',
    subtitle:
      '공항 도착 순간부터 현지 이동, 데이터 연결, 전담 가이드까지 끊김 없는 여행의 기반을 준비합니다.',
    illustrativeBadge: '상품 예시',
    viewDetailLabel: '자세히 보기',
    quoteActionLabel: '상담 문의',
    closedBadge: '판매 종료',
    pausedBadge: '판매 일시 중단',
    bundleHint:
      '패스트트랙, eSIM, 전담 가이드를 한 번의 상담으로 간편하게 묶어 준비하실 수 있습니다.',
    bundleInquiryCta: '여행 필수 서비스 묶음 상담',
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

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const listRef = useRef(null);
  const footerRef = useRef(null);
  const progressBarRef = useRef(null);

  const activeRepository = repository || emptyRepository;

  const collection = useMemo(
    () => activeRepository.getDestinationCollection('da-nang', 'essentials', visibilityContext),
    [activeRepository, visibilityContext]
  );

  const enrichedItems = useMemo(() => {
    if (!collection || !Array.isArray(collection.products) || collection.products.length === 0) {
      return [];
    }

    const mapped = collection.products.filter(customerProductVisible).map((product) => {
      const startingOutcome = getProductStartingPrice(product);
      const priceDisplay = formatCalculationOutcome(startingOutcome, lang);
      const customUnitBasis = resolveLocalized(product.pricingConfig?.unitLabel, lang);
      const capability = resolveBookingCapability(product, {
        visibilityContext,
        entryRoute,
      });
      const detailHref =
        product.detailRoute || getProductDetailRoute(product, { visibilityContext });
      const salesStatus = product.salesStatus || 'open';
      const isClosed = salesStatus === 'closed';
      const isPaused = salesStatus === 'paused';

      return {
        product,
        orderRank: JOURNEY_ORDER[product.subtype] ?? 99,
        priceDisplay,
        basisLabel: customUnitBasis || priceDisplay.basisText,
        capability,
        detailHref,
        isClosed,
        isPaused,
        isTransactionalDisabled: isClosed || isPaused,
      };
    });

    // Sort strictly by journey flow: Fast Track -> Private Transfer -> eSIM -> Local Guide
    return mapped.sort((a, b) => a.orderRank - b.orderRank);
  }, [collection, lang, visibilityContext, entryRoute]);

  // WEB-UX-06: GSAP ScrollTrigger + Lenis Scroll-driven Sequential Reveal + Reading Hold
  useEffect(() => {
    const sectionEl = sectionRef.current;
    const listEl = listRef.current;
    if (!sectionEl || !listEl || enrichedItems.length === 0 || typeof window === 'undefined') {
      return undefined;
    }

    let mm = null;

    const initRaf = requestAnimationFrame(() => {
      const rows = Array.from(listEl.querySelectorAll('.dn-essentials__row'));
      const headerEl = headerRef.current;
      const footerEl = footerRef.current;
      if (rows.length === 0) return;

      mm = gsap.matchMedia();

      const setupPinnedReveal = (totalVh) => {
        const vh = window.innerHeight || 900;
        const secHeight = sectionEl.getBoundingClientRect().height;
        const canPin = secHeight > 120 && secHeight <= vh * 0.96;

        if (!canPin) {
          // Tall section fallback: sequential reveal on native scroll without pinning
          rows.forEach((row, idx) => {
            gsap.fromTo(
              row,
              { opacity: 0, y: 18 },
              {
                opacity: 1,
                y: 0,
                duration: 0.45,
                delay: idx * 0.05,
                ease: 'power2.out',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 90%',
                  toggleActions: 'play none none reverse',
                },
              }
            );
          });
          return;
        }

        const pinDistance = Math.round((vh * totalVh) / 100);
        const pinStart = secHeight <= vh * 0.86 ? 'center center' : 'top top';

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: sectionEl,
            start: pinStart,
            end: `+=${pinDistance}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.5,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => sectionEl.setAttribute('data-essentials-pinned', 'true'),
            onEnterBack: () => sectionEl.setAttribute('data-essentials-pinned', 'true'),
            onLeave: () => sectionEl.removeAttribute('data-essentials-pinned'),
            onLeaveBack: () => sectionEl.removeAttribute('data-essentials-pinned'),
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
          },
        });

        // Phase 1 (0.00 -> 0.08): Header crisp settle
        if (headerEl) {
          tl.fromTo(
            headerEl,
            { opacity: 0.85, y: 10 },
            { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' },
            0
          );
        }

        // Phase 2 (0.08 -> 0.50): Sequential row reveal (rows stay 100% opaque once revealed!)
        const revealWindow = 0.42;
        const stepSpan = revealWindow / Math.max(1, rows.length);
        rows.forEach((row, idx) => {
          const startAt = 0.08 + idx * stepSpan;
          tl.fromTo(
            row,
            { opacity: 0, y: 20 },
            {
              opacity: 1,
              y: 0,
              duration: Math.min(0.14, stepSpan * 0.92),
              ease: 'power2.out',
            },
            startAt
          );
        });

        // Phase 3 (0.50 -> 0.58): Consultation CTA reveals cleanly at the end of the sequence
        if (footerEl) {
          tl.fromTo(
            footerEl,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out' },
            0.5
          );
        }

        // Phase 4 (0.58 -> 1.00): Reading Hold (~42vh on Desktop, ~24vh on Tablet) — 100% static!
        tl.to(sectionEl, { duration: 0.42, ease: 'none' }, 0.58);
      };

      // Desktop (>= 1025px): ~100vh total (58vh sequential reveal + 42vh Reading Hold)
      mm.add('(min-width: 1025px) and (prefers-reduced-motion: no-preference)', () => {
        setupPinnedReveal(100);
      });

      // Tablet (768px–1024px): reduced hold (~58vh total)
      mm.add(
        '(min-width: 768px) and (max-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          setupPinnedReveal(58);
        }
      );

      // Mobile (< 768px): sequential reveal on native scroll (ZERO pinning)
      mm.add('(max-width: 767px) and (prefers-reduced-motion: no-preference)', () => {
        rows.forEach((row) => {
          gsap.fromTo(
            row,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.42,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: row,
                start: 'top 90%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        });
        if (footerEl) {
          gsap.fromTo(
            footerEl,
            { opacity: 0, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.4,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: footerEl,
                start: 'top 92%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }
      });

      scheduleScrollTriggerRefresh(140);
    });

    return () => {
      cancelAnimationFrame(initRaf);
      mm?.revert();
      sectionEl.removeAttribute('data-essentials-pinned');
    };
  }, [enrichedItems.length]);

  if (!collection || enrichedItems.length === 0) {
    return null;
  }

  const hasIllustrativeItems = enrichedItems.some((entry) => entry.product.isIllustrative);

  const handleRowConsultation = (entry, event) => {
    if (entry.isTransactionalDisabled) return;

    const payload = {
      product: entry.product,
      capability: entry.capability,
      detailHref: entry.detailHref,
      sectionId: id,
      triggerElement: event.currentTarget,
    };

    if (
      entry.capability?.actionAvailability !== 'UNAVAILABLE' &&
      onRequestConsultation
    ) {
      onRequestConsultation(entry.product, payload);
      return;
    }

    if (onRequestCollectionInquiry) {
      onRequestCollectionInquiry({
        destinationId: 'da-nang',
        category: 'TRAVEL_ESSENTIAL',
        collectionId: collection.id,
        sectionId: id,
        triggerElement: event.currentTarget,
      });
      return;
    }

    if (onSelectProduct) {
      onSelectProduct(entry.product, payload);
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
      ref={sectionRef}
      id={id}
      className="dn-commerce-essentials dn-essentials"
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div className="dn-essentials__progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="dn-essentials__progress-bar" />
      </div>

      <div className="dn-essentials__container">
        <header ref={headerRef} className="dn-essentials__header">
          <div className="dn-essentials__eyebrow-row">
            <span className="dn-essentials__eyebrow">{copy.eyebrow}</span>
            {hasIllustrativeItems && (
              <span className="dn-essentials__illustrative-pill">
                <Sparkles size={13} aria-hidden="true" />
                {copy.illustrativeBadge}
              </span>
            )}
          </div>
          <h2 id={`${id}-heading`} className="dn-essentials__title">
            {copy.title}
          </h2>
          <p className="dn-essentials__subtitle">{copy.subtitle}</p>
        </header>

        {/* Minimalist Journey-Ordered Service List (Never Product Grid) */}
        <div ref={listRef} className="dn-essentials__list" role="list">
          {enrichedItems.map((entry, idx) => {
            const { product, priceDisplay, basisLabel, detailHref, isClosed, isPaused } = entry;
            const CustomIcon = SUBTYPE_ICON_MAP[product.subtype];
            const stepTag =
              SUBTYPE_STEP_TAG[product.subtype]?.[lang] || SUBTYPE_STEP_TAG.TICKET[lang];
            const stepNum = String(idx + 1).padStart(2, '0');

            return (
              <div key={product.id} className="dn-essentials__row" role="listitem">
                <div className="dn-essentials__row-left">
                  <span className="dn-essentials__step-num" aria-hidden="true">
                    {stepNum}
                  </span>
                  <span className="dn-essentials__icon-box" aria-hidden="true">
                    {CustomIcon ? <CustomIcon /> : <Sparkles size={22} strokeWidth={1.7} />}
                  </span>

                  <div className="dn-essentials__row-copy">
                    <div className="dn-essentials__row-kicker-line">
                      <span className="dn-essentials__row-kicker">{stepTag}</span>
                      {(isClosed || isPaused) && (
                        <span className="dn-essentials__status-pill">
                          {isClosed ? copy.closedBadge : copy.pausedBadge}
                        </span>
                      )}
                    </div>
                    <h3 className="dn-essentials__row-title">
                      {resolveLocalized(product.title, lang)}
                    </h3>
                    {resolveLocalized(product.subtitle, lang) && (
                      <p className="dn-essentials__row-subtitle">
                        {resolveLocalized(product.subtitle, lang)}
                      </p>
                    )}
                  </div>
                </div>

                <div className="dn-essentials__row-right">
                  <div className="dn-essentials__price-group">
                    <span className="dn-essentials__price-primary">
                      {priceDisplay.primaryText}
                    </span>
                    {!priceDisplay.isQuoteRequired && basisLabel && (
                      <span className="dn-essentials__price-basis">{basisLabel}</span>
                    )}
                  </div>

                  {/* Published/Closed remains fully viewable via PDP Link; transactional booking disabled */}
                  <div className="dn-essentials__row-actions">
                    {detailHref ? (
                      <Link to={detailHref} className="dn-essentials__detail-link">
                        <span>{copy.viewDetailLabel}</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="dn-essentials__detail-link"
                        disabled={entry.isTransactionalDisabled}
                        onClick={(e) => handleRowConsultation(entry, e)}
                      >
                        <span>{copy.quoteActionLabel}</span>
                        <ArrowUpRight size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Consultation CTA revealed at the end of the scroll sequence */}
        <footer ref={footerRef} className="dn-essentials__footer">
          <p className="dn-essentials__bundle-hint">{copy.bundleHint}</p>

          <button
            type="button"
            className="dn-essentials__bundle-btn"
            onClick={handleBundleInquiry}
          >
            <span>{copy.bundleInquiryCta}</span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        </footer>

        {hasIllustrativeItems && (
          <p className="dn-essentials__disclaimer">{formatIllustrativeNotice(lang)}</p>
        )}
      </div>
    </section>
  );
};

export default DaNangEssentials;
