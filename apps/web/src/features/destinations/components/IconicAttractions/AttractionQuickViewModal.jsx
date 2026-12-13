import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { getLenis } from '../../../../utils/lenisManager';
import {
  ATTRACTION_CATEGORIES,
  DA_NANG_ATTRACTIONS_UI,
  resolveAttractionMedia,
} from '../../data/attractions/da-nang.attractions';

/**
 * Super EZ Tour — WEB-UX-13 V3 · Shared Immersive Quick View + Fullscreen Lightbox
 * Used identically by Scene 01 (Iconic Destinations) and Scene 02 (Explore All).
 *
 * Guarantees:
 * - Shared-element origin expansion from clicked spotlight/card
 * - Pauses Lenis + locks background page cleanly while preserving exact scrollY (0px drift on close)
 * - Does NOT close when toggling KO/VI language
 * - Full gallery with thumbnail switcher + fullscreen Lightbox (2× zoom, Prev/Next, swipe, keyboard)
 * - Prev / Next attraction navigation + clickable Related Attractions
 * - Zero commercial pricing, ticket booking, cart, or Trip Builder CTAs
 */

export default function AttractionQuickViewModal({
  attraction = null,
  originRect = null,
  allAttractions = [],
  language = 'ko',
  reducedMotion = false,
  onClose,
  onSelectAttraction,
}) {
  const ui = DA_NANG_ATTRACTIONS_UI[language] || DA_NANG_ATTRACTIONS_UI.ko;
  const backdropRef = useRef(null);
  const dialogRef = useRef(null);
  const scrollBodyRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const hasAnimatedOpenRef = useRef(false);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxZoomed, setLightboxZoomed] = useState(false);
  const touchStartXRef = useRef(null);

  const isOpen = Boolean(attraction);

  // Resolve unique verified media list for active attraction
  const galleryMedia = useMemo(() => {
    if (!attraction) return [];
    const ids = Array.from(
      new Set(
        [attraction.coverMediaId, ...(attraction.galleryMediaIds || [])].filter(
          Boolean
        )
      )
    );
    return ids.map((id) => resolveAttractionMedia(id)).filter(Boolean);
  }, [attraction]);

  // Reset gallery index & scroll modal body to top when switching attraction inside Quick View
  useEffect(() => {
    if (!attraction) return;
    setActivePhotoIdx(0);
    setLightboxOpen(false);
    setLightboxZoomed(false);
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [attraction?.id]);

  // Lock background scroll & preserve exact scrollY while open (0px drift on close)
  useEffect(() => {
    if (!isOpen) return undefined;

    const currentY = window.scrollY || window.pageYOffset || 0;
    savedScrollYRef.current = currentY;

    const lenis = getLenis();
    lenis?.stop?.();

    const prevOverflow = document.body.style.overflow;
    const prevPaddingRight = document.body.style.paddingRight;
    const scrollbarW =
      window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (scrollbarW > 0) {
      document.body.style.paddingRight = `${scrollbarW}px`;
    }

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPaddingRight;
      window.scrollTo(0, savedScrollYRef.current);
      const activeLenis = getLenis();
      if (activeLenis) {
        activeLenis.start();
        if (typeof activeLenis.scrollTo === 'function') {
          activeLenis.scrollTo(savedScrollYRef.current, { immediate: true });
        }
      }
      hasAnimatedOpenRef.current = false;
    };
  }, [isOpen]);

  // Shared-element origin entrance animation (runs once on open)
  useLayoutEffect(() => {
    if (!isOpen || hasAnimatedOpenRef.current) return;
    hasAnimatedOpenRef.current = true;

    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog || reducedMotion) return;

    const targetRect = dialog.getBoundingClientRect();
    let fromX = 0;
    let fromY = 26;
    let fromScale = 0.94;

    if (originRect && targetRect.width > 0 && targetRect.height > 0) {
      const originCx = originRect.left + originRect.width / 2;
      const originCy = originRect.top + originRect.height / 2;
      const targetCx = targetRect.left + targetRect.width / 2;
      const targetCy = targetRect.top + targetRect.height / 2;
      fromX = Math.max(-220, Math.min(220, originCx - targetCx));
      fromY = Math.max(-180, Math.min(180, originCy - targetCy));
      fromScale = Math.max(
        0.72,
        Math.min(0.96, originRect.width / targetRect.width)
      );
    }

    gsap.fromTo(
      backdrop,
      { opacity: 0 },
      { opacity: 1, duration: 0.34, ease: 'power2.out' }
    );
    gsap.fromTo(
      dialog,
      { opacity: 0, x: fromX, y: fromY, scale: fromScale },
      {
        opacity: 1,
        x: 0,
        y: 0,
        scale: 1,
        duration: 0.46,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      }
    );
  }, [isOpen, originRect, reducedMotion]);

  // Prev / Next attractions inside published collection
  const currentIdx = useMemo(
    () => allAttractions.findIndex((item) => item.id === attraction?.id),
    [allAttractions, attraction?.id]
  );

  const prevAttraction =
    currentIdx >= 0 && allAttractions.length > 1
      ? allAttractions[
          (currentIdx - 1 + allAttractions.length) % allAttractions.length
        ]
      : null;

  const nextAttraction =
    currentIdx >= 0 && allAttractions.length > 1
      ? allAttractions[(currentIdx + 1) % allAttractions.length]
      : null;

  const parentAttraction = useMemo(() => {
    if (!attraction?.parentAttractionId) return null;
    return (
      allAttractions.find((item) => item.id === attraction.parentAttractionId) ||
      null
    );
  }, [allAttractions, attraction?.parentAttractionId]);

  const relatedAttractions = useMemo(() => {
    if (!attraction?.relatedAttractionIds?.length) return [];
    return attraction.relatedAttractionIds
      .map((id) => allAttractions.find((item) => item.id === id))
      .filter(Boolean);
  }, [allAttractions, attraction?.relatedAttractionIds]);

  const categoryLabels = useMemo(() => {
    if (!attraction?.categoryIds?.length) return [];
    return attraction.categoryIds
      .map((id) => ATTRACTION_CATEGORIES.find((cat) => cat.id === id))
      .filter(Boolean)
      .map((cat) => cat[language]);
  }, [attraction?.categoryIds, language]);

  const stepPhoto = useCallback(
    (delta) => {
      if (galleryMedia.length <= 1) return;
      setLightboxZoomed(false);
      setActivePhotoIdx(
        (prev) => (prev + delta + galleryMedia.length) % galleryMedia.length
      );
    },
    [galleryMedia.length]
  );

  // Keyboard navigation (Escape closes Lightbox first, then Quick View; ArrowLeft/Right steps Lightbox photos)
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (lightboxOpen) {
          setLightboxOpen(false);
          setLightboxZoomed(false);
        } else {
          onClose?.();
        }
        return;
      }
      if (lightboxOpen) {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          stepPhoto(1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          stepPhoto(-1);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, lightboxOpen, onClose, stepPhoto]);

  if (!isOpen || typeof document === 'undefined') return null;

  const activeMedia = galleryMedia[activePhotoIdx] || galleryMedia[0] || null;
  const highlights = attraction.highlights?.[language] || [];
  const experiences = attraction.experiences?.[language] || [];

  const handleLightboxTouchStart = (e) => {
    touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleLightboxTouchEnd = (e) => {
    if (touchStartXRef.current === null || lightboxZoomed) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartXRef.current;
    const delta = endX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(delta) > 44) {
      stepPhoto(delta < 0 ? 1 : -1);
    }
  };

  return createPortal(
    <div
      ref={backdropRef}
      className="att-qv-backdrop"
      data-lenis-prevent
      role="presentation"
      onClick={(e) => {
        if (e.target === backdropRef.current && !lightboxOpen) {
          onClose?.();
        }
      }}
    >
      <div
        ref={dialogRef}
        className="att-qv-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={attraction.name?.[language]}
        data-quick-view-id={attraction.id}
      >
        {/* Top Sticky Editorial Header Bar */}
        <div className="att-qv-topbar">
          <div className="att-qv-topbar-left">
            <span className="att-qv-topbar-region">
              {attraction.location?.[language]}
            </span>
            <span className="att-qv-topbar-sep" aria-hidden="true">
              ·
            </span>
            <span className="att-qv-topbar-title">
              {attraction.name?.[language]}
            </span>
          </div>

          <div className="att-qv-topbar-actions">
            {prevAttraction && (
              <button
                type="button"
                className="att-qv-nav-btn"
                onClick={() => onSelectAttraction?.(prevAttraction)}
                aria-label={`${ui.quickViewPrev}: ${prevAttraction.name?.[language]}`}
                title={prevAttraction.name?.[language]}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M15 18L9 12L15 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="att-qv-nav-btn-label">{ui.quickViewPrev}</span>
              </button>
            )}
            {nextAttraction && (
              <button
                type="button"
                className="att-qv-nav-btn"
                onClick={() => onSelectAttraction?.(nextAttraction)}
                aria-label={`${ui.quickViewNext}: ${nextAttraction.name?.[language]}`}
                title={nextAttraction.name?.[language]}
              >
                <span className="att-qv-nav-btn-label">{ui.quickViewNext}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M9 18L15 12L9 6"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            )}
            <button
              type="button"
              className="att-qv-close-btn"
              onClick={onClose}
              aria-label={ui.quickViewClose}
              data-qv-close="true"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path
                  d="M6 6L18 18M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.85"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {/* Independently Scrollable Editorial Content */}
        <div
          ref={scrollBodyRef}
          className="att-qv-scroll"
          data-lenis-prevent
        >
          {/* Full-Bleed Hero Stage */}
          <div className="att-qv-hero">
            {activeMedia && (
              <img
                src={activeMedia.src}
                alt={activeMedia.alt?.[language] || attraction.name?.[language]}
                className="att-qv-hero-img"
                style={{
                  objectPosition: activeMedia.defaultFocal || '50% 50%',
                }}
              />
            )}
            <div className="att-qv-hero-scrim" aria-hidden="true" />

            <div className="att-qv-hero-overlay">
              <div className="att-qv-hero-pills">
                <span
                  className={`att-qv-badge${attraction.isCentralExtension ? ' is-extension' : ''}`}
                >
                  {attraction.regionalTag?.[language]}
                </span>
                {categoryLabels.map((label) => (
                  <span key={label} className="att-qv-cat-pill">
                    {label}
                  </span>
                ))}
              </div>
              <h2 className="att-qv-hero-title">
                {attraction.name?.[language]}
              </h2>
              <p className="att-qv-hero-loc">
                {attraction.location?.[language]}
              </p>
            </div>

            <button
              type="button"
              className="att-qv-zoom-trigger"
              onClick={() => setLightboxOpen(true)}
              aria-label={ui.quickViewLightboxOpen}
              data-qv-open-lightbox="true"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 3H21V9M9 21H3V15M21 3L14 10M3 21L10 14"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{ui.quickViewLightboxOpen}</span>
            </button>

            {activeMedia?.attribution?.credit && (
              <div className="att-qv-hero-credit">
                {ui.photoCreditPrefix}: {activeMedia.attribution.credit}
              </div>
            )}
          </div>

          {/* Editorial Main Content Container */}
          <div className="att-qv-content">
            {/* Explicit Parent Relationship Note (e.g., Golden Bridge inside Ba Na Hills) */}
            {parentAttraction && attraction.parentNote?.[language] && (
              <div className="att-qv-parent-banner">
                <span className="att-qv-parent-text">
                  {attraction.parentNote[language]}
                </span>
                <button
                  type="button"
                  className="att-qv-parent-link"
                  onClick={() => onSelectAttraction?.(parentAttraction)}
                >
                  {parentAttraction.name?.[language]} →
                </button>
              </div>
            )}

            {/* Story + Highlights Two-Column Editorial Split */}
            <div className="att-qv-editorial-grid">
              <div className="att-qv-story-col">
                <h3 className="att-qv-section-heading">
                  {ui.quickViewStoryTitle}
                </h3>
                <p className="att-qv-story-text">
                  {attraction.story?.[language] ||
                    attraction.shortDescription?.[language]}
                </p>
              </div>

              {highlights.length > 0 && (
                <div className="att-qv-highlights-col">
                  <h3 className="att-qv-section-heading">
                    {ui.quickViewHighlightsTitle}
                  </h3>
                  <ul className="att-qv-highlights-list">
                    {highlights.map((item, idx) => (
                      <li key={`hl-${idx}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Varied Multi-Chapter Experiences List */}
            {experiences.length > 0 && (
              <section className="att-qv-section">
                <h3 className="att-qv-section-heading">
                  {ui.quickViewExperiencesTitle}
                </h3>
                <div className="att-qv-exp-grid">
                  {experiences.map((exp, idx) => (
                    <div key={`exp-${idx}`} className="att-qv-exp-card">
                      <span className="att-qv-exp-num">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      <div className="att-qv-exp-copy">
                        <h4 className="att-qv-exp-title">{exp.title}</h4>
                        <p className="att-qv-exp-detail">{exp.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Per-Attraction Photo Gallery with Thumbnails */}
            {galleryMedia.length > 1 && (
              <section className="att-qv-section">
                <div className="att-qv-section-row">
                  <h3 className="att-qv-section-heading">
                    {ui.quickViewGalleryTitle}
                  </h3>
                  <span className="att-qv-gallery-counter">
                    {activePhotoIdx + 1} / {galleryMedia.length}
                  </span>
                </div>

                <div className="att-qv-gallery-thumbs">
                  {galleryMedia.map((m, idx) => (
                    <button
                      key={`qv-gal-${m.id}`}
                      type="button"
                      className={`att-qv-gal-thumb${idx === activePhotoIdx ? ' is-active' : ''}`}
                      onClick={() => setActivePhotoIdx(idx)}
                      onDoubleClick={() => {
                        setActivePhotoIdx(idx);
                        setLightboxOpen(true);
                      }}
                      aria-label={m.alt?.[language] || `${idx + 1}`}
                    >
                      <img
                        src={m.src}
                        alt={m.alt?.[language] || ''}
                        style={{ objectPosition: m.defaultFocal || '50% 50%' }}
                        loading="lazy"
                      />
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Related Attractions (Clickable — Switches Quick View Seamlessly) */}
            {relatedAttractions.length > 0 && (
              <section className="att-qv-section att-qv-related-section">
                <h3 className="att-qv-section-heading">
                  {ui.quickViewRelatedTitle}
                </h3>
                <div className="att-qv-related-grid">
                  {relatedAttractions.map((rel) => {
                    const relMedia = resolveAttractionMedia(rel.coverMediaId);
                    return (
                      <button
                        key={`rel-${rel.id}`}
                        type="button"
                        className="att-qv-related-card"
                        onClick={() => onSelectAttraction?.(rel)}
                      >
                        <div className="att-qv-related-thumb">
                          {relMedia && (
                            <img
                              src={relMedia.src}
                              alt={rel.name?.[language]}
                              style={{
                                objectPosition:
                                  relMedia.defaultFocal || '50% 50%',
                              }}
                              loading="lazy"
                            />
                          )}
                        </div>
                        <div className="att-qv-related-meta">
                          <span className="att-qv-related-loc">
                            {rel.location?.[language]}
                          </span>
                          <span className="att-qv-related-name">
                            {rel.name?.[language]}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Overlay (2× Zoom, Prev/Next, Keyboard, Swipe) */}
      {lightboxOpen && activeMedia && (
        <div
          className="att-lb-overlay"
          role="dialog"
          aria-modal="true"
          aria-label={activeMedia.alt?.[language] || attraction.name?.[language]}
          data-lightbox-open="true"
          onTouchStart={handleLightboxTouchStart}
          onTouchEnd={handleLightboxTouchEnd}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxOpen(false);
              setLightboxZoomed(false);
            }
          }}
        >
          <div className="att-lb-topbar">
            <span className="att-lb-counter">
              {activePhotoIdx + 1} / {galleryMedia.length}
            </span>
            <div className="att-lb-controls">
              <button
                type="button"
                className="att-lb-btn"
                data-lb-zoom-toggle="true"
                onClick={() => setLightboxZoomed((z) => !z)}
              >
                {lightboxZoomed ? ui.quickViewZoomOut : ui.quickViewZoomIn}
              </button>
              <button
                type="button"
                className="att-lb-close"
                data-lb-close="true"
                onClick={() => {
                  setLightboxOpen(false);
                  setLightboxZoomed(false);
                }}
                aria-label={ui.quickViewClose}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M6 6L18 18M18 6L6 18"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                </svg>
              </button>
            </div>
          </div>

          {galleryMedia.length > 1 && (
            <button
              type="button"
              className="att-lb-arrow att-lb-arrow--prev"
              onClick={() => stepPhoto(-1)}
              aria-label={ui.quickViewPrev}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M15 18L9 12L15 6"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          <div
            className={`att-lb-stage${lightboxZoomed ? ' is-zoomed' : ''}`}
            onClick={() => setLightboxZoomed((z) => !z)}
          >
            <img
              src={activeMedia.src}
              alt={activeMedia.alt?.[language] || attraction.name?.[language]}
              className="att-lb-img"
            />
          </div>

          {galleryMedia.length > 1 && (
            <button
              type="button"
              className="att-lb-arrow att-lb-arrow--next"
              onClick={() => stepPhoto(1)}
              aria-label={ui.quickViewNext}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path
                  d="M9 18L15 12L9 6"
                  stroke="currentColor"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          <div className="att-lb-caption">
            <span>{activeMedia.alt?.[language]}</span>
            {activeMedia.attribution?.credit && (
              <span className="att-lb-credit">
                {ui.photoCreditPrefix}: {activeMedia.attribution.credit}
              </span>
            )}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
