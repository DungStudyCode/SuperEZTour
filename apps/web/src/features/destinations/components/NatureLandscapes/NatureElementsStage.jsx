import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { getLenis } from '../../../../utils/lenisManager';
import {
  MOUNTAIN_TIER_ICONS,
  NATURE_ELEMENT_ICONS,
  NatureCheckIcon,
  NatureDragHandleIcon,
  NatureExpandIcon,
  NatureSoundOffIcon,
  NatureSoundOnIcon,
  NatureSunIcon,
} from './NatureLandscapeIcons';
import NatureOceanShaderCanvas from './NatureOceanShaderCanvas';
import NatureElementEffects from './NatureElementEffects';
import { createNatureSoundscapeEngine } from './natureSoundscapeEngine';
import { RIVER_DEFAULT_NODE_FRACTIONS } from './natureScrollNav';

const RIVER_JOURNEY_PATH_D =
  'M 68 24 C 145 24, 165 66, 232 66 C 305 66, 326 42, 382 42 C 446 42, 474 28, 532 28';

const RIVER_ANCHOR_HINTS = Object.freeze([
  { x: 68, y: 24 },
  { x: 232, y: 66 },
  { x: 382, y: 42 },
  { x: 532, y: 28 },
]);

function findClosestPathLength(pathEl, totalLen, targetX, targetY) {
  let bestLen = 0;
  let bestDistSq = Infinity;
  const coarseSteps = 120;
  for (let i = 0; i <= coarseSteps; i += 1) {
    const len = (totalLen * i) / coarseSteps;
    const pt = pathEl.getPointAtLength(len);
    const dx = pt.x - targetX;
    const dy = pt.y - targetY;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestLen = len;
    }
  }
  const step = totalLen / coarseSteps;
  const lo = Math.max(0, bestLen - step);
  const hi = Math.min(totalLen, bestLen + step);
  const fineSteps = 40;
  for (let i = 0; i <= fineSteps; i += 1) {
    const len = lo + ((hi - lo) * i) / fineSteps;
    const pt = pathEl.getPointAtLength(len);
    const dx = pt.x - targetX;
    const dy = pt.y - targetY;
    const dSq = dx * dx + dy * dy;
    if (dSq < bestDistSq) {
      bestDistSq = dSq;
      bestLen = len;
    }
  }
  return bestLen;
}

/**
 * Helper: Reusable photo attribution footer (preserves Wikimedia license compliance
 * and clearly distinguishes AI-reconstructed backgrounds from original photographs)
 */
const PhotoCredit = ({ credit, prefix, aiLabel, aiRefPrefix, dark = false, floating = false }) => {
  if (!credit) return null;
  const isAi = Boolean(credit.isAiReconstructed);
  return (
    <div
      className={`snl-photo-credit${dark ? ' is-dark-ink' : ''}${
        floating ? ' snl-photo-credit--floating' : ''
      }`}
      onPointerDown={floating ? (e) => e.stopPropagation() : undefined}
    >
      {isAi ? (
        <>
          <span className="snl-ai-credit-tag">{aiLabel}</span>
          <span aria-hidden="true"> · </span>
          <span>{aiRefPrefix}: </span>
        </>
      ) : (
        <span>{prefix}: </span>
      )}
      <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
        {credit.photographer} ({credit.license})
      </a>
    </div>
  );
};

/**
 * Helper: Live animated waveform canvas for Waterfalls Nature Soundscape
 */
const SoundscapeWaveform = ({ engineRef, isPlaying }) => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    const w = 240;
    const h = 40;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const drawFlat = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.34)';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(0, h / 2);
      ctx.lineTo(w, h / 2);
      ctx.stroke();
    };

    if (!isPlaying) {
      drawFlat();
      return undefined;
    }

    const render = (now) => {
      rafId = window.requestAnimationFrame(render);
      if (document.hidden) return;
      const data = engineRef.current?.getWaveformData?.();
      ctx.clearRect(0, 0, w, h);

      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, 'rgba(142, 228, 213, 0.35)');
      grad.addColorStop(0.5, 'rgba(223, 193, 131, 0.96)');
      grad.addColorStop(1, 'rgba(142, 228, 213, 0.35)');

      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.75;
      ctx.beginPath();

      if (data && data.length) {
        const slice = w / (data.length - 1);
        const t = now * 0.0038;
        for (let i = 0; i < data.length; i += 1) {
          const norm = (data[i] - 128) / 128;
          const env = Math.sin((i / (data.length - 1)) * Math.PI);
          const boosted = Math.max(-1, Math.min(1, norm * 7.5)) * (h * 0.36);
          const breath = Math.sin(i * 0.22 + t) * 3.2;
          const y = h / 2 + (boosted + breath) * env;
          if (i === 0) ctx.moveTo(0, y);
          else ctx.lineTo(i * slice, y);
        }
      } else {
        const t = now * 0.004;
        for (let x = 0; x <= w; x += 4) {
          const env = Math.sin((x / w) * Math.PI);
          const y = h / 2 + Math.sin(x * 0.07 + t) * 6.5 * env;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
      }
      ctx.stroke();
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [engineRef, isPlaying]);

  return <canvas ref={canvasRef} className="snl-waveform-canvas" aria-hidden="true" />;
};

/**
 * Resolve bespoke atmospheric transition between any pair of elements on direct click
 */
function resolveElementTransitionKey(fromId, toId) {
  if (!fromId || fromId === toId) return null;
  if (fromId === 'ocean' && toId === 'forest') return 'ocean-to-forest';
  if (fromId === 'forest' && toId === 'mountains') return 'forest-to-mountains';
  if (fromId === 'mountains' && toId === 'stone') return 'mountains-to-stone';
  if (fromId === 'stone' && toId === 'rivers') return 'stone-to-rivers';
  if (fromId === 'rivers' && toId === 'waterfalls') return 'rivers-to-waterfalls';
  return `to-${toId}`;
}

/**
 * Resolve responsive cover object-position per viewport mode
 */
function resolveCoverObjectPosition(el, viewportMode) {
  if (!el?.coverPosition) return el?.selectorPosition || '50% 50%';
  if (viewportMode === 'tablet') return el.coverPosition.tablet || el.coverPosition.desktop;
  if (viewportMode === 'flow') return el.coverPosition.mobile || el.coverPosition.desktop;
  return el.coverPosition.desktop || '50% 50%';
}

/**
 * Resolve responsive interaction background object-position (supports string or {desktop, tablet, mobile})
 */
function resolveMediaObjectPosition(pos, viewportMode) {
  if (!pos) return '50% 50%';
  if (typeof pos === 'string') return pos;
  if (viewportMode === 'tablet') return pos.tablet || pos.desktop || '50% 50%';
  if (viewportMode === 'flow') return pos.mobile || pos.desktop || '50% 50%';
  return pos.desktop || '50% 50%';
}

/**
 * SCENE 02 V3 — CINEMATIC NATURE SELECTOR & SEQUENTIAL SCROLL + CLICK EXPERIENCE
 *
 * Cover Artworks (6 new artistic covers from Scene02-Web.zip):
 *   - Applied ONLY to PA2 Selector panels, PA3 Photo Nav thumbnails, State A Cinematic Cover, and click/scroll transitions.
 * Internal Media (33 verified Wikimedia Commons photos):
 *   - 100% preserved untouched in State B Interactive Experience and State C 4-photo Discover More!
 * Single-Source-of-Truth Navigation:
 *   - Controlled `activeTopicIdx` synced bidirectionally with the Master Scroll Timeline (Pinned)
 *     or IntersectionObserver across all 6 naturally stacked topics (Mobile / Reduced-Motion Flow).
 */
