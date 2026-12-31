import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recordWorldChapterProgress } from './phuQuocSessionState';
import MobileWorldNav from './mobile/MobileWorldNav';
import IslandSignatureIntro from './signatureIntro/IslandSignatureIntro';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Anchor,
  ArrowLeft,
  ArrowUpRight,
  Camera,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Compass,
  MoveVertical,
  Sun,
  Utensils,
  Waves,
  X,
} from 'lucide-react';
import { useRenderingTier } from '../../../../core/performance';
import { createManagedRafLoop } from '../../../../core/performance/AnimationLifecycleManager';
import { getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  GAM_GHI_DISCOVERY,
  MAY_RUT_SPOTS,
  MONG_TAY_SPOTS,
  OCEAN_ACTIVITIES,
  PARADISE_GALLERY,
  SEA_DISHES,
  THREE_ISLANDS_CHAPTERS,
  THREE_ISLANDS_COPY,
  THREE_ISLANDS_DATA,
  THREE_ISLANDS_SERVICES_ROUTE,
  THREE_ISLANDS_WORLD_ID,
  computeThreeIslandsLayout,
} from './threeIslands.data';
import {
  drawCoralLightRays,
  drawIslandOceanShimmer,
  drawShoreFoamRipples,
} from './threeIslandsEngine';
import './ThreeIslandsWorld.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);

const ActivityIcon = ({ id }) => {
  if (id === 'canoe') return <Compass size={12} />;
  if (id === 'swim') return <Waves size={12} />;
  if (id === 'snorkel') return <Anchor size={12} />;
  if (id === 'rest') return <Sun size={12} />;
  if (id === 'seafood') return <Utensils size={12} />;
  return <Camera size={12} />;
};

const OceanCanvas = ({ drawFn, progressRef, active, maxDpr, density }) => {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !active) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr || 1.5);
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize, { passive: true });
    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: active,
      onFrame: (timeMs) => {
        const r = canvas.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) return;
        drawFn(ctx, r.width, r.height, timeMs / 1000, progressRef?.current ?? 0, { density });
      },
    });
    loop.start();
    return () => {
      window.removeEventListener('resize', resize);
      loop.destroy();
    };
  }, [active, density, drawFn, maxDpr, progressRef]);
  return <canvas ref={ref} className="ti-canvas" aria-hidden="true" />;
};

