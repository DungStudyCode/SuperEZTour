import React, { useCallback, useEffect } from 'react';
import DestinationHeader from '../DestinationHeader/DestinationHeader';
import PhuQuocLivingIslandScene from './PhuQuocLivingIslandScene';
import PhuQuocMobileNavDock from './mobile/PhuQuocMobileNavDock';
import { readPhuQuocSession, writePhuQuocSession } from './phuQuocSessionState';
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
  const handleSceneMounted = useCallback(() => {
    scheduleScrollTriggerRefresh(160);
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

  // PQ04-06: Exact scroll position & scene persistence across Services / Product Detail -> Back
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const isMobilePq = () => window.matchMedia('(max-width: 767px)').matches;
    const hasHash = Boolean(window.location.hash && window.location.hash !== '#hero');
    const saved = readPhuQuocSession();
    const shouldRestore =
      isMobilePq() &&
      !hasHash &&
      !saved.returningFromWorld &&
      typeof saved.lastScrollY === 'number' &&
      saved.lastScrollY > 40;

    let restoring = shouldRestore;
    let restoreCleanup = () => {};

    if (shouldRestore) {
      const targetY = saved.lastScrollY;
      const targetScene = saved.lastSceneId || 'island-wonders';
      window.dispatchEvent(
        new CustomEvent('superez:reveal-destination-sections', {
          detail: { targetId: targetScene },
        })
      );
      let done = false;
      let attempts = 0;
      let timerId = null;
      const applyScroll = () => {
        if (done) return;
        attempts += 1;
        const maxScroll = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        if (maxScroll >= targetY - 24 || attempts >= 28) {
          const clamped = Math.min(targetY, maxScroll);
          window.scrollTo({ top: clamped, behavior: 'instant' });
          done = true;
          restoring = false;
          if (ro) ro.disconnect();
          return;
        }
        timerId = window.setTimeout(applyScroll, 70);
      };
      const ro =
        typeof ResizeObserver !== 'undefined'
          ? new ResizeObserver(() => {
              if (!done) applyScroll();
            })
          : null;
      if (ro && document.body) ro.observe(document.body);
      timerId = window.setTimeout(applyScroll, 90);
      restoreCleanup = () => {
        done = true;
        restoring = false;
        if (timerId !== null) window.clearTimeout(timerId);
        if (ro) ro.disconnect();
      };
    }

    let rafId = null;
    const persistScroll = () => {
      rafId = null;
      if (restoring || !isMobilePq()) return;
      const y = Math.round(window.scrollY || 0);
      if (y <= 40) return;
      let sceneId = 'hero';
      const probe = window.innerHeight * 0.35;
      for (const id of PHU_QUOC_SCENE_ORDER) {
        const el = document.getElementById(id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probe) sceneId = id;
      }
      writePhuQuocSession({ lastScrollY: y, lastSceneId: sceneId });
    };
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(persistScroll);
    };
    const onPageHide = () => persistScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onPageHide);
    return () => {
      restoreCleanup();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onPageHide);
    };
  }, []);

  return (
    <div
      className="dest-engine dest-engine-immersive dest-engine-discovery dest-theme-phu-quoc"
      data-destination-mode="discovery"
      data-destination="phu-quoc"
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
        mobileMinHeight="90vh"
        reducedMotionMinHeight="80vh"
        background="#F5EFE1"
        tone="light"
        lookaheadMargin="2200px 0px"
        mountMargin="1400px 0px"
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
        mobileMinHeight="90vh"
        reducedMotionMinHeight="80vh"
        background="#F5EFE1"
        tone="light"
        lookaheadMargin="2200px 0px"
        mountMargin="1400px 0px"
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
        mobileMinHeight="90vh"
        reducedMotionMinHeight="80vh"
        background="#086878"
        tone="dark"
        lookaheadMargin="2200px 0px"
        mountMargin="1400px 0px"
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
        mobileMinHeight="110vh"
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
        mobileMinHeight="85vh"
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
        mobileMinHeight="85vh"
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
