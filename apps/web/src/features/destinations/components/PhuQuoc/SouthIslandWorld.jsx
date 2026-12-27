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
  Camera,
  Moon,
  Sailboat,
  Sun,
  Sunrise,
  Waves,
} from 'lucide-react';
import { useRenderingTier } from '../../../../core/performance';
import { createManagedRafLoop } from '../../../../core/performance/AnimationLifecycleManager';
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  BAI_KHEM_THEMES,
  BAI_SAO_THEMES,
  CABLE_STOPS,
  HON_THOM_WORLD_ID,
  NIGHT_SCENES,
  PRISON_TIMELINE,
  SOUTH_CHAPTERS,
  SOUTH_COPY,
  SOUTH_DISHES,
  SOUTH_DISH_GROUPS,
  SOUTH_ISLAND_SERVICES_ROUTE,
  SOUTH_ISLAND_WORLD_ID,
  SOUTH_MEDIA,
  SUNSET_TOWN_SPOTS,
  SUN_DIAL_STAGES,
} from './southIsland.data';
import {
  drawKissBridgeSunsetWash,
  drawScrollFireworks,
  drawShorelineFoamShimmer,
  drawSouthDaylightOcean,
  drawStarlightSky,
} from './southIslandEngine';
import './SouthIslandWorld.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

function BaiSaoGlyph({ icon }) {
  if (icon === 'sun') return <Sun size={15} aria-hidden="true" />;
  if (icon === 'waves') return <Waves size={15} aria-hidden="true" />;
  if (icon === 'sail') return <Sailboat size={15} aria-hidden="true" />;
  return <Camera size={15} aria-hidden="true" />;
}

/** Managed Canvas 2D layer (0 offscreen work, 0 WebGL dependency) */
function SouthCanvasLayer({ drawFn, progressRef, active, maxDpr, density, isCompact }) {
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

  return <canvas ref={ref} className="si-canvas" aria-hidden="true" />;
}

