import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import { getLenis } from '../../../../utils/lenisManager';
import {
  computeOptimalCanvasSize,
  createManagedRafLoop,
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  useRenderingTier,
} from '../../../../core/performance';
import {
  buildCleanFishCanvases,
  clampExploreOffset,
  createFishSimulation,
  drawLivingOceanFrame,
  getActiveMilestoneIndex,
  getRevealedMarkerIds,
  lerp,
  resolveOceanPhase,
  stepFishSimulation,
} from './livingOceanEngine';
import OceanExperienceLayer from './OceanExperienceLayer';
import './PhuQuocIntoTheBlueScene.css';

gsap.registerPlugin(ScrollTrigger);

// Marine-inspired contextual affordance anchor zones (strictly clear of headline, CTAs, Depth Rail & Mascot!)
const AFFORDANCE_POSITIONS = Object.freeze({
  'coral-kingdom': { left: '24%', top: '70%' },
  'ocean-conservation': { left: '15%', top: '80%' },
  'marine-life': { left: '61%', top: '53%' },
  'ocean-experiences': { left: '68%', top: '72%' },
});

// Mobile strict phase gating:
// - 0.00-0.65: Diving & giant BLUE title (ZERO hotspots)
// - 0.66-0.82: Interactive ocean hotspots strictly below headline
// - 0.82-1.00: ALL hotspots hidden before finale CTAs appear (ZERO hotspot-over-CTA overlap!)
const MOBILE_MARKER_MAX = 0.82;
const MOBILE_MARKER_THRESHOLDS = Object.freeze({
  'coral-kingdom': 0.66,
  'marine-life': 0.68,
  'ocean-conservation': 0.70,
  'ocean-experiences': 0.72,
});

function getScopedMarkerIds(progress, { isStatic = false, isMobile = false } = {}) {
  if (!isMobile) return getRevealedMarkerIds(progress, { isStatic });
  if (isStatic) return Object.keys(MOBILE_MARKER_THRESHOLDS);
  const p = Math.max(0, Math.min(1, Number(progress) || 0));
  if (p >= MOBILE_MARKER_MAX) return [];
  return Object.entries(MOBILE_MARKER_THRESHOLDS)
    .filter(([, threshold]) => p >= threshold)
    .map(([id]) => id);
}

// Coral focus camera targets (shifts live underwater stage + light focus cone!)
const CORAL_CAMERA_TARGETS = Object.freeze({
  'hard-coral': { zoom: 1.32, x: -0.095, y: 0.085, spotX: 0.30, spotY: 0.68 },
  'soft-coral': { zoom: 1.28, x: -0.06, y: 0.075, spotX: 0.38, spotY: 0.72 },
  'reef-balance': { zoom: 1.20, x: -0.03, y: 0.04, spotX: 0.44, spotY: 0.56 },
});

/**
 * Custom minimal marine-inspired SVG emblems replacing generic round dots.
 */
