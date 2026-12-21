import ProductCode from '../../../../commerce/product-detail/ProductCode';
import { marketSummary } from '../../../../../pages/Marketplace/marketplaceData.js';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  MessageSquare,
  Sparkles,
  Ticket,
  UtensilsCrossed,
} from 'lucide-react';
import { useLanguage } from '../../../../../context/LanguageContext';
import { marketplacePath } from '../../../../../pages/Marketplace/paths';
import {
  formatIllustrativeNotice,
} from '../../../../commerce/pricing/priceFormatter.js';
import { resolveBookingCapability } from '../../../../commerce/booking/bookingModeResolver.js';
import { getProductDetailRoute } from '../../../../commerce/booking/productRoutingPolicy.js';
import './DaNangVouchers.css';

const emptyRepository = { getDestinationCollection: () => null };

const LIFESTYLE_TABS = Object.freeze([
  {
    id: 'attraction-tickets',
    subtype: 'TICKET',
    Icon: Ticket,
    label: {
      vi: 'Vé tham quan',
      ko: '입장권 · 티켓',
    },
    rubric: {
      vi: 'VÉ THAM QUAN & ĐIỂM ĐẾN',
      ko: '다낭 어트랙션 · 입장권',
    },
    intro: {
      vi: 'Vào cổng thuận tiện các biểu tượng nổi bật của Đà Nẵng và Hội An, tiết kiệm thời gian chờ đợi cho cả đoàn.',
      ko: '다낭과 호이안의 대표 명소를 대기 없이 여유롭게 입장할 수 있도록 사전 티켓을 준비해 드립니다.',
    },
    exploreCta: {
      vi: 'Khám phá toàn bộ Vé tham quan tại Đà Nẵng',
      ko: '다낭 입장권 · 티켓 전체 보기',
    },
    emptyTitle: {
      vi: 'Vé tham quan Đà Nẵng đang được cập nhật',
      ko: '다낭 입장권 컬렉션을 준비 중입니다',
    },
    emptyDesc: {
      vi: 'Đội ngũ Super EZ Tour sẵn sàng tư vấn và sắp xếp vé vào cổng phù hợp nhất với lịch trình thực tế của đoàn.',
      ko: '일정에 꼭 맞는 다낭·호이안 명소 입장권 구성을 전담 컨시어지가 맞춤 안내해 드립니다.',
    },
  },
  {
    id: 'dining',
    subtype: 'DINING',
    Icon: UtensilsCrossed,
    label: {
      vi: 'Ẩm thực',
      ko: '미식 · 다이닝',
    },
    rubric: {
      vi: 'TRẢI NGHIỆM ẨM THỰC ĐÀ NẴNG',
      ko: '다낭 시그니처 다이닝',
    },
    intro: {
      vi: 'Từ hải sản tươi sống ven biển đến không gian ẩm thực tinh tế, được chọn lọc và giữ bàn trước theo giờ dùng bữa của bạn.',
      ko: '신선한 해산물 레스토랑부터 품격 있는 로컬 다이닝까지, 원하는 시간과 좌석을 미리 조율해 드립니다.',
    },
    exploreCta: {
      vi: 'Khám phá toàn bộ Ẩm thực tại Đà Nẵng',
      ko: '다낭 미식 · 다이닝 전체 보기',
    },
    emptyTitle: {
      vi: 'Trải nghiệm ẩm thực Đà Nẵng đang được cập nhật',
      ko: '다낭 다이닝 컬렉션을 준비 중입니다',
    },
    emptyDesc: {
      vi: 'Liên hệ chuyên viên để nhận gợi ý nhà hàng hải sản, thực đơn riêng và hỗ trợ đặt bàn trước tại Đà Nẵng.',
      ko: '일행 취향에 맞춘 다낭 미식 레스토랑 추천 및 프라이빗 좌석 예약을 도와드립니다.',
    },
  },
  {
    id: 'spa-wellness',
    subtype: 'WELLNESS',
    Icon: Sparkles,
    label: {
      vi: 'Spa & Wellness',
      ko: '스파 & 웰니스',
    },
    rubric: {
      vi: 'THƯ GIÃN & TRỊ LIỆU SPA',
      ko: '다낭 스파 & 웰니스',
    },
    intro: {
      vi: 'Tái tạo năng lượng sau hành trình khám phá với các liệu trình tinh dầu, thảo mộc bản địa và không gian trị liệu riêng tư.',
      ko: '여행의 피로를 부드럽게 풀어주는 아로마·허브 테라피와 프라이빗 스파 룸을 엄선했습니다.',
    },
    exploreCta: {
      vi: 'Khám phá toàn bộ Spa & Wellness tại Đà Nẵng',
      ko: '다낭 스파 & 웰니스 전체 보기',
    },
    emptyTitle: {
      vi: 'Liệu trình Spa & Wellness đang được cập nhật',
      ko: '다낭 스파 & 웰니스 컬렉션을 준비 중입니다',
    },
    emptyDesc: {
      vi: 'Chuyên viên của chúng tôi sẵn sàng gợi ý spa uy tín và sắp xếp khung giờ trị liệu phù hợp lịch trình của bạn.',
      ko: '검증된 다낭 스파 및 프라이빗 웰니스 프로그램 예약을 전담 컨시어지가 안내해 드립니다.',
    },
  },
]);

