import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, MapPin } from 'lucide-react';
import {
  VIETNAM_REGIONS,
  getDestinationsByRegion,
} from '../../../../data/vietnamDestinations';
import { useLanguage } from '../../../../context/LanguageContext';
import './DestinationNavigation.css';

/**
 * Super EZ Tour — PA3 Cinematic Destination Collection
 * Horizontal Cinematic Carousel | Expanding Active Portrait Card | 10 Vietnam Destinations
 */
const DestinationNavigation = ({ onOpenQuoteModal }) => {
  const [selectedRegion, setSelectedRegion] = useState('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [failedImages, setFailedImages] = useState(() => new Set());
  const [isDragging, setIsDragging] = useState(false);

  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const dragState = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  const navigate = useNavigate();
  const { t, isKorean, siteMedia={} } = useLanguage();

  const filteredDestinations = getDestinationsByRegion(selectedRegion);
  const totalCount = filteredDestinations.length;
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, totalCount - 1));

  const scrollCardIntoView = useCallback((index, behavior = 'smooth') => {
    const track = trackRef.current;
    const card = cardRefs.current[index];
    if (!track || !card) return;
    const reduced = typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const trackRect = track.getBoundingClientRect();
    const cardRect = card.getBoundingClientRect();
    const targetLeft = track.scrollLeft + (cardRect.left - trackRect.left) - Math.max(0, (trackRect.width - cardRect.width) / 2);
    track.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reduced ? 'auto' : behavior,
    });
  }, []);

  useEffect(() => {
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [selectedRegion]);

  const handleImageError = (destId) => {
    setFailedImages((prev) => {
      if (prev.has(destId)) return prev;
      const next = new Set(prev);
      next.add(destId);
      return next;
    });
  };

  const navigateToDestination = (dest) => {
    const isPublished = dest.experienceStatus === 'published' || (dest.id === 'da-nang' && dest.isAvailable);
    if (isPublished && dest.route) {
      navigate(dest.route);
    } else if (onOpenQuoteModal) {
      onOpenQuoteModal({
        source: 'destination-card',
        destinationId: dest.id,
      });
    }
  };

  const handleSelectIndex = (index, shouldScroll = true) => {
    const clamped = Math.max(0, Math.min(totalCount - 1, index));
    setActiveIndex(clamped);
    if (shouldScroll) {
      requestAnimationFrame(() => scrollCardIntoView(clamped));
    }
  };

  const handlePrev = () => {
    const next = safeActiveIndex > 0 ? safeActiveIndex - 1 : totalCount - 1;
    handleSelectIndex(next, true);
  };

  const handleNext = () => {
    const next = safeActiveIndex < totalCount - 1 ? safeActiveIndex + 1 : 0;
    handleSelectIndex(next, true);
  };

  const handleViewAll = () => {
    setSelectedRegion('all');
    setActiveIndex(0);
    if (trackRef.current) {
      trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  // Horizontal pointer drag support on desktop
  const handlePointerDown = (e) => {
    if (e.pointerType === 'touch' || e.button !== 0 || !trackRef.current) return;
    if (e.target.closest('button, a')) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      scrollLeft: trackRef.current.scrollLeft,
      moved: false,
    };
  };

  const handlePointerMove = (e) => {
    if (!dragState.current.active || !trackRef.current) return;
    const delta = e.clientX - dragState.current.startX;
    if (Math.abs(delta) > 6) {
      dragState.current.moved = true;
      setIsDragging(true);
      trackRef.current.scrollLeft = dragState.current.scrollLeft - delta;
    }
  };

  const handlePointerEnd = () => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    setTimeout(() => setIsDragging(false), 60);
  };

  const handleCardClick = (dest, idx) => {
    if (dragState.current.moved) {
      dragState.current.moved = false;
      return;
    }
    if (idx !== safeActiveIndex) {
      handleSelectIndex(idx, true);
      return;
    }
    navigateToDestination(dest);
  };

  return (
    <section
      id="destinations"
      className="cinematic-dest-section"
      aria-label={isKorean ? '베트남 여행지 컬렉션' : 'Khám phá điểm đến Việt Nam'}
    >
      <div className="cinematic-dest-container">
        {/* 01. Editorial Header */}
        <div className="cinematic-dest-header">
          <div className="cinematic-dest-header-left">
            <span className="cinematic-dest-eyebrow">EXPLORE VIETNAM</span>
            <h2 className="cinematic-dest-title">
              {t('home.destinationStrip.title', isKorean ? '베트남 여행지 둘러보기' : 'Khám phá điểm đến')}
            </h2>
          </div>

          <div className="cinematic-dest-header-right">
            <button
              type="button"
              className="cinematic-dest-viewall"
              onClick={handleViewAll}
            >
              <span>
                {t('home.destinationStrip.viewAll', isKorean ? '전체 여행지 10곳 보기' : 'Xem tất cả 10 điểm đến')}
              </span>
              <ArrowRight size={15} className="cinematic-dest-arrow" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 02. Region Filter Tabs + Desktop Controls */}
        <div className="cinematic-dest-toolbar">
          <div
            className="cinematic-region-tabs"
            role="tablist"
            aria-label={isKorean ? '권역별 여행지 필터' : 'Lọc điểm đến theo vùng miền'}
          >
            {VIETNAM_REGIONS.map((region) => {
              const isActive = selectedRegion === region.id;
              const regionLabel = isKorean ? region.nameKr : region.nameVi;
              return (
                <button
                  key={region.id}
                  type="button"
                  role="tab"
                  id={`region-tab-${region.id}`}
                  aria-selected={isActive}
                  aria-controls="destinations-carousel"
                  className={`cinematic-region-tab ${isActive ? 'is-active' : ''}`}
                  onClick={() => setSelectedRegion(region.id)}
                >
                  <span>{regionLabel}</span>
                  {isActive && <span className="cinematic-tab-bar" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          <div className="cinematic-dest-controls">
            <span className="cinematic-dest-counter" aria-live="polite">
              <strong>{String(safeActiveIndex + 1).padStart(2, '0')}</strong>
              <span className="counter-sep">/</span>
              <span>{String(totalCount).padStart(2, '0')}</span>
            </span>
            <div className="cinematic-nav-arrows">
              <button
                type="button"
                className="cinematic-arrow-btn"
                onClick={handlePrev}
                aria-label={isKorean ? '이전 여행지' : 'Điểm đến trước'}
              >
                <ChevronLeft size={18} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="cinematic-arrow-btn"
                onClick={handleNext}
                aria-label={isKorean ? '다음 여행지' : 'Điểm đến tiếp theo'}
              >
                <ChevronRight size={18} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* 03. Horizontal Cinematic Carousel */}
        <div
          id="destinations-carousel"
          ref={trackRef}
          className={`cinematic-dest-track ${isDragging ? 'is-dragging' : ''}`}
          role="region"
          aria-roledescription="carousel"
          aria-label={isKorean ? '베트남 10대 여행지' : '10 điểm đến Việt Nam'}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerEnd}
          onPointerLeave={handlePointerEnd}
        >
          {filteredDestinations.map((dest, idx) => {
            const isActive = idx === safeActiveIndex;
            const displayName = isKorean ? dest.nameKr : (dest.nameVi || dest.name);
            const description = isKorean
              ? (dest.stripDescKr || dest.tagline)
              : (dest.stripDescVi || dest.taglineVi || dest.tagline);
            const hasError = failedImages.has(dest.id);

            return (
              <article
                key={dest.id}
                ref={(el) => { cardRefs.current[idx] = el; }}
                className={`cinematic-dest-card ${isActive ? 'is-active' : ''}`}
                onMouseEnter={() => {
                  if (typeof window !== 'undefined' && window.matchMedia?.('(hover: hover)').matches) {
                    setActiveIndex(idx);
                  }
                }}
                onFocus={() => setActiveIndex(idx)}
                onPointerDown={(e) => {
                  if (e.pointerType === 'touch' && !isActive) {
                    setActiveIndex(idx);
                  }
                }}
                onClick={() => handleCardClick(dest, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardClick(dest, idx);
                  } else if (e.key === 'ArrowRight') {
                    e.preventDefault();
                    handleNext();
                  } else if (e.key === 'ArrowLeft') {
                    e.preventDefault();
                    handlePrev();
                  }
                }}
                tabIndex={0}
                role="button"
                aria-expanded={isActive}
                aria-label={displayName}
              >
                <div className="cinematic-card-media">
                  {!hasError ? (
                    <img
                      src={siteMedia['destination:'+dest.id]||dest.image}
                      alt={`${displayName} - Super EZ Tour`}
                      loading={idx < 5 ? 'eager' : 'lazy'}
                      draggable={false}
                      className="cinematic-card-img"
                      onError={() => handleImageError(dest.id)}
                      style={{ objectPosition: dest.objectPosition || 'center center' }}
                    />
                  ) : (
                    <div className="cinematic-card-fallback">
                      <MapPin size={24} aria-hidden="true" />
                      <span>{displayName}</span>
                    </div>
                  )}
                  <div className="cinematic-card-scrim" aria-hidden="true" />
                </div>

                <div className="cinematic-card-overlay">
                  <span className="cinematic-card-index">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="cinematic-card-name">{displayName}</h3>

                  {isActive && (
                    <div className="cinematic-card-active-detail">
                      <p className="cinematic-card-desc">{description}</p>
                      <button
                        type="button"
                        className="cinematic-card-cta"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigateToDestination(dest);
                        }}
                      >
                        <span>
                          {t('home.destinationStrip.ctaExplore', isKorean ? '여행지 탐색하기' : 'Khám phá ngay')}
                        </span>
                        <ArrowRight size={15} aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        {/* 04. Position Indicator Bar */}
        <div
          className="cinematic-dest-indicators"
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
                className={`cinematic-indicator-dot ${isActive ? 'is-active' : ''}`}
                onClick={() => handleSelectIndex(idx, true)}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default DestinationNavigation;
