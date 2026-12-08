import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Star,
  MapPin,
  Check,
  Bed,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  X,
  Plus,
} from 'lucide-react';
import { useTripBuilder } from '../../context/TripBuilderContext';
import { useLanguage } from '../../../../context/LanguageContext';
import { getLenis } from '../../../../utils/lenisManager';
import { formatKrwAmount } from '../../../commerce/pricing/priceFormatter';
import { catalogPaths, useCatalog } from '../../../../pages/Marketplace/catalogClient';
import { mediaUrl } from '../../../../pages/Marketplace/marketplaceData';
import { marketplaceEnabled, marketplacePath, productDetailPath } from '../../../../pages/Marketplace/paths';
import { useProtectedAccommodationPreviewCard } from '../../../commerce/product-detail/accommodation/useProtectedAccommodationPreviewCard';
import { useDaNangPreviewStays } from '../DaNang/Commerce/DaNangCommerceHost.jsx';
import { approvedPreviewMedia } from '../../../../pages/Marketplace/approvedCatalogPreview.js';
import './Accommodation3DScene.css';

gsap.registerPlugin(ScrollTrigger);

function normalizeHotelKey(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

function matchesHotelName(staticName, catalogNames) {
  const staticKey = normalizeHotelKey(staticName);
  return staticKey && catalogNames.some(name => {
    const key = normalizeHotelKey(name);
    return key && (staticKey.includes(key.slice(0, 12)) || key.includes(staticKey.slice(0, 12)));
  });
}

const Accommodation3DScene = ({ accommodationData, destinationId = 'da-nang' }) => {
  const containerRef = useRef(null);
  const heroFrameRef = useRef(null);
  const contentRef = useRef(null);
  const kickerRef = useRef(null);
  const titleLinesRef = useRef([]);
  const subtitleRef = useRef(null);
  const tabsWrapRef = useRef(null);
  const tabButtonsRef = useRef({});
  const indicatorRef = useRef(null);
  const showcaseStageRef = useRef(null);
  const leftColRef = useRef(null);
  const rightColRef = useRef(null);
  const filmstripRef = useRef(null);
  const cardShineRef = useRef(null);
  const canvasRef = useRef(null);
  const exploreBtnRef = useRef(null);
  const modalCloseBtnRef = useRef(null);

  const [activeCategory, setActiveCategory] = useState('all');
  const [activePropertyIndex, setActivePropertyIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);
  const toastTimeoutRef = useRef(null);

  const { tripState, preselectService } = useTripBuilder();
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';

  // Preserve Shared Catalog data inside Accommodation Showcase (eliminates duplicate section)
  const catalogReq = useCatalog(
    marketplaceEnabled && destinationId
      ? catalogPaths.featured({
          placement: 'destination',
          destination: destinationId,
          category: 'accommodation',
          limit: 12,
        })
      : null
  );
  const previewCard = useProtectedAccommodationPreviewCard({ destination: destinationId });
  const previewStays = useDaNangPreviewStays();

  const categories = useMemo(
    () => [
      { id: 'all', label: accommodationData?.allLabel || (isKorean ? '전체' : 'Tất cả') },
      ...(accommodationData?.categories || []),
    ],
    [accommodationData?.allLabel, accommodationData?.categories, isKorean]
  );

  const items = useMemo(() => {
    const staticItems = accommodationData?.items || [];
    const published = (catalogReq.data?.items ?? []).filter((p) => p.salesStatus === 'closed');
    const sharedProducts = [...new Map(
      [...published, ...previewStays].map(item => [item.id, item])
    ).values()];
    if (previewCard && !sharedProducts.some(item => item.id === previewCard.id)) sharedProducts.unshift(previewCard);

    if (!sharedProducts.length) return staticItems;

    const firstCategoryId = accommodationData?.categories?.[0]?.id || 'beachfront';
    const mappedShared = sharedProducts.map((product) => {
      const name = product.name?.[locale] || product.name?.vi || product.name?.ko || '';
      const matchedStatic = staticItems.find(item =>
        matchesHotelName(item.name, Object.values(product.name ?? {})));
      return {
        id: product.id,
        name,
        category: matchedStatic?.category || firstCategoryId,
        illustrative: product.illustrative,
        stars: product.illustrative ? null : matchedStatic?.stars || 5,
        location: product.illustrative ? null : matchedStatic?.location || (isKorean ? '다낭 · 논느억 해변' : 'Đà Nẵng · Non Nước'),
        image: approvedPreviewMedia(product.previewHref && product.cover?.url)
          || mediaUrl(product.cover?.url) || matchedStatic?.image || '',
        summary: product.summary?.[locale] || matchedStatic?.summary || '',
        highlights: product.illustrative
          ? (product.content ?? []).filter(item => item.kind === 'highlight').map(item => item.body?.[locale]).filter(Boolean)
          : matchedStatic?.highlights || [],
        startingPrice: null,
        detailPath: product.previewHref
          ? `${product.previewHref}?lang=${locale}`
          : productDetailPath(product.slug),
        fromSharedCatalog: true,
      };
    });

    const sharedNames = sharedProducts.flatMap(product => Object.values(product.name ?? {}));
    const remainingStatic = staticItems.filter(item => !matchesHotelName(item.name, sharedNames));

    return [...mappedShared, ...remainingStatic];
  }, [accommodationData?.items, accommodationData?.categories, catalogReq.data, previewCard, previewStays, locale, isKorean]);

  const filteredItems = useMemo(() => {
    if (activeCategory === 'all') return items;
    return items.filter((item) => item.category === activeCategory);
  }, [items, activeCategory]);

  const safeIndex = Math.min(Math.max(activePropertyIndex, 0), Math.max(filteredItems.length - 1, 0));
  const activeProperty = filteredItems[safeIndex] || items[0] || {};

  const isPropertyChosen = useCallback(
    (property) =>
      Boolean(
        property?.id &&
          (tripState.accommodationPropertyId
            ? tripState.accommodationPropertyId === property.id
            : tripState.accommodationName && tripState.accommodationName === property.name)
      ),
    [tripState.accommodationPropertyId, tripState.accommodationName]
  );

  const isChosen = isPropertyChosen(activeProperty);

  const defaultImage =
    items[0]?.image ||
    'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1600&q=85';

  const rawTitle = accommodationData?.title || 'Stay Somewhere Extraordinary.';
  const titleLines = typeof rawTitle === 'string' ? rawTitle.split('\n') : [rawTitle];
  const subtitleText =
    accommodationData?.subtitle ||
    accommodationData?.description ||
    (isKorean
      ? '다낭의 해안선과 도심을 아우르는 엄선된 프리미엄 리조트 & 호텔 컬렉션.'
      : 'Những khu nghỉ dưỡng biển và khách sạn danh tiếng được tuyển chọn tại Đà Nẵng.');

  const formatStarLabel = useCallback(
    (stars) => {
      const count = Number(stars) || 5;
      if (isKorean) {
        return `${count}${accommodationData?.badgeStars || '성급'}`;
      }
      return `${count} ${accommodationData?.badgeStars || 'Sao'}`;
    },
    [isKorean, accommodationData?.badgeStars]
  );

  // Verified price only; otherwise null -> falls back to "Liên hệ báo giá" / "별도 문의"
  const verifiedPriceDisplay = useMemo(() => {
    const rawPrice = activeProperty?.startingPrice;
    if (typeof rawPrice === 'number' && Number.isFinite(rawPrice) && rawPrice > 0) {
      return formatKrwAmount(rawPrice, isKorean ? 'ko' : 'vi');
    }
    return null;
  }, [activeProperty?.startingPrice, isKorean]);

  const featuredAmenities = useMemo(() => {
    if (!Array.isArray(activeProperty?.highlights)) return [];
    return activeProperty.highlights.filter(Boolean).slice(0, 4);
  }, [activeProperty?.highlights]);

  const propertySummary = useMemo(() => {
    return activeProperty?.summary || activeProperty?.idealFor || '';
  }, [activeProperty?.summary, activeProperty?.idealFor]);

  // 1. Preload property images when browser is idle (avoid competing with Hero)
  useEffect(() => {
    const preload = () => {
      items.forEach((item) => {
        if (item.image) {
          const img = new Image();
          img.decoding = 'async';
          img.src = item.image;
        }
      });
    };
    let idleId = null;
    let timerId = null;
    if (typeof window.requestIdleCallback === 'function') {
      idleId = window.requestIdleCallback(preload, { timeout: 1200 });
    } else {
      timerId = setTimeout(preload, 350);
    }
    return () => {
      if (idleId !== null && typeof window.cancelIdleCallback === 'function') {
        window.cancelIdleCallback(idleId);
      }
      if (timerId !== null) clearTimeout(timerId);
    };
  }, [items]);

  // 2. Subtle ambient water shimmer canvas — paused whenever off-screen
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    let animationId = null;
    let time = 0;
    let isVisible = false;

    const resize = () => {
      if (!canvas) return;
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const renderRipples = () => {
      if (!isVisible) {
        animationId = null;
        return;
      }
      time += 0.018;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const grad = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
      grad.addColorStop(0, 'rgba(6, 16, 30, 0.28)');
      grad.addColorStop(1, 'rgba(212, 190, 145, 0.035)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.strokeStyle = 'rgba(212, 190, 145, 0.055)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        for (let x = 0; x < canvas.width; x += 22) {
          const y = canvas.height * 0.54 + Math.sin(x * 0.01 + time + i * 2.1) * (6 + i * 3.5);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      animationId = requestAnimationFrame(renderRipples);
    };

    const start = () => {
      if (!animationId && isVisible) {
        animationId = requestAnimationFrame(renderRipples);
      }
    };

    const stop = () => {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    };

    let observer = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          isVisible = entries.some((entry) => entry.isIntersecting);
          if (isVisible) start();
          else stop();
        },
        { rootMargin: '200px 0px', threshold: 0 },
      );
      observer.observe(canvas);
    } else {
      isVisible = true;
      start();
    }

    return () => {
      if (observer) observer.disconnect();
      stop();
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animationId);
    };
  }, []);

  // 3. Animated category underline indicator
  const updateTabIndicator = useCallback(() => {
    const btn = tabButtonsRef.current[activeCategory];
    const indicator = indicatorRef.current;
    if (btn && indicator) {
      indicator.style.transform = `translateX(${btn.offsetLeft}px)`;
      indicator.style.width = `${btn.offsetWidth}px`;
    }
  }, [activeCategory]);

  useEffect(() => {
    updateTabIndicator();
    window.addEventListener('resize', updateTabIndicator);
    return () => window.removeEventListener('resize', updateTabIndicator);
  }, [updateTabIndicator, isKorean]);

  // 4. GSAP Pinned Cinematic Entrance Timeline (Preserved)
  useEffect(() => {
    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: '(min-width: 993px) and (min-height: 620px)',
        reduceMotion: '(prefers-reduced-motion: reduce)',
      },
      (context) => {
        const { isDesktop, reduceMotion } = context.conditions;
        if (reduceMotion || !isDesktop) return;

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: containerRef.current,
            start: 'top top',
            end: '+=220%',
            pin: true,
            scrub: 1.1,
            anticipatePin: 1,
          },
        });

        if (heroFrameRef.current) {
          tl.fromTo(
            heroFrameRef.current,
            { clipPath: 'inset(5% 3.5% 5% 3.5% round 20px)', scale: 1.05 },
            { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1.0, ease: 'power2.inOut', duration: 0.25 },
            0
          );
        }

        if (kickerRef.current) {
          tl.fromTo(
            kickerRef.current,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, ease: 'power2.out', duration: 0.15 },
            0.05
          );
        }

        const titleEls = titleLinesRef.current.filter(Boolean);
        if (titleEls.length > 0) {
          tl.fromTo(
            titleEls,
            { yPercent: 108 },
            { yPercent: 0, stagger: 0.05, ease: 'power3.out', duration: 0.2 },
            0.08
          );
        }

        if (subtitleRef.current) {
          tl.fromTo(
            subtitleRef.current,
            { opacity: 0, y: 14 },
            { opacity: 1, y: 0, ease: 'power2.out', duration: 0.15 },
            0.14
          );
        }

        if (tabsWrapRef.current) {
          tl.fromTo(
            tabsWrapRef.current,
            { opacity: 0, y: 12 },
            { opacity: 1, y: 0, ease: 'power2.out', duration: 0.15 },
            0.18
          );
        }

        if (leftColRef.current) {
          tl.fromTo(
            leftColRef.current,
            { opacity: 0, x: -28 },
            { opacity: 1, x: 0, ease: 'power2.out', duration: 0.32 },
            0.22
          );
        }

        if (rightColRef.current) {
          tl.fromTo(
            rightColRef.current,
            { opacity: 0, x: 28 },
            { opacity: 1, x: 0, ease: 'power2.out', duration: 0.32 },
            0.26
          );
        }

        if (filmstripRef.current) {
          tl.fromTo(
            filmstripRef.current,
            { opacity: 0, y: 18 },
            { opacity: 1, y: 0, ease: 'power2.out', duration: 0.26 },
            0.3
          );
        }
      },
      containerRef
    );

    return () => mm.revert();
  }, []);

  // 5. Category & Filmstrip Navigation
  const handleCategoryChange = (catId) => {
    if (catId === activeCategory || isTransitioning) return;
    setIsTransitioning(true);

    const stageEl = showcaseStageRef.current;
    if (stageEl) {
      gsap.to(stageEl, {
        opacity: 0.45,
        duration: 0.16,
        ease: 'power2.in',
        onComplete: () => {
          setActiveCategory(catId);
          setActivePropertyIndex(0);
          gsap.to(stageEl, {
            opacity: 1,
            duration: 0.26,
            ease: 'power2.out',
            onComplete: () => setIsTransitioning(false),
          });
        },
      });
    } else {
      setActiveCategory(catId);
      setActivePropertyIndex(0);
      setIsTransitioning(false);
    }
  };

  const handlePropertySelect = (index) => {
    if (index === safeIndex || isTransitioning) return;
    setIsTransitioning(true);
    const stageEl = showcaseStageRef.current;
    if (stageEl) {
      gsap.to(stageEl, {
        opacity: 0.55,
        duration: 0.14,
        ease: 'power2.in',
        onComplete: () => {
          setActivePropertyIndex(index);
          gsap.to(stageEl, {
            opacity: 1,
            duration: 0.24,
            ease: 'power2.out',
            onComplete: () => setIsTransitioning(false),
          });
        },
      });
    } else {
      setActivePropertyIndex(index);
      setIsTransitioning(false);
    }
  };

  const handlePrevProperty = () => {
    if (filteredItems.length <= 1) return;
    const nextIdx = (safeIndex - 1 + filteredItems.length) % filteredItems.length;
    handlePropertySelect(nextIdx);
  };

  const handleNextProperty = () => {
    if (filteredItems.length <= 1) return;
    const nextIdx = (safeIndex + 1) % filteredItems.length;
    handlePropertySelect(nextIdx);
  };

  const handleThumbnailKeyDown = (e, index) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handlePropertySelect(index);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      handleNextProperty();
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      handlePrevProperty();
    }
  };

  // 6. Soft Champagne Specular Hover Shine
  const handleHeroMouseMove = (e) => {
    const shine = cardShineRef.current;
    if (!shine) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    shine.style.background = `radial-gradient(circle 260px at ${x}px ${y}px, rgba(212, 190, 145, 0.14), transparent 72%)`;
    shine.style.opacity = '1';
  };

  const handleHeroMouseLeave = () => {
    if (cardShineRef.current) {
      cardShineRef.current.style.opacity = '0';
    }
  };

  // 7. Trip Builder Selection (Preserves stable property ID)
  const handleToggleTripSelection = () => {
    if (!activeProperty?.id || activeProperty.illustrative) return;
    preselectService('accommodation', activeProperty, false);
  };

  // 8. Streamlined Modal & Lenis Scroll Lock
  const handleOpenDetailModal = useCallback(() => {
    setIsDetailModalOpen(true);
    document.body.style.overflow = 'hidden';
    getLenis()?.stop();
    setTimeout(() => {
      modalCloseBtnRef.current?.focus();
    }, 30);
  }, []);

  const handleCloseDetailModal = useCallback(() => {
    setIsDetailModalOpen(false);
    document.body.style.overflow = '';
    getLenis()?.start();
    exploreBtnRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!isDetailModalOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleCloseDetailModal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isDetailModalOpen, handleCloseDetailModal]);

  const handleShowToast = (msg) => {
    if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    setToastMessage(msg);
    toastTimeoutRef.current = setTimeout(() => {
      setToastMessage(null);
    }, 3400);
  };

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      getLenis()?.start();
      if (toastTimeoutRef.current) clearTimeout(toastTimeoutRef.current);
    };
  }, []);

  const priceStatusText =
    verifiedPriceDisplay ||
    accommodationData?.quoteRequiredBadge ||
    (isKorean ? '별도 문의' : 'Liên hệ báo giá');

  const modalPortal =
    isDetailModalOpen && typeof document !== 'undefined'
      ? createPortal(
          <div
            className="acc-modal-portal-overlay"
            onClick={handleCloseDetailModal}
            role="dialog"
            aria-modal="true"
            aria-labelledby="acc-modal-title"
          >
            <div
              className="acc-modal-dialog"
              onClick={(e) => e.stopPropagation()}
              data-lenis-prevent
            >
              {/* Clean Visual Header without clipping */}
              <div className="acc-modal-media">
                <img
                  src={activeProperty?.image || defaultImage}
                  alt={activeProperty?.name || ''}
                  className="acc-modal-media-img"
                />
                <div className="acc-modal-media-scrim" />
                <button
                  type="button"
                  ref={modalCloseBtnRef}
                  className="acc-modal-close-btn"
                  onClick={handleCloseDetailModal}
                  aria-label={accommodationData?.modalClose || (isKorean ? '닫기' : 'Đóng')}
                >
                  <X size={18} />
                </button>
              </div>

              {/* Scrollable Editorial Body */}
              <div className="acc-modal-scroll" data-lenis-prevent>
                <div className="acc-modal-eyebrow">
                  <span className="acc-modal-stars">
                    {!activeProperty?.illustrative && <Star size={12} fill="#D4BE91" color="#D4BE91" />}
                    <span>{activeProperty?.illustrative
                      ? (isKorean ? '상품 예시' : 'Sản phẩm minh họa')
                      : formatStarLabel(activeProperty?.stars)}</span>
                  </span>
                  {activeProperty?.location && (
                    <>
                      <span className="acc-meta-dot" aria-hidden="true">·</span>
                      <span className="acc-modal-location">
                        <MapPin size={12} />
                        <span>{activeProperty.location}</span>
                      </span>
                    </>
                  )}
                </div>

                <h3 id="acc-modal-title" className="acc-modal-title">
                  {activeProperty?.name}
                </h3>

                {propertySummary && <p className="acc-modal-summary">{propertySummary}</p>}

                {activeProperty?.idealFor && activeProperty?.summary && (
                  <p className="acc-modal-ideal">
                    <span className="acc-modal-ideal-label">
                      {accommodationData?.modalIdealForLabel || (isKorean ? '추천 여행객' : 'Phù hợp cho')}:
                    </span>{' '}
                    <span>{activeProperty.idealFor}</span>
                  </p>
                )}

                {featuredAmenities.length > 0 && (
                  <div className="acc-modal-amenities-section">
                    <h4 className="acc-modal-section-label">
                      {accommodationData?.badgeHighlights ||
                        (isKorean ? '주요 특징 및 편의시설' : 'Tiện nghi nổi bật')}
                    </h4>
                    <ul className="acc-modal-amenities-list">
                      {featuredAmenities.map((item, idx) => (
                        <li key={idx} className="acc-modal-amenity-item">
                          <Check size={14} className="acc-modal-check" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {!activeProperty?.illustrative && <div className="acc-modal-rate-row">
                  <span className="acc-modal-rate-label">
                    {accommodationData?.startingPriceLabel || (isKorean ? '요금 안내' : 'Mức giá')}
                  </span>
                  <span className="acc-modal-rate-value">{priceStatusText}</span>
                </div>}
              </div>

              {/* Streamlined Footer */}
              <div className="acc-modal-footer">
                <button
                  type="button"
                  className="acc-modal-secondary-btn"
                  onClick={handleCloseDetailModal}
                >
                  {accommodationData?.modalClose || (isKorean ? '닫기' : 'Đóng')}
                </button>
                {!activeProperty?.illustrative && <button
                  type="button"
                  className={`acc-modal-primary-btn ${isChosen ? 'is-chosen' : ''}`}
                  onClick={() => {
                    handleToggleTripSelection();
                    handleCloseDetailModal();
                  }}
                >
                  {isChosen ? (
                    <>
                      <Check size={15} />
                      <span>
                        {accommodationData?.btnChosen ||
                          (isKorean ? '일정에 담김' : 'Đã lưu vào lịch trình')}
                      </span>
                    </>
                  ) : (
                    <>
                      <Plus size={15} />
                      <span>
                        {accommodationData?.modalSelectThis ||
                          (isKorean ? '일정에 담기' : 'Thêm vào lịch trình')}
                      </span>
                    </>
                  )}
                </button>}
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  const toastPortal =
    toastMessage && typeof document !== 'undefined'
      ? createPortal(
          <div className="acc-toast-portal" role="status" onClick={() => setToastMessage(null)}>
            <span>{toastMessage}</span>
            <button
              type="button"
              className="acc-toast-close"
              onClick={() => setToastMessage(null)}
              aria-label={accommodationData?.modalClose || (isKorean ? '닫기' : 'Đóng')}
            >
              <X size={13} />
            </button>
          </div>,
          document.body
        )
      : null;

  return (
    <section className="acc-3d-section" ref={containerRef} id="accommodation">
      {/* Cinematic Property Background Crossfade (Preserved) */}
      <div className="acc-hero-bg-frame" ref={heroFrameRef}>
        <div
          className="acc-bg-layer acc-bg-active"
          style={{ backgroundImage: `url(${activeProperty?.image || defaultImage})` }}
        />
        <canvas className="acc-water-canvas" ref={canvasRef} />
        <div className="acc-3d-gradient" />
      </div>

      {/* Main Content */}
      <div className="dest-container acc-3d-hero-content" ref={contentRef}>
        <header className="acc-3d-hero-header">
          <div className="acc-kicker-mask">
            <span className="dest-kicker acc-kicker" ref={kickerRef}>
              <Bed size={14} className="acc-kicker-icon" />
              <span>{accommodationData?.kicker || 'CURATED STAYS'}</span>
            </span>
          </div>

          <h2 className="acc-3d-title">
            {titleLines.map((line, idx) => (
              <span key={idx} className="acc-title-line-mask">
                <span
                  className="acc-title-line"
                  ref={(el) => (titleLinesRef.current[idx] = el)}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>

          <p className="acc-3d-sub" ref={subtitleRef}>
            {subtitleText}
          </p>
        </header>

        {/* Category Filter Bar + View All */}
        <div className="acc-tabs-wrapper" ref={tabsWrapRef}>
          <div className="acc-3d-tabs">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                ref={(el) => (tabButtonsRef.current[cat.id] = el)}
                className={`acc-tab-btn ${activeCategory === cat.id ? 'acc-tab-btn-active' : ''}`}
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.label}
              </button>
            ))}
            <span className="acc-tab-indicator" ref={indicatorRef} />
          </div>

          {marketplaceEnabled ? (
            <Link
              to={`${marketplacePath}?category=accommodation${destinationId ? `&destination=${encodeURIComponent(destinationId)}` : ''}`}
              className="acc-view-all-header-btn"
            >
              <span>
                {accommodationData?.btnViewAll ||
                  (isKorean ? '다낭 숙소 전체 보기' : 'Xem tất cả lưu trú Đà Nẵng')}{' '}
                ({items.length})
              </span>
              <ArrowUpRight size={14} className="acc-view-all-icon" />
            </Link>
          ) : (
            <button
              type="button"
              className="acc-view-all-header-btn"
              onClick={() =>
                handleShowToast(
                  accommodationData?.toastViewAll ||
                    (isKorean
                      ? '다낭 전체 숙소 탐색 화면은 다음 단계에서 제공됩니다.'
                      : 'Danh mục toàn bộ lưu trú Đà Nẵng sẽ được mở ở giai đoạn tiếp theo.')
                )
              }
            >
              <span>
                {accommodationData?.btnViewAll ||
                  (isKorean ? '다낭 숙소 전체 보기' : 'Xem tất cả lưu trú Đà Nẵng')}{' '}
                ({items.length})
              </span>
              <ArrowUpRight size={14} className="acc-view-all-icon" />
            </button>
          )}
        </div>

        {/* Luxury Editorial Showcase Stage */}
        <div className="acc-featured-stage" ref={showcaseStageRef}>
          {/* Left: Unobstructed Resort Photography */}
          <div className="acc-stage-visual-col" ref={leftColRef}>
            <div
              className="acc-hero-frame"
              onMouseMove={handleHeroMouseMove}
              onMouseLeave={handleHeroMouseLeave}
            >
              <img
                src={activeProperty?.image || defaultImage}
                alt={activeProperty?.name || 'Resort'}
                className="acc-hero-img"
                loading="lazy"
              />
              <div className="acc-hero-img-scrim" />

              {isChosen && (
                <div className="acc-hero-chosen-pill">
                  <Check size={12} />
                  <span>
                    {accommodationData?.badgeChosen ||
                      (isKorean ? '일정에 담김' : 'Đã lưu vào lịch trình')}
                  </span>
                </div>
              )}

              <div className="acc-hero-specular-shine" ref={cardShineRef} aria-hidden="true" />
            </div>
          </div>

          {/* Right: Open Luxury Editorial Column (No blue card box) */}
          <div className="acc-stage-editorial-col" ref={rightColRef}>
            <div className="acc-editorial-eyebrow">
              <span className="acc-editorial-stars">
                {!activeProperty?.illustrative && <Star size={12} fill="#D4BE91" color="#D4BE91" />}
                <span>{activeProperty?.illustrative
                  ? (isKorean ? '상품 예시' : 'Sản phẩm minh họa')
                  : formatStarLabel(activeProperty?.stars)}</span>
              </span>
              {activeProperty?.location && (
                <>
                  <span className="acc-meta-dot" aria-hidden="true">·</span>
                  <span className="acc-editorial-loc">
                    <MapPin size={12} className="acc-loc-icon" />
                    <span>{activeProperty.location}</span>
                  </span>
                </>
              )}
            </div>

            <h3 className="acc-editorial-title">{activeProperty?.name}</h3>

            {propertySummary && <p className="acc-editorial-summary">{propertySummary}</p>}

            {featuredAmenities.length > 0 && (
              <ul className="acc-editorial-amenities">
                {featuredAmenities.map((hl, i) => (
                  <li key={i} className="acc-editorial-amenity-item">
                    <span className="acc-amenity-bullet" aria-hidden="true" />
                    <span>{hl}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="acc-editorial-footer">
              {!activeProperty?.illustrative && <div className="acc-editorial-rate-line">
                <span className="acc-rate-label">
                  {accommodationData?.startingPriceLabel || (isKorean ? '요금 안내' : 'Mức giá')}
                </span>
                <span className="acc-rate-value">{priceStatusText}</span>
              </div>}

              <div className="acc-cta-row">
                {/* Primary CTA: Live Shared Catalog PDP Link OR Quick Detail Modal */}
                {activeProperty?.detailPath ? (
                  <Link
                    to={activeProperty.detailPath}
                    ref={exploreBtnRef}
                    className="acc-btn-primary-explore"
                  >
                    <span>
                      {accommodationData?.btnExplore ||
                        (isKorean ? '숙소 살펴보기' : 'Khám phá khách sạn')}
                    </span>
                    <ArrowUpRight size={15} className="acc-btn-arrow" />
                  </Link>
                ) : (
                  <button
                    type="button"
                    ref={exploreBtnRef}
                    className="acc-btn-primary-explore"
                    onClick={handleOpenDetailModal}
                  >
                    <span>
                      {accommodationData?.btnExplore ||
                        (isKorean ? '숙소 살펴보기' : 'Khám phá khách sạn')}
                    </span>
                    <ArrowUpRight size={15} className="acc-btn-arrow" />
                  </button>
                )}

                {/* Secondary Action: Save to Trip Builder */}
                {!activeProperty?.illustrative && <button
                  type="button"
                  className={`acc-btn-secondary-trip ${isChosen ? 'is-chosen' : ''}`}
                  onClick={handleToggleTripSelection}
                >
                  {isChosen ? (
                    <>
                      <Check size={14} />
                      <span>
                        {accommodationData?.btnChosen ||
                          (isKorean ? '일정에 담김' : 'Đã lưu vào lịch trình')}
                      </span>
                    </>
                  ) : (
                    <>
                      <Plus size={14} />
                      <span>
                        {accommodationData?.btnSelect ||
                          (isKorean ? '일정에 담기' : 'Thêm vào lịch trình')}
                      </span>
                    </>
                  )}
                </button>}
              </div>
            </div>
          </div>

          {/* Bottom Full-Width Filmstrip with Larger Thumbnails, Hotel Name & Active Indicator */}
          <div className="acc-filmstrip-bar" ref={filmstripRef} aria-label="Resort filmstrip">
            <div className="acc-filmstrip-header">
              <span className="acc-filmstrip-counter">
                <strong>{String(safeIndex + 1).padStart(2, '0')}</strong>
                <span> / {String(filteredItems.length).padStart(2, '0')}</span>
              </span>
              <div className="acc-filmstrip-arrows">
                <button
                  type="button"
                  className="acc-nav-arrow-btn"
                  onClick={handlePrevProperty}
                  aria-label={isKorean ? '이전 숙소' : 'Khách sạn trước'}
                  disabled={filteredItems.length <= 1}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  type="button"
                  className="acc-nav-arrow-btn"
                  onClick={handleNextProperty}
                  aria-label={isKorean ? '다음 숙소' : 'Khách sạn tiếp theo'}
                  disabled={filteredItems.length <= 1}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="acc-filmstrip-track" role="tablist">
              {filteredItems.map((item, idx) => {
                const isActive = idx === safeIndex;
                const itemChosen = isPropertyChosen(item);

                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    tabIndex={0}
                    className={`acc-filmstrip-card ${isActive ? 'is-active' : ''} ${
                      itemChosen ? 'is-chosen' : ''
                    }`}
                    onClick={() => handlePropertySelect(idx)}
                    onKeyDown={(e) => handleThumbnailKeyDown(e, idx)}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="acc-filmstrip-img"
                      loading="lazy"
                    />
                    <div className="acc-filmstrip-scrim" />
                    <span className="acc-filmstrip-index">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    {itemChosen && (
                      <span
                        className="acc-filmstrip-chosen-dot"
                        title={
                          accommodationData?.badgeChosen ||
                          (isKorean ? '일정에 담김' : 'Đã lưu vào lịch trình')
                        }
                      />
                    )}
                    <span className="acc-filmstrip-name">{item.name}</span>
                    <span className="acc-filmstrip-active-bar" aria-hidden="true" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {modalPortal}
      {toastPortal}
    </section>
  );
};

export default Accommodation3DScene;