const SECTION_COPY = Object.freeze({
  vi: {
    eyebrow: 'TRAVEL LIFESTYLE',
    title: 'Hoàn thiện kỳ nghỉ của bạn',
    subtitle:
      'Tuyển chọn vé tham quan, ẩm thực và liệu trình spa nâng tầm từng khoảnh khắc tại Đà Nẵng.',
    tablistLabel: 'Danh mục tiện ích trải nghiệm Đà Nẵng',
    viewDetailCta: 'Xem chi tiết',
    consultCta: 'Tư vấn đặt chỗ',
    emptyConsultCta: 'Tư vấn lịch trình riêng',
    closedBadge: 'Tạm ngừng bán',
    pausedBadge: 'Tạm ngừng mở bán',
    closedConsultNote: 'Đang tạm ngừng nhận đặt mới · Vẫn có thể xem chi tiết dịch vụ',
    selectItemPrefix: 'Chọn sản phẩm',
    prevItem: 'Sản phẩm trước',
    nextItem: 'Sản phẩm tiếp theo',
    featuredTag: 'Nổi bật tại Đà Nẵng',
  },
  ko: {
    eyebrow: 'TRAVEL LIFESTYLE',
    title: '완벽한 휴가를 완성하는 셀렉션',
    subtitle:
      '입장권, 미식 다이닝, 프리미엄 스파까지 다낭 여행의 품격을 더해 보세요.',
    tablistLabel: '다낭 트래블 라이프스타일 카테고리',
    viewDetailCta: '자세히 보기',
    consultCta: '예약 상담 문의',
    emptyConsultCta: '맞춤 일정 상담하기',
    closedBadge: '판매 종료',
    pausedBadge: '판매 일시 중단',
    closedConsultNote: '현재 신규 예약이 중단되었으며 상세 정보만 열람 가능합니다',
    selectItemPrefix: '상품 선택',
    prevItem: '이전 상품',
    nextItem: '다음 상품',
    featuredTag: '다낭 추천 셀렉션',
  },
});

function resolveLocalized(field, lang) {
  if (!field || typeof field !== 'object') return '';
  return lang === 'vi' ? field.vi || field.ko || '' : field.ko || field.vi || '';
}

function resolveTabIdForProduct(product) {
  if (!product) return 'attraction-tickets';
  if (product.categoryId === 'attraction-tickets' || product.subtype === 'TICKET') {
    return 'attraction-tickets';
  }
  if (product.categoryId === 'dining' || product.subtype === 'DINING') {
    return 'dining';
  }
  if (product.categoryId === 'spa-wellness' || product.subtype === 'WELLNESS') {
    return 'spa-wellness';
  }
  return 'attraction-tickets';
}

