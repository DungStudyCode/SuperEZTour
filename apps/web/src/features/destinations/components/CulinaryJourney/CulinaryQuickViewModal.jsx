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
import { CULINARY_UI_COPY } from '../../data/culinary/da-nang.culinary';

/**
 * Super EZ Tour — WEB-UX-14 · Shared Culinary Quick View + Fullscreen Lightbox
 * Shared identically by Scene 02 (Signature Flavors) and Scene 03 (Discover Every Flavor).
 *
 * Guarantees:
 * - Pauses Lenis + locks background page while preserving exact scrollY (0px drift on close)
 * - Stays open cleanly when toggling KO/VI
 * - Gallery thumbnails + Fullscreen Lightbox (2× zoom, Prev/Next, swipe, keyboard & Escape)
 * - Preserves TripBuilder culinary preference toggle without commercial pricing/checkout UI
 */

export default function CulinaryQuickViewModal({
  dish = null,
  originRect = null,
  allDishes = [],
  culinaryData = null,
  selectedNames = [],
  onToggleSaveDish,
  language = 'ko',
  reducedMotion = false,
  onClose,
  onSelectDish,
}) {
  const ui = CULINARY_UI_COPY[language] || CULINARY_UI_COPY.ko;
  const backdropRef = useRef(null);
  const dialogRef = useRef(null);
  const scrollRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const animatedOpenRef = useRef(false);
  const touchStartXRef = useRef(null);

  const [photoIdx, setPhotoIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomed, setZoomed] = useState(false);

  const isOpen = Boolean(dish);

  const gallery = useMemo(() => {
    if (!dish) return [];
    return Array.isArray(dish.gallery) && dish.gallery.length > 0
      ? dish.gallery
      : [dish.coverMedia].filter(Boolean);
  }, [dish]);

  useEffect(() => {
    if (!dish) return;
    setPhotoIdx(0);
    setLightboxOpen(false);
    setZoomed(false);
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [dish?.id]);

  // Exact scroll preservation on open/close (0px drift)
  useEffect(() => {
    if (!isOpen) return undefined;
    savedScrollYRef.current = window.scrollY || window.pageYOffset || 0;
    const lenis = getLenis();
    lenis?.stop?.();

    const prevOverflow = document.body.style.overflow;
    const prevPadRight = document.body.style.paddingRight;
    const sbW = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    if (sbW > 0) document.body.style.paddingRight = `${sbW}px`;

    return () => {
      document.body.style.overflow = prevOverflow;
      document.body.style.paddingRight = prevPadRight;
      window.scrollTo(0, savedScrollYRef.current);
      const activeLenis = getLenis();
      if (activeLenis) {
        activeLenis.start();
        if (typeof activeLenis.scrollTo === 'function') {
          activeLenis.scrollTo(savedScrollYRef.current, { immediate: true });
        }
      }
      animatedOpenRef.current = false;
    };
  }, [isOpen]);

  // Shared-element origin entrance
  useLayoutEffect(() => {
    if (!isOpen || animatedOpenRef.current) return;
    animatedOpenRef.current = true;
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog || reducedMotion) return;

    const target = dialog.getBoundingClientRect();
    let fx = 0;
    let fy = 24;
    let fs = 0.94;
    if (originRect && target.width > 0 && target.height > 0) {
      fx = Math.max(-200, Math.min(200, originRect.left + originRect.width / 2 - (target.left + target.width / 2)));
      fy = Math.max(-160, Math.min(160, originRect.top + originRect.height / 2 - (target.top + target.height / 2)));
      fs = Math.max(0.75, Math.min(0.96, originRect.width / target.width));
    }

    gsap.fromTo(backdrop, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: 'power2.out' });
    gsap.fromTo(
      dialog,
      { opacity: 0, x: fx, y: fy, scale: fs },
      { opacity: 1, x: 0, y: 0, scale: 1, duration: 0.44, ease: 'power3.out', clearProps: 'transform,opacity' }
    );
  }, [isOpen, originRect, reducedMotion]);

  const currentIdx = useMemo(
    () => allDishes.findIndex((d) => d.id === dish?.id),
    [allDishes, dish?.id]
  );

  const prevDish =
    currentIdx >= 0 && allDishes.length > 1
      ? allDishes[(currentIdx - 1 + allDishes.length) % allDishes.length]
      : null;
  const nextDish =
    currentIdx >= 0 && allDishes.length > 1
      ? allDishes[(currentIdx + 1) % allDishes.length]
      : null;

  const stepPhoto = useCallback(
    (delta) => {
      if (gallery.length <= 1) return;
      setZoomed(false);
      setPhotoIdx((p) => (p + delta + gallery.length) % gallery.length);
    },
    [gallery.length]
  );

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (lightboxOpen) {
          setLightboxOpen(false);
          setZoomed(false);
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
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, lightboxOpen, onClose, stepPhoto]);

  if (!isOpen || typeof document === 'undefined') return null;

  const activePhoto = gallery[photoIdx] || gallery[0] || dish.coverMedia;
  const isSaved = selectedNames.includes(dish.name);
  const highlights = Array.isArray(dish.highlights) ? dish.highlights : [];

  return createPortal(
    <div
      ref={backdropRef}
      className="cul-qv-backdrop"
      data-lenis-prevent
      role="presentation"
      onClick={(e) => {
        if (e.target === backdropRef.current && !lightboxOpen) onClose?.();
      }}
    >
      <div
        ref={dialogRef}
        className="cul-qv-dialog"
        role="dialog"
        aria-modal="true"
        aria-label={dish.displayName}
        data-culinary-qv={dish.id}
      >
        {/* Top Editorial Bar */}
        <div className="cul-qv-topbar">
          <div className="cul-qv-topbar-left">
            <span className="cul-qv-topbar-ch">
              {dish.chapter || `0${currentIdx + 1}`}
            </span>
            <span className="cul-qv-topbar-sep" aria-hidden="true">·</span>
            <span className="cul-qv-topbar-title">{dish.displayName}</span>
          </div>

          <div className="cul-qv-topbar-actions">
            {prevDish && (
              <button
                type="button"
                className="cul-qv-nav-btn"
                onClick={() => onSelectDish?.(prevDish)}
                aria-label={ui.quickViewPrev}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <span className="cul-qv-nav-label">{ui.quickViewPrev}</span>
              </button>
            )}
            {nextDish && (
              <button
                type="button"
                className="cul-qv-nav-btn"
                onClick={() => onSelectDish?.(nextDish)}
                aria-label={ui.quickViewNext}
              >
                <span className="cul-qv-nav-label">{ui.quickViewNext}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            )}
            <button
              type="button"
              className="cul-qv-close"
              onClick={onClose}
              aria-label={ui.quickViewClose}
              data-culinary-qv-close="true"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable Editorial Body */}
        <div ref={scrollRef} className="cul-qv-scroll" data-lenis-prevent>
          <div className="cul-qv-hero">
            {activePhoto && (
              <img
                src={activePhoto.src}
                alt={dish.displayName}
                className="cul-qv-hero-img"
                style={{ objectPosition: activePhoto.defaultFocal || '50% 50%' }}
              />
            )}
            <div className="cul-qv-hero-scrim" aria-hidden="true" />
            <div className="cul-qv-hero-caption">
              {dish.categoryLabel && (
                <span className="cul-qv-hero-cat">{dish.categoryLabel}</span>
              )}
              <h2 className="cul-qv-hero-title">{dish.displayName}</h2>
              {dish.secondaryName && (
                <p className="cul-qv-hero-sub">{dish.secondaryName}</p>
              )}
            </div>
            <button
              type="button"
              className="cul-qv-zoom-btn"
              onClick={() => setLightboxOpen(true)}
              data-culinary-lb-open="true"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M15 3H21V9M9 21H3V15M21 3L14 10M3 21L10 14" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span>{ui.quickViewLightboxOpen}</span>
            </button>
          </div>

          <div className="cul-qv-content">
            <div className="cul-qv-grid">
              <div className="cul-qv-story-col">
                <h3 className="cul-qv-heading">{ui.quickViewStoryTitle}</h3>
                {dish.slogan && <p className="cul-qv-slogan">{dish.slogan}</p>}
                {dish.desc && <p className="cul-qv-desc">{dish.desc}</p>}

                {dish.flavorPills?.length > 0 && (
                  <div className="cul-qv-flavor-wrap">
                    <h4 className="cul-qv-subheading">{ui.flavorProfileLabel}</h4>
                    <div className="cul-qv-pills">
                      {dish.flavorPills.map((note, idx) => (
                        <span key={`qvf-${idx}`} className="cul-qv-pill">
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="cul-qv-side-col">
                {highlights.length > 0 && (
                  <div className="cul-qv-side-card">
                    <h3 className="cul-qv-heading">{ui.ingredientsLabel}</h3>
                    <ul className="cul-qv-list">
                      {highlights.map((h, idx) => (
                        <li key={`qvh-${idx}`}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {dish.spot && (
                  <div className="cul-qv-side-card">
                    <h3 className="cul-qv-heading">{ui.recommendedSpotLabel}</h3>
                    <p className="cul-qv-spot">{dish.spot}</p>
                  </div>
                )}

                <button
                  type="button"
                  className={`cul-qv-save-btn${isSaved ? ' is-saved' : ''}`}
                  onClick={() => onToggleSaveDish?.(dish.name)}
                  aria-pressed={isSaved}
                >
                  {isSaved
                    ? culinaryData?.btnChosen || 'Đã chọn món này'
                    : culinaryData?.btnAdd || 'Thêm vào thực đơn'}
                </button>
              </div>
            </div>

            {gallery.length > 1 && (
              <div className="cul-qv-gallery">
                <h3 className="cul-qv-heading">{ui.quickViewGalleryTitle}</h3>
                <div className="cul-qv-gal-row">
                  {gallery.map((m, idx) => (
                    <button
                      key={`cqg-${idx}`}
                      type="button"
                      className={`cul-qv-gal-thumb${idx === photoIdx ? ' is-active' : ''}`}
                      onClick={() => setPhotoIdx(idx)}
                      onDoubleClick={() => {
                        setPhotoIdx(idx);
                        setLightboxOpen(true);
                      }}
                    >
                      <img src={m.src} alt={dish.displayName} loading="lazy" />
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox Overlay */}
      {lightboxOpen && activePhoto && (
        <div
          className="cul-lb-overlay"
          role="dialog"
          aria-modal="true"
          data-culinary-lightbox="true"
          onTouchStart={(e) => {
            touchStartXRef.current = e.touches?.[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartXRef.current === null || zoomed) return;
            const delta =
              (e.changedTouches?.[0]?.clientX ?? touchStartXRef.current) -
              touchStartXRef.current;
            touchStartXRef.current = null;
            if (Math.abs(delta) > 44) stepPhoto(delta < 0 ? 1 : -1);
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setLightboxOpen(false);
              setZoomed(false);
            }
          }}
        >
          <div className="cul-lb-topbar">
            <span className="cul-lb-counter">
              {photoIdx + 1} / {gallery.length}
            </span>
            <div className="cul-lb-controls">
              <button
                type="button"
                className="cul-lb-btn"
                data-culinary-lb-zoom="true"
                onClick={() => setZoomed((z) => !z)}
              >
                {zoomed ? ui.quickViewZoomOut : ui.quickViewZoomIn}
              </button>
              <button
                type="button"
                className="cul-lb-close"
                onClick={() => {
                  setLightboxOpen(false);
                  setZoomed(false);
                }}
                aria-label={ui.quickViewClose}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <path d="M6 6L18 18M18 6L6 18" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
                </svg>
              </button>
            </div>
          </div>

          {gallery.length > 1 && (
            <button
              type="button"
              className="cul-lb-arrow cul-lb-arrow--prev"
              onClick={() => stepPhoto(-1)}
              aria-label={ui.quickViewPrev}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M15 18L9 12L15 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}

          <div
            className={`cul-lb-stage${zoomed ? ' is-zoomed' : ''}`}
            onClick={() => setZoomed((z) => !z)}
          >
            <img src={activePhoto.src} alt={dish.displayName} className="cul-lb-img" />
          </div>

          {gallery.length > 1 && (
            <button
              type="button"
              className="cul-lb-arrow cul-lb-arrow--next"
              onClick={() => stepPhoto(1)}
              aria-label={ui.quickViewNext}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      )}
    </div>,
    document.body
  );
}
