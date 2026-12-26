import { TRAVEL_STYLES, TRAVEL_STYLE_LABELS } from '@superez/contracts';
import React, { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, MapPin } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  AllCategoriesGridIcon,
  HeaderGroupTravelersIcon,
  HeaderJourneyCompassIcon,
  ResortVillaIcon,
  StyleCategoryIcon,
} from '../../../../components/common/SignatureIcons';
import { catalogPaths, useCatalog } from '../../../Marketplace/catalogClient';
import { basisLabel, destinations, formatCatalogDuration, formats, mediaUrl } from '../../../Marketplace/marketplaceData';
import { marketplaceCategoryPath, marketplaceEnabled, productDetailPath } from '../../../Marketplace/paths';
import { useMagnetic } from '../HeroBanner/useMagnetic';
import { RENDERER_KINDS, lazyWithRetry, useUniversalRenderer } from '../../../../core/performance';
import PremiumProductCard from '../../../../features/commerce/components/PremiumProductCard';
import './SignatureJourneys.css';

const SignaturePhotoWebGL = lazyWithRetry(() => import('./SignaturePhotoWebGL'));
const SignaturePhotoCanvas2D = lazyWithRetry(() => import('./SignaturePhotoCanvas2D'));

if (typeof window !== 'undefined' && gsap) {
  gsap.registerPlugin(ScrollTrigger, SplitText, Flip);
}

function renderOriginalStyleIcon(id) {
  switch (id) {
    case 'all':
      return <AllCategoriesGridIcon size={34} />;
    case 'family':
      return <HeaderGroupTravelersIcon size={30} />;
    case 'discovery':
      return <HeaderJourneyCompassIcon size={30} />;
    case 'honeymoon':
      return <ResortVillaIcon size={34} />;
    case 'couple':
    case 'wellness':
    case 'culture':
    case 'luxury':
    case 'food':
    case 'golf':
    case 'nature':
      return <StyleCategoryIcon styleId={id} size={30} />;
    default:
      return <HeaderJourneyCompassIcon size={30} />;
  }
}

const STYLE_TABS = [
  { id: 'all', ko: '전체', vi: 'Tất cả' },
  ...TRAVEL_STYLES.filter(style => !style.legacy),
];

function formatDuration(item, locale) {
  if (item.durationLabel?.[locale]) return item.durationLabel[locale];
  return formatCatalogDuration(item, locale) ?? (locale === 'ko' ? '맞춤 일정' : 'Lịch trình linh hoạt');
}

function resolveStyleBadge(item, locale) {
  const defined = (item.styles ?? []).map(id => TRAVEL_STYLE_LABELS[id]?.[locale]).filter(Boolean);
  return defined.length ? defined.join(' · ') : locale === 'ko' ? '프라이빗 투어' : 'Tour riêng';
}

function resolveHighlights(item, locale) {
  if (Array.isArray(item.highlights?.[locale]) && item.highlights[locale].length > 0) {
    return item.highlights[locale].slice(0, 3);
  }
  const fromContent = (item.content ?? [])
    .filter((entry) => entry.kind === 'highlight')
    .map((entry) => entry.body?.[locale])
    .filter(Boolean)
    .slice(0, 3);
  if (fromContent.length > 0) return fromContent;
  return locale === 'ko'
    ? ['100% 우리 일행 단독', '전용 차량 · 전담 가이드']
    : ['100% riêng tư không ghép', 'Xe riêng & HDV đồng hành'];
}

function formatCatalogPrice(price, locale) {
  if (!price || !Number.isSafeInteger(price.amount) || price.amount <= 0) return null;
  const formatted = new Intl.NumberFormat(locale === 'ko' ? 'ko-KR' : 'vi-VN').format(price.amount);
  const currency = price.currency || 'KRW';
  return currency === 'KRW' ? `₩${formatted}` : `${formatted} ${currency}`;
}

