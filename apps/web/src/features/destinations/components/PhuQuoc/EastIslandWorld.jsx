import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { readPhuQuocSession, recordWorldChapterProgress } from './phuQuocSessionState';
import MobileWorldNav from './mobile/MobileWorldNav';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Images,
  X,
} from 'lucide-react';
import { useRenderingTier } from '../../../../core/performance';
import { createManagedRafLoop } from '../../../../core/performance/AnimationLifecycleManager';
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  EAST_ISLAND_CHAPTERS,
  EAST_ISLAND_COPY,
  EAST_ISLAND_SERVICES_ROUTE,
  EAST_ISLAND_WORLD_ID,
  EAST_LIFE_ENTRIES,
  EAST_MEDIA_KEYS,
  HAM_NINH_DISHES,
  HAM_NINH_HOTSPOTS,
  PEPPER_VARIETIES,
  SUOI_TRANH_GALLERY_KEYS,
  SUOI_TRANH_STAGES,
} from './eastIsland.data';
import {
  drawCoastalMorningAtmosphere,
  drawEastSunriseWater,
  drawHamNinhWaterShimmer,
  drawRainforestSunbeams,
  drawWaterfallMist,
} from './eastIslandEngine';
import './EastIslandWorld.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Custom illustrated SVG icons for Ham Ninh hotspots (zero generic dots!) */
function HamNinhGlyph({ icon }) {
  if (icon === 'sunrise') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3v3M5.6 7.6l2.1 2.1M18.4 7.6l-2.1 2.1M3 16h18M7 16a5 5 0 0 1 10 0M5 20h14" />
      </svg>
    );
  }
  if (icon === 'boat') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 15l3 4h12l3-4H3zM12 5v10M12 5l6 7h-6" />
        <path d="M2 20c2 1 4 1 6 0s4-1 6 0 4 1 6 0" />
      </svg>
    );
  }
  if (icon === 'basket') {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M5 10h14l-1.5 9h-11L5 10zM8 10l3-5M16 10l-3-5M9 14v2M15 14v2" />
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="12" cy="13.5" rx="6" ry="4" />
      <path d="M6.5 11.5C4.5 9.5 4.5 7 6.5 6M17.5 11.5c2-2 2-4.5 0-5.5M5 15l-2 2M19 15l2 2M8 17.5l-1 2M16 17.5l1 2" />
    </svg>
  );
}

/** Lightweight Canvas overlay tied cleanly to `createManagedRafLoop` & rendering tier */
function EastCanvasLayer({ drawFn, progressRef, active, maxDpr, density, isCompact }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !active) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 1.5);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: active,
      onFrame: (timeMs) => {
        const rect = canvas.parentElement?.getBoundingClientRect();
        if (!rect || rect.width < 4 || rect.height < 4) return;
        drawFn({
          ctx,
          width: rect.width,
          height: rect.height,
          timeMs,
          progress: progressRef.current ?? 0.5,
          isCompact,
          density,
        });
      },
    });
    loop.start();

    return () => {
      loop.destroy();
      if (ro) ro.disconnect();
    };
  }, [active, density, drawFn, isCompact, maxDpr, progressRef]);

  return <canvas ref={ref} className="ei-canvas-layer" aria-hidden="true" />;
}

/** Botanical foliage SVG curtain for Chapter 03 leaf parting */
function FoliageCurtain({ side }) {
  return (
    <div className={`ei-leaf-curtain is-${side}`} aria-hidden="true">
      <svg viewBox="0 0 600 900" preserveAspectRatio={side === 'left' ? 'xMinYMid slice' : 'xMaxYMid slice'}>
        <defs>
          <linearGradient id={`ei-leaf-g-${side}`} x1={side === 'left' ? '0' : '1'} y1="0" x2={side === 'left' ? '1' : '0'} y2="0.4">
            <stop offset="0%" stopColor="#142d23" />
            <stop offset="70%" stopColor="#244d3d" />
            <stop offset="100%" stopColor="#356850" stopOpacity="0.88" />
          </linearGradient>
        </defs>
        <path
          d={
            side === 'left'
              ? 'M0,0 L390,0 C330,110 470,220 360,340 C260,450 490,560 350,700 C270,790 380,860 310,900 L0,900 Z'
              : 'M600,0 L210,0 C270,110 130,220 240,340 C340,450 110,560 250,700 C330,790 220,860 290,900 L600,900 Z'
          }
          fill={`url(#ei-leaf-g-${side})`}
        />
        <path
          d={
            side === 'left'
              ? 'M0,120 C160,150 280,260 390,230 C290,320 210,360 0,380 Z'
              : 'M600,120 C440,150 320,260 210,230 C310,320 390,360 600,380 Z'
          }
          fill="#2f614c"
          opacity="0.72"
        />
        <path
          d={
            side === 'left'
              ? 'M0,480 C180,500 320,610 420,560 C310,670 190,710 0,760 Z'
              : 'M600,480 C420,500 280,610 180,560 C290,670 410,710 600,760 Z'
          }
          fill="#1b3e30"
          opacity="0.82"
        />
      </svg>
    </div>
  );
}

/**
 * WEB-PQ — SC05 / AREA 03 — EAST ISLAND (`dong-dao`)
 * Concept: THE SOUL OF PHU QUOC (Hồn đảo ngọc / 푸꾸옥의 숨결)
 * Lazy-loaded via React.lazy inside PhuQuocIslandUniverseScene.
 */
