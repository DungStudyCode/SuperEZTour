import React, {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BriefcaseBusiness,
  Calendar,
  Check,
  Clock,
  Compass,
  Eye,
  Flag,
  Info,
  MapPin,
  MessageCircle,
  Search,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import ErrorBoundary from '../../../../components/common/ErrorBoundary/ErrorBoundary';
import { useLanguage } from '../../../../context/LanguageContext';
import { getLenis } from '../../../../utils/lenisManager';
import { checkProduct, createItem } from '../../../my-trip/catalog';
import { saveItemToActiveTrip } from '../../../my-trip/store';
import {
  DaNangCommerceSectionSlot,
  useDaNangCommerce,
} from '../DaNang/Commerce/DaNangCommerceHost';
import DaNangItineraryClosingCta from '../DaNang/DaNangItineraryClosingCta';
import {
  DA_NANG_COMMERCE_HUB_CONFIG,
  HASH_TO_HUB_CATEGORY,
  HUB_CATEGORY_KEYS,
  canAddProductToMyTrip,
  classifyHubCategory,
  filterProductsByCategory,
  formatCanonicalProductPrice,
  formatProductDurationMeta,
  formatProductGuestMeta,
  isProductClosedOrIllustrative,
  isProductOpen,
  partitionDaNangCatalog,
  resolveProductCoverSrc,
  resolveProductDetailUrl,
  resolveProductHighlights,
  resolveProductSummary,
  resolveProductTitle,
  searchCatalogProducts,
} from './da-nang.commerce-hub.config';
import CommerceHubIcon from './CommerceHubIcons';
import {
  CommerceQuickPreviewDrawer,
  ItineraryReferenceModal,
} from './CommerceQuickPreviewDrawer';
import { lazyWithRetry, getResponsiveImageProps } from '../../../../core/performance';
import './DestinationCommerceHub.css';

gsap.registerPlugin(ScrollTrigger);

// Lazy-load heavy category explorers only when that category or section is active
const Accommodation3DScene = lazyWithRetry(() => import('../Accommodation3D/Accommodation3DScene'));
const TripBuilderMorph = lazyWithRetry(() => import('../TripBuilderMorph/TripBuilderMorph'));
const TravelStyleDiscovery = lazyWithRetry(() => import('../../../commerce/TravelStyleDiscovery'));

function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const SUBTYPE_LABEL_MAP = Object.freeze({
  'private-tours': { vi: 'Tour riêng', ko: '프라이빗 투어' },
  accommodation: { vi: 'Lưu trú', ko: '숙소 · 리조트' },
  golf: { vi: 'Golf', ko: '골프' },
  'attraction-tickets': { vi: 'Vé tham quan', ko: '관광지 입장권' },
  dining: { vi: 'Ẩm thực', ko: '미식 · 다이닝' },
  'spa-wellness': { vi: 'Spa & Wellness', ko: '스파 & 웰니스' },
  'private-transport': { vi: 'Xe riêng', ko: '전용 차량' },
  'local-guides': { vi: 'Hướng dẫn viên', ko: '전담 가이드' },
  cruises: { vi: 'Du thuyền', ko: '크루즈' },
  experiences: { vi: 'Trải nghiệm', ko: '현지 체험' },
});

/**
 * Compact Editorial Product Card shared across Curated Service Collections,
 * Golf Explorer, Accommodation TPMS preview grid, and Search Results.
 */
const HubEditorialCard = React.memo(
  ({ product, locale, onQuickPreview, onConsult, onAddMyTrip, tripFeedback }) => {
    const isKo = locale === 'ko';
    const title = resolveProductTitle(product, locale);
    const summary = resolveProductSummary(product, locale);
    const cover = resolveProductCoverSrc(product);
    const detailUrl = resolveProductDetailUrl(product);
    const price = formatCanonicalProductPrice(product, locale);
    const duration = formatProductDurationMeta(product, locale);
    const closed = isProductClosedOrIllustrative(product);
    const open = isProductOpen(product);
    const canTrip = canAddProductToMyTrip(product);
    const catLabel =
      SUBTYPE_LABEL_MAP[product.categoryId]?.[locale] || product.categoryId;

    return (
      <article
        className={`dch-card ${closed ? 'dch-card--closed' : ''}`}
        data-product-slug={product.slug}
        data-sales-status={product.salesStatus || ''}
      >
        <div className="dch-card__media">
          <Link to={detailUrl} className="dch-card__media-link" tabIndex={-1} aria-hidden="true">
            {cover ? (
              <img
                src={cover}
                alt={title}
                className="dch-card__img"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <div className="dch-card__img-fallback" />
            )}
          </Link>
          <div className="dch-card__badges">
            <span className="dch-card__cat-tag">{catLabel}</span>
            {open && (
              <span className="dch-badge dch-badge--open">
                {isKo ? '예약 가능' : 'Đang mở bán'}
              </span>
            )}
            {closed && (
              <span className="dch-badge dch-badge--closed">
                {isKo ? '예시 · 미판매' : 'Minh họa · Chưa mở bán'}
              </span>
            )}
          </div>
        </div>

        <div className="dch-card__body">
          <h4 className="dch-card__title">
            <Link to={detailUrl}>{title}</Link>
          </h4>
          {summary && <p className="dch-card__summary">{summary}</p>}

          {duration && (
            <p className="dch-card__meta">
              <Clock size={13} aria-hidden="true" />
              <span>{duration}</span>
            </p>
          )}

          <div className="dch-card__price-row">
            <div className={`dch-card__price dch-card__price--${price.kind}`}>
              <strong>{price.primary}</strong>
              {price.basis && <small>{price.basis}</small>}
            </div>
            {price.condition && <span className="dch-card__cond">{price.condition}</span>}
          </div>

          <div className="dch-card__actions">
            <button
              type="button"
              className="dch-btn-sm dch-btn-sm--ghost"
              onClick={() => onQuickPreview(product)}
            >
              <Eye size={14} aria-hidden="true" />
              <span>{isKo ? '미리보기' : 'Xem nhanh'}</span>
            </button>

            <Link to={detailUrl} className="dch-btn-sm dch-btn-sm--navy">
              <span>{isKo ? '상세 보기' : 'Xem chi tiết'}</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>

            {!closed && canTrip && open && (
              <button
                type="button"
                className="dch-btn-sm dch-btn-sm--orange"
                onClick={() => onAddMyTrip(product)}
                disabled={tripFeedback === 'saving' || tripFeedback === 'saved'}
                title={isKo ? '내 여행에 담기' : 'Thêm vào chuyến đi'}
              >
                <BriefcaseBusiness size={14} aria-hidden="true" />
                <span>
                  {tripFeedback === 'saved'
                    ? isKo
                      ? '담김'
                      : 'Đã thêm'
                    : isKo
                      ? '담기'
                      : 'Chuyến đi'}
                </span>
              </button>
            )}

            {!closed && !open && (
              <button
                type="button"
                className="dch-btn-sm dch-btn-sm--gold"
                onClick={() => onConsult(product)}
              >
                <MessageCircle size={14} aria-hidden="true" />
                <span>{isKo ? '상담' : 'Tư vấn'}</span>
              </button>
            )}
          </div>
        </div>
      </article>
    );
  }
);
HubEditorialCard.displayName = 'HubEditorialCard';

/**
 * Super EZ Tour — WEB-UX-17 · Destination Commerce Hub (PA4 Hybrid Commerce Experience)
 *
 * Reusable per destination (currently configured for Da Nang `/destinations/da-nang/itinerary`).
 */
const DestinationCommerceHub = ({
  destination,
  config = DA_NANG_COMMERCE_HUB_CONFIG,
  onOpenConsultModal,
}) => {
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const commerce = useDaNangCommerce();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();

  const rawItems = useMemo(() => commerce?.rawCatalogItems ?? [], [commerce?.rawCatalogItems]);
  const catalogLoading = Boolean(commerce?.catalogLoading);
  const catalogError = commerce?.catalogError || null;

  const partitioned = useMemo(() => partitionDaNangCatalog(rawItems), [rawItems]);

  // Active PA4 state: 'overview' | one of HUB_CATEGORY_KEYS (synced with ?category= for Back/Forward)
  const urlCategory = searchParams.get('category');
  const activeCategory = HUB_CATEGORY_KEYS.includes(urlCategory) ? urlCategory : 'overview';

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItinIdx, setSelectedItinIdx] = useState(0);
  const [quickPreviewProduct, setQuickPreviewProduct] = useState(null);
  const [activeItinModalPlan, setActiveItinModalPlan] = useState(null);
  const [isStickyVisible, setIsStickyVisible] = useState(false);
  const [isHeaderHidden, setIsHeaderHidden] = useState(false);
  const [tripFeedbackById, setTripFeedbackById] = useState({});

  const heroRef = useRef(null);
  const sentinelRef = useRef(null);
  const contentStageRef = useRef(null);
  const searchInputRef = useRef(null);
  const scrollByCategoryRef = useRef(new Map());

  // 1. Deep-link hash support from Commerce Gateway & legacy links (e.g. #accommodation, #vouchers)
  useEffect(() => {
    const cleanHash = (location.hash || '').replace(/^#/, '').trim();
    if (!cleanHash) return;

    const mappedCategory = HASH_TO_HUB_CATEGORY[cleanHash];
    if (mappedCategory && mappedCategory !== activeCategory) {
      const next = new URLSearchParams(searchParams);
      next.set('category', mappedCategory);
      setSearchParams(next, { replace: true });
      window.setTimeout(() => {
        const el = contentStageRef.current;
        if (el) {
          const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - 120);
          window.scrollTo({ top, behavior: 'auto' });
        }
      }, 120);
      return;
    }

    if (cleanHash === 'itinerary' || cleanHash === 'trip-builder') {
      if (activeCategory !== 'overview') {
        const next = new URLSearchParams(searchParams);
        next.delete('category');
        setSearchParams(next, { replace: true });
      }
      window.setTimeout(() => {
        const target = document.getElementById(cleanHash);
        if (target) {
          const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 118);
          const lenis = getLenis();
          if (lenis?.scrollTo) {
            lenis.scrollTo(top, { duration: isReducedMotionPreferred() ? 0 : 0.7 });
          } else {
            window.scrollTo({ top, behavior: isReducedMotionPreferred() ? 'auto' : 'smooth' });
          }
        }
      }, 220);
    }
  }, [location.hash]); // eslint-disable-line react-hooks/exhaustive-deps

  // 2. Sticky Service Navigation activation once Hero + 6-Category strip scrolls past top
  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || typeof IntersectionObserver === 'undefined') return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setIsStickyVisible(!entry.isIntersecting && entry.boundingClientRect.top < 80);
      },
      { rootMargin: '-72px 0px 0px 0px', threshold: 0 }
    );
    io.observe(sentinel);
    return () => io.disconnect();
  }, []);

  // 3. Synchronize Sticky Navigation top offset cleanly with DestinationHeader auto-hide
  useEffect(() => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') return undefined;
    const header = document.querySelector('.dest-header');
    if (!header) return undefined;

    const sync = () => {
      setIsHeaderHidden(header.classList.contains('dest-header-hidden'));
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(header, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  // 4. Short, snappy Hero & 6-Category Stagger Entrance (no long pins, shopping speed first)
  useLayoutEffect(() => {
    const root = heroRef.current;
    if (!root || isReducedMotionPreferred()) return undefined;

    const ctx = gsap.context(() => {
      const heroCopy = root.querySelectorAll('.dch-hero-anim');
      const catCards = root.querySelectorAll('.dch-cat-card');

      gsap.fromTo(
        heroCopy,
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.45, stagger: 0.07, ease: 'power2.out', clearProps: 'transform' }
      );
      gsap.fromTo(
        catCards,
        { opacity: 0, y: 18 },
        { opacity: 1, y: 0, duration: 0.42, stagger: 0.045, delay: 0.12, ease: 'power2.out', clearProps: 'transform' }
      );
    }, root);

    return () => ctx.revert();
  }, []);

  // 5. Crisp transition when switching between Commerce Overview and Category Explorer
  useLayoutEffect(() => {
    const stage = contentStageRef.current;
    if (!stage || isReducedMotionPreferred()) return undefined;

    const tween = gsap.fromTo(
      stage,
      { opacity: 0.25, y: 14 },
      { opacity: 1, y: 0, duration: 0.34, ease: 'power2.out', clearProps: 'transform' }
    );

    const raf = window.requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(raf);
      tween.kill();
    };
  }, [activeCategory]);

  // Category switcher preserving browser history + scroll ergonomics
  const handleSelectCategory = useCallback(
    (nextKey, { clearSearch = true, scrollToStage = true } = {}) => {
      scrollByCategoryRef.current.set(activeCategory, window.scrollY);
      if (clearSearch) setSearchQuery('');

      const nextParams = new URLSearchParams(searchParams);
      if (!nextKey || nextKey === 'overview') {
        nextParams.delete('category');
      } else {
        nextParams.set('category', nextKey);
      }
      setSearchParams(nextParams);

      if (scrollToStage) {
        window.requestAnimationFrame(() => {
          const saved = scrollByCategoryRef.current.get(nextKey || 'overview');
          const stageEl = contentStageRef.current;
          const stageTop = stageEl
            ? Math.max(0, stageEl.getBoundingClientRect().top + window.scrollY - 122)
            : 0;
          const targetY =
            nextKey === 'overview' && typeof saved === 'number' && saved > 0
              ? Math.min(saved, stageTop + 120)
              : stageTop;
          const lenis = getLenis();
          if (lenis?.scrollTo) {
            lenis.scrollTo(targetY, { duration: isReducedMotionPreferred() ? 0 : 0.45 });
          } else {
            window.scrollTo({ top: targetY, behavior: isReducedMotionPreferred() ? 'auto' : 'smooth' });
          }
        });
      }
    },
    [activeCategory, searchParams, setSearchParams]
  );

  const handleOpenConsultForProduct = useCallback(
    (product) => {
      const title = resolveProductTitle(product, locale);
      onOpenConsultModal?.({
        destinationId: destination?.id || config.destinationId,
        source: 'da-nang-commerce-hub',
        notes: `${title} (${product.slug})`,
      });
    },
    [destination?.id, config.destinationId, locale, onOpenConsultModal]
  );

  const handleQuickAddToMyTrip = useCallback(
    async (product) => {
      if (!canAddProductToMyTrip(product)) return;
      const pid = product.id;
      setTripFeedbackById((prev) => ({ ...prev, [pid]: 'saving' }));
      try {
        const destId = product.destinationIds?.[0] || config.destinationId;
        const verified = await checkProduct(product.slug, product.id, destId);
        const item = createItem(verified, destId, { kind: verified.categoryId });
        const saved = await saveItemToActiveTrip(
          item,
          isKorean ? '다낭 여행' : 'Chuyến đi Đà Nẵng'
        );
        const activeTrip = saved.trips.find((t) => t.id === saved.activeTripId);
        const added = activeTrip?.items.some((i) => i.id === item.id);
        setTripFeedbackById((prev) => ({ ...prev, [pid]: added ? 'saved' : 'duplicate' }));
      } catch {
        setTripFeedbackById((prev) => ({ ...prev, [pid]: 'error' }));
      }
    },
    [config.destinationId, isKorean]
  );

  const searchResults = useMemo(
    () => searchCatalogProducts(rawItems, searchQuery),
    [rawItems, searchQuery]
  );
  const isSearching = searchQuery.trim().length > 0;

  const recommendedItineraries = useMemo(() => {
    if (Array.isArray(destination?.itineraries)) return destination.itineraries;
    return [];
  }, [destination?.itineraries]);

  const activeItineraryPlan =
    recommendedItineraries[selectedItinIdx] || recommendedItineraries[0] || null;

  const activeCategoryMeta = useMemo(
    () => config.categories.find((c) => c.key === activeCategory) || null,
    [config.categories, activeCategory]
  );

  const flagshipTour = partitioned.flagshipPrivateTour;
  const flagshipTourPrice = flagshipTour
    ? formatCanonicalProductPrice(flagshipTour, locale)
    : null;
  const flagshipTourDuration = flagshipTour
    ? formatProductDurationMeta(flagshipTour, locale)
    : null;
  const flagshipTourGuests = flagshipTour
    ? formatProductGuestMeta(flagshipTour, locale)
    : null;
  const flagshipTourHighlights = flagshipTour
    ? resolveProductHighlights(flagshipTour, locale, 4)
    : [];

  const flagshipGolf = partitioned.flagshipGolf;
  const flagshipGolfPrice = flagshipGolf
    ? formatCanonicalProductPrice(flagshipGolf, locale)
    : null;

  // Curated collections split cleanly by active vs illustrative/closed
  const activeSearchItems = useMemo(
    () => searchResults.filter((p) => !isProductClosedOrIllustrative(p)),
    [searchResults]
  );
  const closedSearchItems = useMemo(
    () => searchResults.filter(isProductClosedOrIllustrative),
    [searchResults]
  );

  return (
    <div
      className="dch-hub"
      lang={locale}
      data-commerce-mode={activeCategory === 'overview' ? 'overview' : 'category'}
      data-active-category={activeCategory}
    >
      {/* =====================================================================
          1. COMPACT LUXURY COMMERCE HERO + 6-CATEGORY SIGNATURE NAVIGATION
      ===================================================================== */}
      <div ref={heroRef} className="dch-top-band">
        <section id="itinerary-hero" className="dch-hero" aria-labelledby="dch-hero-title">
          <div className="dch-hero__media" aria-hidden="true">
            <img
              {...getResponsiveImageProps(config.heroImage, { preset: 'hero', priority: true })}
              alt=""
              className="dch-hero__img"
              style={{ objectPosition: config.heroImagePosition }}
            />
            <div className="dch-hero__scrim" />
          </div>

          <div className="dch-container dch-hero__inner">
            <div className="dch-hero__text">
              <p className="dch-hero__slogan dch-hero-anim">
                <ShieldCheck size={14} aria-hidden="true" />
                <span>{config.heroSlogan[locale]}</span>
              </p>
              <h1 id="dch-hero-title" className="dch-hero__title dch-hero-anim">
                {config.heroTitle[locale]}
              </h1>
            </div>

            {/* Live Product Search & Quick-Search Chips */}
            <div className="dch-hero__search-wrap dch-hero-anim">
              <form
                className="dch-search-box"
                role="search"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (contentStageRef.current) {
                    const top = Math.max(
                      0,
                      contentStageRef.current.getBoundingClientRect().top + window.scrollY - 122
                    );
                    window.scrollTo({ top, behavior: 'smooth' });
                  }
                }}
              >
                <Search size={18} className="dch-search-box__icon" aria-hidden="true" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={config.searchPlaceholder[locale]}
                  aria-label={config.searchPlaceholder[locale]}
                  className="dch-search-box__input"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="dch-search-box__clear"
                    onClick={() => setSearchQuery('')}
                    aria-label={isKorean ? '검색어 지우기' : 'Xóa từ khóa'}
                  >
                    <X size={16} />
                  </button>
                )}
              </form>

              <div className="dch-quick-chips" aria-label={isKorean ? '빠른 카테고리 검색' : 'Gợi ý tìm kiếm nhanh'}>
                {config.quickSearchChips.map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    className={`dch-quick-chip ${activeCategory === chip.category ? 'is-active' : ''}`}
                    onClick={() => handleSelectCategory(chip.category)}
                  >
                    {chip[locale]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 2. SIGNATURE 6-CATEGORY HORIZONTAL IMAGE NAVIGATION */}
        <nav
          className="dch-cat-strip-wrap"
          aria-label={isKorean ? '다낭 6대 서비스 카테고리' : '6 danh mục dịch vụ Đà Nẵng'}
        >
          <div className="dch-container">
            <div className="dch-cat-strip">
              {config.categories.map((cat) => {
                const isActive = activeCategory === cat.key;
                return (
                  <button
                    key={cat.key}
                    type="button"
                    className={`dch-cat-card ${isActive ? 'is-active' : ''}`}
                    onClick={() => handleSelectCategory(cat.key)}
                    aria-pressed={isActive}
                    data-hub-cat={cat.key}
                  >
                    <img
                      {...getResponsiveImageProps(cat.image, { preset: 'thumbnail', priority: false })}
                      alt=""
                      className="dch-cat-card__img"
                      style={{ objectPosition: cat.objectPosition }}
                    />
                    <div className="dch-cat-card__feather" aria-hidden="true" />
                    <div className="dch-cat-card__border" aria-hidden="true" />
                    <div className="dch-cat-card__top">
                      <span className="dch-cat-card__index">{cat.index}</span>
                      <span className="dch-cat-card__icon">
                        <CommerceHubIcon type={cat.icon} size={19} />
                      </span>
                    </div>
                    <span className="dch-cat-card__label">{cat.label[locale]}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {/* Sentinel for Sticky Service Navigation transformation */}
        <div ref={sentinelRef} className="dch-sticky-sentinel" aria-hidden="true" />
      </div>

      {/* =====================================================================
          3. STICKY SERVICE NAVIGATION (Appears smoothly under Navbar on scroll)
      ===================================================================== */}
      <div
        className={`dch-sticky-nav ${isStickyVisible ? 'is-visible' : ''} ${
          isHeaderHidden ? 'is-header-hidden' : ''
        }`}
        role="navigation"
        aria-label={isKorean ? '고정 서비스 내비게이션' : 'Điều hướng nhanh danh mục dịch vụ'}
      >
        <div className="dch-container dch-sticky-nav__inner">
          <div className="dch-sticky-nav__tabs">
            <button
              type="button"
              className={`dch-sticky-tab ${activeCategory === 'overview' && !isSearching ? 'is-active' : ''}`}
              onClick={() => handleSelectCategory('overview')}
            >
              <CommerceHubIcon type="overview" size={16} />
              <span>{isKorean ? '전체 보기' : 'Tổng quan'}</span>
            </button>

            {config.categories.map((cat) => (
              <button
                key={cat.key}
                type="button"
                className={`dch-sticky-tab ${activeCategory === cat.key && !isSearching ? 'is-active' : ''}`}
                onClick={() => handleSelectCategory(cat.key)}
              >
                <CommerceHubIcon type={cat.icon} size={16} />
                <span>{cat.label[locale]}</span>
              </button>
            ))}
          </div>

          <button
            type="button"
            className="dch-sticky-search-btn"
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
              window.setTimeout(() => searchInputRef.current?.focus(), 420);
            }}
            aria-label={isKorean ? '상품 검색' : 'Tìm kiếm sản phẩm'}
          >
            <Search size={15} aria-hidden="true" />
            <span>{isKorean ? '검색' : 'Tìm kiếm'}</span>
          </button>
        </div>
      </div>

      {/* =====================================================================
          4. MAIN HYBRID CONTENT STAGE (Search | Overview | Category Explorer)
      ===================================================================== */}
      <main ref={contentStageRef} className="dch-stage">
        {/* ── A. INSTANT LIVE SEARCH RESULTS ───────────────────────────────── */}
        {isSearching ? (
          <section className="dch-section dch-search-results" aria-live="polite">
            <div className="dch-container">
              <div className="dch-section-head">
                <div>
                  <span className="dch-eyebrow">
                    {isKorean ? 'SEARCH RESULTS' : 'KẾT QUẢ TÌM KIẾM'}
                  </span>
                  <h2 className="dch-section-title">
                    {isKorean
                      ? `“${searchQuery.trim()}” 검색 결과`
                      : `Kết quả cho “${searchQuery.trim()}”`}
                  </h2>
                </div>
                <button
                  type="button"
                  className="dch-btn dch-btn--outline"
                  onClick={() => setSearchQuery('')}
                >
                  <X size={15} aria-hidden="true" />
                  <span>{isKorean ? '검색 초기화' : 'Xóa tìm kiếm'}</span>
                </button>
              </div>

              {searchResults.length === 0 ? (
                <div className="dch-empty-box">
                  <p>
                    {isKorean
                      ? '일치하는 다낭 서비스가 없습니다. 다른 키워드로 검색하거나 1:1 맞춤 상담을 요청해 보세요.'
                      : 'Không tìm thấy dịch vụ phù hợp tại Đà Nẵng. Hãy thử từ khóa khác hoặc nhận tư vấn thiết kế riêng 1:1.'}
                  </p>
                  <button
                    type="button"
                    className="dch-btn dch-btn--primary"
                    onClick={() =>
                      onOpenConsultModal?.({
                        destinationId: config.destinationId,
                        source: 'da-nang-commerce-search-empty',
                        notes: searchQuery.trim(),
                      })
                    }
                  >
                    <MessageCircle size={16} aria-hidden="true" />
                    <span>{isKorean ? '1:1 맞춤 상담 요청' : 'Nhận tư vấn riêng 1:1'}</span>
                  </button>
                </div>
              ) : (
                <>
                  {activeSearchItems.length > 0 && (
                    <div className="dch-collection-group">
                      <h3 className="dch-sub-heading">
                        {isKorean ? '예약 및 상담 가능 서비스' : 'Dịch vụ đang mở bán & nhận tư vấn'}
                      </h3>
                      <div className="dch-card-grid dch-card-grid--3">
                        {activeSearchItems.map((item) => (
                          <HubEditorialCard
                            key={item.id}
                            product={item}
                            locale={locale}
                            onQuickPreview={setQuickPreviewProduct}
                            onConsult={handleOpenConsultForProduct}
                            onAddMyTrip={handleQuickAddToMyTrip}
                            tripFeedback={tripFeedbackById[item.id]}
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  {closedSearchItems.length > 0 && (
                    <div className="dch-collection-group dch-collection-group--closed">
                      <h3 className="dch-sub-heading">
                        {isKorean
                          ? '예시 · 준비 중인 서비스 (열람 전용)'
                          : 'Danh mục minh họa · Chưa mở bán (Chỉ xem thông tin)'}
                      </h3>
                      <div className="dch-card-grid dch-card-grid--3">
                        {closedSearchItems.map((item) => (
                          <HubEditorialCard
                            key={item.id}
                            product={item}
                            locale={locale}
                            onQuickPreview={setQuickPreviewProduct}
                            onConsult={handleOpenConsultForProduct}
                            onAddMyTrip={handleQuickAddToMyTrip}
                            tripFeedback={tripFeedbackById[item.id]}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        ) : activeCategory === 'overview' ? (
          /* ── B. STATE A — COMMERCE OVERVIEW ─────────────────────────────── */
          <div className="dch-overview">
            {/* Catalog Error Banner (fail-closed, retryable) */}
            {catalogError && !rawItems.length && (
              <div className="dch-container">
                <div className="dch-empty-box">
                  <p>
                    {isKorean
                      ? '현재 서비스 목록을 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
                      : 'Hiện chưa thể tải danh sách dịch vụ từ hệ thống. Vui lòng thử lại.'}
                  </p>
                  {typeof commerce?.retryCatalog === 'function' && (
                    <button
                      type="button"
                      className="dch-btn dch-btn--primary"
                      onClick={commerce.retryCatalog}
                    >
                      {isKorean ? '다시 불러오기' : 'Tải lại'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* ── OVERVIEW A: SIGNATURE PRIVATE TOURS (50% Flagship + 50% 2 Complementary) ── */}
            <section
              id="private-packages"
              className="dch-section dch-section--flagship"
              aria-labelledby="dch-private-tours-title"
            >
              <div className="dch-container">
                <div className="dch-section-head">
                  <div>
                    <span className="dch-eyebrow">
                      01 · {isKorean ? 'SIGNATURE PRIVATE TOURS' : 'TOUR RIÊNG CHỦ ĐẠO'}
                    </span>
                    <h2 id="dch-private-tours-title" className="dch-section-title">
                      {isKorean ? '다낭 시그니처 프라이빗 투어' : 'Tour riêng nổi bật tại Đà Nẵng'}
                    </h2>
                  </div>

                  <button
                    type="button"
                    className="dch-link-all"
                    onClick={() => handleSelectCategory('private-tours')}
                  >
                    <span>{isKorean ? '프라이빗 투어 전체 보기' : 'Xem tất cả Tour riêng'}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </button>
                </div>

                {catalogLoading && !flagshipTour ? (
                  <div className="dch-skeleton-split" aria-busy="true">
                    <div className="dch-skeleton-box" />
                    <div className="dch-skeleton-stack">
                      <div className="dch-skeleton-box" />
                      <div className="dch-skeleton-box" />
                    </div>
                  </div>
                ) : (
                  <div className="dch-private-split">
                    {/* LEFT 50%: FLAGSHIP PRIVATE TOUR */}
                    {flagshipTour && (
                      <article
                        className="dch-flagship-card"
                        data-product-slug={flagshipTour.slug}
                        data-sales-status={flagshipTour.salesStatus}
                      >
                        <div className="dch-flagship-card__media">
                          <Link
                            to={resolveProductDetailUrl(flagshipTour)}
                            className="dch-flagship-card__media-link"
                          >
                            <img
                              src={resolveProductCoverSrc(flagshipTour)}
                              alt={resolveProductTitle(flagshipTour, locale)}
                              className="dch-flagship-card__img"
                              loading="eager"
                              decoding="async"
                            />
                          </Link>
                          <div className="dch-flagship-card__badges">
                            <span className="dch-badge dch-badge--gold">
                              <Sparkles size={12} aria-hidden="true" />
                              <span>{isKorean ? 'SIGNATURE FLAGSHIP' : 'HÀNH TRÌNH TIÊU BIỂU'}</span>
                            </span>
                            {isProductOpen(flagshipTour) && (
                              <span className="dch-badge dch-badge--open">
                                {isKorean ? '예약 상담 가능' : 'Đang mở bán'}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="dch-flagship-card__body">
                          <div className="dch-flagship-card__meta">
                            {flagshipTourDuration && (
                              <span>
                                <Clock size={14} aria-hidden="true" />
                                {flagshipTourDuration}
                              </span>
                            )}
                            {flagshipTourGuests && (
                              <span>
                                <Users size={14} aria-hidden="true" />
                                {flagshipTourGuests}
                              </span>
                            )}
                            <span>
                              <ShieldCheck size={14} aria-hidden="true" />
                              {isKorean ? '100% 단독 차량·가이드' : 'Xe riêng · HDV riêng'}
                            </span>
                          </div>

                          <h3 className="dch-flagship-card__title">
                            <Link to={resolveProductDetailUrl(flagshipTour)}>
                              {resolveProductTitle(flagshipTour, locale)}
                            </Link>
                          </h3>

                          <p className="dch-flagship-card__summary">
                            {resolveProductSummary(flagshipTour, locale)}
                          </p>

                          {flagshipTourHighlights.length > 0 && (
                            <ul className="dch-flagship-card__highlights">
                              {flagshipTourHighlights.slice(0, 3).map((hl, idx) => (
                                <li key={idx}>
                                  <Check size={14} aria-hidden="true" />
                                  <span>{hl}</span>
                                </li>
                              ))}
                            </ul>
                          )}

                          <div className="dch-flagship-card__footer">
                            <div className="dch-flagship-card__price">
                              <div className="dch-flagship-card__price-line">
                                <strong>{flagshipTourPrice?.primary}</strong>
                                {flagshipTourPrice?.basis && <small>{flagshipTourPrice.basis}</small>}
                              </div>
                              {flagshipTourPrice?.condition && (
                                <span className="dch-flagship-card__price-cond">
                                  {flagshipTourPrice.condition}
                                </span>
                              )}
                            </div>

                            <div className="dch-flagship-card__ctas">
                              <button
                                type="button"
                                className="dch-btn dch-btn--ghost"
                                onClick={() => setQuickPreviewProduct(flagshipTour)}
                              >
                                <Eye size={15} aria-hidden="true" />
                                <span>{isKorean ? '미리보기' : 'Xem nhanh'}</span>
                              </button>

                              <Link
                                to={resolveProductDetailUrl(flagshipTour)}
                                className="dch-btn dch-btn--primary"
                              >
                                <span>{isKorean ? '상세 보기' : 'Xem chi tiết'}</span>
                                <ArrowUpRight size={16} aria-hidden="true" />
                              </Link>

                              {canAddProductToMyTrip(flagshipTour) && (
                                <button
                                  type="button"
                                  className="dch-btn dch-btn--outline"
                                  onClick={() => handleQuickAddToMyTrip(flagshipTour)}
                                  disabled={
                                    tripFeedbackById[flagshipTour.id] === 'saving' ||
                                    tripFeedbackById[flagshipTour.id] === 'saved'
                                  }
                                >
                                  <BriefcaseBusiness size={15} aria-hidden="true" />
                                  <span>
                                    {tripFeedbackById[flagshipTour.id] === 'saved'
                                      ? isKorean
                                        ? '내 여행에 담김'
                                        : 'Đã thêm Chuyến đi'
                                      : isKorean
                                        ? '내 여행에 담기'
                                        : 'Thêm vào chuyến đi'}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      </article>
                    )}

                    {/* RIGHT 50%: 2 COMPLEMENTARY LIVE INQUIRY PRIVATE TOURS */}
                    <div className="dch-complementary-col">
                      {partitioned.complementaryPrivateTours.map((tour) => {
                        const tPrice = formatCanonicalProductPrice(tour, locale);
                        const tDuration = formatProductDurationMeta(tour, locale);
                        const tUrl = resolveProductDetailUrl(tour);
                        return (
                          <article
                            key={tour.id}
                            className="dch-side-tour-card"
                            data-product-slug={tour.slug}
                            data-sales-status={tour.salesStatus}
                          >
                            <Link to={tUrl} className="dch-side-tour-card__media">
                              <img
                                src={resolveProductCoverSrc(tour)}
                                alt={resolveProductTitle(tour, locale)}
                                className="dch-side-tour-card__img"
                                loading="lazy"
                                decoding="async"
                              />
                            </Link>
                            <div className="dch-side-tour-card__body">
                              <div className="dch-side-tour-card__top-meta">
                                <span className="dch-badge dch-badge--inquiry">
                                  {isKorean ? '1:1 맞춤 견적' : 'Nhận tư vấn'}
                                </span>
                                {tDuration && (
                                  <span className="dch-side-tour-card__dur">
                                    <Clock size={12} aria-hidden="true" />
                                    {tDuration}
                                  </span>
                                )}
                              </div>
                              <h3 className="dch-side-tour-card__title">
                                <Link to={tUrl}>{resolveProductTitle(tour, locale)}</Link>
                              </h3>
                              <p className="dch-side-tour-card__summary">
                                {resolveProductSummary(tour, locale)}
                              </p>
                              <div className="dch-side-tour-card__bottom">
                                <strong className="dch-side-tour-card__price">{tPrice.primary}</strong>
                                <div className="dch-side-tour-card__actions">
                                  <button
                                    type="button"
                                    className="dch-btn-sm dch-btn-sm--ghost"
                                    onClick={() => setQuickPreviewProduct(tour)}
                                  >
                                    {isKorean ? '미리보기' : 'Xem nhanh'}
                                  </button>
                                  <Link to={tUrl} className="dch-btn-sm dch-btn-sm--navy">
                                    <span>{isKorean ? '상세 보기' : 'Xem chi tiết'}</span>
                                    <ArrowUpRight size={13} aria-hidden="true" />
                                  </Link>
                                </div>
                              </div>
                            </div>
                          </article>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* ── OVERVIEW B + C: SIGNATURE GOLF COLLECTION + RECOMMENDED ITINERARIES ── */}
            <section
              id="itinerary"
              className="dch-section dch-section--golf-itin"
              aria-label={
                isKorean ? '시그니처 골프 컬렉션 및 추천 일정' : 'Bộ sưu tập Golf & Lịch trình đề xuất'
              }
            >
              <div className="dch-container">
                <div className="dch-golf-itin-grid">
                  {/* B. SIGNATURE GOLF COLLECTION (Canonical Ba Na Hills Golf Club) */}
                  <div className="dch-golf-panel">
                    <div className="dch-panel-head">
                      <div>
                        <span className="dch-eyebrow">
                          02 · {isKorean ? 'SIGNATURE GOLF COLLECTION' : 'BỘ SƯU TẬP GOLF'}
                        </span>
                        <h2 className="dch-section-title dch-section-title--md">
                          {isKorean ? '다낭 프리미엄 골프' : 'Golf đẳng cấp tại Đà Nẵng'}
                        </h2>
                      </div>
                      <button
                        type="button"
                        className="dch-link-all"
                        onClick={() => handleSelectCategory('golf')}
                      >
                        <span>{isKorean ? '골프 전체' : 'Xem tất cả Golf'}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>

                    {flagshipGolf && (
                      <article
                        className="dch-golf-card"
                        data-product-slug={flagshipGolf.slug}
                        data-sales-status={flagshipGolf.salesStatus}
                      >
                        <Link
                          to={resolveProductDetailUrl(flagshipGolf)}
                          className="dch-golf-card__media"
                        >
                          <img
                            src={resolveProductCoverSrc(flagshipGolf)}
                            alt={resolveProductTitle(flagshipGolf, locale)}
                            className="dch-golf-card__img"
                            loading="lazy"
                            decoding="async"
                          />
                          <div className="dch-golf-card__badges">
                            <span className="dch-badge dch-badge--gold">
                              <Flag size={12} aria-hidden="true" />
                              <span>{isKorean ? '18홀 챔피언십 코스' : '18 hố · Championship'}</span>
                            </span>
                            {isProductOpen(flagshipGolf) && (
                              <span className="dch-badge dch-badge--open">
                                {isKorean ? '오픈 · 참고 요금' : 'Đang mở bán'}
                              </span>
                            )}
                          </div>
                        </Link>

                        <div className="dch-golf-card__body">
                          <h3 className="dch-golf-card__title">
                            <Link to={resolveProductDetailUrl(flagshipGolf)}>
                              {resolveProductTitle(flagshipGolf, locale)}
                            </Link>
                          </h3>
                          <p className="dch-golf-card__summary">
                            {resolveProductSummary(flagshipGolf, locale)}
                          </p>

                          <div className="dch-golf-card__footer">
                            <div className="dch-golf-card__price">
                              <span className="dch-golf-card__price-caption">
                                {isKorean ? '공식 참고가' : 'Giá tham khảo'}
                              </span>
                              <div className="dch-golf-card__price-val">
                                <strong>{flagshipGolfPrice?.primary}</strong>
                                {flagshipGolfPrice?.basis && <small>{flagshipGolfPrice.basis}</small>}
                              </div>
                            </div>

                            <div className="dch-golf-card__actions">
                              <button
                                type="button"
                                className="dch-btn-sm dch-btn-sm--ghost"
                                onClick={() => setQuickPreviewProduct(flagshipGolf)}
                              >
                                {isKorean ? '미리보기' : 'Xem nhanh'}
                              </button>
                              <Link
                                to={resolveProductDetailUrl(flagshipGolf)}
                                className="dch-btn dch-btn--primary dch-btn--compact"
                              >
                                <span>
                                  {isKorean ? '골프 패키지 선택' : 'Xem chi tiết & chọn gói Golf'}
                                </span>
                                <ArrowUpRight size={15} aria-hidden="true" />
                              </Link>
                            </div>
                          </div>
                        </div>
                      </article>
                    )}
                  </div>

                  {/* C. RECOMMENDED ITINERARIES (3 Editorial Static Plans — Clearly Reference-Only) */}
                  <div className="dch-itin-panel">
                    <div className="dch-panel-head">
                      <div>
                        <span className="dch-eyebrow">
                          03 · {isKorean ? 'RECOMMENDED ITINERARIES · EDITORIAL' : 'LỊCH TRÌNH ĐỀ XUẤT · THAM KHẢO'}
                        </span>
                        <h2 className="dch-section-title dch-section-title--md">
                          {isKorean ? '다낭 추천 여정 가이드' : 'Gợi ý lịch trình theo số ngày'}
                        </h2>
                      </div>
                    </div>

                    <div className="dch-itin-card">
                      <div className="dch-itin-tabs" role="tablist" aria-label={isKorean ? '추천 일정 기간' : 'Chọn số ngày lịch trình'}>
                        {recommendedItineraries.map((plan, idx) => (
                          <button
                            key={plan.id}
                            type="button"
                            role="tab"
                            aria-selected={idx === selectedItinIdx}
                            className={`dch-itin-tab ${idx === selectedItinIdx ? 'is-active' : ''}`}
                            onClick={() => setSelectedItinIdx(idx)}
                          >
                            <Calendar size={13} aria-hidden="true" />
                            <span>
                              {plan.daysCount
                                ? isKorean
                                  ? `${plan.daysCount - 1}박 ${plan.daysCount}일`
                                  : `${plan.daysCount}N${plan.daysCount - 1}Đ`
                                : plan.id.toUpperCase()}
                            </span>
                          </button>
                        ))}
                      </div>

                      {activeItineraryPlan && (
                        <div className="dch-itin-card__content">
                          <span className="dch-badge dch-badge--editorial">
                            <Compass size={12} aria-hidden="true" />
                            <span>
                              {isKorean
                                ? '참고용 추천 동선 · 별도 판매 상품 아님'
                                : 'Lịch trình tham khảo · Không phải sản phẩm bán trực tiếp'}
                            </span>
                          </span>

                          <h3 className="dch-itin-card__title">{activeItineraryPlan.title}</h3>
                          <p className="dch-itin-card__overview">{activeItineraryPlan.overview}</p>

                          <ol className="dch-itin-preview-days">
                            {(activeItineraryPlan.days || []).slice(0, 4).map((day, dIdx) => (
                              <li key={day.day || dIdx}>
                                <span className="dch-itin-preview-days__badge">
                                  {isKorean ? `D${day.day || dIdx + 1}` : `N${day.day || dIdx + 1}`}
                                </span>
                                <div>
                                  <strong>{day.title}</strong>
                                  {day.locationTag && (
                                    <span className="dch-itin-preview-days__tag">
                                      <MapPin size={11} aria-hidden="true" />
                                      {day.locationTag}
                                    </span>
                                  )}
                                </div>
                              </li>
                            ))}
                          </ol>

                          <div className="dch-itin-card__actions">
                            <button
                              type="button"
                              className="dch-btn dch-btn--outline dch-btn--compact"
                              onClick={() => setActiveItinModalPlan(activeItineraryPlan)}
                            >
                              <span>{isKorean ? '일정 상세 보기' : 'Xem chi tiết lịch trình'}</span>
                              <ArrowUpRight size={15} aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              className="dch-btn-sm dch-btn-sm--gold"
                              onClick={() =>
                                onOpenConsultModal?.({
                                  destinationId: config.destinationId,
                                  source: 'recommended-itinerary-overview',
                                  notes: activeItineraryPlan.title,
                                })
                              }
                            >
                              <MessageCircle size={14} aria-hidden="true" />
                              <span>{isKorean ? '맞춤 설계 상담' : 'Tư vấn theo lịch trình'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ── OVERVIEW D: CURATED SERVICE COLLECTIONS (Strictly Grouped by Real Status) ── */}
            <section
              className="dch-section dch-section--curated"
              aria-labelledby="dch-curated-title"
            >
              <div className="dch-container">
                <div className="dch-section-head">
                  <div>
                    <span className="dch-eyebrow">
                      04 · {isKorean ? 'CURATED SERVICE COLLECTIONS' : 'BỘ SƯU TẬP DỊCH VỤ TUYỂN CHỌN'}
                    </span>
                    <h2 id="dch-curated-title" className="dch-section-title">
                      {isKorean ? '여행을 완성하는 다낭 서비스' : 'Hoàn thiện chuyến đi Đà Nẵng của bạn'}
                    </h2>
                  </div>
                </div>

                {/* D1. Live Inquiry Tickets, Dining & Spa Vouchers */}
                {partitioned.activeTicketsAndVouchers.length > 0 && (
                  <div className="dch-collection-group">
                    <div className="dch-group-bar">
                      <div>
                        <h3 className="dch-sub-heading">
                          {isKorean
                            ? '입장권 · 미식 · 스파 바우처'
                            : 'Vé tham quan, Ẩm thực & Spa'}
                        </h3>
                        <p className="dch-sub-desc">
                          {isKorean
                            ? '다낭 주요 명소 입장권, 해산물 다이닝, 아로마 스파 1:1 예약 지원'
                            : 'Các dịch vụ đang mở nhận tư vấn đặt chỗ theo lịch trình đoàn.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="dch-link-all"
                        onClick={() => handleSelectCategory('tickets-vouchers')}
                      >
                        <span>{isKorean ? '전체 보기' : 'Xem tất cả Vé & Voucher'}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="dch-card-grid dch-card-grid--3">
                      {partitioned.activeTicketsAndVouchers.map((item) => (
                        <HubEditorialCard
                          key={item.id}
                          product={item}
                          locale={locale}
                          onQuickPreview={setQuickPreviewProduct}
                          onConsult={handleOpenConsultForProduct}
                          onAddMyTrip={handleQuickAddToMyTrip}
                          tripFeedback={tripFeedbackById[item.id]}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* D2. Live Inquiry Travel Essentials (Private Car, Local Guide, eSIM, Fast Track) */}
                {partitioned.activeEssentials.length > 0 && (
                  <div className="dch-collection-group">
                    <div className="dch-group-bar">
                      <div>
                        <h3 className="dch-sub-heading">
                          {isKorean
                            ? '전용 차량 · 가이드 · 공항 필수 케어'
                            : 'Xe riêng, Hướng dẫn viên, eSIM & Fast Track'}
                        </h3>
                        <p className="dch-sub-desc">
                          {isKorean
                            ? '공항 픽업, 패스트트랙, eSIM, 한국어 전담 가이드까지 끊김 없이 준비합니다.'
                            : 'Đưa đón sân bay riêng, hỗ trợ Fast Track, eSIM tốc độ cao và HDV tiếng Hàn.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="dch-link-all"
                        onClick={() => handleSelectCategory('essentials')}
                      >
                        <span>{isKorean ? '전체 보기' : 'Xem tất cả Tiện ích'}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="dch-card-grid dch-card-grid--4">
                      {partitioned.activeEssentials.map((item) => (
                        <HubEditorialCard
                          key={item.id}
                          product={item}
                          locale={locale}
                          onQuickPreview={setQuickPreviewProduct}
                          onConsult={handleOpenConsultForProduct}
                          onAddMyTrip={handleQuickAddToMyTrip}
                          tripFeedback={tripFeedbackById[item.id]}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* D3. Accommodation Showcase (Canonical TPMS — Explicitly Labeled Preview/Closed) */}
                {partitioned.accommodation.length > 0 && (
                  <div className="dch-collection-group dch-collection-group--preview">
                    <div className="dch-group-bar">
                      <div>
                        <div className="dch-group-title-row">
                          <h3 className="dch-sub-heading">
                            {isKorean ? '다낭 호텔 · 리조트 · 풀빌라' : 'Lưu trú tuyển chọn tại Đà Nẵng'}
                          </h3>
                          <span className="dch-badge dch-badge--closed">
                            <Info size={12} aria-hidden="true" />
                            <span>
                              {isKorean ? '열람 전용 · 예약 오픈 준비 중' : 'Minh họa · Chưa mở bán trực tuyến'}
                            </span>
                          </span>
                        </div>
                        <p className="dch-sub-desc">
                          {isKorean
                            ? '객실 타입·편의시설을 미리 탐색하고 원하는 숙소를 컨시어지에게 문의할 수 있습니다.'
                            : 'Tham khảo cấu trúc hạng phòng & tiện ích nghỉ dưỡng; liên hệ chuyên viên để nhận báo giá theo ngày lưu trú.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="dch-link-all"
                        onClick={() => handleSelectCategory('accommodation')}
                      >
                        <span>{isKorean ? '숙소 탐색기 열기' : 'Mở khám phá Lưu trú'}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="dch-card-grid dch-card-grid--4">
                      {partitioned.accommodation.slice(0, 4).map((item) => (
                        <HubEditorialCard
                          key={item.id}
                          product={item}
                          locale={locale}
                          onQuickPreview={setQuickPreviewProduct}
                          onConsult={handleOpenConsultForProduct}
                          onAddMyTrip={handleQuickAddToMyTrip}
                          tripFeedback={tripFeedbackById[item.id]}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* D4. Daily Tours & Cruises Preview Collection (Illustrative / Closed Separated) */}
                {partitioned.experiencesAndCruises.length > 0 && (
                  <div className="dch-collection-group dch-collection-group--preview">
                    <div className="dch-group-bar">
                      <div>
                        <div className="dch-group-title-row">
                          <h3 className="dch-sub-heading">
                            {isKorean ? '데이투어 · 한강 크루즈 컬렉션' : 'Tour trong ngày & Du thuyền Đà Nẵng'}
                          </h3>
                          <span className="dch-badge dch-badge--closed">
                            <Info size={12} aria-hidden="true" />
                            <span>
                              {isKorean ? '예시 컬렉션 · 상담 문의' : 'Bộ sưu tập minh họa · Chưa mở bán'}
                            </span>
                          </span>
                        </div>
                        <p className="dch-sub-desc">
                          {isKorean
                            ? '판매 준비 중인 데이투어와 크루즈 예시 구성을 미리 살펴보세요.'
                            : 'Tham khảo các trải nghiệm trong ngày và du thuyền sông Hàn đang được chuẩn bị mở bán.'}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="dch-link-all"
                        onClick={() => handleSelectCategory('experiences')}
                      >
                        <span>{isKorean ? '체험 전체 보기' : 'Xem tất cả Tour & Trải nghiệm'}</span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                    <div className="dch-card-grid dch-card-grid--4">
                      {partitioned.experiencesAndCruises.slice(0, 4).map((item) => (
                        <HubEditorialCard
                          key={item.id}
                          product={item}
                          locale={locale}
                          onQuickPreview={setQuickPreviewProduct}
                          onConsult={handleOpenConsultForProduct}
                          onAddMyTrip={handleQuickAddToMyTrip}
                          tripFeedback={tripFeedbackById[item.id]}
                        />
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* ── COMPACT TRIP DESIGNER (Preserved Business Foundation) ── */}
            <section id="trip-builder" className="dch-trip-builder-host">
              <ErrorBoundary isolated>
                <Suspense fallback={<div style={{ minHeight: '420px', background: '#081526' }} aria-busy="true" />}>
                  <TripBuilderMorph destinationConfig={destination} />
                  <TravelStyleDiscovery destination={destination.id} />
                </Suspense>
              </ErrorBoundary>
            </section>

            {/* ── CLOSING CONCIERGE CTA (Preserved Business Foundation) ── */}
            <ErrorBoundary isolated>
              <DaNangItineraryClosingCta
                destination={destination}
                onOpenConsultModal={onOpenConsultModal}
              />
            </ErrorBoundary>
          </div>
        ) : (
          /* ── C. STATE B — CATEGORY EXPLORER (Replaces Overview, Zero Reload) ── */
          <section
            className="dch-category-explorer"
            aria-labelledby="dch-cat-explorer-title"
          >
            <div className="dch-cat-explorer__banner">
              <div className="dch-container dch-cat-explorer__banner-inner">
                <button
                  type="button"
                  className="dch-back-overview-btn"
                  onClick={() => handleSelectCategory('overview')}
                >
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>{isKorean ? '전체 서비스 개요로 돌아가기' : 'Quay lại Tổng quan dịch vụ'}</span>
                </button>

                {activeCategoryMeta && (
                  <div className="dch-cat-explorer__title-block">
                    <span className="dch-eyebrow">
                      {activeCategoryMeta.index} · {isKorean ? 'CATEGORY EXPLORER' : 'KHÁM PHÁ DANH MỤC'}
                    </span>
                    <h2 id="dch-cat-explorer-title" className="dch-section-title">
                      {activeCategoryMeta.label[locale]}
                    </h2>
                    <p className="dch-cat-explorer__desc">{activeCategoryMeta.shortDesc[locale]}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Category-Specific Existing Explorer Integrations (Zero dead tabs) */}
            {activeCategory === 'private-tours' && (
              <div className="dch-explorer-body">
                <DaNangCommerceSectionSlot slot="privatePackages" />
              </div>
            )}

            {activeCategory === 'accommodation' && (
              <div className="dch-explorer-body">
                {partitioned.accommodation.length > 0 && (
                  <div className="dch-container dch-explorer-canonical-block">
                    <div className="dch-group-bar">
                      <div>
                        <h3 className="dch-sub-heading">
                          {isKorean ? '다낭 카탈로그 숙소 · 객실 탐색' : 'Danh mục lưu trú Đà Nẵng & Khám phá hạng phòng'}
                        </h3>
                        <p className="dch-sub-desc">
                          {isKorean
                            ? '객실 구조와 편의시설을 확인한 뒤 1:1 컨시어지 상담을 받으실 수 있습니다.'
                            : 'Mở trang chi tiết từng khu nghỉ dưỡng để xem đầy đủ hạng phòng (Room Explorer) và tiện ích.'}
                        </p>
                      </div>
                    </div>
                    <div className="dch-card-grid dch-card-grid--4">
                      {partitioned.accommodation.map((item) => (
                        <HubEditorialCard
                          key={item.id}
                          product={item}
                          locale={locale}
                          onQuickPreview={setQuickPreviewProduct}
                          onConsult={handleOpenConsultForProduct}
                          onAddMyTrip={handleQuickAddToMyTrip}
                          tripFeedback={tripFeedbackById[item.id]}
                        />
                      ))}
                    </div>
                  </div>
                )}

                <ErrorBoundary isolated>
                  <Suspense fallback={<div style={{ minHeight: '70vh', background: '#071323' }} aria-busy="true" />}>
                    <Accommodation3DScene
                      accommodationData={destination.accommodation}
                      destinationId={destination.id}
                    />
                  </Suspense>
                </ErrorBoundary>
              </div>
            )}

            {activeCategory === 'experiences' && (
              <div className="dch-explorer-body">
                <DaNangCommerceSectionSlot slot="dailyTours" />
              </div>
            )}

            {activeCategory === 'golf' && (
              <div className="dch-explorer-body">
                <div className="dch-container dch-explorer-canonical-block">
                  {(() => {
                    const golfList = filterProductsByCategory(rawItems, 'golf');
                    const openGolf = golfList.filter((p) => !isProductClosedOrIllustrative(p));
                    const closedGolf = golfList.filter(isProductClosedOrIllustrative);
                    return (
                      <>
                        {openGolf.length > 0 && (
                          <div className="dch-collection-group">
                            <h3 className="dch-sub-heading">
                              {isKorean ? '오픈된 다낭 골프 코스' : 'Sân Golf đang mở bán tại Đà Nẵng'}
                            </h3>
                            <div className="dch-card-grid dch-card-grid--3">
                              {openGolf.map((item) => (
                                <HubEditorialCard
                                  key={item.id}
                                  product={item}
                                  locale={locale}
                                  onQuickPreview={setQuickPreviewProduct}
                                  onConsult={handleOpenConsultForProduct}
                                  onAddMyTrip={handleQuickAddToMyTrip}
                                  tripFeedback={tripFeedbackById[item.id]}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                        {closedGolf.length > 0 && (
                          <div className="dch-collection-group dch-collection-group--preview">
                            <h3 className="dch-sub-heading">
                              {isKorean
                                ? '골프 예시 상품 (판매 준비 중)'
                                : 'Gợi ý Golf minh họa (Chưa mở bán)'}
                            </h3>
                            <div className="dch-card-grid dch-card-grid--4">
                              {closedGolf.map((item) => (
                                <HubEditorialCard
                                  key={item.id}
                                  product={item}
                                  locale={locale}
                                  onQuickPreview={setQuickPreviewProduct}
                                  onConsult={handleOpenConsultForProduct}
                                  onAddMyTrip={handleQuickAddToMyTrip}
                                  tripFeedback={tripFeedbackById[item.id]}
                                />
                              ))}
                            </div>
                          </div>
                        )}
                      </>
                    );
                  })()}
                </div>
              </div>
            )}

            {activeCategory === 'tickets-vouchers' && (
              <div className="dch-explorer-body">
                <DaNangCommerceSectionSlot slot="vouchers" />
              </div>
            )}

            {activeCategory === 'essentials' && (
              <div className="dch-explorer-body">
                <DaNangCommerceSectionSlot slot="essentials" />
              </div>
            )}

            <ErrorBoundary isolated>
              <DaNangItineraryClosingCta
                destination={destination}
                onOpenConsultModal={onOpenConsultModal}
              />
            </ErrorBoundary>
          </section>
        )}
      </main>

      {/* Canonical Quick Preview Drawer */}
      <CommerceQuickPreviewDrawer
        product={quickPreviewProduct}
        locale={locale}
        destinationId={destination?.id || config.destinationId}
        onClose={() => setQuickPreviewProduct(null)}
        onOpenConsultation={onOpenConsultModal}
      />

      {/* Editorial Recommended Itinerary Modal */}
      <ItineraryReferenceModal
        plan={activeItinModalPlan}
        locale={locale}
        onClose={() => setActiveItinModalPlan(null)}
        onOpenConsultation={onOpenConsultModal}
      />
    </div>
  );
};

export default DestinationCommerceHub;
