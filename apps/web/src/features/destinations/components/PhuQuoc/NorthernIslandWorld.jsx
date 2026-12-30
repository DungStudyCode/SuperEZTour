import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { recordWorldChapterProgress } from './phuQuocSessionState';
import MobileWorldNav from './mobile/MobileWorldNav';
import IslandSignatureIntro from './signatureIntro/IslandSignatureIntro';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  Compass,
  Heart,
  Info,
  MapPin,
  ShieldCheck,
  Utensils,
  X,
} from 'lucide-react';
import {
  createManagedRafLoop,
  getResponsiveImageProps,
  useRenderingTier,
} from '../../../../core/performance';
import { getPhuQuocMedia, getPhuQuocMediaSrc } from '../../data/media/phu-quoc.media';
import {
  NORTHERN_ISLAND_COAST_GANH_DAU,
  NORTHERN_ISLAND_COAST_RACH_VEM,
  NORTHERN_ISLAND_COPY,
  NORTHERN_ISLAND_CREDITS,
  NORTHERN_ISLAND_CULTURE_ITEMS,
  NORTHERN_ISLAND_DISHES,
  NORTHERN_ISLAND_FOREST_ITEMS,
  NORTHERN_ISLAND_GW_SCENES,
  NORTHERN_ISLAND_MEDIA_KEYS,
  NORTHERN_ISLAND_SAFARI_ANIMALS,
  NORTHERN_ISLAND_SAFARI_EXPERIENCES,
  NORTHERN_ISLAND_SEA_SHELL_FACTS,
  NORTHERN_ISLAND_SERVICES_ROUTE,
  NORTHERN_ISLAND_WONDER_REALMS,
} from './northernIsland.data';
import {
  isDiscoverySaved,
  readSavedDiscoveries,
  subscribeSavedDiscoveries,
  toggleSavedDiscovery,
} from './northernIslandFavorites';
import {
  drawCoastalWaterAtmosphere,
  drawCulinarySteamAtmosphere,
  drawForestAtmosphere,
  drawGanhDauSunsetFrame,
  drawGrandWorldLighting,
  drawSafariAtmosphere,
  drawVinWondersJourneyFrame,
} from './northernIslandEngine';
import './NorthernIslandWorld.css';

gsap.registerPlugin(ScrollTrigger);

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

const REALM_PROGRESS_TARGETS = Object.freeze([0.08, 0.25, 0.42, 0.59, 0.76, 0.92]);

/**
 * Double-buffered race-safe crossfade background media layer.
 * Preloads the incoming responsive image off-DOM with a monotonic request token
 * so rapid clicking never flickers, flashes black, or lands on a stale image.
 */
const CrossfadeMediaLayer = ({
  mediaKey,
  alt = '',
  objectPosition = '50% 50%',
  transform = 'scale(1.02)',
  filter = 'none',
  priority = false,
}) => {
  const media = useMemo(() => (mediaKey ? getPhuQuocMedia(mediaKey) : null), [mediaKey]);
  const props = useMemo(
    () => (media ? getResponsiveImageProps(media, { preset: 'hero', priority }) : null),
    [media, priority]
  );

  const reqTokenRef = useRef(0);
  const [layers, setLayers] = useState(() =>
    props ? { current: { ...props, alt, objectPosition, key: mediaKey }, prev: null, fading: false } : { current: null, prev: null, fading: false }
  );

  useEffect(() => {
    if (!props) {
      setLayers((s) => (s.current ? { current: null, prev: s.current, fading: true } : s));
      return undefined;
    }
    if (layers.current?.key === mediaKey) {
      return undefined;
    }
    const token = reqTokenRef.current + 1;
    reqTokenRef.current = token;

    const loader = new Image();
    loader.decoding = 'async';
    if (props.srcSet) loader.srcset = props.srcSet;
    loader.src = props.src;

    let fadeTimer = 0;
    const commit = () => {
      if (reqTokenRef.current !== token) return;
      setLayers((s) => ({
        prev: s.current?.key === mediaKey ? null : s.current,
        current: { ...props, alt, objectPosition, key: mediaKey },
        fading: Boolean(s.current && s.current.key !== mediaKey),
      }));
      fadeTimer = window.setTimeout(() => {
        if (reqTokenRef.current !== token) return;
        setLayers((s) => ({ ...s, prev: null, fading: false }));
      }, 280);
    };

    if (loader.complete && loader.naturalWidth > 0) {
      commit();
    } else {
      loader.onload = commit;
      loader.onerror = commit;
    }

    return () => {
      if (fadeTimer) window.clearTimeout(fadeTimer);
    };
  }, [mediaKey, props, alt, objectPosition]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="ni-media-stack" aria-hidden={!alt}>
      {layers.current ? (
        <img
          key={layers.current.key}
          src={layers.current.src}
          srcSet={layers.current.srcSet}
          sizes={layers.current.sizes}
          alt={layers.current.alt}
          className={`ni-bg-img ni-bg-current ${layers.fading ? 'is-crossfading' : ''}`}
          style={{ objectPosition: layers.current.objectPosition, transform, filter }}
        />
      ) : null}
      {layers.prev ? (
        <img
          src={layers.prev.src}
          srcSet={layers.prev.srcSet}
          sizes={layers.prev.sizes}
          alt=""
          aria-hidden="true"
          className="ni-bg-img ni-bg-prev"
          style={{ objectPosition: layers.prev.objectPosition, transform, filter }}
        />
      ) : null}
    </div>
  );
};

const ChapterAtmosphereCanvas = ({ drawFn, progress = 0, progressRefExternal = null, maxDpr = 1.5, isCompact = false, reducedMotion = false }) => {
  const canvasRef = useRef(null);
  const progressRef = useRef(progress);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;
    const host = canvas.parentElement;
    if (!host) return undefined;

    let cw = 1;
    let ch = 1;
    const readP = () => (progressRefExternal ? progressRefExternal.current : progressRef.current);

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      cw = Math.max(1, Math.round(rect.width));
      ch = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (reducedMotion) {
        drawFn({ ctx, width: cw, height: ch, timeMs: 1400, progress: readP(), isCompact });
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(host);
    if (reducedMotion) return () => ro?.disconnect();

    const loop = createManagedRafLoop({
      targetEl: host,
      onFrame: (ts) => {
        drawFn({ ctx, width: cw, height: ch, timeMs: ts, progress: readP(), isCompact });
      },
    });
    loop.start();

    return () => {
      loop.destroy();
      ro?.disconnect();
    };
  }, [drawFn, isCompact, reducedMotion, maxDpr, progressRefExternal]);

  return <canvas ref={canvasRef} className="ni-chapter-canvas" aria-hidden="true" />;
};

/** Contextual soft-conversion actions (Save Place / Save Experience / How to get there) */
const SoftActionRow = ({
  id,
  title,
  kind = 'places',
  howToGetText,
  savedStore,
  onToggleSave,
  labels,
}) => {
  const [showTip, setShowTip] = useState(false);
  const saved = isDiscoverySaved(savedStore, kind, id);

  return (
    <div className="ni-soft-actions-wrap">
      <div className="ni-soft-actions">
        <button
          type="button"
          className={`ni-soft-btn ${saved ? 'is-saved' : ''}`}
          aria-pressed={saved}
          onClick={() => onToggleSave(kind, { id, title })}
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

        {howToGetText ? (
          <button
            type="button"
            className={`ni-soft-btn ${showTip ? 'is-open' : ''}`}
            aria-expanded={showTip}
            onClick={() => setShowTip((v) => !v)}
          >
            <MapPin size={14} aria-hidden="true" />
            <span>{labels.howToGet}</span>
          </button>
        ) : null}

        <button
          type="button"
          className={`ni-soft-btn ${isDiscoverySaved(savedStore, 'experiences', `itin-${id}`) ? 'is-saved' : ''}`}
          aria-pressed={isDiscoverySaved(savedStore, 'experiences', `itin-${id}`)}
          onClick={() => onToggleSave('experiences', { id: `itin-${id}`, title })}
        >
          <Compass size={14} aria-hidden="true" />
          <span>
            {isDiscoverySaved(savedStore, 'experiences', `itin-${id}`)
              ? labels.addedItinerary
              : labels.addItinerary}
          </span>
        </button>
      </div>
      {showTip && howToGetText ? (
        <p className="ni-how-to-note" role="status">{howToGetText}</p>
      ) : null}
    </div>
  );
};

