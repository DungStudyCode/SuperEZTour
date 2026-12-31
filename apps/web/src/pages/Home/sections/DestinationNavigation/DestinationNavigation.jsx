import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useNavigationType } from 'react-router-dom';
import {
  Anchor,
  ArrowRight,
  Building2,
  ChevronLeft,
  ChevronRight,
  Cloud,
  CloudSun,
  Coffee,
  Compass,
  Crown,
  Eye,
  Fish,
  Home as HomeIcon,
  Landmark,
  Layers,
  MapPin,
  Mountain,
  Palmtree,
  Ship,
  Sparkles,
  Sun,
  Sunset,
  Trees,
  Umbrella,
  Utensils,
  Waves,
} from 'lucide-react';
import {
  VIETNAM_REGIONS,
  getDestinationsByRegion,
} from '../../../../data/vietnamDestinations';
import { useLanguage } from '../../../../context/LanguageContext';
import { useRenderingTier } from '../../../../core/performance';
import DestinationAmbientEffects from './DestinationAmbientEffects';
import {
  getShowcaseMeta,
  isDestinationPublished,
} from './destinationShowcaseData';
import './DestinationNavigation.css';

const STORAGE_STATE_KEY = 'superez_home_dest_state_v1';
const HOVER_INTENT_MS = 55;
const DESKTOP_VISIBLE_MAX = 5;

const EXPERIENCE_ICON_MAP = {
  anchor: Anchor,
  building: Building2,
  cloud: Cloud,
  cloudSun: CloudSun,
  coffee: Coffee,
  compass: Compass,
  crown: Crown,
  eye: Eye,
  fish: Fish,
  home: HomeIcon,
  landmark: Landmark,
  layers: Layers,
  mountain: Mountain,
  palmtree: Palmtree,
  ship: Ship,
  sparkles: Sparkles,
  sun: Sun,
  sunset: Sunset,
  trees: Trees,
  umbrella: Umbrella,
  utensils: Utensils,
  waves: Waves,
};

function readPersistedState() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    return parsed;
  } catch {
    return null;
  }
}

