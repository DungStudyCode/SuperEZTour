import React, { Suspense, useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { catalogPaths, useCatalog } from '../../../../pages/Marketplace/catalogClient';
import { marketplaceEnabled } from '../../../../pages/Marketplace/paths';
import {
  SectionErrorBoundary,
  SmartLoadingShell,
  lazyWithRetry,
  useRenderingTier,
} from '../../../../core/performance';
import { getLenis } from '../../../../utils/lenisManager';
import { scheduleScrollTriggerRefresh } from '../DaNang/ViewportLazySection';
import { PHU_QUOC_CHAPTERS, matchChapterProducts } from './exploreTastePhuQuoc.data';
import {
  UNIVERSE_PHASES,
  createInitialUniverseState,
  islandUniverseReducer,
  isWorldLockedOpen,
} from './islandUniverseState';
import {
  readPhuQuocSession,
  recordVisitedWorld,
  writePhuQuocSession,
} from './phuQuocSessionState';
import LivingIslandMap from './LivingIslandMap';
import WorldExperienceStage from './WorldExperienceStage';
import NorthernIslandWorld from './NorthernIslandWorld';
import WestCoastWorld from './WestCoastWorld';
import './PhuQuocIslandUniverseScene.css';

const EastIslandWorld = lazyWithRetry(() => import('./EastIslandWorld'));
const SouthIslandWorld = lazyWithRetry(() => import('./SouthIslandWorld'));
const ThreeIslandsWorld = lazyWithRetry(() => import('./ThreeIslandsWorld'));
const HonThomWorld = lazyWithRetry(() => import('./HonThomWorld'));

export const WORLD_HASH_BY_ID = Object.freeze({
  'bac-dao': '#north-island',
  'trung-tam-tay': '#west-coast',
  'dong-dao': '#east-island',
  'nam-dao': '#south-island',
  'hon-thom': '#hon-thom',
  'cum-ba-dao': '#three-islands',
});

const WORLD_BY_HASH = Object.freeze({
  '#island-taste': { worldId: 'trung-tam-tay', section: 'culinary' },
  '#north-island': { worldId: 'bac-dao' },
  '#west-coast': { worldId: 'trung-tam-tay' },
  '#east-island': { worldId: 'dong-dao' },
  '#south-island': { worldId: 'nam-dao' },
  '#hon-thom': { worldId: 'hon-thom' },
  '#three-islands': { worldId: 'cum-ba-dao' },
});

const LEGACY_CLUSTER_MAP = Object.freeze({
  'hon-mong-tay': 'hon-mong-tay',
  'hon-gam-ghi': 'hon-gam-ghi',
  'hon-may-rut': 'hon-may-rut',
});

gsap.registerPlugin(ScrollTrigger);

const ENTER_MS = 680;
const RETURN_MS = 560;
const PIN_END_PERCENT = 320; // ~130vh interactive discovery hold + smooth opening & exit

/**
 * WEB-PQ-SC05-V3.1 — PHU QUOC: THE ISLAND UNIVERSE (Pinned Interactive Sequence)
 *
 * Unifies Phase 01 (Cinematic Ocean Rise & Coastline Reveal) and Phase 02 (Living Island Map)
 * into ONE continuous GSAP ScrollTrigger pinned stage (`refreshPriority: -8`).
 * - Natural reading/interaction hold (`0.44 -> 0.90` of pin progress) prevents accidental skip.
 * - Zero forced wheel/touch/keyboard trap: guests can scroll on freely OR click Exit to Commerce Gateway.
 * - Preserves exact scroll position & visited state when entering and returning from any of the 8 worlds.
 * - Keeps `#island-taste` deep-link compatibility (opens `trung-tam-tay` -> Culinary Discovery).
 */
const PhuQuocIslandUniverseScene = ({ onOpenConsultModal }) => {
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const location = useLocation();
  const navigate = useNavigate();
  const { reducedMotion } = useRenderingTier();

  const pinSectionRef = useRef(null);
  const triggerRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const transitionTokenRef = useRef(0);
  const savedScrollYRef = useRef(null);
  const lastAppliedHashRef = useRef('');

  const initialSessionRef = useRef(null);
  if (initialSessionRef.current === null) {
    initialSessionRef.current = readPhuQuocSession();
  }
  const hasWorldDeepLink = Boolean(WORLD_BY_HASH[location.hash]);

  const [revealProgress, setRevealProgress] = useState(() =>
    reducedMotion ||
    location.hash === '#island-wonders' ||
    (!hasWorldDeepLink && initialSessionRef.current.returningFromWorld)
      ? 0.66
      : 0
  );
  const [hasInteracted, setHasInteracted] = useState(
    () => Boolean(initialSessionRef.current.visitedIds.length > 0 || initialSessionRef.current.lastVisitedWorldId)
  );

  const [state, dispatch] = useReducer(
    islandUniverseReducer,
    undefined,
    () =>
      createInitialUniverseState({
        phase: UNIVERSE_PHASES.MAP_READY,
        visitedIds: initialSessionRef.current.visitedIds,
        lastVisitedWorldId: initialSessionRef.current.lastVisitedWorldId,
        openingCompleted:
          initialSessionRef.current.visitedIds.length > 0 ||
          Boolean(initialSessionRef.current.returningFromWorld),
      })
  );

  // Persist visitedIds, lastVisitedWorldId & clear returning flag cleanly once restored
  useEffect(() => {
    writePhuQuocSession({
      visitedIds: state.visitedIds,
      lastVisitedWorldId: state.lastVisitedWorldId,
    });
  }, [state.visitedIds, state.lastVisitedWorldId]);

  useEffect(() => {
    if (hasWorldDeepLink || !initialSessionRef.current?.returningFromWorld) return;
    writePhuQuocSession({ returningFromWorld: false, lastScrollY: null, lastSceneId: null });
    const jumpToHold = () => {
      const spEl = pinSectionRef.current?.closest('.pin-spacer');
      if (!spEl) return;
      const start = spEl.getBoundingClientRect().top + window.scrollY;
      const span = Math.max(0, spEl.scrollHeight - window.innerHeight);
      if (span <= 0) return;
      const targetY = start + span * 0.66;
      window.scrollTo({ top: targetY, behavior: 'instant' });
      const lenis = getLenis();
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(targetY, { immediate: true, force: true });
      }
      setRevealProgress(0.66);
    };
    const tid = window.setTimeout(jumpToHold, 140);
    return () => window.clearTimeout(tid);
  }, [hasWorldDeepLink]);

  // Lazy-fetch live published Phu Quoc catalog items ONLY once SC05 mounts inside ViewportSceneController
  const catalogQueryPath = useMemo(() => {
    if (marketplaceEnabled) {
      return catalogPaths.products({
        destination: 'phu-quoc',
        privateTourPlacement: 'destination',
        limit: '50',
      });
    }
    return catalogPaths.featured({
      destination: 'phu-quoc',
      placement: 'destination',
      limit: '50',
    });
  }, []);

  const { data: catalogData, loading: catalogLoading } = useCatalog(catalogQueryPath);

  // Single unified GSAP ScrollTrigger pinned timeline (0 duplicate triggers, clean revert on unmount)
  useEffect(() => {
    const el = pinSectionRef.current;
    if (!el) return undefined;

    if (reducedMotion) {
      setRevealProgress(0.62);
      return undefined;
    }

    const ctx = gsap.context(() => {
      const st = ScrollTrigger.create({
        id: 'pq-sc05-island-universe',
        trigger: el,
        start: 'top top',
        end: `+=${PIN_END_PERCENT}%`,
        pin: true,
        pinSpacing: true,
        scrub: 0.35,
        anticipatePin: 1,
        refreshPriority: -8,
        onUpdate: (self) => {
          setRevealProgress(self.progress);
        },
        onRefresh: (self) => {
          if (self.isActive || self.progress > 0) {
            setRevealProgress(self.progress);
          }
        },
      });
      triggerRef.current = st;
    }, el);

    scheduleScrollTriggerRefresh(120);

    return () => {
      triggerRef.current = null;
      ctx.revert();
      scheduleScrollTriggerRefresh(80);
    };
  }, [location.pathname, location.search, navigate, reducedMotion]);

  // Clear pending timers cleanly on unmount
  useEffect(() => {
    return () => {
      if (transitionTimerRef.current) {
        window.clearTimeout(transitionTimerRef.current);
      }
    };
  }, []);

  // PQ10-07: Guarantee RETURNING_TO_MAP / ENTERING_WORLD never hang even after rapid clicks or hash sync
  useEffect(() => {
    if (state.phase === UNIVERSE_PHASES.RETURNING_TO_MAP) {
      const tid = window.setTimeout(() => {
        dispatch({ type: 'FINISH_RETURN_TO_MAP', token: state.transitionToken });
      }, RETURN_MS + 40);
      return () => window.clearTimeout(tid);
    }
    if (state.phase === UNIVERSE_PHASES.ENTERING_WORLD) {
      const tid = window.setTimeout(() => {
        dispatch({ type: 'FINISH_ENTER_WORLD', token: state.transitionToken });
      }, ENTER_MS + 80);
      return () => window.clearTimeout(tid);
    }
    return undefined;
  }, [state.phase, state.transitionToken]);

  // Lock outer document scroll strictly while a fullscreen world overlay is open
  const worldOpen = isWorldLockedOpen(state.phase);
  useEffect(() => {
    if (!worldOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [worldOpen]);

  const clearTimer = () => {
    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
      transitionTimerRef.current = null;
    }
  };

  const handleMarkInteracted = useCallback(() => {
    setHasInteracted(true);
  }, []);

  const handlePreviewWorld = useCallback((worldId) => {
    dispatch({ type: 'PREVIEW_WORLD', worldId });
  }, []);

  const handleClearPreview = useCallback(() => {
    dispatch({ type: 'CLEAR_PREVIEW' });
  }, []);

  const handleEnterWorld = useCallback(
    (worldId, options = {}) => {
      if (!worldId) return;
      clearTimer();
      setHasInteracted(true);

      // Route legacy individual southern island IDs transparently into the unified Three Islands world
      const legacyPart = LEGACY_CLUSTER_MAP[worldId];
      const resolvedWorldId = legacyPart ? 'cum-ba-dao' : worldId;
      recordVisitedWorld(resolvedWorldId);
      const resolvedSection = options.section || legacyPart || 'overview';
      const canonicalHash = WORLD_HASH_BY_ID[resolvedWorldId];
      if (canonicalHash) {
        lastAppliedHashRef.current = canonicalHash;
        if (window.location.hash !== canonicalHash) {
          navigate({ pathname: location.pathname, search: location.search, hash: canonicalHash }, { replace: true });
        }
      }

      // Snapshot exact scroll position inside the pinned map hold so Return never skips to Gateway!
      if (!isWorldLockedOpen(state.phase)) {
        const st = triggerRef.current;
        if (st && typeof window !== 'undefined') {
          const minHoldY = st.start + (st.end - st.start) * 0.56;
          const maxHoldY = st.start + (st.end - st.start) * 0.84;
          savedScrollYRef.current = Math.min(Math.max(window.scrollY, minHoldY), maxHoldY);
        } else {
          // Deep-link mount before ScrollTrigger settles: let handleReturnToMap compute live Map Hold
          savedScrollYRef.current = null;
        }
      }

      const instant = Boolean(reducedMotion || options.instant);
      const nextToken = transitionTokenRef.current + 1;
      transitionTokenRef.current = nextToken;
      dispatch({
        type: 'ENTER_WORLD',
        worldId: resolvedWorldId,
        section: resolvedSection,
        landmarkId: options.landmarkId || null,
        instant,
        token: nextToken,
      });
      if (!instant) {
        transitionTimerRef.current = window.setTimeout(() => {
          dispatch({ type: 'FINISH_ENTER_WORLD', token: nextToken });
        }, ENTER_MS);
      }
    },
    [location.pathname, location.search, navigate, reducedMotion, state.phase]
  );

  const handleReturnToMap = useCallback(() => {
    clearTimer();
    lastAppliedHashRef.current = '';
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('superez:cancel-anchor-settle'));
      if (window.location.hash) {
        // PQ06-01: Clear world hash completely on return to map so subsequent Back #2 from Services/PDP
        // restores the exact SC06 scrollAnchor instead of getting trapped at #island-wonders!
        window.history.replaceState(null, '', `${location.pathname}${location.search}`);
      }
    }
    const instant = Boolean(reducedMotion);
    const nextToken = transitionTokenRef.current + 1;
    transitionTokenRef.current = nextToken;
    dispatch({ type: 'RETURN_TO_MAP', instant, token: nextToken });

    const restoreScroll = () => {
      if (typeof window === 'undefined') return;
      const st = triggerRef.current;
      const spEl = pinSectionRef.current?.closest('.pin-spacer');
      const liveStart = st
        ? st.start
        : spEl
          ? spEl.getBoundingClientRect().top + window.scrollY
          : 0;
      const liveSpan = st
        ? Math.max(0, st.end - st.start)
        : spEl
          ? Math.max(0, spEl.scrollHeight - window.innerHeight)
          : 0;
      const liveMinHold = liveStart + liveSpan * 0.56;

      let targetY = savedScrollYRef.current;
      if (liveSpan > 0 && (targetY == null || targetY < liveMinHold)) {
        // Deep-link return (no valid saved scroll inside hold): land directly on interactive Map Hold!
        targetY = liveStart + liveSpan * 0.66;
        savedScrollYRef.current = targetY;
      }
      if (targetY != null) {
        window.scrollTo({ top: targetY, behavior: 'instant' });
        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(targetY, { immediate: true, force: true });
        }
      }
      setHasInteracted(true);
      setRevealProgress((prev) => Math.max(prev, 0.66));
    };

    // Double rAF guarantees body.style.overflow unlock commits before jumping scroll to Map Hold
    window.requestAnimationFrame(() => window.requestAnimationFrame(restoreScroll));
    if (!instant) {
      transitionTimerRef.current = window.setTimeout(() => {
        dispatch({ type: 'FINISH_RETURN_TO_MAP', token: nextToken });
      }, RETURN_MS);
    }
  }, [location.pathname, location.search, navigate, reducedMotion]);

  const handleExitToGateway = useCallback(() => {
    clearTimer();
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('superez:cancel-anchor-settle'));
    }
    setHasInteracted(true);
    writePhuQuocSession({
      visitedIds: state.visitedIds,
      lastVisitedWorldId: state.lastVisitedWorldId || state.activeWorldId,
      returningFromWorld: true,
    });
    dispatch({ type: 'EXIT_TO_GATEWAY' });
    window.requestAnimationFrame(() => {
      const st = triggerRef.current;
      const gatewayEl =
        document.getElementById('commerce-gateway') ||
        document.querySelector('[data-scene-controller="commerce-gateway"]');
      const targetY = st
        ? Math.ceil(st.end + 24)
        : gatewayEl
          ? gatewayEl.getBoundingClientRect().top + window.scrollY
          : null;
      const lenis = getLenis();
      if (targetY !== null) {
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(targetY, {
            duration: reducedMotion ? 0 : 0.9,
            immediate: reducedMotion,
            force: true,
          });
        } else {
          window.scrollTo({
            top: targetY,
            behavior: reducedMotion ? 'auto' : 'smooth',
          });
        }
      } else if (gatewayEl) {
        gatewayEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      }
    });
  }, [location.pathname, location.search, navigate, reducedMotion, state.activeWorldId, state.lastVisitedWorldId, state.visitedIds]);

  const handleSwitchWorld = useCallback(
    (worldId) => {
      handleEnterWorld(worldId, { instant: true });
    },
    [handleEnterWorld]
  );

  // Escape key returns safely from active world back to Living Island Map
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (worldOpen) {
          handleReturnToMap();
        } else if (state.phase === UNIVERSE_PHASES.DESTINATION_PREVIEW) {
          handleClearPreview();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleClearPreview, handleReturnToMap, state.phase, worldOpen]);

  // Canonical deep-link sync across all worlds (handles direct URL, refresh, Back/Forward, no stale #three-islands!)
  useEffect(() => {
    const match = WORLD_BY_HASH[location.hash];
    if (match) {
      if (lastAppliedHashRef.current !== location.hash && window.location.hash === location.hash) {
        lastAppliedHashRef.current = location.hash;
        handleEnterWorld(match.worldId, { section: match.section, instant: true });
      }
    } else if (location.hash === '#island-wonders' || location.hash === '') {
      if (lastAppliedHashRef.current && lastAppliedHashRef.current !== location.hash && isWorldLockedOpen(state.phase)) {
        lastAppliedHashRef.current = location.hash;
        dispatch({ type: 'RETURN_TO_MAP', instant: true });
      } else {
        lastAppliedHashRef.current = location.hash;
      }
    }
  }, [location.hash, handleEnterWorld, state.phase]);

  // Also handle native browser hashchange (e.g., Back/Forward between #three-islands <-> #hon-thom)
  useEffect(() => {
    const onHashChange = () => {
      const h = window.location.hash;
      const match = WORLD_BY_HASH[h];
      if (match) {
        if (lastAppliedHashRef.current !== h) {
          lastAppliedHashRef.current = h;
          handleEnterWorld(match.worldId, { section: match.section, instant: true });
        }
      } else if (isWorldLockedOpen(state.phase)) {
        lastAppliedHashRef.current = h;
        dispatch({ type: 'RETURN_TO_MAP', instant: true });
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [handleEnterWorld, state.phase]);

  const activeChapter = useMemo(
    () => PHU_QUOC_CHAPTERS.find((c) => c.id === state.activeWorldId) || null,
    [state.activeWorldId]
  );

  const matchedProducts = useMemo(
    () => (activeChapter ? matchChapterProducts(activeChapter, catalogData?.items) : []),
    [activeChapter, catalogData?.items]
  );

  const mapTransitionState =
    state.phase === UNIVERSE_PHASES.ENTERING_WORLD
      ? 'entering'
      : state.phase === UNIVERSE_PHASES.RETURNING_TO_MAP
        ? 'returning'
        : 'idle';

  return (
    <div id="island-wonders" className="pq-universe-root" data-universe-phase={state.phase}>
      {/* Single Unified Pinned Cinematic Stage (Opening -> Interactive Discovery Hold -> Graceful Exit) */}
      <section ref={pinSectionRef} className="pq-universe-pinned-stage">
        <LivingIslandMap
          locale={locale}
          chapters={PHU_QUOC_CHAPTERS}
          visitedIds={state.visitedIds}
          previewWorldId={state.previewWorldId}
          revealProgress={revealProgress}
          hasInteracted={hasInteracted}
          transitionState={mapTransitionState}
          transitionWorldId={
            mapTransitionState === 'returning'
              ? state.lastVisitedWorldId
              : state.activeWorldId || state.lastVisitedWorldId
          }
          onMarkInteracted={handleMarkInteracted}
          onPreviewWorld={handlePreviewWorld}
          onClearPreview={handleClearPreview}
          onEnterWorld={handleEnterWorld}
          onExitToGateway={handleExitToGateway}
        />
      </section>

      {/* Active Destination World Stage: World 01 & World 02 use bespoke editorial journeys; Worlds 03-08 preserved verbatim */}
      {worldOpen && activeChapter ? (
        activeChapter.id === 'bac-dao' ? (
          <NorthernIslandWorld
            locale={locale}
            phase={state.phase}
            catalogItems={catalogData?.items || []}
            onReturnToMap={handleReturnToMap}
            onExitToGateway={handleExitToGateway}
            onOpenConsultModal={onOpenConsultModal}
          />
        ) : activeChapter.id === 'trung-tam-tay' ? (
          <WestCoastWorld
            locale={locale}
            phase={state.phase}
            initialSection={state.initialSection}
            onReturnToMap={handleReturnToMap}
            onExitToGateway={handleExitToGateway}
          />
        ) : activeChapter.id === 'dong-dao' ? (
          <SectionErrorBoundary sectionId="pq-east-island">
            <Suspense
              fallback={
                <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: '#102f38' }}>
                  <SmartLoadingShell locale={locale} />
                </div>
              }
            >
              <EastIslandWorld
                locale={locale}
                phase={state.phase}
                onReturnToMap={handleReturnToMap}
                onExitToGateway={handleExitToGateway}
              />
            </Suspense>
          </SectionErrorBoundary>
        ) : activeChapter.id === 'nam-dao' ? (
          <SectionErrorBoundary sectionId="pq-south-island">
            <Suspense
              fallback={
                <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: '#08182e' }}>
                  <SmartLoadingShell locale={locale} />
                </div>
              }
            >
              <SouthIslandWorld
                locale={locale}
                phase={state.phase}
                onReturnToMap={handleReturnToMap}
                onSwitchWorld={handleSwitchWorld}
                onExitToGateway={handleExitToGateway}
              />
            </Suspense>
          </SectionErrorBoundary>
        ) : activeChapter.id === 'hon-thom' ? (
          <SectionErrorBoundary sectionId="pq-hon-thom">
            <Suspense
              fallback={
                <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: '#0b2941' }}>
                  <SmartLoadingShell locale={locale} />
                </div>
              }
            >
              <HonThomWorld
                locale={locale}
                phase={state.phase}
                onReturnToMap={handleReturnToMap}
                onExitToGateway={handleExitToGateway}
              />
            </Suspense>
          </SectionErrorBoundary>
        ) : activeChapter.id === 'cum-ba-dao' ? (
          <SectionErrorBoundary sectionId="pq-three-islands">
            <Suspense
              fallback={
                <div style={{ position: 'fixed', inset: 0, zIndex: 1200, background: '#061a2b' }}>
                  <SmartLoadingShell locale={locale} />
                </div>
              }
            >
              <ThreeIslandsWorld
                locale={locale}
                phase={state.phase}
                initialSection={state.initialSection !== 'overview' ? state.initialSection : null}
                onReturnToMap={handleReturnToMap}
                onExitToGateway={handleExitToGateway}
              />
            </Suspense>
          </SectionErrorBoundary>
        ) : (
          <WorldExperienceStage
            chapter={activeChapter}
            allChapters={PHU_QUOC_CHAPTERS}
            locale={locale}
            phase={state.phase}
            initialSection={state.initialSection}
            matchedProducts={matchedProducts}
            catalogLoading={catalogLoading}
            onReturnToMap={handleReturnToMap}
            onSwitchWorld={handleSwitchWorld}
            onExitToGateway={handleExitToGateway}
            onOpenConsultModal={onOpenConsultModal}
          />
        )
      ) : null}
    </div>
  );
};

export default PhuQuocIslandUniverseScene;