function MarineAffordanceEmblem({ topicId }) {
  if (topicId === 'coral-kingdom') {
    return (
      <svg viewBox="0 0 28 28" className="pq-blue__aff-svg" aria-hidden="true">
        <path
          d="M14 23V12M14 16l-5-4V7M14 14l5-4V6M11 23h6M9 12l-2-1M19 10l2-1"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (topicId === 'marine-life') {
    return (
      <svg viewBox="0 0 28 28" className="pq-blue__aff-svg" aria-hidden="true">
        <path
          d="M4 14c3.5-4.5 9.5-5 14-1.5l5-3.5-1.5 5 1.5 5-5-3.5C13.5 19 7.5 18.5 4 14Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.45"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="9.2" cy="13.4" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (topicId === 'ocean-experiences') {
    return (
      <svg viewBox="0 0 28 28" className="pq-blue__aff-svg" aria-hidden="true">
        <circle cx="14" cy="14" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <path
          d="M14 5.5v3M14 19.5v3M5.5 14h3M19.5 14h3M11.6 16.4l1.4-4 4-1.4-1.4 4-4 1.4Z"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.35"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  // ocean-conservation
  return (
    <svg viewBox="0 0 28 28" className="pq-blue__aff-svg" aria-hidden="true">
      <path
        d="M5 17c2.8-2.2 5.4-2.2 8.2 0s5.4 2.2 9.8 0M14 5c4 3.5 5.2 6.8 3.6 9.8-2.6.6-5.2-1.4-5.2-4.6 0-2 .6-3.7 1.6-5.2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * WEB-PQ-04-INTERACTIVE — INTO THE BLUE: THE LIVING OCEAN 2.0
 *
 * Unifies 3 seamless layers inside ONE live underwater stage:
 *  A. Scroll-driven 6-phase cinematic descent (GSAP ScrollTrigger, refreshPriority: -6)
 *  B. Responsive living underwater environment (ambient parallax, water ripples, reactive solid fish)
 *  C. 4 distinct in-scene interactive ocean experiences (zero generic modals, zero SC04 remount)
 */
const PhuQuocIntoTheBlueScene = ({ destination, onOpenConsultModal }) => {
  const rootRef = useRef(null);
  const cameraRigRef = useRef(null);
  const canvasRef = useRef(null);
  const progressRef = useRef(0);
  const stRef = useRef(null);
  const fishSheetsRef = useRef({ right: null, left: null, clean: [] });
  const fishSimRef = useRef(null);
  const ripplesRef = useRef([]);
  const lastRippleMsRef = useRef(0);
  const lastTriggerRef = useRef(null);
  const savedScrollYRef = useRef(0);

  // Unified Camera State (clean separation: ambient vs. interactive exploration offset)
  const pointerRef = useRef({ active: false, x: 0.5, y: 0.5, isTouch: false, touchUntil: 0 });
  const ambientTargetRef = useRef({ x: 0, y: 0 });
  const cameraStateRef = useRef({
    ambientX: 0,
    ambientY: 0,
    zoom: 1,
    x: 0,
    y: 0,
    spotX: 0.35,
    spotY: 0.65,
    spotOpacity: 0,
  });
  const exploreTargetRef = useRef({ x: 0, y: 0 });
  const activeModeRef = useRef(null);
  const activeCoralTabRef = useRef('hard-coral');
  const trackedGroupRef = useRef(null);
  const exploreStyleRef = useRef('snorkeling');

  // Layer refs (mutated purely by GSAP / DOM attributes — zero React re-renders per scroll frame)
  const surfaceClipRef = useRef(null);
  const surfaceCameraRef = useRef(null);
  const waterlineBandRef = useRef(null);
  const surfaceCopyRef = useRef(null);
  const beneathCopyRef = useRef(null);

  const underwaterBgRef = useRef(null);
  const depthTintRef = useRef(null);
  const titleWrapRef = useRef(null);
  const titleMainRef = useRef(null);
  const titleSubRef = useRef(null);

  const coralMidRef = useRef(null);
  const coralFgRef = useRef(null);
  const coralStoryRef = useRef(null);
  const livingStoryRef = useRef(null);
  const finaleScrimRef = useRef(null);
  const finaleBlockRef = useRef(null);

  // Minimal hairline Depth Indicator refs
  const indicatorFillRef = useRef(null);
  const indicatorDotRef = useRef(null);
  const mobileBarFillRef = useRef(null);
  const mobileLabelRef = useRef(null);
  const milestoneBtnRefs = useRef([]);

  const { tier, reducedMotion, canUseAtmosphericCanvas, maxDpr } = useRenderingTier();
  const useStaticMode = reducedMotion;
  const isCompactBudget = tier !== 'HIGH';

  const data = destination?.intoTheBlue;
  const media = data?.media;
  const locale = destination?.locale === 'vi' ? 'vi' : 'ko';

  const [activeMode, setActiveMode] = useState(null);
  const [activeCoralTab, setActiveCoralTab] = useState('hard-coral');
  const [trackedFishGroup, setTrackedFishGroup] = useState(null);
  const [exploreModeStyle, setExploreModeStyle] = useState('snorkeling');
  const [exploreReadout, setExploreReadout] = useState({ xPct: 0, yPct: 0 });
  const [revealedIds, setRevealedIds] = useState(() =>
    useStaticMode ? getRevealedMarkerIds(1, { isStatic: true }) : []
  );
  const revealedKeyRef = useRef(useStaticMode ? 'all' : '');

  // Keep refs mirrored for the single managed rAF loop
  useEffect(() => { activeModeRef.current = activeMode; }, [activeMode]);
  useEffect(() => { activeCoralTabRef.current = activeCoralTab; }, [activeCoralTab]);
  useEffect(() => { trackedGroupRef.current = trackedFishGroup; }, [trackedFishGroup]);
  useEffect(() => { exploreStyleRef.current = exploreModeStyle; }, [exploreModeStyle]);

  const surfaceImgProps = useMemo(
    () => getResponsiveImageProps(media?.surfaceHorizon, { preset: 'hero', priority: false }),
    [media?.surfaceHorizon]
  );

  const sunlightImgProps = useMemo(
    () => getResponsiveImageProps(media?.underwaterSunlight, { preset: 'hero', priority: false }),
    [media?.underwaterSunlight]
  );

  const coralImgProps = useMemo(
    () => getResponsiveImageProps(media?.coralKingdom, { preset: 'hero', priority: false }),
    [media?.coralKingdom]
  );

  // Lazy-initialize persistent fish simulation once
  if (!fishSimRef.current) {
    fishSimRef.current = createFishSimulation();
  }

  // Preload isolated photorealistic fish spritesheets ONCE & strip neighbor fin artifacts + normalize opacity
  useEffect(() => {
    if (useStaticMode || !media?.fishRight?.src || !media?.fishLeft?.src) return undefined;
    let alive = true;

    const rebuildClean = () => {
      if (!alive) return;
      const { right, left } = fishSheetsRef.current;
      if (right && left) {
        fishSheetsRef.current.clean = buildCleanFishCanvases(right, left);
      }
    };

    const loadSheet = (key, src) => {
      const img = new window.Image();
      img.decoding = 'async';
      img.onload = () => {
        if (!alive) return;
        fishSheetsRef.current[key] = img;
        rebuildClean();
      };
      img.src = src;
    };

    loadSheet('right', media.fishRight.src);
    loadSheet('left', media.fishLeft.src);

    return () => {
      alive = false;
    };
  }, [useStaticMode, media?.fishRight?.src, media?.fishLeft?.src]);

  // Ambient Pointer / Touch underwater response (never disturbs text or CTAs!)
  const handleStagePointerMove = useCallback((e) => {
    const root = rootRef.current;
    if (!root || useStaticMode) return;
    const rect = root.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    const isTouch = e.pointerType === 'touch';

    pointerRef.current.active = true;
    pointerRef.current.x = nx;
    pointerRef.current.y = ny;
    pointerRef.current.isTouch = isTouch;
    if (isTouch) {
      pointerRef.current.touchUntil = performance.now() + 900;
    }

    // Gentle ambient camera parallax (clamped small so layout & copy stay serene)
    ambientTargetRef.current.x = (nx - 0.5) * -0.016;
    ambientTargetRef.current.y = (ny - 0.5) * -0.012;

    // Rate-limited subtle water ripple on movement over open water
    const now = performance.now();
    if (progressRef.current > 0.16 && now - lastRippleMsRef.current > (isTouch ? 180 : 280)) {
      lastRippleMsRef.current = now;
      ripplesRef.current.push({
        x: nx,
        y: ny,
        bornMs: now,
        maxRadius: isTouch ? 92 : 66,
        strength: isTouch ? 0.40 : 0.24,
      });
      if (ripplesRef.current.length > 8) {
        ripplesRef.current.shift();
      }
    }
  }, [useStaticMode]);

  const handleStagePointerDown = useCallback((e) => {
    if (e.target.closest('button, a, aside, [role="slider"]')) return;
    handleStagePointerMove(e);
  }, [handleStagePointerMove]);

  const handleStagePointerLeave = useCallback(() => {
    pointerRef.current.active = false;
    ambientTargetRef.current.x = 0;
    ambientTargetRef.current.y = 0;
  }, []);

  // Exploration Mode bounded camera pan helper
  const handlePanDelta = useCallback((dxFrac, dyFrac) => {
    const zoom = exploreStyleRef.current === 'scuba' ? 1.32 : 1.24;
    const next = clampExploreOffset(
      exploreTargetRef.current.x + dxFrac,
      exploreTargetRef.current.y + dyFrac,
      zoom,
      0.015
    );
    exploreTargetRef.current.x = next.x;
    exploreTargetRef.current.y = next.y;
    const norm = next.maxFrac > 0 ? next.maxFrac : 1;
    setExploreReadout({ xPct: next.x / norm, yPct: next.y / norm });
  }, []);

  const handleResetExploreView = useCallback(() => {
    exploreTargetRef.current.x = 0;
    exploreTargetRef.current.y = 0;
    setExploreReadout({ xPct: 0, yPct: 0 });
  }, []);

  // Single managed 2D Canvas + Unified Camera rAF loop (0/sec offscreen & tab hidden!)
  useEffect(() => {
    if (useStaticMode || !canUseAtmosphericCanvas) return undefined;
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const sized = computeOptimalCanvasSize(rect.width, rect.height, {
        maxDpr: isCompactBudget ? 1 : maxDpr || 1.5,
        maxPixels: 2_600_000,
        maxSide: 2560,
        minWidth: 320,
        minHeight: 240,
      });
      if (canvas.width !== sized.width || canvas.height !== sized.height) {
        canvas.width = sized.width;
        canvas.height = sized.height;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let prevMs = performance.now();
    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      getFpsLimit: () => (isCompactBudget ? 24 : 30),
      onFrame: (timeMs) => {
        const dtSec = Math.min(0.05, Math.max(0.008, (timeMs - prevMs) * 0.001));
        prevMs = timeMs;

        // Auto-release touch avoidance pulse after ~900ms
        const pState = pointerRef.current;
        if (pState.active && pState.isTouch && timeMs > pState.touchUntil) {
          pState.active = false;
        }

        const mode = activeModeRef.current;
        const sim = fishSimRef.current;
        const trackedCenter = stepFishSimulation(sim, {
          dtSec,
          tSec: timeMs * 0.001,
          progress: progressRef.current,
          pointer: mode === 'ocean-conservation' ? null : pState,
          trackedGroup: mode === 'marine-life' ? trackedGroupRef.current : null,
        });

        // Compute target camera state from current active experience
        const cam = cameraStateRef.current;
        let tZoom = 1;
        let tX = 0;
        let tY = 0;
        let tSpotO = 0;
        let tSpotX = 0.35;
        let tSpotY = 0.65;

        if (mode === 'coral-kingdom') {
          const preset = CORAL_CAMERA_TARGETS[activeCoralTabRef.current] || CORAL_CAMERA_TARGETS['hard-coral'];
          tZoom = preset.zoom;
          tX = preset.x;
          tY = preset.y;
          tSpotX = preset.spotX;
          tSpotY = preset.spotY;
          tSpotO = 1;
        } else if (mode === 'marine-life') {
          tZoom = trackedGroupRef.current ? 1.24 : 1.14;
          const clampedTrack = clampExploreOffset(
            (0.5 - trackedCenter.x) * 0.42,
            (0.45 - trackedCenter.y) * 0.38,
            tZoom,
            0.015
          );
          tX = clampedTrack.x;
          tY = clampedTrack.y;
        } else if (mode === 'ocean-experiences') {
          tZoom = exploreStyleRef.current === 'scuba' ? 1.32 : 1.24;
          const clamped = clampExploreOffset(exploreTargetRef.current.x, exploreTargetRef.current.y, tZoom, 0.015);
          tX = -clamped.x;
          tY = -clamped.y;
        }

        // Smooth camera interpolation (never snaps or resets!)
        const k = Math.min(1, dtSec * 4.5);
        cam.ambientX = lerp(cam.ambientX, ambientTargetRef.current.x, Math.min(1, dtSec * 5.0));
        cam.ambientY = lerp(cam.ambientY, ambientTargetRef.current.y, Math.min(1, dtSec * 5.0));
        cam.zoom = lerp(cam.zoom, tZoom, k);
        cam.x = lerp(cam.x, tX, k);
        cam.y = lerp(cam.y, tY, k);
        cam.spotX = lerp(cam.spotX, tSpotX, k);
        cam.spotY = lerp(cam.spotY, tSpotY, k);
        cam.spotOpacity = lerp(cam.spotOpacity, tSpotO, k);

        // Apply unified camera transform strictly to visual underwater stage (copy & CTAs stay rock-steady!)
        const rig = cameraRigRef.current;
        if (rig) {
          const totalX = (cam.x + cam.ambientX * (mode === 'ocean-experiences' ? 0.35 : 1)) * 100;
          const totalY = (cam.y + cam.ambientY * (mode === 'ocean-experiences' ? 0.35 : 1)) * 100;
          const safeScale = Math.max(1.032, cam.zoom);
          rig.style.transform = `translate3d(${totalX.toFixed(3)}%, ${totalY.toFixed(3)}%, 0) scale(${safeScale.toFixed(4)})`;
        }

        // Gentle side-wing parallax spread when zooming close to the coral reef
        if (coralFgRef.current) {
          const coralSpread = mode === 'coral-kingdom' ? 1.07 : 1;
          coralFgRef.current.style.setProperty('--pq-coral-spread', coralSpread.toFixed(3));
        }

        // Skip expensive redraws while Conservation comparison covers the full stage
        if (mode !== 'ocean-conservation') {
          drawLivingOceanFrame({
            ctx,
            width: canvas.width,
            height: canvas.height,
            timeMs,
            progress: progressRef.current,
            isCompactBudget,
            fishSheets: fishSheetsRef.current,
            fishSim: sim,
            ripples: ripplesRef.current,
            trackedGroup: mode === 'marine-life' ? trackedGroupRef.current : null,
            coralSpotlight: cam.spotOpacity > 0.02
              ? { x: cam.spotX, y: cam.spotY, opacity: cam.spotOpacity }
              : null,
          });
        }
      },
    });

    return () => {
      window.removeEventListener('resize', resize);
      loop.destroy();
    };
  }, [useStaticMode, canUseAtmosphericCanvas, isCompactBudget, maxDpr]);

  // Smoothly jump to any semantic depth milestone
  const jumpToProgress = useCallback((targetProg) => {
    const st = stRef.current;
    if (!st) return;
    const targetY = Math.round(st.start + (st.end - st.start) * targetProg);
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(targetY, { duration: 1.0 });
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    }
  }, []);

  const handleContinueToWonders = useCallback(() => {
    const nextEl = document.getElementById('island-wonders');
    if (!nextEl) return;
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(nextEl, { duration: 1.05 });
    } else {
      nextEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [reducedMotion]);

  const handleOpenConsult = useCallback(() => {
    onOpenConsultModal?.({
      destinationId: destination?.id || 'phu-quoc',
      source: 'into-the-blue',
    });
  }, [onOpenConsultModal, destination?.id]);

  // Open an interactive experience while saving exact scroll & camera state
  const handleOpenMode = useCallback((modeId, triggerEl) => {
    savedScrollYRef.current = window.scrollY;
    lastTriggerRef.current = triggerEl || null;
    if (modeId === 'coral-kingdom') {
      setActiveCoralTab('hard-coral');
    } else if (modeId === 'marine-life') {
      setTrackedFishGroup(null);
    } else if (modeId === 'ocean-experiences') {
      exploreTargetRef.current = { x: 0, y: 0 };
      setExploreReadout({ xPct: 0, yPct: 0 });
      setExploreModeStyle('snorkeling');
    }
    setActiveMode(modeId);
  }, []);

  // Close experience -> camera smoothly returns, exact scrollY preserved, focus restored!
  const handleCloseMode = useCallback(() => {
    const restoreY = savedScrollYRef.current;
    setActiveMode(null);
    setTrackedFishGroup(null);
    exploreTargetRef.current = { x: 0, y: 0 };
    setExploreReadout({ xPct: 0, yPct: 0 });

    window.requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - restoreY) > 1) {
        window.scrollTo({ top: restoreY, behavior: 'instant' });
      }
      lastTriggerRef.current?.focus({ preventScroll: true });
    });
  }, []);

  // Master Continuous 6-Phase Scroll Timeline (refreshPriority: -6 after SC03)
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    if (useStaticMode) {
      progressRef.current = 0.92;
      root.setAttribute('data-phase', 'discover-ocean');
      root.setAttribute('data-mode', 'lite');
      return () => {
        releaseResponsiveImageListeners(root);
      };
    }

    root.setAttribute('data-mode', tier.toLowerCase());
    revealedKeyRef.current = '__reset__';
    const milestones = data?.milestones || [];

    const ctx = gsap.context(() => {
      const isCompact = window.innerWidth <= 900;
      const pinDistance = isCompact ? '+=420%' : '+=560%';

      gsap.set(surfaceClipRef.current, { clipPath: 'inset(0% 0% 0% 0%)' });
      gsap.set(surfaceCameraRef.current, { scale: 1.03, yPercent: 0 });
      gsap.set(waterlineBandRef.current, { top: '104%', opacity: 0 });
      gsap.set(surfaceCopyRef.current, { opacity: 1, y: 0 });
      gsap.set(beneathCopyRef.current, { opacity: 0, y: 20 });

      gsap.set(underwaterBgRef.current, { scale: 1.08, yPercent: 6, opacity: 1 });
      gsap.set(depthTintRef.current, { opacity: 0.08 });

      gsap.set(titleWrapRef.current, { opacity: 0 });
      gsap.set(titleMainRef.current, { yPercent: 30, scale: 0.97, opacity: 0 });
      gsap.set(titleSubRef.current, { y: 12, opacity: 0 });

      gsap.set(coralMidRef.current, { yPercent: 36, scale: 1.07, opacity: 0 });
      // Foreground coral wings sit cleanly at seabed horizon (no horizontal pasted shelf!)
      gsap.set(coralFgRef.current, { yPercent: 112, scale: 1.04, opacity: 0 });
      gsap.set(coralStoryRef.current, { opacity: 0, y: 18 });
      gsap.set(livingStoryRef.current, { opacity: 0, y: 18 });
      gsap.set(finaleScrimRef.current, { opacity: 0 });
      gsap.set(finaleBlockRef.current, { opacity: 0, y: 20, pointerEvents: 'none' });

      const syncDepthUI = (p) => {
        progressRef.current = p;

        // PQ08-01: Strict immediate phase visibility gates so fast reverse scroll NEVER shows
        // INTO THE BLUE overlapping exploration/finale CTAs while scrub catches up!
        const setVis = (ref, visible, interactive = false) => {
          const el = ref.current;
          if (!el) return;
          el.style.visibility = visible ? 'visible' : 'hidden';
          if (interactive) {
            el.style.pointerEvents = visible ? 'auto' : 'none';
          }
        };
        setVis(surfaceCopyRef, p <= 0.17);
        setVis(beneathCopyRef, p >= 0.17 && p <= 0.33);
        setVis(titleWrapRef, p >= 0.30 && p <= 0.49);
        setVis(coralStoryRef, p >= 0.47 && p <= 0.67);
        setVis(livingStoryRef, p >= 0.65 && p <= 0.86);
        setVis(finaleBlockRef, p >= 0.84, true);

        const phase = resolveOceanPhase(p);
        const activeIdx = getActiveMilestoneIndex(p);

        if (root.getAttribute('data-phase') !== phase) {
          root.setAttribute('data-phase', phase);
        }

        if (indicatorFillRef.current) {
          indicatorFillRef.current.style.transform = `scaleY(${p.toFixed(4)})`;
        }
        if (indicatorDotRef.current) {
          indicatorDotRef.current.style.top = `${(p * 100).toFixed(2)}%`;
        }
        if (mobileBarFillRef.current) {
          mobileBarFillRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
        }
        if (mobileLabelRef.current && milestones[activeIdx]) {
          mobileLabelRef.current.textContent = milestones[activeIdx].localLabel;
        }

        milestoneBtnRefs.current.forEach((btn, idx) => {
          if (!btn) return;
          btn.dataset.active = idx === activeIdx ? 'true' : 'false';
          btn.dataset.passed = idx < activeIdx ? 'true' : 'false';
        });

        const isMobileVp = window.innerWidth <= 767;
        const nextIds = getScopedMarkerIds(p, { isMobile: isMobileVp });
        const nextKey = nextIds.join(',');
        if (nextKey !== revealedKeyRef.current) {
          revealedKeyRef.current = nextKey;
          setRevealedIds(nextIds);
        }
      };

      syncDepthUI(0);

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: 'phu-quoc-into-the-blue',
          trigger: root,
          start: 'top top',
          end: pinDistance,
          pin: true,
          pinSpacing: true,
          scrub: isCompact ? 0.3 : 0.7,
          anticipatePin: 1,
          refreshPriority: -6,
          invalidateOnRefresh: true,
          onUpdate: (self) => syncDepthUI(self.progress),
          onRefresh: (self) => syncDepthUI(self.progress),
        },
      });

      stRef.current = tl.scrollTrigger;
      tl.to({}, { duration: 100 }, 0);

      // 00–15% : THE OCEAN AWAITS
      tl.to(surfaceCameraRef.current, { scale: 1.09, yPercent: -2.5, duration: 15, ease: 'none' }, 0)
        .to(surfaceCopyRef.current, { opacity: 0, y: -18, duration: 5.5, ease: 'power2.in' }, 10.5);

      // 15–30% : BREAKING THE SURFACE
      tl.to(waterlineBandRef.current, { opacity: 1, duration: 2.2, ease: 'power1.out' }, 14.8)
        .to(
          surfaceClipRef.current,
          { clipPath: 'inset(0% 0% 100% 0%)', duration: 15.2, ease: 'power1.inOut' },
          15
        )
        .to(
          waterlineBandRef.current,
          { top: '-7%', duration: 15.2, ease: 'power1.inOut' },
          15
        )
        .to(
          surfaceCameraRef.current,
          { scale: 1.18, yPercent: -7.5, duration: 15.2, ease: 'power1.in' },
          15
        )
        .to(waterlineBandRef.current, { opacity: 0, duration: 2.5, ease: 'power1.in' }, 28.5)
        .to(underwaterBgRef.current, { scale: 1.04, yPercent: 0, duration: 15, ease: 'none' }, 15)
        .to(beneathCopyRef.current, { opacity: 1, y: 0, duration: 4.5, ease: 'power2.out' }, 19.5)
        .to(beneathCopyRef.current, { opacity: 0, y: -16, duration: 4, ease: 'power2.in' }, 27.5);

      // 30–45% : BENEATH THE LIGHT
      tl.to(underwaterBgRef.current, { scale: 1.0, yPercent: -5.5, duration: 16, ease: 'none' }, 30)
        .to(depthTintRef.current, { opacity: 0.22, duration: 15, ease: 'none' }, 30)
        .to(titleWrapRef.current, { opacity: 1, duration: 2, ease: 'none' }, 31.5)
        .to(titleMainRef.current, { yPercent: 0, scale: 1, opacity: 1, duration: 6.5, ease: 'power3.out' }, 32)
        .to(titleSubRef.current, { y: 0, opacity: 1, duration: 5, ease: 'power2.out' }, 34.5)
        .to(
          [titleMainRef.current, titleSubRef.current],
          { yPercent: -26, opacity: 0, duration: 5.5, ease: 'power2.in' },
          42.5
        );

      // 45–65% : THE CORAL KINGDOM (Seamless reef entrance + softly blended side-wing coral parallax)
      tl.to(coralMidRef.current, { opacity: 1, duration: 8, ease: 'power2.out' }, 44)
        .to(coralMidRef.current, { yPercent: 0, scale: 1.0, duration: 22, ease: 'power2.out' }, 44)
        .to(underwaterBgRef.current, { yPercent: -12, opacity: 0.34, duration: 16, ease: 'power1.inOut' }, 46)
        .to(depthTintRef.current, { opacity: 0.14, duration: 14, ease: 'none' }, 48)
        .to(coralFgRef.current, { opacity: 0.92, duration: 6.5, ease: 'power2.out' }, 49)
        .to(coralFgRef.current, { yPercent: 28, scale: 1.0, duration: 19, ease: 'power2.out' }, 49)
        .to(coralStoryRef.current, { opacity: 1, y: 0, duration: 5, ease: 'power2.out' }, 48.5)
        .to(coralStoryRef.current, { opacity: 0, y: -14, duration: 4.2, ease: 'power2.in' }, 61.5);

      // 65–85% : THE LIVING OCEAN
      tl.to(coralMidRef.current, { scale: 1.03, yPercent: -1.5, duration: 20, ease: 'none' }, 65)
        .to(coralFgRef.current, { yPercent: 34, scale: 1.03, opacity: 0.88, duration: 20, ease: 'none' }, 65)
        .to(livingStoryRef.current, { opacity: 1, y: 0, duration: 5, ease: 'power2.out' }, 66.5)
        .to(livingStoryRef.current, { opacity: 0, y: -14, duration: 4.2, ease: 'power2.in' }, 81);

      // 85–100% : DISCOVER YOUR OCEAN
      tl.to(coralMidRef.current, { scale: 1.045, yPercent: -2.2, duration: 15, ease: 'none' }, 85)
        .to(coralFgRef.current, { yPercent: 42, opacity: 0.84, duration: 12, ease: 'power1.out' }, 85)
        .to(finaleScrimRef.current, { opacity: 1, duration: 5, ease: 'power1.out' }, 84.5)
        .to(
          finaleBlockRef.current,
          { opacity: 1, y: 0, pointerEvents: 'auto', duration: 5.5, ease: 'power2.out' },
          85.5
        );
    }, root);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      stRef.current = null;
      releaseResponsiveImageListeners(root);
      ctx.revert();
    };
  }, [useStaticMode, tier, data]);

  if (!data || !media) return null;

  const topics = data.discoveryTopics || [];
  const hideStageChrome = Boolean(activeMode);

  return (
    <section
      ref={rootRef}
      className={`pq-blue ${useStaticMode ? 'pq-blue--static' : ''}`}
      data-scene="into-the-blue"
      data-phase={useStaticMode ? 'discover-ocean' : 'ocean-awaits'}
      data-mode={useStaticMode ? 'lite' : tier.toLowerCase()}
      data-interactive-mode={activeMode || 'none'}
      aria-label={`${data.displayTitle} — ${data.displaySubtitle}`}
      onPointerMove={handleStagePointerMove}
      onPointerDown={handleStagePointerDown}
      onPointerLeave={handleStagePointerLeave}
    >
      <div className="pq-blue__stage">
        {/* UNIFIED UNDERWATER CAMERA RIG (Ambient Parallax + Coral Zoom + Marine Tracking + Free-Look) */}
        <div className="pq-blue__camera-rig" ref={cameraRigRef}>
          {/* LAYER 1: CONTINUOUS OPEN UNDERWATER SUNLIGHT */}
          {!useStaticMode && (
            <div className="pq-blue__underwater-bg" ref={underwaterBgRef}>
              <img
                {...sunlightImgProps}
                alt={media.underwaterSunlight.alt?.[locale] || ''}
                className="pq-blue__full-img"
                style={{ objectPosition: media.underwaterSunlight.defaultPosition || '50% 35%' }}
              />
            </div>
          )}

          {/* Subtle Depth Attenuation Gradient */}
          <div className="pq-blue__depth-tint" ref={depthTintRef} aria-hidden="true" />

          {/* LAYER 2: MIDGROUND CORAL KINGDOM PANORAMA */}
          <div className="pq-blue__coral-mid" ref={coralMidRef}>
            <img
              {...coralImgProps}
              alt={media.coralKingdom.alt?.[locale] || ''}
              className="pq-blue__full-img pq-blue__coral-mid-img"
              style={{ objectPosition: media.coralKingdom.defaultPosition || '50% 58%' }}
            />
          </div>

          {/* LAYER 3: NATURAL SIDE-FRAMING CORAL WINGS (Eliminates horizontal seam!) */}
          <div className="pq-blue__coral-fg" ref={coralFgRef} aria-hidden="true">
            <div className="pq-blue__coral-fg-sway">
              <img
                src={media.coralForeground.src}
                width={media.coralForeground.width}
                height={media.coralForeground.height}
                alt=""
                loading="lazy"
                decoding="async"
                className="pq-blue__coral-fg-img"
              />
              <span className="pq-blue__coral-fg-veil" />
            </div>
          </div>

          {/* LAYER 4: UNDERWATER LIVING OCEAN CANVAS
              (Glints, god rays, marine snow, solid reactive undulating fish, water ripples, bubbles, caustics) */}
          {!useStaticMode && canUseAtmosphericCanvas && (
            <canvas ref={canvasRef} className="pq-blue__optics-canvas" aria-hidden="true" />
          )}

          {/* LAYER 6: SURFACE WORLD & LIVE REFRACTION WATERLINE PEEL (00–30%) */}
          {!useStaticMode && (
            <>
              <div className="pq-blue__surface-clip" ref={surfaceClipRef}>
                <div className="pq-blue__surface-camera" ref={surfaceCameraRef}>
                  <img
                    {...surfaceImgProps}
                    alt={media.surfaceHorizon.alt?.[locale] || ''}
                    className="pq-blue__full-img"
                    style={{ objectPosition: media.surfaceHorizon.defaultPosition || '50% 52%' }}
                  />
                </div>
              </div>

              <div className="pq-blue__waterline-band" ref={waterlineBandRef} aria-hidden="true">
                <svg
                  className="pq-blue__waterline-svg"
                  viewBox="0 0 1440 120"
                  preserveAspectRatio="none"
                >
                  <defs>
                    <linearGradient id="pq-waterline-refract" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(255, 255, 255, 0)" />
                      <stop offset="38%" stopColor="rgba(224, 253, 250, 0.82)" />
                      <stop offset="56%" stopColor="rgba(101, 201, 195, 0.62)" />
                      <stop offset="100%" stopColor="rgba(8, 127, 140, 0)" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0,56 C220,22 440,86 720,52 C1000,18 1220,82 1440,46 L1440,120 L0,120 Z"
                    fill="url(#pq-waterline-refract)"
                  />
                  <path
                    d="M0,56 C220,22 440,86 720,52 C1000,18 1220,82 1440,46"
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.9)"
                    strokeWidth="2.8"
                  />
                </svg>
              </div>
            </>
          )}
        </div>

        {/* --- STATIC-POSITION EDITORIAL LAYER (NEVER unmount — preserves GSAP refs on mode exit!) --- */}
        {!useStaticMode && (
          <div
            className={`pq-blue__narrative-layer ${hideStageChrome ? 'is-suppressed' : ''}`}
            aria-hidden={hideStageChrome ? 'true' : undefined}
          >
            {/* Phase 03 Depth Typography */}
            <div className="pq-blue__title-layer" ref={titleWrapRef}>
              <span className="pq-blue__depth-eyebrow" ref={titleSubRef}>
                {data.displaySubtitle}
              </span>
              <h2 className="pq-blue__display-title" ref={titleMainRef}>
                {data.displayTitle}
              </h2>
            </div>

            {/* Phase 01 — The Ocean Awaits */}
            <div className="pq-blue__surface-copy" ref={surfaceCopyRef}>
              <h2 className="pq-blue__surface-title">{data.surfaceTitle}</h2>
              <p className="pq-blue__surface-lead">{data.surfaceSubtitle}</p>
              <div className="pq-blue__dive-cue">
                <span>{data.surfaceCue}</span>
                <span className="pq-blue__dive-line" aria-hidden="true" />
              </div>
            </div>

            {/* Phase 02 — Breaking the Surface */}
            <div className="pq-blue__beneath-copy" ref={beneathCopyRef}>
              <span className="pq-blue__water-eyebrow">{data.beneathEyebrow}</span>
              <p className="pq-blue__beneath-caption">{data.beneathCaption}</p>
            </div>

            {/* Phase 04 — The Coral Kingdom */}
            <div className="pq-blue__editorial-note pq-blue__editorial-note--coral" ref={coralStoryRef}>
              <span className="pq-blue__water-eyebrow">{data.coralEyebrow}</span>
              <h3 className="pq-blue__note-heading">{data.coralHeading}</h3>
              <p className="pq-blue__note-lead">{data.coralLead}</p>
            </div>

            {/* Phase 05 — The Living Ocean */}
            <div className="pq-blue__editorial-note pq-blue__editorial-note--living" ref={livingStoryRef}>
              <span className="pq-blue__water-eyebrow">{data.livingEyebrow}</span>
              <h3 className="pq-blue__note-heading">{data.livingHeading}</h3>
              <p className="pq-blue__note-lead">{data.livingLead}</p>
            </div>
          </div>
        )}

        {/* Localized upper-column contrast veil strictly for Phase 06 legibility */}
        <div
          className={`pq-blue__finale-scrim ${hideStageChrome ? 'is-suppressed' : ''}`}
          ref={finaleScrimRef}
          aria-hidden="true"
        />

        {/* Phase 06 — Discover Your Ocean */}
        <div
          className={`pq-blue__finale ${hideStageChrome ? 'is-suppressed' : ''}`}
          ref={finaleBlockRef}
        >
          <div className="pq-blue__finale-editorial">
            <span className="pq-blue__water-eyebrow">{data.finaleEyebrow}</span>
            <h3 className="pq-blue__finale-heading">{data.finaleHeading}</h3>
            <p className="pq-blue__finale-lead">{data.finaleLead}</p>

            <div className="pq-blue__finale-actions">
              <Link
                to={data.ctaPrimaryHref || '/marketplace?destination=phu-quoc'}
                className="pq-blue__cta pq-blue__cta--primary"
              >
                <span>{data.ctaPrimary}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
              <button
                type="button"
                className="pq-blue__cta pq-blue__cta--secondary"
                onClick={handleOpenConsult}
              >
                {data.ctaSecondary}
              </button>
            </div>

            <button
              type="button"
              className="pq-blue__continue-link"
              onClick={handleContinueToWonders}
            >
              <span>{data.nextCue}</span>
              <ArrowDown size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* LAYER 8: FOUR MARINE-INSPIRED CONTEXTUAL DISCOVERY AFFORDANCES (keep mounted for focus return!) */}
        <div
          className={`pq-blue__affordances ${hideStageChrome ? 'is-suppressed' : ''}`}
          aria-label="Interactive ocean discoveries"
          aria-hidden={hideStageChrome ? 'true' : undefined}
        >
          {topics.map((topic) => {
            const isRevealed = useStaticMode || revealedIds.includes(topic.id);
            const pos = AFFORDANCE_POSITIONS[topic.id] || { left: '50%', top: '65%' };
            return (
              <button
                key={topic.id}
                type="button"
                className={`pq-blue__aff pq-blue__aff--${topic.id} ${isRevealed ? 'is-revealed' : ''}`}
                style={{ left: pos.left, top: pos.top }}
                tabIndex={isRevealed && !hideStageChrome ? 0 : -1}
                aria-hidden={!isRevealed || hideStageChrome ? 'true' : undefined}
                aria-label={`${topic.markerLabel} — ${data.discoveryLabels?.openHint || ''}`}
                onClick={(e) => isRevealed && handleOpenMode(topic.id, e.currentTarget)}
                data-topic-id={topic.id}
              >
                <span className="pq-blue__aff-crest">
                  <MarineAffordanceEmblem topicId={topic.id} />
                </span>
                <span className="pq-blue__aff-tick" aria-hidden="true" />
                <span className="pq-blue__aff-label">{topic.markerLabel}</span>
              </button>
            );
          })}
        </div>

        {/* LAYER 9: QUIET HAIRLINE DEPTH INDICATOR (NEVER unmount — preserves live indicator refs!) */}
        {!useStaticMode && (
          <div
            className={`pq-blue__depth-chrome ${hideStageChrome ? 'is-suppressed' : ''}`}
            aria-hidden={hideStageChrome ? 'true' : undefined}
          >
            <aside className="pq-blue__depth-rail" aria-label="Ocean journey progression">
              <div className="pq-blue__rail-track" aria-hidden="true">
                <span className="pq-blue__rail-fill" ref={indicatorFillRef} />
                <span className="pq-blue__rail-anchor" ref={indicatorDotRef} />
              </div>

              <div className="pq-blue__rail-stops">
                {(data.milestones || []).map((m, idx) => (
                  <button
                    key={m.id}
                    ref={(el) => {
                      milestoneBtnRefs.current[idx] = el;
                    }}
                    type="button"
                    className="pq-blue__rail-stop"
                    data-active={idx === 0 ? 'true' : 'false'}
                    data-passed="false"
                    tabIndex={hideStageChrome ? -1 : 0}
                    onClick={() => jumpToProgress(m.progress)}
                  >
                    <span className="pq-blue__rail-local">{m.localLabel}</span>
                  </button>
                ))}
              </div>
            </aside>

            <div className="pq-blue__mobile-depth" aria-hidden="true">
              <span className="pq-blue__mobile-depth-label" ref={mobileLabelRef}>
                {data.milestones?.[0]?.localLabel}
              </span>
              <span className="pq-blue__mobile-depth-track">
                <span className="pq-blue__mobile-depth-fill" ref={mobileBarFillRef} />
              </span>
            </div>
          </div>
        )}

        {/* IN-SCENE INTERACTIVE EXPERIENCE LAYER (4 Distinct Modes over live ocean!) */}
        <OceanExperienceLayer
          activeMode={activeMode}
          data={data}
          media={media}
          locale={locale}
          activeCoralTab={activeCoralTab}
          onSelectCoralTab={setActiveCoralTab}
          trackedFishGroup={trackedFishGroup}
          onSelectFishGroup={setTrackedFishGroup}
          exploreModeStyle={exploreModeStyle}
          onSelectExploreStyle={setExploreModeStyle}
          exploreReadout={exploreReadout}
          onPanDelta={handlePanDelta}
          onResetExploreView={handleResetExploreView}
          onClose={handleCloseMode}
          onConsult={handleOpenConsult}
        />
      </div>
    </section>
  );
};

export default PhuQuocIntoTheBlueScene;