const EastIslandWorld = ({ locale = 'ko', phase, onReturnToMap, onExitToGateway }) => {
  const isKo = locale === 'ko';
  const copy = EAST_ISLAND_COPY[locale] || EAST_ISLAND_COPY.ko;
  const { reducedMotion, maxDpr, particleDensity } = useRenderingTier();

  const scrollerRef = useRef(null);
  const trackRefs = useRef({});
  const fillRef = useRef(null);
  const streamPathRef = useRef(null);
  const ch01ProgressRef = useRef(0.2);
  const ch02ProgressRef = useRef(0.2);
  const ch03ProgressRef = useRef(0.2);
  const ch07ProgressRef = useRef(0.5);

  const [activeChapter, setActiveChapter] = useState('first-light');
  const [activeHotspotId, setActiveHotspotId] = useState(null);
  const [highlightedHotspotId, setHighlightedHotspotId] = useState(HAM_NINH_HOTSPOTS[0].id);
  const [suoiStageIdx, setSuoiStageIdx] = useState(0);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [pepperId, setPepperId] = useState('green');
  const [journalIdx, setJournalIdx] = useState(0);
  const [journalMaxIdx, setJournalMaxIdx] = useState(0);
  const [journalModalIdx, setJournalModalIdx] = useState(null);
  const [dishIdx, setDishIdx] = useState(0);
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 820
  );

  useEffect(() => {
    const onResize = () => setIsCompact(window.innerWidth <= 820);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const registerTrack = useCallback(
    (id) => (el) => {
      if (el) trackRefs.current[id] = el;
    },
    []
  );

  // Scroll to a chapter (and optional internal progress 0..1) inside the world scroller
  const scrollToChapter = useCallback(
    (id, ratio = 0) => {
      const scroller = scrollerRef.current;
      const el = trackRefs.current[id];
      if (!scroller || !el) return;
      const sTop = scroller.getBoundingClientRect().top;
      const trackStart = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const maxOffset = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const top = Math.max(0, Math.round(trackStart + maxOffset * clamp01(ratio)));
      scroller.scrollTo({ top, behavior: reducedMotion ? 'auto' : 'smooth' });
      setActiveChapter(id);
      recordWorldChapterProgress(EAST_ISLAND_WORLD_ID, id, 0);
    },
    [reducedMotion]
  );

  // PQ04-07: Persist & restore last viewed chapter inside East Island
  useEffect(() => {
    if (activeChapter) recordWorldChapterProgress(EAST_ISLAND_WORLD_ID, activeChapter, 0);
  }, [activeChapter]);

  useEffect(() => {
    const saved = readPhuQuocSession().worldProgress?.[EAST_ISLAND_WORLD_ID]?.chapterId;
    if (!saved || saved === EAST_ISLAND_CHAPTERS[0].id) return undefined;
    const tid = window.setTimeout(() => {
      if (trackRefs.current[saved]) scrollToChapter(saved, 0);
    }, 160);
    return () => window.clearTimeout(tid);
  }, [scrollToChapter]);

  const handlePrevChapter = useCallback(() => {
    const idx = EAST_ISLAND_CHAPTERS.findIndex((c) => c.id === activeChapter);
    if (idx > 0) scrollToChapter(EAST_ISLAND_CHAPTERS[idx - 1].id, 0.12);
  }, [activeChapter, scrollToChapter]);

  // Unified GSAP ScrollTrigger choreography — updates CSS vars directly (zero React re-render per px!)
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || reducedMotion) return undefined;

    const streamLen = streamPathRef.current?.getTotalLength?.() || 420;
    if (streamPathRef.current) {
      streamPathRef.current.style.strokeDasharray = `${streamLen}`;
      streamPathRef.current.style.strokeDashoffset = `${streamLen}`;
    }

    const ctx = gsap.context(() => {
      // Overall topbar progress fill
      ScrollTrigger.create({
        scroller,
        trigger: scroller.firstElementChild,
        start: 0,
        end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
        scrub: 0.25,
        onUpdate: (self) => {
          if (fillRef.current) {
            fillRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          }
        },
      });

      const bind = (id, onProgress) => {
        const el = trackRefs.current[id];
        if (!el) return;
        ScrollTrigger.create({
          scroller,
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.max(1, el.offsetHeight - scroller.clientHeight)}`,
          scrub: true,
          onEnter: (self) => { if (self.isActive) setActiveChapter(id); },
          onEnterBack: (self) => { if (self.isActive) setActiveChapter(id); },
          onUpdate: (self) => {
            if (self.isActive) setActiveChapter((prev) => (prev === id ? prev : id));
            onProgress(self.progress, el);
          },
        });
      };

      // CH01 — Sunrise Cinematic Reveal (visible immediately on entry, gently sweeps & deepens on scroll)
      bind('first-light', (p, el) => {
        ch01ProgressRef.current = p;
        const scale = 1.02 + p * 0.12;
        const panX = p > 0.78 ? -((p - 0.78) / 0.22) * 3.5 : 0;
        const wash = 0.34 + clamp01(p / 0.55) * 0.44;
        const dispY = -p * 18;
        const dispO = p > 0.7 ? Math.max(0.2, 1 - (p - 0.7) / 0.25) : 0.96;
        const copyO = Math.max(0.86, 1 - clamp01((p - 0.84) / 0.16) * 0.3);
        const copyY = -p * 14;
        el.style.setProperty('--ei-c1-scale', scale.toFixed(4));
        el.style.setProperty('--ei-c1-x', `${panX.toFixed(2)}%`);
        el.style.setProperty('--ei-c1-wash', wash.toFixed(3));
        el.style.setProperty('--ei-c1-mask', '0%');
        el.style.setProperty('--ei-c1-display-y', `${dispY.toFixed(1)}px`);
        el.style.setProperty('--ei-c1-display-o', dispO.toFixed(3));
        el.style.setProperty('--ei-c1-copy-o', copyO.toFixed(3));
        el.style.setProperty('--ei-c1-copy-y', `${copyY.toFixed(1)}px`);
      });

      // CH02 — Horizontal Fishing Village Exploration (hold final hotspot from p=0.85..1.00)
      bind('ham-ninh', (p, el) => {
        const ap = clamp01(p / 0.85);
        ch02ProgressRef.current = ap;
        el.style.setProperty('--ei-c2-pan', `${(-ap * 20).toFixed(2)}%`);
        el.style.setProperty('--ei-c2-scale', (1.03 + ap * 0.06).toFixed(3));
        const idx = Math.min(
          HAM_NINH_HOTSPOTS.length - 1,
          Math.floor(ap * HAM_NINH_HOTSPOTS.length)
        );
        setHighlightedHotspotId((prev) =>
          prev === HAM_NINH_HOTSPOTS[idx].id ? prev : HAM_NINH_HOTSPOTS[idx].id
        );
      });

      // CH03 — Rainforest Leaf Parting -> SVG Stream Path -> Waterfall Reveal (hold final stage p=0.85..1.00)
      bind('suoi-tranh', (p, el) => {
        const ap = clamp01(p / 0.85);
        ch03ProgressRef.current = ap;
        const part = clamp01(ap / 0.28);
        el.style.setProperty('--ei-c3-part', part.toFixed(3));
        const sIdx = ap < 0.34 ? 0 : ap < 0.67 ? 1 : 2;
        setSuoiStageIdx((prev) => (prev === sIdx ? prev : sIdx));
        const streamO = sIdx === 1 ? 1 : ap > 0.26 && ap < 0.78 ? 0.65 : 0;
        el.style.setProperty('--ei-c3-stream-o', `${streamO}`);
        if (streamPathRef.current) {
          const drawP = clamp01((ap - 0.25) / 0.45);
          streamPathRef.current.style.strokeDashoffset = `${(streamLen * (1 - drawP)).toFixed(1)}`;
        }
      });

      // CH04 — Macro to Landscape Zoom + Scroll-Driven 4 Pepper Varieties (scroll AND tap both work!)
      bind('pepper-garden', (p, el) => {
        const ap = clamp01(p / 0.88);
        const zoom = 1.44 - clamp01(ap / 0.7) * 0.44;
        const vIdx = Math.min(
          PEPPER_VARIETIES.length - 1,
          Math.floor(ap * PEPPER_VARIETIES.length)
        );
        const nextId = PEPPER_VARIETIES[vIdx].id;
        el.style.setProperty('--ei-c4-zoom', zoom.toFixed(3));
        el.style.setProperty('--ei-c4-macro-o', '1');
        el.style.setProperty('--ei-c4-macro-s', '1.02');
        el.style.setProperty('--ei-c4-fill', ap.toFixed(4));
        setPepperId((prev) => (prev === nextId ? prev : nextId));
      });

      // CH05 — Scrolling Photo Journal (sequential focus + hold final entry p=0.85..1.00)
      bind('east-life', (p) => {
        const ap = clamp01(p / 0.85);
        const idx = Math.min(
          EAST_LIFE_ENTRIES.length - 1,
          Math.floor(ap * EAST_LIFE_ENTRIES.length)
        );
        setJournalIdx((prev) => (prev === idx ? prev : idx));
        setJournalMaxIdx((prev) => (idx > prev ? idx : prev));
      });

      // CH06 — Pinned Scroll-Driven Culinary Showcase (6 dishes + hold last dish p=0.85..1.00!)
      bind('ham-ninh-taste', (p, el) => {
        const ap = clamp01(p / 0.85);
        el.style.setProperty('--ei-c6-fill', ap.toFixed(4));
        const idx = Math.min(
          HAM_NINH_DISHES.length - 1,
          Math.floor(ap * HAM_NINH_DISHES.length)
        );
        setDishIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH07 — Quiet Goodbye Zoom-Out
      bind('quiet-goodbye', (p, el) => {
        ch07ProgressRef.current = p;
        const s = 1.13 - clamp01(p) * 0.13;
        el.style.setProperty('--ei-c7-scale', s.toFixed(4));
        el.style.setProperty('--ei-c7-o', (0.72 + clamp01(p * 1.4) * 0.28).toFixed(3));
        el.style.setProperty('--ei-c7-y', `${(18 - clamp01(p * 1.4) * 18).toFixed(1)}px`);
      });
    }, scroller);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reducedMotion]);

  // Escape closes modals/panels before letting outer Universe handler exit
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      if (galleryOpen) {
        e.stopPropagation();
        setGalleryOpen(false);
      } else if (journalModalIdx !== null) {
        e.stopPropagation();
        setJournalModalIdx(null);
      } else if (activeHotspotId) {
        e.stopPropagation();
        setActiveHotspotId(null);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [activeHotspotId, galleryOpen, journalModalIdx]);

  const activeHotspot = useMemo(
    () => HAM_NINH_HOTSPOTS.find((h) => h.id === activeHotspotId) || null,
    [activeHotspotId]
  );
  const activePepper = useMemo(
    () => PEPPER_VARIETIES.find((p) => p.id === pepperId) || PEPPER_VARIETIES[0],
    [pepperId]
  );
  const activeDish = HAM_NINH_DISHES[dishIdx] || HAM_NINH_DISHES[0];
  const activeDishCopy = activeDish[locale] || activeDish.ko;
  const activeStage = SUOI_TRANH_STAGES[suoiStageIdx] || SUOI_TRANH_STAGES[0];
  const activeStageCopy = activeStage[locale] || activeStage.ko;
  const activeJournal = EAST_LIFE_ENTRIES[journalIdx] || EAST_LIFE_ENTRIES[0];
  const activeJournalCopy = activeJournal[locale] || activeJournal.ko;

  const handleSelectDish = (idx) => {
    setDishIdx(idx);
    const ratio = ((idx + 0.5) / HAM_NINH_DISHES.length) * 0.85;
    const scroller = scrollerRef.current;
    const el = trackRefs.current['ham-ninh-taste'];
    if (scroller && el) {
      const sTop = scroller.getBoundingClientRect().top;
      const trackStart = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const maxOffset = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const top = Math.max(0, Math.round(trackStart + maxOffset * clamp01(ratio)));
      // Use direct scrollTo so clicking distant dishes lands immediately inside pinned hold range
      scroller.scrollTo({ top, behavior: 'auto' });
      el.style.setProperty('--ei-c6-fill', ((idx + 0.5) / HAM_NINH_DISHES.length).toFixed(4));
    }
  };

  const handleSelectPepper = (id) => {
    const idx = PEPPER_VARIETIES.findIndex((pv) => pv.id === id);
    if (idx < 0) return;
    setPepperId(id);
    const ratio = ((idx + 0.5) / PEPPER_VARIETIES.length) * 0.88;
    const scroller = scrollerRef.current;
    const el = trackRefs.current['pepper-garden'];
    if (scroller && el) {
      const sTop = scroller.getBoundingClientRect().top;
      const trackStart = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const maxOffset = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const top = Math.max(0, Math.round(trackStart + maxOffset * clamp01(ratio)));
      scroller.scrollTo({ top, behavior: 'auto' });
      el.style.setProperty('--ei-c4-macro-o', '1');
      el.style.setProperty('--ei-c4-fill', ((idx + 0.5) / PEPPER_VARIETIES.length).toFixed(4));
    }
  };

  const handleCycleHotspot = (dir) => {
    if (!activeHotspot) return;
    const i = HAM_NINH_HOTSPOTS.findIndex((h) => h.id === activeHotspot.id);
    const next = HAM_NINH_HOTSPOTS[(i + dir + HAM_NINH_HOTSPOTS.length) % HAM_NINH_HOTSPOTS.length];
    setActiveHotspotId(next.id);
    setHighlightedHotspotId(next.id);
  };

  const transitionClass =
    phase === 'ENTERING_WORLD'
      ? 'is-entering'
      : phase === 'RETURNING_TO_MAP'
        ? 'is-returning'
        : '';

  const currentChapterIdx = EAST_ISLAND_CHAPTERS.findIndex((c) => c.id === activeChapter);

  return (
    <div
      className={`ei-world ${transitionClass} ${reducedMotion ? 'is-reduced' : ''}`}
      data-world-id={EAST_ISLAND_WORLD_ID}
      data-world-motion="east-soul-v1"
      role="dialog"
      aria-modal="true"
      aria-label={`${copy.worldName} — ${copy.conceptTitle}`}
    >
      {/* Top Progress Navigation Bar */}
      <MobileWorldNav
        worldId="dong-dao"
        worldTitle={copy.worldName}
        locale={locale}
        chapters={EAST_ISLAND_CHAPTERS.map((ch) => ({ id: ch.id, code: ch.code, label: ch[locale] || ch.ko }))}
        activeId={activeChapter}
        progress={Math.max(0, currentChapterIdx) / Math.max(1, EAST_ISLAND_CHAPTERS.length - 1)}
        onReturnToMap={onReturnToMap}
        onSelectChapter={(ch) => scrollToChapter(ch.id, 0.04)}
        onExitToGateway={onExitToGateway}
      />
      <header className="ei-topbar">
        <div className="ei-top-left">
          <button type="button" className="ei-top-btn" onClick={onReturnToMap}>
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{copy.backMap}</span>
          </button>
          <button
            type="button"
            className="ei-top-btn"
            onClick={handlePrevChapter}
            disabled={currentChapterIdx <= 0}
            aria-label={copy.prevChapter}
          >
            <ChevronLeft size={14} aria-hidden="true" />
            <span className="ei-top-prev-label">{copy.prevChapter}</span>
          </button>
        </div>

        <nav className="ei-progress-nav" aria-label={copy.worldName}>
          <div className="ei-progress-rail" aria-hidden="true">
            <div ref={fillRef} className="ei-progress-fill" style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="ei-chapter-links">
            {EAST_ISLAND_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={activeChapter === ch.id ? 'is-active' : ''}
                onClick={() => scrollToChapter(ch.id, ch.id === 'ham-ninh-taste' ? 0.04 : 0.16)}
              >
                <span className="ei-chapter-code">{ch.code}</span>
                <span>{ch[locale]}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="ei-top-right">
          <Link to={EAST_ISLAND_SERVICES_ROUTE} className="ei-top-btn is-gold">
            <span>{copy.servicesCta}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        </div>
      </header>

      {/* Main Internal Scroll Container (data-lenis-prevent -> zero wheel hijack!) */}
      <div ref={scrollerRef} className="ei-scroller" data-lenis-prevent>
        <div className="ei-scroll-content">
          {/* ═══ CHAPTER 01 — THE FIRST LIGHT ═══ */}
          <div ref={registerTrack('first-light')} className="ei-track ei-track-ch01" data-ei-chapter="first-light">
            <section className="ei-sticky ei-ch01">
              <div className="ei-ch01-media">
                <img
                  src={getPhuQuocMediaSrc(EAST_MEDIA_KEYS.sunriseHero)}
                  alt={copy.ch01.title}
                  decoding="async"
                />
              </div>
              <div className="ei-ch01-warmwash" aria-hidden="true" />
              <EastCanvasLayer
                drawFn={drawEastSunriseWater}
                progressRef={ch01ProgressRef}
                active={activeChapter === 'first-light' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="ei-ch01-display" aria-hidden="true">
                <span>{copy.ch01.display}</span>
              </div>
              <div className="ei-ch01-copy">
                <span className="ei-eyebrow">{copy.ch01.eyebrow}</span>
                <h1>{copy.ch01.title}</h1>
                <p>{copy.ch01.lead}</p>
                <span className="ei-scroll-cue">{copy.ch01.scrollHint} ↓</span>
              </div>
            </section>
          </div>

          {/* ═══ CHAPTER 02 — HAM NINH FISHING VILLAGE ═══ */}
          <div ref={registerTrack('ham-ninh')} className="ei-track ei-track-ch02" data-ei-chapter="ham-ninh">
            <section className="ei-sticky ei-ch02">
              <div className="ei-ch02-pano">
                <img
                  src={getPhuQuocMediaSrc(EAST_MEDIA_KEYS.hamNinhBeach)}
                  alt={copy.ch02.title}
                  loading="lazy"
                  decoding="async"
                />
                <div className="ei-hotspot-layer">
                  {HAM_NINH_HOTSPOTS.map((h) => {
                    const hc = h[locale] || h.ko;
                    const isLit = activeHotspotId === h.id || highlightedHotspotId === h.id;
                    return (
                      <button
                        key={h.id}
                        type="button"
                        className={`ei-svg-marker ${isLit ? 'is-active' : ''}`}
                        style={{ left: `${h.x}%`, top: `${h.y}%` }}
                        onClick={() => {
                          setActiveHotspotId(h.id);
                          setHighlightedHotspotId(h.id);
                        }}
                        aria-label={hc.label}
                      >
                        <span className="ei-svg-marker-icon">
                          <HamNinhGlyph icon={h.icon} />
                        </span>
                        <span>{hc.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="ei-ch02-scrim" aria-hidden="true" />
              <EastCanvasLayer
                drawFn={drawHamNinhWaterShimmer}
                progressRef={ch02ProgressRef}
                active={activeChapter === 'ham-ninh' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />

              <div className="ei-ch02-head">
                <span className="ei-eyebrow">{copy.ch02.eyebrow}</span>
                <h2>{copy.ch02.title}</h2>
                <p>{copy.ch02.lead}</p>
                <div className="ei-ch02-honesty">{copy.ch02.honestyNote}</div>
              </div>

              <div className="ei-ch02-strip">
                {HAM_NINH_HOTSPOTS.map((h) => (
                  <button
                    key={h.id}
                    type="button"
                    className={`ei-strip-btn ${(activeHotspotId || highlightedHotspotId) === h.id ? 'is-active' : ''}`}
                    onClick={() => {
                      setActiveHotspotId(h.id);
                      setHighlightedHotspotId(h.id);
                    }}
                  >
                    {(h[locale] || h.ko).label}
                  </button>
                ))}
              </div>

              {activeHotspot ? (
                <aside className="ei-editorial-panel" aria-label={activeHotspot[locale].title}>
                  <div className="ei-panel-media">
                    <img
                      src={getPhuQuocMediaSrc(activeHotspot.mediaKey)}
                      alt={activeHotspot[locale].title}
                      style={{ objectPosition: activeHotspot.objectPosition }}
                    />
                    <button
                      type="button"
                      className="ei-panel-close"
                      aria-label={copy.ch02.panelClose}
                      onClick={() => setActiveHotspotId(null)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                  <div className="ei-panel-body">
                    <span className="ei-panel-tag">{activeHotspot[locale].tag}</span>
                    <h3>{activeHotspot[locale].title}</h3>
                    <p>{activeHotspot[locale].story}</p>
                    <div className="ei-panel-meta">
                      <strong>{copy.ch02.experienceLabel}</strong>
                      {activeHotspot[locale].experience}
                    </div>
                    <div className="ei-panel-note">
                      <strong>{copy.ch02.noteLabel}: </strong>
                      {activeHotspot[locale].note}
                    </div>
                  </div>
                  <div className="ei-panel-footer">
                    <button type="button" className="ei-panel-nav" onClick={() => handleCycleHotspot(-1)}>
                      ← {copy.ch02.panelPrev}
                    </button>
                    <button type="button" className="ei-panel-nav" onClick={() => handleCycleHotspot(1)}>
                      {copy.ch02.panelNext} →
                    </button>
                  </div>
                </aside>
              ) : null}
            </section>
          </div>

          {/* ═══ CHAPTER 03 — SUOI TRANH (Rainforest Leaf Parting + Stream + Waterfall) ═══ */}
          <div ref={registerTrack('suoi-tranh')} className="ei-track ei-track-ch03" data-ei-chapter="suoi-tranh">
            <section className="ei-sticky ei-ch03">
              {SUOI_TRANH_STAGES.map((st, idx) => (
                <div
                  key={st.id}
                  className={`ei-forest-layer ${suoiStageIdx === idx ? 'is-visible' : ''}`}
                >
                  <img
                    src={getPhuQuocMediaSrc(st.mediaKey)}
                    alt={st[locale].title}
                    decoding="async"
                    style={{ objectPosition: st.objectPosition }}
                  />
                </div>
              ))}
              <div className="ei-forest-scrim" aria-hidden="true" />
              <FoliageCurtain side="left" />
              <FoliageCurtain side="right" />
              <EastCanvasLayer
                drawFn={suoiStageIdx === 2 ? drawWaterfallMist : drawRainforestSunbeams}
                progressRef={ch03ProgressRef}
                active={activeChapter === 'suoi-tranh' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />

              {/* Scroll-drawn meandering stream path */}
              <svg className="ei-stream-svg" viewBox="0 0 120 420" fill="none" aria-hidden="true">
                <path
                  d="M62 10 C22 86, 98 148, 56 226 C24 284, 96 346, 58 410"
                  stroke="rgba(244,238,226,0.22)"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                <path
                  ref={streamPathRef}
                  d="M62 10 C22 86, 98 148, 56 226 C24 284, 96 346, 58 410"
                  stroke="#a8e0c4"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>

              <div className="ei-ch03-overlay">
                <div className="ei-ch03-head">
                  <span className="ei-eyebrow">{copy.ch03.eyebrow}</span>
                  <h2>{copy.ch03.title}</h2>
                  <p>{copy.ch03.lead}</p>
                </div>

                <div className="ei-ch03-bottom">
                  <div className="ei-ch03-stage-card">
                    {/* Desktop: horizontal pills + active card */}
                    <div className="ei-ch03-desktop-view">
                      <div className="ei-stage-pills">
                        {SUOI_TRANH_STAGES.map((st, idx) => (
                          <button
                            key={st.id}
                            type="button"
                            className={`ei-stage-pill ${suoiStageIdx === idx ? 'is-active' : ''}`}
                            onClick={() => {
                              setSuoiStageIdx(idx);
                              scrollToChapter('suoi-tranh', idx === 0 ? 0.16 : idx === 1 ? 0.5 : 0.84);
                            }}
                          >
                            {st[locale].badge}
                          </button>
                        ))}
                      </div>
                      <h3>{activeStageCopy.title}</h3>
                      <p>{activeStageCopy.body}</p>
                      <div className="ei-ch03-stage-detail">{activeStageCopy.detail}</div>
                      <button
                        type="button"
                        className="ei-gallery-btn"
                        onClick={() => {
                          setGalleryIdx(0);
                          setGalleryOpen(true);
                        }}
                      >
                        <Images size={14} aria-hidden="true" />
                        <span>{copy.ch03.openGallery}</span>
                      </button>
                    </div>

                    {/* PQ04-09 (WEB-PQ-MOBILE-05): Vertical 3-stop timeline accordion — A, B, C ALL visible immediately */}
                    <div className="ei-ch03-mobile-timeline" role="region" aria-label={copy.ch03.title}>
                      {SUOI_TRANH_STAGES.map((st, idx) => {
                        const isOpen = suoiStageIdx === idx;
                        const sc = st[locale];
                        return (
                          <div key={st.id} className={`ei-mstop ${isOpen ? 'is-open' : ''}`}>
                            <button
                              type="button"
                              className="ei-mstop-head"
                              aria-expanded={isOpen}
                              onClick={() => {
                                setSuoiStageIdx(idx);
                              }}
                            >
                              <span className="ei-mstop-dot" aria-hidden="true" />
                              <span className="ei-mstop-badge">{sc.badge}</span>
                              <span className="ei-mstop-chevron" aria-hidden="true">{isOpen ? '−' : '+'}</span>
                            </button>
                            {isOpen ? (
                              <div className="ei-mstop-body">
                                <h3>{sc.title}</h3>
                                <p>{sc.body}</p>
                                <div className="ei-ch03-stage-detail">{sc.detail}</div>
                                <button
                                  type="button"
                                  className="ei-gallery-btn"
                                  onClick={() => {
                                    setGalleryIdx(idx);
                                    setGalleryOpen(true);
                                  }}
                                >
                                  <Images size={14} aria-hidden="true" />
                                  <span>{copy.ch03.openGallery}</span>
                                </button>
                              </div>
                            ) : null}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <details className="ei-ch03-guides" open={!isCompact}>
                    <summary className="ei-ch03-guides-toggle">
                      <h4>{copy.ch03.guideTitle}</h4>
                    </summary>
                    <dl className="ei-guide-grid">
                      {copy.ch03.guides.map((g) => (
                        <div key={g.k}>
                          <dt>{g.k}</dt>
                          <dd>{g.v}</dd>
                        </div>
                      ))}
                    </dl>
                  </details>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ CHAPTER 04 — THE PEPPER GARDEN (Macro -> Landscape + 4 Real Varieties) ═══ */}
          <div ref={registerTrack('pepper-garden')} className="ei-track ei-track-ch04" data-ei-chapter="pepper-garden">
            <section className="ei-sticky ei-ch04">
              <div className="ei-pepper-stage">
                <div className="ei-pepper-landscape">
                  <img
                    src={getPhuQuocMediaSrc(EAST_MEDIA_KEYS.pepperFarm)}
                    alt={copy.ch04.title}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
                <div className={`ei-pepper-macro ${activePepper.id === 'white' ? 'is-white' : ''}`}>
                  <img
                    key={activePepper.id}
                    src={getPhuQuocMediaSrc(activePepper.mediaKey)}
                    alt={activePepper[locale].name}
                    style={{ objectPosition: activePepper.objectPosition }}
                    decoding="async"
                  />
                </div>
                <div className="ei-pepper-chip-float">
                  <span className="ei-swatch-dot" style={{ background: activePepper.swatch }} />
                  <span>{activePepper[locale].name}</span>
                </div>
              </div>

              <div className="ei-pepper-copy">
                <span className="ei-eyebrow">{copy.ch04.eyebrow}</span>
                <h2>{copy.ch04.title}</h2>
                <p>{copy.ch04.lead}</p>

                <div className="ei-pepper-tabs" role="tablist" aria-label={copy.ch04.title}>
                  {PEPPER_VARIETIES.map((pv) => (
                    <button
                      key={pv.id}
                      type="button"
                      role="tab"
                      aria-selected={pepperId === pv.id}
                      className={`ei-pepper-tab ${pepperId === pv.id ? 'is-active' : ''}`}
                      onClick={() => handleSelectPepper(pv.id)}
                    >
                      <span className="ei-swatch-dot" style={{ background: pv.swatch }} />
                      <span>{pv[locale].name}</span>
                    </button>
                  ))}
                </div>

                <div className="ei-pepper-progress" aria-hidden="true">
                  <span className="ei-pepper-progress-fill" />
                </div>

                <div className="ei-pepper-detail" aria-live="polite">
                  <div className="ei-pepper-detail-head">
                    <strong>{activePepper[locale].name}</strong>
                    <span>{activePepper[locale].latin}</span>
                  </div>
                  <p>{activePepper[locale].story}</p>
                  <dl className="ei-pepper-facts">
                    <div><dt>{copy.ch04.harvestLabel}</dt><dd>{activePepper[locale].harvest}</dd></div>
                    <div><dt>{copy.ch04.aromaLabel}</dt><dd>{activePepper[locale].aroma}</dd></div>
                    <div><dt>{copy.ch04.processLabel}</dt><dd>{activePepper[locale].process}</dd></div>
                    <div><dt>{copy.ch04.pairingLabel}</dt><dd>{activePepper[locale].pairing}</dd></div>
                  </dl>
                </div>
                <span className="ei-route-note">{copy.ch04.routeNote}</span>
              </div>
            </section>
          </div>

          {/* ═══ CHAPTER 05 — LIFE ON THE EAST COAST (Scrolling Photo Journal) ═══ */}
          <div ref={registerTrack('east-life')} className="ei-track ei-track-ch05" data-ei-chapter="east-life">
            <section className="ei-sticky ei-ch05">
              <div className="ei-ch05-head">
                <div>
                  <span className="ei-eyebrow">{copy.ch05.eyebrow}</span>
                  <h2>{copy.ch05.title}</h2>
                  <p>{copy.ch05.lead}</p>
                </div>
                <span className="ei-ch05-hint">{copy.ch05.clickHint}</span>
              </div>

              <div className="ei-journal-grid">
                <div
                  className="ei-journal-main"
                  role="button"
                  tabIndex={0}
                  onClick={() => setJournalModalIdx(journalIdx)}
                  onKeyDown={(e) => e.key === 'Enter' && setJournalModalIdx(journalIdx)}
                >
                  <img
                    src={getPhuQuocMediaSrc(activeJournal.mediaKey)}
                    alt={activeJournalCopy.title}
                    style={{ objectPosition: activeJournal.objectPosition }}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="ei-journal-caption">
                    <span>{activeJournalCopy.num} · {activeJournalCopy.kicker}</span>
                    <h3>{activeJournalCopy.title}</h3>
                    <p>{activeJournalCopy.caption}</p>
                  </div>
                </div>

                <div className="ei-journal-thumbs">
                  {EAST_LIFE_ENTRIES.map((entry, idx) => {
                    const ec = entry[locale] || entry.ko;
                    const revealed = idx <= journalMaxIdx || reducedMotion;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        className={`ei-journal-thumb ${revealed ? 'is-revealed' : ''} ${journalIdx === idx ? 'is-active' : ''}`}
                        onClick={() => {
                          setJournalIdx(idx);
                          setJournalMaxIdx((m) => Math.max(m, idx));
                        }}
                      >
                        <img src={getPhuQuocMediaSrc(entry.mediaKey)} alt={ec.title} loading="lazy" />
                        <span>
                          <small>{ec.num} · {ec.kicker}</small>
                          <strong>{ec.title}</strong>
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          </div>

          {/* ═══ CHAPTER 06 — TASTE OF HAM NINH (Scroll-Driven Culinary Showcase) ═══ */}
          <div ref={registerTrack('ham-ninh-taste')} className="ei-track ei-track-ch06" data-ei-chapter="ham-ninh-taste">
            <section className="ei-sticky ei-ch06">
              <div className="ei-ch06-head">
                <span className="ei-eyebrow">{copy.ch06.eyebrow}</span>
                <h2>{copy.ch06.title}</h2>
                <p>{copy.ch06.lead}</p>
              </div>

              <div className="ei-food-path" role="tablist" aria-label={copy.ch06.title}>
                <div className="ei-food-line" aria-hidden="true">
                  <div className="ei-food-line-fill" />
                </div>
                {HAM_NINH_DISHES.map((d, idx) => (
                  <button
                    key={d.id}
                    type="button"
                    role="tab"
                    aria-selected={dishIdx === idx}
                    className={`ei-food-node ${dishIdx === idx ? 'is-active' : ''}`}
                    onClick={() => handleSelectDish(idx)}
                  >
                    <span className="ei-food-dot">{String(idx + 1).padStart(2, '0')}</span>
                    <span className="ei-food-node-label">{(d[locale] || d.ko).name}</span>
                  </button>
                ))}
              </div>

              <div className="ei-food-showcase">
                <div className="ei-food-media">
                  {HAM_NINH_DISHES.map((d, idx) => (
                    <img
                      key={d.id}
                      src={getPhuQuocMediaSrc(d.mediaKey)}
                      alt={(d[locale] || d.ko).name}
                      className={dishIdx === idx ? 'is-active' : ''}
                      style={{ objectPosition: d.objectPosition }}
                      loading="lazy"
                      decoding="async"
                    />
                  ))}
                  <span className={`ei-origin-pill ${activeDish.origin === 'phu-quoc' ? 'is-island' : ''}`}>
                    {activeDishCopy.originLabel}
                  </span>
                </div>

                <div className="ei-food-copy" aria-live="polite">
                  <span className="ei-food-sub">{activeDishCopy.sub}</span>
                  <h3>{activeDishCopy.name}</h3>
                  <p className="ei-food-story">{activeDishCopy.story}</p>
                  <dl className="ei-food-dl">
                    <div><dt>{copy.ch06.labels.ingredients}</dt><dd>{activeDishCopy.ingredients}</dd></div>
                    <div><dt>{copy.ch06.labels.flavor}</dt><dd>{activeDishCopy.flavor}</dd></div>
                    <div><dt>{copy.ch06.labels.method}</dt><dd>{activeDishCopy.method}</dd></div>
                    <div><dt>{copy.ch06.labels.enjoy}</dt><dd>{activeDishCopy.enjoy}</dd></div>
                  </dl>
                </div>
              </div>

              <div className="ei-food-origin-note">{copy.ch06.originNote}</div>
            </section>
          </div>

          {/* ═══ CHAPTER 07 — A QUIET GOODBYE ═══ */}
          <div ref={registerTrack('quiet-goodbye')} className="ei-track ei-track-ch07" data-ei-chapter="quiet-goodbye">
            <section className="ei-sticky ei-ch07">
              <div className="ei-ch07-media">
                <img
                  src={getPhuQuocMediaSrc(EAST_MEDIA_KEYS.quietGoodbye)}
                  alt={copy.ch07.title}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="ei-ch07-scrim" aria-hidden="true" />
              <EastCanvasLayer
                drawFn={drawCoastalMorningAtmosphere}
                progressRef={ch07ProgressRef}
                active={activeChapter === 'quiet-goodbye' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="ei-ch07-inner">
                <span className="ei-eyebrow">{copy.ch07.eyebrow}</span>
                <h2>
                  {copy.ch07.title.split('\n').map((line, i) => (
                    <React.Fragment key={line}>
                      {i > 0 ? <br /> : null}
                      {line}
                    </React.Fragment>
                  ))}
                </h2>
                <p>{copy.ch07.lead}</p>
                <div className="ei-ch07-actions">
                  <button type="button" className="ei-btn-primary" onClick={onReturnToMap}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>{copy.ch07.returnBtn}</span>
                  </button>
                  <Link
                    to={EAST_ISLAND_SERVICES_ROUTE}
                    className="ei-btn-secondary"
                    onClick={() => onExitToGateway?.()}
                  >
                    <span>{copy.ch07.servicesBtn}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <div className="ei-colophon">
                  <strong>{copy.ch07.colophonTitle}</strong>
                  {copy.ch07.colophon}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>

      {/* Also allow data-lenis-prevent on lightbox/gallery modals */}
      {galleryOpen ? (
        <div
          className="ei-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setGalleryOpen(false)}
        >
          <div className="ei-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ei-modal-img">
              <img
                src={getPhuQuocMediaSrc(SUOI_TRANH_GALLERY_KEYS[galleryIdx])}
                alt={copy.ch03.title}
              />
              <button
                type="button"
                className="ei-panel-close"
                aria-label={copy.ch03.closeGallery}
                onClick={() => setGalleryOpen(false)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="ei-modal-body">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3>{copy.ch03.title} ({galleryIdx + 1} / {SUOI_TRANH_GALLERY_KEYS.length})</h3>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button
                    type="button"
                    className="ei-panel-nav"
                    aria-label="Previous"
                    onClick={() => setGalleryIdx((i) => (i - 1 + SUOI_TRANH_GALLERY_KEYS.length) % SUOI_TRANH_GALLERY_KEYS.length)}
                  >
                    <ChevronLeft size={14} />
                  </button>
                  <button
                    type="button"
                    className="ei-panel-nav"
                    aria-label="Next"
                    onClick={() => setGalleryIdx((i) => (i + 1) % SUOI_TRANH_GALLERY_KEYS.length)}
                  >
                    <ChevronRight size={14} />
                  </button>
                </div>
              </div>
              <div className="ei-modal-thumbs">
                {SUOI_TRANH_GALLERY_KEYS.map((key, idx) => (
                  <button
                    key={key}
                    type="button"
                    className={galleryIdx === idx ? 'is-active' : ''}
                    onClick={() => setGalleryIdx(idx)}
                  >
                    <img src={getPhuQuocMediaSrc(key)} alt={`${copy.ch03.title} ${idx + 1}`} />
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {/* East Coast Journal Detail Modal */}
      {journalModalIdx !== null ? (
        <div
          className="ei-modal-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setJournalModalIdx(null)}
        >
          <div className="ei-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ei-modal-img">
              <img
                src={getPhuQuocMediaSrc(EAST_LIFE_ENTRIES[journalModalIdx].mediaKey)}
                alt={EAST_LIFE_ENTRIES[journalModalIdx][locale].title}
                style={{ objectPosition: EAST_LIFE_ENTRIES[journalModalIdx].objectPosition }}
              />
              <button
                type="button"
                className="ei-panel-close"
                aria-label={isKo ? '닫기' : 'Đóng'}
                onClick={() => setJournalModalIdx(null)}
              >
                <X size={16} />
              </button>
            </div>
            <div className="ei-modal-body">
              <span className="ei-panel-tag">
                {EAST_LIFE_ENTRIES[journalModalIdx][locale].num} · {EAST_LIFE_ENTRIES[journalModalIdx][locale].kicker}
              </span>
              <h3>{EAST_LIFE_ENTRIES[journalModalIdx][locale].title}</h3>
              <p>{EAST_LIFE_ENTRIES[journalModalIdx][locale].story}</p>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default EastIslandWorld;
