import React, { useCallback, useEffect } from 'react';
import { useNavigationType } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import PhuQuocLivingIslandScene from './PhuQuocLivingIslandScene';
import PhuQuocMobileNavDock from './mobile/PhuQuocMobileNavDock';
import { readPhuQuocSession, writePhuQuocSession } from './phuQuocSessionState';
import { getLenis } from '../../../../utils/lenisManager';
import { scheduleScrollTriggerRefresh } from '../DaNang/ViewportLazySection';
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  lazyWithRetry,
  SectionErrorBoundary,
  ViewportSceneController,
} from '../../../../core/performance';

const loadIslandPostcards = () => import('./SignatureIslandPostcards');
const loadTropicalClimate = () =>
  Promise.all([
    import('../ClimateExplorer/SignatureClimateExplorer'),
    import('./mobile/PhuQuocMobileClimateExplorer'),
    import('../../data/climate/phu-quoc.climate'),
  ]).then(([explorerMod, mobileMod, dataMod]) => {
    const SharedExplorer = explorerMod.default;
    const MobileExplorer = mobileMod.default;
    const climateData = dataMod.PHU_QUOC_CLIMATE_DATA;
    const BoundPhuQuocClimate = () => {
      const isMobile =
        typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches;
      return isMobile ? (
        <MobileExplorer climateData={climateData} />
      ) : (
        <SharedExplorer climateData={climateData} />
      );
    };
    return { default: BoundPhuQuocClimate };
  });
const loadIntoTheBlue = () => import('./PhuQuocIntoTheBlueScene');
const loadIslandUniverse = () => import('./PhuQuocIslandUniverseScene');
const loadCommerceGateway = () => import('./PhuQuocCommerceGateway');
const loadBrandEnding = () => import('../BrandEnding/SharedSignatureBrandEnding');

const SignatureIslandPostcards = lazyWithRetry(loadIslandPostcards);
const PhuQuocTropicalClimate = lazyWithRetry(loadTropicalClimate);
const PhuQuocIntoTheBlueScene = lazyWithRetry(loadIntoTheBlue);
const PhuQuocIslandUniverseScene = lazyWithRetry(loadIslandUniverse);
const PhuQuocCommerceGateway = lazyWithRetry(loadCommerceGateway);
const SharedSignatureBrandEnding = lazyWithRetry(loadBrandEnding);

// Official page flow (WEB-PQ-05-06): standalone SC06 removed and merged into SC05 Explore & Taste!
const PHU_QUOC_SCENE_ORDER = Object.freeze([
  'hero',
  'pearl-island',
  'season',
  'into-the-blue',
  'island-wonders',
  'commerce-gateway',
  'final-cta',
]);
const PRELOAD_POSTCARD_IMAGES = Object.freeze([getPhuQuocMediaSrc('postcard-pearl-nature')]);
const PRELOAD_CLIMATE_IMAGES = Object.freeze([getPhuQuocMediaSrc('climate-coral-reef')]);
const PRELOAD_INTO_THE_BLUE_IMAGES = Object.freeze([getPhuQuocMediaSrc('underwater-surface-horizon')]);
const PRELOAD_EXPLORE_TASTE_IMAGES = Object.freeze([getPhuQuocMediaSrc('wonder-grand-world')]);

/**
 * Phu Quoc Signature Island Journey (`/destinations/phu-quoc`)
 *
 * - SC01 (`#hero`): PA5 The Living Island
 * - SC02 (`#pearl-island`): The Pearl Island — Signature Island Postcards
 * - SC03 (`#season`): Your Perfect Season — Signature Tropical Climate
 * - SC04 (`#into-the-blue`): Into the Blue — The Living Ocean 2.0
 * - SC05 (`#island-wonders`): The Island Universe (real geo map + 8 interactive worlds + integrated SC06 flavors + live catalog)
 *   - Includes zero-height compatibility anchor `#island-taste` routing legacy links to World 02 → Culinary Discovery
 * - Commerce Gateway (`#commerce-gateway`): Your Island, Your Journey
 * - SC07 (`#final-cta`): Shared Signature Brand Ending
 */
const UNIVERSE_HASH_ALIASES = new Set([
  '#island-taste',
  '#north-island',
  '#west-coast',
  '#east-island',
  '#south-island',
  '#hon-thom',
  '#three-islands',
]);