const NatureElementsStage = ({
  elements,
  lang,
  ui,
  viewportMode = 'desktop',
  onOpenLightbox,
  isPinned = false,
  isActive = true,
  activeTopicIdx = 0,
  s2Phase = 'selector', // 'selector' | 'cover' | 'interactive' | 'discover'
  attentionSeq = 0, // Incremented ONCE when Selector -> Photo Nav transform completes
  oceanDemoSplit = null, // Optional 1-beat scroll demonstration ratio (0..1) before user takes control
  mountainTierIdx = 0, // Controlled 0..3 (Top -> Bottom) Mountain Elevation tier synced with Master Timeline
  onSelectMountainTier = null, // Direct click jump to any of the 4 Mountain tiers (skips intermediate tiers)
  riverStopIdx = 0, // Controlled 0..3 River Waypoint stop synced with Master Timeline
  onSelectRiverStop = null, // Direct click jump to any of the 4 River stops (syncs scroll + glides orb along curve)
  sceneRefs = null,
  onSelectTopicIndex = null,
}) => {
  const safeTopicIdx = Math.max(0, Math.min(elements.length - 1, activeTopicIdx));
  const activeElement = elements[safeTopicIdx] || elements[0];
  const activeId = activeElement.id;
  const elCopy = activeElement[lang];

  const [exploredIds, setExploredIds] = useState([]);
  const [isAttending, setIsAttending] = useState(false);
  const [morphGhost, setMorphGhost] = useState(null);
  const [transitionCue, setTransitionCue] = useState(null);
  const [flowInView, setFlowInView] = useState(false);

  // Per-element interactive states (preserved across KO/VI toggles & reverse scroll)
  const [isDraggingSplit, setIsDraggingSplit] = useState(false);
  const [activeHotspotId, setActiveHotspotId] = useState('hs-douc');
  const [localElevationIdx, setLocalElevationIdx] = useState(0);
  const [chamberIdx, setChamberIdx] = useState(0);
  const [fullLightMode, setFullLightMode] = useState(false);
  const [localRiverIdx, setLocalRiverIdx] = useState(0);
  const [riverNodePts, setRiverNodePts] = useState(RIVER_ANCHOR_HINTS);
  const [rippleSignal, setRippleSignal] = useState(null);
  const [streamIdx, setStreamIdx] = useState(0);
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [channelLevels, setChannelLevels] = useState({
    water: 0.78,
    birds: 0.52,
    wind: 0.44,
    foliage: 0.58,
  });
  const [pointer, setPointer] = useState({ x: 0.52, y: 0.46 });

  const stageWrapRef = useRef(null);
  const splitContainerRef = useRef(null);
  const oceanSplitCurrentRef = useRef(0.5);
  const oceanSplitTargetRef = useRef(0.5);
  const oceanHasInteractedRef = useRef(false);
  const oceanExploredOnceRef = useRef(false);
  const oceanRafRef = useRef(0);
  const oceanLeftTagRef = useRef(null);
  const oceanRightTagRef = useRef(null);
  const oceanHandleRef = useRef(null);
  const flowTopicRefs = useRef([]);
  const navBtnRefs = useRef([]);
  const soundEngineRef = useRef(null);
  const transitionTimerRef = useRef(null);
  const morphTimerRef = useRef(null);
  const attentionTimerRef = useRef(null);
  const dwellTimerRef = useRef(null);
  const mtnClickTweenRef = useRef(null);
  const riverClickTweenRef = useRef(null);
  const riverSvgBoxRef = useRef(null);
  const riverProgressPathRef = useRef(null);
  const riverTrailPathRef = useRef(null);
  const riverOrbRef = useRef(null);
  const riverGeoRef = useRef({
    totalLen: 0,
    nodeFractions: [...RIVER_DEFAULT_NODE_FRACTIONS],
    nodePoints: RIVER_ANCHOR_HINTS,
  });
  const riverLastFracRef = useRef(0);
  const prevActiveRiverIdxRef = useRef(0);

  // Active Mountain Elevation tier (0..3, Top -> Bottom): scroll-driven in Pinned mode, interactive local state in Flow mode
  const elevationIdx = isPinned ? mountainTierIdx : localElevationIdx;
  // Active River Waypoint stop (0..3): scroll-driven in Pinned mode, interactive local state in Flow mode
  const activeRiverIdx = isPinned ? riverStopIdx : localRiverIdx;

  const assignSceneRef = (key, node) => {
    if (sceneRefs?.current) {
      sceneRefs.current[key] = node;
    }
  };

  const assignSceneArrayRef = (key, idx, node) => {
    if (sceneRefs?.current) {
      if (!Array.isArray(sceneRefs.current[key])) {
        sceneRefs.current[key] = [];
      }
      sceneRefs.current[key][idx] = node;
    }
  };

  const markExplored = useCallback((id) => {
    if (!id) return;
    setExploredIds((prev) => (prev.includes(id) ? prev : [...prev, id]));
  }, []);

  // Direct-DOM Ocean comparison split updater (ZERO React state updates per pixel!)
  const applyOceanSplitDOM = useCallback((ratio) => {
    const clamped = Math.max(0, Math.min(1, ratio));
    oceanSplitCurrentRef.current = clamped;
    const pct = `${(clamped * 100).toFixed(3)}%`;
    if (stageWrapRef.current) {
      stageWrapRef.current.style.setProperty('--snl-ocean-pos', pct);
    }
    if (splitContainerRef.current) {
      splitContainerRef.current.style.setProperty('--snl-ocean-pos', pct);
    }
    if (oceanLeftTagRef.current) {
      oceanLeftTagRef.current.style.opacity = clamped > 0.16 ? '1' : '0';
    }
    if (oceanRightTagRef.current) {
      oceanRightTagRef.current.style.opacity = clamped < 0.84 ? '1' : '0';
    }
    if (oceanHandleRef.current) {
      oceanHandleRef.current.setAttribute('aria-valuenow', String(Math.round(clamped * 100)));
    }
  }, []);

  const scheduleOceanSplitFrame = useCallback(() => {
    if (oceanRafRef.current) return;
    const step = () => {
      const current = oceanSplitCurrentRef.current;
      const target = oceanSplitTargetRef.current;
      const diff = target - current;
      if (Math.abs(diff) < 0.0006) {
        applyOceanSplitDOM(target);
        oceanRafRef.current = 0;
        return;
      }
      // Ultra-low latency direct feel (0.38 factor per 16ms frame) without micro-jitter
      applyOceanSplitDOM(current + diff * 0.38);
      oceanRafRef.current = window.requestAnimationFrame(step);
    };
    oceanRafRef.current = window.requestAnimationFrame(step);
  }, [applyOceanSplitDOM]);

  // Default strictly at 50% before user interacts; preserve last position across topic switches & KO/VI toggles
  useEffect(() => {
    if (activeId === 'ocean' || !isPinned) {
      applyOceanSplitDOM(oceanSplitCurrentRef.current);
    }
  }, [activeId, isPinned, lang, applyOceanSplitDOM]);

  const effectiveOceanSplit = oceanSplitCurrentRef.current;

  // Flow Mode container visibility observer + per-topic sequential IntersectionObserver
  useEffect(() => {
    if (isPinned) return undefined;
    const wrap = stageWrapRef.current;
    if (!wrap || typeof IntersectionObserver === 'undefined') {
      setFlowInView(true);
      return undefined;
    }

    const wrapIo = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        setFlowInView(visible);
        if (!visible && soundEngineRef.current) {
          soundEngineRef.current.stop();
          setSoundPlaying(false);
        }
      },
      { rootMargin: '120px 0px', threshold: 0.02 }
    );
    wrapIo.observe(wrap);

    const topicNodes = flowTopicRefs.current.filter(Boolean);
    const ratios = new Map();
    const topicIo = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const idx = Number(entry.target.dataset.flowTopicIdx);
          if (!Number.isNaN(idx)) {
            ratios.set(idx, entry.isIntersecting ? entry.intersectionRatio : 0);
          }
        });
        let bestIdx = -1;
        let bestRatio = 0;
        ratios.forEach((r, idx) => {
          if (r > bestRatio) {
            bestRatio = r;
            bestIdx = idx;
          }
        });
        if (bestIdx >= 0 && bestRatio > 0.12) {
          onSelectTopicIndex?.(bestIdx);
        }
      },
      { rootMargin: '-18% 0px -36% 0px', threshold: [0, 0.15, 0.35, 0.6] }
    );
    topicNodes.forEach((node) => topicIo.observe(node));

    return () => {
      wrapIo.disconnect();
      topicIo.disconnect();
    };
  }, [isPinned, onSelectTopicIndex]);

  const stageInView = isPinned ? isActive : flowInView;

  // Preload adjacent topic covers AND adjacent Mountain elevation tiers (zero flash / zero blank frame)
  useEffect(() => {
    if (!stageInView || typeof Image === 'undefined') return;
    [safeTopicIdx - 1, safeTopicIdx + 1].forEach((idx) => {
      const target = elements[idx];
      if (target?.coverImage) {
        const img = new Image();
        img.decoding = 'async';
        img.src = target.coverImage;
      }
    });
    // When on Forest, Mountains, or Caves, preload Mountains adjacent & active elevation backdrops
    if (safeTopicIdx >= 1 && safeTopicIdx <= 3) {
      const mtn = elements.find((item) => item.id === 'mountains');
      if (mtn?.elevations?.length) {
        const indices =
          safeTopicIdx === 2
            ? [elevationIdx - 1, elevationIdx, elevationIdx + 1, 0, 1, 2, 3]
            : [0, 1];
        const seen = new Set();
        indices.forEach((i) => {
          const ev = mtn.elevations[i];
          if (ev?.src && !seen.has(ev.src)) {
            seen.add(ev.src);
            const img = new Image();
            img.decoding = 'async';
            img.src = ev.src;
          }
        });
      }
    }
    // When on Caves, Rivers, or Waterfalls, preload Rivers adjacent & active waypoint backdrops (zero flash)
    if (safeTopicIdx >= 3 && safeTopicIdx <= 5) {
      const rvr = elements.find((item) => item.id === 'rivers');
      if (rvr?.waypoints?.length) {
        const indices =
          safeTopicIdx === 4
            ? [activeRiverIdx - 1, activeRiverIdx, activeRiverIdx + 1, 0, 1, 2, 3]
            : [0, 1];
        const seen = new Set();
        indices.forEach((i) => {
          const wp = rvr.waypoints[i];
          if (wp?.src && !seen.has(wp.src)) {
            seen.add(wp.src);
            const img = new Image();
            img.decoding = 'async';
            img.src = wp.src;
          }
        });
      }
    }
  }, [stageInView, safeTopicIdx, elements, elevationIdx, activeRiverIdx]);

  // Direct-DOM 60fps River SVG curve renderer (ZERO React re-renders per scroll pixel!)
  const renderRiverSvgAtFrac = useCallback((frac, isMoving = false) => {
    const clamped = Math.max(0, Math.min(1, Number.isFinite(frac) ? frac : 0));
    riverLastFracRef.current = clamped;
    const progressPath = riverProgressPathRef.current;
    if (!progressPath || typeof progressPath.getTotalLength !== 'function') return;

    const totalLen = riverGeoRef.current.totalLen || progressPath.getTotalLength();
    if (!(totalLen > 0)) return;
    const dist = totalLen * clamped;

    // 1. Solid Champagne Gold explored path via exact stroke-dashoffset
    progressPath.style.strokeDasharray = `${totalLen.toFixed(2)}`;
    progressPath.style.strokeDashoffset = `${Math.max(0, totalLen - dist).toFixed(2)}`;

    // 2. Subtle short light trail strictly hugging the curve behind the traveling orb
    const trailPath = riverTrailPathRef.current;
    if (trailPath) {
      if (dist <= 1.2) {
        trailPath.style.opacity = '0';
      } else {
        const visibleSeg = Math.min(34, dist);
        trailPath.style.strokeDasharray = `${visibleSeg.toFixed(2)} ${(totalLen + 24).toFixed(2)}`;
        trailPath.style.strokeDashoffset = `${-(dist - visibleSeg).toFixed(2)}`;
        trailPath.style.opacity = isMoving ? '0.68' : '0.32';
      }
    }

    // 3. Traveling golden orb pinned with 0.00px deviation onto SVG curve
    const orbEl = riverOrbRef.current;
    if (orbEl) {
      const pt = progressPath.getPointAtLength(dist);
      orbEl.setAttribute('transform', `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`);
      orbEl.dataset.moving = isMoving ? 'true' : 'false';
    }
  }, []);

  // Measure River SVG path length & exact on-curve node coordinates on mount + resize
  useEffect(() => {
    const shouldMountRiver = !isPinned || activeId === 'rivers';
    if (!shouldMountRiver) return undefined;

    const measureCurve = () => {
      const pathEl = riverProgressPathRef.current;
      if (!pathEl || typeof pathEl.getTotalLength !== 'function') return;
      const totalLen = pathEl.getTotalLength();
      if (!(totalLen > 0)) return;

      const lengths = [
        0,
        findClosestPathLength(pathEl, totalLen, RIVER_ANCHOR_HINTS[1].x, RIVER_ANCHOR_HINTS[1].y),
        findClosestPathLength(pathEl, totalLen, RIVER_ANCHOR_HINTS[2].x, RIVER_ANCHOR_HINTS[2].y),
        totalLen,
      ];
      const fractions = lengths.map((l) => +(l / totalLen).toFixed(5));
      const points = lengths.map((l) => {
        const pt = pathEl.getPointAtLength(l);
        return { x: +pt.x.toFixed(2), y: +pt.y.toFixed(2) };
      });

      riverGeoRef.current = { totalLen, nodeFractions: fractions, nodePoints: points };
      setRiverNodePts(points);

      if (sceneRefs?.current) {
        sceneRefs.current.riverNodeFractions = fractions;
        sceneRefs.current.renderRiverSvgAtFrac = renderRiverSvgAtFrac;
      }

      const initFrac = isPinned
        ? (sceneRefs?.current?.riverOrbOverride?.active
            ? sceneRefs.current.riverOrbOverride.frac
            : sceneRefs?.current?.riverLatestScrollFrac ?? riverLastFracRef.current)
        : fractions[activeRiverIdx] ?? fractions[0];
      renderRiverSvgAtFrac(initFrac, false);
    };

    measureCurve();

    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && riverSvgBoxRef.current) {
      ro = new ResizeObserver(() => measureCurve());
      ro.observe(riverSvgBoxRef.current);
    }
    window.addEventListener('resize', measureCurve);
    return () => {
      if (ro) ro.disconnect();
      window.removeEventListener('resize', measureCurve);
    };
  }, [activeId, isPinned, renderRiverSvgAtFrac, sceneRefs]);

  // Trigger a gentle water-surface ripple when arriving at a new River waypoint
  useEffect(() => {
    if (prevActiveRiverIdxRef.current === activeRiverIdx) return;
    prevActiveRiverIdxRef.current = activeRiverIdx;
    if (activeId !== 'rivers' && isPinned) return;
    const rippleX = [0.22, 0.42, 0.62, 0.78][activeRiverIdx] ?? 0.5;
    const rippleY = [0.58, 0.66, 0.54, 0.52][activeRiverIdx] ?? 0.58;
    setRippleSignal({ x: rippleX, y: rippleY, ts: Date.now() });
  }, [activeRiverIdx, activeId, isPinned]);

  // Cancel any direct-click Mountain or River GSAP transition immediately if the user starts scrolling or touching
  useEffect(() => {
    const cancelClickTween = () => {
      if (mtnClickTweenRef.current) {
        mtnClickTweenRef.current.kill();
        mtnClickTweenRef.current = null;
      }
      if (riverClickTweenRef.current) {
        riverClickTweenRef.current.kill();
        riverClickTweenRef.current = null;
      }
      if (sceneRefs?.current?.riverOrbOverride) {
        sceneRefs.current.riverOrbOverride.active = false;
      }
    };
    window.addEventListener('wheel', cancelClickTween, { passive: true });
    window.addEventListener('touchstart', cancelClickTween, { passive: true });
    return () => {
      window.removeEventListener('wheel', cancelClickTween);
      window.removeEventListener('touchstart', cancelClickTween);
      cancelClickTween();
    };
  }, [sceneRefs]);

  // Direct click on any of the 4 River Waypoints (either SVG node or stop card):
  // - Glides the golden orb strictly along the SVG curve to the target node
  // - Switches fullscreen background directly to target stop (ZERO intermediate backdrop flashes)
  // - Syncs scroll position so continuing to scroll down/up proceeds cleanly from the clicked stop
  const handleRiverStopClick = useCallback(
    (nextIdx) => {
      const safeIdx = Math.max(0, Math.min(3, nextIdx));
      markExplored('rivers');

      if (riverClickTweenRef.current) {
        riverClickTweenRef.current.kill();
        riverClickTweenRef.current = null;
      }

      const fracs = riverGeoRef.current.nodeFractions || RIVER_DEFAULT_NODE_FRACTIONS;
      const fromFrac = riverLastFracRef.current;
      const targetFrac = fracs[safeIdx] ?? 0;
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;

      const override = { active: true, frac: fromFrac };
      if (sceneRefs?.current) {
        sceneRefs.current.riverOrbOverride = override;
      }

      if (isPinned && typeof onSelectRiverStop === 'function') {
        onSelectRiverStop(safeIdx);
      } else {
        setLocalRiverIdx(safeIdx);
      }

      const rippleX = [0.22, 0.42, 0.62, 0.78][safeIdx] ?? 0.5;
      const rippleY = [0.58, 0.66, 0.54, 0.52][safeIdx] ?? 0.58;
      setRippleSignal({ x: rippleX, y: rippleY, ts: Date.now() });

      if (reducedMotion || Math.abs(targetFrac - fromFrac) < 0.004) {
        override.active = false;
        renderRiverSvgAtFrac(targetFrac, false);
        return;
      }

      riverClickTweenRef.current = gsap.to(override, {
        frac: targetFrac,
        duration: 0.66,
        ease: 'power2.inOut',
        onUpdate: () => {
          renderRiverSvgAtFrac(override.frac, true);
        },
        onComplete: () => {
          override.active = false;
          riverClickTweenRef.current = null;
          renderRiverSvgAtFrac(targetFrac, false);
        },
      });
    },
    [isPinned, markExplored, onSelectRiverStop, renderRiverSvgAtFrac, sceneRefs]
  );

  // Direct click on any of the 4 Mountain Elevation tiers:
  // - In Pinned mode: jumps directly to that tier's scroll position (skipping intermediate tiers) + crisp GSAP reveal
  // - In Flow mode: updates local tier state + runs crisp GSAP directional mask transition
  const handleMountainTierClick = useCallback(
    (nextIdx) => {
      const prevIdx = elevationIdx;
      markExplored('mountains');

      if (mtnClickTweenRef.current) {
        mtnClickTweenRef.current.kill();
        mtnClickTweenRef.current = null;
      }

      if (isPinned && typeof onSelectMountainTier === 'function') {
        onSelectMountainTier(nextIdx);
      } else {
        setLocalElevationIdx(nextIdx);
      }

      if (nextIdx === prevIdx) return;

      const s2 = sceneRefs?.current;
      const targetLayer = s2?.mountainLayers?.[nextIdx];
      const captionEl = s2?.mountainCaptionCard;
      const mistEl = s2?.mountainMistVeil;

      const tl = gsap.timeline({
        onComplete: () => {
          mtnClickTweenRef.current = null;
        },
      });
      mtnClickTweenRef.current = tl;

      if (targetLayer) {
        const fromClip =
          nextIdx === 0
            ? 'inset(14% 0% 0% 0%)'
            : nextIdx === 1
              ? 'inset(0% 0% 24% 0%)'
              : nextIdx === 2
                ? 'polygon(0% 0%, 16% 0%, 0% 100%, 0% 100%)'
                : 'inset(14% 16% 14% 16% round 14px)';
        const toClip =
          nextIdx === 2
            ? 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
            : 'inset(0% 0% 0% 0% round 0px)';
        tl.fromTo(
          targetLayer,
          { clipPath: fromClip, scale: 1.08, opacity: 0.78 },
          { clipPath: toClip, scale: 1.02, opacity: 1, duration: 0.56, ease: 'power3.out' },
          0
        );
      }

      if (mistEl && (nextIdx === 0 || nextIdx === 1)) {
        tl.fromTo(
          mistEl,
          { opacity: 0.55 },
          { opacity: nextIdx === 0 ? 0.24 : 0.08, duration: 0.54, ease: 'power2.out' },
          0
        );
      }

      if (captionEl) {
        tl.fromTo(
          captionEl,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.42, ease: 'power2.out' },
          0.1
        );
      }
    },
    [elevationIdx, isPinned, markExplored, onSelectMountainTier, sceneRefs]
  );

  // Auto-mute waterfalls soundscape when leaving Scene 02 or switching away from Waterfalls
  useEffect(() => {
    if ((!stageInView || activeId !== 'waterfalls') && soundPlaying) {
      soundEngineRef.current?.stop();
      setSoundPlaying(false);
    }
  }, [stageInView, activeId, soundPlaying]);

  // Genuine Explored State: mark topic explored ONLY after meaningful dwell in Interactive/Discover
  // (or direct user interaction) — NEVER when scrolling rapidly or skipping past!
  useEffect(() => {
    if (dwellTimerRef.current) {
      window.clearTimeout(dwellTimerRef.current);
      dwellTimerRef.current = null;
    }
    if (!stageInView) return undefined;
    const isExploringContent = !isPinned || s2Phase === 'interactive' || s2Phase === 'discover';
    if (!isExploringContent) return undefined;

    dwellTimerRef.current = window.setTimeout(() => {
      markExplored(activeId);
    }, 680);

    return () => {
      if (dwellTimerRef.current) {
        window.clearTimeout(dwellTimerRef.current);
        dwellTimerRef.current = null;
      }
    };
  }, [stageInView, isPinned, s2Phase, activeId, markExplored]);

  // One-shot Attention Shimmer right when the 6 Selector cards dock into Vertical Photo Navigation
  useEffect(() => {
    if (!attentionSeq) return undefined;
    setIsAttending(true);
    if (attentionTimerRef.current) window.clearTimeout(attentionTimerRef.current);
    attentionTimerRef.current = window.setTimeout(() => {
      setIsAttending(false);
    }, 1500);
    return () => {
      if (attentionTimerRef.current) window.clearTimeout(attentionTimerRef.current);
    };
  }, [attentionSeq]);

  // Auto-center active photo thumbnail inside horizontal touch carousel on Tablet/Mobile
  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth > 1024) return;
    const btn = navBtnRefs.current[safeTopicIdx];
    if (btn && typeof btn.scrollIntoView === 'function') {
      btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [safeTopicIdx]);

  useEffect(() => {
    return () => {
      if (oceanRafRef.current) window.cancelAnimationFrame(oceanRafRef.current);
      if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
      if (morphTimerRef.current) window.clearTimeout(morphTimerRef.current);
      if (attentionTimerRef.current) window.clearTimeout(attentionTimerRef.current);
      if (dwellTimerRef.current) window.clearTimeout(dwellTimerRef.current);
      soundEngineRef.current?.destroy();
      soundEngineRef.current = null;
    };
  }, []);

  // Shared-element photo morph expansion from clicked Selector card or Photo Nav thumbnail to fullscreen
  const triggerPhotoMorph = useCallback(
    (el, originNode) => {
      if (!el || !originNode || !stageWrapRef.current) return;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
      const stageRect = stageWrapRef.current.getBoundingClientRect();
      const cardRect = originNode.getBoundingClientRect();
      if (!stageRect.width || !stageRect.height || !cardRect.width || !cardRect.height) return;

      const top = cardRect.top - stageRect.top;
      const left = cardRect.left - stageRect.left;
      const id = Date.now();
      if (morphTimerRef.current) window.clearTimeout(morphTimerRef.current);

      setMorphGhost({
        id,
        src: el.coverImage,
        objectPosition: resolveCoverObjectPosition(el, viewportMode),
        top,
        left,
        width: cardRect.width,
        height: cardRect.height,
        expanded: false,
      });

      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          setMorphGhost((prev) => (prev && prev.id === id ? { ...prev, expanded: true } : prev));
        });
      });

      morphTimerRef.current = window.setTimeout(() => {
        setMorphGhost((prev) => (prev && prev.id === id ? null : prev));
      }, 600);
    },
    [viewportMode]
  );

  // Direct Click Navigation (Selector card OR Vertical/Horizontal Photo Nav thumbnail):
  // Jumps straight to the target topic's State A Cover Hold, bypassing intermediate topics!
  const selectElementByIndex = useCallback(
    (nextIdx, originNode = null) => {
      const clampedIdx = Math.max(0, Math.min(elements.length - 1, nextIdx));
      const targetEl = elements[clampedIdx];
      if (!targetEl) return;

      if (isPinned) {
        if (originNode) {
          triggerPhotoMorph(targetEl, originNode);
        }
        if (targetEl.id !== activeId) {
          const cueKey = resolveElementTransitionKey(activeId, targetEl.id);
          if (cueKey) {
            if (transitionTimerRef.current) window.clearTimeout(transitionTimerRef.current);
            setTransitionCue({ key: cueKey, id: Date.now() });
            transitionTimerRef.current = window.setTimeout(() => {
              setTransitionCue(null);
            }, 680);
          }
        }
        onSelectTopicIndex?.(clampedIdx);
        return;
      }

      // Mobile / Reduced-Motion Natural Flow: smoothly scroll via Lenis directly to that topic's stacked section
      onSelectTopicIndex?.(clampedIdx);
      const targetNode = flowTopicRefs.current[clampedIdx];
      if (targetNode) {
        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(targetNode, { offset: -124, duration: 0.85, force: true });
        } else if (typeof targetNode.scrollIntoView === 'function') {
          targetNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }
    },
    [elements, isPinned, activeId, onSelectTopicIndex, triggerPhotoMorph]
  );

  const handleNavKeyDown = useCallback(
    (e, idx) => {
      const total = elements.length;
      let next = -1;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (idx + 1) % total;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (idx - 1 + total) % total;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = total - 1;
      if (next >= 0) {
        e.preventDefault();
        selectElementByIndex(next, navBtnRefs.current[next]);
        navBtnRefs.current[next]?.focus();
      }
    },
    [elements.length, selectElementByIndex]
  );

  const handleStagePointerMove = useCallback(
    (e) => {
      if (isDraggingSplit || activeId === 'ocean') return;
      const el = stageWrapRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const ny = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
      setPointer({ x: nx, y: ny });
    },
    [isDraggingSplit, activeId]
  );

  const handleStagePointerDown = useCallback(
    (e) => {
      if (activeId === 'rivers') {
        const el = stageWrapRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const nx = (e.clientX - rect.left) / rect.width;
        const ny = (e.clientY - rect.top) / rect.height;
        setRippleSignal({ x: nx, y: ny, ts: Date.now() });
        markExplored('rivers');
      }
    },
    [activeId, markExplored]
  );

  // Ocean split position updater: 0..100% pixel-synchronized via RAF/direct-DOM (ZERO React state per pixel!)
  const updateOceanSplitFromClientX = useCallback(
    (clientX, { immediate = false } = {}) => {
      const box = splitContainerRef.current || stageWrapRef.current;
      if (!box) return;
      const rect = box.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
      oceanHasInteractedRef.current = true;
      oceanSplitTargetRef.current = ratio;
      if (immediate) {
        if (oceanRafRef.current) {
          window.cancelAnimationFrame(oceanRafRef.current);
          oceanRafRef.current = 0;
        }
        applyOceanSplitDOM(ratio);
      } else {
        scheduleOceanSplitFrame();
      }
      if (!oceanExploredOnceRef.current) {
        oceanExploredOnceRef.current = true;
        markExplored('ocean');
      }
    },
    [applyOceanSplitDOM, scheduleOceanSplitFrame, markExplored]
  );

  // EF-25 — Universal Ocean Follow & Drag: Mouse/Pen follow works at any viewport width (Hybrid-safe)
  const handleOceanStagePointerMove = useCallback(
    (e) => {
      if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
      if (isPinned && s2Phase !== 'interactive') return;
      // Never trigger mouse-follow while hovering navigation, credits, or other UI controls
      if (
        e.target &&
        typeof e.target.closest === 'function' &&
        e.target.closest('a, button:not(.snl-v2-split-handle), .snl-pnav, .snl-master-dock, .snl-photo-credit')
      ) {
        return;
      }
      updateOceanSplitFromClientX(e.clientX, { immediate: false });
    },
    [isPinned, s2Phase, updateOceanSplitFromClientX]
  );

  // Intent-locked Touch Drag so horizontal swipe controls Ocean comparison WITHOUT blocking vertical scroll
  const oceanTouchOriginRef = useRef(null);

  useEffect(() => {
    if (!isDraggingSplit) return undefined;
    const onMove = (e) => {
      const pt = e.touches ? e.touches[0] : e;
      if (!pt) return;
      const origin = oceanTouchOriginRef.current;
      if (origin && (e.pointerType === 'touch' || e.touches)) {
        const dx = Math.abs(pt.clientX - origin.x);
        const dy = Math.abs(pt.clientY - origin.y);
        // Yield cleanly to vertical page scroll if user is scrolling vertically
        if (!origin.locked && dy > 10 && dy > dx * 1.15) {
          oceanTouchOriginRef.current = null;
          setIsDraggingSplit(false);
          return;
        }
        if (dx > 6 && dx >= dy) {
          origin.locked = true;
        }
      }
      updateOceanSplitFromClientX(pt.clientX, { immediate: true });
    };
    const onUp = () => {
      oceanTouchOriginRef.current = null;
      setIsDraggingSplit(false);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    window.addEventListener('touchcancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('touchcancel', onUp);
    };
  }, [isDraggingSplit, updateOceanSplitFromClientX]);

  const handleToggleSoundscape = useCallback(() => {
    if (!soundEngineRef.current) {
      soundEngineRef.current = createNatureSoundscapeEngine(channelLevels);
    }
    markExplored('waterfalls');
    if (soundPlaying) {
      soundEngineRef.current.stop();
      setSoundPlaying(false);
    } else {
      const ok = soundEngineRef.current.start();
      if (ok) setSoundPlaying(true);
    }
  }, [soundPlaying, channelLevels, markExplored]);

  const handleChannelChange = useCallback(
    (channelId, value) => {
      const num = Number(value);
      setChannelLevels((prev) => ({ ...prev, [channelId]: num }));
      soundEngineRef.current?.setChannelLevel(channelId, num);
      markExplored('waterfalls');
    },
    [markExplored]
  );

  // Open Shared FLIP Lightbox from any Discover More editorial plate (works for any topic)
  const handleOpenDiscoverPlate = useCallback(
    (el, plateIdx, triggerEvent) => {
      const plates = el?.discoverMore || [];
      if (!plates.length) return;
      markExplored(el.id);
      const slides = plates.map((pl) => ({
        id: pl.id,
        src: pl.src,
        credit: pl.credit,
        ko: {
          tag: `${el.ko.label} · ${pl.ko.area}`,
          location: pl.ko.area,
          title: pl.ko.title,
          story: pl.ko.story,
          note: el.ko.locations,
        },
        vi: {
          tag: `${el.vi.label} · ${pl.vi.area}`,
          location: pl.vi.area,
          title: pl.vi.title,
          story: pl.vi.story,
          note: el.vi.locations,
        },
      }));
      const imgNode = triggerEvent?.currentTarget?.querySelector?.('img');
      const originRect = imgNode ? imgNode.getBoundingClientRect() : null;
      onOpenLightbox?.(slides, plateIdx, triggerEvent?.currentTarget, originRect);
    },
    [onOpenLightbox, markExplored]
  );

  // Open Lightbox for Forest active hotspot specimen
  const handleOpenHotspotLightbox = useCallback(
    (forestEl, triggerEvent) => {
      if (!forestEl || forestEl.id !== 'forest') return;
      markExplored('forest');
      const slides = forestEl.hotspots.map((hs) => ({
        id: hs.id,
        src: hs.image,
        credit: hs.credit,
        ko: {
          tag: hs.ko.layer,
          location: forestEl.ko.locations,
          title: hs.ko.species,
          story: hs.ko.story,
          note: hs.ko.latin,
        },
        vi: {
          tag: hs.vi.layer,
          location: forestEl.vi.locations,
          title: hs.vi.species,
          story: hs.vi.story,
          note: hs.vi.latin,
        },
      }));
      const idx = Math.max(
        0,
        forestEl.hotspots.findIndex((h) => h.id === activeHotspotId)
      );
      const imgNode = triggerEvent?.currentTarget?.querySelector?.('img');
      const originRect = imgNode ? imgNode.getBoundingClientRect() : null;
      onOpenLightbox?.(slides, idx, triggerEvent?.currentTarget, originRect);
    },
    [activeHotspotId, onOpenLightbox, markExplored]
  );

  const isDiscoverTheme = isPinned && s2Phase === 'discover';
  const envEffectsRunning =
    stageInView && (!isPinned || s2Phase === 'cover' || s2Phase === 'interactive');

  // =========================================================================
  // PA2 — CINEMATIC NATURE SELECTOR (6 New Cover Artworks)
  // Desktop: 6 horizontal accordion panels | Tablet: 3x2 | Mobile: 2x3
  // Transforms continuously via scroll into the Right-Edge Vertical Photo Nav
  // =========================================================================
  const renderCinematicSelector = () => (
    <div
      ref={(node) => assignSceneRef('selectorLayer', node)}
      className="snl-selector-layer"
      data-s2-phase-layer="selector"
      data-phase-active={!isPinned || s2Phase === 'selector' ? 'true' : 'false'}
      data-no-stage-swipe="true"
    >
      <div
        ref={(node) => assignSceneRef('selectorBg', node)}
        className="snl-selector-bg"
        aria-hidden="true"
      />
      <div className="snl-selector-shell">
        <header
          ref={(node) => assignSceneRef('selectorHeader', node)}
          className="snl-selector-header"
        >
          <div className="snl-line-mask">
            <span className="snl-selector-eyebrow" data-s2-sel-line="0">
              {ui.selectorEyebrow}
            </span>
          </div>
          <div className="snl-line-mask">
            <h2 className="snl-selector-title" data-s2-sel-line="1">
              {ui.selectorTitle}
            </h2>
          </div>
          <p className="snl-selector-hint" data-s2-sel-hint>
            {ui.selectorHint}
          </p>
        </header>

        <div className="snl-selector-grid">
          {elements.map((el, idx) => {
            const IconComp = NATURE_ELEMENT_ICONS[el.id] || NATURE_ELEMENT_ICONS.ocean;
            const isSelected = idx === safeTopicIdx;
            const cCopy = el[lang];
            return (
              <button
                key={el.id}
                ref={(node) => assignSceneArrayRef('selectorCards', idx, node)}
                type="button"
                className={`snl-selector-card${isSelected ? ' is-selected' : ''}`}
                data-selector-card={el.id}
                onClick={(e) => selectElementByIndex(idx, e.currentTarget)}
                aria-label={`${cCopy.label} — ${cCopy.selectorSub}`}
              >
                <div className="snl-selector-card-inner" data-s2-selector-reveal={idx}>
                  <img
                    src={el.coverImage}
                    alt={cCopy.label}
                    className="snl-selector-img"
                    style={{ objectPosition: el.selectorPosition || '50% 50%' }}
                    decoding="async"
                  />
                  <span className="snl-selector-card-grad" aria-hidden="true" />
                  <span className="snl-selector-card-top" data-s2-selector-meta={idx}>
                    <span className="snl-selector-ico">
                      <IconComp size={26} />
                    </span>
                  </span>
                  <span className="snl-selector-card-copy" data-s2-selector-meta={idx}>
                    <span className="snl-selector-name">{cCopy.label}</span>
                    <span className="snl-selector-sub">{cCopy.selectorSub}</span>
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  // =========================================================================
  // PA3 — PREMIUM VERTICAL PHOTO NAVIGATION (Desktop Right Edge · 6 New Covers)
  // & Sticky Horizontal Photo Carousel (Tablet / Mobile)
  // =========================================================================
  const renderNatureNavigation = () => (
    <aside
      ref={(node) => assignSceneRef('verticalNav', node)}
      className={`snl-pnav${isDiscoverTheme ? ' is-ivory' : ''}${isAttending ? ' is-attending' : ''}`}
      data-no-stage-swipe="true"
    >
      <span className="snl-pnav-heading">{ui.navHeading}</span>
      <nav
        className="snl-pnav-list"
        role="tablist"
        aria-label={ui.elementsNavAria}
      >
        {elements.map((el, idx) => {
          const IconComp = NATURE_ELEMENT_ICONS[el.id] || NATURE_ELEMENT_ICONS.ocean;
          const isSelected = idx === safeTopicIdx;
          const isExplored = exploredIds.includes(el.id);
          return (
            <button
              key={el.id}
              ref={(node) => {
                navBtnRefs.current[idx] = node;
                assignSceneArrayRef('pnavCards', idx, node);
              }}
              type="button"
              role="tab"
              id={`snl-tab-${el.id}`}
              aria-selected={isSelected}
              aria-controls={isPinned ? 'snl-element-panel' : `nature-topic-${el.id}`}
              tabIndex={isSelected ? 0 : -1}
              style={{ '--pnav-stagger': `${idx * 75}ms` }}
              className={`snl-pnav-card${isSelected ? ' is-active' : ''}${isExplored ? ' is-explored' : ''
                }`}
              data-topic-tab={el.id}
              data-explored={isExplored ? 'true' : 'false'}
              onClick={(e) => selectElementByIndex(idx, e.currentTarget)}
              onKeyDown={(e) => handleNavKeyDown(e, idx)}
            >
              <img
                src={el.coverImage}
                alt=""
                className="snl-pnav-thumb"
                style={{ objectPosition: el.thumbnailPosition || el.selectorPosition || '50% 50%' }}
                loading="lazy"
                decoding="async"
                aria-hidden="true"
              />
              <span className="snl-pnav-grad" aria-hidden="true" />
              <span className="snl-pnav-sheen" aria-hidden="true" />
              <span className="snl-pnav-active-bar" aria-hidden="true" />

              <span className="snl-pnav-content">
                <span className="snl-pnav-icon">
                  <IconComp size={26} />
                </span>
                <span className="snl-pnav-text">
                  <span className="snl-pnav-name">{el[lang].label}</span>
                </span>
              </span>

              {isExplored && (
                <span
                  className="snl-pnav-check"
                  title={ui.exploredAria}
                  aria-label={ui.exploredAria}
                >
                  <NatureCheckIcon size={11} />
                </span>
              )}

              {isPinned && <span className="snl-pnav-progress" aria-hidden="true" />}
            </button>
          );
        })}
      </nav>
    </aside>
  );

  // =========================================================================
  // STATE B — AUTHENTIC VERIFIED INTERACTIVE MEDIA (Zero Cover Replacement!)
  // Preserves all 33 original Wikimedia Commons photos & bespoke environmental physics
  // =========================================================================
  const renderAuthenticInteractiveMedia = (el, { runEffects = true, isSplitActive = true, isLanternActive = false } = {}) => {
    const copy = el[lang];
    const elElevation = el.id === 'mountains' ? el.elevations[elevationIdx] || el.elevations[0] : null;
    const elChamber = el.id === 'stone' ? el.chambers[chamberIdx] || el.chambers[0] : null;
    const elWaypoint = el.id === 'rivers' ? el.waypoints[activeRiverIdx] || el.waypoints[0] : null;
    const elStream = el.id === 'waterfalls' ? el.streams[streamIdx] || el.streams[0] : null;

    const mediaLoading = isPinned ? 'eager' : 'lazy';

    return (
      <div
        key={`inter-media-${el.id}`}
        className="snl-v2-backdrop"
        ref={(node) => {
          if (el.id === 'ocean' && node) {
            splitContainerRef.current = node;
          }
        }}
      >
        {/* A. OCEAN — Pixel-Synced Dawn ↔ Daylight Split Photography (single --snl-ocean-pos variable) */}
        {el.id === 'ocean' && (
          <div className="snl-ocean-split-media">
            <img
              src={el.splitPair.after.src}
              alt={el.splitPair.after[lang].caption}
              className="snl-v2-photo"
              style={{
                objectPosition: resolveMediaObjectPosition(
                  el.splitPair.after.objectPosition,
                  viewportMode
                ),
              }}
              loading={mediaLoading}
              decoding="async"
            />
            {isSplitActive && (
              <div className="snl-ocean-split-before">
                <img
                  src={el.splitPair.before.src}
                  alt={el.splitPair.before[lang].caption}
                  className="snl-v2-photo"
                  style={{
                    objectPosition: resolveMediaObjectPosition(
                      el.splitPair.before.objectPosition,
                      viewportMode
                    ),
                  }}
                  loading={mediaLoading}
                  decoding="async"
                />
              </div>
            )}
          </div>
        )}

        {/* B. FOREST — Son Tra Canopy Background + Multi-Layer Parallax Foliage */}
        {el.id === 'forest' && (
          <>
            <img
              src={el.backdrop.src}
              alt={copy.title}
              className="snl-v2-photo snl-forest-bg-parallax"
              style={{
                objectPosition: resolveMediaObjectPosition(
                  el.backdrop.objectPosition,
                  viewportMode
                ),
              }}
              loading={mediaLoading}
              decoding="async"
            />
            <div className="snl-forest-foliage snl-forest-foliage--left" aria-hidden="true">
              <svg viewBox="0 0 260 420" fill="none">
                <path
                  d="M-10 420 C 35 330, 88 265, 165 210 C 110 245, 58 295, 25 365 C 72 308, 140 278, 224 252 C 144 300, 96 346, 70 420 Z"
                  fill="#0D2B1F"
                  fillOpacity="0.52"
                />
                <path
                  d="M-20 310 C 20 220, 74 150, 148 92 C 88 142, 42 204, 8 272 C 44 216, 108 176, 178 148 C 110 198, 62 246, 30 330 Z"
                  fill="#143D2C"
                  fillOpacity="0.42"
                />
              </svg>
            </div>
            <div className="snl-forest-foliage snl-forest-foliage--right" aria-hidden="true">
              <svg viewBox="0 0 260 420" fill="none">
                <path
                  d="M270 420 C 225 320, 172 252, 92 202 C 150 242, 200 296, 232 368 C 185 314, 118 282, 34 258 C 112 304, 164 350, 192 420 Z"
                  fill="#0D2B1F"
                  fillOpacity="0.52"
                />
                <path
                  d="M280 280 C 232 192, 182 132, 108 82 C 166 132, 214 190, 248 258 C 208 202, 152 166, 86 140 C 152 188, 198 232, 228 310 Z"
                  fill="#143D2C"
                  fillOpacity="0.42"
                />
              </svg>
            </div>
          </>
        )}

        {/* C. MOUNTAINS — 4-Tier Layered Zero-Flash Cinematic Elevation Backdrops (Top -> Bottom) */}
        {el.id === 'mountains' && Array.isArray(el.elevations) && (
          <div className="snl-mtn-backdrop-stack" data-active-tier={elevationIdx}>
            {el.elevations.map((ev, idx) => {
              const isLayerVisible = isPinned ? idx <= elevationIdx : idx === elevationIdx;
              return (
                <div
                  key={ev.id}
                  ref={(node) => {
                    if (isPinned) assignSceneArrayRef('mountainLayers', idx, node);
                  }}
                  className={`snl-mtn-backdrop-layer${idx === elevationIdx ? ' is-current' : ''}`}
                  data-tier-index={idx}
                  style={
                    isPinned
                      ? { zIndex: idx + 1 }
                      : {
                          zIndex: idx === elevationIdx ? 4 : idx + 1,
                          opacity: isLayerVisible ? 1 : 0,
                          transform: idx === elevationIdx ? 'scale(1.02)' : 'scale(1.06)',
                        }
                  }
                >
                  <img
                    src={ev.src}
                    alt={ev[lang].subtitle}
                    className="snl-v2-photo snl-mtn-tier-img"
                    style={{
                      objectPosition: resolveMediaObjectPosition(ev.objectPosition, viewportMode),
                    }}
                    loading={mediaLoading}
                    decoding="async"
                  />
                </div>
              );
            })}
            <div
              ref={(node) => {
                if (isPinned) assignSceneRef('mountainMistVeil', node);
              }}
              className="snl-mtn-mist-veil"
              aria-hidden="true"
            />
          </div>
        )}

        {/* D. STONE & CAVES — Authentic Marble Mountains / Huyen Khong + Follow-the-Light Lantern */}
        {el.id === 'stone' && elChamber && (
          <>
            <img
              key={elChamber.src}
              src={elChamber.src}
              alt={elChamber[lang].title}
              className="snl-v2-photo"
              style={{
                objectPosition: resolveMediaObjectPosition(
                  elChamber.objectPosition,
                  viewportMode
                ),
              }}
              loading={mediaLoading}
              decoding="async"
            />
            <div
              className={`snl-cave-lantern-veil${!isLanternActive ? ' is-full-light' : ''}`}
              style={{ '--snl-cave-dark': elChamber.defaultDarkness }}
              aria-hidden="true"
            />
          </>
        )}

        {/* E. RIVERS — Han & Cu De River 4-Waypoint Preloaded Zero-Flash Backdrop Stack */}
        {el.id === 'rivers' && Array.isArray(el.waypoints) && (
          <div className="snl-river-backdrop-stack" data-active-stop={activeRiverIdx}>
            {el.waypoints.map((wp, idx) => {
              const isCurrent = idx === activeRiverIdx;
              return (
                <div
                  key={wp.id}
                  className={`snl-river-backdrop-layer${isCurrent ? ' is-current' : ''}`}
                  data-river-stop-layer={idx}
                  aria-hidden={!isCurrent}
                >
                  <img
                    src={wp.src}
                    alt={wp[lang].name}
                    className="snl-v2-photo snl-river-backdrop-img"
                    style={{
                      objectPosition: resolveMediaObjectPosition(wp.objectPosition, viewportMode),
                    }}
                    loading={mediaLoading}
                    decoding="async"
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* F. WATERFALLS & STREAMS — Suoi Mo + Do Quyen + Upstream Valley Backgrounds */}
        {el.id === 'waterfalls' && elStream && (
          <>
            <img
              key={elStream.src}
              src={elStream.src}
              alt={elStream[lang].name}
              className="snl-v2-photo"
              style={{
                objectPosition: resolveMediaObjectPosition(
                  elStream.objectPosition,
                  viewportMode
                ),
              }}
              loading={mediaLoading}
              decoding="async"
            />
            <div className="snl-stream-wet-glint" aria-hidden="true" />
          </>
        )}

        {/* Flow-mode per-topic environmental canvas (strictly 1 active context at a time) */}
        {!isPinned && runEffects && el.id === 'ocean' && (
          <NatureOceanShaderCanvas
            isActive={runEffects}
            splitRatio={effectiveOceanSplit}
            isSplitMode={isSplitActive}
          />
        )}
        {!isPinned && runEffects && el.id !== 'ocean' && (
          <NatureElementEffects
            elementId={el.id}
            isActive={runEffects}
            pointer={pointer}
            fogDensity={elElevation?.fogDensity ?? 0.35}
            rippleSignal={rippleSignal}
          />
        )}
      </div>
    );
  };

  // =========================================================================
  // STATE A — CINEMATIC COVER TYPOGRAPHY (Lower-Left Balanced Composition)
  // =========================================================================
  const renderIntroAct = (el, { attachRef = true } = {}) => {
    const copy = el[lang];
    return (
      <div
        ref={attachRef ? (node) => assignSceneRef('introLayer', node) : undefined}
        className="snl-v2-intro"
        data-s2-phase-layer="intro"
        data-phase-active={!isPinned || s2Phase === 'cover' ? 'true' : 'false'}
      >
        <div className="snl-v2-intro-inner">
          <div className="snl-line-mask">
            <span className="snl-v2-intro-eyebrow" data-s2-intro-line="0">
              <span className="snl-v2-intro-en">{copy.label}</span>
              <span className="snl-v2-intro-sep" aria-hidden="true" />
              <span className="snl-v2-intro-loc">{copy.locations}</span>
            </span>
          </div>
          <div className="snl-line-mask">
            <h3 className="snl-v2-intro-title" data-s2-intro-line="1">
              {copy.title}
            </h3>
          </div>
          <p className="snl-v2-intro-lead" data-s2-intro-lead>
            {copy.introLead || copy.story}
          </p>
          <div className="snl-v2-intro-footer">
            <div className="snl-v2-intro-cue" data-s2-intro-cue>
              <span className="snl-v2-cue-line" aria-hidden="true" />
              <span>{ui.scrollToExplore}</span>
            </div>
            {ui.illustrationLabel && (
              <span className="snl-v3-illustration-badge">{ui.illustrationLabel}</span>
            )}
          </div>
        </div>
      </div>
    );
  };

  // =========================================================================
  // STATE B — FOCUSED INTERACTIVE EXPERIENCE (Bespoke Per Element)
  // =========================================================================
  const renderInteractiveAct = (el, { attachRef = true } = {}) => {
    const copy = el[lang];
    const elHotspot =
      el.id === 'forest'
        ? el.hotspots.find((h) => h.id === activeHotspotId) || el.hotspots[0]
        : null;
    const elElevation =
      el.id === 'mountains' ? el.elevations[elevationIdx] || el.elevations[0] : null;
    const elChamber =
      el.id === 'stone' ? el.chambers[chamberIdx] || el.chambers[0] : null;
    const elWaypoint =
      el.id === 'rivers' ? el.waypoints[activeRiverIdx] || el.waypoints[0] : null;
    const elStream =
      el.id === 'waterfalls' ? el.streams[streamIdx] || el.streams[0] : null;

    return (
      <div
        ref={attachRef ? (node) => assignSceneRef('interactiveLayer', node) : undefined}
        id={attachRef ? 'snl-element-panel' : undefined}
        role={attachRef ? 'tabpanel' : undefined}
        aria-labelledby={attachRef ? `snl-tab-${el.id}` : undefined}
        className={`snl-v2-interactive snl-v2-interactive--${el.id}`}
        data-s2-phase-layer="interactive"
        data-phase-active={!isPinned || s2Phase === 'interactive' ? 'true' : 'false'}
      >
        {/* A. OCEAN — Full-Height Synchronized Dawn ↔ Daylight Comparison Slider (Desktop Mouse-Follow + Touch Drag) */}
        {el.id === 'ocean' && (
          <div
            className="snl-v2-ocean-stage"
            data-no-stage-swipe="true"
            style={{ touchAction: 'pan-y' }}
            onPointerMove={handleOceanStagePointerMove}
            onPointerDown={(e) => {
              if (e.pointerType === 'mouse' || e.pointerType === 'pen') {
                updateOceanSplitFromClientX(e.clientX, { immediate: false });
                return;
              }
              oceanTouchOriginRef.current = { x: e.clientX, y: e.clientY, locked: false };
              setIsDraggingSplit(true);
            }}
          >
            <span
              ref={oceanLeftTagRef}
              className="snl-v2-split-tag snl-v2-split-tag--left"
              style={{ opacity: effectiveOceanSplit > 0.16 ? 1 : 0 }}
            >
              {copy.leftTag}
            </span>
            <span
              ref={oceanRightTagRef}
              className="snl-v2-split-tag snl-v2-split-tag--right"
              style={{ opacity: effectiveOceanSplit < 0.84 ? 1 : 0 }}
            >
              {copy.rightTag}
            </span>

            {/* Edge-to-edge vertical divider strictly synced to --snl-ocean-pos (0%..100%) */}
            <div className="snl-v2-split-line">
              <button
                ref={oceanHandleRef}
                type="button"
                role="slider"
                className="snl-v2-split-handle"
                aria-label={copy.interactionTitle}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(effectiveOceanSplit * 100)}
                onPointerDown={(e) => {
                  e.stopPropagation();
                  if (e.pointerType !== 'mouse') {
                    oceanTouchOriginRef.current = { x: e.clientX, y: e.clientY, locked: true };
                    setIsDraggingSplit(true);
                  }
                }}
                onKeyDown={(e) => {
                  const cur = oceanSplitTargetRef.current;
                  let next = null;
                  if (e.key === 'ArrowLeft') next = Math.max(0, +(cur - 0.05).toFixed(2));
                  else if (e.key === 'ArrowRight') next = Math.min(1, +(cur + 0.05).toFixed(2));
                  else if (e.key === 'Home') next = 0;
                  else if (e.key === 'End') next = 1;
                  if (next !== null) {
                    e.preventDefault();
                    oceanHasInteractedRef.current = true;
                    oceanSplitTargetRef.current = next;
                    scheduleOceanSplitFrame();
                    if (!oceanExploredOnceRef.current) {
                      oceanExploredOnceRef.current = true;
                      markExplored('ocean');
                    }
                  }
                }}
              >
                <NatureDragHandleIcon size={20} />
              </button>
            </div>

            <div className="snl-v2-floating-cue">
              <span>
                {viewportMode === 'desktop'
                  ? copy.interactionHint
                  : copy.interactionHintMobile || copy.interactionHint}
              </span>
            </div>
            <PhotoCredit
              credit={el.splitPair.after.credit}
              prefix={ui.photoCreditPrefix}
              aiLabel={ui.aiReconstructedLabel}
              aiRefPrefix={ui.aiRefPrefix}
              floating
            />
          </div>
        )}

        {/* B. FOREST — Full-Canvas Hotspots + Sleek Floating Field Specimen Card */}
        {el.id === 'forest' && elHotspot && (
          <div className="snl-v2-forest-stage" data-no-stage-swipe="true">
            <div className="snl-v2-forest-field">
              {el.hotspots.map((hs, idx) => {
                const selected = hs.id === elHotspot.id;
                return (
                  <button
                    key={hs.id}
                    type="button"
                    className={`snl-forest-pin${selected ? ' is-active' : ''}`}
                    style={{ left: `${hs.x}%`, top: `${hs.y}%` }}
                    aria-pressed={selected}
                    onClick={() => {
                      setActiveHotspotId(hs.id);
                      markExplored('forest');
                    }}
                  >
                    <span className="snl-pin-pulse" aria-hidden="true" />
                    <span className="snl-pin-core">{idx + 1}</span>
                    <span className="snl-pin-label">{hs[lang].species}</span>
                  </button>
                );
              })}
            </div>

            <aside className="snl-v2-specimen-card">
              <button
                type="button"
                className="snl-v2-specimen-media"
                onClick={(e) => handleOpenHotspotLightbox(el, e)}
                aria-label={`${ui.expandPhoto} — ${elHotspot[lang].species}`}
              >
                <img
                  key={elHotspot.image}
                  src={elHotspot.image}
                  alt={elHotspot[lang].species}
                  style={{ objectPosition: elHotspot.objectPosition }}
                  loading="lazy"
                  decoding="async"
                />
                <span className="snl-v2-specimen-zoom" aria-hidden="true">
                  <NatureExpandIcon size={14} />
                </span>
              </button>
              <div className="snl-v2-specimen-body">
                <span className="snl-v2-specimen-layer">{elHotspot[lang].layer}</span>
                <h4 className="snl-v2-specimen-name">{elHotspot[lang].species}</h4>
                <span className="snl-v2-specimen-latin">{elHotspot[lang].latin}</span>
                <p className="snl-v2-specimen-story">{elHotspot[lang].story}</p>
                <PhotoCredit credit={elHotspot.credit} prefix={ui.photoCreditPrefix} dark />
              </div>
            </aside>
            <PhotoCredit
              credit={el.backdrop.credit}
              prefix={ui.photoCreditPrefix}
              aiLabel={ui.aiReconstructedLabel}
              aiRefPrefix={ui.aiRefPrefix}
              floating
            />
          </div>
        )}

        {/* C. MOUNTAINS — Premium Interactive Elevation Timeline V2 (Hai Van Pass Top -> Bottom) */}
        {el.id === 'mountains' && elElevation && (
          <div className="snl-v2-mountains-stage snl-mtn-journey" data-no-stage-swipe="true">
            <div className="snl-mtn-timeline-col">
              <p className="snl-mtn-scroll-cue">{copy.interactionHint}</p>

              <div
                className="snl-mtn-timeline"
                role="radiogroup"
                aria-label={copy.interactionTitle}
              >
                {/* Serpentine Hai Van Pass SVG Spine + Champagne Gold Progress + Luminous Orb */}
                <div className="snl-mtn-curve-wrap" aria-hidden="true">
                  <svg
                    viewBox="0 0 46 364"
                    className="snl-mtn-curve-svg"
                    preserveAspectRatio="none"
                  >
                    <defs>
                      <linearGradient id="snlMtnGoldGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F8E4B2" />
                        <stop offset="52%" stopColor="#DFC183" />
                        <stop offset="100%" stopColor="#C49D52" />
                      </linearGradient>
                      <radialGradient id="snlMtnOrbGlow" cx="50%" cy="50%" r="50%">
                        <stop offset="0%" stopColor="#FFF7E2" stopOpacity="1" />
                        <stop offset="45%" stopColor="#F4DA9B" stopOpacity="0.85" />
                        <stop offset="100%" stopColor="#C49D52" stopOpacity="0" />
                      </radialGradient>
                    </defs>
                    <path
                      className="snl-mtn-curve-base"
                      d="M 22 18 C 38 70, 8 122, 24 182 C 40 242, 10 294, 24 346"
                      fill="none"
                    />
                    <path
                      ref={(node) => {
                        if (isPinned) assignSceneRef('mountainCurveFill', node);
                      }}
                      className="snl-mtn-curve-fill"
                      d="M 22 18 C 38 70, 8 122, 24 182 C 40 242, 10 294, 24 346"
                      fill="none"
                      stroke="url(#snlMtnGoldGrad)"
                      style={
                        !isPinned
                          ? {
                              strokeDasharray: 360,
                              strokeDashoffset: Math.round(
                                360 * (1 - elevationIdx / Math.max(1, el.elevations.length - 1))
                              ),
                            }
                          : undefined
                      }
                    />
                    {/* Exact 0.0px curve-aligned waypoint dots directly on the Hai Van SVG path */}
                    {[
                      { x: 22, y: 18 },
                      { x: 20.6, y: 127 },
                      { x: 27.6, y: 237 },
                      { x: 24, y: 346 },
                    ].map((pt, idx) => {
                      const isCur = idx === elevationIdx;
                      const isPast = idx < elevationIdx;
                      return (
                        <circle
                          key={`mtn-pt-${idx}`}
                          cx={pt.x}
                          cy={pt.y}
                          r={isCur ? 4.8 : 3.4}
                          fill={isCur ? '#FFF9E8' : isPast ? '#C49D52' : '#0B1A2E'}
                          stroke={isCur || isPast ? '#F4DA9B' : 'rgba(255, 246, 224, 0.8)'}
                          strokeWidth={isCur ? 1.6 : 1.3}
                        />
                      );
                    })}
                    <g
                      ref={(node) => {
                        if (isPinned) assignSceneRef('mountainCurveOrb', node);
                      }}
                      className="snl-mtn-curve-orb"
                      transform={
                        !isPinned
                          ? `translate(${[22, 20.6, 27.6, 24][elevationIdx] || 22}, ${[18, 127, 237, 346][elevationIdx] || 18})`
                          : 'translate(22, 18)'
                      }
                    >
                      <circle r="11" fill="url(#snlMtnOrbGlow)" />
                      <circle r="4.2" fill="#FFF9E8" stroke="#C49D52" strokeWidth="1.4" />
                    </g>
                  </svg>
                </div>

                {/* 4 Top-to-Bottom Elevation Stops (01 Summit -> 02 High Ridge -> 03 Winding Road -> 04 Coast) */}
                <div className="snl-mtn-stops">
                  {el.elevations.map((ev, idx) => {
                    const isSelected = idx === elevationIdx;
                    const isPassed = idx < elevationIdx;
                    const TierIcon = MOUNTAIN_TIER_ICONS[ev.id];
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        data-elevation-tier={ev.id}
                        data-tier-order={ev.order}
                        className={`snl-v2-elev-step snl-mtn-stop${isSelected ? ' is-active' : ''}${
                          isPassed ? ' is-passed' : ''
                        }`}
                        onClick={() => handleMountainTierClick(idx)}
                      >
                        <span className="snl-mtn-thumb-frame" aria-hidden="true">
                          <img
                            src={ev.src}
                            alt=""
                            className="snl-mtn-thumb-img"
                            style={{
                              objectPosition: resolveMediaObjectPosition(
                                ev.objectPosition,
                                viewportMode
                              ),
                            }}
                            loading="eager"
                            decoding="async"
                          />
                        </span>
                        <span className="snl-mtn-stop-body">
                          <span className="snl-mtn-stop-meta">
                            <span className="snl-mtn-stop-icon">
                              {TierIcon && <TierIcon size={isSelected ? 17 : 15} />}
                            </span>
                            <span className="snl-mtn-stop-order">{ev.order}</span>
                          </span>
                          <span className="snl-mtn-stop-tier">{ev[lang].tier}</span>
                          <span className="snl-mtn-stop-sub">{ev[lang].subtitle}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Airy Open-Air Editorial Story & Photo Attribution (retract-before-reveal synced) */}
            <aside
              ref={(node) => {
                if (isPinned) assignSceneRef('mountainCaptionCard', node);
              }}
              className="snl-mtn-story-caption"
              aria-live="polite"
            >
              <div className="snl-mtn-story-head">
                <span className="snl-mtn-story-badge">{elElevation.order}</span>
                <span className="snl-mtn-story-kicker">{elElevation[lang].feature}</span>
              </div>
              <h4 className="snl-mtn-story-title">{elElevation[lang].tier}</h4>
              <p className="snl-mtn-story-text">{elElevation[lang].story}</p>
              <PhotoCredit
                credit={elElevation.credit}
                prefix={ui.photoCreditPrefix}
                aiLabel={ui.aiReconstructedLabel}
                aiRefPrefix={ui.aiRefPrefix}
              />
            </aside>
          </div>
        )}

        {/* D. STONE & CAVES — Follow the Light Lantern + Full Light Toggle + Clean Chamber Selector */}
        {el.id === 'stone' && elChamber && (
          <div className="snl-v2-stone-stage" data-no-stage-swipe="true">
            <div className="snl-v2-stone-controls">
              <div className="snl-v2-stone-head">
                <button
                  type="button"
                  className={`snl-v2-light-toggle${fullLightMode ? ' is-active' : ''}`}
                  aria-pressed={fullLightMode}
                  onClick={() => {
                    setFullLightMode((prev) => !prev);
                    markExplored('stone');
                  }}
                >
                  <NatureSunIcon size={16} />
                  <span>{fullLightMode ? copy.modeLantern : copy.modeFull}</span>
                </button>

                <div className="snl-v2-chamber-dots" role="group" aria-label={copy.interactionTitle}>
                  {el.chambers.slice(0, 3).map((ch, idx) => {
                    const isSelected = idx === chamberIdx;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        className={`snl-v2-chamber-pill${isSelected ? ' is-active' : ''}`}
                        aria-pressed={isSelected}
                        onClick={() => {
                          setChamberIdx(idx);
                          markExplored('stone');
                        }}
                      >
                        {ch[lang].stage}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="snl-v2-stone-caption">
                <strong>{elChamber[lang].title}</strong>
                <span>{copy.interactionHint}</span>
              </div>
              <PhotoCredit credit={elChamber.credit} prefix={ui.photoCreditPrefix} />
            </div>
          </div>
        )}

        {/* E. RIVERS — Scroll-Driven Interactive River Journey V2 + Water Ripples */}
        {el.id === 'rivers' && elWaypoint && (
          <div className="snl-v2-rivers-stage" data-no-stage-swipe="true">
            <div className="snl-v2-river-ribbon" data-active-river-stop={activeRiverIdx}>
              <div
                key={`${elWaypoint.id}-${lang}`}
                className="snl-v2-river-meta snl-river-meta-reveal"
              >
                <div className="snl-v2-river-meta-top">
                  <span className="snl-v2-river-step-pill">
                    0{activeRiverIdx + 1} / 0{el.waypoints.length}
                  </span>
                  <span className="snl-v2-river-zone">{elWaypoint[lang].zone}</span>
                </div>
                <h4 className="snl-v2-river-name">{elWaypoint[lang].name}</h4>
                {elWaypoint[lang].story && (
                  <p className="snl-v2-river-story">{elWaypoint[lang].story}</p>
                )}
                <p className="snl-v2-river-hint">{copy.interactionHint}</p>
              </div>

              <div ref={riverSvgBoxRef} className="snl-v2-river-svg-box">
                <svg
                  viewBox="0 0 600 94"
                  preserveAspectRatio="xMidYMid meet"
                  className="snl-river-svg"
                  role="group"
                  aria-label={copy.interactionTitle}
                >
                  <defs>
                    <linearGradient id="snl-river-trail-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#E5C584" stopOpacity="0.1" />
                      <stop offset="100%" stopColor="#FFF6D8" stopOpacity="0.95" />
                    </linearGradient>
                    <radialGradient id="snl-river-orb-halo" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#FFE8AE" stopOpacity="0.82" />
                      <stop offset="55%" stopColor="#E5C584" stopOpacity="0.32" />
                      <stop offset="100%" stopColor="#E5C584" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Unexplored path: soft light dashed curve */}
                  <path
                    className="snl-river-base-dashed"
                    d={RIVER_JOURNEY_PATH_D}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.36)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray="6 7"
                  />

                  {/* Explored path: solid Champagne Gold driven by stroke-dashoffset */}
                  <path
                    ref={riverProgressPathRef}
                    className="snl-river-progress-path"
                    d={RIVER_JOURNEY_PATH_D}
                    fill="none"
                    stroke="#E5C584"
                    strokeWidth="3.1"
                    strokeLinecap="round"
                  />

                  {/* Subtle luminous light trail immediately behind the traveling orb */}
                  <path
                    ref={riverTrailPathRef}
                    className="snl-river-trail-path"
                    d={RIVER_JOURNEY_PATH_D}
                    fill="none"
                    stroke="#FFF2C8"
                    strokeWidth="4.4"
                    strokeLinecap="round"
                    style={{ opacity: 0 }}
                  />

                  {/* 4 Clickable SVG Waypoint Nodes positioned strictly ON the SVG curve */}
                  {el.waypoints.map((wp, idx) => {
                    const pt = riverNodePts[idx] || RIVER_ANCHOR_HINTS[idx];
                    const isCurrent = idx === activeRiverIdx;
                    const isExploredNode = idx <= activeRiverIdx;
                    return (
                      <g
                        key={wp.id}
                        className={`snl-river-svg-node${isCurrent ? ' is-active' : ''}${
                          isExploredNode ? ' is-explored' : ''
                        }`}
                        transform={`translate(${pt.x}, ${pt.y})`}
                        role="button"
                        tabIndex={0}
                        aria-label={`0${idx + 1}. ${wp[lang].name}`}
                        aria-pressed={isCurrent}
                        data-river-node={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRiverStopClick(idx);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            e.stopPropagation();
                            handleRiverStopClick(idx);
                          }
                        }}
                      >
                        <circle r="15" fill="transparent" className="snl-river-node-hit" />

                        {isCurrent && (
                          <g key={`ripple-${activeRiverIdx}`} aria-hidden="true">
                            <circle
                              r="6"
                              fill="none"
                              stroke="#F4D898"
                              strokeWidth="1.4"
                              className="snl-river-node-ripple"
                            />
                            <circle
                              r="6"
                              fill="none"
                              stroke="rgba(255, 246, 218, 0.72)"
                              strokeWidth="1.1"
                              className="snl-river-node-ripple snl-river-node-ripple--delayed"
                            />
                          </g>
                        )}

                        <circle
                          r={isCurrent ? 9.5 : 6.4}
                          fill={
                            isCurrent
                              ? 'rgba(229, 197, 132, 0.24)'
                              : isExploredNode
                                ? 'rgba(229, 197, 132, 0.14)'
                                : 'rgba(255, 255, 255, 0.1)'
                          }
                          stroke={
                            isCurrent
                              ? '#F4D898'
                              : isExploredNode
                                ? 'rgba(229, 197, 132, 0.56)'
                                : 'rgba(255, 255, 255, 0.42)'
                          }
                          strokeWidth={isCurrent ? '1.3' : '1'}
                          className="snl-river-node-ring"
                        />

                        <circle
                          r={isCurrent ? 4.4 : 3.6}
                          fill={isExploredNode ? '#E5C584' : '#FFFFFF'}
                          className="snl-river-node-core"
                        />
                      </g>
                    );
                  })}

                  {/* Continuous Scroll-Driven Traveling Champagne Gold Orb */}
                  <g
                    ref={riverOrbRef}
                    className="snl-river-travel-orb"
                    transform={`translate(${RIVER_ANCHOR_HINTS[0].x}, ${RIVER_ANCHOR_HINTS[0].y})`}
                    aria-hidden="true"
                  >
                    <circle r="14" fill="url(#snl-river-orb-halo)" className="snl-river-orb-halo" />
                    <circle
                      r="8.5"
                      fill="none"
                      stroke="rgba(244, 216, 152, 0.78)"
                      strokeWidth="1.1"
                      className="snl-river-orb-pulse"
                    />
                    <circle r="4.8" fill="#F4D484" stroke="#FFF9E6" strokeWidth="1.2" />
                    <circle r="1.9" fill="#FFFDF6" />
                  </g>
                </svg>
              </div>

              <div className="snl-v2-river-stops">
                {el.waypoints.map((wp, idx) => {
                  const active = idx === activeRiverIdx;
                  const exploredStop = idx < activeRiverIdx;
                  return (
                    <button
                      key={wp.id}
                      type="button"
                      className={`snl-v2-river-stop${active ? ' is-active' : ''}${
                        exploredStop ? ' is-explored' : ''
                      }`}
                      aria-pressed={active}
                      data-river-stop-card={idx}
                      onClick={() => handleRiverStopClick(idx)}
                    >
                      <span className="snl-v2-river-idx">0{idx + 1}</span>
                      <span className="snl-v2-river-stop-name">{wp[lang].name}</span>
                    </button>
                  );
                })}
              </div>
              <PhotoCredit
                credit={elWaypoint.credit}
                prefix={ui.photoCreditPrefix}
                aiLabel={ui.aiReconstructedLabel}
                aiRefPrefix={ui.aiRefPrefix}
              />
            </div>
          </div>
        )}

        {/* F. WATERFALLS & STREAMS — Floating Nature Soundscape Studio (Muted by Default) */}
        {el.id === 'waterfalls' && elStream && (
          <div className="snl-v2-waterfalls-stage" data-no-stage-swipe="true">
            <aside className="snl-v2-sound-studio">
              <div className="snl-v2-sound-top">
                <button
                  type="button"
                  className={`snl-sound-master-btn${soundPlaying ? ' is-playing' : ''}`}
                  aria-pressed={soundPlaying}
                  onClick={handleToggleSoundscape}
                >
                  {soundPlaying ? <NatureSoundOnIcon size={16} /> : <NatureSoundOffIcon size={16} />}
                  <span>{soundPlaying ? copy.masterOn : copy.masterOff}</span>
                </button>
                <span className="snl-v2-sound-state">
                  {soundPlaying ? copy.liveBadge : copy.mutedBadge}
                </span>
              </div>

              <SoundscapeWaveform engineRef={soundEngineRef} isPlaying={soundPlaying} />

              <div className="snl-v2-sound-grid">
                {el.soundChannels.map((ch) => {
                  const val = channelLevels[ch.id] ?? ch.defaultLevel;
                  return (
                    <label key={ch.id} className="snl-sound-channel">
                      <span className="snl-sound-channel-label">{ch[lang]}</span>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.02"
                        value={val}
                        onChange={(e) => handleChannelChange(ch.id, e.target.value)}
                        aria-label={ch[lang]}
                      />
                    </label>
                  );
                })}
              </div>

              <div className="snl-v2-stream-dots">
                {el.streams.map((st, idx) => {
                  const active = idx === streamIdx;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`snl-v2-chamber-pill${active ? ' is-active' : ''}`}
                      aria-pressed={active}
                      onClick={() => {
                        setStreamIdx(idx);
                        markExplored('waterfalls');
                      }}
                    >
                      {st[lang].name}
                    </button>
                  );
                })}
              </div>
              <PhotoCredit
                credit={elStream.credit}
                prefix={ui.photoCreditPrefix}
                aiLabel={ui.aiReconstructedLabel}
                aiRefPrefix={ui.aiRefPrefix}
              />
            </aside>
          </div>
        )}
      </div>
    );
  };

  // =========================================================================
  // STATE C — DISCOVER MORE WARM IVORY SHOWCASE (4 Verified Wikimedia Photos!)
  // =========================================================================
  const renderDiscoverAct = (el, { attachRef = true } = {}) => {
    const copy = el[lang];
    const plates = el.discoverMore || [];
    return (
      <div
        ref={attachRef ? (node) => assignSceneRef('discoverLayer', node) : undefined}
        className={`snl-v2-discover snl-v2-discover--count-${plates.length}`}
        data-s2-phase-layer="discover"
        data-phase-active={!isPinned || s2Phase === 'discover' ? 'true' : 'false'}
        data-no-stage-swipe="true"
      >
        <div className="snl-v2-discover-inner">
          <header className="snl-v2-discover-head" data-s2-discover-head>
            <span className="snl-v2-discover-eyebrow">
              {ui.discoverEyebrow} · {copy.label}
            </span>
            <h3 className="snl-v2-discover-title">{copy.discoverTitle}</h3>
            {el.id === 'waterfalls' && (
              <p className="snl-v2-discover-geo">{copy.geoNote}</p>
            )}
          </header>

          <div className={`snl-v2-discover-grid is-count-${plates.length}`}>
            {plates.map((plate, idx) => {
              const pCopy = plate[lang];
              return (
                <article
                  key={plate.id}
                  className={`snl-v2-plate snl-v2-plate--pos-${idx}`}
                  data-s2-discover-card
                >
                  <button
                    type="button"
                    className="snl-v2-plate-btn"
                    onClick={(e) => handleOpenDiscoverPlate(el, idx, e)}
                    aria-label={`${pCopy.title} — ${ui.expandPhoto}`}
                  >
                    <div className="snl-v2-plate-media">
                      <img
                        src={plate.src}
                        alt={pCopy.title}
                        style={{ objectPosition: plate.objectPosition || '50% 50%' }}
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="snl-v2-plate-expand" aria-hidden="true">
                        <NatureExpandIcon size={14} />
                      </span>
                    </div>
                    <div className="snl-v2-plate-body">
                      <span className="snl-v2-plate-area">{pCopy.area}</span>
                      <h4 className="snl-v2-plate-title">{pCopy.title}</h4>
                      <p className="snl-v2-plate-story">{pCopy.story}</p>
                    </div>
                  </button>
                  <PhotoCredit credit={plate.credit} prefix={ui.photoCreditPrefix} dark />
                </article>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  // =========================================================================
  // PINNED CINEMA MODE (Desktop >= 1025px · Tablet 768–1024px)
  // =========================================================================
  if (isPinned) {
    const isCaveLanternEngaged =
      activeElement.id === 'stone' && !fullLightMode && s2Phase === 'interactive';
    const isOceanSplitActive =
      activeElement.id === 'ocean' && s2Phase !== 'cover' && s2Phase !== 'selector';
    const activeElevationFog =
      activeElement.id === 'mountains'
        ? (activeElement.elevations[elevationIdx] || activeElement.elevations[0])?.fogDensity ?? 0.35
        : 0.35;

    return (
      <div
        ref={(node) => {
          stageWrapRef.current = node;
          assignSceneRef('wrap', node);
        }}
        className={`snl-stage-wrap snl-v2-stage snl-env--${activeElement.id} is-pinned-scene`}
        data-active-element={activeElement.id}
        data-active-topic-idx={safeTopicIdx}
        data-s2-phase={s2Phase}
        style={{
          '--snl-accent': activeElement.accentHex,
          '--snl-accent-light': activeElement.accentLight,
          '--snl-accent-soft': activeElement.accentSoft,
          '--snl-accent-glow': activeElement.accentGlow,
          '--snl-px': ((pointer.x - 0.5) * 2).toFixed(3),
          '--snl-py': ((pointer.y - 0.5) * 2).toFixed(3),
          '--snl-lx': `${(pointer.x * 100).toFixed(1)}%`,
          '--snl-ly': `${(pointer.y * 100).toFixed(1)}%`,
          '--snl-ocean-pos': `${(effectiveOceanSplit * 100).toFixed(3)}%`,
        }}
        onPointerMove={handleStagePointerMove}
        onPointerDown={handleStagePointerDown}
      >
        {/* Full-bleed Portal Frame: State A New Cover Artwork -> dissolves into State B Real Interactive Media */}
        <div
          ref={(node) => assignSceneRef('portalFrame', node)}
          className="snl-stage-portal-frame snl-v2-portal-frame"
        >
          <div
            ref={(node) => assignSceneRef('bgDrift', node)}
            className="snl-v2-camera-rig"
          >
            {/* STATE B LAYER: Authentic Verified Interactive Photography (33 Wikimedia assets untouched!) */}
            <div
              ref={(node) => assignSceneRef('interactiveMediaLayer', node)}
              className="snl-v3-inter-media-layer"
            >
              {renderAuthenticInteractiveMedia(activeElement, {
                runEffects: false,
                isSplitActive: isOceanSplitActive,
                isLanternActive: isCaveLanternEngaged,
              })}
            </div>

            {/* STATE A LAYER: New Artistic Cover Artwork (6 covers from Scene02-Web.zip) */}
            <div
              ref={(node) => assignSceneRef('coverMediaLayer', node)}
              className="snl-v3-cover-layer"
            >
              <img
                key={activeElement.coverImage}
                src={activeElement.coverImage}
                alt={elCopy.title}
                className="snl-v2-photo snl-v3-cover-img"
                style={{ objectPosition: resolveCoverObjectPosition(activeElement, viewportMode) }}
                decoding="async"
              />
            </div>

            {/* Single Environmental Physics Overlay (1 WebGL/Canvas context shared across State A & State B) */}
            {activeElement.id === 'ocean' ? (
              <NatureOceanShaderCanvas
                isActive={envEffectsRunning}
                splitRatio={effectiveOceanSplit}
                isSplitMode={isOceanSplitActive}
              />
            ) : (
              <NatureElementEffects
                elementId={activeElement.id}
                isActive={envEffectsRunning}
                pointer={pointer}
                fogDensity={activeElevationFog}
                rippleSignal={rippleSignal}
              />
            )}
          </div>

          {transitionCue && (
            <div
              key={transitionCue.id}
              className={`snl-pair-veil snl-pair-veil--${transitionCue.key}`}
              aria-hidden="true"
            />
          )}
        </div>

        {/* Shared-Element Photo Morph Ghost on direct click (Selector card or Photo Nav thumbnail) */}
        {morphGhost && (
          <div
            key={morphGhost.id}
            className={`snl-thumb-morph-ghost${morphGhost.expanded ? ' is-expanded' : ''}`}
            style={{
              top: `${morphGhost.top}px`,
              left: `${morphGhost.left}px`,
              width: `${morphGhost.width}px`,
              height: `${morphGhost.height}px`,
            }}
            aria-hidden="true"
          >
            <img
              src={morphGhost.src}
              alt=""
              style={{ objectPosition: morphGhost.objectPosition }}
            />
          </div>
        )}

        {/* Prologue (PA2): Cinematic 6-Panel Nature Selector -> morphs continuously into Vertical Photo Nav */}
        {renderCinematicSelector()}

        {/* State A (0–30%): Cinematic Cover Introduction */}
        {renderIntroAct(activeElement, { attachRef: true })}

        {/* State B (34–70%): Focused Interactive Experience */}
        {renderInteractiveAct(activeElement, { attachRef: true })}

        {/* State C (72–94%): Warm Ivory Editorial Discover More (4 Verified Photos) */}
        {renderDiscoverAct(activeElement, { attachRef: true })}

        {/* Bespoke Scroll-Driven Adjacent Topic-to-Topic Transition Curtain */}
        <div
          ref={(node) => assignSceneRef('topicBridge', node)}
          className="snl-v3-topic-bridge"
          aria-hidden="true"
        />

        {/* PA3: Premium Vertical Photo Navigation (Desktop Right Edge) / Horizontal Photo Carousel (Tablet) */}
        {renderNatureNavigation()}
      </div>
    );
  }

  // =========================================================================
  // NATURAL FLOW MODE (Mobile <= 767px & Reduced Motion)
  // 2×3 Selector + Sticky Horizontal Photo Carousel + All 6 Topics Stacked Sequentially!
  // =========================================================================
  return (
    <div
      ref={(node) => {
        stageWrapRef.current = node;
        assignSceneRef('wrap', node);
      }}
      className={`snl-stage-wrap snl-v2-stage snl-v2-flow snl-env--${activeElement.id}`}
      data-active-element={activeElement.id}
      data-active-topic-idx={safeTopicIdx}
      style={{
        '--snl-accent': activeElement.accentHex,
        '--snl-accent-light': activeElement.accentLight,
        '--snl-accent-soft': activeElement.accentSoft,
        '--snl-accent-glow': activeElement.accentGlow,
        '--snl-px': ((pointer.x - 0.5) * 2).toFixed(3),
        '--snl-py': ((pointer.y - 0.5) * 2).toFixed(3),
        '--snl-lx': `${(pointer.x * 100).toFixed(1)}%`,
        '--snl-ly': `${(pointer.y * 100).toFixed(1)}%`,
        '--snl-ocean-pos': `${(effectiveOceanSplit * 100).toFixed(3)}%`,
      }}
      onPointerMove={handleStagePointerMove}
      onPointerDown={handleStagePointerDown}
    >
      {/* Mobile Prologue (PA2): 2×3 Cinematic Nature Selector Grid */}
      {renderCinematicSelector()}

      {/* Mobile Sticky Horizontal Photo Carousel (PA3 · 6 New Covers) */}
      {renderNatureNavigation()}

      {/* All 6 Topics Stacked Naturally in Mandatory Sequence: Ocean -> Forest -> Mountains -> Caves -> Rivers -> Waterfalls */}
      <div className="snl-v3-flow-stack">
        {elements.map((el, idx) => {
          const isCurrentFlowTopic = idx === safeTopicIdx;
          const isTopicEffectsActive = flowInView && isCurrentFlowTopic;
          const isLanternOn = el.id === 'stone' && !fullLightMode;
          return (
            <article
              key={el.id}
              id={`nature-topic-${el.id}`}
              ref={(node) => {
                flowTopicRefs.current[idx] = node;
              }}
              className={`snl-v3-flow-topic snl-env--${el.id}`}
              data-flow-topic={el.id}
              data-flow-topic-idx={idx}
              style={{
                '--snl-accent': el.accentHex,
                '--snl-accent-light': el.accentLight,
                '--snl-accent-soft': el.accentSoft,
                '--snl-accent-glow': el.accentGlow,
              }}
            >
              {/* State A: New Artistic Cover Artwork + Editorial Intro */}
              <div className="snl-v2-flow-hero">
                <div className="snl-v2-flow-media">
                  <img
                    src={el.coverImage}
                    alt={el[lang].title}
                    className="snl-v2-photo"
                    style={{ objectPosition: resolveCoverObjectPosition(el, 'flow') }}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />
                </div>
                {renderIntroAct(el, { attachRef: false })}
              </div>

              {/* State B: Authentic Verified Interactive Media + Live Controls */}
              <div className="snl-v2-flow-interactive-band">
                <div className="snl-v2-flow-media snl-v2-flow-media--interactive">
                  {renderAuthenticInteractiveMedia(el, {
                    runEffects: isTopicEffectsActive,
                    isSplitActive: el.id === 'ocean',
                    isLanternActive: isLanternOn,
                  })}
                </div>
                {renderInteractiveAct(el, { attachRef: false })}
              </div>

              {/* State C: Warm Ivory Discover More (4 Verified Wikimedia Photos) */}
              {renderDiscoverAct(el, { attachRef: false })}
            </article>
          );
        })}
      </div>
    </div>
  );
};

export default NatureElementsStage;
