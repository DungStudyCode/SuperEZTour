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
import { ArrowLeft, ArrowRight, Compass, X } from 'lucide-react';
import {
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
} from '../../../../core/performance';
import { getLenis } from '../../../../utils/lenisManager';
import { getAdjacentPostcardId } from './islandPostcardsModel';
import './SignaturePostcardDetail.css';

const FOCUSABLE_SELECTOR =
  'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * WEB-PQ-02-REFINE · Shared Immersive Editorial Postcard Detail View
 *
 * Single data-driven reusable component powering all 4 Phu Quoc Island Postcards:
 *  - Shared-element FLIP expand from the exact clicked postcard geometry & tilt angle
 *  - Reverse FLIP return to live recalculated geometry on close (resize & Prev/Next safe)
 *  - Strict SC02 scroll timeline protection (Lenis paused, 0px drift, zero orphan locks)
 *  - Previous/Next navigation bounded strictly to postcards revealed in the current timeline
 *  - Full KO/VI localization, keyboard focus trap, Escape/Arrow support, reduced-motion compliance
 */
const SignaturePostcardDetail = ({
  card,
  cards = [],
  navigableIds = [],
  originSnapshot = null,
  locale = 'ko',
  ui = {},
  reducedMotion = false,
  tier = 'HIGH',
  getReturnGeometry,
  onClose,
  onSelectCard,
  onNavigateAnchor,
}) => {
  const backdropRef = useRef(null);
  const shellRef = useRef(null);
  const scrollerRef = useRef(null);
  const heroCardRef = useRef(null);
  const headerBarRef = useRef(null);
  const bodyContentRef = useRef(null);
  const footerBarRef = useRef(null);
  const closeBtnRef = useRef(null);

  const savedScrollYRef = useRef(0);
  const isClosingRef = useRef(false);
  const hasEnteredRef = useRef(false);
  const prevCardIdRef = useRef(card?.id || null);

  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  const isOpen = Boolean(card && card.detail);
  const detail = card?.detail || null;
  const supportingPhotos = useMemo(
    () => detail?.supportingPhotos || [],
    [detail?.supportingPhotos]
  );

  // Adjacent revealed postcards for Prev / Next controls
  const prevId = useMemo(
    () => (card ? getAdjacentPostcardId(card.id, navigableIds, 'prev') : null),
    [card, navigableIds]
  );
  const nextId = useMemo(
    () => (card ? getAdjacentPostcardId(card.id, navigableIds, 'next') : null),
    [card, navigableIds]
  );
  const prevCard = useMemo(
    () => cards.find((c) => c.id === prevId) || null,
    [cards, prevId]
  );
  const nextCard = useMemo(
    () => cards.find((c) => c.id === nextId) || null,
    [cards, nextId]
  );
  const currentNavPosition = useMemo(() => {
    if (!card || !navigableIds.length) return { index: 1, total: 1 };
    const idx = navigableIds.indexOf(card.id);
    return { index: idx >= 0 ? idx + 1 : 1, total: navigableIds.length };
  }, [card, navigableIds]);

  // Hero uses the exact postcard cover asset already decoded on stage -> zero blank frame
  const heroImgProps = useMemo(() => {
    if (!card?.media) return null;
    return getResponsiveImageProps(card.media, {
      preset: 'editorial',
      priority: true,
    });
  }, [card?.media]);

  // Supporting photography uses lazy responsive WebP props (zero eager load at SC01/Homepage)
  const supportingImgProps = useMemo(
    () =>
      supportingPhotos.map((photo) =>
        getResponsiveImageProps(photo.media, {
          preset: 'card',
          priority: false,
        })
      ),
    [supportingPhotos]
  );

  // Reset supporting selection & scroll detail pane to top when switching cards
  useEffect(() => {
    if (!card?.id) return;
    setActivePhotoIdx(0);
    if (scrollerRef.current) {
      scrollerRef.current.scrollTop = 0;
    }
  }, [card?.id]);

  // 1. Strict Scroll Timeline Protection (pause Lenis, lock body/html, restore exact scrollY)
  useEffect(() => {
    if (!isOpen) return undefined;

    const capturedY =
      typeof originSnapshot?.scrollY === 'number'
        ? originSnapshot.scrollY
        : window.scrollY || window.pageYOffset || 0;
    savedScrollYRef.current = capturedY;

    const lenis = getLenis();
    lenis?.stop?.();

    const htmlEl = document.documentElement;
    const bodyEl = document.body;
    const prevHtmlOverflow = htmlEl.style.overflow;
    const prevBodyOverflow = bodyEl.style.overflow;
    const prevBodyPaddingRight = bodyEl.style.paddingRight;
    const prevHtmlOverscroll = htmlEl.style.overscrollBehavior;
    const scrollbarW = Math.max(0, window.innerWidth - htmlEl.clientWidth);

    htmlEl.style.overflow = 'hidden';
    htmlEl.style.overscrollBehavior = 'contain';
    bodyEl.style.overflow = 'hidden';
    if (scrollbarW > 0) {
      bodyEl.style.paddingRight = `${scrollbarW}px`;
    }

    return () => {
      const shellEl = shellRef.current;
      if (shellEl) {
        releaseResponsiveImageListeners(shellEl);
      }
      htmlEl.style.overflow = prevHtmlOverflow;
      htmlEl.style.overscrollBehavior = prevHtmlOverscroll;
      bodyEl.style.overflow = prevBodyOverflow;
      bodyEl.style.paddingRight = prevBodyPaddingRight;

      const targetY = savedScrollYRef.current;
      window.scrollTo(0, targetY);
      const activeLenis = getLenis();
      if (activeLenis) {
        activeLenis.start();
        if (typeof activeLenis.scrollTo === 'function') {
          activeLenis.scrollTo(targetY, { immediate: true });
        }
      }
      hasEnteredRef.current = false;
      isClosingRef.current = false;
    };
  }, [isOpen, originSnapshot?.scrollY]);

  // 2. Shared-Element FLIP Opening Animation (zero blank frame, unwinds postcard rotation)
  useLayoutEffect(() => {
    if (!isOpen || hasEnteredRef.current) return undefined;
    hasEnteredRef.current = true;
    isClosingRef.current = false;

    const backdrop = backdropRef.current;
    const heroCard = heroCardRef.current;
    const headerBar = headerBarRef.current;
    const bodyContent = bodyContentRef.current;
    const footerBar = footerBarRef.current;

    if (!backdrop || !heroCard) return undefined;

    // Focus close button cleanly for keyboard/SR users without scrolling background
    const focusTimer = window.setTimeout(() => {
      closeBtnRef.current?.focus?.({ preventScroll: true });
    }, 30);

    if (reducedMotion) {
      gsap.set([backdrop, heroCard, headerBar, bodyContent, footerBar].filter(Boolean), {
        clearProps: 'transform,opacity',
        opacity: 1,
      });
      return () => window.clearTimeout(focusTimer);
    }

    const durationScale = tier === 'HIGH' ? 1 : 0.85;
    const tl = gsap.timeline({ defaults: { overwrite: 'auto' } });

    const targetRect = heroCard.getBoundingClientRect();
    const originRect = originSnapshot?.rect;
    const originRot = Number(originSnapshot?.rotation) || 0;

    gsap.set(backdrop, { opacity: 0 });
    gsap.set([headerBar, footerBar].filter(Boolean), { opacity: 0, y: -8 });
    gsap.set(bodyContent, { opacity: 0, y: 22 });

    if (
      originRect &&
      originRect.width > 20 &&
      originRect.height > 20 &&
      targetRect.width > 20 &&
      targetRect.height > 20
    ) {
      const originCx = originRect.left + originRect.width / 2;
      const originCy = originRect.top + originRect.height / 2;
      const targetCx = targetRect.left + targetRect.width / 2;
      const targetCy = targetRect.top + targetRect.height / 2;
      const dx = originCx - targetCx;
      const dy = originCy - targetCy;
      const sx = Math.max(0.2, Math.min(1.5, originRect.width / targetRect.width));
      const sy = Math.max(0.2, Math.min(1.5, originRect.height / targetRect.height));

      gsap.set(heroCard, {
        x: dx,
        y: dy,
        scaleX: sx,
        scaleY: sy,
        rotation: originRot,
        transformOrigin: 'center center',
      });

      tl.to(backdrop, { opacity: 1, duration: 0.34 * durationScale, ease: 'power2.out' }, 0)
        .to(
          heroCard,
          {
            x: 0,
            y: 0,
            scaleX: 1,
            scaleY: 1,
            rotation: 0,
            duration: 0.52 * durationScale,
            ease: 'power3.out',
            clearProps: 'transform',
          },
          0
        )
        .to(
          [headerBar, footerBar].filter(Boolean),
          { opacity: 1, y: 0, duration: 0.3 * durationScale, ease: 'power2.out', clearProps: 'transform' },
          0.14 * durationScale
        )
        .to(
          bodyContent,
          { opacity: 1, y: 0, duration: 0.42 * durationScale, ease: 'power2.out', clearProps: 'transform' },
          0.18 * durationScale
        );
    } else {
      gsap.set(heroCard, { opacity: 0, scale: 0.94, y: 18 });
      tl.to(backdrop, { opacity: 1, duration: 0.28 * durationScale, ease: 'power2.out' }, 0)
        .to(
          heroCard,
          { opacity: 1, scale: 1, y: 0, duration: 0.42 * durationScale, ease: 'power3.out', clearProps: 'transform' },
          0.02
        )
        .to(
          [headerBar, footerBar].filter(Boolean),
          { opacity: 1, y: 0, duration: 0.28 * durationScale, ease: 'power2.out', clearProps: 'transform' },
          0.12 * durationScale
        )
        .to(
          bodyContent,
          { opacity: 1, y: 0, duration: 0.36 * durationScale, ease: 'power2.out', clearProps: 'transform' },
          0.16 * durationScale
        );
    }

    return () => {
      window.clearTimeout(focusTimer);
      tl.kill();
    };
  }, [isOpen, originSnapshot, reducedMotion, tier]);

  // 3. Smooth Editorial Cross-Transition when switching cards via Prev / Next
  useLayoutEffect(() => {
    if (!isOpen || !card?.id) return undefined;
    if (prevCardIdRef.current === card.id) return undefined;
    prevCardIdRef.current = card.id;

    if (reducedMotion) return undefined;

    const heroCard = heroCardRef.current;
    const bodyContent = bodyContentRef.current;
    if (!heroCard || !bodyContent) return undefined;

    const tl = gsap.timeline({ defaults: { overwrite: 'auto' } });
    tl.fromTo(
      heroCard,
      { opacity: 0.55, scale: 0.985 },
      { opacity: 1, scale: 1, duration: 0.3, ease: 'power2.out', clearProps: 'transform' },
      0
    ).fromTo(
      bodyContent,
      { opacity: 0, y: 14 },
      { opacity: 1, y: 0, duration: 0.32, ease: 'power2.out', clearProps: 'transform' },
      0.04
    );

    return () => tl.kill();
  }, [isOpen, card?.id, reducedMotion]);

  // 4. Reverse FLIP Close Animation (recalculates live target card geometry after resize or Prev/Next)
  const requestClose = useCallback(
    (afterCloseCallback = null) => {
      if (isClosingRef.current || !card) return;
      isClosingRef.current = true;
      const closingId = card.id;

      const finish = () => {
        onClose?.(closingId);
        if (typeof afterCloseCallback === 'function') {
          window.requestAnimationFrame(() => afterCloseCallback());
        }
      };

      if (reducedMotion) {
        finish();
        return;
      }

      const backdrop = backdropRef.current;
      const heroCard = heroCardRef.current;
      const headerBar = headerBarRef.current;
      const bodyContent = bodyContentRef.current;
      const footerBar = footerBarRef.current;

      // Ensure hero is visible inside scroller before flying back to stage
      if (scrollerRef.current && scrollerRef.current.scrollTop > 120) {
        scrollerRef.current.scrollTop = 0;
      }

      const returnGeom = typeof getReturnGeometry === 'function' ? getReturnGeometry(closingId) : null;
      const targetRect = returnGeom?.rect || null;
      const targetRot = Number(returnGeom?.rotation) || 0;
      const currentRect = heroCard?.getBoundingClientRect?.() || null;

      const tl = gsap.timeline({
        defaults: { overwrite: 'auto' },
        onComplete: finish,
      });

      tl.to(
        [bodyContent, headerBar, footerBar].filter(Boolean),
        { opacity: 0, y: 10, duration: 0.16, ease: 'power2.in' },
        0
      );

      if (
        heroCard &&
        currentRect &&
        targetRect &&
        currentRect.width > 20 &&
        currentRect.height > 20 &&
        targetRect.width > 20 &&
        targetRect.height > 20
      ) {
        const currentCx = currentRect.left + currentRect.width / 2;
        const currentCy = currentRect.top + currentRect.height / 2;
        const targetCx = targetRect.left + targetRect.width / 2;
        const targetCy = targetRect.top + targetRect.height / 2;
        const dx = targetCx - currentCx;
        const dy = targetCy - currentCy;
        const sx = Math.max(0.2, Math.min(1.4, targetRect.width / currentRect.width));
        const sy = Math.max(0.2, Math.min(1.4, targetRect.height / currentRect.height));

        tl.to(
          heroCard,
          {
            x: dx,
            y: dy,
            scaleX: sx,
            scaleY: sy,
            rotation: targetRot,
            opacity: 0.96,
            duration: 0.36,
            ease: 'power3.inOut',
          },
          0.04
        ).to(backdrop, { opacity: 0, duration: 0.28, ease: 'power2.inOut' }, 0.1);
      } else {
        tl.to(heroCard, { opacity: 0, scale: 0.94, y: 14, duration: 0.24, ease: 'power2.in' }, 0.04).to(
          backdrop,
          { opacity: 0, duration: 0.24, ease: 'power2.in' },
          0.06
        );
      }
    },
    [card, getReturnGeometry, onClose, reducedMotion]
  );

  // 5. Keyboard Accessibility: Escape to close, Tab focus trap, ArrowLeft/Right for Prev/Next
  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        requestClose();
        return;
      }

      if (e.key === 'ArrowLeft' && prevId) {
        if (document.activeElement?.closest?.('.pq-pcd__gallery-thumbs')) return;
        e.preventDefault();
        onSelectCard?.(prevId);
        return;
      }

      if (e.key === 'ArrowRight' && nextId) {
        if (document.activeElement?.closest?.('.pq-pcd__gallery-thumbs')) return;
        e.preventDefault();
        onSelectCard?.(nextId);
        return;
      }

      if (e.key === 'Tab') {
        const container = shellRef.current;
        if (!container) return;
        const focusables = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(
          (el) => el.offsetParent !== null
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !container.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !container.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', handleKeyDown, { capture: true });
  }, [isOpen, nextId, onSelectCard, prevId, requestClose]);

  const handleBackdropClick = useCallback(
    (e) => {
      if (e.target === backdropRef.current || e.target === scrollerRef.current) {
        requestClose();
      }
    },
    [requestClose]
  );

  const handleRelatedAnchorClick = useCallback(() => {
    const href = detail?.relatedLink?.href;
    if (!href) return;
    requestClose(() => {
      onNavigateAnchor?.(href);
    });
  }, [detail?.relatedLink?.href, onNavigateAnchor, requestClose]);

  const handleThumbPointerDown = useCallback((e) => {
    e.currentTarget.dataset.inputActive = 'true';
  }, []);

  const handleThumbPointerClear = useCallback((e) => {
    delete e.currentTarget.dataset.inputActive;
  }, []);

  if (!isOpen || typeof document === 'undefined') return null;

  const activePhoto = supportingPhotos[activePhotoIdx] || supportingPhotos[0] || null;
  const activePhotoImgProps = supportingImgProps[activePhotoIdx] || supportingImgProps[0] || null;
  const isHeroDocumentary = card.media?.aiArtwork === false;
  const isSupportingDocumentary = activePhoto?.media?.aiArtwork === false;

  return createPortal(
    <div
      ref={backdropRef}
      className="pq-pcd"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pq-pcd-title"
      aria-describedby="pq-pcd-lead"
      data-postcard-detail-id={card.id}
      style={{ '--pq-detail-accent': detail.themeAccent || '#087F8C' }}
      onClick={handleBackdropClick}
    >
      <div
        ref={shellRef}
        className="pq-pcd__shell"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Sticky Safe-Area Editorial Top Bar */}
        <header ref={headerBarRef} className="pq-pcd__topbar">
          <button
            type="button"
            className="pq-pcd__back-btn"
            onClick={() => requestClose()}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span>{ui.backToPostcards || 'Back'}</span>
          </button>

          <div className="pq-pcd__topbar-meta">
            <span className="pq-pcd__topbar-code">{card.code}</span>
            <span className="pq-pcd__topbar-sep" aria-hidden="true" />
            <span className="pq-pcd__topbar-count">
              {String(currentNavPosition.index).padStart(2, '0')} /{' '}
              {String(currentNavPosition.total).padStart(2, '0')}
            </span>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            className="pq-pcd__close-btn"
            aria-label={ui.closeAria || 'Close'}
            onClick={() => requestClose()}
          >
            <X size={18} aria-hidden="true" />
          </button>
        </header>

        {/* Internal Native Vertical Scroller (Isolated from Background Timeline) */}
        <div
          ref={scrollerRef}
          className="pq-pcd__scroller"
          data-lenis-prevent
          onWheel={(e) => e.stopPropagation()}
          onTouchMove={(e) => e.stopPropagation()}
        >
          <article className="pq-pcd__article">
            {/* Shared-Element Photographic Postcard Hero */}
            <figure ref={heroCardRef} className="pq-pcd__hero-card">
              <div className="pq-pcd__hero-frame">
                {heroImgProps && (
                  <img
                    {...heroImgProps}
                    alt={card.media?.alt?.[locale] || card.title}
                    className="pq-pcd__hero-img"
                    style={{ objectPosition: card.media?.defaultPosition || '50% 50%' }}
                  />
                )}
              </div>
              <figcaption className="pq-pcd__hero-caption-bar">
                <span className="pq-pcd__hero-stamp">
                  {card.code} · {card.stampTitle}
                </span>
                <span className="pq-pcd__hero-coords">{card.coords}</span>
                <span className="pq-pcd__provenance">
                  {isHeroDocumentary ? ui.photoDocumentaryTag : ui.photoEditorialTag}
                  {card.media?.credit?.author ? ` · ${card.media.credit.author}` : ''}
                </span>
              </figcaption>
            </figure>

            {/* Editorial Narrative, Supporting Photography & Highlights */}
            <div ref={bodyContentRef} className="pq-pcd__body">
              <div className="pq-pcd__intro">
                <span className="pq-pcd__eyebrow">
                  {detail.editorialTitle}
                </span>
                <h2 id="pq-pcd-title" className="pq-pcd__title">
                  {card.title}
                </h2>
                <p id="pq-pcd-lead" className="pq-pcd__lead">
                  {detail.lead}
                </p>
              </div>

              <div className="pq-pcd__story-grid">
                <div className="pq-pcd__story-copy">
                  <span className="pq-pcd__section-kicker">{ui.storyEyebrow}</span>
                  {(detail.paragraphs || []).map((para, idx) => (
                    <p key={idx} className="pq-pcd__paragraph">
                      {para}
                    </p>
                  ))}
                  {card.essence && (
                    <blockquote className="pq-pcd__quote">{card.essence}</blockquote>
                  )}
                </div>

                {/* Recommended Experiences / Key Highlights */}
                <aside className="pq-pcd__highlights" aria-label={ui.highlightsHeading}>
                  <span className="pq-pcd__section-kicker">{ui.highlightsHeading}</span>
                  <ol className="pq-pcd__highlight-list">
                    {(detail.highlights || []).map((item, idx) => (
                      <li key={item.id || idx} className="pq-pcd__highlight-item">
                        <span className="pq-pcd__highlight-num">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        <div className="pq-pcd__highlight-text">
                          <h3 className="pq-pcd__highlight-title">{item.title}</h3>
                          <p className="pq-pcd__highlight-desc">{item.description}</p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </aside>
              </div>

              {/* Supporting Editorial Photography Gallery */}
              {supportingPhotos.length > 0 && activePhoto && (
                <section className="pq-pcd__gallery" aria-label={ui.galleryHeading}>
                  <div className="pq-pcd__gallery-head">
                    <span className="pq-pcd__section-kicker">{ui.galleryHeading}</span>
                    <span className="pq-pcd__provenance">
                      {isSupportingDocumentary ? ui.photoDocumentaryTag : ui.photoEditorialTag}
                      {activePhoto.media?.credit?.author
                        ? ` · ${activePhoto.media.credit.author}`
                        : ''}
                    </span>
                  </div>

                  <div className="pq-pcd__gallery-stage">
                    <div className="pq-pcd__gallery-feature">
                      {activePhotoImgProps && (
                        <img
                          {...activePhotoImgProps}
                          alt={activePhoto.media?.alt?.[locale] || activePhoto.title}
                          className="pq-pcd__gallery-feature-img"
                          style={{
                            objectPosition: activePhoto.media?.defaultPosition || '50% 50%',
                          }}
                        />
                      )}
                      <div className="pq-pcd__gallery-feature-meta">
                        <h4 className="pq-pcd__gallery-feature-title">{activePhoto.title}</h4>
                        <p className="pq-pcd__gallery-feature-caption">{activePhoto.caption}</p>
                      </div>
                    </div>

                    <div
                      className="pq-pcd__gallery-thumbs"
                      role="tablist"
                      aria-label={ui.galleryHeading}
                    >
                      {supportingPhotos.map((photo, idx) => {
                        const isSelected = idx === activePhotoIdx;
                        return (
                          <button
                            key={photo.mediaKey || idx}
                            type="button"
                            role="tab"
                            aria-selected={isSelected}
                            className={`pq-pcd__thumb ${isSelected ? 'is-active' : ''}`}
                            onClick={() => setActivePhotoIdx(idx)}
                            onPointerDown={handleThumbPointerDown}
                            onPointerUp={handleThumbPointerClear}
                            onPointerLeave={handleThumbPointerClear}
                            onPointerCancel={handleThumbPointerClear}
                          >
                            <div className="pq-pcd__thumb-frame">
                              <img
                                {...supportingImgProps[idx]}
                                alt={photo.media?.alt?.[locale] || photo.title}
                                className="pq-pcd__thumb-img"
                                style={{
                                  objectPosition: photo.media?.defaultPosition || '50% 50%',
                                }}
                              />
                            </div>
                            <span className="pq-pcd__thumb-title">{photo.title}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              )}

              {/* Optional Verified Related Discovery Anchor */}
              {detail.relatedLink?.href && (
                <div className="pq-pcd__related">
                  <span className="pq-pcd__section-kicker">{ui.relatedHeading}</span>
                  <button
                    type="button"
                    className="pq-pcd__related-btn"
                    onClick={handleRelatedAnchorClick}
                  >
                    <Compass size={15} aria-hidden="true" />
                    <span>{detail.relatedLink.label}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>
          </article>
        </div>

        {/* Sticky Safe-Area Previous / Next Postcard Bar (Bounded to Revealed Timeline Postcards) */}
        <footer ref={footerBarRef} className="pq-pcd__footer">
          <button
            type="button"
            className="pq-pcd__nav-btn pq-pcd__nav-btn--prev"
            disabled={!prevCard}
            onClick={() => prevCard && onSelectCard?.(prevCard.id)}
          >
            <ArrowLeft size={15} aria-hidden="true" />
            <span className="pq-pcd__nav-text">
              <span className="pq-pcd__nav-dir">{ui.prevLabel}</span>
              <span className="pq-pcd__nav-title">
                {prevCard ? `${prevCard.code} · ${prevCard.title}` : '—'}
              </span>
            </span>
          </button>

          <button
            type="button"
            className="pq-pcd__return-pill"
            onClick={() => requestClose()}
          >
            {ui.backToPostcards}
          </button>

          <button
            type="button"
            className="pq-pcd__nav-btn pq-pcd__nav-btn--next"
            disabled={!nextCard}
            onClick={() => nextCard && onSelectCard?.(nextCard.id)}
          >
            <span className="pq-pcd__nav-text pq-pcd__nav-text--right">
              <span className="pq-pcd__nav-dir">{ui.nextLabel}</span>
              <span className="pq-pcd__nav-title">
                {nextCard ? `${nextCard.code} · ${nextCard.title}` : '—'}
              </span>
            </span>
            <ArrowRight size={15} aria-hidden="true" />
          </button>
        </footer>
      </div>
    </div>,
    document.body
  );
};

export default SignaturePostcardDetail;
