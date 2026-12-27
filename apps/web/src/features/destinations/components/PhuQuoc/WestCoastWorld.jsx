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
  Bookmark,
  ChevronDown,
  Heart,
  MapPin,
  Mountain,
  Sun,
  Waves,
  X,
} from 'lucide-react';
import {
  createManagedRafLoop,
  getResponsiveImageProps,
  useRenderingTier,
} from '../../../../core/performance';
import { getPhuQuocMedia, getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  isDiscoverySaved,
  readSavedDiscoveries,
  subscribeSavedDiscoveries,
  toggleSavedDiscovery,
} from './northernIslandFavorites';
import {
  WEST_COAST_COPY,
  WEST_COAST_DINH_CAU_NODES,
  WEST_COAST_DISHES,
  WEST_COAST_DUONG_DONG_ITEMS,
  WEST_COAST_MEDIA_KEYS,
  WEST_COAST_NIGHT_ITEMS,
  WEST_COAST_ONG_LANG_HOTSPOTS,
  WEST_COAST_SERVICES_ROUTE,
  WEST_COAST_SUNSET_PHASES,
  WEST_COAST_TIMELINE,
  WEST_COAST_WORLD_ID,
} from './westCoast.data';
import {
  drawCraftSunbeams,
  drawLanternBokeh,
  drawSunsetHorizonGlow,
} from './westCoastEngine';
import './WestCoastWorld.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

const HOTSPOT_ICONS = {
  waves: Waves,
  mountain: Mountain,
  sun: Sun,
};

/** Continuous color-grading interpolation for Bãi Trường Day -> Sunset -> Twilight (no harsh jump!) */
function sunsetFilterForProgress(p) {
  const t = clamp01(p);
  const brightness = lerp(1.08, 0.72, t);
  const saturate = t < 0.6 ? lerp(1.04, 1.38, t / 0.6) : lerp(1.38, 1.12, (t - 0.6) / 0.4);
  const contrast = lerp(1.02, 1.14, t);
  const sepia = t < 0.55 ? lerp(0.0, 0.24, t / 0.55) : lerp(0.24, 0.08, (t - 0.55) / 0.45);
  return `brightness(${brightness.toFixed(3)}) saturate(${saturate.toFixed(3)}) contrast(${contrast.toFixed(3)}) sepia(${sepia.toFixed(3)})`;
}

/** Double-buffered race-safe crossfade frame tailored for West Coast cinematic spreads */
const WestMediaFrame = ({ mediaKey, alt = '', objectPosition = '50% 50%', filter = 'none', priority = false, className = '', imgRef = null, children }) => {
  const media = useMemo(() => (mediaKey ? getPhuQuocMedia(mediaKey) : null), [mediaKey]);
  const props = useMemo(
    () => (media ? getResponsiveImageProps(media, { preset: 'hero', priority }) : null),
    [media, priority]
  );

  const tokenRef = useRef(0);
  const [layers, setLayers] = useState(() =>
    props
      ? { current: { ...props, alt, objectPosition, key: mediaKey }, prev: null, fading: false }
      : { current: null, prev: null, fading: false }
  );

  useEffect(() => {
    if (!props || layers.current?.key === mediaKey) return undefined;
    const token = tokenRef.current + 1;
    tokenRef.current = token;
    const loader = new Image();
    loader.decoding = 'async';
    if (props.srcSet) loader.srcset = props.srcSet;
    loader.src = props.src;

    let timer = 0;
    const commit = () => {
      if (tokenRef.current !== token) return;
      setLayers((s) => ({
        prev: s.current,
        current: { ...props, alt, objectPosition, key: mediaKey },
        fading: true,
      }));
      timer = window.setTimeout(() => {
        if (tokenRef.current !== token) return;
        setLayers((s) => ({ ...s, prev: null, fading: false }));
      }, 680);
    };
    if (loader.complete && loader.naturalWidth > 0) commit();
    else {
      loader.onload = commit;
      loader.onerror = commit;
    }
    return () => { if (timer) window.clearTimeout(timer); };
  }, [mediaKey, props, alt, objectPosition]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className={`wc-media-frame ${className}`.trim()}>
      {layers.prev ? (
        <img
          src={layers.prev.src}
          srcSet={layers.prev.srcSet}
          sizes={layers.prev.sizes}
          alt=""
          aria-hidden="true"
          className="wc-frame-img is-prev"
          style={{ objectPosition: layers.prev.objectPosition, filter }}
        />
      ) : null}
      {layers.current ? (
        <img
          ref={imgRef}
          key={layers.current.key}
          src={layers.current.src}
          srcSet={layers.current.srcSet}
          sizes={layers.current.sizes}
          alt={layers.current.alt}
          className={`wc-frame-img is-curr ${layers.fading ? 'is-fading' : ''}`}
          style={{ objectPosition: layers.current.objectPosition, filter }}
        />
      ) : null}
      {children}
    </div>
  );
};

const WestCanvas = ({
  drawFn,
  phase = 0.5,
  phaseRefExternal = null,
  maxDpr = 1.5,
  density = 1,
  isCompact = false,
  reducedMotion = false,
}) => {
  const ref = useRef(null);
  const phaseRef = useRef(phase);
  useEffect(() => { phaseRef.current = phase; }, [phase]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    const host = canvas.parentElement;
    if (!ctx || !host) return undefined;
    let w = 1;
    let h = 1;
    const getPhase = () => (phaseRefExternal ? phaseRefExternal.current : phaseRef.current);
    const resize = () => {
      const r = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      w = Math.max(1, Math.round(r.width));
      h = Math.max(1, Math.round(r.height));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) drawFn({ ctx, width: w, height: h, timeMs: 1200, phase: getPhase(), isCompact, density });
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);
    if (reducedMotion) return () => ro?.disconnect();

    const loop = createManagedRafLoop({
      targetEl: host,
      onFrame: (ts) => drawFn({ ctx, width: w, height: h, timeMs: ts, phase: getPhase(), isCompact, density }),
    });
    loop.start();
    return () => {
      loop.destroy();
      ro?.disconnect();
    };
  }, [drawFn, isCompact, reducedMotion, maxDpr, density, phaseRefExternal]);

  return <canvas ref={ref} className="wc-atmosphere-canvas" aria-hidden="true" />;
};