const ThreeIslandsWorld = ({
  locale = 'ko',
  phase,
  initialSection = null,
  onReturnToMap,
  onExitToGateway,
}) => {
  const copy = THREE_ISLANDS_COPY[locale] || THREE_ISLANDS_COPY.ko;
  const { reducedMotion, maxDpr, particleDensity } = useRenderingTier();

  const scrollerRef = useRef(null);
  const gamGhiTabsRef = useRef(null);
  const trackRefs = useRef({});
  const panelRefs = useRef([]);
  const canoeWakeRef = useRef(null);
  const canoeMarkerRef = useRef(null);
  const endRouteRef = useRef(null);
  const ch01PRef = useRef(0.1);
  const ch03PRef = useRef(0.2);
  const ch04PRef = useRef(0.4);
  const waterDragRef = useRef(false);
  const canoeDragRef = useRef(false);
  const manualHoverRef = useRef(null);

  const [activeChapter, setActiveChapter] = useState('set-sail');
  const [galleryActiveIdx, setGalleryActiveIdx] = useState(-1);
  const [showIntro, setShowIntro] = useState(true);
  const [mongTayIdx, setMongTayIdx] = useState(0);
  const [gamGhiIdx, setGamGhiIdx] = useState(0);
  const [gamGhiSheetOpen, setGamGhiSheetOpen] = useState(false);
  const [waterPct, setWaterPct] = useState(50);
  const [mayRutIdx, setMayRutIdx] = useState(0);
  const [activityIdx, setActivityIdx] = useState(0);
  const [dishIdx, setDishIdx] = useState(0);
  const [mosaicRevealed, setMosaicRevealed] = useState(() => reducedMotion);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const registerTrack = (id) => (el) => {
    trackRefs.current[id] = el;
  };

  const applyPanelWeights = useCallback((weights) => {
    weights.forEach((w, i) => {
      const el = panelRefs.current[i];
      if (el) el.style.setProperty('--ti-w', `${w}%`);
    });
  }, []);

  const scrollToChapter = useCallback(
    (id, ratio = 0, instant = false) => {
      const scroller = scrollerRef.current;
      const el = trackRefs.current[id];
      if (!scroller || !el) return;
      const sTop = scroller.getBoundingClientRect().top;
      const start = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const maxOff = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const top = Math.max(0, Math.round(start + maxOff * clamp01(ratio)));
      scroller.scrollTo({ top, behavior: instant || reducedMotion ? 'auto' : 'smooth' });
      setActiveChapter(id);
      recordWorldChapterProgress(THREE_ISLANDS_WORLD_ID, id, 0);
    },
    [reducedMotion]
  );

  // PQ04-07: Persist last viewed chapter inside Three Islands
  useEffect(() => {
    if (activeChapter) recordWorldChapterProgress(THREE_ISLANDS_WORLD_ID, activeChapter, 0);
  }, [activeChapter]);

  const jumpToIslandChapter = useCallback(
    (islandId) => {
      if (islandId === 'hon-mong-tay') scrollToChapter('mong-tay', 0.35);
      else if (islandId === 'hon-gam-ghi') scrollToChapter('gam-ghi', 0.45);
      else if (islandId === 'hon-may-rut') scrollToChapter('may-rut', 0.3);
    },
    [scrollToChapter]
  );

  // Focus matching island when arriving from a legacy alias (`hon-mong-tay`, `hon-gam-ghi`, `hon-may-rut`); otherwise start at top
  useEffect(() => {
    if (initialSection) {
      const t = window.setTimeout(() => jumpToIslandChapter(initialSection), 200);
      return () => window.clearTimeout(t);
    }
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    return undefined;
  }, [initialSection, jumpToIslandChapter]);

  // CH07 mosaic reveal via IntersectionObserver
  useEffect(() => {
    if (reducedMotion) {
      setMosaicRevealed(true);
      return undefined;
    }
    const target = trackRefs.current.capture;
    const root = scrollerRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') {
      setMosaicRevealed(true);
      return undefined;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setMosaicRevealed(true);
          io.disconnect();
        }
      },
      { root, threshold: 0.1 }
    );
    io.observe(target);
    return () => io.disconnect();
  }, [reducedMotion]);

  // Unified GSAP ScrollTrigger choreography (exact +=(offsetHeight - clientHeight) + hold buffers!)
  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || reducedMotion) return undefined;

    const wakeLen = canoeWakeRef.current?.getTotalLength?.() || 820;
    if (canoeWakeRef.current) {
      canoeWakeRef.current.style.strokeDasharray = `${wakeLen}`;
      canoeWakeRef.current.style.strokeDashoffset = `${wakeLen}`;
    }
    const endLen = endRouteRef.current?.getTotalLength?.() || 560;
    if (endRouteRef.current) {
      endRouteRef.current.style.strokeDasharray = `${endLen}`;
      endRouteRef.current.style.strokeDashoffset = `${endLen}`;
    }

    const ctx = gsap.context(() => {
      // Master Signature Canoe Navigation progress (0..1)
      ScrollTrigger.create({
        scroller,
        start: 0,
        end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
        scrub: true,
        onUpdate: (self) => {
          const p = clamp01(self.progress);
          if (canoeWakeRef.current) {
            canoeWakeRef.current.style.strokeDashoffset = `${(wakeLen * (1 - p)).toFixed(1)}`;
          }
          if (canoeMarkerRef.current) {
            canoeMarkerRef.current.style.left = `${(2 + p * 96).toFixed(2)}%`;
          }
        },
      });

      const bind = (id, onProgress) => {
        const el = trackRefs.current[id];
        if (!el) return;
        const isSticky = el.classList.contains('ti-track');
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

      // CH01 — Let's Set Sail (0–20 clean sea · 20–45 canoe · 45–70 speed up · 70–100 aerial title)
      bind('set-sail', (p, el) => {
        ch01PRef.current = p;
        const boatO = clamp01((p - 0.14) / 0.24);
        const speedP = clamp01((p - 0.20) / 0.58);
        el.style.setProperty('--ti-c1-sea-s', (1.08 + p * 0.08).toFixed(3));
        el.style.setProperty('--ti-c1-sea-y', `${(-p * 3).toFixed(2)}%`);
        el.style.setProperty('--ti-c1-boat-o', boatO.toFixed(3));
        el.style.setProperty('--ti-c1-boat-x', `${(-2 + speedP * 4).toFixed(2)}%`);
        el.style.setProperty('--ti-c1-boat-y', `${(2 - speedP * 3).toFixed(2)}%`);
        el.style.setProperty('--ti-c1-boat-s', (1.16 - speedP * 0.05).toFixed(3));
        el.style.setProperty('--ti-c1-wake-o', clamp01((p - 0.25) / 0.3).toFixed(3));
        const mask = 100 - clamp01((p - 0.54) / 0.24) * 100;
        el.style.setProperty('--ti-c1-mask', `${mask.toFixed(1)}%`);
        el.style.setProperty('--ti-c1-ds', (0.94 + clamp01((p - 0.54) / 0.24) * 0.06).toFixed(3));
      });

      // CH02 — Three Islands Expanding Gallery (preserves exact 0-15/15-35/35-55/55-75/75-90/90-100!)
      bind('overview', (p) => {
        if (manualHoverRef.current !== null) return;
        const layout = computeThreeIslandsLayout(p);
        applyPanelWeights(layout.weights);
        setGalleryActiveIdx((prev) => (prev === layout.activeIdx ? prev : layout.activeIdx));
        setShowIntro((prev) => (prev === (p < 0.16) ? prev : p < 0.16));
      });

      // CH03 — Hòn Móng Tay: 5-Screen Cinematic Story Sequence (4 full-bleed photos + 1 Pearl Sand guide)
      bind('mong-tay', (p, el) => {
        const beatTotal = MONG_TAY_SPOTS.length + 1;
        const idx = Math.min(beatTotal - 1, Math.floor(clamp01(p / 0.96) * beatTotal));
        const localP = clamp01(p * beatTotal - Math.min(MONG_TAY_SPOTS.length - 1, idx));
        ch03PRef.current = clamp01(p / 0.80);
        el.style.setProperty('--ti-c3-s', (1.08 - localP * 0.06).toFixed(3));
        el.style.setProperty('--ti-c3-y', `${(-1.5 + localP * 1.5).toFixed(2)}%`);
        setMongTayIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH04 — Hòn Gầm Ghì: 6-Screen Underwater Story (Screen 4.1 interactive waterline + 4 full-bleed coral stories + 1 Pearl Sand guide)
      bind('gam-ghi', (p, el) => {
        const beatTotal = GAM_GHI_DISCOVERY.length + 1; // 0..4 photos (0 = interactive waterline), 5 = guide
        const idx = Math.min(beatTotal - 1, Math.floor(clamp01(p / 0.96) * beatTotal));
        ch04PRef.current = clamp01(p / 0.84);
        if (!waterDragRef.current && idx === 0) {
          const sp = clamp01(p * beatTotal);
          const isMob = typeof window !== 'undefined' && window.innerWidth <= 767;
          const minY = isMob ? 30 : 20;
          const maxY = isMob ? 72 : 76;
          const wy = maxY - sp * (maxY - minY);
          el.style.setProperty('--ti-water-y', `${wy.toFixed(1)}%`);
          setWaterPct(Math.round(wy));
        }
        const localP = clamp01(p * beatTotal - Math.min(GAM_GHI_DISCOVERY.length - 1, idx));
        el.style.setProperty('--ti-c4-s', (1.06 + localP * 0.04).toFixed(3));
        el.style.setProperty('--ti-c4-x', `${(-localP * 2.2).toFixed(2)}%`);
        setGamGhiIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH05 — Hòn Mây Rút: 5-Screen Cinematic Story Sequence (4 full-bleed photos + 1 Pearl Sand guide)
      bind('may-rut', (p, el) => {
        const beatTotal = MAY_RUT_SPOTS.length + 1; // 4 photo screens + 1 guide screen
        const idx = Math.min(beatTotal - 1, Math.floor(clamp01(p / 0.96) * beatTotal));
        const localP = clamp01(p * beatTotal - Math.min(MAY_RUT_SPOTS.length - 1, idx));
        el.style.setProperty('--ti-c5-s', (1.08 - localP * 0.06).toFixed(3));
        el.style.setProperty('--ti-c5-x', `${(1.2 - localP * 2.4).toFixed(2)}%`);
        setMayRutIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH06 — Ocean Playground Activity Rail (hold last activity p=0.84..1.00)
      bind('playground', (p, el) => {
        const ap = clamp01(p / 0.84);
        el.style.setProperty('--ti-c6-fill', Math.max(0.08, ap).toFixed(4));
        const idx = Math.min(OCEAN_ACTIVITIES.length - 1, Math.floor(ap * OCEAN_ACTIVITIES.length));
        setActivityIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH07 — Capture the Paradise (mosaic reveal tracking)
      bind('capture', null);

      // CH08 — A Taste of the Sea (hold last dish p=0.84..1.00)
      bind('taste', (p) => {
        const ap = clamp01(p / 0.84);
        const idx = Math.min(SEA_DISHES.length - 1, Math.floor(ap * SEA_DISHES.length));
        setDishIdx((prev) => (prev === idx ? prev : idx));
      });

      // CH09 — One Journey to Remember (draw completed route!)
      bind('ending', (p) => {
        if (endRouteRef.current) {
          endRouteRef.current.style.strokeDashoffset = `${(endLen * (1 - clamp01(p / 0.72))).toFixed(1)}`;
        }
      });
    }, scroller);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [applyPanelWeights, reducedMotion]);

  // Lightbox keyboard & Escape interception (prevents closing world while lightbox open!)
  useEffect(() => {
    const onKey = (e) => {
      if (lightboxIdx === null) return;
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxIdx(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIdx((i) => (i + 1) % PARADISE_GALLERY.length);
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((i) => (i - 1 + PARADISE_GALLERY.length) % PARADISE_GALLERY.length);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightboxIdx]);

  // Draggable Signature Canoe Scrubber on Topbar
  const scrubByCanoePointer = useCallback((clientX, rect) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const p = clamp01((clientX - rect.left) / Math.max(1, rect.width));
    scroller.scrollTop = Math.round(p * Math.max(0, scroller.scrollHeight - scroller.clientHeight));
  }, []);

  // Draggable CH04 Waterline Divider
  const updateWaterDivider = useCallback((clientY, rect) => {
    const isMob = typeof window !== 'undefined' && window.innerWidth <= 767;
    const minY = isMob ? 30 : 8;
    const maxY = isMob ? 72 : 84;
    const pct = Math.max(minY, Math.min(maxY, ((clientY - rect.top) / Math.max(1, rect.height)) * 100));
    setWaterPct(Math.round(pct));
    trackRefs.current['gam-ghi']?.style.setProperty('--ti-water-y', `${pct.toFixed(1)}%`);
  }, []);

  // Keep active Hòn Gầm Ghì pill centered inside horizontal mobile tab strip
  useEffect(() => {
    if (typeof window === 'undefined' || window.innerWidth > 767) return;
    const row = gamGhiTabsRef.current;
    const activeBtn = row?.querySelector('.ti-pill.is-active');
    if (row && activeBtn && typeof row.scrollTo === 'function') {
      const targetLeft = activeBtn.offsetLeft - (row.clientWidth - activeBtn.offsetWidth) / 2;
      row.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [gamGhiIdx]);

  const handlePanelHover = (idx) => {
    manualHoverRef.current = idx;
    const w = [20, 20, 20];
    w[idx] = 60;
    applyPanelWeights(w);
    setGalleryActiveIdx(idx);
    setShowIntro(false);
  };
  const handlePanelLeave = () => {
    manualHoverRef.current = null;
  };

  const activeActivity = OCEAN_ACTIVITIES[activityIdx] || OCEAN_ACTIVITIES[0];
  const activeDish = SEA_DISHES[dishIdx] || SEA_DISHES[0];

  const transitionClass = useMemo(
    () => (phase === 'ENTERING_WORLD' ? 'is-entering' : phase === 'RETURNING_TO_MAP' ? 'is-returning' : ''),
    [phase]
  );

  return (
    <div
      className={`ti-world ${transitionClass}${reducedMotion ? ' is-reduced' : ''}`}
      data-world-id={THREE_ISLANDS_WORLD_ID}
      role="dialog"
      aria-modal="true"
      aria-label={copy.title}
    >
      {/* ═══ Persistent Signature Canoe Navigation Topbar ═══ */}
      <MobileWorldNav
        worldId="cum-ba-dao"
        worldTitle={copy.title}
        locale={locale}
        chapters={THREE_ISLANDS_CHAPTERS.map((ch) => ({ id: ch.id, code: ch.code, label: ch[locale] || ch.ko }))}
        activeId={activeChapter}
        progress={Math.max(0, THREE_ISLANDS_CHAPTERS.findIndex((c) => c.id === activeChapter)) / Math.max(1, THREE_ISLANDS_CHAPTERS.length - 1)}
        onReturnToMap={onReturnToMap}
        onSelectChapter={(ch) => scrollToChapter(ch.id, 0.04)}
        onExitToGateway={onExitToGateway}
      />
      <header className="ti-topbar">
        <button type="button" className="ti-top-btn" onClick={onReturnToMap}>
          <ArrowLeft size={14} />
          <span>{copy.backMap}</span>
        </button>

        <div className="ti-nav-center">
          <div
            className="ti-canoe-rail"
            role="slider"
            tabIndex={0}
            aria-label={copy.dragCanoeHint}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={THREE_ISLANDS_CHAPTERS.findIndex((c) => c.id === activeChapter) * 12}
            onPointerDown={(e) => {
              canoeDragRef.current = true;
              e.currentTarget.setPointerCapture?.(e.pointerId);
              scrubByCanoePointer(e.clientX, e.currentTarget.getBoundingClientRect());
            }}
            onPointerMove={(e) => {
              if (!canoeDragRef.current) return;
              scrubByCanoePointer(e.clientX, e.currentTarget.getBoundingClientRect());
            }}
            onPointerUp={() => { canoeDragRef.current = false; }}
            onPointerCancel={() => { canoeDragRef.current = false; }}
            onKeyDown={(e) => {
              const scroller = scrollerRef.current;
              if (!scroller) return;
              if (e.key === 'ArrowRight') scroller.scrollBy({ top: 320, behavior: 'smooth' });
              if (e.key === 'ArrowLeft') scroller.scrollBy({ top: -320, behavior: 'smooth' });
            }}
          >
            <svg className="ti-canoe-svg" viewBox="0 0 820 22" preserveAspectRatio="none">
              <path d="M12 11 Q210 4 410 11 T808 11" stroke="rgba(248,243,232,0.22)" strokeWidth="2" strokeDasharray="5 5" fill="none" />
              <path ref={canoeWakeRef} d="M12 11 Q210 4 410 11 T808 11" stroke="#45CAE0" strokeWidth="2.5" fill="none" />
            </svg>
            <div ref={canoeMarkerRef} className="ti-canoe-marker" style={{ left: '2%' }} aria-hidden="true">
              <svg viewBox="0 0 36 18" width="30" height="16">
                <path d="M2 9 C8 3 24 3 34 9 C24 15 8 15 2 9 Z" fill="#F8F3E8" stroke="#075F76" strokeWidth="1.2" />
                <path d="M10 9 L24 9" stroke="#F58156" strokeWidth="2" strokeLinecap="round" />
                <circle cx="13" cy="9" r="2" fill="#00B8AD" />
              </svg>
            </div>
          </div>

          <nav className="ti-chapter-nav" aria-label={copy.title}>
            {THREE_ISLANDS_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                className={`${activeChapter === ch.id ? 'is-active' : ''}${ch.islandIdx >= 0 ? ' is-island' : ''}`}
                onClick={() => scrollToChapter(ch.id, ch.id === 'overview' ? 0.05 : 0.25)}
              >
                <small>{ch.code}</small>
                <span>{ch[locale]}</span>
              </button>
            ))}
          </nav>
        </div>

        <Link to={THREE_ISLANDS_SERVICES_ROUTE} className="ti-top-btn is-gold" onClick={() => onExitToGateway?.()}>
          <span>{copy.servicesCta}</span>
          <ArrowUpRight size={13} />
        </Link>
      </header>

      {/* ═══ Internal Scroller (position: relative + data-lenis-prevent) ═══ */}
      <div ref={scrollerRef} className="ti-scroller" data-lenis-prevent>
        <div>
          {/* ═══ CH01 — PA3 SIGNATURE DESTINATION INTRO — Three Islands ═══ */}
          <div ref={registerTrack('set-sail')} data-ti-chapter="set-sail">
            <IslandSignatureIntro
              worldId="cum-ba-dao"
              locale={locale}
              imageSrc={getPhuQuocMediaSrc('underwater-surface-horizon')}
              imageAlt={copy.ch01.title}
              scrollerRef={scrollerRef}
              chapters={THREE_ISLANDS_CHAPTERS.map((ch) => ({ id: ch.id, code: ch.code, label: ch[locale] || ch.ko }))}
              onSelectChapter={(ch) => scrollToChapter(ch.id, ch.id === 'overview' ? 0.05 : 0.25)}
              reducedMotion={reducedMotion}
            >
              <OceanCanvas drawFn={drawIslandOceanShimmer} progressRef={ch01PRef} active={activeChapter === 'set-sail' && !reducedMotion} maxDpr={maxDpr} density={particleDensity} />
            </IslandSignatureIntro>
          </div>

          {/* ═══ CH02 — THREE ISLANDS EXPANDING GALLERY ═══ */}
          <div ref={registerTrack('overview')} className="ti-track ti-track-ch02" data-ti-chapter="overview">
            <section className="ti-sticky ti-stage">
              <div className={`ti-intro-strip${showIntro ? '' : ' is-subtle'}`}>
                <span className="ti-eyebrow">{copy.ch02.eyebrow}</span>
                <h2>{copy.ch02.title}</h2>
                <p>{copy.ch02.lead}</p>
              </div>
              <svg className="ti-route-ribbon" viewBox="0 0 1000 44" preserveAspectRatio="none" aria-hidden="true">
                <path d="M20 26 Q300 4 500 22 T980 20" stroke="rgba(248,243,232,0.6)" strokeWidth="2" strokeDasharray="8 6" fill="none" />
              </svg>
              <div className="ti-panels" onPointerLeave={handlePanelLeave}>
                {THREE_ISLANDS_DATA.map((island, idx) => {
                  const ic = island[locale] || island.ko;
                  const expanded = galleryActiveIdx === idx;
                  return (
                    <article
                      key={island.id}
                      ref={(el) => { panelRefs.current[idx] = el; }}
                      className={`ti-panel${expanded ? ' is-expanded' : ''}`}
                      style={{ '--ti-accent': island.accent, '--ti-w': '33.333%' }}
                      tabIndex={0}
                      onPointerEnter={() => handlePanelHover(idx)}
                      onClick={() => jumpToIslandChapter(island.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          jumpToIslandChapter(island.id);
                        }
                      }}
                    >
                      <div className="ti-panel-bg">
                        <img
                          src={getPhuQuocMediaSrc(island.heroMediaKey)}
                          alt={ic.name}
                          style={{ objectPosition: island.heroPosition }}
                        />
                      </div>
                      <div className="ti-panel-scrim" aria-hidden="true" />
                      <div className="ti-panel-content">
                        <div className="ti-panel-kicker">
                          <span className="ti-panel-dot" />
                          <span>{island.code} · {ic.en}</span>
                        </div>
                        <h3 className="ti-panel-title">{ic.name}</h3>
                        <p className="ti-panel-short">{ic.shortLine}</p>
                        <div className="ti-panel-detail">
                          <div className="ti-panel-acts">
                            {island.activities.map((a, ai) => (
                              <span key={a}><ActivityIcon id={a} />{ic.activityLabels[ai] || a}</span>
                            ))}
                          </div>
                          <button
                            type="button"
                            className="ti-panel-jump"
                            onClick={(e) => {
                              e.stopPropagation();
                              jumpToIslandChapter(island.id);
                            }}
                          >
                            {locale === 'ko' ? `${ic.name} 탐험하기 →` : `Khám phá ${ic.name} →`}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          </div>

          {/* ═══ CH03 — HÒN MÓNG TAY: 5 FULL-BLEED CINEMATIC SCREENS (4 photo stories + 1 Pearl Sand guide) ═══ */}
          <div ref={registerTrack('mong-tay')} className="ti-track ti-track-ch03" data-ti-chapter="mong-tay">
            <section className={`ti-sticky ti-ch05 ti-ch03${mongTayIdx === MONG_TAY_SPOTS.length ? ' is-guide' : ''}`}>
              <div className="ti-ch03-bg" aria-hidden="true">
                {MONG_TAY_SPOTS.map((s, idx) => (
                  <img
                    key={s.id}
                    src={getPhuQuocMediaSrc(s.mediaKey)}
                    alt=""
                    className={mongTayIdx === idx ? 'is-active' : ''}
                  />
                ))}
              </div>
              <OceanCanvas drawFn={drawShoreFoamRipples} progressRef={ch03PRef} active={activeChapter === 'mong-tay' && mongTayIdx < MONG_TAY_SPOTS.length && !reducedMotion} maxDpr={maxDpr} density={particleDensity} />
              <div className="ti-ch05-scrim" aria-hidden="true" />

              <div className={`ti-ch05-story${mongTayIdx < MONG_TAY_SPOTS.length ? ' is-active' : ''}`}>
                <div className="ti-ch05-story-head">
                  <span className="ti-eyebrow is-warm">{copy.ch03.eyebrow}</span>
                  <h2>{copy.ch03.name}</h2>
                </div>
                {(() => {
                  const spot = MONG_TAY_SPOTS[Math.min(mongTayIdx, MONG_TAY_SPOTS.length - 1)];
                  const stepLabel = String(Math.min(mongTayIdx, MONG_TAY_SPOTS.length - 1) + 1).padStart(2, '0');
                  return (
                    <div key={spot.id} className="ti-ch05-caption">
                      <span className="ti-ch05-step-tag">
                        {stepLabel} / 0{MONG_TAY_SPOTS.length + 1} · {spot[locale].label}
                      </span>
                      <h3>{spot[locale].title}</h3>
                      <p>{spot[locale].desc}</p>
                    </div>
                  );
                })()}
              </div>

              <div
                className={`ti-ch05-guide${mongTayIdx === MONG_TAY_SPOTS.length ? ' is-active' : ''}`}
                aria-hidden={mongTayIdx !== MONG_TAY_SPOTS.length}
              >
                <div className="ti-ch05-guide-inner">
                  <div className="ti-ch05-guide-head">
                    <span className="ti-eyebrow is-dark">
                      0{MONG_TAY_SPOTS.length + 1} / 0{MONG_TAY_SPOTS.length + 1} · {locale === 'ko' ? '여행 가이드' : 'CẨM NANG NHANH'}
                    </span>
                    <h2>{copy.ch03.name}</h2>
                    <p>{copy.ch03.intro}</p>
                  </div>
                  <dl className="ti-ch05-guide-grid">
                    {copy.ch03.meta.map((m, i) => (
                      <div key={m.k} className="ti-ch05-guide-item">
                        <span className="ti-ch05-guide-num">0{i + 1}</span>
                        <dt>{m.k}</dt>
                        <dd>{m.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="ti-ch05-filmstrip" aria-label={locale === 'ko' ? '장면 다시 보기' : 'Xem lại từng góc nhìn'}>
                    {MONG_TAY_SPOTS.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        className="ti-ch05-thumb"
                        onClick={() => scrollToChapter('mong-tay', (idx + 0.35) / (MONG_TAY_SPOTS.length + 1))}
                      >
                        <img src={getPhuQuocMediaSrc(s.mediaKey)} alt={s[locale].label} />
                        <span>0{idx + 1} · {s[locale].label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <nav className="ti-ch05-dots" aria-label={locale === 'ko' ? '혼몽따이 장면 이동' : 'Chọn phân cảnh Hòn Móng Tay'}>
                {[...MONG_TAY_SPOTS.map((s) => s[locale].label), locale === 'ko' ? '가이드' : 'Cẩm nang'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    className={`ti-ch05-dot${mongTayIdx === idx ? ' is-active' : ''}`}
                    aria-label={`0${idx + 1} · ${label}`}
                    aria-current={mongTayIdx === idx ? 'true' : undefined}
                    onClick={() => scrollToChapter('mong-tay', (idx + 0.35) / (MONG_TAY_SPOTS.length + 1))}
                  >
                    <span className="ti-ch05-dot-mark" aria-hidden="true" />
                    <span className="ti-ch05-dot-label">0{idx + 1} {label}</span>
                  </button>
                ))}
              </nav>
            </section>
          </div>

          {/* ═══ CH04 — HÒN GẦM GHÌ: 6 FULL-BLEED SCREENS (4.1 interactive waterline + 4.2–4.5 coral stories + 4.6 Pearl Sand guide) ═══ */}
          <div ref={registerTrack('gam-ghi')} className="ti-track ti-track-ch04" data-ti-chapter="gam-ghi">
            <section className={`ti-sticky ti-ch05 ti-ch04${gamGhiIdx === GAM_GHI_DISCOVERY.length ? ' is-guide' : ''}`}>
              <div className={`ti-split-above${gamGhiIdx > 0 ? ' is-faded' : ''}`} aria-hidden={gamGhiIdx > 0}>
                <img src={getPhuQuocMediaSrc('ti-gamghi-above')} alt={copy.ch04.aboveLabel} />
              </div>
              <div className={`ti-split-below${gamGhiIdx > 0 ? ' is-full' : ''}`} aria-hidden="true">
                {GAM_GHI_DISCOVERY.map((item, idx) => (
                  <img
                    key={item.id}
                    src={getPhuQuocMediaSrc(item.mediaKey)}
                    alt=""
                    className={gamGhiIdx === idx || (gamGhiIdx === GAM_GHI_DISCOVERY.length && idx === 0) ? 'is-active' : ''}
                  />
                ))}
                <OceanCanvas drawFn={drawCoralLightRays} progressRef={ch04PRef} active={activeChapter === 'gam-ghi' && gamGhiIdx < GAM_GHI_DISCOVERY.length && !reducedMotion} maxDpr={maxDpr} density={particleDensity} />
              </div>

              {gamGhiIdx === 0 && (
                <>
                  <span className="ti-ch04-tag is-above">{copy.ch04.aboveLabel}</span>
                  <span className="ti-ch04-tag is-below">{copy.ch04.belowLabel}</span>
                  <div
                    className="ti-waterline"
                    role="slider"
                    tabIndex={0}
                    aria-label={copy.ch04.dragHint}
                    aria-valuemin={8}
                    aria-valuemax={84}
                    aria-valuenow={waterPct}
                    onPointerDown={(e) => {
                      waterDragRef.current = true;
                      e.currentTarget.setPointerCapture?.(e.pointerId);
                      updateWaterDivider(e.clientY, e.currentTarget.parentElement.getBoundingClientRect());
                    }}
                    onPointerMove={(e) => {
                      if (!waterDragRef.current) return;
                      updateWaterDivider(e.clientY, e.currentTarget.parentElement.getBoundingClientRect());
                    }}
                    onPointerUp={() => { waterDragRef.current = false; }}
                    onPointerCancel={() => { waterDragRef.current = false; }}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowUp') {
                        const next = Math.max(8, waterPct - 8);
                        setWaterPct(next);
                        trackRefs.current['gam-ghi']?.style.setProperty('--ti-water-y', `${next}%`);
                      } else if (e.key === 'ArrowDown') {
                        const next = Math.min(84, waterPct + 8);
                        setWaterPct(next);
                        trackRefs.current['gam-ghi']?.style.setProperty('--ti-water-y', `${next}%`);
                      }
                    }}
                  >
                    <span className="ti-waterline-handle">
                      <MoveVertical size={13} />
                      <span>{copy.ch04.dragHint}</span>
                    </span>
                  </div>
                </>
              )}

              <div className="ti-ch05-scrim" aria-hidden="true" />

              <div className={`ti-ch05-story${gamGhiIdx < GAM_GHI_DISCOVERY.length ? ' is-active' : ''}`}>
                <div className="ti-ch05-story-head">
                  <span className="ti-eyebrow is-warm">{copy.ch04.eyebrow}</span>
                  <h2>{copy.ch04.name}</h2>
                </div>
                {(() => {
                  const item = GAM_GHI_DISCOVERY[Math.min(gamGhiIdx, GAM_GHI_DISCOVERY.length - 1)];
                  const stepLabel = String(Math.min(gamGhiIdx, GAM_GHI_DISCOVERY.length - 1) + 1).padStart(2, '0');
                  return (
                    <div key={item.id} className="ti-ch05-caption">
                      <span className="ti-ch05-step-tag">
                        {stepLabel} / 0{GAM_GHI_DISCOVERY.length + 1} · {item[locale].label}
                      </span>
                      <h3>{item[locale].title}</h3>
                      <p>{item[locale].desc}</p>
                    </div>
                  );
                })()}
              </div>

              <div
                className={`ti-ch05-guide${gamGhiIdx === GAM_GHI_DISCOVERY.length ? ' is-active' : ''}`}
                aria-hidden={gamGhiIdx !== GAM_GHI_DISCOVERY.length}
              >
                <div className="ti-ch05-guide-inner">
                  <div className="ti-ch05-guide-head">
                    <span className="ti-eyebrow is-dark">
                      0{GAM_GHI_DISCOVERY.length + 1} / 0{GAM_GHI_DISCOVERY.length + 1} · {locale === 'ko' ? '안전 및 여행 가이드' : 'CẨM NANG & AN TOÀN'}
                    </span>
                    <h2>{copy.ch04.name}</h2>
                    <p>{copy.ch04.intro}</p>
                  </div>
                  <dl className="ti-ch05-guide-grid">
                    {copy.ch04.meta.map((m, i) => (
                      <div key={m.k} className="ti-ch05-guide-item">
                        <span className="ti-ch05-guide-num">0{i + 1}</span>
                        <dt>{m.k}</dt>
                        <dd>{m.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="ti-ch05-filmstrip is-5" aria-label={locale === 'ko' ? '장면 다시 보기' : 'Xem lại từng góc nhìn'}>
                    {GAM_GHI_DISCOVERY.map((item, idx) => (
                      <button
                        key={item.id}
                        type="button"
                        className="ti-ch05-thumb"
                        onClick={() => scrollToChapter('gam-ghi', (idx + 0.35) / (GAM_GHI_DISCOVERY.length + 1))}
                      >
                        <img src={getPhuQuocMediaSrc(item.mediaKey)} alt={item[locale].label} />
                        <span>0{idx + 1} · {item[locale].label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <nav className="ti-ch05-dots" aria-label={locale === 'ko' ? '혼감기 장면 이동' : 'Chọn phân cảnh Hòn Gầm Ghì'}>
                {[...GAM_GHI_DISCOVERY.map((item) => item[locale].label), locale === 'ko' ? '가이드' : 'Cẩm nang'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    className={`ti-ch05-dot${gamGhiIdx === idx ? ' is-active' : ''}`}
                    aria-label={`0${idx + 1} · ${label}`}
                    aria-current={gamGhiIdx === idx ? 'true' : undefined}
                    onClick={() => scrollToChapter('gam-ghi', (idx + 0.35) / (GAM_GHI_DISCOVERY.length + 1))}
                  >
                    <span className="ti-ch05-dot-mark" aria-hidden="true" />
                    <span className="ti-ch05-dot-label">0{idx + 1} {label}</span>
                  </button>
                ))}
              </nav>
            </section>
          </div>

          {/* ═══ CH05 — HÒN MÂY RÚT: 5 FULL-BLEED CINEMATIC SCREENS (4 photo stories + 1 Pearl Sand guide) ═══ */}
          <div ref={registerTrack('may-rut')} className="ti-track ti-track-ch05" data-ti-chapter="may-rut">
            <section className={`ti-sticky ti-ch05${mayRutIdx === MAY_RUT_SPOTS.length ? ' is-guide' : ''}`}>
              {/* Full-bleed background photos (100% unobstructed on Screens 5.1–5.4) */}
              <div className="ti-ch05-bg" aria-hidden="true">
                {MAY_RUT_SPOTS.map((s, idx) => (
                  <img
                    key={s.id}
                    src={getPhuQuocMediaSrc(s.mediaKey)}
                    alt=""
                    className={mayRutIdx === idx ? 'is-active' : ''}
                  />
                ))}
              </div>
              <div className="ti-ch05-scrim" aria-hidden="true" />

              {/* Screens 5.1–5.4: One full-bleed image + one crisp editorial story at bottom-left */}
              <div className={`ti-ch05-story${mayRutIdx < MAY_RUT_SPOTS.length ? ' is-active' : ''}`}>
                <div className="ti-ch05-story-head">
                  <span className="ti-eyebrow is-warm">{copy.ch05.eyebrow}</span>
                  <h2>{copy.ch05.name}</h2>
                </div>
                {(() => {
                  const spot = MAY_RUT_SPOTS[Math.min(mayRutIdx, MAY_RUT_SPOTS.length - 1)];
                  const stepLabel = String(Math.min(mayRutIdx, MAY_RUT_SPOTS.length - 1) + 1).padStart(2, '0');
                  return (
                    <div key={spot.id} className="ti-ch05-caption">
                      <span className="ti-ch05-step-tag">
                        {stepLabel} / 0{MAY_RUT_SPOTS.length + 1} · {spot[locale].label}
                      </span>
                      <h3>{spot[locale].title}</h3>
                      <p>{spot[locale].desc}</p>
                    </div>
                  );
                })()}
              </div>

              {/* Screen 5.5: Clean Pearl Sand editorial guide (zero text over photos!) */}
              <div
                className={`ti-ch05-guide${mayRutIdx === MAY_RUT_SPOTS.length ? ' is-active' : ''}`}
                aria-hidden={mayRutIdx !== MAY_RUT_SPOTS.length}
              >
                <div className="ti-ch05-guide-inner">
                  <div className="ti-ch05-guide-head">
                    <span className="ti-eyebrow is-dark">
                      0{MAY_RUT_SPOTS.length + 1} / 0{MAY_RUT_SPOTS.length + 1} · {locale === 'ko' ? '여행 가이드' : 'CẨM NANG NHANH'}
                    </span>
                    <h2>{copy.ch05.name}</h2>
                    <p>{copy.ch05.intro}</p>
                  </div>
                  <dl className="ti-ch05-guide-grid">
                    {copy.ch05.meta.map((m, i) => (
                      <div key={m.k} className="ti-ch05-guide-item">
                        <span className="ti-ch05-guide-num">0{i + 1}</span>
                        <dt>{m.k}</dt>
                        <dd>{m.v}</dd>
                      </div>
                    ))}
                  </dl>
                  <div className="ti-ch05-filmstrip" aria-label={locale === 'ko' ? '장면 다시 보기' : 'Xem lại từng góc nhìn'}>
                    {MAY_RUT_SPOTS.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        className="ti-ch05-thumb"
                        onClick={() => scrollToChapter('may-rut', (idx + 0.35) / (MAY_RUT_SPOTS.length + 1))}
                      >
                        <img src={getPhuQuocMediaSrc(s.mediaKey)} alt={s[locale].label} />
                        <span>0{idx + 1} · {s[locale].label}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Minimal 5-screen dot indicator (scroll or click to jump directly!) */}
              <nav className="ti-ch05-dots" aria-label={locale === 'ko' ? '혼메이룻 장면 이동' : 'Chọn phân cảnh Hòn Mây Rút'}>
                {[...MAY_RUT_SPOTS.map((s) => s[locale].label), locale === 'ko' ? '가이드' : 'Cẩm nang'].map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    className={`ti-ch05-dot${mayRutIdx === idx ? ' is-active' : ''}`}
                    aria-label={`0${idx + 1} · ${label}`}
                    aria-current={mayRutIdx === idx ? 'true' : undefined}
                    onClick={() => scrollToChapter('may-rut', (idx + 0.35) / (MAY_RUT_SPOTS.length + 1))}
                  >
                    <span className="ti-ch05-dot-mark" aria-hidden="true" />
                    <span className="ti-ch05-dot-label">0{idx + 1} {label}</span>
                  </button>
                ))}
              </nav>
            </section>
          </div>

          {/* ═══ CH06 — OCEAN PLAYGROUND (Interactive Activity Rail) ═══ */}
          <div ref={registerTrack('playground')} className="ti-track ti-track-ch06" data-ti-chapter="playground">
            <section className="ti-sticky ti-ch06">
              <div className="ti-ch06-head">
                <span className="ti-eyebrow is-dark">{copy.ch06.eyebrow}</span>
                <h2>{copy.ch06.title}</h2>
                <p>{copy.ch06.lead}</p>
              </div>
              <article className="ti-act-stage" aria-live="polite">
                <div className="ti-act-media" key={`act-img-${activeActivity.id}`}>
                  <img src={getPhuQuocMediaSrc(activeActivity.mediaKey)} alt={activeActivity[locale].name} />
                </div>
                <div className="ti-act-body" key={`act-body-${activeActivity.id}`}>
                  <span className="ti-act-num">0{activityIdx + 1} / 0{OCEAN_ACTIVITIES.length}</span>
                  <h3>{activeActivity[locale].name}</h3>
                  <p>{activeActivity[locale].summary}</p>
                  <dl className="ti-act-dl">
                    <div><dt>{copy.ch06.labels.islands}</dt><dd>{activeActivity[locale].islands}</dd></div>
                    <div><dt>{copy.ch06.labels.forWho}</dt><dd>{activeActivity[locale].forWho}</dd></div>
                    <div><dt>{copy.ch06.labels.prep}</dt><dd>{activeActivity[locale].prep}</dd></div>
                    <div><dt>{copy.ch06.labels.note}</dt><dd>{activeActivity[locale].note}</dd></div>
                  </dl>
                </div>
              </article>
              <div className="ti-act-rail-wrap">
                <div className="ti-act-progress"><i /></div>
                <div className="ti-act-thumbs">
                  {OCEAN_ACTIVITIES.map((act, idx) => (
                    <button
                      key={act.id}
                      type="button"
                      className={`ti-act-thumb${activityIdx === idx ? ' is-active' : ''}`}
                      onClick={() => {
                        setActivityIdx(idx);
                        scrollToChapter('playground', ((idx + 0.5) / OCEAN_ACTIVITIES.length) * 0.84, true);
                      }}
                    >
                      <img src={getPhuQuocMediaSrc(act.mediaKey)} alt={act[locale].name} decoding="async" />
                      <span>{act[locale].name}</span>
                    </button>
                  ))}
                </div>
              </div>
            </section>
          </div>

          {/* ═══ CH07 — CAPTURE THE PARADISE (Scrolling Photo Mosaic + Lightbox) ═══ */}
          <section ref={registerTrack('capture')} className={`ti-ch07${mosaicRevealed ? ' is-revealed' : ''}`} data-ti-chapter="capture">
            <div className="ti-ch07-head">
              <span className="ti-eyebrow">{copy.ch07.eyebrow}</span>
              <h2>{copy.ch07.title}</h2>
              <p>{copy.ch07.lead}</p>
            </div>
            <div className="ti-mosaic">
              {PARADISE_GALLERY.map((photo, idx) => (
                <button
                  key={photo.id}
                  type="button"
                  style={{ '--i': idx }}
                  className={`ti-mosaic-item${photo.span === 'hero' ? ' is-hero' : photo.span === 'wide' ? ' is-wide' : ''}`}
                  onClick={() => setLightboxIdx(idx)}
                >
                  <img
                    src={getPhuQuocMediaSrc(photo.mediaKey)}
                    alt={photo[locale].cap}
                    loading="lazy"
                    style={photo.objectPosition ? { objectPosition: photo.objectPosition } : undefined}
                  />
                  <div className="ti-mosaic-cap">
                    <small>{photo[locale].loc}</small>
                    <strong>{photo[locale].cap}</strong>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* ═══ CH08 — A TASTE OF THE SEA ═══ */}
          <div ref={registerTrack('taste')} className="ti-track ti-track-ch08" data-ti-chapter="taste">
            <section className="ti-sticky ti-ch08">
              <div className="ti-ch08-head">
                <span className="ti-eyebrow is-dark">{copy.ch08.eyebrow}</span>
                <h2>{copy.ch08.title}</h2>
                <p>{copy.ch08.lead}</p>
              </div>
              <article className="ti-dish-card" aria-live="polite">
                <div className="ti-dish-img" key={`dish-img-${activeDish.id}`}>
                  <img src={getPhuQuocMediaSrc(activeDish.mediaKey)} alt={activeDish[locale].name} />
                </div>
                <div className="ti-dish-body" key={`dish-body-${activeDish.id}`}>
                  <span className="ti-act-num">0{dishIdx + 1} / 0{SEA_DISHES.length}</span>
                  <h3>{activeDish[locale].name}</h3>
                  <dl className="ti-dish-dl">
                    <div><dt>{copy.ch08.labels.ingredients}</dt><dd>{activeDish[locale].ingredients}</dd></div>
                    <div><dt>{copy.ch08.labels.flavor}</dt><dd>{activeDish[locale].flavor}</dd></div>
                    <div><dt>{copy.ch08.labels.method}</dt><dd>{activeDish[locale].method}</dd></div>
                    <div><dt>{copy.ch08.labels.enjoy}</dt><dd>{activeDish[locale].enjoy}</dd></div>
                    <div style={{ gridColumn: '1 / -1' }}><dt>{copy.ch08.labels.where}</dt><dd>{activeDish[locale].where}</dd></div>
                  </dl>
                </div>
              </article>
              <div className="ti-dish-strip">
                {SEA_DISHES.map((d, idx) => (
                  <button
                    key={d.id}
                    type="button"
                    className={`ti-dish-btn${dishIdx === idx ? ' is-active' : ''}`}
                    onClick={() => {
                      setDishIdx(idx);
                      scrollToChapter('taste', ((idx + 0.5) / SEA_DISHES.length) * 0.84, true);
                    }}
                  >
                    <img src={getPhuQuocMediaSrc(d.mediaKey)} alt={d[locale].name} decoding="async" />
                    <span>{d[locale].name}</span>
                  </button>
                ))}
              </div>
            </section>
          </div>

          {/* ═══ CH09 — ONE JOURNEY TO REMEMBER ═══ */}
          <div ref={registerTrack('ending')} className="ti-track ti-track-ch09" data-ti-chapter="ending">
            <section className="ti-sticky ti-ch09">
              <svg className="ti-end-map" viewBox="0 0 640 150" aria-hidden="true">
                <path d="M90 95 Q220 26 320 74 T550 56" stroke="rgba(248,243,232,0.22)" strokeWidth="2.5" strokeDasharray="6 6" fill="none" />
                <path ref={endRouteRef} d="M90 95 Q220 26 320 74 T550 56" stroke="#45CAE0" strokeWidth="3.5" fill="none" strokeLinecap="round" />
                <g transform="translate(90,95)"><circle r="11" fill="#00B8AD" stroke="#F8F3E8" strokeWidth="2" /><text y="28" textAnchor="middle" fill="#F8F3E8" fontSize="12">{locale === 'ko' ? '01 혼몽따이' : '01 Móng Tay'}</text></g>
                <g transform="translate(320,74)"><circle r="11" fill="#45CAE0" stroke="#F8F3E8" strokeWidth="2" /><text y="28" textAnchor="middle" fill="#F8F3E8" fontSize="12">{locale === 'ko' ? '02 혼감기' : '02 Gầm Ghì'}</text></g>
                <g transform="translate(550,56)"><circle r="11" fill="#F58156" stroke="#F8F3E8" strokeWidth="2" /><text y="28" textAnchor="middle" fill="#F8F3E8" fontSize="12">{locale === 'ko' ? '03 혼메이룻' : '03 Mây Rút'}</text><path d="M-12 -22 C-6 -27 6 -27 14 -22 C6 -17 -6 -17 -12 -22 Z" fill="#F8F3E8" stroke="#075F76" strokeWidth="1" /></g>
              </svg>
              <span className="ti-eyebrow">{copy.ending.eyebrow}</span>
              <h2>{copy.ending.title}</h2>
              <p>{copy.ending.body}</p>
              <div className="ti-end-actions">
                <button type="button" className="ti-btn-primary" onClick={onReturnToMap}>
                  <ArrowLeft size={15} />
                  <span>{copy.ending.returnBtn}</span>
                </button>
                <Link to={THREE_ISLANDS_SERVICES_ROUTE} className="ti-btn-secondary" onClick={() => onExitToGateway?.()}>
                  <span>{copy.ending.servicesBtn}</span>
                  <ArrowUpRight size={15} />
                </Link>
              </div>
              <p className="ti-end-note">{copy.ending.note}</p>
              <div className="ti-colophon">{copy.colophon}</div>
            </section>
          </div>
        </div>
      </div>

      {/* High-Resolution Photography Lightbox */}
      {lightboxIdx !== null && (
        <div className="ti-lightbox" role="dialog" aria-modal="true" aria-label={PARADISE_GALLERY[lightboxIdx][locale].cap} onClick={() => setLightboxIdx(null)}>
          <div className="ti-lb-bar" onClick={(e) => e.stopPropagation()}>
            <span>{String(lightboxIdx + 1).padStart(2, '0')} / {String(PARADISE_GALLERY.length).padStart(2, '0')}</span>
            <button type="button" aria-label="Close" onClick={() => setLightboxIdx(null)}><X size={18} /></button>
          </div>
          <div className="ti-lb-stage" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="ti-lb-arrow is-prev" aria-label="Previous" onClick={() => setLightboxIdx((i) => (i - 1 + PARADISE_GALLERY.length) % PARADISE_GALLERY.length)}>
              <ChevronLeft size={22} />
            </button>
            <img src={getPhuQuocMediaSrc(PARADISE_GALLERY[lightboxIdx].mediaKey)} alt={PARADISE_GALLERY[lightboxIdx][locale].cap} />
            <button type="button" className="ti-lb-arrow is-next" aria-label="Next" onClick={() => setLightboxIdx((i) => (i + 1) % PARADISE_GALLERY.length)}>
              <ChevronRight size={22} />
            </button>
          </div>
          <div className="ti-lb-cap" onClick={(e) => e.stopPropagation()}>
            <strong>{PARADISE_GALLERY[lightboxIdx][locale].cap}</strong>
            <small>{PARADISE_GALLERY[lightboxIdx][locale].loc}</small>
          </div>
        </div>
      )}
    </div>
  );
};

export default ThreeIslandsWorld;