/** Quadratic catenary point helper (SVG cable car & sun arc) */
function quadPoint(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

/**
 * WEB-PQ — SC05 / AREA 04 — SOUTH ISLAND (`nam-dao`)
 * Concept: FROM SUNLIGHT TO STARLIGHT (Từ nắng biển đến ánh sao / 햇살에서 별빛까지)
 * Lazy-loaded via React.lazy inside PhuQuocIslandUniverseScene.
 */
const SouthIslandWorld = ({
  locale = 'ko',
  phase,
  onReturnToMap,
  onSwitchWorld,
  onExitToGateway,
}) => {
  const copy = SOUTH_COPY[locale] || SOUTH_COPY.ko;
  const { reducedMotion, maxDpr, particleDensity } = useRenderingTier();

  const scrollerRef = useRef(null);
  const trackRefs = useRef({});
  const fillRef = useRef(null);
  const markerRef = useRef(null);
  const tasteFillRef = useRef(null);
  const tasteTrayRef = useRef(null);
  const tasteListRef = useRef(SOUTH_DISHES);
  const activeDishIdxRef = useRef(0);
  const ch01PRef = useRef(0.2);
  const ch02PRef = useRef(0.2);
  const ch07PRef = useRef(0.35);
  const ch08PRef = useRef(0.45);
  const cableDragRef = useRef(false);
  const dialDragRef = useRef(false);

  const [activeChapter, setActiveChapter] = useState('welcome');
  const [baiSaoIdx, setBaiSaoIdx] = useState(0);
  const [baiSaoDir, setBaiSaoDir] = useState(1);
  const baiSaoIdxRef = useRef(0);
  const [baiKhemIdx, setBaiKhemIdx] = useState(0);
  const [cableP, setCableP] = useState(0.08);
  const [townIdx, setTownIdx] = useState(0);
  const [sunP, setSunP] = useState(0.36);
  const [nightIdx, setNightIdx] = useState(0);
  const [dishGroup, setDishGroup] = useState('all');
  const [dishId, setDishId] = useState(SOUTH_DISHES[0].id);
  const [dishDir, setDishDir] = useState(1);
  const [tasteRevealed, setTasteRevealed] = useState(() => reducedMotion);
  const [isCompact, setIsCompact] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 820
  );

  // Trigger CH09 editorial entrance reveal smoothly as soon as Taste enters viewport
  useEffect(() => {
    if (reducedMotion) {
      setTasteRevealed(true);
      return undefined;
    }
    const target = trackRefs.current.taste;
    const root = scrollerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setTasteRevealed(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setTasteRevealed(true);
          io.disconnect();
        }
      },
      { root, threshold: 0.1 }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [reducedMotion]);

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

  const scrollToChapter = useCallback(
    (id, ratio = 0, instant = false) => {
      const scroller = scrollerRef.current;
      const el = trackRefs.current[id];
      if (!scroller || !el) return;
      setActiveChapter(id);
      recordWorldChapterProgress(SOUTH_ISLAND_WORLD_ID, id, 0);
      const sTop = scroller.getBoundingClientRect().top;
      const trackStart = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const maxOffset = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const top = Math.max(0, Math.round(trackStart + maxOffset * clamp01(ratio)));
      scroller.scrollTo({ top, behavior: instant || reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion]
  );

  // PQ04-05: Deterministic active-chapter resolver on scroll (prevents ScrollTrigger pin overlap bug like 06 -> 05)
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return undefined;
    let rafId = null;
    const syncActive = () => {
      rafId = null;
      const probe = scroller.getBoundingClientRect().top + 96;
      let current = SOUTH_CHAPTERS[0].id;
      for (const ch of SOUTH_CHAPTERS) {
        const el = trackRefs.current[ch.id];
        if (!el) continue;
        if (el.getBoundingClientRect().top <= probe) {
          current = ch.id;
        }
      }
      setActiveChapter((prev) => (prev === current ? prev : current));
      recordWorldChapterProgress(SOUTH_ISLAND_WORLD_ID, current, 0);
    };
    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncActive);
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      scroller.removeEventListener('scroll', onScroll);
    };
  }, []);

  // PQ04-07: Restore last viewed chapter when re-entering South Island in same session
  useEffect(() => {
    const saved = readPhuQuocSession().worldProgress?.[SOUTH_ISLAND_WORLD_ID]?.chapterId;
    if (!saved || saved === SOUTH_CHAPTERS[0].id) return undefined;
    const tid = window.setTimeout(() => {
      if (trackRefs.current[saved]) {
        scrollToChapter(saved, 0, true);
      }
    }, 120);
    return () => window.clearTimeout(tid);
  }, [scrollToChapter]);

  // Unified GSAP ScrollTrigger choreography (scrub: true — zero sluggish lag, zero wheel trap!)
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

      const bind = (id, onProgress) => {
        const el = trackRefs.current[id];
        if (!el) return;
        const isSticky = el.classList.contains('si-track');
        ScrollTrigger.create({
          scroller,
          trigger: el,
          start: 'top top',
          end: isSticky
            ? () => `+=${Math.max(1, el.offsetHeight - scroller.clientHeight)}`
            : 'bottom top',
          scrub: true,
          onEnter: (self) => { if (self.isActive) setActiveChapter(id); },
          onEnterBack: (self) => { if (self.isActive) setActiveChapter(id); },
          onUpdate: (self) => {
            if (self.isActive) setActiveChapter((prev) => (prev === id ? prev : id));
            onProgress?.(self.progress, el);
          },
        });
      };

      // CH01 — Aerial Cinematic Descent
      bind('welcome', (p, el) => {
        ch01PRef.current = p;
        el.style.setProperty('--si-c1-scale', (1.03 + p * 0.15).toFixed(4));
        el.style.setProperty('--si-c1-y', `${(-p * 3.5).toFixed(2)}%`);
        const mask = 100 - clamp01((p - 0.22) / 0.30) * 100;
        el.style.setProperty('--si-c1-mask', `${mask.toFixed(1)}%`);
        el.style.setProperty('--si-c1-ds', (0.94 + clamp01((p - 0.22) / 0.30) * 0.06).toFixed(3));
        el.style.setProperty('--si-c1-do', (p > 0.8 ? Math.max(0.2, 1 - (p - 0.8) / 0.2) : 1).toFixed(3));
        const co = clamp01((p - 0.44) / 0.20);
        el.style.setProperty('--si-c1-co', co.toFixed(3));
        el.style.setProperty('--si-c1-cy', `${(22 - co * 22).toFixed(1)}px`);
      });

      // CH02 — Bai Sao Interactive Shoreline (hold final state from p=0.84..1.00)
      bind('bai-sao', (p, el) => {
        const ap = clamp01(p / 0.84);
        ch02PRef.current = ap;
        el.style.setProperty('--si-c2-s', (1.03 + ap * 0.08).toFixed(3));
        el.style.setProperty('--si-c2-x', `${(-ap * 3).toFixed(2)}%`);
        const idx = Math.min(BAI_SAO_THEMES.length - 1, Math.floor(ap * BAI_SAO_THEMES.length));
        if (idx !== baiSaoIdxRef.current) {
          setBaiSaoDir(idx > baiSaoIdxRef.current ? 1 : -1);
          baiSaoIdxRef.current = idx;
          setBaiSaoIdx(idx);
        }
      });

      // CH03 — Bai Khem Expanding Luxury Gallery (hold final state from p=0.84..1.00)
      bind('bai-khem', (p, el) => {
        const ap = clamp01(p / 0.84);
        el.style.setProperty('--si-c3-exp', clamp01(ap / 0.65).toFixed(3));
        const idx = Math.min(BAI_KHEM_THEMES.length - 1, Math.floor(ap * BAI_KHEM_THEMES.length));
        setBaiKhemIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH04 — Solemn History Journal (active chapter tracking only; calm normal flow)
      bind('memory', null);

      // CH05 — Above the Ocean Cable Car Journey (hold final station from p=0.82..1.00)
      bind('cable-car', (p, el) => {
        const ap = clamp01(p / 0.82);
        if (!cableDragRef.current) setCableP(ap);
        el.style.setProperty('--si-c5-scale', (1.02 + ap * 0.08).toFixed(3));
      });

      // CH06 — Sunset Town Cinematic City Explorer (hold final spot from p=0.84..1.00)
      bind('sunset-town', (p, el) => {
        const ap = clamp01(p / 0.84);
        el.style.setProperty('--si-c6-pan', `${(-ap * 19).toFixed(2)}%`);
        el.style.setProperty('--si-c6-warm', (0.08 + ap * 0.24).toFixed(3));
        const idx = Math.min(SUNSET_TOWN_SPOTS.length - 1, Math.floor(ap * SUNSET_TOWN_SPOTS.length));
        setTownIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH07 — Kiss Bridge: Control the Sunset (FIXED camera geometry + hold blue hour from p=0.82..1.00!)
      bind('kiss-bridge', (p, el) => {
        const ap = clamp01(p / 0.82);
        ch07PRef.current = ap;
        if (!dialDragRef.current) setSunP(ap);
        el.style.setProperty('--si-c7-s', (1.01 + ap * 0.06).toFixed(4));
        const br = ap < 0.7 ? 1.08 - ap * 0.16 : 0.97 - (ap - 0.7) * 0.95;
        const sat = ap < 0.72 ? 1.0 + ap * 0.28 : 1.2 - (ap - 0.72) * 0.35;
        el.style.setProperty('--si-c7-br', br.toFixed(3));
        el.style.setProperty('--si-c7-sat', sat.toFixed(3));
      });

      // CH08 — Night Spectacular + Scroll-Driven Fireworks (hold finale from p=0.84..1.00)
      bind('night-show', (p) => {
        const ap = clamp01(p / 0.84);
        ch08PRef.current = ap;
        const idx = Math.min(NIGHT_SCENES.length - 1, Math.floor(ap * NIGHT_SCENES.length));
        setNightIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH09 — Culinary Editorial Table (Scroll-driven dish switching + hold finale from p=0.88..1.00)
      bind('taste', (p, el) => {
        setTasteRevealed((prev) => (prev ? prev : true));
        const list = tasteListRef.current || SOUTH_DISHES;
        const ap = clamp01(p / 0.88);
        if (tasteFillRef.current) {
          tasteFillRef.current.style.transform = `scaleX(${ap.toFixed(4)})`;
        }
        el.style.setProperty('--si-c9-p', ap.toFixed(4));
        if (list.length > 0) {
          const idx = Math.min(list.length - 1, Math.floor(ap * list.length));
          const nextDish = list[idx];
          if (nextDish && idx !== activeDishIdxRef.current) {
            setDishDir(idx > activeDishIdxRef.current ? 1 : -1);
            activeDishIdxRef.current = idx;
            setDishId(nextDish.id);
          }
        }
      });

      // CH10 — Quiet Night Farewell Zoom-Out
      bind('farewell', (p, el) => {
        el.style.setProperty('--si-c10-s', (1.12 - p * 0.12).toFixed(4));
      });
    }, scroller);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [reducedMotion]);

  // Interactive draggable cable-car handler (mapped strictly inside pinned hold range 0..0.82)
  const updateCableFromPointer = useCallback(
    (clientX, rect) => {
      const next = clamp01((clientX - rect.left) / Math.max(1, rect.width));
      setCableP(next);
      scrollToChapter('cable-car', next * 0.82, true);
    },
    [scrollToChapter]
  );

  // Interactive draggable Kiss Bridge Sun Dial (mapped strictly inside pinned hold range 0..0.82)
  const updateSunFromPointer = useCallback(
    (clientX, rect) => {
      const next = clamp01((clientX - rect.left) / Math.max(1, rect.width));
      setSunP(next);
      ch07PRef.current = next;
      scrollToChapter('kiss-bridge', next * 0.82, true);
    },
    [scrollToChapter]
  );

  const activeChapterMeta = SOUTH_CHAPTERS.find((c) => c.id === activeChapter) || SOUTH_CHAPTERS[0];
  const periodClass = `is-${activeChapterMeta.period}`;

  const activeCableStop = useMemo(() => {
    let best = 0;
    for (let i = 0; i < CABLE_STOPS.length; i += 1) {
      if (cableP >= CABLE_STOPS[i].at - 0.16) best = i;
    }
    return best;
  }, [cableP]);

  const activeSunStage = useMemo(() => {
    let best = 0;
    for (let i = 0; i < SUN_DIAL_STAGES.length; i += 1) {
      if (sunP >= SUN_DIAL_STAGES[i].at - 0.14) best = i;
    }
    return best;
  }, [sunP]);

  const filteredDishes = useMemo(
    () => (dishGroup === 'all' ? SOUTH_DISHES : SOUTH_DISHES.filter((d) => d.group === dishGroup)),
    [dishGroup]
  );
  const activeDishIdx = useMemo(() => {
    const idx = filteredDishes.findIndex((d) => d.id === dishId);
    return idx >= 0 ? idx : 0;
  }, [dishId, filteredDishes]);
  const activeDish = filteredDishes[activeDishIdx] || SOUTH_DISHES[0];
  const activeDishCopy = activeDish[locale] || activeDish.ko;

  // Keep refs in sync so ScrollTrigger reads latest filtered list without rebuilding triggers
  useEffect(() => {
    tasteListRef.current = filteredDishes;
    activeDishIdxRef.current = activeDishIdx;
    // On narrow horizontal-swipe tray, keep active dish centered without moving page scroll
    const tray = tasteTrayRef.current;
    if (tray && tray.scrollWidth > tray.clientWidth + 4) {
      const btn = tray.children[activeDishIdx];
      if (btn) {
        const targetLeft = btn.offsetLeft - (tray.clientWidth - btn.offsetWidth) / 2;
        tray.scrollTo({ left: Math.max(0, targetLeft), behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    }
  }, [filteredDishes, activeDishIdx, reducedMotion]);

  const selectDishByIndex = useCallback(
    (nextIdx, list = filteredDishes, syncScroll = true) => {
      if (!list.length) return;
      const safeIdx = ((nextIdx % list.length) + list.length) % list.length;
      const prevIdx = activeDishIdxRef.current;
      if (safeIdx !== prevIdx) {
        setDishDir(safeIdx > prevIdx ? 1 : -1);
      }
      activeDishIdxRef.current = safeIdx;
      setDishId(list[safeIdx].id);
      if (tasteFillRef.current) {
        tasteFillRef.current.style.transform = `scaleX(${((safeIdx + 0.5) / list.length).toFixed(4)})`;
      }
      if (syncScroll && !reducedMotion) {
        scrollToChapter('taste', ((safeIdx + 0.5) / list.length) * 0.88, true);
      }
    },
    [filteredDishes, reducedMotion, scrollToChapter]
  );

  const cablePos = quadPoint({ x: 30, y: 18 }, { x: 300, y: 54 }, { x: 570, y: 18 }, clamp01(cableP));
  const sunPos = quadPoint({ x: 24, y: 44 }, { x: 260, y: 4 }, { x: 496, y: 44 }, clamp01(sunP));

  const selectBaiSao = useCallback(
    (nextIdx) => {
      const len = BAI_SAO_THEMES.length;
      const safeIdx = ((nextIdx % len) + len) % len;
      if (safeIdx !== baiSaoIdxRef.current) {
        setBaiSaoDir(safeIdx > baiSaoIdxRef.current ? 1 : -1);
      }
      baiSaoIdxRef.current = safeIdx;
      setBaiSaoIdx(safeIdx);
      if (!reducedMotion) {
        scrollToChapter('bai-sao', ((safeIdx + 0.5) / len) * 0.84, true);
      }
    },
    [reducedMotion, scrollToChapter]
  );

  const activeBaiSao = BAI_SAO_THEMES[baiSaoIdx] || BAI_SAO_THEMES[0];
  const activeBaiSaoCopy = activeBaiSao[locale] || activeBaiSao.ko;
  const activeBaiKhem = BAI_KHEM_THEMES[baiKhemIdx] || BAI_KHEM_THEMES[0];
  const activeTown = SUNSET_TOWN_SPOTS[townIdx] || SUNSET_TOWN_SPOTS[0];
  const activeNight = NIGHT_SCENES[nightIdx] || NIGHT_SCENES[0];

  const transitionClass =
    phase === 'ENTERING_WORLD' ? 'is-entering' : phase === 'RETURNING_TO_MAP' ? 'is-returning' : '';

  return (
    <div
      className={`si-world ${transitionClass} ${reducedMotion ? 'is-reduced' : ''}`}
      data-world-id={SOUTH_ISLAND_WORLD_ID}
      data-world-motion="south-sunlight-starlight-v1"
      role="dialog"
      aria-modal="true"
      aria-label={`${copy.worldName} — ${copy.concept}`}
    >
      {/* Dynamic Daylight -> Sunset -> Starlight Topbar */}
      <MobileWorldNav
        worldId="nam-dao"
        worldTitle={copy.worldName}
        locale={locale}
        chapters={SOUTH_CHAPTERS.map((ch) => ({ id: ch.id, code: ch.code, label: ch[locale] || ch.ko }))}
        activeId={activeChapter}
        progress={Math.max(0, SOUTH_CHAPTERS.findIndex((c) => c.id === activeChapter)) / Math.max(1, SOUTH_CHAPTERS.length - 1)}
        onReturnToMap={onReturnToMap}
        onSelectChapter={(ch) => scrollToChapter(ch.id, 0.04, true)}
        onExitToGateway={onExitToGateway}
      />
      <header className={`si-topbar ${periodClass}`}>
        <button type="button" className="si-top-btn" onClick={onReturnToMap}>
          <ArrowLeft size={14} aria-hidden="true" />
          <span>{copy.backMap}</span>
        </button>

        <nav className="si-nav-center" aria-label={copy.worldName}>
          <div className="si-journey-rail" aria-hidden="true">
            <div ref={fillRef} className="si-journey-fill" style={{ transform: 'scaleX(0)' }} />
            <span ref={markerRef} className="si-journey-marker" style={{ left: '0%' }}>
              {activeChapterMeta.period === 'day' ? (
                <Sun size={11} />
              ) : activeChapterMeta.period === 'sunset' ? (
                <Sunrise size={11} />
              ) : (
                <Moon size={11} />
              )}
            </span>
          </div>
          <div className="si-chapter-links">
            {SOUTH_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={activeChapter === ch.id ? 'is-active' : ''}
                onClick={() => scrollToChapter(ch.id, ch.id === 'welcome' ? 0.45 : 0.08)}
              >
                <span className="si-chapter-code">{ch.code}</span>
                <span>{ch[locale]}</span>
              </button>
            ))}
          </div>
        </nav>

        <Link to={SOUTH_ISLAND_SERVICES_ROUTE} className="si-top-btn is-gold">
          <span>{copy.servicesCta}</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </Link>
      </header>

      <div ref={scrollerRef} className="si-scroller" data-lenis-prevent>
        <div>
          {/* ═══ CH01 — WELCOME TO THE SOUTH (Aerial Cinematic Descent) ═══ */}
          <div ref={registerTrack('welcome')} className="si-track si-track-ch01" data-si-chapter="welcome">
            <section className="si-sticky si-ch01">
              <div className="si-ch01-media">
                <img src={getPhuQuocMediaSrc(SOUTH_MEDIA.opening)} alt={copy.ch01.title} decoding="async" />
              </div>
              <div className="si-ch01-wash" aria-hidden="true" />
              <SouthCanvasLayer
                drawFn={drawSouthDaylightOcean}
                progressRef={ch01PRef}
                active={activeChapter === 'welcome' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="si-ch01-display" aria-hidden="true"><span>{copy.ch01.display}</span></div>
              <div className="si-ch01-copy">
                <span className="si-eyebrow">{copy.ch01.eyebrow}</span>
                <h1>{copy.ch01.title}</h1>
                <p>{copy.ch01.lead}</p>
                <span className="si-cue">{copy.ch01.cue} ↓</span>
              </div>
            </section>
          </div>

          {/* ═══ CH02 — BAI SAO (Interactive Shoreline, ZERO starfish!) ═══ */}
          <div ref={registerTrack('bai-sao')} className="si-track si-track-ch02" data-si-chapter="bai-sao">
            <section className="si-sticky si-ch02">
              <div className="si-ch02-bg">
                <img src={getPhuQuocMediaSrc(SOUTH_MEDIA.baiSaoShore)} alt={copy.ch02.title} loading="lazy" />
              </div>
              <div className="si-ch02-scrim" aria-hidden="true" />
              <SouthCanvasLayer
                drawFn={drawShorelineFoamShimmer}
                progressRef={ch02PRef}
                active={activeChapter === 'bai-sao' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="si-marker-layer">
                {BAI_SAO_THEMES.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={baiSaoIdx === idx}
                    className={`si-marker-btn ${baiSaoIdx === idx ? 'is-active' : ''}`}
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                    onClick={() => selectBaiSao(idx)}
                  >
                    <span className="si-marker-glyph"><BaiSaoGlyph icon={t.icon} /></span>
                    <span>{t[locale].short}</span>
                  </button>
                ))}
              </div>
              <div className="si-ch02-head">
                <span className="si-eyebrow">{copy.ch02.eyebrow}</span>
                <h2>{copy.ch02.title}</h2>
                <p>{copy.ch02.lead}</p>
              </div>
              <div className="si-ch02-strip">
                {BAI_SAO_THEMES.map((t, idx) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={baiSaoIdx === idx}
                    className={`si-pill ${baiSaoIdx === idx ? 'is-active' : ''}`}
                    onClick={() => selectBaiSao(idx)}
                  >
                    {t[locale].short}
                  </button>
                ))}
              </div>
              <article
                className={`si-ch02-panel ${baiSaoDir < 0 ? 'is-dir-prev' : 'is-dir-next'}`}
                aria-live="polite"
              >
                <div className="si-ch02-panel-img" key={`bs-img-${activeBaiSao.id}`}>
                  <img src={getPhuQuocMediaSrc(activeBaiSao.mediaKey)} alt={activeBaiSaoCopy.title} />
                  <span className="si-ch02-panel-badge">{activeBaiSaoCopy.badge}</span>
                  <span className="si-ch02-panel-counter">
                    {String(baiSaoIdx + 1).padStart(2, '0')} / {String(BAI_SAO_THEMES.length).padStart(2, '0')}
                  </span>
                </div>
                <div className="si-ch02-panel-body" key={`bs-body-${activeBaiSao.id}`}>
                  <h3>{activeBaiSaoCopy.title}</h3>
                  <p>{activeBaiSaoCopy.desc}</p>
                  <div className="si-ch02-meta">
                    <div>
                      <small>{locale === 'ko' ? '추천 시간' : 'Khung giờ đẹp'}</small>
                      <strong>{activeBaiSaoCopy.bestTime}</strong>
                    </div>
                    <div>
                      <small>{locale === 'ko' ? '추천 대상' : 'Phù hợp'}</small>
                      <strong>{activeBaiSaoCopy.bestFor}</strong>
                    </div>
                  </div>
                  {activeBaiSaoCopy.highlights?.length ? (
                    <ul className="si-ch02-highlights">
                      {activeBaiSaoCopy.highlights.map((item, i) => (
                        <li key={item} style={{ '--i': i }}>{item}</li>
                      ))}
                    </ul>
                  ) : null}
                  <div className="si-ch02-panel-tip">{activeBaiSaoCopy.tip}</div>
                  <div className="si-ch02-panel-footer">
                    <span className="si-ch02-season">{activeBaiSaoCopy.season}</span>
                    <div className="si-ch02-nav">
                      <button
                        type="button"
                        aria-label={locale === 'ko' ? '이전 테마' : 'Điểm trước'}
                        onClick={() => selectBaiSao(baiSaoIdx - 1)}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        aria-label={locale === 'ko' ? '다음 테마' : 'Điểm tiếp'}
                        onClick={() => selectBaiSao(baiSaoIdx + 1)}
                      >
                        →
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            </section>
          </div>

          {/* ═══ CH03 — BAI KHEM (Expanding Luxury Gallery) ═══ */}
          <div ref={registerTrack('bai-khem')} className="si-track si-track-ch03" data-si-chapter="bai-khem">
            <section className="si-sticky si-ch03">
              <div className="si-ch03-head">
                <span className="si-eyebrow">{copy.ch03.eyebrow}</span>
                <h2>{copy.ch03.title}</h2>
                <p>{copy.ch03.lead}</p>
              </div>
              <div className="si-khem-frame">
                {BAI_KHEM_THEMES.map((t, idx) => (
                  <img
                    key={t.id}
                    src={getPhuQuocMediaSrc(t.mediaKey)}
                    alt={t[locale].title}
                    className={baiKhemIdx === idx ? 'is-active' : ''}
                    loading="lazy"
                  />
                ))}
                <div className="si-khem-cap">
                  <span>{activeBaiKhem[locale].badge}</span>
                  <h3>{activeBaiKhem[locale].title}</h3>
                  <p>{activeBaiKhem[locale].desc}</p>
                  <div className="si-khem-access">{activeBaiKhem[locale].access}</div>
                </div>
              </div>
              <div className="si-khem-tabs">
                {BAI_KHEM_THEMES.map((t, idx) => (
                  <button key={t.id} type="button" className={`si-khem-tab ${baiKhemIdx === idx ? 'is-active' : ''}`} onClick={() => setBaiKhemIdx(idx)}>
                    {t[locale].badge}
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* ═══ CH04 — MEMORY OF THE ISLAND (Solemn History Journal, ZERO Sales CTA!) ═══ */}
          <section ref={registerTrack('memory')} className="si-ch04-journal" data-si-chapter="memory">
            <div className="si-journal-head">
              <span className="si-eyebrow">{copy.ch04.eyebrow}</span>
              <h2>{copy.ch04.title}</h2>
              <p>{copy.ch04.lead}</p>
            </div>
            <div className="si-timeline">
              {PRISON_TIMELINE.map((item) => (
                <article key={item.year} className="si-tl-item">
                  <div className="si-tl-copy">
                    <span className="si-tl-year">{item.year}</span>
                    <h3>{item[locale].title}</h3>
                    <p>{item[locale].body}</p>
                  </div>
                  <div className="si-tl-photo">
                    <img src={getPhuQuocMediaSrc(item.mediaKey)} alt={item[locale].title} loading="lazy" />
                  </div>
                </article>
              ))}
            </div>
            <div className="si-etiquette">
              <h4>{copy.ch04.etiquetteTitle}</h4>
              <ul>
                {copy.ch04.etiquette.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </div>
          </section>

          {/* ═══ CH05 — ABOVE THE OCEAN (Scroll-Driven + Draggable Cable Car!) ═══ */}
          <div ref={registerTrack('cable-car')} className="si-track si-track-ch05" data-si-chapter="cable-car">
            <section className="si-sticky si-ch05">
              <div className="si-cable-bg">
                {CABLE_STOPS.map((st, idx) => (
                  <img
                    key={st.id}
                    src={getPhuQuocMediaSrc(st.mediaKey)}
                    alt={st[locale].title}
                    className={activeCableStop === idx ? 'is-active' : ''}
                    loading="lazy"
                  />
                ))}
              </div>
              <div className="si-cable-scrim" aria-hidden="true" />
              <div className="si-cable-overlay">
                <div className="si-cable-head">
                  <span className="si-eyebrow">{copy.ch05.eyebrow}</span>
                  <h2>{copy.ch05.title}</h2>
                  <p>{copy.ch05.lead}</p>
                </div>

                <div className="si-cable-hud">
                  <div className="si-cable-info">
                    <div>
                      <h3>{CABLE_STOPS[activeCableStop][locale].title}</h3>
                      <p>{CABLE_STOPS[activeCableStop][locale].desc}</p>
                    </div>
                    {activeCableStop === CABLE_STOPS.length - 1 ? (
                      <div className="si-cable-actions">
                        {onSwitchWorld ? (
                          <button type="button" className="si-btn-primary" onClick={() => onSwitchWorld(HON_THOM_WORLD_ID)}>
                            <span>{copy.ch05.honThomBtn}</span>
                            <ArrowUpRight size={15} />
                          </button>
                        ) : null}
                        <button type="button" className="si-btn-secondary" onClick={() => scrollToChapter('sunset-town', 0.08)}>
                          {copy.ch05.continueBtn}
                        </button>
                      </div>
                    ) : null}
                  </div>

                  {/* Interactive SVG Catenary Wire + Gondola Cabin */}
                  <div
                    className="si-wire-wrap"
                    role="slider"
                    tabIndex={0}
                    aria-label={copy.ch05.title}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(cableP * 100)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                        const next = clamp01(cableP + 0.08);
                        setCableP(next);
                        scrollToChapter('cable-car', next * 0.82, true);
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                        const next = clamp01(cableP - 0.08);
                        setCableP(next);
                        scrollToChapter('cable-car', next * 0.82, true);
                      }
                    }}
                    onPointerDown={(e) => {
                      cableDragRef.current = true;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      updateCableFromPointer(e.clientX, e.currentTarget.getBoundingClientRect());
                    }}
                    onPointerMove={(e) => {
                      if (!cableDragRef.current) return;
                      updateCableFromPointer(e.clientX, e.currentTarget.getBoundingClientRect());
                    }}
                    onPointerUp={() => { cableDragRef.current = false; }}
                    onPointerCancel={() => { cableDragRef.current = false; }}
                  >
                    <svg className="si-wire-svg" viewBox="0 0 600 64" preserveAspectRatio="none">
                      <path d="M30 18 Q300 54 570 18" stroke="rgba(250,249,244,0.34)" strokeWidth="2.5" fill="none" />
                      <path d="M30 18 Q300 54 570 18" stroke="#e7cca0" strokeWidth="1.2" strokeDasharray="6 5" fill="none" />
                      {/* Pylons */}
                      <line x1="30" y1="18" x2="30" y2="56" stroke="rgba(250,249,244,0.55)" strokeWidth="3" />
                      <line x1="570" y1="18" x2="570" y2="56" stroke="rgba(250,249,244,0.55)" strokeWidth="3" />
                      {/* Illustrated moving Gondola Cabin */}
                      <g transform={`translate(${cablePos.x}, ${cablePos.y})`}>
                        <line x1="0" y1="0" x2="0" y2="11" stroke="#f6e3be" strokeWidth="2" />
                        <rect x="-13" y="10" width="26" height="16" rx="5" fill="#e7bb72" stroke="#082436" strokeWidth="1.5" />
                        <rect x="-9" y="13" width="8" height="7" rx="1.5" fill="#173467" opacity="0.88" />
                        <rect x="1" y="13" width="8" height="7" rx="1.5" fill="#173467" opacity="0.88" />
                      </g>
                    </svg>
                  </div>
                  <div className="si-stops-row">
                    {CABLE_STOPS.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`si-stop-btn ${activeCableStop === idx ? 'is-active' : ''}`}
                        onClick={() => {
                          setCableP(st.at);
                          scrollToChapter('cable-car', st.at * 0.82, true);
                        }}
                      >
                        {st[locale].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ CH06 — SUNSET TOWN (Cinematic City Explorer) ═══ */}
          <div ref={registerTrack('sunset-town')} className="si-track si-track-ch06" data-si-chapter="sunset-town">
            <section className="si-sticky si-ch06">
              <div className="si-town-pano">
                <img src={getPhuQuocMediaSrc(SOUTH_MEDIA.sunsetTownDay)} alt={copy.ch06.title} loading="lazy" />
              </div>
              <div className="si-town-golden" aria-hidden="true" />
              <div className="si-ch06-head">
                <span className="si-eyebrow">{copy.ch06.eyebrow}</span>
                <h2>{copy.ch06.title}</h2>
                <p>{copy.ch06.lead}</p>
              </div>
              <div className="si-town-strip">
                {SUNSET_TOWN_SPOTS.map((s, idx) => (
                  <button key={s.id} type="button" className={`si-pill ${townIdx === idx ? 'is-active' : ''}`} onClick={() => setTownIdx(idx)}>
                    {s[locale].name}
                  </button>
                ))}
              </div>
              <article className="si-town-card" aria-live="polite">
                <div className="si-town-card-img">
                  <img src={getPhuQuocMediaSrc(activeTown.mediaKey)} alt={activeTown[locale].name} />
                </div>
                <div className="si-town-card-body">
                  <span>{activeTown[locale].tag}</span>
                  <h3>{activeTown[locale].name}</h3>
                  <p>{activeTown[locale].desc}</p>
                  <div className="si-town-tip">{activeTown[locale].tip}</div>
                </div>
              </article>
            </section>
          </div>

          {/* ═══ CH07 — KISS BRIDGE: CONTROL THE SUNSET (Fixed Camera + Sun Dial!) ═══ */}
          <div ref={registerTrack('kiss-bridge')} className="si-track si-track-ch07" data-si-chapter="kiss-bridge">
            <section className="si-sticky si-ch07">
              <div className="si-bridge-fixed">
                <img src={getPhuQuocMediaSrc(SOUTH_MEDIA.kissBridgeGold)} alt={copy.ch07.title} loading="lazy" />
              </div>
              <SouthCanvasLayer
                drawFn={drawKissBridgeSunsetWash}
                progressRef={ch07PRef}
                active={activeChapter === 'kiss-bridge' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="si-ch07-overlay">
                <div className="si-ch07-head">
                  <span className="si-eyebrow">{copy.ch07.eyebrow}</span>
                  <h2>{copy.ch07.title}</h2>
                  <p>{copy.ch07.lead}</p>
                </div>

                <div className="si-sundial-bar">
                  <div
                    className="si-sundial-wrap"
                    role="slider"
                    tabIndex={0}
                    aria-label={copy.ch07.title}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(sunP * 100)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
                        const n = clamp01(sunP + 0.08);
                        setSunP(n);
                        ch07PRef.current = n;
                        scrollToChapter('kiss-bridge', n * 0.82, true);
                      } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
                        const n = clamp01(sunP - 0.08);
                        setSunP(n);
                        ch07PRef.current = n;
                        scrollToChapter('kiss-bridge', n * 0.82, true);
                      }
                    }}
                    onPointerDown={(e) => {
                      dialDragRef.current = true;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      updateSunFromPointer(e.clientX, e.currentTarget.getBoundingClientRect());
                    }}
                    onPointerMove={(e) => {
                      if (!dialDragRef.current) return;
                      updateSunFromPointer(e.clientX, e.currentTarget.getBoundingClientRect());
                    }}
                    onPointerUp={() => { dialDragRef.current = false; }}
                    onPointerCancel={() => { dialDragRef.current = false; }}
                  >
                    <svg viewBox="0 0 520 54" width="100%" height="54" preserveAspectRatio="none">
                      <path d="M24 44 Q260 4 496 44" stroke="rgba(248,234,213,0.34)" strokeWidth="2" strokeDasharray="5 5" fill="none" />
                      <circle cx={sunPos.x} cy={sunPos.y} r="9" fill={sunP > 0.78 ? '#e7bb72' : '#ffae52'} stroke="#fff6df" strokeWidth="2" />
                    </svg>
                  </div>
                  <div className="si-sundial-labels">
                    {SUN_DIAL_STAGES.map((st, idx) => (
                      <button
                        key={st.id}
                        type="button"
                        className={`si-dial-btn ${activeSunStage === idx ? 'is-active' : ''}`}
                        onClick={() => {
                          setSunP(st.at);
                          ch07PRef.current = st.at;
                          scrollToChapter('kiss-bridge', st.at * 0.82, true);
                        }}
                      >
                        {st[locale]}
                      </button>
                    ))}
                  </div>
                  <div className="si-dial-hint">{copy.ch07.dialHint}</div>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ CH08 — NIGHT SPECTACULAR (Scroll-Driven Fireworks Canvas!) ═══ */}
          <div ref={registerTrack('night-show')} className="si-track si-track-ch08" data-si-chapter="night-show">
            <section className="si-sticky si-ch08">
              <div className="si-night-bg">
                {NIGHT_SCENES.map((ns, idx) => (
                  <img key={ns.id} src={getPhuQuocMediaSrc(ns.mediaKey)} alt={ns[locale].title} className={nightIdx === idx ? 'is-active' : ''} loading="lazy" />
                ))}
              </div>
              <div className="si-night-scrim" aria-hidden="true" />
              <SouthCanvasLayer
                drawFn={drawScrollFireworks}
                progressRef={ch08PRef}
                active={activeChapter === 'night-show' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="si-ch08-overlay">
                <div className="si-ch08-head">
                  <span className="si-eyebrow">{copy.ch08.eyebrow}</span>
                  <h2>{copy.ch08.title}</h2>
                  <p>{copy.ch08.lead}</p>
                </div>
                <div className="si-night-card" aria-live="polite">
                  <div className="si-night-tabs">
                    {NIGHT_SCENES.map((ns, idx) => (
                      <button
                        key={ns.id}
                        type="button"
                        className={`si-pill ${nightIdx === idx ? 'is-active' : ''}`}
                        onClick={() => {
                          setNightIdx(idx);
                          scrollToChapter('night-show', ((idx + 0.5) / NIGHT_SCENES.length) * 0.84, true);
                        }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </button>
                    ))}
                  </div>
                  <span className="si-eyebrow">{activeNight[locale].kicker}</span>
                  <h3>{activeNight[locale].title}</h3>
                  <p>{activeNight[locale].body}</p>
                </div>
              </div>
            </section>
          </div>

          {/* ═══ CH09 — TASTE OF THE SOUTH (Pinned Scroll-Driven Dish Showcase + Hold Finale) ═══ */}
          <div ref={registerTrack('taste')} className="si-track si-track-ch09" data-si-chapter="taste">
            <section className={`si-sticky si-ch09${tasteRevealed ? ' is-revealed' : ''}`}>
              <div className="si-ch09-head">
                <span className="si-eyebrow">{copy.ch09.eyebrow}</span>
                <h2>{copy.ch09.title}</h2>
                <p>{copy.ch09.lead}</p>
              </div>
              <div className="si-dish-filters" role="tablist">
                {SOUTH_DISH_GROUPS.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    role="tab"
                    aria-selected={dishGroup === g.id}
                    className={`si-filter-btn ${dishGroup === g.id ? 'is-active' : ''}`}
                    onClick={() => {
                      const nextList = g.id === 'all' ? SOUTH_DISHES : SOUTH_DISHES.filter((d) => d.group === g.id);
                      setDishGroup(g.id);
                      tasteListRef.current = nextList;
                      if (nextList.length) {
                        selectDishByIndex(0, nextList, true);
                      }
                    }}
                  >
                    {g[locale]}
                  </button>
                ))}
              </div>
              <div className="si-taste-progress-wrap" aria-hidden="true">
                <div className="si-taste-progress-rail">
                  <div
                    ref={tasteFillRef}
                    className="si-taste-progress-fill"
                    style={{ transform: `scaleX(${((activeDishIdx + 0.5) / Math.max(1, filteredDishes.length)).toFixed(4)})` }}
                  />
                </div>
                <span className="si-taste-scroll-hint">
                  {locale === 'ko' ? '스크롤하거나 아래 요리를 눌러 이동' : 'Cuộn xuống hoặc chạm từng món để chuyển'}
                </span>
              </div>
              <div className="si-dining-grid">
                <article
                  className={`si-plate-focus ${dishDir < 0 ? 'is-dir-prev' : 'is-dir-next'}`}
                  aria-live="polite"
                >
                  <div className="si-plate-img" key={`img-${activeDish.id}`}>
                    <img src={getPhuQuocMediaSrc(activeDish.mediaKey)} alt={activeDishCopy.name} />
                    <span className="si-plate-origin">{activeDishCopy.origin}</span>
                  </div>
                  <div className="si-plate-body" key={`body-${activeDish.id}`}>
                    <div className="si-plate-head">
                      <div>
                        <h3>{activeDishCopy.name}</h3>
                        {activeDishCopy.viName && activeDishCopy.viName !== activeDishCopy.name ? (
                          <span className="si-plate-sub">{activeDishCopy.viName}</span>
                        ) : null}
                      </div>
                      <span className="si-plate-counter">
                        {String(activeDishIdx + 1).padStart(2, '0')}
                        {' / '}
                        {String(filteredDishes.length).padStart(2, '0')}
                      </span>
                    </div>
                    <dl className="si-plate-dl">
                      <div style={{ '--i': 0 }}><dt>{copy.ch09.labels.ingredients}</dt><dd>{activeDishCopy.ingredients}</dd></div>
                      <div style={{ '--i': 1 }}><dt>{copy.ch09.labels.flavor}</dt><dd>{activeDishCopy.flavor}</dd></div>
                      <div style={{ '--i': 2 }}><dt>{copy.ch09.labels.method}</dt><dd>{activeDishCopy.method}</dd></div>
                      <div style={{ '--i': 3 }}><dt>{copy.ch09.labels.enjoy}</dt><dd>{activeDishCopy.enjoy}</dd></div>
                      <div style={{ '--i': 4 }}><dt>{copy.ch09.labels.krNote}</dt><dd>{activeDishCopy.krNote}</dd></div>
                      <div style={{ '--i': 5 }}><dt>{copy.ch09.labels.allergy}</dt><dd>{activeDishCopy.allergy}</dd></div>
                    </dl>
                    <div className="si-plate-nav">
                      <button
                        type="button"
                        onClick={() => selectDishByIndex(activeDishIdx - 1, filteredDishes, true)}
                      >
                        ← {locale === 'ko' ? '이전' : 'Trước'}
                      </button>
                      <button
                        type="button"
                        onClick={() => selectDishByIndex(activeDishIdx + 1, filteredDishes, true)}
                      >
                        {locale === 'ko' ? '다음' : 'Tiếp'} →
                      </button>
                    </div>
                  </div>
                </article>

                <div ref={tasteTrayRef} className="si-dish-tray" key={`tray-${dishGroup}`}>
                  {filteredDishes.map((d, idx) => (
                    <button
                      key={d.id}
                      type="button"
                      style={{ '--i': idx }}
                      className={`si-tray-item ${activeDish.id === d.id ? 'is-active' : ''}`}
                      onClick={() => selectDishByIndex(idx, filteredDishes, true)}
                    >
                      <img src={getPhuQuocMediaSrc(d.mediaKey)} alt={d[locale].name} decoding="async" />
                      <div>
                        <small>{d[locale].origin}</small>
                        <strong>{d[locale].name}</strong>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ═══ CH10 — THE NIGHT TO REMEMBER (Starlight Return to Map) ═══ */}
          <div ref={registerTrack('farewell')} className="si-track si-track-ch10" data-si-chapter="farewell">
            <section className="si-sticky si-ch10">
              <div className="si-ch10-bg">
                <img src={getPhuQuocMediaSrc(SOUTH_MEDIA.kissBridgeTwilight)} alt={copy.ch10.title} loading="lazy" />
              </div>
              <div className="si-ch10-scrim" aria-hidden="true" />
              <SouthCanvasLayer
                drawFn={drawStarlightSky}
                progressRef={ch08PRef}
                active={activeChapter === 'farewell' && !reducedMotion}
                maxDpr={maxDpr}
                density={particleDensity}
                isCompact={isCompact}
              />
              <div className="si-ch10-inner">
                <span className="si-eyebrow">{copy.ch10.eyebrow}</span>
                <h2>
                  {copy.ch10.title.split('\n').map((l, i) => (
                    <React.Fragment key={l}>{i > 0 ? <br /> : null}{l}</React.Fragment>
                  ))}
                </h2>
                <p>{copy.ch10.lead}</p>
                <div className="si-ch10-actions">
                  <button type="button" className="si-btn-primary" onClick={onReturnToMap}>
                    <ArrowLeft size={16} aria-hidden="true" />
                    <span>{copy.ch10.returnBtn}</span>
                  </button>
                  <Link to={SOUTH_ISLAND_SERVICES_ROUTE} className="si-btn-secondary" onClick={() => onExitToGateway?.()}>
                    <span>{copy.ch10.servicesBtn}</span>
                    <ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
                <div className="si-colophon">
                  <strong>{copy.ch10.colophonTitle}</strong>
                  {copy.ch10.colophon}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SouthIslandWorld;