const WestSoftActions = ({ id, title, kind = 'places', tipText, savedStore, onToggleSave, labels }) => {
  const [openTip, setOpenTip] = useState(false);
  const saved = isDiscoverySaved(savedStore, kind, id);
  return (
    <div className="wc-soft-wrap">
      <div className="wc-soft-row">
        <button
          type="button"
          className={`wc-soft-btn ${saved ? 'is-saved' : ''}`}
          aria-pressed={saved}
          onClick={() => onToggleSave(kind, { id, title, worldId: WEST_COAST_WORLD_ID })}
        >
          {kind === 'places' ? (
            <Heart size={14} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          ) : (
            <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          )}
          <span>
            {kind === 'places'
              ? saved ? labels.savedPlace : labels.savePlace
              : saved ? labels.savedExperience : labels.saveExperience}
          </span>
        </button>
        {tipText ? (
          <button
            type="button"
            className={`wc-soft-btn ${openTip ? 'is-open' : ''}`}
            aria-expanded={openTip}
            onClick={() => setOpenTip((v) => !v)}
          >
            <MapPin size={14} aria-hidden="true" />
            <span>{labels.howToGet}</span>
          </button>
        ) : null}
      </div>
      {openTip && tipText ? <p className="wc-tip-note">{tipText}</p> : null}
    </div>
  );
};

/**
 * WEB-PQ — Trung tâm & Tây đảo: 8-Chapter GSAP ScrollTrigger Cinematic Experience
 * - Native `position: sticky` viewport stages inside calibrated scroll tracks (0 pin-spacer drift inside fixed overlay, 0 wheel lock!)
 * - GSAP ScrollTrigger (`scroller: scrollerRef`) mutates CSS custom properties & GPU transforms at 60fps (0 React re-render per pixel!)
 * - React state only updates at discrete chapter/phase/dish thresholds or user clicks.
 * - Full parity across 2560, 1920, 1440, 1280, 1024, 768, 390px and HIGH/BALANCED/LITE tiers; calm cross-dissolve for `prefers-reduced-motion`.
 */
