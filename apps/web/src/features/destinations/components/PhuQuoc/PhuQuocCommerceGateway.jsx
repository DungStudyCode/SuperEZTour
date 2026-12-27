import React, { useCallback, useLayoutEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { catalogPaths, useCatalog } from '../../../../pages/Marketplace/catalogClient';
import { marketplaceEnabled } from '../../../../pages/Marketplace/paths';
import {
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  useResponsiveCinematicProfile,
  useUniversalInput,
} from '../../../../core/performance';
import {
  buildPhuQuocGatewayCategories,
  PHU_QUOC_DESTINATION_ID,
  PHU_QUOC_GATEWAY_COPY,
  resolvePhuQuocMarketplaceHref,
  resolvePhuQuocPrimaryCtaHref,
} from './phuQuocGatewayModel';
import { PERSONALIZED_JOURNEY_MAP, readPhuQuocSession } from './phuQuocSessionState';
import './PhuQuocCommerceGateway.css';

gsap.registerPlugin(ScrollTrigger);

const GatewayArrowIcon = ({ size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 20 20"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className="pq-gw__arrow"
  >
    <path
      d="M3.5 10H16.5M16.5 10L11.25 4.75M16.5 10L11.25 15.25"
      stroke="currentColor"
      strokeWidth="1.45"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * Super EZ Tour — WEB-PQ-GATEWAY · Phu Quoc Commerce Gateway ("Your Island, Your Journey")
 *
 * Positioned between SC06 Taste of the Island (`#island-taste`) and SC07 Shared Signature
 * Brand Ending (`#final-cta`) on `/destinations/phu-quoc`.
 *
 * Architecture & Governance:
 * - 100% live canonical data via `useCatalog` (`superez_catalog.published_products` — zero
 *   hardcoded products, zero archived/deleted/unpublished/illustrative items, zero fake prices).
 * - Never preloads product inventory from SC01 (mounts lazily inside `ViewportSceneController`).
 * - Natural scrubbed GSAP ScrollTrigger choreography across 4 phases (Invitation → Discover
 *   Your Options → Make It Yours → Commerce Entry) with NO long pin or scroll trap; every CTA
 *   is immediately actionable when visible.
 * - Full `WEB-PERF` + `GOV-01..12` parity across all viewports and input methods (Mouse, Touch,
 *   Keyboard via `useUniversalInput` + `pointercancel` cleanup; static ONLY on `prefers-reduced-motion`).
 */
const PhuQuocCommerceGateway = () => {
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const copy = PHU_QUOC_GATEWAY_COPY[locale] || PHU_QUOC_GATEWAY_COPY.ko;

  const cinematic = useResponsiveCinematicProfile();
  const inputState = useUniversalInput();
  const useStaticMode = cinematic.useStaticFallback;

  // Query live canonical Phu Quoc catalog ONLY after ViewportSceneController mounts this section
  const catalogQueryPath = useMemo(() => {
    if (marketplaceEnabled) {
      return catalogPaths.products({
        destination: PHU_QUOC_DESTINATION_ID,
        privateTourPlacement: 'destination',
        limit: '50',
      });
    }
    return catalogPaths.featured({
      destination: PHU_QUOC_DESTINATION_ID,
      placement: 'destination',
      limit: '50',
    });
  }, []);

  const { data, loading, error, retry } = useCatalog(catalogQueryPath);

  const categories = useMemo(
    () =>
      buildPhuQuocGatewayCategories(data?.items, {
        isMarketplaceEnabled: marketplaceEnabled,
      }),
    [data]
  );

  const primaryCtaHref = resolvePhuQuocPrimaryCtaHref();
  const secondaryMarketplaceHref = resolvePhuQuocMarketplaceHref(marketplaceEnabled);

  const personalizedSuggestions = useMemo(() => {
    const visited = readPhuQuocSession().visitedIds || [];
    if (!visited.length || !categories.length) return [];
    const liveCatIds = new Set(categories.map((c) => c.id));
    const chips = [];
    for (const worldId of visited) {
      const rule = PERSONALIZED_JOURNEY_MAP[worldId];
      if (!rule) continue;
      const matchedCatId = rule.categories.find((cid) => liveCatIds.has(cid));
      if (!matchedCatId) continue;
      const catObj = categories.find((c) => c.id === matchedCatId);
      if (catObj?.to) {
        chips.push({ id: worldId, label: rule[locale] || rule.ko, to: catObj.to });
      }
      if (chips.length >= 2) break;
    }
    return chips;
  }, [categories, locale]);

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const mosaicRef = useRef(null);
  const ctaRef = useRef(null);

  // Release Blink responsive image listeners on unmount (GOV-07)
  useLayoutEffect(() => {
    const rootEl = sectionRef.current;
    return () => {
      releaseResponsiveImageListeners(rootEl);
    };
  }, []);

  // Touch & pointer tactile state with strict pointercancel cleanup (GOV-10)
  const handleCardPointerDown = useCallback((e) => {
    e.currentTarget.setAttribute('data-input-active', 'true');
  }, []);

  const clearCardPointerState = useCallback((e) => {
    e.currentTarget.removeAttribute('data-input-active');
  }, []);

  // Scroll-driven 4-phase editorial reveal (NO long pin, NO wheel lock, active across all devices)
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof window === 'undefined' || useStaticMode) return undefined;

    const travel = cinematic.motionScale;
    const categoryCount = categories.length;

    const ctx = gsap.context(() => {
      // PHASE 01 — INVITATION (0–20%): Gentle typography masking reveal
      const eyebrow = sectionEl.querySelector('.pq-gw__eyebrow');
      const titleLines = sectionEl.querySelectorAll('.pq-gw__title-inner');
      const lead = sectionEl.querySelector('.pq-gw__lead');

      const headerTl = gsap.timeline({
        scrollTrigger: {
          id: 'phu-quoc-gateway-invitation',
          trigger: headerRef.current || sectionEl,
          start: 'top 92%',
          end: 'top 46%',
          scrub: 0.5,
          invalidateOnRefresh: true,
          refreshPriority: -11,
        },
      });

      if (eyebrow) {
        headerTl.fromTo(
          eyebrow,
          { opacity: 0, y: 14 * travel },
          { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' },
          0
        );
      }

      titleLines.forEach((line, idx) => {
        headerTl.fromTo(
          line,
          { yPercent: 102, clipPath: 'inset(0% 0% 100% 0%)', opacity: 0 },
          {
            yPercent: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            duration: 0.55,
            ease: 'power3.out',
            immediateRender: true,
          },
          0.08 + idx * 0.14
        );
      });

      if (lead) {
        headerTl.fromTo(
          lead,
          { opacity: 0, y: 16 * travel },
          { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', immediateRender: true },
          0.34
        );
      }

      // PHASE 02 & 03 — DISCOVER YOUR OPTIONS & MAKE IT YOURS (20–90%):
      // Staggered photographic masking + subtle image scale + natural scroll parallax
      const cards = gsap.utils.toArray('.pq-gw__card', sectionEl);
      if (cards.length > 0) {
        const mosaicTl = gsap.timeline({
          scrollTrigger: {
            id: 'phu-quoc-gateway-mosaic',
            trigger: mosaicRef.current || sectionEl,
            start: 'top 90%',
            end: 'top 34%',
            scrub: 0.5,
            invalidateOnRefresh: true,
            refreshPriority: -11,
          },
        });

        cards.forEach((card, idx) => {
          const img = card.querySelector('.pq-gw__card-img');
          mosaicTl.fromTo(
            card,
            {
              opacity: 0,
              y: 30 * travel,
              clipPath: 'inset(8% 0% 10% 0% round 18px)',
            },
            {
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0% round 18px)',
              duration: 0.58,
              ease: 'power3.out',
              immediateRender: true,
            },
            idx * 0.09
          );

          if (img) {
            mosaicTl.fromTo(
              img,
              { scale: 1.09 },
              { scale: 1.01, duration: 0.65, ease: 'power2.out', immediateRender: true },
              idx * 0.09
            );
          }

          // Subtle per-card vertical parallax while scrolling through the mosaic
          const parallaxEl = card.querySelector('.pq-gw__card-parallax');
          if (parallaxEl) {
            const shift = (idx < 2 ? 4.5 : 3.5) * travel;
            gsap.fromTo(
              parallaxEl,
              { yPercent: -shift },
              {
                yPercent: shift,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: true,
                  invalidateOnRefresh: true,
                  refreshPriority: -11,
                },
              }
            );
          }
        });
      }

      // PHASE 04 — COMMERCE ENTRY (90–100%): Clean CTA reveal (immediately clickable)
      const ctaStage = ctaRef.current;
      if (ctaStage) {
        const ctaParts = gsap.utils.toArray('.pq-gw__cta-reveal', ctaStage);
        const ctaTl = gsap.timeline({
          scrollTrigger: {
            id: 'phu-quoc-gateway-cta',
            trigger: ctaStage,
            start: 'top 96%',
            end: 'top 74%',
            scrub: 0.4,
            invalidateOnRefresh: true,
            refreshPriority: -11,
          },
        });

        ctaParts.forEach((part, idx) => {
          ctaTl.fromTo(
            part,
            { opacity: 0, y: 18 * travel },
            { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out', immediateRender: true },
            idx * 0.1
          );
        });
      }
    }, sectionRef);

    // Sync ScrollTrigger coordinates when upstream pinned scenes or live categories settle
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    }, 120);

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, [useStaticMode, cinematic.profile, cinematic.motionScale, categories.length]);

  const dataState = loading
    ? 'loading'
    : error
      ? 'unavailable'
      : categories.length > 0
        ? 'ready'
        : 'empty';

  return (
    <section
      ref={sectionRef}
      className={`pq-gw ${useStaticMode ? 'pq-gw--static' : ''}`}
      data-scene-id="commerce-gateway"
      data-destination={PHU_QUOC_DESTINATION_ID}
      data-marketplace-enabled={marketplaceEnabled ? 'true' : 'false'}
      data-catalog-state={dataState}
      data-category-count={categories.length}
      data-profile={cinematic.profile}
      data-input-mode={inputState.activeInputMode}
      data-renderer={useStaticMode ? 'static' : 'css-gpu'}
      aria-label={copy.eyebrow}
    >
      {/* Subtle sunlit coastal linen accent hairlines (no full dark overlay) */}
      <div className="pq-gw__ambient" aria-hidden="true">
        <span className="pq-gw__glow pq-gw__glow--teal" />
        <span className="pq-gw__glow pq-gw__glow--sunset" />
      </div>

      <div className="pq-gw__container">
        {/* PHASE 01 — INVITATION */}
        <header className="pq-gw__header" ref={headerRef}>
          <div className="pq-gw__eyebrow">
            <span className="pq-gw__eyebrow-rule" aria-hidden="true" />
            <span>{copy.eyebrow}</span>
            <span className="pq-gw__eyebrow-rule" aria-hidden="true" />
          </div>

          <h2 className="pq-gw__title">
            {copy.headlineLines.map((line) => (
              <span className="pq-gw__title-mask" key={line}>
                <span className="pq-gw__title-inner">{line}</span>
              </span>
            ))}
          </h2>

          <p className="pq-gw__lead">{copy.lead}</p>
        </header>

        {personalizedSuggestions.length > 0 && (
          <div className="pq-gw__for-you" aria-label={isKorean ? '탐험 맞춤 추천' : 'Gợi ý theo hành trình đã xem'}>
            {personalizedSuggestions.map((s) => (
              <Link key={s.id} to={s.to} className="pq-gw__for-you-chip">
                <span>{s.label}</span>
                <GatewayArrowIcon size={13} />
              </Link>
            ))}
          </div>
        )}

        {/* PHASE 02 & 03 — SIGNATURE EDITORIAL MOSAIC (100% Live Published Categories) */}
        <div
          className="pq-gw__mosaic-wrap"
          ref={mosaicRef}
          aria-live="polite"
        >
          {loading && (
            <div className="pq-gw__skeleton" role="status" aria-label={copy.loadingText}>
              <div className="pq-gw__skeleton-card pq-gw__skeleton-card--wide" />
              <div className="pq-gw__skeleton-card pq-gw__skeleton-card--tall" />
              <div className="pq-gw__skeleton-card pq-gw__skeleton-card--trio" />
              <div className="pq-gw__skeleton-card pq-gw__skeleton-card--trio" />
              <div className="pq-gw__skeleton-card pq-gw__skeleton-card--trio" />
              <p className="pq-gw__status-note">{copy.loadingText}</p>
            </div>
          )}

          {!loading && error && (
            <div className="pq-gw__notice" role="region" aria-label={copy.unavailableTitle}>
              <h3 className="pq-gw__notice-title">{copy.unavailableTitle}</h3>
              <p className="pq-gw__notice-desc">{copy.unavailableDesc}</p>
              <button
                type="button"
                className="pq-gw__retry-btn"
                onClick={retry}
                onPointerDown={handleCardPointerDown}
                onPointerUp={clearCardPointerState}
                onPointerLeave={clearCardPointerState}
                onPointerCancel={clearCardPointerState}
              >
                {copy.retryLabel}
              </button>
            </div>
          )}

          {!loading && !error && categories.length === 0 && (
            <div className="pq-gw__notice" role="region" aria-label={copy.emptyTitle}>
              <h3 className="pq-gw__notice-title">{copy.emptyTitle}</h3>
              <p className="pq-gw__notice-desc">{copy.emptyDesc}</p>
            </div>
          )}

          {!loading && !error && categories.length > 0 && (
            <div
              className={`pq-gw__mosaic pq-gw__mosaic--count-${categories.length}`}
              role="list"
              aria-label={copy.mosaicAria}
            >
              {categories.map((cat) => {
                const imgProps = getResponsiveImageProps(cat.media, {
                  preset: cat.layoutRole === 'hero-wide' || cat.layoutRole === 'solo' ? 'fullscreen' : 'card',
                  priority: false,
                });
                return (
                  <Link
                    key={cat.id}
                    to={cat.to}
                    role="listitem"
                    className={`pq-gw__card pq-gw__card--${cat.layoutRole}`}
                    data-category-id={cat.id}
                    onPointerDown={handleCardPointerDown}
                    onPointerUp={clearCardPointerState}
                    onPointerLeave={clearCardPointerState}
                    onPointerCancel={clearCardPointerState}
                  >
                    <div className="pq-gw__card-media">
                      <div className="pq-gw__card-parallax">
                        <img
                          {...imgProps}
                          loading="eager"
                          alt={cat.media?.alt?.[locale] || cat.name[locale]}
                          className="pq-gw__card-img"
                          style={{ objectPosition: cat.objectPosition }}
                        />
                      </div>
                    </div>

                    {/* Localized editorial caption plinth — never darkens full photograph */}
                    <div className="pq-gw__card-plinth">
                      <div className="pq-gw__card-meta">
                        <span className="pq-gw__card-index">{cat.index}</span>
                        <span className="pq-gw__card-kicker">{cat.kicker[locale]}</span>
                      </div>
                      <h3 className="pq-gw__card-title">{cat.name[locale]}</h3>
                      <p className="pq-gw__card-desc">{cat.description[locale]}</p>
                      <span className="pq-gw__card-action">
                        <span>{copy.cardAction}</span>
                        <GatewayArrowIcon size={16} />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* PHASE 04 — COMMERCE ENTRY (Immediately Actionable Verified Route) */}
        <footer className="pq-gw__cta-stage" ref={ctaRef}>
          <div className="pq-gw__cta-actions pq-gw__cta-reveal">
            <Link
              to={primaryCtaHref}
              className="pq-gw__primary-cta"
              onPointerDown={handleCardPointerDown}
              onPointerUp={clearCardPointerState}
              onPointerLeave={clearCardPointerState}
              onPointerCancel={clearCardPointerState}
            >
              <span>{copy.primaryCta}</span>
              <GatewayArrowIcon size={18} />
            </Link>

            {secondaryMarketplaceHref && (
              <Link
                to={secondaryMarketplaceHref}
                className="pq-gw__secondary-cta"
                onPointerDown={handleCardPointerDown}
                onPointerUp={clearCardPointerState}
                onPointerLeave={clearCardPointerState}
                onPointerCancel={clearCardPointerState}
              >
                <span>{copy.secondaryMarketplaceCta}</span>
                <GatewayArrowIcon size={16} />
              </Link>
            )}
          </div>

          <p className="pq-gw__slogan pq-gw__cta-reveal">{copy.slogan}</p>
        </footer>
      </div>
    </section>
  );
};

export default PhuQuocCommerceGateway;
