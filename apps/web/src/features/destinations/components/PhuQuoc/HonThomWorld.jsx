import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readPhuQuocSession, recordWorldChapterProgress } from './phuQuocSessionState';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import { createManagedRafLoop, useRenderingTier } from '../../../../core/performance';
import {
  AQUA_GROUPS,
  AQUA_RIDES,
  BAI_TRAO_ACTIVITIES,
  COASTER_STAGES,
  EAGLE_STOPS,
  EXOTICA_SPOTS,
  HON_THOM_COPY,
  HON_THOM_DINING,
  HON_THOM_GUIDE,
  HON_THOM_MAP_STOPS,
  HON_THOM_MEDIA,
  HON_THOM_NAV,
  HON_THOM_SERVICES_ROUTE,
  SANTO_THEMES,
} from './honThom.data';
import {
  drawBeachSparkle,
  drawEagleEyeSky,
  drawHonThomOceanGlow,
  drawRollerCoasterAtmosphere,
  drawWaterSlideMotion,
} from './honThomEngine';
import './HonThomWorld.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Unified custom 18px line SVG icon system matching Adventure Map & Journey Rail */
function HonThomGlyph({ icon, size = 18 }) {
  const props = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: '1.7',
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    'aria-hidden': true,
  };
  switch (icon) {
    case 'cabin':
      return <svg {...props}><path d="M3 7l18-3M12 5.5V9M6 12a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v5a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-5zM6 13h12M12 13v6" /></svg>;
    case 'compass':
      return <svg {...props}><circle cx="12" cy="12" r="9" /><polygon points="15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5 15.5 8.5" /></svg>;
    case 'tube':
      return <svg {...props}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.5" /><path d="M12 3.5v5M20.5 12h-5M12 20.5v-5M3.5 12h5" /></svg>;
    case 'gate':
      return <svg {...props}><path d="M4 21V9a8 8 0 0 1 16 0v12M8 21v-8a4 4 0 0 1 8 0v8M2 21h20M12 2v3" /></svg>;
    case 'coaster':
      return <svg {...props}><path d="M2 18c4-12 7-12 10-4s6 4 10-8M4 18v3M10 11v10M16 14v7M20 7v14" /></svg>;
    case 'tower':
      return <svg {...props}><path d="M12 3v18M8 9h8a1.5 1.5 0 0 1 1.5 1.5v1a1.5 1.5 0 0 1-1.5 1.5H8a1.5 1.5 0 0 1-1.5-1.5v-1A1.5 1.5 0 0 1 8 9zM7 21h10" /></svg>;
    case 'kayak':
      return <svg {...props}><path d="M3 16c4 3 14 3 18 0M6 13c3-4 9-4 12 0M10 8l4 8M9 19c1.5-.8 3-.8 4.5 0" /></svg>;
    case 'boat':
      return <svg {...props}><path d="M3 16l3 4h12l3-4-9-3-9 3zM12 13V5l5 5" /></svg>;
    case 'palm':
      return <svg {...props}><path d="M12 21c0-6 1-10 2-12M14 9c-3-3-7-2-9 1M14 9c2-4 6-4 8-1M14 9c-4-1-6 2-7 5M14 9c4 0 6 3 6 6" /></svg>;
    case 'lounger':
      return <svg {...props}><path d="M4 16h12l4-4M6 16l-1 4M16 16l1 4M5 10c2-3 8-3 10 0M10 10v6" /></svg>;
    case 'dining':
      return <svg {...props}><path d="M6 3v7a2 2 0 0 0 4 0V3M8 3v18M16 3v18M16 3c3 0 4 3 4 6s-1 4-4 4" /></svg>;
    case 'guide':
    default:
      return <svg {...props}><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5zM8 8h8M8 12h6" /></svg>;
  }
}

/** Managed Canvas 2D layer obeying `createManagedRafLoop` & tab-hidden suspension */
function HonThomCanvasLayer({ drawFn, progressRef, active, maxDpr, density, isCompact, className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 1.5, 2);
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: active,
      onFrame: (timeMs) => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (w <= 0 || h <= 0) return;
        drawFn({
          ctx,
          width: w,
          height: h,
          timeMs,
          progress: progressRef?.current ?? 0,
          isCompact,
          density,
        });
      },
    });
    loop.start();

    return () => {
      loop.destroy();
      window.removeEventListener('resize', resize);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    };
  }, [active, density, drawFn, isCompact, maxDpr, progressRef]);

  return <canvas ref={canvasRef} className={`ht-canvas ${className}`} aria-hidden="true" />;
}

/** Interactive SVG path for Roaring Timbers coaster track */
const COASTER_PATH = 'M 36 168 C 90 168, 128 38, 224 38 C 288 38, 318 170, 396 168 C 460 166, 488 74, 560 76 C 632 78, 668 158, 760 156';