function buildMarketplaceCategoryUrl(categoryId) {
  const params = new URLSearchParams({
    destination: 'da-nang',
    category: categoryId,
  });
  return `${marketplacePath}?${params.toString()}`;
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
  const sectionRef = useRef(null);

  const [isRevealed, setIsRevealed] = useState(false);
  const [activeTabId, setActiveTabId] = useState(LIFESTYLE_TABS[0].id);
  const [selectedIndexByTab, setSelectedIndexByTab] = useState({
    'attraction-tickets': 0,
    dining: 0,
    'spa-wellness': 0,
  });

  const activeRepository = repository || emptyRepository;

  const collection = useMemo(
    () => activeRepository.getDestinationCollection('da-nang', 'vouchers', visibilityContext),
    [activeRepository, visibilityContext]
  );

  // Subtle one-time scroll reveal (zero scroll pinning)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsRevealed(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setIsRevealed(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const enrichedItems = useMemo(() => {
    if (!collection || !Array.isArray(collection.products)) {
      return [];
    }

    return collection.products.map((product) => {
      const priceDisplay = marketSummary(product, lang);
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
        tabId: resolveTabIdForProduct(product),
        priceDisplay,
        basisLabel: customUnitBasis || priceDisplay.basisText,
        capability,
        detailHref,
        isClosed,
        isPaused,
        isTransactionalDisabled: isClosed || isPaused,
      };
    });
  }, [collection, lang, visibilityContext, entryRoute]);

  const itemsByTab = useMemo(() => {
    const buckets = {
      'attraction-tickets': [],
      dining: [],
      'spa-wellness': [],
    };
    for (const entry of enrichedItems) {
      if (buckets[entry.tabId]) {
        buckets[entry.tabId].push(entry);
      }
    }
    return buckets;
  }, [enrichedItems]);

  const activeTabMeta =
    LIFESTYLE_TABS.find((tab) => tab.id === activeTabId) || LIFESTYLE_TABS[0];
  const activeTabItems = itemsByTab[activeTabMeta.id] || [];
  const rawIdx = selectedIndexByTab[activeTabMeta.id] || 0;
  const activeItemIndex =
    activeTabItems.length > 0 ? Math.min(rawIdx, activeTabItems.length - 1) : 0;
  const activeEntry = activeTabItems[activeItemIndex] || null;

  const hasIllustrativeItems = enrichedItems.some((entry) => entry.product.isIllustrative);
  const marketplaceHref = buildMarketplaceCategoryUrl(activeTabMeta.id);

  const handleSelectTab = (tabId) => {
    setActiveTabId(tabId);
  };

  const handleSelectItemInTab = (nextIndex) => {
    if (activeTabItems.length <= 1) return;
    const wrapped = (nextIndex + activeTabItems.length) % activeTabItems.length;
    setSelectedIndexByTab((prev) => ({
      ...prev,
      [activeTabMeta.id]: wrapped,
    }));
  };

  const handleConsultProduct = (entry, event) => {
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
        category: 'VOUCHER',
        collectionId: collection?.id || 'vouchers',
        sectionId: id,
        triggerElement: event.currentTarget,
      });
      return;
    }

    if (onSelectProduct) {
      onSelectProduct(entry.product, payload);
    }
  };

  const handleCollectionInquiry = (event) => {
    if (onRequestCollectionInquiry) {
      onRequestCollectionInquiry({
        destinationId: 'da-nang',
        category: 'VOUCHER',
        collectionId: collection?.id || 'vouchers',
        sectionId: id,
        triggerElement: event.currentTarget,
      });
    }
  };

  const activeImg = activeEntry?.product?.images?.[0];
  const activeDuration = resolveLocalized(activeEntry?.product?.duration, lang) ||
    resolveLocalized(activeEntry?.product?.duration?.label, lang);

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`dn-commerce-vouchers dn-lifestyle${isRevealed ? ' dn-lifestyle--revealed' : ''}`}
      lang={lang}
      aria-labelledby={`${id}-heading`}
    >
      <div className="dn-lifestyle__container">
        <header className="dn-lifestyle__header">
          <div className="dn-lifestyle__heading-group">
            <span className="dn-lifestyle__eyebrow">{copy.eyebrow}</span>
            <h2 id={`${id}-heading`} className="dn-lifestyle__title">
              {copy.title}
            </h2>
            <p className="dn-lifestyle__subtitle">{copy.subtitle}</p>
          </div>

          {/* 3 Interactive Lifestyle Tabs (no auto-rotation) */}
          <div
            className="dn-lifestyle__tabs"
            role="tablist"
            aria-label={copy.tablistLabel}
          >
            {LIFESTYLE_TABS.map((tab) => {
              const TabIcon = tab.Icon;
              const isSelected = activeTabMeta.id === tab.id;
              const count = (itemsByTab[tab.id] || []).length;

              return (
                <button
                  key={tab.id}
                  id={`${id}-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  aria-controls={`${id}-panel-${tab.id}`}
                  className={`dn-lifestyle__tab${isSelected ? ' dn-lifestyle__tab--active' : ''}`}
                  onClick={() => handleSelectTab(tab.id)}
                >
                  <TabIcon size={16} strokeWidth={1.75} aria-hidden="true" />
                  <span>{tab.label[lang]}</span>
                  {count > 0 && <span className="dn-lifestyle__tab-count">{count}</span>}
                </button>
              );
            })}
          </div>
        </header>

        {/* Stable-height 55/45 Horizontal Showcase Stage */}
        <div
          id={`${id}-panel-${activeTabMeta.id}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${activeTabMeta.id}`}
          className="dn-lifestyle__stage"
        >
          {activeEntry ? (
            <article
              key={`${activeTabMeta.id}-${activeEntry.product.id}`}
              className="dn-lifestyle__showcase"
            >
              {/* Left 55%: Large Editorial Visual + Optional Multi-product Thumbnails */}
              <div className="dn-lifestyle__visual-col">
                <div className="dn-lifestyle__media-frame">
                  {activeImg?.src ? (
                    <img
                      src={activeImg.src}
                      alt={resolveLocalized(activeImg.alt, lang) || resolveLocalized(activeEntry.product.title, lang)}
                      className="dn-lifestyle__hero-img"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="dn-lifestyle__media-fallback" aria-hidden="true">
                      <activeTabMeta.Icon size={36} strokeWidth={1.35} />
                    </div>
                  )}
                  <div className="dn-lifestyle__media-scrim" aria-hidden="true" />

                  <div className="dn-lifestyle__media-badges">
                    <span className="dn-lifestyle__cat-badge">
                      {activeTabMeta.label[lang]}
                    </span>
                    {(activeEntry.isClosed || activeEntry.isPaused) && (
                      <span className="dn-lifestyle__status-badge">
                        {activeEntry.isClosed ? copy.closedBadge : copy.pausedBadge}
                      </span>
                    )}
                  </div>

                  {activeDuration && (
                    <span className="dn-lifestyle__duration-pill">
                      <Clock size={13} strokeWidth={1.8} aria-hidden="true" />
                      <span>{activeDuration}</span>
                    </span>
                  )}
                </div>

                {/* Multi-product Thumbnail Selector (only when category has > 1 product) */}
                {activeTabItems.length > 1 && (
                  <div className="dn-lifestyle__thumb-bar">
                    <div className="dn-lifestyle__thumb-list" role="list">
                      {activeTabItems.map((item, idx) => {
                        const thumbImg = item.product.images?.[0];
                        const isCurrent = idx === activeItemIndex;
                        const itemTitle = resolveLocalized(item.product.title, lang);

                        return (
                          <button
                            key={item.product.id}
                            type="button"
                            role="listitem"
                            className={`dn-lifestyle__thumb${
                              isCurrent ? ' dn-lifestyle__thumb--active' : ''
                            }`}
                            aria-pressed={isCurrent}
                            aria-label={`${copy.selectItemPrefix}: ${itemTitle}`}
                            onClick={() => handleSelectItemInTab(idx)}
                          >
                            {thumbImg?.src ? (
                              <img
                                src={thumbImg.src}
                                alt=""
                                loading="lazy"
                                decoding="async"
                              />
                            ) : (
                              <span className="dn-lifestyle__thumb-placeholder" aria-hidden="true">
                                {idx + 1}
                              </span>
                            )}
                            <span className="dn-lifestyle__thumb-label">{itemTitle}</span>
                          </button>
                        );
                      })}
                    </div>

                    {activeTabItems.length > 2 && (
                      <div className="dn-lifestyle__thumb-nav">
                        <button
                          type="button"
                          className="dn-lifestyle__nav-btn"
                          aria-label={copy.prevItem}
                          onClick={() => handleSelectItemInTab(activeItemIndex - 1)}
                        >
                          <ChevronLeft size={16} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          className="dn-lifestyle__nav-btn"
                          aria-label={copy.nextItem}
                          onClick={() => handleSelectItemInTab(activeItemIndex + 1)}
                        >
                          <ChevronRight size={16} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Right 45%: Editorial Category Intro + Featured Product Details & CTAs */}
              <div className="dn-lifestyle__content-col">
                <div className="dn-lifestyle__category-intro">
                  <span className="dn-lifestyle__rubric">{activeTabMeta.rubric[lang]}</span>
                  <p className="dn-lifestyle__cat-desc">{activeTabMeta.intro[lang]}</p>
                </div>

                <div className="dn-lifestyle__divider" aria-hidden="true" />

                <div className="dn-lifestyle__product-block">
                  <span className="dn-lifestyle__featured-kicker">{copy.featuredTag}</span>
                  <h3 className="dn-lifestyle__product-title">
                    {resolveLocalized(activeEntry.product.title, lang)}
                  </h3>
                  <ProductCode product={activeEntry.product} locale={lang}/>
                  {resolveLocalized(activeEntry.product.subtitle, lang) && (
                    <p className="dn-lifestyle__product-summary">
                      {resolveLocalized(activeEntry.product.subtitle, lang)}
                    </p>
                  )}
                </div>

                <div className="dn-lifestyle__price-row">
                  <div className="dn-lifestyle__price-group">
                    <span className="dn-lifestyle__price-primary">
                      {activeEntry.priceDisplay.primaryText}
                    </span>
                    {!activeEntry.priceDisplay.isQuoteRequired && activeEntry.basisLabel && (
                      <span className="dn-lifestyle__price-basis">
                        {activeEntry.basisLabel}
                      </span>
                    )}
                  </div>
                </div>

                {activeEntry.isTransactionalDisabled && (
                  <p className="dn-lifestyle__closed-note">{copy.closedConsultNote}</p>
                )}

                <div className="dn-lifestyle__cta-group">
                  {/* Published/Closed remains fully viewable via PDP Link */}
                  {activeEntry.detailHref ? (
                    <Link to={activeEntry.detailHref} className="dn-lifestyle__btn-primary">
                      <span>{copy.viewDetailCta}</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      className="dn-lifestyle__btn-primary"
                      onClick={(e) => handleConsultProduct(activeEntry, e)}
                    >
                      <span>{copy.viewDetailCta}</span>
                      <ArrowUpRight size={16} aria-hidden="true" />
                    </button>
                  )}

                  <button
                    type="button"
                    className="dn-lifestyle__btn-secondary"
                    disabled={activeEntry.isTransactionalDisabled}
                    onClick={(e) => handleConsultProduct(activeEntry, e)}
                  >
                    <MessageSquare size={15} aria-hidden="true" />
                    <span>{copy.consultCta}</span>
                  </button>
                </div>

                <div className="dn-lifestyle__explore-bar">
                  <Link to={marketplaceHref} className="dn-lifestyle__explore-link">
                    <span>{activeTabMeta.exploreCta[lang]}</span>
                    <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ) : (
            /* Elegant Empty Category State — Zero Fake Data */
            <div
              key={`empty-${activeTabMeta.id}`}
              className="dn-lifestyle__empty"
            >
              <div className="dn-lifestyle__empty-icon" aria-hidden="true">
                <activeTabMeta.Icon size={24} strokeWidth={1.6} />
              </div>
              <span className="dn-lifestyle__rubric">{activeTabMeta.rubric[lang]}</span>
              <h3 className="dn-lifestyle__empty-title">
                {activeTabMeta.emptyTitle[lang]}
              </h3>
              <p className="dn-lifestyle__empty-desc">
                {activeTabMeta.emptyDesc[lang]}
              </p>
              <div className="dn-lifestyle__empty-actions">
                <button
                  type="button"
                  className="dn-lifestyle__btn-primary"
                  onClick={handleCollectionInquiry}
                >
                  <span>{copy.emptyConsultCta}</span>
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <Link to={marketplaceHref} className="dn-lifestyle__btn-secondary">
                  <span>{activeTabMeta.exploreCta[lang]}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {hasIllustrativeItems && (
          <p className="dn-lifestyle__disclaimer">{formatIllustrativeNotice(lang)}</p>
        )}
      </div>
    </section>
  );
};

export default DaNangVouchers;