const NorthernIslandWorld = ({
  locale = 'ko',
  phase = 'WORLD_ACTIVE',
  onReturnToMap,
  onExitToGateway,
}) => {
  const copy = NORTHERN_ISLAND_COPY[locale] || NORTHERN_ISLAND_COPY.ko;
  const { reducedMotion, tier, maxDpr } = useRenderingTier();
  const isCompact = tier === 'LITE';
  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth <= 767 : false
  );
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(max-width: 767px)');
    const sync = () => setIsMobileViewport(mq.matches);
    sync();
    mq.addEventListener?.('change', sync);
    return () => mq.removeEventListener?.('change', sync);
  }, []);

  const stageRootRef = useRef(null);
  const scrollRef = useRef(null);
  const trackRefs = useRef({});
  const railFillRef = useRef(null);
  const railDotRef = useRef(null);
  const railAsideRef = useRef(null);
  const dishStripRef = useRef(null);
  const savedDishScrollRef = useRef(null);

  // Live progress refs read directly by Canvas 2D engines at 60/30/24 fps (0 React re-renders!)
  const wildPRef = useRef(0);
  const safariPRef = useRef(0);
  const wondersPRef = useRef(0.08);
  const gwPRef = useRef(0);
  const rachPRef = useRef(0);
  const ganhPRef = useRef(0);
  const culinaryPRef = useRef(0);

  const wildLockedRef = useRef(false);
  const safariLockedRef = useRef(false);
  const safariDetailsOpenRef = useRef(false);
  const wonderLockedRef = useRef(false);
  const gwLockedRef = useRef(false);
  const gwManualRef = useRef(null);
  const rachLockedRef = useRef(false);
  const ganhLockedRef = useRef(false);
  const cultureLockedRef = useRef(false);

  const [savedStore, setSavedStore] = useState(() => readSavedDiscoveries());
  const [activeNavId, setActiveNavId] = useState('wild');
  const [safariShowAnimals, setSafariShowAnimals] = useState(false);
  const [safariGateOpen, setSafariGateOpen] = useState(0);
  const [gwPhaseIdxState, setGwPhaseIdxState] = useState(0);
  const [activeDishScrollIdx, setActiveDishScrollIdx] = useState(0);

  // Per-chapter interactive selection states + manual-override locks so scroll NEVER overrides clicks!
  const [wildIdx, setWildIdx] = useState(0);
  const [wildLocked, setWildLocked] = useState(false);

  const [activeAnimalId, setActiveAnimalId] = useState('giraffe');
  const [safariAnimalLocked, setSafariAnimalLocked] = useState(false);
  const [safariDetailsOpen, setSafariDetailsOpen] = useState(false);

  const [wonderIdx, setWonderIdx] = useState(0);
  const [wonderLocked, setWonderLocked] = useState(false);
  const [seaShellFactId, setSeaShellFactId] = useState('reef');

  const [gwSceneId, setGwSceneId] = useState('canal');
  const [gwLocked, setGwLocked] = useState(false);
  const [gwManualP, setGwManualP] = useState(null);

  const [rachId, setRachId] = useState('starfish');
  const [rachLocked, setRachLocked] = useState(false);

  const [ganhId, setGanhId] = useState('cape');
  const [ganhLocked, setGanhLocked] = useState(false);

  const [cultureId, setCultureId] = useState('wooden-boat');
  const [cultureLocked, setCultureLocked] = useState(false);

  const [focusedDishId, setFocusedDishId] = useState(null);

  useEffect(() => { safariLockedRef.current = safariAnimalLocked; }, [safariAnimalLocked]);
  useEffect(() => {
    safariDetailsOpenRef.current = safariDetailsOpen;
    if (!safariDetailsOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setSafariDetailsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [safariDetailsOpen]);
  const showTrackText = (id) => {
    const el = trackRefs.current[id];
    if (!el) return;
    el.style.setProperty('--ni-reveal', '1');
    el.style.setProperty('--ni-reveal-y', '0px');
    el.classList.remove('is-reveal-hidden');
  };

  useEffect(() => {
    wildLockedRef.current = wildLocked;
    if (wildLocked) showTrackText('wild');
  }, [wildLocked]);
  useEffect(() => { wonderLockedRef.current = wonderLocked; if (wonderLocked) showTrackText('wonders'); }, [wonderLocked]);
  useEffect(() => { gwLockedRef.current = gwLocked; if (gwLocked) showTrackText('grand-world'); }, [gwLocked]);
  useEffect(() => { gwManualRef.current = gwManualP; }, [gwManualP]);
  useEffect(() => { rachLockedRef.current = rachLocked; if (rachLocked) showTrackText('rach-vem'); }, [rachLocked]);
  useEffect(() => { ganhLockedRef.current = ganhLocked; if (ganhLocked) showTrackText('ganh-dau'); }, [ganhLocked]);
  useEffect(() => { cultureLockedRef.current = cultureLocked; if (cultureLocked) showTrackText('culture'); }, [cultureLocked]);

  useEffect(() => subscribeSavedDiscoveries(setSavedStore), []);

  const handleToggleSave = useCallback((kind, entry) => {
    setSavedStore(toggleSavedDiscovery(kind, entry));
  }, []);

  const savedTotal =
    (savedStore.places?.length || 0) + (savedStore.experiences?.length || 0);

  const registerRef = (id) => (node) => {
    if (node) trackRefs.current[id] = node;
  };

  // GSAP ScrollTrigger engine attached strictly to `.ni-scroller` (0 pin-spacer drift, 0 wheel lock, 60fps CSS vars!)
  useEffect(() => {
    const scroller = scrollRef.current;
    const root = stageRootRef.current;
    if (!scroller || !root) return undefined;

    scroller.scrollTop = 0;

    if (reducedMotion) {
      wildPRef.current = 0.5;
      safariPRef.current = 0.72;
      wondersPRef.current = 0.08;
      gwPRef.current = 0.72;
      rachPRef.current = 0.5;
      ganhPRef.current = 0.5;
      culinaryPRef.current = 0.35;
      setSafariGateOpen(1);
      setSafariShowAnimals(true);
      setGwPhaseIdxState(3);
      return undefined;
    }

    const lastDiscrete = {
      nav: 'wild',
      wildIdx: -1,
      safariAnimals: false,
      safariGateDone: false,
      safariAnimalIdx: -1,
      wonderIdx: -1,
      gwPhase: -1,
      rachIdx: -1,
      ganhIdx: -1,
      cultureIdx: -1,
      dishIdx: -1,
    };

    const setNav = (id) => {
      if (lastDiscrete.nav !== id) {
        lastDiscrete.nav = id;
        setActiveNavId(id);
      }
    };

    const ctx = gsap.context(() => {
      // Master rail progress bar (direct GPU update)
      ScrollTrigger.create({
        id: 'ni-master-progress',
        scroller,
        start: 0,
        end: () => Math.max(1, scroller.scrollHeight - scroller.clientHeight),
        scrub: 0.2,
        onUpdate: (self) => {
          const pct = `${(clamp01(self.progress) * 100).toFixed(2)}%`;
          if (railFillRef.current) railFillRef.current.style.height = pct;
          if (railDotRef.current) railDotRef.current.style.top = pct;
          if (railAsideRef.current) railAsideRef.current.style.setProperty('--rail-p', pct);
          const openEl = root.querySelector('.ni-opening');
          if (openEl) {
            const opP = clamp01(scroller.scrollTop / Math.max(1, scroller.clientHeight));
            openEl.style.setProperty('--ni-op-scale', lerp(1.0, 1.18, opP).toFixed(4));
            openEl.style.setProperty('--ni-op-y', `${lerp(0, -48, opP).toFixed(1)}px`);
          }
        },
      });

      const IMAGE_FIRST_COUNTS = {
        wild: NORTHERN_ISLAND_FOREST_ITEMS.length,
        wonders: NORTHERN_ISLAND_WONDER_REALMS.length,
        'grand-world': 1,
        'rach-vem': NORTHERN_ISLAND_COAST_RACH_VEM.length,
        'ganh-dau': NORTHERN_ISLAND_COAST_GANH_DAU.length,
        culture: NORTHERN_ISLAND_CULTURE_ITEMS.length,
      };
      const LOCK_REFS = {
        wild: wildLockedRef,
        wonders: wonderLockedRef,
        'grand-world': gwLockedRef,
        'rach-vem': rachLockedRef,
        'ganh-dau': ganhLockedRef,
        culture: cultureLockedRef,
      };

      const computeSliceReveal = (p, count) => {
        if (count <= 1) return clamp01((p - 0.16) / 0.50);
        const scaled = clamp01(p) * count;
        const idx = Math.min(count - 1, Math.floor(scaled));
        const lp = idx === count - 1 && p >= 1 ? 1 : scaled - idx;
        const fadeIn = clamp01((lp - 0.16) / 0.50);
        if (idx === count - 1) return fadeIn;
        const fadeOut = 1 - clamp01((lp - 0.90) / 0.10);
        return Math.min(fadeIn, fadeOut);
      };

      const applyStaggerVars = (el, rev) => {
        const clamped = clamp01(rev);
        const scrimOp = clamp01(clamped / 0.35);
        el.style.setProperty('--ni-reveal', scrimOp.toFixed(3));
        el.style.setProperty('--ni-reveal-y', `${lerp(22, 0, clamped).toFixed(1)}px`);
        // Sequential top-to-bottom waterfall for direct children 1..6 of .ni-scene-content
        for (let i = 1; i <= 6; i += 1) {
          const start = (i - 1) * 0.14;
          const span = 0.28;
          const s = clamp01((clamped - start) / span);
          el.style.setProperty(`--ni-r${i}`, s.toFixed(3));
          el.style.setProperty(`--ni-ry${i}`, `${lerp(20, 0, s).toFixed(1)}px`);
        }
      };

      const bindTrack = (id, onProgress) => {
        const el = trackRefs.current[id];
        if (!el) return;
        const count = IMAGE_FIRST_COUNTS[id];
        const isImageFirst = count != null;
        if (isImageFirst) {
          applyStaggerVars(el, 0);
          el.classList.add('is-reveal-hidden');
        }
        ScrollTrigger.create({
          id: `ni-ch-${id}`,
          scroller,
          trigger: el,
          start: 'top top',
          end: () => `+=${Math.max(1, el.offsetHeight - scroller.clientHeight)}`,
          scrub: 0.35,
          onUpdate: (self) => {
            const p = clamp01(self.progress);
            el.style.setProperty('--ni-p', p.toFixed(4));
            if (isImageFirst) {
              const isLocked = !!LOCK_REFS[id]?.current;
              const rev = isLocked ? 1 : computeSliceReveal(p, count);
              applyStaggerVars(el, rev);
              el.classList.toggle('is-reveal-hidden', rev < 0.08);
            }
            if (self.isActive) setNav(id);
            onProgress?.(p, el);
          },
          onEnter: () => setNav(id),
          onEnterBack: () => setNav(id),
        });
      };

      // CH01 — Vườn quốc gia: Palm canopy parting arcs + per-stop image-first wave
      bindTrack('wild', (p, el) => {
        wildPRef.current = p;
        el.style.setProperty('--ni-wild-scale', lerp(1.02, 1.22, p).toFixed(4));
        el.style.setProperty('--ni-wild-y', `${lerp(0, -24, p).toFixed(1)}px`);
        el.style.setProperty('--ni-foliage-x', `${(Math.min(1, p * 9.5) * 86).toFixed(1)}%`);
        el.style.setProperty('--ni-foliage-y', `${(Math.min(1, p * 9.5) * 14).toFixed(1)}%`);
        el.style.setProperty('--ni-foliage-rot', `${(Math.min(1, p * 9.5) * 12).toFixed(1)}deg`);
        el.style.setProperty('--ni-foliage-op', wildLockedRef.current ? '0' : Math.max(0, 1 - p * 10.5).toFixed(3));
        if (!wildLockedRef.current) {
          const idx = Math.min(NORTHERN_ISLAND_FOREST_ITEMS.length - 1, Math.floor(clamp01(p) * NORTHERN_ISLAND_FOREST_ITEMS.length));
          if (idx !== lastDiscrete.wildIdx) {
            lastDiscrete.wildIdx = idx;
            setWildIdx(idx);
          }
        }
      });

      // CH02 — Vinpearl Safari: Seamless parting gate doors + scroll-driven 7-species photo sequence
      bindTrack('safari', (p, el) => {
        safariPRef.current = p;
        // Unlock automatically if user scrolls all the way back to closed gate so scrolling down replays sequence
        if (p < 0.04 && safariLockedRef.current && !safariDetailsOpenRef.current) {
          safariLockedRef.current = false;
          setSafariAnimalLocked(false);
        }
        const gate = safariLockedRef.current ? 1 : clamp01(p / 0.22);
        el.style.setProperty('--ni-gate-x', `${(gate * 54).toFixed(2)}%`);
        el.style.setProperty('--ni-safari-scale', lerp(1.04, 1.12, p).toFixed(4));
        const gateDone = gate >= 0.99;
        if (gateDone !== lastDiscrete.safariGateDone) {
          lastDiscrete.safariGateDone = gateDone;
          setSafariGateOpen(gateDone ? 1 : 0);
        }
        const showAnimals = safariLockedRef.current || gate >= 0.55;
        if (showAnimals !== lastDiscrete.safariAnimals) {
          lastDiscrete.safariAnimals = showAnimals;
          setSafariShowAnimals(showAnimals);
        }
        if (!safariLockedRef.current && showAnimals) {
          const sp = clamp01((p - 0.18) / 0.78);
          const idx = Math.min(
            NORTHERN_ISLAND_SAFARI_ANIMALS.length - 1,
            Math.floor(sp * NORTHERN_ISLAND_SAFARI_ANIMALS.length)
          );
          if (idx !== lastDiscrete.safariAnimalIdx) {
            lastDiscrete.safariAnimalIdx = idx;
            setActiveAnimalId(NORTHERN_ISLAND_SAFARI_ANIMALS[idx].id);
          }
        }
      });

      // CH03 — VinWonders: Iris reveal + per-realm image-first wave across all 6 worlds
      bindTrack('wonders', (p, el) => {
        const iris = clamp01(p / 0.055);
        const rad = lerp(24, 150, iris).toFixed(1);
        el.style.setProperty('--ni-iris-clip', `circle(${rad}% at 50% 48%)`);
        el.style.setProperty('--ni-wonders-scale', lerp(1.12, 1.04, iris).toFixed(4));
        wondersPRef.current = p;
        if (!wonderLockedRef.current) {
          const idx = Math.min(NORTHERN_ISLAND_WONDER_REALMS.length - 1, Math.floor(clamp01(p) * NORTHERN_ISLAND_WONDER_REALMS.length));
          if (idx !== lastDiscrete.wonderIdx) {
            lastDiscrete.wonderIdx = idx;
            setWonderIdx(idx);
          }
        }
      });

      // CH04 — Grand World: Full daylight canal first (0..0.14), text glides up, then Day -> Night sweep
      bindTrack('grand-world', (p, el) => {
        const effP = gwManualRef.current != null ? gwManualRef.current : clamp01((p - 0.18) / 0.70);
        gwPRef.current = effP;
        el.style.setProperty('--ni-gw-scale', lerp(1.02, 1.16, effP).toFixed(4));
        el.style.setProperty('--ni-gw-bright', lerp(1.08, 0.72, effP).toFixed(3));
        el.style.setProperty('--ni-gw-sat', lerp(1.06, 1.28, effP).toFixed(3));
        if (gwManualRef.current == null) {
          const ph = Math.min(4, Math.floor(effP * 4.99));
          if (ph !== lastDiscrete.gwPhase) {
            lastDiscrete.gwPhase = ph;
            setGwPhaseIdxState(ph);
          }
        }
      });

      // CH05 — Rạch Vẹm: Aerial-to-water tidal descent + per-stop image-first wave
      bindTrack('rach-vem', (p, el) => {
        rachPRef.current = p;
        el.style.setProperty('--ni-rach-scale', lerp(1.02, 1.2, p).toFixed(4));
        el.style.setProperty('--ni-rach-y', `${lerp(-18, 12, p).toFixed(1)}px`);
        if (!rachLockedRef.current) {
          const idx = Math.min(NORTHERN_ISLAND_COAST_RACH_VEM.length - 1, Math.floor(clamp01(p) * NORTHERN_ISLAND_COAST_RACH_VEM.length));
          if (idx !== lastDiscrete.rachIdx) {
            lastDiscrete.rachIdx = idx;
            setRachId(NORTHERN_ISLAND_COAST_RACH_VEM[idx].id);
          }
        }
      });

      // CH06 — Gành Dầu: Split-horizon coastal widening clip-path reveal + per-stop image-first wave
      bindTrack('ganh-dau', (p, el) => {
        ganhPRef.current = p;
        const open = clamp01(p / 0.12);
        const insetX = lerp(14, 0, open).toFixed(2);
        const insetY = lerp(8, 0, open).toFixed(2);
        el.style.setProperty('--ni-ganh-clip', `inset(${insetY}% ${insetX}% ${insetY}% ${insetX}% round ${lerp(28, 0, open).toFixed(1)}px)`);
        el.style.setProperty('--ni-ganh-scale', lerp(1.12, 1.03, open).toFixed(4));
        if (!ganhLockedRef.current) {
          const idx = Math.min(NORTHERN_ISLAND_COAST_GANH_DAU.length - 1, Math.floor(clamp01(p) * NORTHERN_ISLAND_COAST_GANH_DAU.length));
          if (idx !== lastDiscrete.ganhIdx) {
            lastDiscrete.ganhIdx = idx;
            setGanhId(NORTHERN_ISLAND_COAST_GANH_DAU[idx].id);
          }
        }
      });

      // CH07 — Văn hóa: Slow horizontal maritime parallax drift + per-stop image-first wave
      bindTrack('culture', (p, el) => {
        el.style.setProperty('--ni-cult-pan', `${lerp(-4, 4, p).toFixed(2)}%`);
        el.style.setProperty('--ni-cult-scale', lerp(1.08, 1.15, p).toFixed(4));
        if (!cultureLockedRef.current) {
          const idx = Math.min(NORTHERN_ISLAND_CULTURE_ITEMS.length - 1, Math.floor(clamp01(p) * NORTHERN_ISLAND_CULTURE_ITEMS.length));
          if (idx !== lastDiscrete.cultureIdx) {
            lastDiscrete.cultureIdx = idx;
            setCultureId(NORTHERN_ISLAND_CULTURE_ITEMS[idx].id);
          }
        }
      });

      // CH08 — Ẩm thực Bắc đảo: Pinned Horizontal Feast Table (7 dishes!)
      bindTrack('culinary', (p, el) => {
        culinaryPRef.current = p;
        const trackP = clamp01((p - 0.06) / 0.88);
        el.style.setProperty('--ni-dish-p', trackP.toFixed(4));
        if (dishStripRef.current && dishStripRef.current.parentElement) {
          const maxShift = Math.max(
            0,
            dishStripRef.current.scrollWidth - dishStripRef.current.parentElement.clientWidth
          );
          dishStripRef.current.style.transform = `translate3d(${(-maxShift * trackP).toFixed(1)}px, 0, 0)`;
        }
        const idx = Math.min(
          NORTHERN_ISLAND_DISHES.length - 1,
          Math.floor(trackP * NORTHERN_ISLAND_DISHES.length)
        );
        if (idx !== lastDiscrete.dishIdx) {
          lastDiscrete.dishIdx = idx;
          setActiveDishScrollIdx(idx);
        }
      });
    }, root);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 140);
    const onResize = () => ScrollTrigger.refresh();
    window.addEventListener('resize', onResize);

    return () => {
      window.clearTimeout(refreshId);
      window.removeEventListener('resize', onResize);
      ctx.revert();
    };
  }, [reducedMotion]);

  const jumpToChapter = useCallback(
    (id, frac = 0.22) => {
      const scroller = scrollRef.current;
      const el = trackRefs.current[id];
      if (!scroller || !el) return;
      const sTop = scroller.getBoundingClientRect().top;
      const trackStart = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
      const travel = Math.max(0, el.offsetHeight - scroller.clientHeight);
      const isMobile = typeof window !== 'undefined' && window.innerWidth <= 767;
      const targetY = Math.round(trackStart + (reducedMotion || isMobile ? 0 : travel * frac));
      scroller.scrollTo({ top: targetY, behavior: reducedMotion ? 'auto' : 'smooth' });
      setActiveNavId(id);
      recordWorldChapterProgress('bac-dao', id, 0);
    },
    [reducedMotion]
  );

  // Always start cleanly at the top opening hero when entering Northern Island
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, []);

  useEffect(() => {
    if (activeNavId) recordWorldChapterProgress('bac-dao', activeNavId, 0);
  }, [activeNavId]);

  // Discrete derived selections (zero per-pixel React re-render!)
  const activeForest = NORTHERN_ISLAND_FOREST_ITEMS[wildIdx] || NORTHERN_ISLAND_FOREST_ITEMS[0];

  const activeAnimal =
    NORTHERN_ISLAND_SAFARI_ANIMALS.find((a) => a.id === activeAnimalId) ||
    NORTHERN_ISLAND_SAFARI_ANIMALS[0];
  // PQ04-03 + PQ06-05: Photo ALWAYS matches selected animal tab from frame 0; use clean mobile portrait variant on <=767px regardless of GPU tier
  const safariBgKey = isMobileViewport && activeAnimal.mobileMediaKey ? activeAnimal.mobileMediaKey : activeAnimal.mediaKey;
  const safariBgPos = isMobileViewport && activeAnimal.mobileObjectPosition ? activeAnimal.mobileObjectPosition : activeAnimal.objectPosition;
  const gateOpen = safariAnimalLocked ? 1 : safariGateOpen;
  const isSafariAnimalRevealed = isMobileViewport || safariAnimalLocked || safariShowAnimals;

  const effectiveWonderIdx = wonderIdx;
  const activeWonder =
    NORTHERN_ISLAND_WONDER_REALMS[effectiveWonderIdx] || NORTHERN_ISLAND_WONDER_REALMS[0];
  const effectiveWonderProgress = wonderLocked
    ? REALM_PROGRESS_TARGETS[effectiveWonderIdx] ?? 0.1
    : wondersPRef.current;

  const effectiveGwScene = gwLocked
    ? NORTHERN_ISLAND_GW_SCENES.find((s) => s.id === gwSceneId) || NORTHERN_ISLAND_GW_SCENES[0]
    : NORTHERN_ISLAND_GW_SCENES[0];
  const effectiveGwP = gwManualP != null ? gwManualP : gwPRef.current;
  const gwPhaseIdx = gwManualP != null ? Math.min(4, Math.floor(gwManualP * 4.99)) : gwPhaseIdxState;
  const isGwCanal = effectiveGwScene.id === 'canal';
  const activeSeaShellFact =
    NORTHERN_ISLAND_SEA_SHELL_FACTS.find((f) => f.id === seaShellFactId) ||
    NORTHERN_ISLAND_SEA_SHELL_FACTS[0];

  const effectiveRach =
    NORTHERN_ISLAND_COAST_RACH_VEM.find((s) => s.id === rachId) || NORTHERN_ISLAND_COAST_RACH_VEM[0];
  const effectiveGanh =
    NORTHERN_ISLAND_COAST_GANH_DAU.find((s) => s.id === ganhId) || NORTHERN_ISLAND_COAST_GANH_DAU[0];
  const effectiveCulture =
    NORTHERN_ISLAND_CULTURE_ITEMS.find((s) => s.id === cultureId) || NORTHERN_ISLAND_CULTURE_ITEMS[0];

  // Dish detail open/close preserving EXACT scroll position
  const handleOpenDish = useCallback((id) => {
    if (scrollRef.current) {
      savedDishScrollRef.current = scrollRef.current.scrollTop;
    }
    setFocusedDishId(id);
  }, []);

  const handleCloseDish = useCallback(() => {
    setFocusedDishId(null);
    if (scrollRef.current && savedDishScrollRef.current != null) {
      const pos = savedDishScrollRef.current;
      savedDishScrollRef.current = null;
      window.requestAnimationFrame(() => {
        scrollRef.current?.scrollTo({ top: pos, behavior: 'instant' });
        ScrollTrigger.refresh();
      });
    }
  }, []);

  const focusedDishIdx = focusedDishId
    ? NORTHERN_ISLAND_DISHES.findIndex((d) => d.id === focusedDishId)
    : -1;
  const focusedDish = focusedDishIdx >= 0 ? NORTHERN_ISLAND_DISHES[focusedDishIdx] : null;
  const focusedDishCopy = focusedDish ? focusedDish[locale] || focusedDish.ko : null;
  const stepDish = useCallback(
    (dir) => {
      if (focusedDishIdx < 0) return;
      const next = (focusedDishIdx + dir + NORTHERN_ISLAND_DISHES.length) % NORTHERN_ISLAND_DISHES.length;
      setFocusedDishId(NORTHERN_ISLAND_DISHES[next].id);
    },
    [focusedDishIdx]
  );

  // Safari gate image (2048px wide real photo!)
  const safariGateImg = useMemo(
    () => getResponsiveImageProps(getPhuQuocMedia(NORTHERN_ISLAND_MEDIA_KEYS.safariGate), { preset: 'hero' }),
    []
  );

  const stageClass =
    phase === 'ENTERING_WORLD'
      ? 'is-entering'
      : phase === 'RETURNING_TO_MAP'
        ? 'is-returning'
        : 'is-active';

  const effectiveWildIdx = wildIdx;
  return (
    <div
      ref={stageRootRef}
      className={`ni-world-stage ${stageClass} ${reducedMotion ? 'is-reduced' : ''}`}
      data-world-id="bac-dao"
      data-northern-experience="discovery-editorial-v5-cinematic"
      data-render-tier={tier}
    >
      {/* Slim Top Navigation Bar */}
      <MobileWorldNav
        worldId="bac-dao"
        worldTitle={copy.worldName}
        locale={locale}
        chapters={copy.chaptersNav.map((c, idx) => ({ id: c.id, code: String(idx + 1).padStart(2, '0'), label: c.label }))}
        activeId={activeNavId}
        progress={Math.max(0, copy.chaptersNav.findIndex((c) => c.id === activeNavId)) / Math.max(1, copy.chaptersNav.length - 1)}
        onReturnToMap={onReturnToMap}
        onSelectChapter={(ch) => jumpToChapter(ch.id, 0)}
        onExitToGateway={onExitToGateway}
      />
      <header className="ni-topbar">
        <button type="button" className="ni-top-btn ni-back-btn pq-world-back-btn" onClick={onReturnToMap}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>{copy.backToMap}</span>
        </button>

        <div className="ni-topbar-title">
          <span className="ni-code">{copy.worldCode}</span>
          <span>{copy.worldName}</span>
          {savedTotal > 0 ? (
            <span className="ni-saved-badge" aria-live="polite">
              <Heart size={11} fill="currentColor" aria-hidden="true" />
              {copy.savedCountLabel(savedTotal)}
            </span>
          ) : null}
        </div>

        <button type="button" className="ni-top-btn ni-exit-btn" onClick={onExitToGateway}>
          <span>{copy.toServices}</span>
          <ArrowUpRight size={14} aria-hidden="true" />
        </button>
      </header>

      {/* Architectural Chapter Index Rail */}
      <aside
        ref={railAsideRef}
        className="ni-vertical-rail"
        style={{ '--rail-p': '0%' }}
        aria-label={copy.worldName}
      >
        <div className="ni-rail-head" aria-hidden="true">
          <strong>{String(Math.max(1, copy.chaptersNav.findIndex((c) => c.id === activeNavId) + 1)).padStart(2, '0')}</strong>
          <span>/ {String(copy.chaptersNav.length).padStart(2, '0')}</span>
        </div>
        <div className="ni-rail-body">
          <div className="ni-rail-track" aria-hidden="true">
            <div ref={railFillRef} className="ni-rail-fill" style={{ height: '0%' }} />
            <div ref={railDotRef} className="ni-rail-dot" style={{ top: '0%' }} />
          </div>
          <div className="ni-rail-items">
            {copy.chaptersNav.map((c, idx) => (
              <button
                key={c.id}
                type="button"
                className={activeNavId === c.id ? 'is-active' : ''}
                aria-current={activeNavId === c.id ? 'location' : undefined}
                onClick={() => jumpToChapter(c.id, 0)}
              >
                <span className="ni-rail-num">{String(idx + 1).padStart(2, '0')}</span>
                <span className="ni-rail-label">{c.label}</span>
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Internal Scroller */}
      <div
        ref={scrollRef}
        className="ni-scroller"
        data-lenis-prevent
      >
        {/* 00. PA3 SIGNATURE DESTINATION INTRO — North Phu Quoc */}
        <IslandSignatureIntro
          worldId="bac-dao"
          locale={locale}
          imageSrc={getPhuQuocMediaSrc(NORTHERN_ISLAND_MEDIA_KEYS.opening)}
          imageAlt={copy.worldName}
          scrollerRef={scrollRef}
          chapters={copy.chaptersNav.map((c, idx) => ({ id: c.id, code: String(idx + 1).padStart(2, '0'), label: c.label }))}
          onSelectChapter={(ch) => jumpToChapter(ch.id, 0)}
          reducedMotion={reducedMotion}
        />

        {/* 01. VƯỜN QUỐC GIA PHÚ QUỐC — 3 distinct real forest views */}
        <div ref={registerRef('wild')} className="ni-track ni-track-md" data-ni-chapter="wild">
          <section className="ni-sticky-scene ni-wild">
            <div className="ni-wild-cam">
              <CrossfadeMediaLayer
                mediaKey={activeForest.mediaKey}
                alt={activeForest[locale]?.title || activeForest.ko.title}
                objectPosition={activeForest.objectPosition}
                transform="scale(1.03)"
              />
            </div>
            <ChapterAtmosphereCanvas drawFn={drawForestAtmosphere} progressRefExternal={wildPRef} maxDpr={maxDpr} isCompact={isCompact} reducedMotion={reducedMotion} />
            <img
              src={getPhuQuocMediaSrc(NORTHERN_ISLAND_MEDIA_KEYS.palmLeft)}
              alt=""
              aria-hidden="true"
              className="ni-foliage ni-foliage-left"
            />
            <img
              src={getPhuQuocMediaSrc(NORTHERN_ISLAND_MEDIA_KEYS.palmRight)}
              alt=""
              aria-hidden="true"
              className="ni-foliage ni-foliage-right"
            />
            <div className="ni-scrim-bottom" aria-hidden="true" />
            <div className="ni-scene-content">
              <span className="ni-eyebrow">{copy.wild.eyebrow}</span>
              <h2>{copy.wild.title}</h2>
              <div className="ni-interactive-pills" role="tablist" aria-label={copy.wild.title}>
                {NORTHERN_ISLAND_FOREST_ITEMS.map((item, idx) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={effectiveWildIdx === idx}
                    className={effectiveWildIdx === idx ? 'is-active' : ''}
                    onClick={() => {
                      setWildIdx(idx);
                      setWildLocked(true);
                    }}
                  >
                    {item[locale]?.label || item.ko.label}
                  </button>
                ))}
              </div>
              <div key={activeForest.id} className="ni-editorial-panel" aria-live="polite">
                <h3>{activeForest[locale]?.title || activeForest.ko.title}</h3>
                <p>{activeForest[locale]?.intro || activeForest.ko.intro}</p>
                <p className="ni-editorial-detail">{activeForest[locale]?.highlight || activeForest.ko.highlight}</p>
              </div>
              <SoftActionRow
                id={`wild-${activeForest.id}`}
                title={`${copy.wild.title} · ${activeForest[locale]?.label || activeForest.ko.label}`}
                kind="places"
                howToGetText={copy.wild.howToGet}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* 02. VINPEARL SAFARI — Seamless gate + scroll-driven 7-species photo sequence + inline mini-page modal */}
        <div ref={registerRef('safari')} className="ni-track ni-safari-track" data-ni-chapter="safari">
          <section
            className="ni-sticky-scene ni-safari"
            data-active-animal={activeAnimal.id}
            data-safari-bg={safariBgKey}
            data-safari-revealed={isSafariAnimalRevealed ? 'true' : 'false'}
          >
            <div className="ni-safari-cam">
              <CrossfadeMediaLayer
                mediaKey={safariBgKey}
                alt={activeAnimal[locale]?.title || activeAnimal.ko.title}
                objectPosition={safariBgPos}
                transform={`scale(${(activeAnimal.cameraMotion?.scale || 1.04).toFixed(3)}) translate3d(${activeAnimal.cameraMotion?.x || 0}px, ${activeAnimal.cameraMotion?.y || 0}px, 0)`}
              />
            </div>
            {gateOpen < 0.99 ? (
              <div
                className="ni-safari-gate-left"
                style={{ backgroundImage: `url(${safariGateImg.src})` }}
                aria-hidden="true"
              />
            ) : null}
            {gateOpen < 0.99 ? (
              <div
                className="ni-safari-gate-right"
                style={{ backgroundImage: `url(${safariGateImg.src})` }}
                aria-hidden="true"
              />
            ) : null}
            <ChapterAtmosphereCanvas drawFn={drawSafariAtmosphere} progressRefExternal={safariPRef} maxDpr={maxDpr} isCompact={isCompact} reducedMotion={reducedMotion} />
            <div className="ni-safari-hero-scrim" aria-hidden="true" />
            <div className="ni-safari-hero-bar">
              <div className="ni-safari-hero-head">
                <span className="ni-eyebrow">{copy.safari.eyebrow}</span>
                <h2>{copy.safari.title}</h2>
                <div className="ni-safari-lead-row">
                  <p className="ni-safari-hero-lead">
                    {!isSafariAnimalRevealed
                      ? copy.safari.gateLead
                      : `${activeAnimal[locale]?.title || activeAnimal.ko.title} — ${activeAnimal[locale]?.subtitle || activeAnimal.ko.subtitle}`}
                  </p>
                  <button
                    type="button"
                    className="ni-safari-detail-cta"
                    aria-haspopup="dialog"
                    aria-expanded={safariDetailsOpen}
                    onClick={() => {
                      setSafariAnimalLocked(true);
                      setSafariDetailsOpen(true);
                    }}
                  >
                    <Info size={14} aria-hidden="true" />
                    <span>
                      {!isSafariAnimalRevealed
                        ? locale === 'ko' ? '7종 살펴보기' : 'Khám phá 7 loài'
                        : locale === 'ko' ? '상세 보기' : 'Xem chi tiết loài'}
                    </span>
                    <ArrowUpRight size={14} className="ni-safari-detail-cta-arrow" aria-hidden="true" />
                  </button>
                </div>
              </div>
              <div className="ni-safari-thumbs" role="tablist" aria-label={copy.safari.title}>
                {NORTHERN_ISLAND_SAFARI_ANIMALS.map((a) => {
                  const thumbSrc = getPhuQuocMediaSrc(a.mediaKey);
                  const isSelected = activeAnimalId === a.id && isSafariAnimalRevealed;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`ni-safari-thumb ${isSelected ? 'is-active' : ''}`}
                      onClick={() => {
                        setActiveAnimalId(a.id);
                        setSafariAnimalLocked(true);
                      }}
                    >
                      <span className="ni-safari-thumb-img">
                        <img
                          src={thumbSrc}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          style={{ objectPosition: a.objectPosition }}
                        />
                      </span>
                      <span className="ni-safari-thumb-label">{a[locale]?.label || a.ko.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        </div>

        {/* 03. VINWONDERS — Portal iris reveal + 6 Distinct Atmospheric Worlds */}
        <div ref={registerRef('wonders')} className="ni-track ni-track-xl" data-ni-chapter="wonders">
          <section
            className="ni-sticky-scene ni-wonders"
            style={{ background: activeWonder.bgTone }}
            data-active-realm={activeWonder.id}
          >
            <div className="ni-wonders-portal">
              {activeWonder.mediaKey ? (
                <CrossfadeMediaLayer
                  mediaKey={activeWonder.mediaKey}
                  alt={activeWonder[locale]?.name || activeWonder.ko.name}
                  objectPosition={activeWonder.objectPosition || '50% 50%'}
                  transform="scale(1.04)"
                />
              ) : null}
            </div>
            <ChapterAtmosphereCanvas
              drawFn={drawVinWondersJourneyFrame}
              progress={effectiveWonderProgress}
              progressRefExternal={wonderLocked ? null : wondersPRef}
              maxDpr={maxDpr}
              isCompact={isCompact}
              reducedMotion={reducedMotion}
            />
            <div className="ni-scrim-bottom" aria-hidden="true" />
            <div className="ni-scene-content">
              <span className="ni-eyebrow">{copy.wonders.eyebrow}</span>
              <h2>{copy.wonders.title}</h2>
              <div className="ni-wonders-pills" role="tablist" aria-label={copy.wonders.title}>
                {NORTHERN_ISLAND_WONDER_REALMS.map((w, idx) => (
                  <button
                    key={w.id}
                    type="button"
                    role="tab"
                    aria-selected={idx === effectiveWonderIdx}
                    className={idx === effectiveWonderIdx ? 'is-active' : ''}
                    onClick={() => {
                      setWonderIdx(idx);
                      setWonderLocked(true);
                    }}
                  >
                    <span>{w.code}</span> {w[locale]?.name || w.ko.name}
                  </button>
                ))}
              </div>
              <div key={activeWonder.id} className="ni-editorial-panel" aria-live="polite">
                <span className="ni-sub-kicker">{activeWonder.code} · {activeWonder[locale]?.subtitle || activeWonder.ko.subtitle}</span>
                <h3>{activeWonder[locale]?.name || activeWonder.ko.name}</h3>
                <p>{activeWonder[locale]?.intro || activeWonder.ko.intro}</p>
                <p className="ni-editorial-detail">{activeWonder[locale]?.experience || activeWonder.ko.experience}</p>
                {activeWonder.id === 'ocean' ? (
                  <div className="ni-seashell-explorer">
                    <div className="ni-seashell-tabs" role="tablist">
                      {NORTHERN_ISLAND_SEA_SHELL_FACTS.map((fact) => (
                        <button
                          key={fact.id}
                          type="button"
                          role="tab"
                          aria-selected={seaShellFactId === fact.id}
                          className={seaShellFactId === fact.id ? 'is-active' : ''}
                          onClick={() => setSeaShellFactId(fact.id)}
                        >
                          {fact[locale]?.label || fact.ko.label}
                        </button>
                      ))}
                    </div>
                    <p className="ni-seashell-note">
                      <strong>{activeSeaShellFact[locale]?.title || activeSeaShellFact.ko.title}:</strong>{' '}
                      {activeSeaShellFact[locale]?.desc || activeSeaShellFact.ko.desc}
                    </p>
                  </div>
                ) : null}
              </div>
              {copy.wonders.photoNote ? <p className="ni-discreet-note">{copy.wonders.photoNote}</p> : null}
              <SoftActionRow
                id={`wonders-${activeWonder.id}`}
                title={`${copy.wonders.title} · ${activeWonder[locale]?.name || activeWonder.ko.name}`}
                kind="experiences"
                howToGetText={copy.wonders.howToGet}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* 04. GRAND WORLD — 5 Real Phu Quoc Scenes + Day -> Night Canal Transformation */}
        <div ref={registerRef('grand-world')} className="ni-track ni-track-lg" data-ni-chapter="grand-world">
          <section className="ni-sticky-scene ni-gw" data-active-gw={effectiveGwScene.id}>
            <div className={`ni-gw-cam ${isGwCanal ? 'is-canal' : ''}`}>
              <CrossfadeMediaLayer
                mediaKey={effectiveGwScene.mediaKey}
                alt={effectiveGwScene[locale]?.title || effectiveGwScene.ko.title}
                objectPosition={effectiveGwScene.objectPosition}
                transform="scale(1.03)"
                filter={
                  isGwCanal
                    ? undefined
                    : 'contrast(1.06) saturate(1.12) brightness(1.04)'
                }
              />
            </div>
            {isGwCanal ? (
              <ChapterAtmosphereCanvas
                drawFn={drawGrandWorldLighting}
                progress={effectiveGwP}
                progressRefExternal={gwManualP != null ? null : gwPRef}
                maxDpr={maxDpr}
                isCompact={isCompact}
                reducedMotion={reducedMotion}
              />
            ) : null}
            <div className="ni-scrim-bottom" aria-hidden="true" />
            <div className="ni-scene-content">
              <span className="ni-eyebrow">{copy.grandWorld.eyebrow}</span>
              <h2>{copy.grandWorld.title}</h2>
              <div className="ni-interactive-pills" role="tablist" aria-label={copy.grandWorld.title}>
                {NORTHERN_ISLAND_GW_SCENES.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    role="tab"
                    aria-selected={effectiveGwScene.id === sc.id}
                    className={effectiveGwScene.id === sc.id ? 'is-active' : ''}
                    onClick={() => {
                      setGwSceneId(sc.id);
                      setGwLocked(true);
                    }}
                  >
                    {sc[locale]?.label || sc.ko.label}
                  </button>
                ))}
              </div>
              {isGwCanal ? (
                <div className="ni-gw-scrubber">
                  <div className="ni-gw-phases">
                    {copy.grandWorld.phases.map((ph, idx) => (
                      <button
                        key={ph.id}
                        type="button"
                        className={`ni-gw-phase-item ${idx === gwPhaseIdx ? 'is-active' : ''}`}
                        onClick={() => setGwManualP(idx / Math.max(1, copy.grandWorld.phases.length - 1))}
                      >
                        <span className="ni-gw-phase-bar" />
                        <strong>{ph.label}</strong>
                      </button>
                    ))}
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={effectiveGwP}
                    aria-label={copy.grandWorld.scrubberLabel || copy.grandWorld.title}
                    className="ni-gw-range"
                    onChange={(e) => {
                      const val = parseFloat(e.target.value);
                      setGwManualP(val);
                      gwPRef.current = val;
                      const el = trackRefs.current['grand-world'];
                      if (el) {
                        el.style.setProperty('--ni-gw-scale', lerp(1.02, 1.16, val).toFixed(4));
                        el.style.setProperty('--ni-gw-bright', lerp(1.08, 0.72, val).toFixed(3));
                        el.style.setProperty('--ni-gw-sat', lerp(1.06, 1.28, val).toFixed(3));
                      }
                    }}
                  />
                </div>
              ) : null}
              <div key={effectiveGwScene.id} className="ni-editorial-panel" aria-live="polite">
                <h3>{effectiveGwScene[locale]?.title || effectiveGwScene.ko.title}</h3>
                <p>{effectiveGwScene[locale]?.intro || effectiveGwScene.ko.intro}</p>
                <p className="ni-editorial-detail">{effectiveGwScene[locale]?.experience || effectiveGwScene.ko.experience}</p>
              </div>
              <SoftActionRow
                id={`gw-${effectiveGwScene.id}`}
                title={`${copy.grandWorld.title} · ${effectiveGwScene[locale]?.label || effectiveGwScene.ko.label}`}
                kind="places"
                howToGetText={copy.grandWorld.howToGet}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* 05. RẠCH VẸM — Aerial-to-water tidal descent revealing 4.7K Starfish */}
        <div ref={registerRef('rach-vem')} className="ni-track ni-track-md" data-ni-chapter="rach-vem">
          <section className="ni-sticky-scene ni-rach" data-active-rach={effectiveRach.id}>
            <div className="ni-rach-cam">
              <CrossfadeMediaLayer
                mediaKey={effectiveRach.mediaKey}
                alt={effectiveRach[locale]?.title || effectiveRach.ko.title}
                objectPosition={effectiveRach.objectPosition}
                transform="scale(1.04)"
              />
            </div>
            <ChapterAtmosphereCanvas drawFn={drawCoastalWaterAtmosphere} progressRefExternal={rachPRef} maxDpr={maxDpr} isCompact={isCompact} reducedMotion={reducedMotion} />
            <div className="ni-scrim-bottom" aria-hidden="true" />
            <div className="ni-scene-content">
              <span className="ni-eyebrow">{copy.rachVem.eyebrow}</span>
              <h2>{copy.rachVem.title}</h2>
              <div className="ni-interactive-pills" role="tablist" aria-label={copy.rachVem.title}>
                {NORTHERN_ISLAND_COAST_RACH_VEM.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    role="tab"
                    aria-selected={effectiveRach.id === sc.id}
                    className={effectiveRach.id === sc.id ? 'is-active' : ''}
                    onClick={() => {
                      setRachId(sc.id);
                      setRachLocked(true);
                    }}
                  >
                    {sc[locale]?.label || sc.ko.label}
                  </button>
                ))}
              </div>
              <div key={effectiveRach.id} className="ni-editorial-panel" aria-live="polite">
                <h3>{effectiveRach[locale]?.title || effectiveRach.ko.title}</h3>
                <p>{effectiveRach[locale]?.intro || effectiveRach.ko.intro}</p>
              </div>
              <div className="ni-ethics-banner">
                <ShieldCheck size={15} aria-hidden="true" />
                <span>{copy.rachVem.ethics}</span>
              </div>
              <SoftActionRow
                id={`rach-vem-${effectiveRach.id}`}
                title={`${copy.rachVem.title} · ${effectiveRach[locale]?.label || effectiveRach.ko.label}`}
                kind="places"
                howToGetText={copy.rachVem.howToGet}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* 06. GÀNH DẦU — Split-horizon widening reveal */}
        <div ref={registerRef('ganh-dau')} className="ni-track ni-track-md" data-ni-chapter="ganh-dau">
          <section className="ni-sticky-scene ni-ganh" data-active-ganh={effectiveGanh.id}>
            <div className="ni-ganh-portal">
              <CrossfadeMediaLayer
                mediaKey={effectiveGanh.mediaKey}
                alt={effectiveGanh[locale]?.title || effectiveGanh.ko.title}
                objectPosition={effectiveGanh.objectPosition}
                transform="scale(1.04)"
              />
            </div>
            {effectiveGanh.id === 'sunset' ? (
              <ChapterAtmosphereCanvas drawFn={drawGanhDauSunsetFrame} progressRefExternal={ganhPRef} maxDpr={maxDpr} isCompact={isCompact} reducedMotion={reducedMotion} />
            ) : null}
            <div className="ni-scrim-bottom" aria-hidden="true" />
            <div className="ni-scene-content">
              <span className="ni-eyebrow">{copy.ganhDau.eyebrow}</span>
              <h2>{copy.ganhDau.title}</h2>
              <div className="ni-interactive-pills" role="tablist" aria-label={copy.ganhDau.title}>
                {NORTHERN_ISLAND_COAST_GANH_DAU.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    role="tab"
                    aria-selected={effectiveGanh.id === sc.id}
                    className={effectiveGanh.id === sc.id ? 'is-active' : ''}
                    onClick={() => {
                      setGanhId(sc.id);
                      setGanhLocked(true);
                    }}
                  >
                    {sc[locale]?.label || sc.ko.label}
                  </button>
                ))}
              </div>
              <div key={effectiveGanh.id} className="ni-editorial-panel" aria-live="polite">
                <h3>{effectiveGanh[locale]?.title || effectiveGanh.ko.title}</h3>
                <p>{effectiveGanh[locale]?.intro || effectiveGanh.ko.intro}</p>
                <p className="ni-editorial-detail">{effectiveGanh[locale]?.experience || effectiveGanh.ko.experience}</p>
              </div>
              <SoftActionRow
                id={`ganh-dau-${effectiveGanh.id}`}
                title={`${copy.ganhDau.title} · ${effectiveGanh[locale]?.label || effectiveGanh.ko.label}`}
                kind="places"
                howToGetText={copy.ganhDau.howToGet}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* 07. CULTURE — Horizontal maritime drift */}
        <div ref={registerRef('culture')} className="ni-track ni-track-sm" data-ni-chapter="culture">
          <section className="ni-sticky-scene ni-culture" data-active-culture={effectiveCulture.id}>
            <div className="ni-culture-cam">
              <CrossfadeMediaLayer
                mediaKey={effectiveCulture.mediaKey}
                alt={effectiveCulture[locale]?.title || effectiveCulture.ko.title}
                objectPosition={effectiveCulture.objectPosition}
                transform="scale(1.04)"
              />
            </div>
            <div className="ni-scrim-bottom" aria-hidden="true" />
            <div className="ni-scene-content">
              <span className="ni-eyebrow">{copy.culture.eyebrow}</span>
              <h2>{copy.culture.title}</h2>
              <div className="ni-interactive-pills" role="tablist" aria-label={copy.culture.title}>
                {NORTHERN_ISLAND_CULTURE_ITEMS.map((sc) => (
                  <button
                    key={sc.id}
                    type="button"
                    role="tab"
                    aria-selected={effectiveCulture.id === sc.id}
                    className={effectiveCulture.id === sc.id ? 'is-active' : ''}
                    onClick={() => {
                      setCultureId(sc.id);
                      setCultureLocked(true);
                    }}
                  >
                    {sc[locale]?.label || sc.ko.label}
                  </button>
                ))}
              </div>
              <div key={effectiveCulture.id} className="ni-editorial-panel" aria-live="polite">
                <h3>{effectiveCulture[locale]?.title || effectiveCulture.ko.title}</h3>
                <p>{effectiveCulture[locale]?.intro || effectiveCulture.ko.intro}</p>
                <p className="ni-editorial-detail">{effectiveCulture[locale]?.experience || effectiveCulture.ko.experience}</p>
              </div>
              <SoftActionRow
                id={`culture-${effectiveCulture.id}`}
                title={`${copy.culture.title} · ${effectiveCulture[locale]?.label || effectiveCulture.ko.label}`}
                kind="experiences"
                howToGetText={copy.culture.howToGet}
                savedStore={savedStore}
                onToggleSave={handleToggleSave}
                labels={copy.actions}
              />
            </div>
          </section>
        </div>

        {/* 08. CULINARY — Pinned Horizontal Feast Table & Focus View */}
        <div ref={registerRef('culinary')} className="ni-track ni-track-lg" data-ni-chapter="culinary">
          <section className="ni-sticky-scene ni-culinary-stage">
            <ChapterAtmosphereCanvas drawFn={drawCulinarySteamAtmosphere} progressRefExternal={culinaryPRef} maxDpr={maxDpr} isCompact={isCompact} reducedMotion={reducedMotion} />
            <div className={`ni-culinary-inner ${focusedDish ? 'is-dish-focused' : ''}`}>
              <span className="ni-eyebrow">{copy.culinary.eyebrow}</span>
              <h2>{copy.culinary.title}</h2>
              <p className="ni-culinary-sub">{copy.culinary.lead}</p>

              {!focusedDish ? (
                <>
                  <div className="ni-spotlight-viewport">
                    <div ref={dishStripRef} className="ni-spotlight-strip">
                      {NORTHERN_ISLAND_DISHES.map((d, idx) => {
                        const dc = d[locale] || d.ko;
                        const isCenter = idx === activeDishScrollIdx;
                        const thumbSrc = d.mediaKey ? getPhuQuocMediaSrc(d.mediaKey) : null;
                        return (
                          <button
                            key={d.id}
                            type="button"
                            className={`ni-spotlight-dish ${isCenter ? 'is-center' : ''}`}
                            onClick={() => handleOpenDish(d.id)}
                          >
                            {thumbSrc ? (
                              <div className="ni-dish-thumb">
                                <img src={thumbSrc} alt={dc.name} loading="lazy" style={{ objectPosition: d.objectPosition || '50% 50%' }} />
                              </div>
                            ) : (
                              <div className="ni-dish-thumb is-editorial">
                                <Utensils size={18} aria-hidden="true" />
                                <span>{String(idx + 1).padStart(2, '0')}</span>
                              </div>
                            )}
                            <h3>{dc.name}</h3>
                            <span className="ni-origin-tag">{dc.originLabel}</span>
                            {isCenter ? <p>{dc.flavor}</p> : null}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="ni-dish-progress" aria-label={copy.culinary.title}>
                    <div className="ni-dish-progress-row">
                      <span className="ni-dish-counter">
                        {String(activeDishScrollIdx + 1).padStart(2, '0')} / {String(NORTHERN_ISLAND_DISHES.length).padStart(2, '0')}
                      </span>
                      <span className="ni-dish-hint">
                        {locale === 'ko' ? '아래로 스크롤하여 다음 요리 보기' : 'Cuộn xuống để xem từng món'}
                      </span>
                    </div>
                    <div className="ni-dish-track-bar" aria-hidden="true">
                      <span className="ni-dish-track-fill" />
                    </div>
                    <div className="ni-dish-dots" role="tablist" aria-label={copy.culinary.title}>
                      {NORTHERN_ISLAND_DISHES.map((d, idx) => {
                        const dc = d[locale] || d.ko;
                        return (
                          <button
                            key={`dot-${d.id}`}
                            type="button"
                            role="tab"
                            aria-selected={idx === activeDishScrollIdx}
                            aria-label={dc.name}
                            className={`ni-dish-dot ${idx === activeDishScrollIdx ? 'is-active' : ''}`}
                            onClick={() => {
                              const scroller = scrollRef.current;
                              const el = trackRefs.current.culinary;
                              if (!scroller || !el) return;
                              const sTop = scroller.getBoundingClientRect().top;
                              const start = el.getBoundingClientRect().top - sTop + scroller.scrollTop;
                              const travel = Math.max(0, el.offsetHeight - scroller.clientHeight);
                              const frac = 0.06 + (idx / Math.max(1, NORTHERN_ISLAND_DISHES.length - 1)) * 0.88;
                              scroller.scrollTo({
                                top: Math.round(start + travel * frac),
                                behavior: reducedMotion ? 'auto' : 'smooth',
                              });
                            }}
                          />
                        );
                      })}
                    </div>
                  </div>
                </>
              ) : (
                <div className="ni-dish-focus" aria-live="polite">
                  <div className="ni-dish-focus-bar">
                    <button type="button" onClick={handleCloseDish}>
                      <ArrowLeft size={14} aria-hidden="true" />
                      <span>{copy.culinary.backToList}</span>
                    </button>
                    <div className="ni-dish-focus-nav">
                      <button type="button" onClick={() => stepDish(-1)}>
                        <ArrowLeft size={14} aria-hidden="true" />
                        <span>{copy.culinary.prevDish}</span>
                      </button>
                      <span>{focusedDishIdx + 1} / {NORTHERN_ISLAND_DISHES.length}</span>
                      <button type="button" onClick={() => stepDish(1)}>
                        <span>{copy.culinary.nextDish}</span>
                        <ArrowRight size={14} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <div className="ni-dish-focus-body">
                    <div className="ni-focus-left">
                      {focusedDish.mediaKey ? (
                        <div className="ni-focus-photo">
                          <img
                            src={getPhuQuocMediaSrc(focusedDish.mediaKey)}
                            alt={focusedDishCopy.name}
                            style={{ objectPosition: focusedDish.objectPosition || '50% 50%' }}
                          />
                        </div>
                      ) : (
                        <p className="ni-photo-pending">{copy.culinary.photoPending}</p>
                      )}
                      <span className="ni-origin-tag">{focusedDishCopy.originLabel}</span>
                      <h3>{focusedDishCopy.name}</h3>
                      <p className="ni-focus-story">{focusedDishCopy.story}</p>
                      <SoftActionRow
                        id={`dish-${focusedDish.id}`}
                        title={focusedDishCopy.name}
                        kind="experiences"
                        savedStore={savedStore}
                        onToggleSave={handleToggleSave}
                        labels={copy.actions}
                      />
                    </div>
                    <dl className="ni-focus-meta">
                      <div><dt>{copy.culinary.fields.ingredients}</dt><dd>{focusedDishCopy.ingredients}</dd></div>
                      <div><dt>{copy.culinary.fields.flavor}</dt><dd>{focusedDishCopy.flavor}</dd></div>
                      <div><dt>{copy.culinary.fields.method}</dt><dd>{focusedDishCopy.method}</dd></div>
                      <div><dt>{copy.culinary.fields.enjoy}</dt><dd>{focusedDishCopy.enjoy}</dd></div>
                      <div><dt>{copy.culinary.fields.allergy}</dt><dd>{focusedDishCopy.allergy}</dd></div>
                    </dl>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>

        {/* 09. EDITORIAL BRIDGE & DISCREET COLOPHON */}
        <section className="ni-ending">
          <div className="ni-ending-inner">
            <span className="ni-eyebrow">{copy.ending.eyebrow}</span>
            <h2>
              {copy.ending.title.split('\n').map((l, i) => (
                <React.Fragment key={l}>{i > 0 ? <br /> : null}{l}</React.Fragment>
              ))}
            </h2>
            <p>{copy.ending.body}</p>
            <div className="ni-ending-actions">
              <button type="button" className="ni-btn-primary" onClick={onReturnToMap}>
                <ArrowLeft size={16} aria-hidden="true" />
                <span>{copy.ending.returnMap}</span>
              </button>
              <Link to={NORTHERN_ISLAND_SERVICES_ROUTE} className="ni-btn-secondary">
                <span>{copy.ending.bridgeLabel}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            </div>
            <footer className="ni-colophon">
              <strong>{copy.ending.colophonTitle}</strong>
              <p>{copy.ending.colophonNote}</p>
              <p className="ni-colophon-list">{NORTHERN_ISLAND_CREDITS.join(' · ')}</p>
            </footer>
          </div>
        </section>
      </div>

      {/* Inline Safari Species Mini-Page Modal — opens right over the live fullscreen Safari scene */}
      {safariDetailsOpen ? (
        <div
          className="ni-safari-modal-backdrop"
          role="presentation"
          onClick={() => setSafariDetailsOpen(false)}
        >
          <div
            className="ni-safari-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ni-safari-modal-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ni-safari-modal-head">
              <div className="ni-safari-details-tabs" role="tablist" aria-label={copy.safari.title}>
                {NORTHERN_ISLAND_SAFARI_ANIMALS.map((a) => {
                  const isSelected = activeAnimalId === a.id;
                  return (
                    <button
                      key={`modal-${a.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      className={`ni-safari-detail-tab ${isSelected ? 'is-active' : ''}`}
                      onClick={() => {
                        setActiveAnimalId(a.id);
                        setSafariAnimalLocked(true);
                      }}
                    >
                      {a[locale]?.label || a.ko.label}
                    </button>
                  );
                })}
              </div>
              <button
                type="button"
                className="ni-safari-modal-close"
                aria-label={locale === 'ko' ? '닫기' : 'Đóng'}
                onClick={() => setSafariDetailsOpen(false)}
              >
                <X size={18} aria-hidden="true" />
              </button>
            </div>

            <div className="ni-safari-modal-body">
              <div key={activeAnimal.id} className="ni-safari-details-grid">
                <figure className="ni-safari-details-media">
                  <div className="ni-safari-details-frame">
                    <img
                      src={getPhuQuocMediaSrc(safariBgKey)}
                      alt={activeAnimal[locale]?.title || activeAnimal.ko.title}
                      style={{ objectPosition: safariBgPos }}
                    />
                  </div>
                </figure>

                <div className="ni-safari-details-copy">
                  <span className="ni-sub-kicker">{activeAnimal[locale]?.subtitle || activeAnimal.ko.subtitle}</span>
                  <h3 id="ni-safari-modal-title">{activeAnimal[locale]?.title || activeAnimal.ko.title}</h3>
                  <p className="ni-safari-details-intro">{activeAnimal[locale]?.intro || activeAnimal.ko.intro}</p>
                  <div className="ni-safari-facts">
                    <div>
                      <small>{locale === 'ko' ? '서식지' : 'Môi trường sống'}</small>
                      <span>{activeAnimal[locale]?.habitat || activeAnimal.ko.habitat}</span>
                    </div>
                    <div>
                      <small>{locale === 'ko' ? '흥미로운 특징' : 'Đặc điểm thú vị'}</small>
                      <span>{activeAnimal[locale]?.funFact || activeAnimal.ko.funFact}</span>
                    </div>
                  </div>
                  <p className="ni-editorial-detail">{activeAnimal[locale]?.experience || activeAnimal.ko.experience}</p>
                  <SoftActionRow
                    id={`safari-${activeAnimal.id}`}
                    title={`${copy.safari.title} · ${activeAnimal[locale]?.label || activeAnimal.ko.label}`}
                    kind="experiences"
                    howToGetText={copy.safari.howToGet}
                    savedStore={savedStore}
                    onToggleSave={handleToggleSave}
                    labels={copy.actions}
                  />
                </div>
              </div>

              <div className="ni-safari-exp-strip">
                {NORTHERN_ISLAND_SAFARI_EXPERIENCES.map((exp) => (
                  <div key={exp.id} className="ni-safari-exp-item">
                    <strong>{exp[locale]?.title || exp.ko.title}</strong>
                    <span>{exp[locale]?.desc || exp.ko.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default NorthernIslandWorld;