function samplePathPoint(pathEl, ratio) {
  if (!pathEl || typeof pathEl.getTotalLength !== 'function') return { x: 36, y: 168, angle: 0 };
  const total = pathEl.getTotalLength();
  const r = clamp01(ratio);
  const p0 = pathEl.getPointAtLength(Math.max(0, total * r - 1));
  const p1 = pathEl.getPointAtLength(Math.min(total, total * r + 1));
  const pt = pathEl.getPointAtLength(total * r);
  return { x: pt.x, y: pt.y, angle: (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI };
}

const HonThomWorld = ({ locale = 'ko', phase, onReturnToMap, onExitToGateway }) => {
  const copy = HON_THOM_COPY[locale] || HON_THOM_COPY.ko;
  const { reducedMotion, maxDpr, particleDensity } = useRenderingTier();

  const scrollerRef = useRef(null);
  const trackRefs = useRef({});
  const fillRef = useRef(null);
  const markerRef = useRef(null);
  const coasterPathRef = useRef(null);
  const coasterDragRef = useRef(false);
  const towerDragRef = useRef(false);
  const panStartRef = useRef({ x: 0, pan: 0 });
  const aquaListRef = useRef(AQUA_RIDES);

  const p01Ref = useRef(0.1);
  const p03Ref = useRef(0);
  const p06Ref = useRef(0);
  const p07Ref = useRef(0);
  const p08Ref = useRef(0);

  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 820
  );
  const [activeNavId, setActiveNavId] = useState('arrival');
  const [mapPreviewId, setMapPreviewId] = useState('aquatopia');
  const [aquaGroupId, setAquaGroupId] = useState('family');
  const [aquaRideId, setAquaRideId] = useState(AQUA_RIDES[0].id);
  const [aquaDir, setAquaDir] = useState(1);
  const [exoticaIdx, setExoticaIdx] = useState(0);
  const [coasterP, setCoasterP] = useState(0.08);
  const [eagleP, setEagleP] = useState(0.06);
  const [eaglePan, setEaglePan] = useState(0);
  const [beachIdx, setBeachIdx] = useState(0);
  const [santoIdx, setSantoIdx] = useState(0);
  const [diningIdx, setDiningIdx] = useState(0);
  const [openGuideId, setOpenGuideId] = useState(HON_THOM_GUIDE[0].id);
  const [visitedStops, setVisitedStops] = useState(() => new Set(['arrival']));
  const [chapterSheetOpen, setChapterSheetOpen] = useState(false);

  const aquaGroupIdxRef = useRef(0);

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth <= 820);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const registerTrack = useCallback((id) => (el) => {
    if (el) trackRefs.current[id] = el;
  }, []);

  const markVisited = useCallback((id) => {
    setVisitedStops((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const scrollToScene = useCallback(
    (id, ratio = 0, instant = false) => {
      const scroller = scrollerRef.current;
      const el = trackRefs.current[id];
      if (!scroller || !el) return;
      const sTop = scroller.getBoundingClientRect().top;
      const trackStart = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const maxOffset = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const top = Math.max(0, Math.round(trackStart + maxOffset * clamp01(ratio)));
      scroller.scrollTo({ top, behavior: instant || reducedMotion ? 'auto' : 'smooth' });
      setActiveNavId(id);
      recordWorldChapterProgress('hon-thom', id, 0);
    },
    [reducedMotion]
  );

  // PQ04-07: Persist & restore last viewed chapter inside Hon Thom
  useEffect(() => {
    if (activeNavId) recordWorldChapterProgress('hon-thom', activeNavId, 0);
  }, [activeNavId]);

  useEffect(() => {
    const saved = readPhuQuocSession().worldProgress?.['hon-thom']?.chapterId;
    if (!saved || saved === 'arrival') return undefined;
    const tid = window.setTimeout(() => {
      if (trackRefs.current[saved]) scrollToScene(saved, 0, true);
    }, 180);
    return () => window.clearTimeout(tid);
  }, [scrollToScene]);

  const filteredAquaRides = useMemo(
    () => AQUA_RIDES.filter((r) => r.group === aquaGroupId),
    [aquaGroupId]
  );
  const activeRide = useMemo(
    () => filteredAquaRides.find((r) => r.id === aquaRideId) || filteredAquaRides[0] || AQUA_RIDES[0],
    [aquaRideId, filteredAquaRides]
  );
  const activeGroup = useMemo(
    () => AQUA_GROUPS.find((g) => g.id === aquaGroupId) || AQUA_GROUPS[0],
    [aquaGroupId]
  );

  useEffect(() => {
    aquaListRef.current = filteredAquaRides;
    const gIdx = AQUA_GROUPS.findIndex((g) => g.id === aquaGroupId);
    if (gIdx >= 0) aquaGroupIdxRef.current = gIdx;
  }, [aquaGroupId, filteredAquaRides]);

  // Unified GSAP ScrollTrigger orchestration across all 12 scenes (zero wheel lock, clean revert!)
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || reducedMotion) return undefined;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        scroller,
        trigger: scroller.firstElementChild,
        start: 0,
        end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
        scrub: true,
        onUpdate: (self) => {
          if (fillRef.current) fillRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          if (markerRef.current) markerRef.current.style.left = `${(self.progress * 100).toFixed(2)}%`;
        },
      });

      const bind = (id, navId, onProgress) => {
        const el = trackRefs.current[id];
        if (!el) return;
        const isSticky = el.classList.contains('ht-track');
        ScrollTrigger.create({
          scroller,
          trigger: el,
          start: 'top top',
          end: isSticky
            ? () => `+=${Math.max(1, el.offsetHeight - scroller.clientHeight)}`
            : 'bottom top',
          scrub: true,
          onEnter: (self) => {
            if (self.isActive && navId) { setActiveNavId(navId); markVisited(navId); }
          },
          onEnterBack: (self) => {
            if (self.isActive && navId) { setActiveNavId(navId); markVisited(navId); }
          },
          onUpdate: (self) => {
            if (self.isActive && navId) {
              setActiveNavId((prev) => (prev === navId ? prev : navId));
              markVisited(navId);
            }
            onProgress?.(self.progress, el);
          },
        });
      };

      // S01 — Arrival on Hon Thom
      bind('arrival', 'arrival', (p, el) => {
        p01Ref.current = p;
        const zoom = 1.04 + clamp01(p / 0.55) * 0.16 + clamp01((p - 0.55) / 0.45) * 0.04;
        el.style.setProperty('--ht-s1-scale', zoom.toFixed(4));
        const annOp = p < 0.34 ? 0 : p < 0.56 ? clamp01((p - 0.34) / 0.10) : clamp01(1 - (p - 0.56) / 0.09);
        el.style.setProperty('--ht-s1-ann', annOp.toFixed(3));
        const titleP = clamp01((p - 0.56) / 0.18);
        el.style.setProperty('--ht-s1-title-mask', `${((1 - titleP) * 100).toFixed(1)}%`);
        el.style.setProperty('--ht-s1-title-op', titleP.toFixed(3));
        el.style.setProperty('--ht-s1-title-y', `${(22 - titleP * 22).toFixed(1)}px`);
      });

      // S02 — Adventure Map (hold 0.55..0.88 so guest can hover/click comfortably)
      bind('park-map', 'park-map', (p, el) => {
        const outline = clamp01(p / 0.28);
        const route = clamp01((p - 0.35) / 0.35);
        el.style.setProperty('--ht-s2-scale', (0.86 + clamp01(p / 0.25) * 0.14).toFixed(3));
        el.style.setProperty('--ht-s2-outline', outline.toFixed(3));
        el.style.setProperty('--ht-s2-route', `${((1 - route) * 1000).toFixed(1)}`);
        const stopIdx = Math.min(HON_THOM_MAP_STOPS.length - 1, Math.floor(clamp01((p - 0.32) / 0.54) * HON_THOM_MAP_STOPS.length));
        if (p > 0.30 && p < 0.88) {
          const id = HON_THOM_MAP_STOPS[stopIdx].id;
          setMapPreviewId((prev) => (prev === id ? prev : id));
        }
      });

      // S03 — SIGNATURE 01: Aquatopia Water Slide Experience
      bind('aquatopia', 'aquatopia', (p, el) => {
        p03Ref.current = p;
        const slideZoom = p < 0.3 ? 1.02 + p * 0.45 : p < 0.66 ? 1.155 + (p - 0.3) * 0.42 : 1.30 - (p - 0.66) * 0.72;
        const bank = p > 0.28 && p < 0.66 ? Math.sin(((p - 0.28) / 0.38) * Math.PI * 2) * 3.4 : 0;
        el.style.setProperty('--ht-s3-scale', Math.max(1.02, slideZoom).toFixed(4));
        el.style.setProperty('--ht-s3-rot', `${bank.toFixed(2)}deg`);
        el.style.setProperty('--ht-s3-y', `${(p < 0.3 ? -p * 10 : p < 0.66 ? -3 + (p - 0.3) * 14 : 2 - (p - 0.66) * 6).toFixed(2)}%`);
        const endCard = clamp01((p - 0.80) / 0.14);
        el.style.setProperty('--ht-s3-end', endCard.toFixed(3));
        const enterTitle = p < 0.26 ? clamp01(1 - (p - 0.18) / 0.08) : 0;
        el.style.setProperty('--ht-s3-enter', enterTitle.toFixed(3));
      });

      // S04 — Aquatopia Explorer (scroll drives 4 groups cleanly; click drills into 8 rides)
      bind('aqua-explorer', 'aquatopia', (p, el) => {
        const ap = clamp01(p / 0.88);
        el.style.setProperty('--ht-s4-p', ap.toFixed(4));
        const gIdx = Math.min(AQUA_GROUPS.length - 1, Math.floor(ap * AQUA_GROUPS.length));
        if (gIdx !== aquaGroupIdxRef.current) {
          setAquaDir(gIdx > aquaGroupIdxRef.current ? 1 : -1);
          aquaGroupIdxRef.current = gIdx;
          const nextG = AQUA_GROUPS[gIdx];
          setAquaGroupId(nextG.id);
          const firstRide = AQUA_RIDES.find((r) => r.group === nextG.id);
          if (firstRide) setAquaRideId(firstRide.id);
        }
      });

      // S05 — Exotica Village: Parting Jungle Gate
      bind('exotica', 'exotica', (p, el) => {
        const gateOpen = clamp01((p - 0.14) / 0.42);
        el.style.setProperty('--ht-s5-leaf-x', `${(gateOpen * 54).toFixed(2)}%`);
        el.style.setProperty('--ht-s5-scale', (1.03 + clamp01(p / 0.72) * 0.12).toFixed(4));
        const idx = Math.min(EXOTICA_SPOTS.length - 1, Math.floor(clamp01((p - 0.45) / 0.45) * EXOTICA_SPOTS.length));
        setExoticaIdx((prev) => (prev === idx ? prev : idx));
      });

      // S06 — SIGNATURE 02: Roaring Timbers Wooden Roller Coaster
      bind('coaster', 'coaster', (p, el) => {
        p06Ref.current = p;
        if (!coasterDragRef.current) setCoasterP(p);
        const climb = clamp01((p - 0.14) / 0.22);
        const drop = clamp01((p - 0.44) / 0.22);
        const turn = p > 0.62 && p < 0.84 ? Math.sin(((p - 0.62) / 0.22) * Math.PI) : 0;
        const scale = 1.03 + climb * 0.09 + drop * 0.12 - clamp01((p - 0.82) / 0.16) * 0.18;
        const tilt = turn * 3.8;
        el.style.setProperty('--ht-s6-scale', Math.max(1.02, scale).toFixed(4));
        el.style.setProperty('--ht-s6-tilt', `${tilt.toFixed(2)}deg`);
        el.style.setProperty('--ht-s6-story', clamp01((p - 0.86) / 0.12).toFixed(3));
      });

      // S07 — SIGNATURE 03: Eagle's Eye Tower Ascent
      bind('eagle-eye', 'eagle-eye', (p, el) => {
        p07Ref.current = p;
        if (!towerDragRef.current) setEagleP(p);
        const skyMix = clamp01((p - 0.16) / 0.56);
        el.style.setProperty('--ht-s7-sky', skyMix.toFixed(3));
        el.style.setProperty('--ht-s7-scale', (1.10 - skyMix * 0.08).toFixed(4));
        el.style.setProperty('--ht-s7-tower-y', `${(skyMix * 42).toFixed(2)}%`);
        el.style.setProperty('--ht-s7-horizon', clamp01((p - 0.64) / 0.22).toFixed(3));
      });

      // S08 — Bai Trao Horizontal Beach Journey
      bind('bai-trao', 'bai-trao', (p, el) => {
        p08Ref.current = p;
        const ap = clamp01(p / 0.86);
        el.style.setProperty('--ht-s8-pan', `${(-ap * 18).toFixed(2)}%`);
        const idx = Math.min(BAI_TRAO_ACTIVITIES.length - 1, Math.floor(ap * BAI_TRAO_ACTIVITIES.length));
        setBeachIdx((prev) => (prev === idx ? prev : idx));
      });

      // S09 — Santo Beach Club: Through the Mediterranean Arch
      bind('santo', 'santo', (p, el) => {
        const archOpen = clamp01((p - 0.08) / 0.44);
        el.style.setProperty('--ht-s9-arch-scale', (1 + archOpen * 3.4).toFixed(3));
        el.style.setProperty('--ht-s9-arch-op', (1 - clamp01((archOpen - 0.55) / 0.4)).toFixed(3));
        el.style.setProperty('--ht-s9-gallery', clamp01((p - 0.52) / 0.22).toFixed(3));
        const idx = Math.min(SANTO_THEMES.length - 1, Math.floor(clamp01((p - 0.54) / 0.34) * SANTO_THEMES.length));
        setSantoIdx((prev) => (prev === idx ? prev : idx));
      });

      // S10 — Island Dining Table (Scroll opens each of 6 grounded groups)
      bind('dining', 'dining', (p) => {
        const ap = clamp01(p / 0.86);
        const idx = Math.min(HON_THOM_DINING.length - 1, Math.floor(ap * HON_THOM_DINING.length));
        setDiningIdx((prev) => (prev === idx ? prev : idx));
      });

      // S11 — Before You Go (sticky guide photo tracks reading flow)
      bind('guide', 'guide', null);

      // S12 — Your Next Adventure Finale
      bind('finale', 'guide', (p, el) => {
        el.style.setProperty('--ht-s12-scale', (1.12 - p * 0.12).toFixed(4));
        el.style.setProperty('--ht-s12-op', clamp01((p - 0.2) / 0.35).toFixed(3));
      });
    }, scroller);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [markVisited, reducedMotion]);

  const activeNav = HON_THOM_NAV.find((n) => n.id === activeNavId) || HON_THOM_NAV[0];
  const activeMapStop = HON_THOM_MAP_STOPS.find((s) => s.id === mapPreviewId) || HON_THOM_MAP_STOPS[1];
  const activeCoasterStage = useMemo(() => {
    let cur = COASTER_STAGES[0];
    for (const s of COASTER_STAGES) {
      if (coasterP >= s.at - 0.08) cur = s;
    }
    return cur;
  }, [coasterP]);
  const activeEagleStop = useMemo(() => {
    let cur = EAGLE_STOPS[0];
    for (const s of EAGLE_STOPS) {
      if (eagleP >= s.at - 0.10) cur = s;
    }
    return cur;
  }, [eagleP]);
  const activeBeach = BAI_TRAO_ACTIVITIES[beachIdx] || BAI_TRAO_ACTIVITIES[0];
  const activeSanto = SANTO_THEMES[santoIdx] || SANTO_THEMES[0];
  const activeDining = HON_THOM_DINING[diningIdx] || HON_THOM_DINING[0];
  const activeGuide = HON_THOM_GUIDE.find((g) => g.id === openGuideId) || HON_THOM_GUIDE[0];

  const coasterPt = useMemo(
    () => samplePathPoint(coasterPathRef.current, coasterP),
    [coasterP]
  );

  const updateCoasterFromPointer = useCallback(
    (clientX, rect) => {
      const next = clamp01((clientX - rect.left) / Math.max(1, rect.width));
      setCoasterP(next);
      p06Ref.current = next;
      scrollToScene('coaster', next, true);
    },
    [scrollToScene]
  );

  const updateTowerFromPointer = useCallback(
    (clientY, rect) => {
      const next = clamp01(1 - (clientY - rect.top) / Math.max(1, rect.height));
      setEagleP(next);
      p07Ref.current = next;
      scrollToScene('eagle-eye', next, true);
    },
    [scrollToScene]
  );

  const s03PhaseIdx = Math.min(4, Math.floor(p03Ref.current * 5));

  return (
    <div
      className={`ht-world${phase === 'RETURNING_TO_MAP' ? ' is-exiting' : ''}${reducedMotion ? ' is-reduced' : ''}`}
      data-world-id="hon-thom"
      data-hon-thom-phase={phase}
      role="dialog"
      aria-modal="true"
      aria-label={copy.s01.title}
    >
      {/* ═══ Signature Journey Navigation Bar ═══ */}
      <header className="ht-topbar">
        <div className="ht-top-left">
          <button type="button" className="ht-top-btn" onClick={onReturnToMap}>
            ← <span>{copy.backToMap}</span>
          </button>
          <button type="button" className="ht-top-btn ht-top-map" onClick={() => scrollToScene('park-map', 0.62)}>
            <HonThomGlyph icon="compass" size={14} /> <span>{copy.parkMapBtn}</span>
          </button>
        </div>

        <div className="ht-nav-center">
          <div className="ht-journey-rail" aria-hidden="true">
            <div ref={fillRef} className="ht-journey-fill" style={{ transform: 'scaleX(0)' }} />
            <span ref={markerRef} className="ht-journey-marker" style={{ left: '0%' }}>
              <HonThomGlyph icon={activeNav.icon} size={11} />
            </span>
          </div>
          <nav className="ht-chapter-links" aria-label="Hon Thom Journey">
            {HON_THOM_NAV.map((n) => (
              <button
                key={n.id}
                type="button"
                className={activeNavId === n.id ? 'is-active' : ''}
                onClick={() => scrollToScene(n.target, n.id === 'park-map' ? 0.62 : 0.08)}
              >
                <span className="ht-ch-code">{n.code}</span>
                <span>{n[locale]}</span>
              </button>
            ))}
          </nav>
          <button
            type="button"
            className="ht-mobile-chapter-btn"
            onClick={() => setChapterSheetOpen(true)}
            aria-expanded={chapterSheetOpen}
          >
            <span className="ht-ch-code">{activeNav.code} / 10</span>
            <span>{activeNav[locale]}</span>
            <span aria-hidden="true">▾</span>
          </button>
        </div>

        <Link to={HON_THOM_SERVICES_ROUTE} className="ht-top-btn is-gold" onClick={onExitToGateway}>
          <span>{copy.servicesCta}</span> ↗
        </Link>
      </header>

      {chapterSheetOpen && (
        <div
          className="ht-sheet-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Hon Thom Chapters"
          onClick={() => setChapterSheetOpen(false)}
        >
          <div className="ht-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="ht-sheet-head">
              <strong>{locale === 'ko' ? '혼똠 10개 챕터 (12개 장면)' : '10 chương · 12 phân cảnh Hòn Thơm'}</strong>
              <button
                type="button"
                className="ht-top-btn"
                onClick={() => setChapterSheetOpen(false)}
              >
                ✕
              </button>
            </div>
            <div className="ht-sheet-grid">
              {HON_THOM_NAV.map((n) => (
                <button
                  key={`m-${n.id}`}
                  type="button"
                  className={`ht-sheet-item${activeNavId === n.id ? ' is-active' : ''}`}
                  onClick={() => {
                    setChapterSheetOpen(false);
                    scrollToScene(n.target, n.id === 'park-map' ? 0.62 : 0.08);
                  }}
                >
                  <span className="ht-ch-code">{n.code}</span>
                  <span>{n[locale]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <div ref={scrollerRef} className="ht-scroller" data-lenis-prevent>
        <div>
          {/* ═══ SCENE 01 — WELCOME TO HON THOM (Approach -> Descent -> Title Reveal) ═══ */}
          <div ref={registerTrack('arrival')} className="ht-track ht-track-s01" data-ht-scene="arrival">
            <section className="ht-sticky ht-s01">
              <div className="ht-s01-media">
                <img src={getPhuQuocMediaSrc(HON_THOM_MEDIA.approach)} alt={copy.s01.title} decoding="async" />
              </div>
              <div className="ht-s01-scrim" aria-hidden="true" />
              <HonThomCanvasLayer
                drawFn={drawHonThomOceanGlow}
                progressRef={p01Ref}
                active={activeNavId === 'arrival' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="ht-s01-annotations" aria-hidden="true">
                {copy.s01.annotations.map((ann) => (
                  <div key={ann.label} className="ht-s01-pin" style={{ left: `${ann.x}%`, top: `${ann.y}%` }}>
                    <span className="ht-s01-dot" />
                    <span>{ann.label}</span>
                  </div>
                ))}
              </div>
              <div className="ht-s01-display">
                <span className="ht-s01-tagline">{copy.s01.tagline}</span>
                <strong>{copy.s01.display}</strong>
              </div>
              <div className="ht-s01-copy">
                <span className="ht-eyebrow">{copy.s01.eyebrow}</span>
                <h1>{copy.s01.title}</h1>
                <p>{copy.s01.lead}</p>
                <span className="ht-cue">{copy.s01.cue} ↓</span>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 02 — CHOOSE YOUR ADVENTURE (Interactive Illustrated Island Park Map) ═══ */}
          <div ref={registerTrack('park-map')} className="ht-track ht-track-s02" data-ht-scene="park-map">
            <section className="ht-sticky ht-s02">
              <div className="ht-s02-head">
                <span className="ht-eyebrow">{copy.s02.eyebrow}</span>
                <h2>{copy.s02.title}</h2>
                <p>{copy.s02.lead}</p>
              </div>
              <div className="ht-park-map-stage">
                <div className="ht-map-canvas">
                  <svg className="ht-park-map-svg" viewBox="0 0 1000 560" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
                    <defs>
                      <linearGradient id="htSeaGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#075e79" />
                        <stop offset="55%" stopColor="#00a5a8" />
                        <stop offset="100%" stopColor="#094f68" />
                      </linearGradient>
                      <linearGradient id="htIslandGrad" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#266e4e" />
                        <stop offset="65%" stopColor="#1b543d" />
                        <stop offset="100%" stopColor="#2b7756" />
                      </linearGradient>
                    </defs>
                    <rect width="1000" height="560" rx="28" fill="url(#htSeaGrad)" />
                    <path
                      d="M 88 214 C 132 88, 304 54, 492 74 C 678 94, 850 132, 892 250 C 934 370, 814 472, 634 490 C 452 510, 236 492, 142 404 C 68 336, 62 288, 88 214 Z"
                      fill="rgba(101, 201, 195, 0.22)"
                    />
                    <path
                      className="ht-island-contour"
                      d="M 110 215 C 145 110, 310 75, 485 95 C 660 112, 825 148, 865 250 C 905 352, 795 450, 625 468 C 460 486, 255 470, 165 390 C 95 328, 86 286, 110 215 Z"
                      fill="url(#htIslandGrad)"
                      stroke="#f8f4ea"
                      strokeWidth="4"
                      strokeOpacity="0.72"
                    />
                    <path
                      d="M 205 225 C 245 150, 390 132, 545 150 C 680 165, 765 215, 775 280 C 785 352, 695 405, 560 416 C 415 426, 275 405, 225 340 C 190 296, 185 262, 205 225 Z"
                      fill="rgba(255, 255, 255, 0.05)"
                      stroke="rgba(248, 244, 234, 0.22)"
                      strokeWidth="1.5"
                    />
                    <path
                      className="ht-island-route"
                      d="M 180 156 C 245 190, 290 230, 340 246 C 415 268, 460 210, 500 190 C 555 162, 585 140, 620 146 C 685 160, 720 198, 740 235 C 755 292, 710 340, 660 370 C 570 405, 495 408, 420 403 C 335 396, 285 375, 240 347"
                      fill="none"
                      stroke="#f6c74a"
                      strokeWidth="4"
                      strokeDasharray="10 10"
                      strokeLinecap="round"
                    />
                  </svg>

                  {HON_THOM_MAP_STOPS.map((stop) => (
                    <button
                      key={stop.id}
                      type="button"
                      className={`ht-map-pin ${mapPreviewId === stop.id ? 'is-active' : ''}`}
                      style={{ left: `${stop.x}%`, top: `${stop.y}%` }}
                      onMouseEnter={() => setMapPreviewId(stop.id)}
                      onFocus={() => setMapPreviewId(stop.id)}
                      onClick={() => {
                        setMapPreviewId(stop.id);
                        scrollToScene(stop.target, 0.12);
                      }}
                    >
                      <span className="ht-map-pin-icon"><HonThomGlyph icon={stop.icon} size={16} /></span>
                      <span className="ht-map-pin-label">{stop[locale].name}</span>
                    </button>
                  ))}
                </div>

                <aside className="ht-map-preview" aria-live="polite">
                  <img src={getPhuQuocMediaSrc(activeMapStop.mediaKey)} alt={activeMapStop[locale].name} />
                  <div className="ht-map-preview-body">
                    <span className="ht-eyebrow">{activeMapStop[locale].tag}</span>
                    <h3>{activeMapStop[locale].name}</h3>
                    <p>{activeMapStop[locale].desc}</p>
                    <button type="button" className="ht-inline-cta" onClick={() => scrollToScene(activeMapStop.target, 0.12)}>
                      {copy.s02.goBtn} →
                    </button>
                  </div>
                </aside>
              </div>
              <p className="ht-s02-hint">{copy.s02.hint}</p>
            </section>
          </div>

          {/* ═══ SCENE 03 — SIGNATURE 01: AQUATOPIA WATER SLIDE EXPERIENCE ═══ */}
          <div ref={registerTrack('aquatopia')} className="ht-track ht-track-s03" data-ht-scene="aquatopia">
            <section className="ht-sticky ht-s03">
              <div className="ht-s03-bg">
                <img src={getPhuQuocMediaSrc(HON_THOM_MEDIA.aquatopiaAerial)} alt={copy.s03.title} loading="lazy" />
              </div>
              <div className="ht-s03-tint" aria-hidden="true" />
              <HonThomCanvasLayer
                drawFn={drawWaterSlideMotion}
                progressRef={p03Ref}
                active={activeNavId === 'aquatopia' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="ht-s03-enter-title">
                <span className="ht-eyebrow">{copy.s03.eyebrow}</span>
                <strong>{copy.s03.display}</strong>
              </div>
              <div className="ht-s03-phase-pill" aria-hidden="true">
                {copy.s03.phases[s03PhaseIdx]}
              </div>
              <div className="ht-s03-end-card">
                <span className="ht-eyebrow">{copy.s03.eyebrow}</span>
                <h2>{copy.s03.title}</h2>
                <p>{copy.s03.lead}</p>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 04 — AQUATOPIA EXPLORER (4 Pinned Groups × 8 Attractions) ═══ */}
          <div ref={registerTrack('aqua-explorer')} className="ht-track ht-track-s04" data-ht-scene="aqua-explorer">
            <section className="ht-sticky ht-s04" style={{ '--ht-aqua-accent': activeGroup.accent }}>
              <div className="ht-s04-head">
                <span className="ht-eyebrow">{copy.s04.eyebrow}</span>
                <h2>{copy.s04.title}</h2>
                <p>{copy.s04.lead}</p>
              </div>
              <div className="ht-aqua-tabs" role="tablist">
                {AQUA_GROUPS.map((g, idx) => (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={aquaGroupId === g.id}
                    className={`ht-tab-btn ${aquaGroupId === g.id ? 'is-active' : ''}`}
                    style={{ '--tab-accent': g.accent }}
                    onClick={() => {
                      const prevIdx = aquaGroupIdxRef.current;
                      setAquaDir(idx >= prevIdx ? 1 : -1);
                      aquaGroupIdxRef.current = idx;
                      setAquaGroupId(g.id);
                      const first = AQUA_RIDES.find((r) => r.group === g.id);
                      if (first) setAquaRideId(first.id);
                      scrollToScene('aqua-explorer', ((idx + 0.45) / AQUA_GROUPS.length) * 0.88, true);
                    }}
                  >
                    {g[locale]}
                  </button>
                ))}
              </div>
              <div className="ht-aqua-stage">
                <div className={`ht-aqua-photo ${aquaDir < 0 ? 'is-prev' : 'is-next'}`} key={`aq-img-${activeRide.id}`}>
                  <img src={getPhuQuocMediaSrc(activeRide.mediaKey)} alt={activeRide[locale].name} />
                  <span className="ht-aqua-zone-badge">{activeRide[locale].zone}</span>
                </div>
                <div className={`ht-aqua-detail ${aquaDir < 0 ? 'is-prev' : 'is-next'}`} key={`aq-body-${activeRide.id}`} aria-live="polite">
                  <h3>{activeRide[locale].name}</h3>
                  <p>{activeRide[locale].desc}</p>
                  <dl className="ht-aqua-dl">
                    <div><dt>{copy.s04.labels.feel}</dt><dd>{activeRide[locale].feel}</dd></div>
                    <div><dt>{copy.s04.labels.forWho}</dt><dd>{activeRide[locale].forWho}</dd></div>
                    <div><dt>{copy.s04.labels.format}</dt><dd>{activeRide[locale].format}</dd></div>
                    <div><dt>{copy.s04.labels.note}</dt><dd>{activeRide[locale].note}</dd></div>
                  </dl>
                  <div className="ht-aqua-thumbs">
                    {AQUA_RIDES.map((r) => (
                      <button
                        key={r.id}
                        type="button"
                        className={`ht-aqua-thumb ${activeRide.id === r.id ? 'is-active' : ''}`}
                        onClick={() => {
                          const gIdx = AQUA_GROUPS.findIndex((g) => g.id === r.group);
                          setAquaDir(1);
                          setAquaGroupId(r.group);
                          setAquaRideId(r.id);
                          if (gIdx >= 0) aquaGroupIdxRef.current = gIdx;
                        }}
                      >
                        <img src={getPhuQuocMediaSrc(r.mediaKey)} alt={r[locale].name} decoding="async" />
                        <span>{r[locale].name.split('(')[0].trim()}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 05 — EXOTICA VILLAGE (The Jungle Gate) ═══ */}
          <div ref={registerTrack('exotica')} className="ht-track ht-track-s05" data-ht-scene="exotica">
            <section className="ht-sticky ht-s05">
              <div className="ht-s05-bg">
                <img src={getPhuQuocMediaSrc(EXOTICA_SPOTS[exoticaIdx].mediaKey)} alt={EXOTICA_SPOTS[exoticaIdx][locale].title} loading="lazy" />
              </div>
              <div className="ht-s05-leaf is-left" aria-hidden="true" />
              <div className="ht-s05-leaf is-right" aria-hidden="true" />
              <div className="ht-s05-overlay">
                <div className="ht-s05-head">
                  <span className="ht-eyebrow">{copy.s05.eyebrow}</span>
                  <h2>{copy.s05.title}</h2>
                  <p>{copy.s05.lead}</p>
                </div>
                <div className="ht-s05-cards">
                  {EXOTICA_SPOTS.map((sp, idx) => (
                    <button
                      key={sp.id}
                      type="button"
                      className={`ht-s05-card ${exoticaIdx === idx ? 'is-active' : ''}`}
                      onClick={() => setExoticaIdx(idx)}
                    >
                      <small>{sp[locale].tag}</small>
                      <strong>{sp[locale].title}</strong>
                      <span>{sp[locale].desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 06 — SIGNATURE 02: ROARING TIMBERS (Scroll-Driven Wooden Coaster) ═══ */}
          <div ref={registerTrack('coaster')} className="ht-track ht-track-s06" data-ht-scene="coaster">
            <section className="ht-sticky ht-s06">
              <div className="ht-s06-bg">
                <img
                  src={getPhuQuocMediaSrc(coasterP > 0.14 && coasterP < 0.72 ? HON_THOM_MEDIA.coasterLow : HON_THOM_MEDIA.coasterWide)}
                  alt={copy.s06.title}
                  loading="lazy"
                />
              </div>
              <div className="ht-s06-scrim" aria-hidden="true" />
              <HonThomCanvasLayer
                drawFn={drawRollerCoasterAtmosphere}
                progressRef={p06Ref}
                active={activeNavId === 'coaster' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="ht-s06-content">
                <div className="ht-s06-head">
                  <div>
                    <span className="ht-eyebrow">{copy.s06.eyebrow}</span>
                    <h2>{copy.s06.title}</h2>
                    <p>{copy.s06.lead}</p>
                  </div>
                  <button
                    type="button"
                    className="ht-skip-motion-btn"
                    onClick={() => scrollToScene('eagle-eye', 0.06)}
                  >
                    {copy.s06.skipMotion} ↓
                  </button>
                </div>

                <div className="ht-coaster-hud">
                  <div
                    className="ht-coaster-track-wrap"
                    role="slider"
                    tabIndex={0}
                    aria-label={copy.s06.title}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(coasterP * 100)}
                    onPointerDown={(e) => {
                      coasterDragRef.current = true;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      updateCoasterFromPointer(e.clientX, e.currentTarget.getBoundingClientRect());
                    }}
                    onPointerMove={(e) => {
                      if (!coasterDragRef.current) return;
                      updateCoasterFromPointer(e.clientX, e.currentTarget.getBoundingClientRect());
                    }}
                    onPointerUp={() => { coasterDragRef.current = false; }}
                    onPointerCancel={() => { coasterDragRef.current = false; }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight') scrollToScene('coaster', Math.min(1, coasterP + 0.14), true);
                      if (e.key === 'ArrowLeft') scrollToScene('coaster', Math.max(0, coasterP - 0.14), true);
                    }}
                  >
                    <svg viewBox="0 0 800 198" className="ht-coaster-svg" preserveAspectRatio="none">
                      <path ref={coasterPathRef} d={COASTER_PATH} fill="none" stroke="rgba(248,244,234,0.28)" strokeWidth="6" strokeLinecap="round" />
                      <path
                        d={COASTER_PATH}
                        fill="none"
                        stroke="#f68a38"
                        strokeWidth="6"
                        strokeLinecap="round"
                        pathLength="100"
                        strokeDasharray="100"
                        strokeDashoffset={Math.max(0, 100 - coasterP * 100)}
                      />
                      <g transform={`translate(${coasterPt.x.toFixed(1)}, ${coasterPt.y.toFixed(1)}) rotate(${coasterPt.angle.toFixed(1)})`}>
                        <rect x="-18" y="-12" width="36" height="14" rx="5" fill="#f6c74a" stroke="#0b2941" strokeWidth="2" />
                        <circle cx="-9" cy="4" r="3" fill="#0b2941" />
                        <circle cx="9" cy="4" r="3" fill="#0b2941" />
                      </g>
                    </svg>
                  </div>
                  <div className="ht-coaster-stages">
                    {COASTER_STAGES.map((st) => (
                      <button
                        key={st.id}
                        type="button"
                        className={activeCoasterStage.id === st.id ? 'is-active' : ''}
                        onClick={() => {
                          setCoasterP(st.at);
                          p06Ref.current = st.at;
                          scrollToScene('coaster', st.at, true);
                        }}
                      >
                        {st[locale].label}
                      </button>
                    ))}
                  </div>
                  <div className="ht-coaster-caption" aria-live="polite">
                    <strong>{activeCoasterStage[locale].title}</strong>
                    <p>{activeCoasterStage[locale].desc}</p>
                    <small>{copy.s06.note} · {copy.s06.dragHint}</small>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 07 — SIGNATURE 03: EAGLE'S EYE (Vertical Ascent + Interactive Panorama) ═══ */}
          <div ref={registerTrack('eagle-eye')} className="ht-track ht-track-s07" data-ht-scene="eagle-eye">
            <section className="ht-sticky ht-s07">
              <div
                className="ht-s07-panorama"
                onPointerDown={(e) => {
                  towerDragRef.current = true;
                  panStartRef.current = { x: e.clientX, pan: eaglePan };
                  e.currentTarget.setPointerCapture?.(e.pointerId);
                }}
                onPointerMove={(e) => {
                  if (!towerDragRef.current) return;
                  const delta = ((e.clientX - panStartRef.current.x) / Math.max(1, e.currentTarget.clientWidth)) * 40;
                  setEaglePan(Math.max(-14, Math.min(14, panStartRef.current.pan + delta)));
                }}
                onPointerUp={() => { towerDragRef.current = false; }}
                onPointerCancel={() => { towerDragRef.current = false; }}
                style={{ '--ht-pan-x': `${eaglePan.toFixed(2)}%` }}
              >
                <img
                  src={getPhuQuocMediaSrc(eagleP < 0.34 ? HON_THOM_MEDIA.eagleTower : HON_THOM_MEDIA.eagleView)}
                  alt={copy.s07.title}
                  loading="lazy"
                  draggable={false}
                />
              </div>
              <div className="ht-s07-scrim" aria-hidden="true" />
              <HonThomCanvasLayer
                drawFn={drawEagleEyeSky}
                progressRef={p07Ref}
                active={activeNavId === 'eagle-eye' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />

              {/* Vertical Tower Elevator Gauge */}
              <div
                className="ht-tower-gauge"
                role="slider"
                tabIndex={0}
                aria-label={copy.s07.title}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(eagleP * 100)}
                onPointerDown={(e) => updateTowerFromPointer(e.clientY, e.currentTarget.getBoundingClientRect())}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowUp') scrollToScene('eagle-eye', Math.min(1, eagleP + 0.16), true);
                  if (e.key === 'ArrowDown') scrollToScene('eagle-eye', Math.max(0, eagleP - 0.16), true);
                }}
              >
                <div className="ht-tower-rail">
                  <div className="ht-tower-cabin" style={{ bottom: `${(eagleP * 92).toFixed(1)}%` }} />
                </div>
                <div className="ht-tower-labels">
                  {EAGLE_STOPS.slice().reverse().map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      className={activeEagleStop.id === st.id ? 'is-active' : ''}
                      onClick={(e) => {
                        e.stopPropagation();
                        setEagleP(st.at);
                        p07Ref.current = st.at;
                        scrollToScene('eagle-eye', st.at, true);
                      }}
                    >
                      {st[locale].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="ht-s07-overlay">
                <span className="ht-eyebrow">{copy.s07.eyebrow}</span>
                <h2>{copy.s07.title}</h2>
                <p>{activeEagleStop[locale].title} — {copy.s07.lead}</p>
                <div className="ht-s07-controls">
                  <span>{copy.s07.panHint}</span>
                  <button type="button" onClick={() => setEaglePan(0)}>{copy.s07.resetBtn}</button>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 08 — BAI TRAO (Horizontal Beach Journey) ═══ */}
          <div ref={registerTrack('bai-trao')} className="ht-track ht-track-s08" data-ht-scene="bai-trao">
            <section className="ht-sticky ht-s08">
              <div className="ht-s08-bg">
                <img src={getPhuQuocMediaSrc(activeBeach.mediaKey)} alt={activeBeach[locale].title} loading="lazy" />
              </div>
              <div className="ht-s08-scrim" aria-hidden="true" />
              <HonThomCanvasLayer
                drawFn={drawBeachSparkle}
                progressRef={p08Ref}
                active={activeNavId === 'bai-trao' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="ht-s08-content">
                <div className="ht-s08-head">
                  <span className="ht-eyebrow">{copy.s08.eyebrow}</span>
                  <h2>{copy.s08.title}</h2>
                  <p>{copy.s08.lead}</p>
                </div>
                <div className="ht-beach-bar">
                  <div className="ht-beach-pills">
                    {BAI_TRAO_ACTIVITIES.map((act, idx) => (
                      <button
                        key={act.id}
                        type="button"
                        className={beachIdx === idx ? 'is-active' : ''}
                        onClick={() => {
                          setBeachIdx(idx);
                          scrollToScene('bai-trao', act.at * 0.86, true);
                        }}
                      >
                        <HonThomGlyph icon={act.icon} size={15} />
                        <span>{act[locale].label}</span>
                      </button>
                    ))}
                  </div>
                  <article className="ht-beach-card" aria-live="polite" key={activeBeach.id}>
                    <h3>{activeBeach[locale].title}</h3>
                    <p>{activeBeach[locale].desc}</p>
                    <small>{activeBeach[locale].note}</small>
                  </article>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 09 — SANTO BEACH CLUB (Through the Mediterranean Arch) ═══ */}
          <div ref={registerTrack('santo')} className="ht-track ht-track-s09" data-ht-scene="santo">
            <section className="ht-sticky ht-s09">
              <div className="ht-s09-bg">
                <img src={getPhuQuocMediaSrc(activeSanto.mediaKey)} alt={activeSanto[locale].title} loading="lazy" />
              </div>
              <div className="ht-s09-arch" aria-hidden="true" />
              <div className="ht-s09-content">
                <div className="ht-s09-head">
                  <span className="ht-eyebrow">{copy.s09.eyebrow}</span>
                  <h2>{copy.s09.title}</h2>
                  <p>{copy.s09.lead}</p>
                </div>
                <div className="ht-santo-gallery">
                  {SANTO_THEMES.map((th, idx) => (
                    <button
                      key={th.id}
                      type="button"
                      className={`ht-santo-card ${santoIdx === idx ? 'is-active' : ''}`}
                      onMouseEnter={() => setSantoIdx(idx)}
                      onClick={() => setSantoIdx(idx)}
                    >
                      <small>{th[locale].badge}</small>
                      <strong>{th[locale].title}</strong>
                      <span>{th[locale].desc}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 10 — ISLAND DINING (Tropical Dining Table) ═══ */}
          <div ref={registerTrack('dining')} className="ht-track ht-track-s10" data-ht-scene="dining">
            <section className="ht-sticky ht-s10">
              <div className="ht-s10-head">
                <span className="ht-eyebrow">{copy.s10.eyebrow}</span>
                <h2>{copy.s10.title}</h2>
                <p>{copy.s10.lead}</p>
              </div>
              <div className="ht-dining-layout">
                <article className="ht-dining-hero" key={activeDining.id} aria-live="polite">
                  <div className="ht-dining-img">
                    <img src={getPhuQuocMediaSrc(activeDining.mediaKey)} alt={activeDining[locale].name} />
                    <span className="ht-dining-tag">{activeDining[locale].tag}</span>
                  </div>
                  <div className="ht-dining-body">
                    <h3>{activeDining[locale].name}</h3>
                    <p>{activeDining[locale].desc}</p>
                    <dl>
                      <div><dt>{copy.s10.labels.flavor}</dt><dd>{activeDining[locale].flavor}</dd></div>
                      <div><dt>{copy.s10.labels.serve}</dt><dd>{activeDining[locale].serve}</dd></div>
                      <div><dt>{copy.s10.labels.family}</dt><dd>{activeDining[locale].family}</dd></div>
                      <div><dt>{copy.s10.labels.krTip}</dt><dd>{activeDining[locale].krTip}</dd></div>
                    </dl>
                  </div>
                </article>
                <div className="ht-dining-rail">
                  {HON_THOM_DINING.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`ht-dining-thumb ${diningIdx === idx ? 'is-active' : ''}`}
                      onClick={() => {
                        setDiningIdx(idx);
                        scrollToScene('dining', ((idx + 0.5) / HON_THOM_DINING.length) * 0.86, true);
                      }}
                    >
                      <img src={getPhuQuocMediaSrc(item.mediaKey)} alt={item[locale].name} decoding="async" />
                      <span>{item[locale].name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ═══ SCENE 11 — BEFORE YOU GO (Sticky Lifestyle Image + 10-Group Accordion) ═══ */}
          <section ref={registerTrack('guide')} className="ht-s11" data-ht-scene="guide">
            <div className="ht-s11-head">
              <span className="ht-eyebrow">{copy.s11.eyebrow}</span>
              <h2>{copy.s11.title}</h2>
              <p>{copy.s11.lead}</p>
            </div>
            <div className="ht-guide-layout">
              <div className="ht-guide-photo">
                <img src={getPhuQuocMediaSrc(activeGuide.mediaKey)} alt={activeGuide[locale].title} key={activeGuide.id} />
                <div className="ht-guide-photo-cap">
                  <HonThomGlyph icon={activeGuide.icon} size={16} />
                  <span>{activeGuide[locale].title}</span>
                </div>
              </div>
              <div className="ht-guide-accordion">
                {HON_THOM_GUIDE.map((g, idx) => {
                  const isOpen = openGuideId === g.id;
                  return (
                    <div key={g.id} className={`ht-acc-item ${isOpen ? 'is-open' : ''}`}>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        onClick={() => setOpenGuideId(isOpen ? '' : g.id)}
                      >
                        <span className="ht-acc-icon"><HonThomGlyph icon={g.icon} size={16} /></span>
                        <span className="ht-acc-num">{String(idx + 1).padStart(2, '0')}</span>
                        <span className="ht-acc-title">{g[locale].title}</span>
                        <span className="ht-acc-sign">{isOpen ? '−' : '+'}</span>
                      </button>
                      {isOpen ? (
                        <div className="ht-acc-panel">
                          <p>{g[locale].body}</p>
                          <small>{g[locale].tip}</small>
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* ═══ SCENE 12 — YOUR NEXT ADVENTURE (Finale & Canonical CTA) ═══ */}
          <div ref={registerTrack('finale')} className="ht-track ht-track-s12" data-ht-scene="finale">
            <section className="ht-sticky ht-s12">
              <div className="ht-s12-bg">
                <img src={getPhuQuocMediaSrc(HON_THOM_MEDIA.eagleView)} alt={copy.s12.title} loading="lazy" />
              </div>
              <div className="ht-s12-scrim" aria-hidden="true" />
              <div className="ht-s12-inner">
                <span className="ht-eyebrow">{copy.s12.eyebrow}</span>
                <h2>{copy.s12.title}</h2>
                <p>{copy.s12.lead}</p>
                <div className="ht-s12-visited">
                  <span>{copy.s12.visitedLabel}:</span>
                  <div>
                    {HON_THOM_NAV.filter((n) => visitedStops.has(n.id)).map((n) => (
                      <button key={n.id} type="button" onClick={() => scrollToScene(n.target, 0.12)}>
                        <HonThomGlyph icon={n.icon} size={12} /> {n[locale]}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="ht-s12-actions">
                  <Link to={HON_THOM_SERVICES_ROUTE} className="ht-btn-primary" onClick={onExitToGateway}>
                    {copy.s12.primaryCta} ↗
                  </Link>
                  <button type="button" className="ht-btn-secondary" onClick={onReturnToMap}>
                    ← {copy.s12.secondaryCta}
                  </button>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HonThomWorld;