const SignatureJourneys = ({ onOpenQuoteModal }) => {
  const { t, isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const [activeStyle, setActiveStyle] = useState('all');
  const [failedImages, setFailedImages] = useState(() => new Set());
  const [activeCard, setActiveCard] = useState(null);
  const [isSectionVisible, setIsSectionVisible] = useState(false);
  const [tabsOverflow, setTabsOverflow] = useState({ left: false, right: false });

  const sectionRef = useRef(null);
  const tabsRef = useRef(null);
  const indicatorRef = useRef(null);
  const stageRef = useRef(null);
  const gridRef = useRef(null);
  const pointerRef = useRef({ nx: 0, ny: 0, px: 0.5, py: 0.5 });

  // S05 FLIP & cancellation refs
  const pendingFlipRef = useRef(null);
  const exitTweenRef = useRef(null);
  const flipAnimRef = useRef(null);
  const heightTweenRef = useRef(null);
  const hasRevealedCardsRef = useRef(false);
  const sectionEnteredRef = useRef(false);

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onMotion = (e) => setPrefersReducedMotion(e.matches);
    setPrefersReducedMotion(mqMotion.matches);
    mqMotion.addEventListener?.('change', onMotion);
    return () => {
      mqMotion.removeEventListener?.('change', onMotion);
    };
  }, []);

  const sigRenderer = useUniversalRenderer({
    ownerId: 'home-sig-photo',
  });
  const isInteractive = !prefersReducedMotion;

  const catalogRequest = useCatalog(marketplaceEnabled ? catalogPaths.featured({
    placement: 'homepage',
    limit: '4',
    ...(activeStyle === 'all' ? {} : { style: activeStyle }),
  }) : null);
  const filteredTours = useMemo(
    () => (catalogRequest.data?.items ?? []).filter(item =>
      (item.categoryId === 'private-tours'||/(^|-)honeymoon(-|$)/.test(item.slug)) && (activeStyle === 'all' || item.styles?.includes(activeStyle))
    ),
    [catalogRequest.data, activeStyle]
  );
  const hasApiError = Boolean(catalogRequest.error && !catalogRequest.data);
  const isLoading = catalogRequest.loading && !filteredTours.length && !hasApiError;
  const handleRetry = catalogRequest.retry;
  const viewAllHref = useMemo(() => {
    const base = marketplaceCategoryPath('private-tours');
    return activeStyle === 'all' ? base : `${base}&style=${encodeURIComponent(activeStyle)}`;
  }, [activeStyle]);

  const handleImageError = (id) => {
    setFailedImages((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  // Track viewport visibility to pause S03 WebGL rAF when off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(entry.isIntersecting);
        if (!entry.isIntersecting) setActiveCard(null);
      },
      { rootMargin: '120px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // S02 — Sliding Orange Underline synced to active tab (smooth GSAP tween + resize/locale sync)
  const updateTabsOverflow = useCallback(() => {
    const el = tabsRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const hasOverflow = maxScroll > 2;
    const left = hasOverflow && el.scrollLeft > 4;
    const right = hasOverflow && el.scrollLeft < maxScroll - 4;
    setTabsOverflow((prev) =>
      prev.left === left && prev.right === right ? prev : { left, right }
    );
  }, []);

  const scrollTabsBy = useCallback(
    (direction) => {
      const el = tabsRef.current;
      if (!el) return;
      const step = Math.max(180, Math.round(el.clientWidth * 0.55));
      el.scrollBy({
        left: direction * step,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    },
    [prefersReducedMotion]
  );

  const syncIndicator = useCallback((immediate = false) => {
    const tabsEl = tabsRef.current;
    const indEl = indicatorRef.current;
    if (!tabsEl || !indEl) return;
    const activeBtn = tabsEl.querySelector(`.sig-style-tab[data-style="${activeStyle}"]`);
    if (!activeBtn) return;

    const inset = 6;
    const targetLeft = activeBtn.offsetLeft + inset;
    const targetWidth = Math.max(24, activeBtn.offsetWidth - inset * 2);

    if (immediate || prefersReducedMotion) {
      gsap.set(indEl, { x: targetLeft, width: targetWidth, opacity: 1 });
    } else {
      gsap.to(indEl, {
        x: targetLeft,
        width: targetWidth,
        opacity: 1,
        duration: 0.36,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [activeStyle, prefersReducedMotion]);

  useLayoutEffect(() => {
    syncIndicator(false);
    updateTabsOverflow();
  }, [syncIndicator, updateTabsOverflow, locale]);

  useEffect(() => {
    syncIndicator(true);
    updateTabsOverflow();
    const tabsEl = tabsRef.current;
    const onResize = () => {
      syncIndicator(true);
      updateTabsOverflow();
    };
    window.addEventListener('resize', onResize);
    tabsEl?.addEventListener('scroll', updateTabsOverflow, { passive: true });
    let ro;
    if (tabsEl && typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => {
        syncIndicator(true);
        updateTabsOverflow();
      });
      ro.observe(tabsEl);
    }
    return () => {
      window.removeEventListener('resize', onResize);
      tabsEl?.removeEventListener('scroll', updateTabsOverflow);
      ro?.disconnect();
    };
  }, [syncIndicator, updateTabsOverflow]);

  // S01 — One-Shot Cinematic Section Entrance (GSAP Timeline + SplitText + ScrollTrigger)
  const playCardsWaveReveal = useCallback(() => {
    if (hasRevealedCardsRef.current || prefersReducedMotion || !gridRef.current) return;
    const cards = gridRef.current.querySelectorAll('.sig-tour-card');
    if (!cards.length) return;
    hasRevealedCardsRef.current = true;

    const imgs = gridRef.current.querySelectorAll('.ppc-img, .sig-card-img');
    const tl = gsap.timeline();
    tl.fromTo(
      cards,
      {
        opacity: 0,
        y: 26,
        clipPath: 'inset(14% 0% 0% 0% round 14px)',
      },
      {
        opacity: 1,
        y: 0,
        clipPath: 'inset(0% 0% 0% 0% round 14px)',
        duration: 0.68,
        ease: 'power3.out',
        stagger: 0.08,
        clearProps: 'transform,opacity,clipPath',
      }
    );
    if (imgs.length) {
      tl.fromTo(
        imgs,
        { scale: 1.12 },
        {
          scale: 1,
          duration: 0.85,
          ease: 'power2.out',
          stagger: 0.08,
          clearProps: 'transform',
        },
        '<'
      );
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    let ctx;
    let eyebrowSplit;
    let titleSplit;

    try {
      ctx = gsap.context(() => {
        const el = sectionRef.current;
        const eyebrow = el.querySelector('.sig-tour-eyebrow');
        const title = el.querySelector('.sig-tour-title');
        const subtitle = el.querySelector('.sig-tour-subtitle');
        const viewAll = el.querySelector('.sig-tour-viewall');
        const tabs = el.querySelectorAll('.sig-style-tab');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 86%',
            once: true,
            onEnter: () => {
              sectionEnteredRef.current = true;
            },
          },
          onComplete: () => {
            // Restore native React text nodes so KO/VI toggling updates seamlessly
            eyebrowSplit?.revert?.();
            titleSplit?.revert?.();
          },
        });

        // Eyebrow char-by-char reveal
        if (eyebrow) {
          eyebrowSplit = new SplitText(eyebrow, { type: 'chars' });
          tl.from(eyebrowSplit.chars, {
            y: 10,
            opacity: 0,
            duration: 0.34,
            ease: 'power3.out',
            stagger: 0.011,
            clearProps: 'transform,opacity',
          });
        }

        // Title line-by-line SplitText + Mask Reveal
        if (title) {
          titleSplit = new SplitText(title, { type: 'lines', mask: 'lines' });
          tl.from(
            titleSplit.lines,
            {
              yPercent: 108,
              opacity: 0,
              duration: 0.54,
              ease: 'power3.out',
              stagger: 0.06,
              clearProps: 'transform,opacity',
            },
            '-=0.34'
          );
        }

        // Subtitle synchronized entrance
        if (subtitle) {
          tl.from(
            subtitle,
            {
              y: 14,
              opacity: 0,
              duration: 0.44,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
            },
            '-=0.38'
          );
        }

        // S07 — View All CTA cinematic entrance
        if (viewAll) {
          tl.from(
            viewAll,
            {
              y: 12,
              opacity: 0,
              duration: 0.42,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.38'
          );
        }

        // Style tabs left-to-right stagger
        if (tabs.length) {
          tl.from(
            tabs,
            {
              x: -12,
              opacity: 0,
              duration: 0.38,
              ease: 'power2.out',
              stagger: 0.04,
              clearProps: 'transform,opacity',
            },
            '-=0.34'
          );
        }

        // Trigger wave card reveal if cards are already loaded
        tl.add(() => {
          sectionEnteredRef.current = true;
          playCardsWaveReveal();
        }, '-=0.32');
      }, sectionRef);
    } catch {
      // Fail safely to static visibility
    }

    return () => {
      eyebrowSplit?.revert?.();
      titleSplit?.revert?.();
      if (ctx) ctx.revert();
    };
  }, [prefersReducedMotion, playCardsWaveReveal]);

  // If catalog data arrives after section already entered viewport, run one-shot wave reveal once
  useEffect(() => {
    if (sectionEnteredRef.current && !hasRevealedCardsRef.current && filteredTours.length > 0) {
      playCardsWaveReveal();
    }
  }, [filteredTours.length, playCardsWaveReveal]);

  // S05 — Fluid Product Filtering with GSAP Flip + Exit/Enter + Smooth Height + Interruption Handling
  const handleStyleChange = useCallback(
    (nextStyle) => {
      if (nextStyle === activeStyle) return;

      // Ensure selected tab is cleanly visible when filter bar scrolls horizontally
      const tabsEl = tabsRef.current;
      if (tabsEl && tabsEl.scrollWidth > tabsEl.clientWidth + 2) {
        const nextBtn = tabsEl.querySelector(`.sig-style-tab[data-style="${nextStyle}"]`);
        nextBtn?.scrollIntoView?.({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          inline: 'center',
          block: 'nearest',
        });
      }

      // Cancel any in-progress exit / FLIP / height animations cleanly
      exitTweenRef.current?.kill();
      exitTweenRef.current = null;
      flipAnimRef.current?.kill();
      flipAnimRef.current = null;
      heightTweenRef.current?.kill();
      heightTweenRef.current = null;

      setActiveCard(null);

      const gridEl = gridRef.current;
      if (!gridEl || prefersReducedMotion) {
        if (gridEl) gsap.set(gridEl, { clearProps: 'height' });
        pendingFlipRef.current = null;
        setActiveStyle(nextStyle);
        return;
      }

      const currentCards = Array.from(gridEl.querySelectorAll('.sig-tour-card'));
      // Normalize any interrupted card props before capturing clean FLIP state
      if (currentCards.length) {
        gsap.killTweensOf(currentCards);
        gsap.set(currentCards, { clearProps: 'clipPath' });
      }

      const prevHeight = gridEl.offsetHeight;
      const flipState = currentCards.length ? Flip.getState(currentCards) : null;

      const nextTours = nextStyle === 'all' ? filteredTours : filteredTours.filter(item => item.styles?.includes(nextStyle));
      const nextIds = new Set(nextTours.map((item) => item.id));
      const exitingCards = currentCards.filter((card) => !nextIds.has(card.dataset.flipId));

      const commitFilter = () => {
        pendingFlipRef.current = {
          state: flipState,
          prevHeight,
          prevIds: new Set(currentCards.map((c) => c.dataset.flipId)),
        };
        setActiveStyle(nextStyle);
      };

      if (exitingCards.length > 0) {
        exitTweenRef.current = gsap.to(exitingCards, {
          opacity: 0,
          scale: 0.94,
          y: 10,
          duration: 0.16,
          ease: 'power2.in',
          stagger: 0.02,
          onComplete: () => {
            exitTweenRef.current = null;
            commitFilter();
          },
        });
      } else {
        commitFilter();
      }
    },
    [activeStyle, filteredTours, prefersReducedMotion]
  );

  // Execute GSAP Flip layout transition & smooth container height immediately after DOM update
  useLayoutEffect(() => {
    const pending = pendingFlipRef.current;
    if (!pending) return;
    pendingFlipRef.current = null;

    const gridEl = gridRef.current;
    if (!gridEl || prefersReducedMotion) return;

    // 1. Measure natural next height without scroll jump
    gsap.set(gridEl, { clearProps: 'height' });
    const nextHeight = gridEl.offsetHeight;
    if (pending.prevHeight > 0 && nextHeight > 0 && Math.abs(pending.prevHeight - nextHeight) > 2) {
      heightTweenRef.current = gsap.fromTo(
        gridEl,
        { height: pending.prevHeight },
        {
          height: nextHeight,
          duration: 0.48,
          ease: 'power3.inOut',
          clearProps: 'height',
        }
      );
    }

    const cards = Array.from(gridEl.querySelectorAll('.sig-tour-card'));
    if (!cards.length) return;

    const enteringCards = cards.filter((c) => !pending.prevIds.has(c.dataset.flipId));
    const enteringImgs = enteringCards
      .map((c) => c.querySelector('.ppc-img, .sig-card-img'))
      .filter(Boolean);

    // 2. Smooth FLIP transition for surviving cards + cinematic mask reveal for newly entering cards
    if (pending.state) {
      flipAnimRef.current = Flip.from(pending.state, {
        targets: cards,
        duration: 0.54,
        ease: 'power3.inOut',
        stagger: 0.035,
        simple: true,
        clearProps: 'transform,opacity,clipPath',
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            {
              opacity: 0,
              y: 20,
              clipPath: 'inset(16% 0% 0% 0% round 14px)',
            },
            {
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0% round 14px)',
              duration: 0.52,
              ease: 'power3.out',
              stagger: 0.055,
              clearProps: 'transform,opacity,clipPath',
            }
          ),
      });
    } else if (enteringCards.length) {
      flipAnimRef.current = gsap.fromTo(
        enteringCards,
        {
          opacity: 0,
          y: 20,
          clipPath: 'inset(16% 0% 0% 0% round 14px)',
        },
        {
          opacity: 1,
          y: 0,
          clipPath: 'inset(0% 0% 0% 0% round 14px)',
          duration: 0.5,
          ease: 'power3.out',
          stagger: 0.055,
          clearProps: 'transform,opacity,clipPath',
        }
      );
    }

    if (enteringImgs.length) {
      gsap.fromTo(
        enteringImgs,
        { scale: 1.1 },
        {
          scale: 1,
          duration: 0.72,
          ease: 'power2.out',
          stagger: 0.055,
          clearProps: 'transform',
        }
      );
    }
  }, [activeStyle, filteredTours, prefersReducedMotion]);

  // S03 + S06 — Card pointer tracking (Image-frame WebGL depth + Card border/shadow micro-lighting; NO card tilt)
  const handleCardPointerMove = useCallback(
    (item, imgUrl, hasError, e) => {
      if (!isInteractive || e.pointerType === 'touch') return;
      const cardEl = e.currentTarget;
      const cardRect = cardEl.getBoundingClientRect();
      if (!cardRect.width || !cardRect.height) return;

      // S06: Dynamic cursor border lighting & dynamic depth shadow (zero card tilt, zero text shift)
      const cx = e.clientX - cardRect.left;
      const cy = e.clientY - cardRect.top;
      const cnx = (cx / cardRect.width - 0.5) * 2;
      const cny = (cy / cardRect.height - 0.5) * 2;
      cardEl.style.setProperty('--card-mx', `${cx.toFixed(1)}px`);
      cardEl.style.setProperty('--card-my', `${cy.toFixed(1)}px`);
      cardEl.style.setProperty('--shadow-x', `${(-cnx * 8).toFixed(1)}px`);
      cardEl.style.setProperty('--shadow-y', `${(14 - cny * 5).toFixed(1)}px`);

      // S03: Image-frame parallax + WebGL depth pointer
      const mediaEl = cardEl.querySelector('.ppc-media, .sig-card-media');
      if (!mediaEl) return;
      const mRect = mediaEl.getBoundingClientRect();
      const px = Math.max(0, Math.min(1, (e.clientX - mRect.left) / mRect.width));
      const py = Math.max(0, Math.min(1, (e.clientY - mRect.top) / mRect.height));
      const nx = (px - 0.5) * 2;
      const ny = (py - 0.5) * 2;

      pointerRef.current.nx = nx;
      pointerRef.current.ny = ny;
      pointerRef.current.px = px;
      pointerRef.current.py = py;

      // Smooth CSS fallback parallax & glare strictly inside .sig-card-media
      gsap.to(mediaEl, {
        '--img-x': `${(-nx * 7).toFixed(2)}px`,
        '--img-y': `${(-ny * 5.5).toFixed(2)}px`,
        '--glare-x': `${(px * 100).toFixed(1)}%`,
        '--glare-y': `${(py * 100).toFixed(1)}%`,
        '--glare-op': 1,
        duration: 0.3,
        ease: 'power2.out',
        overwrite: 'auto',
      });

      if (!hasError && imgUrl && stageRef.current) {
        const stageRect = stageRef.current.getBoundingClientRect();
        const rect = {
          left: mRect.left - stageRect.left,
          top: mRect.top - stageRect.top,
          width: mediaEl.offsetWidth || mRect.width,
          height: mediaEl.offsetHeight || mRect.height,
        };
        setActiveCard((prev) =>
          prev?.id === item.id &&
          Math.abs(prev.rect.left - rect.left) < 1 &&
          Math.abs(prev.rect.top - rect.top) < 1
            ? prev
            : { id: item.id, imgUrl, rect }
        );
      }
    },
    [isInteractive]
  );

  const handleCardPointerLeave = useCallback((item, e) => {
    const cardEl = e.currentTarget;
    cardEl.style.setProperty('--shadow-x', '0px');
    cardEl.style.setProperty('--shadow-y', '12px');

    const mediaEl = cardEl.querySelector('.ppc-media, .sig-card-media');
    if (mediaEl) {
      gsap.to(mediaEl, {
        '--img-x': '0px',
        '--img-y': '0px',
        '--glare-op': 0,
        duration: 0.62,
        ease: 'elastic.out(1, 0.7)',
        overwrite: 'auto',
      });
    }

    pointerRef.current.nx = 0;
    pointerRef.current.ny = 0;
    setActiveCard((prev) => (prev?.id === item.id ? null : prev));
  }, []);

  // S07 — Magnetic View All CTA
  const magneticViewAllRef = useMagnetic({
    strength: 0.25,
    maxOffset: 8,
    disabled: !isInteractive,
  });

  return (
    <section
      ref={sectionRef}
      id="signature-journeys"
      className="sig-tour-section"
      aria-label={isKorean ? '슈퍼 이지 시그니처 프라이빗 투어' : 'Super EZ Signature Journeys'}
    >
      <div className="sig-tour-container">
        {/* 01. Section Header */}
        <div className="sig-tour-header">
          <div className="sig-tour-header-copy">
            <span className="sig-tour-eyebrow">SUPER EZ SIGNATURE JOURNEYS</span>
            <h2 className="sig-tour-title">
              {t('home.journeys.title', isKorean ? '당신만을 위한 프라이빗 여정' : 'Hành trình dành riêng cho bạn')}
            </h2>
            <p className="sig-tour-subtitle">
              {isKorean
                ? '우리 일행의 취향과 일정에 맞춰 1:1로 설계하는 베트남 프리미엄 프라이빗 투어 컬렉션.'
                : 'Bộ sưu tập tour riêng tư cao cấp được cá nhân hóa theo đúng nhịp điệu và phong cách của bạn.'}
            </p>
          </div>

          <Link ref={magneticViewAllRef} to={viewAllHref} className="sig-tour-viewall">
            <span className="sig-viewall-sweep" aria-hidden="true" />
            <span className="sig-viewall-text">
              {isKorean ? '프라이빗 투어 전체 보기' : 'Xem tất cả tour riêng'}
            </span>
            <ArrowRight size={15} className="sig-tour-viewall-arrow" aria-hidden="true" />
          </Link>
        </div>

        {/* 02. Travel Style Filters — Minimalist Icon-Top Horizontal Tabs */}
        <div
          className={`sig-style-tabs-shell${tabsOverflow.left ? ' has-left' : ''}${tabsOverflow.right ? ' has-right' : ''}`}
        >
          <button
            type="button"
            className="sig-style-scroll-btn sig-style-scroll-prev"
            onClick={() => scrollTabsBy(-1)}
            aria-label={isKorean ? '이전 스타일 보기' : 'Xem danh mục trước'}
            tabIndex={tabsOverflow.left ? 0 : -1}
          >
            <ChevronLeft size={15} aria-hidden="true" />
          </button>

          <div
            ref={tabsRef}
            className="sig-style-tabs"
            role="tablist"
            aria-label={isKorean ? '여행 스타일 필터' : 'Lọc theo phong cách du lịch'}
          >
            {STYLE_TABS.map(({ id, ko, vi }) => {
              const isActive = activeStyle === id;

              return (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  id={`sig-style-${id}`}
                  data-style={id}
                  aria-selected={isActive}
                  aria-controls="sig-tour-grid"
                  className={`sig-style-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleStyleChange(id)}
                >
                  <span className="sig-style-icon" aria-hidden="true">
                    {renderOriginalStyleIcon(id)}
                  </span>
                  <span className="sig-style-label">{isKorean ? ko : vi}</span>
                </button>
              );
            })}
            <span ref={indicatorRef} className="sig-style-indicator" aria-hidden="true" />
          </div>

          <button
            type="button"
            className="sig-style-scroll-btn sig-style-scroll-next"
            onClick={() => scrollTabsBy(1)}
            aria-label={isKorean ? '다음 스타일 보기' : 'Xem danh mục tiếp theo'}
            tabIndex={tabsOverflow.right ? 0 : -1}
          >
            <ChevronRight size={15} aria-hidden="true" />
          </button>
        </div>

        {/* 03. Premium 4-Column Tour Cards Stage (Single-Renderer WebGL Depth Overlay + GSAP Flip) */}
        <div ref={stageRef} className="sig-tour-grid-stage">
          <div
            ref={gridRef}
            id="sig-tour-grid"
            className="sig-tour-grid"
            role="region"
            aria-live="polite"
          >
            {isLoading ? (
              <div className="sig-tour-empty sig-tour-loading" role="status">
                <p>{isKorean ? '프라이빗 투어 정보를 불러오는 중입니다...' : 'Đang tải danh sách tour riêng...'}</p>
              </div>
            ) : hasApiError ? (
              <div className="sig-tour-empty sig-tour-error" role="alert">
                <p>
                  {isKorean
                    ? '카탈로그 데이터를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.'
                    : 'Không thể tải dữ liệu sản phẩm từ Catalog API. Vui lòng thử lại.'}
                </p>
                <button type="button" className="sig-tour-reset-btn" onClick={handleRetry}>
                  {isKorean ? '다시 시도' : 'Thử lại'}
                </button>
              </div>
            ) : activeStyle === 'all' && filteredTours.length === 0 ? (
              <div className="sig-tour-empty sig-tour-catalog-empty">
                <p>
                  {isKorean
                    ? '현재 공개된 시그니처 프라이빗 투어를 준비 중입니다. 맞춤 일정을 바로 상담해 보세요.'
                    : 'Hiện chưa có tour riêng công khai. Bạn có thể yêu cầu thiết kế hành trình riêng ngay.'}
                </p>
                {onOpenQuoteModal ? (
                  <button
                    type="button"
                    className="sig-tour-reset-btn"
                    onClick={() => onOpenQuoteModal({ source: 'signature-journey' })}
                  >
                    {isKorean ? '1:1 맞춤 일정 상담' : 'Tư vấn hành trình riêng'}
                  </button>
                ) : (
                  <Link to={marketplaceCategoryPath('private-tours')} className="sig-tour-reset-btn">
                    {isKorean ? '마켓플레이스 둘러보기' : 'Khám phá Marketplace'}
                  </Link>
                )}
              </div>
            ) : filteredTours.length === 0 ? (
              <div className="sig-tour-empty">
                <p>
                  {isKorean
                    ? '선택한 여행 스타일에 해당하는 공개 프라이빗 투어가 없습니다.'
                    : 'Hiện chưa có tour riêng công khai thuộc phong cách này.'}
                </p>
                <button type="button" className="sig-tour-reset-btn" onClick={() => handleStyleChange('all')}>
                  {isKorean ? '전체 프라이빗 투어 보기' : 'Xem tất cả tour riêng'}
                </button>
              </div>
            ) : (
              filteredTours.map((item) => {
                const imgUrl = mediaUrl(item.cover?.url);
                const hasError = !imgUrl || failedImages.has(item.id);

                return (
                  <PremiumProductCard
                    key={item.id}
                    product={item}
                    locale={locale}
                    categoryName={/(^|-)honeymoon(-|$)/.test(item.slug)?(isKorean?'허니문 패키지':'Honeymoon theo gói'):isKorean ? '프라이빗 투어' : 'Tour riêng'}
                    to={productDetailPath(item.slug)}
                    className="sig-tour-card"
                    dataFlipId={item.id}
                    onPointerMove={(e) => handleCardPointerMove(item, imgUrl, hasError, e)}
                    onPointerLeave={(e) => handleCardPointerLeave(item, e)}
                    childrenInMedia={<span className="sig-card-glare" aria-hidden="true" />}
                  />
                );
              })
            )}
          </div>

          {/* S03 — Universal Depth-Map & Studio Lighting Overlay (strictly ONE renderer: WebGL or zero-Three.js Canvas 2D) */}
          {isInteractive && isSectionVisible && sigRenderer.rendererKind === RENDERER_KINDS.WEBGL && (
            <Suspense fallback={null}>
              <SignaturePhotoWebGL
                activeCard={activeCard}
                pointerRef={pointerRef}
                isSectionVisible={isSectionVisible}
                prefersReducedMotion={prefersReducedMotion}
                savedProgressRef={sigRenderer.savedProgressRef}
                onFailover={sigRenderer.reportFailover}
                onRestored={sigRenderer.reportRestored}
              />
            </Suspense>
          )}
          {isInteractive && isSectionVisible && sigRenderer.rendererKind === RENDERER_KINDS.CANVAS_2D && (
            <Suspense fallback={null}>
              <SignaturePhotoCanvas2D
                activeCard={activeCard}
                pointerRef={pointerRef}
                isSectionVisible={isSectionVisible}
                prefersReducedMotion={prefersReducedMotion}
                savedProgressRef={sigRenderer.savedProgressRef}
              />
            </Suspense>
          )}
        </div>
      </div>
    </section>
  );
};

export default SignatureJourneys;