const PhuQuocDiscoveryPage = ({ destination, onOpenConsultModal }) => {
  const navigationType = useNavigationType();
  const handleSceneMounted = useCallback(() => {
    scheduleScrollTriggerRefresh(160);
  }, []);

  // PQ08-01: Prevent mobile address-bar resize from recalculating pin distances & jumping SC05 -> SC04
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 767px)').matches) return undefined;
    try {
      ScrollTrigger.config({ ignoreMobileResize: true });
      return () => ScrollTrigger.config({ ignoreMobileResize: false });
    } catch {
      // ignore if unsupported
    }
    return undefined;
  }, []);

  // PQ08-02: Capture exact CTA top offset at click time so Back #2 restores 0px exact!
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia('(max-width: 767px)').matches) return undefined;
    const onCtaClick = (e) => {
      const cta = e.target?.closest?.('.pq-gw__primary-cta');
      if (!cta) return;
      const y = Math.round(window.scrollY || 0);
      const ctaTop = Math.round(cta.getBoundingClientRect().top);
      const el = document.querySelector('[data-pq-chapter="commerce-gateway"]') || document.getElementById('commerce-gateway');
      const sp = el?.closest?.('.pin-spacer') || el;
      const top = sp ? sp.getBoundingClientRect().top + y : y;
      const offsetPx = Math.max(0, Math.round(y - top));
      writePhuQuocSession({
        lastScrollY: y,
        lastSceneId: 'commerce-gateway',
        scrollAnchor: { sceneId: 'commerce-gateway', offsetRatio: 0.75, offsetPx, ctaTop, scrollY: y },
      });
    };
    document.addEventListener('click', onCtaClick, true);
    return () => document.removeEventListener('click', onCtaClick, true);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const ensureUniverseMounted = () => {
      if (UNIVERSE_HASH_ALIASES.has(window.location.hash)) {
        window.dispatchEvent(
          new CustomEvent('superez:reveal-destination-sections', {
            detail: { targetId: 'island-wonders' },
          })
        );
      }
    };
    ensureUniverseMounted();
    window.addEventListener('hashchange', ensureUniverseMounted);
    return () => window.removeEventListener('hashchange', ensureUniverseMounted);
  }, []);

  // PQ04-06 (WEB-PQ-MOBILE-05): Deterministic section-anchored scroll persistence across
  // multi-step Back/Forward (PQ SC06 -> Services -> Product Detail -> Back #1 -> Back #2).
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const isMobilePq = () => window.matchMedia('(max-width: 767px)').matches;
    if (!isMobilePq()) return undefined;

    const prevScrollRestoration =
      'scrollRestoration' in window.history ? window.history.scrollRestoration : null;
    if (prevScrollRestoration !== null) {
      window.history.scrollRestoration = 'manual';
    }

    const saved = readPhuQuocSession();
    const anchor = saved.scrollAnchor;
    const rawHash = window.location.hash;
    // PQ06-01: Ignore stale #island-wonders hash when returning to a saved SC06/SC07 scrollAnchor
    const isStaleMapHash =
      rawHash === '#island-wonders' &&
      anchor &&
      (anchor.sceneId === 'commerce-gateway' || anchor.sceneId === 'final-cta');
    if (isStaleMapHash) {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}`);
    }
    const hasRealHash = Boolean(rawHash && rawHash !== '#hero' && !isStaleMapHash);
    const hasSavedPos =
      (anchor && typeof anchor.scrollY === 'number' && anchor.scrollY > 40) ||
      (typeof saved.lastScrollY === 'number' && saved.lastScrollY > 40);
    const shouldRestore =
      navigationType === 'POP' && !hasRealHash && !saved.returningFromWorld && hasSavedPos;

    let restoring = shouldRestore;
    let settleGuardUntil = shouldRestore ? Date.now() + 2600 : 0;
    let restoreCleanup = () => {};

    const findSceneEl = (id) =>
      document.querySelector(`[data-pq-chapter="${id}"]`) || document.getElementById(id);

    const resolveAnchorTargetY = (savedAnchor, fallbackY) => {
      if (savedAnchor?.sceneId === 'commerce-gateway' && typeof savedAnchor.ctaTop === 'number') {
        const cta = document.querySelector('.pq-gw__primary-cta');
        if (cta) {
          const absCta = cta.getBoundingClientRect().top + window.scrollY;
          const byCta = Math.round(absCta - savedAnchor.ctaTop);
          if (Math.abs(byCta - (fallbackY || 0)) <= 1200) {
            return byCta;
          }
        }
      }
      if (savedAnchor?.sceneId && savedAnchor.sceneId !== 'hero') {
        const el = findSceneEl(savedAnchor.sceneId);
        if (el) {
          const sp = el.closest('.pin-spacer') || el;
          const top = sp.getBoundingClientRect().top + window.scrollY;
          const h = Math.max(1, sp.getBoundingClientRect().height || sp.scrollHeight);
          // PQ07-01: Prefer exact pixel offsetPx from scene top when present (immune to ±16px height drift)
          if (typeof savedAnchor.offsetPx === 'number' && Number.isFinite(savedAnchor.offsetPx)) {
            const byPx = Math.round(top + Math.max(0, Math.min(h, savedAnchor.offsetPx)));
            if (Math.abs(byPx - (fallbackY || 0)) <= Math.max(600, h * 0.45)) {
              return byPx;
            }
          }
          const byAnchor = Math.round(top + (savedAnchor.offsetRatio || 0) * h);
          if (Math.abs(byAnchor - (fallbackY || 0)) <= Math.max(600, h * 0.45)) {
            return byAnchor;
          }
          return Math.round(top);
        }
      }
      return Math.round(fallbackY || 0);
    };

    if (shouldRestore) {
      window.dispatchEvent(new CustomEvent('superez:cancel-anchor-settle'));
      const targetScene =
        anchor?.sceneId && anchor.sceneId !== 'hero'
          ? anchor.sceneId
          : saved.lastSceneId && saved.lastSceneId !== 'hero'
            ? saved.lastSceneId
            : 'commerce-gateway';
      const fallbackY = anchor?.scrollY ?? saved.lastScrollY ?? 0;

      // Always reveal ALL scenes up to final-cta when restoring deep scroll so GSAP pins match!
      window.dispatchEvent(
        new CustomEvent('superez:reveal-destination-sections', {
          detail: { targetId: fallbackY > 8000 ? 'final-cta' : targetScene },
        })
      );

      let done = false;
      let attempts = 0;
      let stableCount = 0;
      let lastComputedY = -1;
      let timerId = null;

      const forceScrollTo = (y) => {
        window.scrollTo({ top: y, behavior: 'instant' });
        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(y, { immediate: true, force: true });
        }
      };

      const applyScroll = () => {
        if (done) return;
        attempts += 1;
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        const sceneEl = findSceneEl(targetScene);
        const hasLoadedScene = Boolean(
          sceneEl && sceneEl.getBoundingClientRect().height > 120
        );
        const desiredY = resolveAnchorTargetY(anchor, fallbackY);
        const clamped = Math.max(0, Math.min(desiredY, maxScroll));

        if (maxScroll >= Math.min(desiredY, fallbackY) - 48 && hasLoadedScene) {
          if (Math.abs(desiredY - lastComputedY) <= 2) {
            stableCount += 1;
          } else {
            stableCount = 0;
            lastComputedY = desiredY;
          }
          forceScrollTo(clamped);
          const targetIdx = PHU_QUOC_SCENE_ORDER.indexOf(targetScene);
          const allUpstreamReady =
            targetIdx <= 1 ||
            PHU_QUOC_SCENE_ORDER.slice(1, targetIdx + 1).every((id) => {
              const el = findSceneEl(id);
              return el && el.getBoundingClientRect().height > 120;
            });
          if ((allUpstreamReady && stableCount >= 3) || attempts >= 32) {
            done = true;
            restoring = false;
            settleGuardUntil = Date.now() + 700;
            if (ro) ro.disconnect();
            return;
          }
        } else if (attempts >= 44) {
          forceScrollTo(clamped);
          done = true;
          restoring = false;
          settleGuardUntil = Date.now() + 700;
          if (ro) ro.disconnect();
          return;
        }
        timerId = window.setTimeout(applyScroll, 75);
      };

      const onSceneMounted = () => {
        if (!done) {
          scheduleScrollTriggerRefresh(40);
          if (timerId !== null) window.clearTimeout(timerId);
          timerId = window.setTimeout(applyScroll, 85);
        }
      };

      // PQ06-01: Cancel restoration immediately if guest actively scrolls or touches
      const cancelOnUserIntent = () => {
        if (!done) {
          done = true;
          restoring = false;
          settleGuardUntil = 0;
          if (timerId !== null) window.clearTimeout(timerId);
          if (ro) ro.disconnect();
          window.removeEventListener('superez:scene-mounted', onSceneMounted);
        }
      };

      const ro =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => {
              if (!done) {
                if (timerId !== null) window.clearTimeout(timerId);
                timerId = window.setTimeout(applyScroll, 65);
              }
            })
          : null;
      if (ro && document.body) ro.observe(document.body);
      window.addEventListener('superez:scene-mounted', onSceneMounted);
      window.addEventListener('wheel', cancelOnUserIntent, { passive: true, once: true });
      window.addEventListener('touchstart', cancelOnUserIntent, { passive: true, once: true });
      timerId = window.setTimeout(applyScroll, 80);

      restoreCleanup = () => {
        done = true;
        restoring = false;
        if (timerId !== null) window.clearTimeout(timerId);
        if (ro) ro.disconnect();
        window.removeEventListener('superez:scene-mounted', onSceneMounted);
        window.removeEventListener('wheel', cancelOnUserIntent);
        window.removeEventListener('touchstart', cancelOnUserIntent);
      };
    }

    let rafId = null;
    const persistScroll = () => {
      rafId = null;
      if (restoring || Date.now() < settleGuardUntil || !isMobilePq()) return;
      if (window.location.pathname !== '/destinations/phu-quoc') return;
      const y = Math.round(window.scrollY || 0);
      if (y <= 40) return;
      let sceneId = 'hero';
      let offsetRatio = 0;
      let offsetPx = 0;
      const probe = window.innerHeight * 0.42;
      for (const id of PHU_QUOC_SCENE_ORDER) {
        const el = findSceneEl(id);
        if (!el) continue;
        const sp = el.closest('.pin-spacer') || el;
        const rect = sp.getBoundingClientRect();
        if (rect.height > 40 && rect.top <= probe && rect.bottom > window.innerHeight * 0.15) {
          sceneId = id;
          offsetPx = Math.max(0, Math.round(-rect.top));
          offsetRatio = Math.max(0, Math.min(1, -rect.top / Math.max(1, rect.height)));
        }
      }
      const ctaEl = sceneId === 'commerce-gateway' ? document.querySelector('.pq-gw__primary-cta') : null;
      const ctaTop = ctaEl ? Math.round(ctaEl.getBoundingClientRect().top) : undefined;
      writePhuQuocSession({
        lastScrollY: y,
        lastSceneId: sceneId,
        scrollAnchor: ctaTop !== undefined ? { sceneId, offsetRatio, offsetPx, ctaTop, scrollY: y } : { sceneId, offsetRatio, offsetPx, scrollY: y },
      });
    };
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(persistScroll);
    };
    const onPageHide = () => persistScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onPageHide);
    return () => {
      if (!restoring && Date.now() >= settleGuardUntil) {
        persistScroll();
      }
      restoreCleanup();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onPageHide);
      if (prevScrollRestoration !== null) {
        window.history.scrollRestoration = prevScrollRestoration;
      }
    };
  }, [navigationType]);

  return (
    <div
      className="dest-engine dest-engine-immersive dest-engine-discovery dest-theme-phu-quoc"
      data-destination-mode="discovery"
      data-destination="phu-quoc"
      style={{ overflowAnchor: 'none' }}
    >
      <DestinationHeader destination={destination} onOpenConsultModal={onOpenConsultModal} />

      {/* SC01 — PA5 The Living Island */}
      <SectionErrorBoundary sectionName="Phu Quoc Living Island">
        <div id="hero" data-pq-chapter="hero" data-scene-controller="hero" data-scene-lifecycle="ACTIVE">
          <PhuQuocLivingIslandScene
            destination={destination}
            onOpenConsultModal={onOpenConsultModal}
          />
        </div>
      </SectionErrorBoundary>

      {/* SC02 — The Pearl Island · Signature Island Postcards */}
      <ViewportSceneController
        id="pearl-island"
        minHeight="100vh"
        mobileMinHeight="400svh"
        reducedMotionMinHeight="80vh"
        background="#F5EFE1"
        tone="light"
        lookaheadMargin="3200px 0px"
        mountMargin="2200px 0px"
        preloadChunk={loadIslandPostcards}
        preloadImages={PRELOAD_POSTCARD_IMAGES}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <div data-pq-chapter="pearl-island">
          <SignatureIslandPostcards destination={destination} />
        </div>
      </ViewportSceneController>

      {/* SC03 — Your Perfect Season · Signature Tropical Climate */}
      <ViewportSceneController
        id="season"
        minHeight="100vh"
        mobileMinHeight="142svh"
        reducedMotionMinHeight="80vh"
        background="#F5EFE1"
        tone="light"
        lookaheadMargin="3200px 0px"
        mountMargin="2200px 0px"
        preloadChunk={loadTropicalClimate}
        preloadImages={PRELOAD_CLIMATE_IMAGES}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <div data-pq-chapter="season">
          <PhuQuocTropicalClimate />
        </div>
      </ViewportSceneController>

      {/* SC04 — Into the Blue · The Living Ocean 2.0 */}
      <ViewportSceneController
        id="into-the-blue"
        minHeight="100vh"
        mobileMinHeight="520svh"
        reducedMotionMinHeight="80vh"
        background="#086878"
        tone="dark"
        lookaheadMargin="3200px 0px"
        mountMargin="2200px 0px"
        preloadChunk={loadIntoTheBlue}
        preloadImages={PRELOAD_INTO_THE_BLUE_IMAGES}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <div data-pq-chapter="into-the-blue">
          <PhuQuocIntoTheBlueScene
            destination={destination}
            onOpenConsultModal={onOpenConsultModal}
          />
        </div>
      </ViewportSceneController>

      {/* Zero-height compatibility anchors for direct deep-links (mounts SC05 immediately!) */}
      <div id="island-taste" aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />
      <div id="north-island" aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />
      <div id="west-coast" aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />
      <div id="east-island" aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />
      <div id="south-island" aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />
      <div id="hon-thom" aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />
      <div id="three-islands" aria-hidden="true" style={{ height: 0, overflow: 'hidden' }} />

      {/* SC05 — The Island Universe (8 interactive worlds + real geo map + integrated SC06 flavors) */}
      <ViewportSceneController
        id="island-wonders"
        minHeight="120vh"
        mobileMinHeight="420svh"
        reducedMotionMinHeight="100vh"
        background="#062840"
        tone="dark"
        lookaheadMargin="2200px 0px"
        mountMargin="1400px 0px"
        preloadChunk={loadIslandUniverse}
        preloadImages={PRELOAD_EXPLORE_TASTE_IMAGES}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <div data-pq-chapter="island-wonders">
          <PhuQuocIslandUniverseScene
            onOpenConsultModal={onOpenConsultModal}
          />
        </div>
      </ViewportSceneController>

      {/* Commerce Gateway — Your Island, Your Journey */}
      <ViewportSceneController
        id="commerce-gateway"
        minHeight="95vh"
        mobileMinHeight="256svh"
        reducedMotionMinHeight="75vh"
        background="#F5EFE1"
        tone="light"
        lookaheadMargin="2000px 0px"
        mountMargin="1300px 0px"
        preloadChunk={loadCommerceGateway}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <div data-pq-chapter="commerce-gateway">
          <PhuQuocCommerceGateway />
        </div>
      </ViewportSceneController>

      {/* SC07 — Shared Signature Brand Ending */}
      <ViewportSceneController
        id="final-cta"
        minHeight="100vh"
        mobileMinHeight="201svh"
        reducedMotionMinHeight="80vh"
        background="#051122"
        tone="dark"
        lookaheadMargin="1800px 0px"
        mountMargin="1200px 0px"
        preloadChunk={loadBrandEnding}
        sceneOrder={PHU_QUOC_SCENE_ORDER}
        onMount={handleSceneMounted}
      >
        <div data-pq-chapter="final-cta">
          <SharedSignatureBrandEnding id="final-cta" />
        </div>
      </ViewportSceneController>

      {/* WEB-PQ-MOBILE-V2 — Unified Single Bottom Navigation Dock (<= 767px ONLY) */}
      <PhuQuocMobileNavDock onOpenConsultModal={onOpenConsultModal} />
    </div>
  );
};

export default PhuQuocDiscoveryPage;