const WestCoastWorld = ({
  locale = 'ko',
  phase = 'WORLD_ACTIVE',
  initialSection = null,
  onReturnToMap,
  onExitToGateway,
}) => {
  const copy = WEST_COAST_COPY[locale] || WEST_COAST_COPY.ko;
  const { reducedMotion, tier, maxDpr, particleDensity } = useRenderingTier();
  const isCompact = tier === 'LITE';

  const stageRootRef = useRef(null);
  const scrollerRef = useRef(null);
  const trackRefs = useRef({});
  const chronoFillRef = useRef(null);
  const sunCircleRef = useRef(null);
  const sunHaloRef = useRef(null);
  const sunsetImgRef = useRef(null);
  const sunsetPhaseRef = useRef(0.35);
  const nightPhaseRef = useRef(0.4);
  const dishTrackRef = useRef(null);
  const ongTrackRef = useRef(null);
  const dinhPathRef = useRef(null);
  const sunsetManualRef = useRef(null);
  const dishLockedRef = useRef(false);
  const duongLockedRef = useRef(false);
  const nightLockedRef = useRef(false);
  const ongLockedRef = useRef(false);
  const dinhLockedRef = useRef(false);

  const [savedStore, setSavedStore] = useState(() => readSavedDiscoveries());
  const [activeId, setActiveId] = useState('west-coast');

  // Discrete interactive state (ONLY updated on click or discrete threshold crossing!)
  const [ongLangSpotId, setOngLangSpotId] = useState('cove');
  const [sunsetManualP, setSunsetManualP] = useState(null);
  const [sunsetIdxState, setSunsetIdxState] = useState(1);
  const [dinhNodeId, setDinhNodeId] = useState('shrine');
  const [duongId, setDuongId] = useState('river');
  const [nightId, setNightId] = useState('seafood');
  const [dishId, setDishId] = useState(WEST_COAST_DISHES[0].id);
  const [dishModalOpen, setDishModalOpen] = useState(false);

  useEffect(() => { sunsetManualRef.current = sunsetManualP; }, [sunsetManualP]);
  useEffect(() => subscribeSavedDiscoveries(setSavedStore), []);

  const handleToggleSave = useCallback((kind, entry) => {
    setSavedStore(toggleSavedDiscovery(kind, entry));
  }, []);
  const savedTotal = (savedStore.places?.length || 0) + (savedStore.experiences?.length || 0);

  const registerRef = (id) => (el) => { if (el) trackRefs.current[id] = el; };

  const applySunArc = useCallback((p) => {
    const t = clamp01(p);
    sunsetPhaseRef.current = t;
    const angle = Math.PI - t * Math.PI;
    const cx = (50 + Math.cos(angle) * 38).toFixed(2);
    const cy = (58 - Math.sin(angle) * 40).toFixed(2);
    if (sunCircleRef.current) {
      sunCircleRef.current.setAttribute('cx', cx);
      sunCircleRef.current.setAttribute('cy', cy);
    }
    if (sunHaloRef.current) {
      sunHaloRef.current.setAttribute('cx', cx);
      sunHaloRef.current.setAttribute('cy', cy);
    }
    if (sunsetImgRef.current) {
      sunsetImgRef.current.style.filter = sunsetFilterForProgress(t);
    }
    const lb = trackRefs.current['long-beach'];
    if (lb) lb.style.setProperty('--sun-p', t.toFixed(4));
  }, []);

  const scrollToSection = useCallback(
    (id, frac = 0.25) => {
      const scroller = scrollerRef.current;
      const el = trackRefs.current[id];
      if (!scroller || !el) return;
      const sTop = scroller.getBoundingClientRect().top;
      const start = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const travel = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const targetTop = Math.max(0, Math.round(start + travel * (reducedMotion ? 0 : frac)));
      scroller.scrollTo({ top: targetTop, behavior: reducedMotion ? 'auto' : 'smooth' });
      setActiveId(id);
      recordWorldChapterProgress(WEST_COAST_WORLD_ID, id, 0);
    },
    [reducedMotion]
  );

  // PQ04-07: Persist last viewed chapter inside West Coast
  useEffect(() => {
    if (activeId) recordWorldChapterProgress(WEST_COAST_WORLD_ID, activeId, 0);
  }, [activeId]);

  // Support legacy `#island-taste` deep-link straight to World 02 culinary gallery (else restore saved chapter)
  useEffect(() => {
    if (initialSection === 'culinary') {
      const timer = window.setTimeout(() => scrollToSection('culinary', 0.14), 160);
      return () => window.clearTimeout(timer);
    }
    const saved = readPhuQuocSession().worldProgress?.[WEST_COAST_WORLD_ID]?.chapterId;
    if (saved && saved !== 'west-coast') {
      const timer = window.setTimeout(() => {
        if (trackRefs.current[saved]) scrollToSection(saved, 0);
      }, 160);
      return () => window.clearTimeout(timer);
    }
    if (scrollerRef.current) scrollerRef.current.scrollTop = 0;
    return undefined;
  }, [initialSection, scrollToSection]);

  // Unified GSAP ScrollTrigger engine attached strictly to `.wc-scroller` (0 pin-spacer bugs, 0 wheel lock!)
  useEffect(() => {
    const scroller = scrollerRef.current;
    const root = stageRootRef.current;
    if (!scroller || !root) return undefined;

    if (reducedMotion) {
      applySunArc(0.5);
      return undefined;
    }

    const lastDiscrete = {
      activeId: 'west-coast',
      sunsetIdx: -1,
      ongIdx: -1,
      dinhIdx: -1,
      duongIdx: -1,
      nightIdx: -1,
      dishIdx: -1,
    };

    const ctx = gsap.context(() => {
      // Overall chronometer bar progress (0..1)
      ScrollTrigger.create({
        id: 'wc-master-progress',
        scroller,
        start: 0,
        end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
        scrub: 0.2,
        onUpdate: (self) => {
          if (chronoFillRef.current) {
            chronoFillRef.current.style.transform = `scaleX(${clamp01(self.progress).toFixed(4)})`;
          }
        },
      });

      const bindChapter = (id, onProgress) => {
        const el = trackRefs.current[id];
        if (!el) return;
        ScrollTrigger.create({
          id: `wc-ch-${id}`,
          scroller,
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.max(1, el.offsetHeight - scroller.clientHeight)}`,
          scrub: 0.35,
          onUpdate: (self) => {
            const p = clamp01(self.progress);
            el.style.setProperty('--wc-p', p.toFixed(4));
            if (self.isActive && lastDiscrete.activeId !== id) {
              lastDiscrete.activeId = id;
              setActiveId(id);
            }
            onProgress?.(p, el);
          },
          onEnter: () => {
            if (lastDiscrete.activeId !== id) {
              lastDiscrete.activeId = id;
              setActiveId(id);
            }
          },
          onEnterBack: () => {
            if (lastDiscrete.activeId !== id) {
              lastDiscrete.activeId = id;
              setActiveId(id);
            }
          },
        });
      };

      // SC01 — Bờ Tây: Camera pushes toward the sea + depth parallax + typography choreography
      bindChapter('west-coast', (p, el) => {
        el.style.setProperty('--wc-cam-scale', lerp(1.0, 1.24, p).toFixed(4));
        el.style.setProperty('--wc-cam-y', `${lerp(0, -34, p).toFixed(1)}px`);
        el.style.setProperty('--wc-title-y', `${lerp(0, -56, p).toFixed(1)}px`);
        el.style.setProperty('--wc-title-op', lerp(1, 0.12, Math.max(0, (p - 0.52) / 0.48)).toFixed(3));
        el.style.setProperty('--wc-title-ls', `${lerp(0, 0.08, p).toFixed(4)}em`);
      });

      // SC02 — Ông Lang: Cove horizontal parallax + horizontal storytelling cards
      bindChapter('ong-lang', (p, el) => {
        const pan = lerp(-4, 4, p);
        el.style.setProperty('--wc-ong-pan', `${pan.toFixed(2)}%`);
        el.style.setProperty('--wc-ong-scale', lerp(1.08, 1.18, p).toFixed(4));
        const cardCount = WEST_COAST_ONG_LANG_HOTSPOTS.length;
        const slideP = clamp01((p - 0.12) / 0.72);
        if (ongTrackRef.current) {
          const shiftPct = -slideP * ((cardCount - 1) * (100 / cardCount));
          ongTrackRef.current.style.transform = `translate3d(${shiftPct.toFixed(2)}%, 0, 0)`;
        }
        if (!ongLockedRef.current) {
          const idx = Math.min(cardCount - 1, Math.floor(slideP * cardCount));
          if (idx !== lastDiscrete.ongIdx) {
            lastDiscrete.ongIdx = idx;
            setOngLangSpotId(WEST_COAST_ONG_LANG_HOTSPOTS[idx].id);
          }
        }
      });

      // SC03 — Bãi Trường: Continuous Day -> Golden Hour -> Rose Twilight Sunset Arc (hold twilight p=0.86..1.00)
      bindChapter('long-beach', (p, el) => {
        const ap = clamp01(p / 0.86);
        el.style.setProperty('--wc-lb-scale', lerp(1.02, 1.16, ap).toFixed(4));
        if (sunsetManualRef.current == null) {
          applySunArc(ap);
          const idx = Math.min(WEST_COAST_SUNSET_PHASES.length - 1, Math.floor(ap * WEST_COAST_SUNSET_PHASES.length));
          if (idx !== lastDiscrete.sunsetIdx) {
            lastDiscrete.sunsetIdx = idx;
            setSunsetIdxState(idx);
          }
        }
      });

      // SC04 — Dinh Cậu: Architectural mask reveal + progressive SVG line drawing
      bindChapter('dinh-cau', (p, el) => {
        const reveal = clamp01(p / 0.42);
        const insetY = lerp(14, 0, reveal).toFixed(2);
        const insetX = lerp(18, 0, reveal).toFixed(2);
        const radius = lerp(42, 0, reveal).toFixed(1);
        el.style.setProperty('--wc-dinh-clip', `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${radius}px)`);
        el.style.setProperty('--wc-dinh-scale', lerp(1.16, 1.02, reveal).toFixed(4));
        if (dinhPathRef.current) {
          const len = dinhPathRef.current.getTotalLength?.() || 100;
          dinhPathRef.current.style.strokeDasharray = `${len}`;
          dinhPathRef.current.style.strokeDashoffset = `${lerp(len, 0, clamp01((p - 0.14) / 0.62)).toFixed(2)}`;
        }
        if (!dinhLockedRef.current) {
          const idx = Math.min(WEST_COAST_DINH_CAU_NODES.length - 1, Math.floor(clamp01((p - 0.15) / 0.7) * WEST_COAST_DINH_CAU_NODES.length));
          if (idx !== lastDiscrete.dinhIdx) {
            lastDiscrete.dinhIdx = idx;
            setDinhNodeId(WEST_COAST_DINH_CAU_NODES[idx].id);
          }
        }
      });

      // SC05 — Dương Đông: Opposing parallax Travel Journal storytelling across 4 real chapters
      bindChapter('duong-dong', (p, el) => {
        el.style.setProperty('--wc-dd-img-y', `${lerp(-24, 24, p).toFixed(1)}px`);
        el.style.setProperty('--wc-dd-copy-y', `${lerp(22, -16, p).toFixed(1)}px`);
        el.style.setProperty('--wc-dd-line', clamp01(p).toFixed(4));
        if (!duongLockedRef.current) {
          const idx = Math.min(WEST_COAST_DUONG_DONG_ITEMS.length - 1, Math.floor(clamp01((p - 0.08) / 0.82) * WEST_COAST_DUONG_DONG_ITEMS.length));
          if (idx !== lastDiscrete.duongIdx) {
            lastDiscrete.duongIdx = idx;
            setDuongId(WEST_COAST_DUONG_DONG_ITEMS[idx].id);
          }
        }
      });

      // SC06 — Chợ đêm: Seamless Dusk -> Midnight Lantern glow transition + lateral drift
      bindChapter('night-market', (p, el) => {
        nightPhaseRef.current = p;
        const darkness = clamp01(p / 0.45);
        el.style.setProperty('--wc-nm-dark', darkness.toFixed(3));
        el.style.setProperty('--wc-nm-pan', `${lerp(-3, 3, p).toFixed(2)}%`);
        el.style.setProperty('--wc-nm-scale', lerp(1.06, 1.16, p).toFixed(4));
        el.style.setProperty('--wc-nm-bright', lerp(1.08, 0.84, darkness).toFixed(3));
        if (!nightLockedRef.current) {
          const idx = Math.min(WEST_COAST_NIGHT_ITEMS.length - 1, Math.floor(clamp01((p - 0.08) / 0.82) * WEST_COAST_NIGHT_ITEMS.length));
          if (idx !== lastDiscrete.nightIdx) {
            lastDiscrete.nightIdx = idx;
            setNightId(WEST_COAST_NIGHT_ITEMS[idx].id);
          }
        }
      });

      // SC07 — Ẩm thực: Pinned Horizontal Culinary Gallery (all 7 dishes glide smoothly!)
      bindChapter('culinary', (p, el) => {
        const count = WEST_COAST_DISHES.length;
        const trackP = clamp01((p - 0.08) / 0.84);
        el.style.setProperty('--wc-cul-p', trackP.toFixed(4));
        if (dishTrackRef.current && !dishLockedRef.current) {
          const maxShift = dishTrackRef.current.scrollWidth - dishTrackRef.current.parentElement.clientWidth;
          const x = Math.max(0, maxShift) * trackP;
          dishTrackRef.current.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`;
        }
        if (!dishLockedRef.current) {
          const idx = Math.min(count - 1, Math.floor(trackP * count));
          if (idx !== lastDiscrete.dishIdx) {
            lastDiscrete.dishIdx = idx;
            setDishId(WEST_COAST_DISHES[idx].id);
          }
        }
      });

      // SC08 — Khép ngày: Dusk horizon settle + calm ending transition
      bindChapter('night-fades', (p, el) => {
        el.style.setProperty('--wc-end-glow', lerp(0.55, 0.16, p).toFixed(3));
        el.style.setProperty('--wc-end-scale', lerp(0.94, 1.0, clamp01(p / 0.55)).toFixed(4));
        el.style.setProperty('--wc-end-y', `${lerp(28, 0, clamp01(p / 0.5)).toFixed(1)}px`);
      });
    }, root);

    // Refresh cleanly when fonts/layout finish settling across desktop/ultrawide/mobile
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(refreshId);
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [reducedMotion, applySunArc]);

  // Center selected dish smoothly when user clicks a dish card or tab
  const handleSelectDish = useCallback((id, idx, openModal = false) => {
    dishLockedRef.current = true;
    setDishId(id);
    if (dishTrackRef.current && dishTrackRef.current.parentElement) {
      const card = dishTrackRef.current.children[idx];
      if (card) {
        const containerW = dishTrackRef.current.parentElement.clientWidth;
        const maxShift = Math.max(0, dishTrackRef.current.scrollWidth - containerW);
        const targetX = Math.max(0, Math.min(maxShift, card.offsetLeft - (containerW - card.offsetWidth) / 2));
        dishTrackRef.current.style.transform = `translate3d(${(-targetX).toFixed(1)}px, 0, 0)`;
      }
    }
    if (openModal) setDishModalOpen(true);
  }, []);

  const stepDishModal = useCallback((delta) => {
    const len = WEST_COAST_DISHES.length;
    const curIdx = Math.max(0, WEST_COAST_DISHES.findIndex((d) => d.id === dishId));
    const nextIdx = (curIdx + delta + len) % len;
    handleSelectDish(WEST_COAST_DISHES[nextIdx].id, nextIdx, false);
  }, [dishId, handleSelectDish]);

  // Capture-phase Escape/Arrow keys when dish modal is open (prevents closing entire WestCoastWorld!)
  useEffect(() => {
    if (!dishModalOpen) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        setDishModalOpen(false);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepDishModal(-1);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepDishModal(1);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [dishModalOpen, stepDishModal]);

  const handleSelectOngSpot = useCallback((id, idx) => {
    ongLockedRef.current = true;
    setOngLangSpotId(id);
    if (ongTrackRef.current) {
      const count = WEST_COAST_ONG_LANG_HOTSPOTS.length;
      ongTrackRef.current.style.transform = `translate3d(${(-idx * (100 / count)).toFixed(2)}%, 0, 0)`;
    }
  }, []);

  const effectiveSunsetP = sunsetManualP != null ? sunsetManualP : sunsetPhaseRef.current;
  const activeSunset = WEST_COAST_SUNSET_PHASES[sunsetIdxState] || WEST_COAST_SUNSET_PHASES[1];

  const handleManualSunset = useCallback(
    (val) => {
      setSunsetManualP(val);
      applySunArc(val);
      const idx = Math.min(WEST_COAST_SUNSET_PHASES.length - 1, Math.floor(val * WEST_COAST_SUNSET_PHASES.length));
      setSunsetIdxState(idx);
    },
    [applySunArc]
  );

  const activeOngSpot =
    WEST_COAST_ONG_LANG_HOTSPOTS.find((s) => s.id === ongLangSpotId) || WEST_COAST_ONG_LANG_HOTSPOTS[0];
  const activeDinhNode =
    WEST_COAST_DINH_CAU_NODES.find((n) => n.id === dinhNodeId) || WEST_COAST_DINH_CAU_NODES[1];
  const activeDuong =
    WEST_COAST_DUONG_DONG_ITEMS.find((x) => x.id === duongId) || WEST_COAST_DUONG_DONG_ITEMS[0];
  const activeNight =
    WEST_COAST_NIGHT_ITEMS.find((x) => x.id === nightId) || WEST_COAST_NIGHT_ITEMS[0];
  const activeDish =
    WEST_COAST_DISHES.find((x) => x.id === dishId) || WEST_COAST_DISHES[0];
  const activeDishCopy = activeDish[locale] || activeDish.ko;

  const stageClass =
    phase === 'ENTERING_WORLD' ? 'is-entering' : phase === 'RETURNING_TO_MAP' ? 'is-returning' : 'is-active';

  return (
    <div
      ref={stageRootRef}
      className={`wc-world-stage ${stageClass} ${reducedMotion ? 'is-reduced' : ''}`}
      data-world-id={WEST_COAST_WORLD_ID}
      data-west-experience="island-rhythm-v3-cinematic"
      data-render-tier={tier}
    >
      {/* Top Bar + 8-Chapter Horizon Chronometer */}
      <MobileWorldNav
        worldId="trung-tam-tay"
        worldTitle={copy.name}
        locale={locale}
        chapters={WEST_COAST_TIMELINE.map((t, idx) => ({ id: t.id, code: String(idx + 1).padStart(2, '0'), label: t[locale] || t.ko }))}
        activeId={activeId}
        progress={Math.max(0, WEST_COAST_TIMELINE.findIndex((t) => t.id === activeId)) / Math.max(1, WEST_COAST_TIMELINE.length - 1)}
        onReturnToMap={onReturnToMap}
        onSelectChapter={(ch) => scrollToSection(ch.id, 0.04)}
        onExitToGateway={onExitToGateway}
      />
      <header className="wc-topbar">
        <button type="button" className="wc-top-btn pq-world-back-btn" onClick={onReturnToMap}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>{copy.backToMap}</span>
        </button>

        <nav className="wc-chronometer" aria-label={copy.name}>
          <div className="wc-chrono-track" aria-hidden="true">
            <div ref={chronoFillRef} className="wc-chrono-fill" style={{ transform: 'scaleX(0)' }} />
          </div>
          <div className="wc-chrono-items">
            {WEST_COAST_TIMELINE.map((t, idx) => (
              <button
                key={t.id}
                type="button"
                className={activeId === t.id ? 'is-active' : ''}
                onClick={() => scrollToSection(t.id, t.id === 'culinary' ? 0.14 : 0.28)}
              >
                <span className="wc-chrono-time">{String(idx + 1).padStart(2, '0')}</span>
                <span className="wc-chrono-label">{t[locale] || t.ko}</span>
              </button>
            ))}
          </div>
        </nav>

        <div className="wc-top-right">
          {savedTotal > 0 ? (
            <span className="wc-saved-pill" aria-live="polite">
              <Heart size={11} fill="currentColor" aria-hidden="true" />
              {copy.savedCount(savedTotal)}
            </span>
          ) : null}
          <button type="button" className="wc-top-btn is-gold" onClick={onExitToGateway}>
            <span>{copy.toServices}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div ref={scrollerRef} className="wc-scroller" data-lenis-prevent>
        {/* ═══ SC01 — BỜ TÂY (Camera pushes toward the sea + depth parallax + typography choreography) ═══ */}
        <div ref={registerRef('west-coast')} className="wc-track wc-track-opening" data-wc-chapter="west-coast">
          <section className="wc-sticky-stage wc-opening">
            <div className="wc-opening-cam">
              <WestMediaFrame
                mediaKey={WEST_COAST_MEDIA_KEYS.westCoast}
                alt={copy.name}
                objectPosition="50% 56%"
                priority
              >
                <WestCanvas
                  drawFn={drawSunsetHorizonGlow}
                  phase={0.28}
                  maxDpr={maxDpr}
                  density={particleDensity}
                  isCompact={isCompact}
                  reducedMotion={reducedMotion}
                />
                <div className="wc-opening-scrim" aria-hidden="true" />
              </WestMediaFrame>
            </div>
            <div className="wc-opening-copy">
              <span className="wc-eyebrow">{copy.opening.chapter} · {copy.opening.eyebrow}</span>
              <h1>
                {copy.opening.title.split('\n').map((l, i) => (
                  <React.Fragment key={l}>{i > 0 ? <br /> : null}{l}</React.Fragment>
                ))}
              </h1>
              <p>{copy.opening.lead}</p>
              <button type="button" className="wc-scroll-btn" onClick={() => scrollToSection('ong-lang', 0.22)}>
                <span>{copy.opening.cta}</span>
                <ChevronDown size={15} aria-hidden="true" />
              </button>
            </div>
          </section>
        </div>

        {/* ═══ SC02 — ÔNG LANG (Cove parallax + horizontal storytelling cards) ═══ */}
        <div ref={registerRef('ong-lang')} className="wc-track wc-track-ong" data-wc-chapter="ong-lang">
          <section className="wc-sticky-stage wc-stage-band is-teal">
            <div className="wc-ong-bg">
              <WestMediaFrame
                mediaKey={WEST_COAST_MEDIA_KEYS.ongLang}
                alt={copy.ongLang.title}
                objectPosition="50% 54%"
              >
                <div className="wc-hotspot-layer">
                  {WEST_COAST_ONG_LANG_HOTSPOTS.map((spot, idx) => {
                    const Icon = HOTSPOT_ICONS[spot.icon] || Sun;
                    const active = ongLangSpotId === spot.id;
                    return (
                      <button
                        key={spot.id}
                        type="button"
                        className={`wc-icon-hotspot ${active ? 'is-active' : ''}`}
                        style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                        aria-pressed={active}
                        onClick={() => handleSelectOngSpot(spot.id, idx)}
                      >
                        <span className="wc-hotspot-icon"><Icon size={14} aria-hidden="true" /></span>
                        <span className="wc-hotspot-label">{spot[locale]?.label || spot.ko.label}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="wc-ong-scrim" aria-hidden="true" />
              </WestMediaFrame>
            </div>

            <div className="wc-ong-foreground">
              <div className="wc-ong-head">
                <span className="wc-time-stamp is-bright">{copy.ongLang.chapter} · {copy.ongLang.eyebrow}</span>
                <h2>{copy.ongLang.title}</h2>
                <p className="wc-lead-copy">{copy.ongLang.story}</p>
              </div>

              <div className="wc-ong-reel-viewport">
                <div
                  ref={ongTrackRef}
                  className="wc-ong-reel-track"
                  style={{ width: `${WEST_COAST_ONG_LANG_HOTSPOTS.length * 100}%` }}
                >
                  {WEST_COAST_ONG_LANG_HOTSPOTS.map((spot, idx) => {
                    const Icon = HOTSPOT_ICONS[spot.icon] || Sun;
                    const active = ongLangSpotId === spot.id;
                    return (
                      <article
                        key={spot.id}
                        className={`wc-ong-slide ${active ? 'is-active' : ''}`}
                        onClick={() => handleSelectOngSpot(spot.id, idx)}
                      >
                        <span className="wc-ong-slide-kicker">
                          <Icon size={13} aria-hidden="true" />
                          <span>0{idx + 1} · {spot[locale]?.label || spot.ko.label}</span>
                        </span>
                        <h3>{spot[locale]?.title || spot.ko.title}</h3>
                        <p>{spot[locale]?.text || spot.ko.text}</p>
                      </article>
                    );
                  })}
                </div>
              </div>

              <div className="wc-ong-controls">
                <div className="wc-dot-row">
                  {WEST_COAST_ONG_LANG_HOTSPOTS.map((spot, idx) => (
                    <button
                      key={spot.id}
                      type="button"
                      className={activeOngSpot.id === spot.id ? 'is-active' : ''}
                      aria-label={spot[locale]?.label || spot.ko.label}
                      onClick={() => handleSelectOngSpot(spot.id, idx)}
                    >
                      {spot[locale]?.label || spot.ko.label}
                    </button>
                  ))}
                </div>
                <WestSoftActions
                  id="wc-ong-lang"
                  title={copy.ongLang.title}
                  kind="places"
                  tipText={copy.ongLang.tip}
                  savedStore={savedStore}
                  onToggleSave={handleToggleSave}
                  labels={copy.actions}
                />
              </div>
            </div>
          </section>
        </div>

        {/* ═══ SC03 — BÃI TRƯỜNG (Continuous Day -> Golden Hour -> Rose Twilight Sun Arc) ═══ */}
        <div ref={registerRef('long-beach')} className="wc-track wc-track-sunset" data-wc-chapter="long-beach">
          <section className="wc-sticky-stage wc-sunset-stage" data-sunset-phase={activeSunset.id}>
            <div className="wc-sunset-cam">
              <WestMediaFrame
                mediaKey={WEST_COAST_MEDIA_KEYS.longBeach || activeSunset.mediaKey}
                alt={activeSunset[locale]?.title || activeSunset.ko.title}
                objectPosition="50% 60%"
                filter={sunsetFilterForProgress(effectiveSunsetP)}
                imgRef={sunsetImgRef}
              >
                <WestCanvas
                  drawFn={drawSunsetHorizonGlow}
                  phase={effectiveSunsetP}
                  phaseRefExternal={sunsetPhaseRef}
                  maxDpr={maxDpr}
                  density={particleDensity}
                  isCompact={isCompact}
                  reducedMotion={reducedMotion}
                />
                <div className="wc-sunset-wash" aria-hidden="true" />
                <div className="wc-sunset-scrim" aria-hidden="true" />
              </WestMediaFrame>
            </div>
            <div className="wc-sunset-overlay">
              <span className="wc-time-stamp is-bright">{copy.longBeach.chapter} · {copy.longBeach.eyebrow}</span>
              <h2>{copy.longBeach.title}</h2>
              <p className="wc-sunset-lead">{copy.longBeach.lead}</p>

              <div className="wc-sun-arc-wrap">
                <svg className="wc-sun-arc-svg" viewBox="0 0 100 68" aria-hidden="true">
                  <path
                    d="M 12 58 A 38 40 0 0 1 88 58"
                    fill="none"
                    stroke="rgba(246, 239, 228, 0.42)"
                    strokeWidth="1.2"
                    strokeDasharray="2 2.5"
                  />
                  <line x1="8" y1="58" x2="92" y2="58" stroke="rgba(246, 239, 228, 0.28)" strokeWidth="0.8" />
                  <circle ref={sunHaloRef} cx="32" cy="24" r="9" fill="rgba(243, 178, 103, 0.28)" />
                  <circle ref={sunCircleRef} cx="32" cy="24" r="4.8" fill="#ffd28c" />
                </svg>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={effectiveSunsetP}
                  aria-label={copy.longBeach.title}
                  className="wc-sunset-range"
                  onChange={(e) => handleManualSunset(parseFloat(e.target.value))}
                />
              </div>

              <div className="wc-sunset-dial" role="tablist" aria-label={copy.longBeach.title}>
                {WEST_COAST_SUNSET_PHASES.map((ph, idx) => (
                  <button
                    key={ph.id}
                    type="button"
                    role="tab"
                    aria-selected={sunsetIdxState === idx}
                    className={sunsetIdxState === idx ? 'is-active' : ''}
                    onClick={() => handleManualSunset(idx / Math.max(1, WEST_COAST_SUNSET_PHASES.length - 1))}
                  >
                    <Sun size={13} aria-hidden="true" />
                    <span>{ph[locale]?.label || ph.ko.label}</span>
                  </button>
                ))}
                {sunsetManualP != null ? (
                  <button type="button" className="wc-sync-btn" onClick={() => setSunsetManualP(null)}>
                    {locale === 'ko' ? '스크롤 연동' : 'Theo cuộn'}
                  </button>
                ) : null}
              </div>

              <div key={activeSunset.id} className="wc-sunset-caption" aria-live="polite">
                <h3>{activeSunset[locale]?.title || activeSunset.ko.title}</h3>
                <p>{activeSunset[locale]?.text || activeSunset.ko.text}</p>
              </div>
              <WestSoftActions
                id="wc-long-beach"
                title={copy.longBeach.title}
                kind="places"
                tipText={copy.longBeach.tip}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* ═══ SC04 — DINH CẬU (Architectural Mask Reveal + Progressive SVG Line Draw) ═══ */}
        <div ref={registerRef('dinh-cau')} className="wc-track wc-track-dinh" data-wc-chapter="dinh-cau">
          <section className="wc-sticky-stage wc-spread is-ivory">
            <div className="wc-spread-media wc-dinh-media">
              <div className="wc-dinh-mask-shell">
                <WestMediaFrame
                  mediaKey={WEST_COAST_MEDIA_KEYS.dinhCau}
                  alt={copy.dinhCau.title}
                  objectPosition="56% 42%"
                >
                  <svg className="wc-dinh-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                    <path
                      ref={dinhPathRef}
                      d="M 28 64 Q 44 58 61 48 T 58 26"
                      fill="none"
                      stroke="rgba(255, 240, 210, 0.92)"
                      strokeWidth="0.9"
                    />
                  </svg>
                  <div className="wc-hotspot-layer">
                    {WEST_COAST_DINH_CAU_NODES.map((node, idx) => (
                      <button
                        key={node.id}
                        type="button"
                        className={`wc-dinh-node ${dinhNodeId === node.id ? 'is-active' : ''}`}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        aria-pressed={dinhNodeId === node.id}
                        onClick={() => { dinhLockedRef.current = true; setDinhNodeId(node.id); }}
                      >
                        <span className="wc-dinh-num">{idx + 1}</span>
                        <span>{node[locale]?.label || node.ko.label}</span>
                      </button>
                    ))}
                  </div>
                </WestMediaFrame>
              </div>
            </div>
            <div className="wc-spread-copy">
              <span className="wc-time-stamp">{copy.dinhCau.chapter} · {copy.dinhCau.eyebrow}</span>
              <h2>{copy.dinhCau.title}</h2>
              <p className="wc-lead-copy">{copy.dinhCau.lead}</p>
              <div className="wc-tab-row" role="tablist" aria-label={copy.dinhCau.title}>
                {WEST_COAST_DINH_CAU_NODES.map((node, idx) => (
                  <button
                    key={node.id}
                    type="button"
                    role="tab"
                    aria-selected={dinhNodeId === node.id}
                    className={dinhNodeId === node.id ? 'is-active' : ''}
                    onClick={() => { dinhLockedRef.current = true; setDinhNodeId(node.id); }}
                  >
                    0{idx + 1} · {node[locale]?.label || node.ko.label}
                  </button>
                ))}
              </div>
              <div key={activeDinhNode.id} className="wc-story-body" aria-live="polite">
                <h3>{activeDinhNode[locale]?.title || activeDinhNode.ko.title}</h3>
                <p>{activeDinhNode[locale]?.text || activeDinhNode.ko.text}</p>
              </div>
              <WestSoftActions
                id="wc-dinh-cau"
                title={copy.dinhCau.title}
                kind="places"
                tipText={copy.dinhCau.tip}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* ═══ SC05 — DƯƠNG ĐÔNG (Opposing Parallax Travel Journal Storytelling) ═══ */}
        <div ref={registerRef('duong-dong')} className="wc-track wc-track-duong" data-wc-chapter="duong-dong">
          <section className="wc-sticky-stage wc-spread is-dusk is-reverse">
            <div className="wc-spread-media wc-dd-media">
              <WestMediaFrame
                mediaKey={activeDuong.mediaKey}
                alt={activeDuong[locale]?.title || activeDuong.ko.title}
                objectPosition={activeDuong.objectPosition}
              >
                {duongId === 'fish-sauce' ? (
                  <WestCanvas
                    drawFn={drawCraftSunbeams}
                    maxDpr={maxDpr}
                    density={particleDensity}
                    isCompact={isCompact}
                    reducedMotion={reducedMotion}
                  />
                ) : null}
              </WestMediaFrame>
            </div>
            <div className="wc-spread-copy wc-dd-copy">
              <div className="wc-journal-rule" aria-hidden="true"><span /></div>
              <span className="wc-time-stamp">{copy.duongDong.chapter} · {copy.duongDong.eyebrow}</span>
              <h2>{copy.duongDong.title}</h2>
              <p className="wc-lead-copy">{copy.duongDong.lead}</p>
              <div className="wc-tab-row" role="tablist" aria-label={copy.duongDong.title}>
                {WEST_COAST_DUONG_DONG_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={duongId === item.id}
                    className={duongId === item.id ? 'is-active' : ''}
                    onClick={() => { duongLockedRef.current = true; setDuongId(item.id); }}
                  >
                    {item[locale]?.label || item.ko.label}
                  </button>
                ))}
              </div>
              <div key={activeDuong.id} className="wc-story-body" aria-live="polite">
                <h3>{activeDuong[locale]?.title || activeDuong.ko.title}</h3>
                <p>{activeDuong[locale]?.story || activeDuong.ko.story}</p>
                <p className="wc-story-muted">{activeDuong[locale]?.experience || activeDuong.ko.experience}</p>
              </div>
              <WestSoftActions
                id={`wc-${activeDuong.id}`}
                title={activeDuong[locale]?.label || activeDuong.ko.label}
                kind="experiences"
                tipText={copy.duongDong.tip}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* ═══ SC06 — CHỢ ĐÊM (Day -> Night Lantern Transition & Culinary Street Exploration) ═══ */}
        <div ref={registerRef('night-market')} className="wc-track wc-track-night" data-wc-chapter="night-market">
          <section className="wc-sticky-stage wc-night-stage">
            <div className="wc-night-bg">
              <WestMediaFrame
                mediaKey={activeNight.mediaKey}
                alt={activeNight[locale]?.title || activeNight.ko.title}
                objectPosition={activeNight.objectPosition}
              >
                <WestCanvas
                  drawFn={drawLanternBokeh}
                  phaseRefExternal={nightPhaseRef}
                  maxDpr={maxDpr}
                  density={particleDensity}
                  isCompact={isCompact}
                  reducedMotion={reducedMotion}
                />
                <div className="wc-night-veil" aria-hidden="true" />
              </WestMediaFrame>
            </div>
            <div className="wc-night-overlay">
              <span className="wc-time-stamp is-bright">{copy.nightMarket.chapter} · {copy.nightMarket.eyebrow}</span>
              <h2>{copy.nightMarket.title}</h2>
              <p className="wc-lead-copy">{copy.nightMarket.lead}</p>
              <div className="wc-tab-row" role="tablist" aria-label={copy.nightMarket.title}>
                {WEST_COAST_NIGHT_ITEMS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={nightId === item.id}
                    className={nightId === item.id ? 'is-active' : ''}
                    onClick={() => { nightLockedRef.current = true; setNightId(item.id); }}
                  >
                    {item[locale]?.label || item.ko.label}
                  </button>
                ))}
              </div>
              <div key={activeNight.id} className="wc-story-body wc-night-card" aria-live="polite">
                <h3>{activeNight[locale]?.title || activeNight.ko.title}</h3>
                <p>{activeNight[locale]?.story || activeNight.ko.story}</p>
                <p className="wc-story-muted">{activeNight[locale]?.experience || activeNight.ko.experience}</p>
              </div>
              <WestSoftActions
                id={`wc-night-${activeNight.id}`}
                title={`${copy.nightMarket.title} · ${activeNight[locale]?.label || activeNight.ko.label}`}
                kind="experiences"
                tipText={copy.nightMarket.tip}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* ═══ SC07 — ẨM THỰC (Pinned Horizontal Culinary Gallery — 7 dishes!) ═══ */}
        <div ref={registerRef('culinary')} id="wc-culinary" className="wc-track wc-track-culinary" data-wc-chapter="culinary">
          <section className="wc-sticky-stage wc-tasting-section">
            <div className="wc-tasting-head">
              <span className="wc-time-stamp">{copy.culinary.chapter} · {copy.culinary.eyebrow}</span>
              <h2>{copy.culinary.title}</h2>
              <p>{copy.culinary.lead}</p>
            </div>

            <div className="wc-culinary-viewport">
              <div ref={dishTrackRef} className="wc-culinary-track">
                {WEST_COAST_DISHES.map((d, idx) => {
                  const dc = d[locale] || d.ko;
                  const active = dishId === d.id;
                  const src = getPhuQuocMediaSrc(d.mediaKey);
                  return (
                    <article
                      key={d.id}
                      role="button"
                      tabIndex={0}
                      aria-haspopup="dialog"
                      className={`wc-gallery-dish ${active ? 'is-active' : ''}`}
                      onClick={() => handleSelectDish(d.id, idx, true)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          handleSelectDish(d.id, idx, true);
                        }
                      }}
                    >
                      <div className="wc-gallery-dish-media">
                        <img src={src} alt={dc.name} decoding="async" style={{ objectPosition: d.objectPosition }} />
                        <span className="wc-gallery-num">{String(idx + 1).padStart(2, '0')} / {String(WEST_COAST_DISHES.length).padStart(2, '0')}</span>
                      </div>
                      <div className="wc-gallery-dish-body">
                        <span className="wc-dish-sub">{dc.subtitle}</span>
                        <h3>{dc.name}</h3>
                        <p className="wc-dish-intro">{dc.intro}</p>
                        <span className="wc-dish-more-cue">
                          {locale === 'ko' ? '상세 설명 보기' : 'Xem mô tả chi tiết'}
                          <ArrowRight size={13} aria-hidden="true" />
                        </span>
                      </div>
                    </article>
                  );
                })}
              </div>
            </div>

            <div className="wc-tasting-detail-bar" aria-live="polite">
              <div className="wc-detail-summary">
                <strong>{activeDishCopy.name}</strong>
                <span>{activeDishCopy.flavor}</span>
              </div>
              <dl className="wc-dish-meta-inline">
                <div><dt>{copy.culinary.labels.ingredients}</dt><dd>{activeDishCopy.ingredients}</dd></div>
                <div><dt>{copy.culinary.labels.koreanNote}</dt><dd>{activeDishCopy.koreanNote}</dd></div>
                <div><dt>{copy.culinary.labels.allergy}</dt><dd>{activeDishCopy.allergy}</dd></div>
              </dl>
              <div className="wc-detail-bar-actions">
                <button
                  type="button"
                  className="wc-soft-btn is-open"
                  onClick={() => setDishModalOpen(true)}
                >
                  <span>{locale === 'ko' ? '상세 설명' : 'Xem mô tả'}</span>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
                <WestSoftActions
                  id={`wc-dish-${activeDish.id}`}
                  title={activeDishCopy.name}
                  kind="experiences"
                  savedStore={savedStore}
                  onToggleSave={handleToggleSave}
                  labels={copy.actions}
                />
              </div>
            </div>
          </section>
        </div>

        {/* Dish Detail Description Modal (keeps exact scrollTop, 0 jump!) */}
        {dishModalOpen ? (() => {
          const dishIdx = Math.max(0, WEST_COAST_DISHES.findIndex((d) => d.id === activeDish.id));
          const dishSaved = isDiscoverySaved(savedStore, 'experiences', `wc-dish-${activeDish.id}`);
          return (
            <div
              className="wc-dish-modal-backdrop"
              role="dialog"
              aria-modal="true"
              aria-labelledby="wc-dish-modal-title"
              onClick={() => setDishModalOpen(false)}
            >
              <div className="wc-dish-modal" onClick={(e) => e.stopPropagation()}>
                <div className="wc-dish-modal-bar">
                  <span className="wc-dish-modal-count">
                    {String(dishIdx + 1).padStart(2, '0')} / {String(WEST_COAST_DISHES.length).padStart(2, '0')} · {copy.culinary.eyebrow}
                  </span>
                  <div className="wc-dish-modal-nav">
                    <button
                      type="button"
                      className="wc-dish-nav-btn"
                      onClick={() => stepDishModal(-1)}
                      aria-label={locale === 'ko' ? '이전 요리' : 'Món trước'}
                    >
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>{locale === 'ko' ? '이전' : 'Trước'}</span>
                    </button>
                    <button
                      type="button"
                      className="wc-dish-nav-btn"
                      onClick={() => stepDishModal(1)}
                      aria-label={locale === 'ko' ? '다음 요리' : 'Món tiếp theo'}
                    >
                      <span>{locale === 'ko' ? '다음' : 'Tiếp'}</span>
                      <ArrowRight size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="wc-dish-close-btn"
                      onClick={() => setDishModalOpen(false)}
                      aria-label={copy.actions.close}
                    >
                      <X size={17} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="wc-dish-modal-grid" key={activeDish.id}>
                  <div className="wc-dish-modal-left">
                    <div className="wc-dish-modal-media">
                      <img
                        src={getPhuQuocMediaSrc(activeDish.mediaKey)}
                        alt={activeDishCopy.name}
                        style={{ objectPosition: activeDish.objectPosition }}
                      />
                    </div>
                    <span className="wc-dish-sub">{activeDishCopy.subtitle}</span>
                    <h3 id="wc-dish-modal-title">{activeDishCopy.name}</h3>
                    <p className="wc-dish-modal-intro">{activeDishCopy.intro}</p>
                  </div>

                  <div className="wc-dish-modal-right">
                    <dl className="wc-dish-modal-dl">
                      <div>
                        <dt>{copy.culinary.labels.flavor}</dt>
                        <dd>{activeDishCopy.flavor}</dd>
                      </div>
                      <div>
                        <dt>{copy.culinary.labels.ingredients}</dt>
                        <dd>{activeDishCopy.ingredients}</dd>
                      </div>
                      <div>
                        <dt>{copy.culinary.labels.enjoy}</dt>
                        <dd>{activeDishCopy.enjoy}</dd>
                      </div>
                      <div>
                        <dt>{copy.culinary.labels.koreanNote}</dt>
                        <dd>{activeDishCopy.koreanNote}</dd>
                      </div>
                      <div className="is-allergy">
                        <dt>{copy.culinary.labels.allergy}</dt>
                        <dd>{activeDishCopy.allergy}</dd>
                      </div>
                    </dl>
                    <div className="wc-dish-modal-actions">
                      <button
                        type="button"
                        className={`wc-dish-save-btn ${dishSaved ? 'is-saved' : ''}`}
                        onClick={() => handleToggleSave('experiences', { id: `wc-dish-${activeDish.id}`, title: activeDishCopy.name })}
                      >
                        <Bookmark size={14} fill={dishSaved ? 'currentColor' : 'none'} aria-hidden="true" />
                        <span>{dishSaved ? copy.actions.savedExperience : copy.actions.saveExperience}</span>
                      </button>
                      <button
                        type="button"
                        className="wc-dish-dismiss-btn"
                        onClick={() => setDishModalOpen(false)}
                      >
                        {copy.actions.close}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })() : null}

        {/* ═══ SC08 — KHÉP NGÀY (Cinematic Ending & Map Return Transition) ═══ */}
        <div ref={registerRef('night-fades')} className="wc-track wc-track-ending" data-wc-chapter="night-fades">
          <section className="wc-sticky-stage wc-ending">
            <div className="wc-ending-glow" aria-hidden="true" />
            <div className="wc-ending-inner">
              <span className="wc-time-stamp">{copy.ending.chapter} · {copy.ending.eyebrow}</span>
              <h2>
                {copy.ending.title.split('\n').map((l, i) => (
                  <React.Fragment key={l}>{i > 0 ? <br /> : null}{l}</React.Fragment>
                ))}
              </h2>
              <p>{copy.ending.body}</p>
              <div className="wc-ending-actions">
                <button type="button" className="wc-btn-primary" onClick={onReturnToMap}>
                  <ArrowLeft size={16} aria-hidden="true" />
                  <span>{copy.ending.returnMap}</span>
                </button>
                <Link to={WEST_COAST_SERVICES_ROUTE} className="wc-btn-secondary">
                  <span>{copy.ending.bridge}</span>
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
              <footer className="wc-colophon">
                <strong>{copy.ending.colophonTitle}</strong>
                <p>{copy.ending.colophonNote}</p>
              </footer>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default WestCoastWorld;