function writePersistedState(state) {
  try {
    window.sessionStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function computeDesktopWindowStart(activeIdx, prevStart, total, maxVisible = DESKTOP_VISIBLE_MAX) {
  if (total <= maxVisible) return 0;
  const maxStart = total - maxVisible;
  let next = Math.min(Math.max(0, prevStart), maxStart);
  if (activeIdx < next) next = activeIdx;
  if (activeIdx > next + maxVisible - 1) next = activeIdx - (maxVisible - 1);
  return Math.min(Math.max(0, next), maxStart);
}

/**
 * Super EZ Tour — WEB-HOME-DESTINATION-01
 * Premium Cinematic Expanding Cards | 10 Canonical Vietnam Destinations
 *
 * - Desktop: 5 visible cards aligned to shared Home container (1 active ~44%, 4 collapsed ~14% each)
 * - Hover expands smoothly (560ms ease, hover-intent, zero flicker, keep last active on leave)
 * - Sliding window smoothly traverses all 10 cards with zero clipping or empty space
 * - Region filters (2 / 3 / 4 cards) balance automatically with animated sliding underline
 * - 10 distinct ambient effects (active card only, paused offscreen / document.hidden / reduced motion)
 * - Tablet: 3–4 balanced cards with touch-to-select
 * - Mobile: 86% hero card + next peek, scroll-snap auto-active, section-scoped FloatingActions avoidance
 */
const DestinationNavigation = ({ onOpenQuoteModal }) => {
  const navigate = useNavigate();
  const navigationType = useNavigationType();
  const { t, isKorean, siteMedia = {} } = useLanguage();
  const { tier = 'HIGH', reducedMotion = false } = useRenderingTier();

  // Restore last visited region & active destination when navigating back (POP)
  const initialStateRef = useRef(null);
  if (initialStateRef.current === null) {
    initialStateRef.current = navigationType === 'POP' ? readPersistedState() || {} : {};
  }

  const [selectedRegion, setSelectedRegion] = useState(
    () => initialStateRef.current?.region || 'all'
  );
  const [activeIndex, setActiveIndex] = useState(() => {
    const region = initialStateRef.current?.region || 'all';
    const list = getDestinationsByRegion(region);
    const savedId = initialStateRef.current?.activeId;
    if (savedId) {
      const idx = list.findIndex((d) => d.id === savedId);
      if (idx >= 0) return idx;
    }
    return 0;
  });
  const [windowStart, setWindowStart] = useState(() => {
    const region = initialStateRef.current?.region || 'all';
    const list = getDestinationsByRegion(region);
    const savedId = initialStateRef.current?.activeId;
    const savedIdx = savedId ? Math.max(0, list.findIndex((d) => d.id === savedId)) : 0;
    return computeDesktopWindowStart(savedIdx, initialStateRef.current?.windowStart || 0, list.length);
  });

  const [failedImages, setFailedImages] = useState(() => new Set());
  const [isEntered, setIsEntered] = useState(() => reducedMotion);
  const [userInteracted, setUserInteracted] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(true);
  const [isFilterTransitioning, setIsFilterTransitioning] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [isDesktopMode, setIsDesktopMode] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth > 1120 : true)
  );
  const [isMobileMode, setIsMobileMode] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth <= 767 : false)
  );
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0, ready: false });

  const sectionRef = useRef(null);
  const tabsRef = useRef(null);
  const tabButtonRefs = useRef({});
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const hoverTimerRef = useRef(null);
  const filterTimerRef = useRef(null);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });
  const scrollRafRef = useRef(null);
  const activeIdRef = useRef(null);

  const filteredDestinations = useMemo(
    () => getDestinationsByRegion(selectedRegion),
    [selectedRegion]
  );
  const totalCount = filteredDestinations.length;
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, totalCount - 1));
  const activeDest = filteredDestinations[safeActiveIndex] || null;
  activeIdRef.current = activeDest?.id || null;

  const visibleCountDesktop = Math.min(DESKTOP_VISIBLE_MAX, Math.max(2, totalCount));
  const effectiveWindowStart = computeDesktopWindowStart(
    safeActiveIndex,
    windowStart,
    totalCount,
    DESKTOP_VISIBLE_MAX
  );

  // Persist active state continuously so Back from DestinationPage restores seamlessly
  useEffect(() => {
    if (!activeDest) return;
    writePersistedState({
      region: selectedRegion,
      activeId: activeDest.id,
      windowStart: effectiveWindowStart,
    });
  }, [selectedRegion, activeDest, effectiveWindowStart]);

  // Responsive mode listener (desktop sliding window vs tablet/mobile horizontal scroll-snap)
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onResize = () => {
      setIsDesktopMode(window.innerWidth > 1120);
      setIsMobileMode(window.innerWidth <= 767);
    };
    onResize();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Measure sliding underline for active region filter tab
  const updateTabIndicator = useCallback(() => {
    const activeBtn = tabButtonRefs.current[selectedRegion];
    const container = tabsRef.current;
    if (!activeBtn || !container) return;
    setIndicatorStyle({
      left: activeBtn.offsetLeft,
      width: activeBtn.offsetWidth,
      ready: true,
    });
  }, [selectedRegion]);

  useLayoutEffect(() => {
    updateTabIndicator();
  }, [updateTabIndicator, isKorean]);

  useEffect(() => {
    const container = tabsRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(updateTabIndicator);
    ro.observe(container);
    return () => ro.disconnect();
  }, [updateTabIndicator]);

  // One-shot scroll entrance + viewport visibility pause for ambient effects
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsEntered(true);
      setIsSectionVisible(true);
      return undefined;
    }

    const entranceObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsEntered(true);
          entranceObs.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: '0px 0px -40px 0px' }
    );
    entranceObs.observe(el);

    const visibilityObs = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(entry.isIntersecting && !document.hidden);
      },
      { threshold: 0.05 }
    );
    visibilityObs.observe(el);

    const onDocVis = () => {
      setIsSectionVisible((prev) => (document.hidden ? false : prev || true));
    };
    document.addEventListener('visibilitychange', onDocVis);

    return () => {
      entranceObs.disconnect();
      visibilityObs.disconnect();
      document.removeEventListener('visibilitychange', onDocVis);
    };
  }, []);

  // Mobile-only section-scoped FloatingActions avoidance (prevents mascot/chat from overlapping cards)
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !isMobileMode || typeof IntersectionObserver === 'undefined') {
      delete document.documentElement.dataset.homeDestInview;
      return undefined;
    }

    const mobObs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
          document.documentElement.dataset.homeDestInview = 'true';
        } else {
          delete document.documentElement.dataset.homeDestInview;
        }
      },
      { threshold: [0, 0.2, 0.35, 0.6] }
    );
    mobObs.observe(el);

    return () => {
      mobObs.disconnect();
      delete document.documentElement.dataset.homeDestInview;
    };
  }, [isMobileMode]);

  // Cleanup timers on unmount
  useEffect(() => () => {
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
    if (scrollRafRef.current) cancelAnimationFrame(scrollRafRef.current);
    delete document.documentElement.dataset.homeDestInview;
  }, []);

  // Sync windowStart when activeIndex changes on desktop
  const selectIndex = useCallback(
    (index, shouldScrollMobile = true) => {
      const clamped = Math.max(0, Math.min(totalCount - 1, index));
      setActiveIndex(clamped);
      setWindowStart((prev) =>
        computeDesktopWindowStart(clamped, prev, totalCount, DESKTOP_VISIBLE_MAX)
      );

      if (!isDesktopMode && shouldScrollMobile) {
        requestAnimationFrame(() => {
          const track = viewportRef.current;
          const card = cardRefs.current[clamped];
          if (!track || !card) return;
          const trackRect = track.getBoundingClientRect();
          const cardRect = card.getBoundingClientRect();
          const leftTarget = isMobileMode
            ? track.scrollLeft + (cardRect.left - trackRect.left) - (trackRect.width - cardRect.width) * 0.22
            : track.scrollLeft + (cardRect.left - trackRect.left) - Math.max(0, (trackRect.width - cardRect.width) / 2);
          track.scrollTo({
            left: Math.max(0, leftTarget),
            behavior: reducedMotion ? 'auto' : 'smooth',
          });
        });
      }
    },
    [totalCount, isDesktopMode, isMobileMode, reducedMotion]
  );

  // Region switch: preserve smooth stagger crossfade, reset to first card of selected region
  const handleSelectRegion = useCallback(
    (regionId) => {
      if (regionId === selectedRegion) return;
      if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
      if (filterTimerRef.current) clearTimeout(filterTimerRef.current);
      setUserInteracted(true);
      setIsFilterTransitioning(true);
      setSelectedRegion(regionId);
      setActiveIndex(0);
      setWindowStart(0);
      if (viewportRef.current) {
        viewportRef.current.scrollTo({ left: 0, behavior: 'auto' });
      }
      filterTimerRef.current = setTimeout(() => {
        setIsFilterTransitioning(false);
      }, 420);
    },
    [selectedRegion]
  );

  const handleViewAll = () => {
    setUserInteracted(true);
    if (selectedRegion !== 'all') {
      handleSelectRegion('all');
    } else {
      selectIndex(0, true);
    }
  };

  const handlePrev = () => {
    setUserInteracted(true);
    const next = safeActiveIndex > 0 ? safeActiveIndex - 1 : totalCount - 1;
    selectIndex(next, true);
  };

  const handleNext = () => {
    setUserInteracted(true);
    const next = safeActiveIndex < totalCount - 1 ? safeActiveIndex + 1 : 0;
    selectIndex(next, true);
  };

  // Hover-intent handler on desktop: prevents rapid sweep flicker
  const handleCardMouseEnter = (idx) => {
    if (!isDesktopMode) return;
    if (typeof window === 'undefined' || !window.matchMedia?.('(hover: hover) and (pointer: fine)').matches) {
      return;
    }
    setUserInteracted(true);
    if (hoverTimerRef.current) clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => {
      selectIndex(idx, false);
    }, HOVER_INTENT_MS);
  };

  const handleCardMouseLeave = (e) => {
    if (hoverTimerRef.current) {
      clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
    // Reset pointer parallax cleanly back to neutral
    const card = e.currentTarget;
    card.style.setProperty('--parallax-x', '0px');
    card.style.setProperty('--parallax-y', '0px');
  };

  // Subtle GPU pointer parallax on active card ONLY
  const handleCardPointerMove = (e, idx) => {
    if (!isDesktopMode || reducedMotion || String(tier).toUpperCase() === 'LITE' || idx !== safeActiveIndex) return;
    if (e.pointerType === 'touch') return;
    const card = e.currentTarget;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    card.style.setProperty('--parallax-x', `${(-nx * 9).toFixed(1)}px`);
    card.style.setProperty('--parallax-y', `${(-ny * 6).toFixed(1)}px`);
  };

  const handleImageError = (destId) => {
    setFailedImages((prev) => {
      if (prev.has(destId)) return prev;
      const next = new Set(prev);
      next.add(destId);
      return next;
    });
  };

  const navigateToDestination = (dest) => {
    writePersistedState({
      region: selectedRegion,
      activeId: dest.id,
      windowStart: effectiveWindowStart,
    });
    if (isDestinationPublished(dest) && dest.route) {
      navigate(dest.route);
    } else if (onOpenQuoteModal) {
      onOpenQuoteModal({
        source: 'destination-card',
        destinationId: dest.id,
      });
    }
  };

  const handleCardClick = (dest, idx) => {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    setUserInteracted(true);
    // On tablet/mobile, first tap on an inactive card selects/expands it; second tap navigates
    if (!isDesktopMode && idx !== safeActiveIndex) {
      selectIndex(idx, true);
      return;
    }
    navigateToDestination(dest);
  };

  // Horizontal drag on tablet/desktop viewport (only scrolls native overflow on <=1120px; on desktop moves window!)
  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0 || e.target.closest('button, a')) return;
    if (!isDesktopMode && viewportRef.current) {
      dragState.current = {
        active: true,
        startX: e.clientX,
        scrollLeft: viewportRef.current.scrollLeft,
        moved: false,
      };
    } else if (isDesktopMode) {
      dragState.current = {
        active: true,
        startX: e.clientX,
        scrollLeft: 0,
        moved: false,
      };
    }
  };

  const handlePointerMoveTrack = (e) => {
    if (!dragState.current.active) return;
    const delta = e.clientX - dragState.current.startX;
    if (Math.abs(delta) > 8) {
      dragState.current.moved = true;
      setIsDragging(true);
      if (!isDesktopMode && viewportRef.current) {
        viewportRef.current.scrollLeft = dragState.current.scrollLeft - delta;
      }
    }
  };

  const handlePointerEnd = (e) => {
    if (!dragState.current.active) return;
    const delta = e.clientX - dragState.current.startX;
    dragState.current.active = false;
    if (isDesktopMode && Math.abs(delta) > 64) {
      setUserInteracted(true);
      if (delta < 0) handleNext();
      else handlePrev();
    }
    setTimeout(() => setIsDragging(false), 60);
  };

  // Mobile scroll-snap auto-activates the centered/primary card
  const handleMobileScroll = () => {
    if (!isMobileMode || !viewportRef.current) return;
    if (scrollRafRef.current) return;
    scrollRafRef.current = requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const track = viewportRef.current;
      if (!track) return;
      const trackCenter = track.getBoundingClientRect().left + track.clientWidth * 0.44;
      let closestIdx = safeActiveIndex;
      let minDist = Infinity;
      cardRefs.current.forEach((card, idx) => {
        if (!card || idx >= totalCount) return;
        const rect = card.getBoundingClientRect();
        const cardCenter = rect.left + rect.width / 2;
        const dist = Math.abs(cardCenter - trackCenter);
        if (dist < minDist) {
          minDist = dist;
          closestIdx = idx;
        }
      });
      if (closestIdx !== safeActiveIndex) {
        setActiveIndex(closestIdx);
      }
    });
  };

  // Progress bar percentage strictly mirrors active index across total count
  const progressPct = totalCount > 0 ? ((safeActiveIndex + 1) / totalCount) * 100 : 10;

  return (
    <section
      id="destinations"
      ref={sectionRef}
      className={`dest-showcase-section ${isEntered ? 'is-entered' : ''} ${userInteracted ? 'is-interacted' : ''} ${isFilterTransitioning ? 'is-filtering' : ''}`}
      aria-label={isKorean ? '베트남 여행지 컬렉션' : 'Khám phá điểm đến Việt Nam'}
      data-region={selectedRegion}
      data-active-dest={activeDest?.id || ''}
      data-tier={tier}
    >
      <div className="dest-showcase-container">
        {/* 01. Editorial Header */}
        <header className="dest-showcase-header">
          <div className="dest-showcase-header-left">
            <span className="dest-showcase-eyebrow">EXPLORE VIETNAM</span>
            <h2 className="dest-showcase-title">
              {t('home.destinationStrip.title', isKorean ? '베트남 여행지 둘러보기' : 'Khám phá điểm đến')}
            </h2>
          </div>

          <div className="dest-showcase-header-right">
            <button
              type="button"
              className="dest-showcase-viewall"
              onClick={handleViewAll}
            >
              <span>
                {isKorean ? '전체 여행지 10곳 보기' : 'Xem tất cả 10 điểm đến'}
              </span>
              <ArrowRight size={15} className="dest-showcase-arrow" aria-hidden="true" />
            </button>
          </div>
        </header>

        {/* 02. Region Filter Tabs (sliding underline) + Counter, Progress & Controls */}
        <div className="dest-showcase-toolbar">
          <div
            ref={tabsRef}
            className="dest-showcase-tabs"
            role="tablist"
            aria-label={isKorean ? '권역별 여행지 필터' : 'Lọc điểm đến theo vùng miền'}
          >
            {VIETNAM_REGIONS.map((region) => {
              const isActive = selectedRegion === region.id;
              const regionLabel = isKorean ? region.nameKr : region.nameVi;
              const regionCount = getDestinationsByRegion(region.id).length;
              return (
                <button
                  key={region.id}
                  ref={(el) => { tabButtonRefs.current[region.id] = el; }}
                  type="button"
                  role="tab"
                  id={`region-tab-${region.id}`}
                  aria-selected={isActive}
                  aria-controls="destinations-gallery"
                  className={`dest-showcase-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleSelectRegion(region.id)}
                >
                  <span>{regionLabel}</span>
                  <span className="dest-showcase-tab-count" aria-hidden="true">
                    {regionCount}
                  </span>
                </button>
              );
            })}
            <span
              className={`dest-showcase-tab-indicator ${indicatorStyle.ready ? 'is-ready' : ''}`}
              aria-hidden="true"
              style={{
                transform: `translate3d(${indicatorStyle.left}px, 0, 0)`,
                width: `${indicatorStyle.width}px`,
              }}
            />
          </div>

          <div className="dest-showcase-controls">
            <div className="dest-showcase-progress-wrap" aria-live="polite">
              <span className="dest-showcase-counter">
                <strong>{String(safeActiveIndex + 1).padStart(2, '0')}</strong>
                <span className="dest-showcase-counter-sep">/</span>
                <span>{String(totalCount).padStart(2, '0')}</span>
              </span>
              <div className="dest-showcase-progress-track" aria-hidden="true">
                <div
                  className="dest-showcase-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>

            <div className="dest-showcase-nav-arrows">
              <button
                type="button"
                className="dest-showcase-arrow-btn"
                onClick={handlePrev}
                aria-label={isKorean ? '이전 여행지' : 'Điểm đến trước'}
              >
                <ChevronLeft size={17} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="dest-showcase-arrow-btn"
                onClick={handleNext}
                aria-label={isKorean ? '다음 여행지' : 'Điểm đến tiếp theo'}
              >
                <ChevronRight size={17} strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 03. Expanding Cards Gallery (Desktop 5-card sliding window | Tablet/Mobile scroll-snap) */}
        <div
          id="destinations-gallery"
          ref={viewportRef}
          className={`dest-showcase-viewport ${isDragging ? 'is-dragging' : ''}`}
          role="region"
          aria-roledescription="carousel"
          aria-label={isKorean ? '베트남 10대 여행지' : '10 điểm đến Việt Nam'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMoveTrack}
          onPointerUp={handlePointerEnd}
          onPointerCancel={handlePointerEnd}
          onScroll={handleMobileScroll}
        >
          <div
            ref={trackRef}
            className="dest-showcase-track"
            data-visible-count={visibleCountDesktop}
            style={{
              '--dest-window-start': effectiveWindowStart,
            }}
          >
            {filteredDestinations.map((dest, idx) => {
              const isActive = idx === safeActiveIndex;
              const meta = getShowcaseMeta(dest.id);
              const displayName = isKorean ? dest.nameKr : (dest.nameVi || dest.name);
              const regionLabel = isKorean ? dest.regionKr : dest.regionVi;
              const description = isKorean
                ? (meta?.descKo || dest.stripDescKr || dest.tagline)
                : (meta?.descVi || dest.stripDescVi || dest.taglineVi);
              const experiences = meta?.experiences || [];
              const hasError = failedImages.has(dest.id);
              const imgSrc = siteMedia[`destination:${dest.id}`] || meta?.image || dest.image;
              const cardIndexLabel = meta?.number || String(idx + 1).padStart(2, '0');
              const ctaText = isKorean ? `${displayName} 탐험하기` : `Khám phá ${displayName}`;
              const isOutsideDesktopWindow =
                isDesktopMode &&
                (idx < effectiveWindowStart || idx > effectiveWindowStart + DESKTOP_VISIBLE_MAX - 1);

              return (
                <article
                  key={`${selectedRegion}-${dest.id}`}
                  ref={(el) => { cardRefs.current[idx] = el; }}
                  className={`dest-showcase-card ${isActive ? 'is-active' : 'is-collapsed'}`}
                  data-dest-id={dest.id}
                  data-effect-id={meta?.effectId || ''}
                  aria-hidden={isOutsideDesktopWindow ? 'true' : undefined}
                  style={{
                    '--reveal-delay': `${Math.min(idx, 4) * 65}ms`,
                    '--focal-collapsed': meta?.focalCollapsed || '50% 50%',
                    '--focal-expanded': meta?.focalExpanded || '50% 50%',
                    '--dest-tint': meta?.themeTint || 'rgba(231, 121, 54, 0.22)',
                  }}
                  onMouseEnter={() => handleCardMouseEnter(idx)}
                  onMouseMove={(e) => handleCardPointerMove(e, idx)}
                  onMouseLeave={handleCardMouseLeave}
                  onFocus={() => {
                    setUserInteracted(true);
                    selectIndex(idx, !isDesktopMode);
                  }}
                  onClick={() => handleCardClick(dest, idx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      navigateToDestination(dest);
                    } else if (e.key === 'ArrowRight') {
                      e.preventDefault();
                      handleNext();
                    } else if (e.key === 'ArrowLeft') {
                      e.preventDefault();
                      handlePrev();
                    }
                  }}
                  tabIndex={isOutsideDesktopWindow ? -1 : 0}
                  role="button"
                  aria-expanded={isActive}
                  aria-label={displayName}
                >
                  {/* Media Layer */}
                  <div className="dest-card-media">
                    {!hasError ? (
                      <img
                        src={imgSrc}
                        alt={`${displayName} — ${meta?.subtitleEn || 'Vietnam'}`}
                        loading={idx < 5 ? 'eager' : 'lazy'}
                        decoding="async"
                        draggable={false}
                        className="dest-card-img"
                        onError={() => handleImageError(dest.id)}
                      />
                    ) : (
                      <div className="dest-card-fallback">
                        <MapPin size={24} aria-hidden="true" />
                        <span>{displayName}</span>
                      </div>
                    )}

                    {/* Active-card-only bespoke ambient effect */}
                    <DestinationAmbientEffects
                      effectId={meta?.effectId}
                      isActive={isActive}
                      isSectionVisible={isSectionVisible}
                      tier={tier}
                      reducedMotion={reducedMotion}
                    />

                    {/* Localized bottom-only gradient scrim for crisp typography */}
                    <div className="dest-card-scrim" aria-hidden="true" />
                  </div>

                  {/* Overlay Typography & Active Storytelling */}
                  <div className="dest-card-overlay">
                    <div className="dest-card-eyebrow-row">
                      <span className="dest-card-number">{cardIndexLabel}</span>
                      <span className="dest-card-region-meta" aria-hidden={!isActive}>
                        <span className="dest-card-meta-dot">·</span>
                        <span>{regionLabel}</span>
                      </span>
                    </div>

                    <h3 className="dest-card-name">{displayName}</h3>

                    <div className="dest-card-expand-body" aria-hidden={!isActive}>
                      <div className="dest-card-expand-inner">
                        <p className="dest-card-desc">{description}</p>

                        {experiences.length > 0 && (
                          <ul className="dest-card-experiences" aria-label={isKorean ? '대표 체험' : 'Trải nghiệm nổi bật'}>
                            {experiences.map((exp) => {
                              const IconComp = EXPERIENCE_ICON_MAP[exp.icon] || Compass;
                              return (
                                <li key={exp.labelVi} className="dest-card-exp-item">
                                  <IconComp size={14} strokeWidth={1.9} className="dest-card-exp-icon" aria-hidden="true" />
                                  <span>{isKorean ? exp.labelKo : exp.labelVi}</span>
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="dest-card-cta"
                      tabIndex={isActive ? 0 : -1}
                      aria-hidden={isDesktopMode && !isActive ? true : undefined}
                      onClick={(e) => {
                        e.stopPropagation();
                        navigateToDestination(dest);
                      }}
                    >
                      <span>{ctaText}</span>
                      <ArrowRight size={15} className="dest-card-cta-arrow" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* 04. Bottom Position Indicators (synced across all filtered destinations) */}
        <div
          className="dest-showcase-dots"
          role="tablist"
          aria-label={isKorean ? '여행지 위치 표시' : 'Vị trí trong danh sách điểm đến'}
        >
          {filteredDestinations.map((dest, idx) => {
            const isActive = idx === safeActiveIndex;
            const displayName = isKorean ? dest.nameKr : (dest.nameVi || dest.name);
            return (
              <button
                key={dest.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${String(idx + 1).padStart(2, '0')} · ${displayName}`}
                className={`dest-showcase-dot ${isActive ? 'is-active' : ''}`}
                onClick={() => {
                  setUserInteracted(true);
                  selectIndex(idx, true);
                }}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default DestinationNavigation;
