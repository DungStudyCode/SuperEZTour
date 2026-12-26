import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../../context/LanguageContext';
import { getLenis } from '../../../../../utils/lenisManager';
import { getResponsiveCinematicProfile } from '../../../../../core/performance';
import { DA_NANG_STORY_COPY, DA_NANG_STORY_MEDIA } from './daNangFilm.data';
import { DESTINATION_FACT_ICONS, VietnamFlightMotif } from './DestinationFilmIcons';
import './DaNangDestinationFilm.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Total master scroll timeline units (1 unit = 1vh on desktop):
 *   Scene 01 — First Impression:              0   .. 140 (140vh)
 *   Scene 02 — Why Da Nang?:                140   .. 360 (220vh)
 *   Scene 03 — Designed for Your Holiday:   360   .. 600 (240vh)
 *   Scene 04 — The Beauty of Central VN:    600   .. 820 (220vh)
 *   Scene 05 — Travel at a Glance:          820   .. 980 (160vh)
 *   Total:                                  980vh
 */
const TOTAL_TIMELINE_VH = 980;

const SCENE_BOUNDS = Object.freeze([
  { id: 'first-impression', start: 0, end: 140, hold: 68 },
  { id: 'why-da-nang', start: 140, end: 360, hold: 248 },
  { id: 'holiday-styles', start: 360, end: 600, hold: 472 },
  { id: 'central-vietnam', start: 600, end: 820, hold: 676 },
  { id: 'travel-at-a-glance', start: 820, end: 980, hold: 905 },
]);

/**
 * Pixel-traced Son Tra mountain ridge silhouette from da-nang-arrival-panorama.jpg (1600×900).
 * Shifted downward inside the SVG canvas by SKY_SHIFT_Y (+112) with a seamless sunrise sky
 * extension above so "DA NANG" sits 85–90% open in the sky and only 10–15% of its foot rests
 * behind the emerald ridge across every viewport aspect ratio (zero Navbar or viewport clipping).
 */
const SKY_SHIFT_Y = 112;

const SON_TRA_RIDGE_PATH =
  'M0,182 L20,183 L40,185 L60,190 L80,198 L100,200 L120,205 L140,212 L160,245 ' +
  'L180,258 L200,245 L220,214 L240,211 L260,211 L280,217 L300,221 L320,221 ' +
  'L340,216 L360,212 L380,207 L400,207 L420,208 L440,208 L460,203 L480,195 ' +
  'L500,187 L520,184 L540,175 L560,170 L580,170 L600,170 L620,170 L640,176 ' +
  'L660,179 L680,179 L700,179 L720,179 L740,179 L760,179 L780,179 L800,183 ' +
  'L820,183 L840,182 L860,178 L880,178 L900,171 L920,165 L940,158 L960,158 ' +
  'L980,157 L1000,157 L1020,169 L1040,169 L1060,166 L1080,159 L1100,154 ' +
  'L1120,154 L1140,164 L1160,171 L1180,181 L1200,185 L1220,188 L1240,194 ' +
  'L1260,194 L1280,194 L1300,204 L1320,207 L1340,209 L1360,210 L1380,212 ' +
  'L1400,223 L1420,225 L1440,233 L1460,237 L1480,238 L1500,238 L1520,262 ' +
  'L1540,262 L1560,262 L1580,262 L1600,262 L1600,900 L0,900 Z';

const HOLIDAY_FOCAL_POSITIONS = Object.freeze({
  family: '50% 60%',
  couple: '50% 42%',
  golf: '50% 52%',
  relaxation: '50% 48%',
});

// WEB-PERF-08: Universal Responsive Cinematic Standard — ONLY prefers-reduced-motion enters static flow
const FLOW_MEDIA_QUERY = '(prefers-reduced-motion: reduce)';

const getInitialFlowMode = () => {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia(FLOW_MEDIA_QUERY).matches;
};

const resolveSceneIndex = (timelinePos) => {
  for (let i = SCENE_BOUNDS.length - 1; i >= 0; i -= 1) {
    if (timelinePos >= SCENE_BOUNDS[i].start) {
      return i;
    }
  }
  return 0;
};

const renderMultiline = (text) =>
  String(text || '')
    .split('\n')
    .map((line, idx, arr) => (
      <React.Fragment key={`${idx}-${line}`}>
        {line}
        {idx < arr.length - 1 ? <br /> : null}
      </React.Fragment>
    ));

/**
 * Shared pixel-locked Depth Mask SVG for Scene 01 (both Desktop & Responsive Flow).
 * Keeps base panorama, monumental "DA NANG" typography, and Son Tra mountain cutout
 * in the exact same 1600×900 coordinate system so only 10–15% of the letter feet are
 * tucked behind the mountain ridge across all screen ratios.
 */
const FirstImpressionDepthCanvas = ({ idPrefix, title, alt, titleGroupRef }) => (
  <svg
    className="sdf-depth-svg"
    viewBox="0 0 1600 900"
    preserveAspectRatio="xMidYMid slice"
    role="img"
    aria-label={alt}
  >
    <defs>
      {/* Seamless sunrise sky gradient sampled directly from da-nang-arrival-panorama.jpg */}
      <linearGradient id={`${idPrefix}-sky-horiz`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stopColor="#ADC8DB" />
        <stop offset="28%" stopColor="#AFC7DB" />
        <stop offset="52%" stopColor="#BACDDA" />
        <stop offset="78%" stopColor="#DEDFDB" />
        <stop offset="100%" stopColor="#FAF2E6" />
      </linearGradient>

      {/* Subtle zenith depth tint so monumental ivory letters carry refined contrast */}
      <linearGradient id={`${idPrefix}-sky-zenith`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1B3657" stopOpacity="0.26" />
        <stop offset="46%" stopColor="#1B3657" stopOpacity="0.08" />
        <stop offset="100%" stopColor="#1B3657" stopOpacity="0" />
      </linearGradient>

      {/* Soft top-edge feather blending panorama seamlessly into the extended morning sky */}
      <linearGradient id={`${idPrefix}-feather-grad`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#000000" />
        <stop offset="11%" stopColor="#FFFFFF" />
        <stop offset="100%" stopColor="#FFFFFF" />
      </linearGradient>
      <mask id={`${idPrefix}-sky-feather`}>
        <rect
          x="0"
          y={SKY_SHIFT_Y}
          width="1600"
          height="900"
          fill={`url(#${idPrefix}-feather-grad)`}
        />
      </mask>

      {/* Precision Son Tra mountain ridge cutout aligned to shifted panorama */}
      <clipPath id={`${idPrefix}-ridge-clip`}>
        <path d={SON_TRA_RIDGE_PATH} transform={`translate(0, ${SKY_SHIFT_Y})`} />
      </clipPath>

      {/* Subtle atmospheric letter shadow */}
      <filter id={`${idPrefix}-title-glow`} x="-10%" y="-20%" width="120%" height="140%">
        <feDropShadow dx="0" dy="8" stdDeviation="12" floodColor="#0B1E3B" floodOpacity="0.22" />
      </filter>
    </defs>

    {/* Layer 0: Seamless extended morning sky */}
    <rect x="0" y="0" width="1600" height="360" fill={`url(#${idPrefix}-sky-horiz)`} />
    <rect x="0" y="0" width="1600" height="340" fill={`url(#${idPrefix}-sky-zenith)`} />

    {/* Layer 1: Full-bleed aerial Da Nang panorama (shifted down +112 for generous sky headroom) */}
    <image
      href={DA_NANG_STORY_MEDIA.firstImpression}
      x="0"
      y={SKY_SHIFT_Y}
      width="1600"
      height="900"
      preserveAspectRatio="none"
      mask={`url(#${idPrefix}-sky-feather)`}
    />

    {/* Layer 2: Monumental "DA NANG" rising cleanly behind Son Tra ridge (only 10–15% foot tucked) */}
    <g ref={titleGroupRef} className="sdf-s1-svg-title-group">
      <text
        x="800"
        y="293"
        textAnchor="middle"
        className="sdf-s1-svg-title"
        filter={`url(#${idPrefix}-title-glow)`}
      >
        {title}
      </text>
    </g>

    {/* Layer 3: Foreground Son Tra mountain ridge & coastal skyline cutout */}
    <image
      href={DA_NANG_STORY_MEDIA.firstImpression}
      x="0"
      y={SKY_SHIFT_Y}
      width="1600"
      height="900"
      preserveAspectRatio="none"
      clipPath={`url(#${idPrefix}-ridge-clip)`}
    />
  </svg>
);

const DaNangDestinationFilm = () => {
  const { isKorean } = useLanguage();
  const copy = isKorean ? DA_NANG_STORY_COPY.ko : DA_NANG_STORY_COPY.vi;

  const [useFlowLayout, setUseFlowLayout] = useState(getInitialFlowMode);
  const [activeHolidayId, setActiveHolidayId] = useState('family');
  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [activeCentralIdx, setActiveCentralIdx] = useState(0);

  const sectionRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const lastSceneIdxRef = useRef(0);
  const lastCentralIdxRef = useRef(0);

  // Scene 01 refs
  const s1LayerRef = useRef(null);
  const s1CameraRef = useRef(null);
  const s1TitleRef = useRef(null);
  const s1CaptionRef = useRef(null);

  // Scene 02 refs
  const s2LayerRef = useRef(null);
  const s2SeaPlateRef = useRef(null);
  const s2CityPlateRef = useRef(null);
  const s2PeoplePlateRef = useRef(null);
  const s2EditorialRef = useRef(null);

  // Scene 03 refs
  const s3LayerRef = useRef(null);
  const s3HeaderRef = useRef(null);
  const s3GalleryRef = useRef(null);

  // Scene 04 refs
  const s4LayerRef = useRef(null);
  const s4HeaderRef = useRef(null);
  const s4ViewportRef = useRef(null);
  const s4TrackRef = useRef(null);
  const s4ProgressFillRef = useRef(null);

  // Scene 05 refs
  const s5LayerRef = useRef(null);
  const s5HeaderRef = useRef(null);
  const s5FactRefs = useRef([]);
  const s5FootRef = useRef(null);

  // Quick navigation dock + unified per-scene scroll progress bar ref
  const navDockRef = useRef(null);
  const dockProgressFillRef = useRef(null);

  // Warm Scene 02–04 photographs during browser idle time after Screen 02 mounts
  useEffect(() => {
    const urls = [
      DA_NANG_STORY_MEDIA.whyDaNang.sea,
      DA_NANG_STORY_MEDIA.whyDaNang.city,
      DA_NANG_STORY_MEDIA.whyDaNang.people,
      ...Object.values(DA_NANG_STORY_MEDIA.holidayStyles),
      ...Object.values(DA_NANG_STORY_MEDIA.centralVietnam),
    ];

    const preload = () => {
      urls.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
      });
    };

    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(preload, { timeout: 1400 });
      return () => window.cancelIdleCallback(id);
    }

    const timer = window.setTimeout(preload, 500);
    return () => window.clearTimeout(timer);
  }, []);

  // Observe responsive & reduced-motion mode
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const mq = window.matchMedia(FLOW_MEDIA_QUERY);
    const syncMode = () => setUseFlowLayout(mq.matches);
    syncMode();

    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncMode);
      return () => mq.removeEventListener('change', syncMode);
    }

    mq.addListener(syncMode);
    return () => mq.removeListener(syncMode);
  }, []);

  // Desktop pinned 5-scene master ScrollTrigger (980vh)
  // Uses useEffect + refreshPriority: -1 so #discover always orders strictly AFTER Screen 01's pin.
  // Intentionally excludes `isKorean` so switching KO/VI mid-scroll preserves exact reading position.
  useEffect(() => {
    if (useFlowLayout || !sectionRef.current) {
      scrollTriggerRef.current = null;
      return undefined;
    }

    const syncProgressDerivedUI = (progress) => {
      const t = progress * TOTAL_TIMELINE_VH;
      const nextScene = resolveSceneIndex(t);

      if (nextScene !== lastSceneIdxRef.current) {
        lastSceneIdxRef.current = nextScene;
        setActiveSceneIdx(nextScene);
      }

      // Unified per-scene scroll progress indicator (0 -> 1 inside active scene; forward & reverse)
      const activeBounds = SCENE_BOUNDS[nextScene];
      const sceneLocalProgress = Math.max(
        0,
        Math.min(1, (t - activeBounds.start) / (activeBounds.end - activeBounds.start))
      );
      if (dockProgressFillRef.current) {
        dockProgressFillRef.current.style.transform = `scaleX(${sceneLocalProgress})`;
      }

      // Sync Scene 04 coastal route bar (4 stops across t = 686..780)
      const routeProgress = Math.max(0, Math.min(1, (t - 686) / 94));
      if (s4ProgressFillRef.current) {
        s4ProgressFillRef.current.style.transform = `scaleX(${routeProgress})`;
      }
      const nextStop = Math.min(3, Math.floor(routeProgress * 3.999));
      if (nextStop !== lastCentralIdxRef.current) {
        lastCentralIdxRef.current = nextStop;
        setActiveCentralIdx(nextStop);
      }

      // Sync quick-nav dock visibility & theme (Warm Ivory during Scene 05)
      if (navDockRef.current) {
        const showNav = progress > 0.004 && progress < 0.994;
        navDockRef.current.dataset.visible = showNav ? 'true' : 'false';
        navDockRef.current.dataset.theme = t >= 828 ? 'ivory' : 'dark';
      }
    };

    const ctx = gsap.context(() => {
      // Strict initial state: ZERO premature content before user scrolls into each scene
      gsap.set(s1LayerRef.current, { autoAlpha: 1 });
      gsap.set(s1CameraRef.current, { scale: 1.055, yPercent: 0 });
      gsap.set(s1TitleRef.current, { autoAlpha: 0, y: 118 });
      gsap.set(s1CaptionRef.current, { autoAlpha: 0, y: 24 });

      gsap.set(s2LayerRef.current, { autoAlpha: 0 });
      gsap.set(s2SeaPlateRef.current, {
        clipPath: 'inset(0% 100% 0% 0%)',
        y: 16,
        scale: 1.05,
      });
      gsap.set(s2CityPlateRef.current, {
        clipPath: 'inset(100% 0% 0% 0%)',
        y: 38,
        scale: 1.06,
      });
      gsap.set(s2PeoplePlateRef.current, {
        clipPath: 'inset(0% 0% 100% 0%)',
        y: 28,
        scale: 1.05,
      });
      gsap.set(s2EditorialRef.current, { autoAlpha: 0, y: 30 });

      gsap.set(s3LayerRef.current, { autoAlpha: 0 });
      gsap.set(s3HeaderRef.current, { autoAlpha: 0, y: 26 });
      gsap.set(s3GalleryRef.current, { autoAlpha: 0, y: 36 });

      gsap.set(s4LayerRef.current, { autoAlpha: 0 });
      gsap.set(s4HeaderRef.current, { autoAlpha: 0, y: 24 });
      gsap.set(s4TrackRef.current, { x: 0, autoAlpha: 0, y: 22 });

      gsap.set(s5LayerRef.current, { autoAlpha: 0 });
      gsap.set(s5HeaderRef.current, { autoAlpha: 0, y: 22 });
      const factNodes = s5FactRefs.current.filter(Boolean);
      gsap.set(factNodes, { autoAlpha: 0, y: 24 });
      gsap.set(s5FootRef.current, { autoAlpha: 0, y: 12 });

      const getHorizontalTravel = () => {
        if (!s4ViewportRef.current || !s4TrackRef.current) return 0;
        const overflow = s4TrackRef.current.scrollWidth - s4ViewportRef.current.clientWidth;
        return overflow > 0 ? -(overflow + 4) : 0;
      };

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: 'da-nang-destination-film',
          trigger: sectionRef.current,
          start: 'top top',
          end: () => `+=${getResponsiveCinematicProfile().scalePinVh(TOTAL_TIMELINE_VH, 420)}%`,
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          refreshPriority: -1,
          invalidateOnRefresh: true,
          onUpdate: (self) => syncProgressDerivedUI(self.progress),
          onRefresh: (self) => syncProgressDerivedUI(self.progress),
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger;

      // Anchor total timeline to exact 980 units (1 unit = 1vh)
      tl.to({}, { duration: TOTAL_TIMELINE_VH }, 0);

      /* =====================================================================
         SCENE 01 — FIRST IMPRESSION (0 .. 140 · 140vh)
         0–14   (10%) Pure aerial arrival (zero typography yet)
         14–32  (13%) Monumental "DA NANG" rises slowly behind Son Tra ridge
                      stopping with only 10–15% of foot occluded
         28–42  (10%) Native name & poetic tagline reveal
         42–126 (60%) Static reading hold (typography frozen; subtle aerial push)
         126–140(10%) Smooth dissolve out
      ===================================================================== */
      tl.to(s1CameraRef.current, { scale: 1.04, duration: 14, ease: 'power1.out' }, 0)
        .to(
          s1TitleRef.current,
          { autoAlpha: 1, y: 0, duration: 18, ease: 'power2.out' },
          14
        )
        .to(
          s1CaptionRef.current,
          { autoAlpha: 1, y: 0, duration: 14, ease: 'power2.out' },
          28
        )
        // 60% reading hold: ONLY subtle camera push on panorama; typography 100% still
        .to(s1CameraRef.current, { scale: 1.005, duration: 84, ease: 'none' }, 42)
        // 10% exit
        .to(
          s1LayerRef.current,
          { autoAlpha: 0, duration: 14, ease: 'power1.inOut' },
          126
        );

      /* =====================================================================
         SCENE 02 — WHY DA NANG? (140 .. 360 · 220vh)
      ===================================================================== */
      tl.to(s2LayerRef.current, { autoAlpha: 1, duration: 18, ease: 'power1.out' }, 142)
        .to(
          s2SeaPlateRef.current,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            scale: 1.02,
            duration: 20,
            ease: 'power2.out',
          },
          160
        )
        .to(
          s2CityPlateRef.current,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            scale: 1.02,
            duration: 20,
            ease: 'power2.out',
          },
          166
        )
        .to(
          s2PeoplePlateRef.current,
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            y: 0,
            scale: 1.02,
            duration: 20,
            ease: 'power2.out',
          },
          172
        )
        .to(
          s2EditorialRef.current,
          { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' },
          184
        )
        .to(s2SeaPlateRef.current, { y: -8, scale: 1.0, duration: 132, ease: 'none' }, 206)
        .to(s2CityPlateRef.current, { y: 10, scale: 1.0, duration: 132, ease: 'none' }, 206)
        .to(s2PeoplePlateRef.current, { y: -6, scale: 1.0, duration: 132, ease: 'none' }, 206)
        .to(
          s2LayerRef.current,
          { autoAlpha: 0, duration: 22, ease: 'power1.inOut' },
          338
        );

      /* =====================================================================
         SCENE 03 — DESIGNED FOR YOUR HOLIDAY (360 .. 600 · 240vh)
      ===================================================================== */
      tl.to(s3LayerRef.current, { autoAlpha: 1, duration: 20, ease: 'power1.out' }, 362)
        .to(
          s3HeaderRef.current,
          { autoAlpha: 1, y: 0, duration: 24, ease: 'power2.out' },
          384
        )
        .to(
          s3GalleryRef.current,
          { autoAlpha: 1, y: 0, duration: 24, ease: 'power2.out' },
          408
        )
        // 432..576: 60% reading & interactive hover/click window (144vh)
        .to(
          s3LayerRef.current,
          { autoAlpha: 0, duration: 24, ease: 'power1.inOut' },
          576
        );

      /* =====================================================================
         SCENE 04 — THE BEAUTY OF CENTRAL VIETNAM (600 .. 820 · 220vh)
         666–686: Calm initial pause at x = 0 (Da Nang 100% unclipped)
         686–780: Smooth horizontal scroll across Hoi An & My Son to Hue
         780–798: Calm ending pause on Hue (100% unclipped)
      ===================================================================== */
      tl.to(s4LayerRef.current, { autoAlpha: 1, duration: 20, ease: 'power1.out' }, 602)
        .to(
          s4HeaderRef.current,
          { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' },
          622
        )
        .to(
          s4TrackRef.current,
          { autoAlpha: 1, y: 0, duration: 22, ease: 'power2.out' },
          644
        )
        .to(
          s4TrackRef.current,
          {
            x: getHorizontalTravel,
            duration: 94,
            ease: 'none',
          },
          686
        )
        .to(
          s4LayerRef.current,
          { autoAlpha: 0, duration: 22, ease: 'power1.inOut' },
          798
        );

      /* =====================================================================
         SCENE 05 — TRAVEL AT A GLANCE (820 .. 980 · 160vh)
         Gentle scroll-driven stagger reveal across the 6 editorial facts
      ===================================================================== */
      tl.to(s5LayerRef.current, { autoAlpha: 1, duration: 16, ease: 'power1.out' }, 820)
        .to(
          s5HeaderRef.current,
          { autoAlpha: 1, y: 0, duration: 16, ease: 'power2.out' },
          836
        )
        .to(
          factNodes,
          {
            autoAlpha: 1,
            y: 0,
            duration: 12,
            stagger: 2.2,
            ease: 'power2.out',
          },
          848
        )
        .to(
          s5FootRef.current,
          { autoAlpha: 1, y: 0, duration: 10, ease: 'power2.out' },
          862
        )
        // 872..964: 100% static luxury magazine reading hold
        .to(
          s5LayerRef.current,
          { opacity: 0.92, duration: 16, ease: 'power1.inOut' },
          964
        );

      syncProgressDerivedUI(tl.scrollTrigger ? tl.scrollTrigger.progress : 0);
    }, sectionRef);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      scrollTriggerRef.current = null;
      ctx.revert();
    };
  }, [useFlowLayout]);

  const smoothScrollToY = useCallback((targetY) => {
    const safeY = Math.max(0, Math.round(targetY));
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(safeY, { duration: 1.05 });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: safeY, behavior: 'smooth' });
    }
  }, []);

  const scrollToScene = useCallback(
    (sceneIndex) => {
      const target = SCENE_BOUNDS[sceneIndex];
      if (!target) return;

      if (useFlowLayout) {
        const node = document.getElementById(`sdf-flow-${target.id}`);
        if (node) {
          const top = node.getBoundingClientRect().top + window.scrollY - 76;
          smoothScrollToY(top);
        }
        return;
      }

      const st = scrollTriggerRef.current;
      if (!st) return;
      const targetProgress = target.hold / TOTAL_TIMELINE_VH;
      const y = st.start + (st.end - st.start) * targetProgress;
      smoothScrollToY(y);
    },
    [smoothScrollToY, useFlowLayout]
  );

  const scrollToCentralStop = useCallback(
    (stopIndex) => {
      const st = scrollTriggerRef.current;
      if (!st) return;
      const stopFraction = stopIndex / 3;
      const timelineUnit = stopIndex === 0 ? 676 : 686 + 94 * stopFraction;
      const y = st.start + (st.end - st.start) * (timelineUnit / TOTAL_TIMELINE_VH);
      smoothScrollToY(y);
    },
    [smoothScrollToY]
  );

  const handleSkipSection = useCallback(() => {
    const nextScreen =
      document.getElementById('attractions') ||
      sectionRef.current?.parentElement?.nextElementSibling ||
      sectionRef.current?.nextElementSibling;

    if (nextScreen) {
      const top = nextScreen.getBoundingClientRect().top + window.scrollY;
      smoothScrollToY(top);
      return;
    }

    const st = scrollTriggerRef.current;
    if (st) {
      smoothScrollToY(st.end + 24);
    }
  }, [smoothScrollToY]);

  /* =========================================================================
     MOBILE / TABLET / REDUCED-MOTION NATURAL FLOW LAYOUT
  ========================================================================= */
  if (useFlowLayout) {
    return (
      <section
        id="discover"
        ref={sectionRef}
        className="sdf-flow"
        aria-label={copy.ariaLabel}
      >
        {/* Flow Scene 01 — First Impression with Pixel-Locked Depth Mask */}
        <div id="sdf-flow-first-impression" className="sdf-flow-s1">
          <div className="sdf-flow-s1-visual">
            <h2 className="sdf-sr-only">{copy.scene1.title}</h2>
            <FirstImpressionDepthCanvas
              idPrefix="sdf-flow"
              title={copy.scene1.title}
              alt={copy.scene1.alt}
            />
            <div className="sdf-s1-ground-scrim" aria-hidden="true" />
            <div className="sdf-flow-s1-caption">
              <span className="sdf-s1-native">{copy.scene1.nativeName}</span>
              <span className="sdf-s1-divider" aria-hidden="true" />
              <p className="sdf-s1-tagline">{copy.scene1.tagline}</p>
              <p className="sdf-s1-note">{copy.scene1.note}</p>
            </div>
          </div>
        </div>

        {/* Flow Scene 02 — Why Da Nang? */}
        <div id="sdf-flow-why-da-nang" className="sdf-flow-block sdf-flow-block--navy">
          <div className="sdf-flow-inner">
            <span className="sdf-kicker">{copy.scene2.kicker}</span>
            <h3 className="sdf-heading">{renderMultiline(copy.scene2.heading)}</h3>
            <p className="sdf-lead">{copy.scene2.lead}</p>

            <div className="sdf-flow-collage">
              <figure className="sdf-flow-collage-main">
                <img
                  src={DA_NANG_STORY_MEDIA.whyDaNang.sea}
                  alt={copy.scene2.photos.seaAlt}
                  loading="lazy"
                  decoding="async"
                />
              </figure>
              <div className="sdf-flow-collage-sub">
                <figure className="sdf-flow-collage-item">
                  <img
                    src={DA_NANG_STORY_MEDIA.whyDaNang.city}
                    alt={copy.scene2.photos.cityAlt}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
                <figure className="sdf-flow-collage-item">
                  <img
                    src={DA_NANG_STORY_MEDIA.whyDaNang.people}
                    alt={copy.scene2.photos.peopleAlt}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>
              </div>
            </div>

            <div className="sdf-body-stack">
              {copy.scene2.paragraphs.map((p, idx) => (
                <p key={idx} className="sdf-body">
                  {p}
                </p>
              ))}
            </div>

            <div className="sdf-pillars">
              {copy.scene2.pillars.map((pillar) => (
                <div key={pillar.title} className="sdf-pillar">
                  <h4 className="sdf-pillar-title">{pillar.title}</h4>
                  <p className="sdf-pillar-desc">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Flow Scene 03 — Designed for Your Holiday */}
        <div id="sdf-flow-holiday-styles" className="sdf-flow-block sdf-flow-block--slate">
          <div className="sdf-flow-inner">
            <span className="sdf-kicker">{copy.scene3.kicker}</span>
            <h3 className="sdf-heading">{renderMultiline(copy.scene3.heading)}</h3>
            <p className="sdf-lead">{copy.scene3.lead}</p>

            <div className="sdf-flow-holiday-list">
              {copy.scene3.cards.map((card) => {
                const isExpanded = activeHolidayId === card.id;
                return (
                  <button
                    key={card.id}
                    type="button"
                    className={`sdf-flow-holiday-card ${isExpanded ? 'is-expanded' : ''}`}
                    aria-expanded={isExpanded}
                    onClick={() => setActiveHolidayId(card.id)}
                  >
                    <img
                      src={card.image}
                      alt={card.alt}
                      className="sdf-flow-holiday-img"
                      style={{ objectPosition: HOLIDAY_FOCAL_POSITIONS[card.id] || '50% 45%' }}
                      loading="lazy"
                      decoding="async"
                    />
                    <div className="sdf-flow-holiday-scrim" aria-hidden="true" />
                    <div className="sdf-flow-holiday-copy">
                      <span className="sdf-holiday-label">{card.label}</span>
                      <h4 className="sdf-holiday-title">{renderMultiline(card.title)}</h4>
                      <p className="sdf-holiday-summary">{card.summary}</p>
                      {isExpanded ? (
                        <div className="sdf-holiday-detail">
                          <p className="sdf-holiday-story">{card.story}</p>
                          <span className="sdf-holiday-atmosphere">{card.atmosphere}</span>
                        </div>
                      ) : null}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Flow Scene 04 — The Beauty of Central Vietnam */}
        <div id="sdf-flow-central-vietnam" className="sdf-flow-block sdf-flow-block--midnight">
          <div className="sdf-flow-inner">
            <span className="sdf-kicker">{copy.scene4.kicker}</span>
            <h3 className="sdf-heading">{renderMultiline(copy.scene4.heading)}</h3>
            <p className="sdf-lead">{copy.scene4.lead}</p>

            <div className="sdf-flow-central-rail" role="list">
              {copy.scene4.stops.map((stop) => (
                <article key={stop.id} className="sdf-central-card" role="listitem">
                  <div className="sdf-central-media">
                    <img
                      src={stop.image}
                      alt={stop.alt}
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="sdf-central-body">
                    <span className="sdf-central-distance">{stop.distance}</span>
                    <h4 className="sdf-central-name">{stop.name}</h4>
                    <p className="sdf-central-sub">{stop.subtitle}</p>
                    <p className="sdf-central-desc">{stop.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Flow Scene 05 — Travel at a Glance (Warm Magazine Ivory Editorial) */}
        <div id="sdf-flow-travel-at-a-glance" className="sdf-flow-block sdf-flow-block--ivory">
          <VietnamFlightMotif />
          <div className="sdf-flow-inner sdf-s5-content-layer">
            <div className="sdf-s5-masthead">
              <div>
                <span className="sdf-kicker sdf-kicker--ivory">{copy.scene5.kicker}</span>
                <h3 className="sdf-heading sdf-heading--ivory">
                  {renderMultiline(copy.scene5.heading)}
                </h3>
              </div>
              <p className="sdf-lead sdf-lead--ivory">{copy.scene5.lead}</p>
            </div>

            <div className="sdf-facts-editorial">
              {copy.scene5.facts.map((fact) => {
                const IconComp = DESTINATION_FACT_ICONS[fact.icon];
                return (
                  <div key={fact.id} className="sdf-fact-item">
                    <div className="sdf-fact-icon-wrap" aria-hidden="true">
                      {IconComp ? <IconComp size={46} theme="ivory" /> : null}
                    </div>
                    <span className="sdf-fact-label">{fact.label}</span>
                    <strong className="sdf-fact-value">{fact.value}</strong>
                    <p className="sdf-fact-detail">{fact.detail}</p>
                  </div>
                );
              })}
            </div>

            <p className="sdf-s5-footnote">{copy.scene5.footnote}</p>
          </div>
        </div>
      </section>
    );
  }

  /* =========================================================================
     DESKTOP CINEMATIC MASTER TIMELINE (5 CONTINUOUS SCENES · 980vh)
  ========================================================================= */
  return (
    <section
      id="discover"
      ref={sectionRef}
      className="sdf-stage"
      aria-label={copy.ariaLabel}
    >
      {/* ---------------------------------------------------------------------
          SCENE 01 — FIRST IMPRESSION (0..140vh)
          Pixel-locked 3D depth masking: only 10–15% of DA NANG foot behind ridge
      --------------------------------------------------------------------- */}
      <div
        ref={s1LayerRef}
        className="sdf-scene sdf-scene--s1"
        data-scene-active={activeSceneIdx === 0 ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== 0}
      >
        <h2 className="sdf-sr-only">{copy.scene1.title}</h2>
        <div ref={s1CameraRef} className="sdf-s1-camera">
          <FirstImpressionDepthCanvas
            idPrefix="sdf-desktop"
            title={copy.scene1.title}
            alt={copy.scene1.alt}
            titleGroupRef={s1TitleRef}
          />
        </div>

        {/* Lower atmospheric vignette for effortless reading */}
        <div className="sdf-s1-ground-scrim" aria-hidden="true" />

        <div ref={s1CaptionRef} className="sdf-s1-caption">
          <div className="sdf-s1-caption-top">
            <span className="sdf-s1-native">{copy.scene1.nativeName}</span>
            <span className="sdf-s1-divider" aria-hidden="true" />
            <span className="sdf-s1-note">{copy.scene1.note}</span>
          </div>
          <p className="sdf-s1-tagline">{copy.scene1.tagline}</p>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
          SCENE 02 — WHY DA NANG? (140..360vh)
          Asymmetric 3-Layer Editorial Collage (Left) + Luxury Narrative (Right)
      --------------------------------------------------------------------- */}
      <div
        ref={s2LayerRef}
        className="sdf-scene sdf-scene--s2"
        data-scene-active={activeSceneIdx === 1 ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== 1}
      >
        <div className="sdf-container sdf-s2-grid">
          <div className="sdf-s2-collage">
            <figure ref={s2SeaPlateRef} className="sdf-s2-plate sdf-s2-plate--sea">
              <img
                src={DA_NANG_STORY_MEDIA.whyDaNang.sea}
                alt={copy.scene2.photos.seaAlt}
                loading="lazy"
                decoding="async"
              />
            </figure>

            <figure ref={s2PeoplePlateRef} className="sdf-s2-plate sdf-s2-plate--people">
              <img
                src={DA_NANG_STORY_MEDIA.whyDaNang.people}
                alt={copy.scene2.photos.peopleAlt}
                loading="lazy"
                decoding="async"
              />
            </figure>

            <figure ref={s2CityPlateRef} className="sdf-s2-plate sdf-s2-plate--city">
              <img
                src={DA_NANG_STORY_MEDIA.whyDaNang.city}
                alt={copy.scene2.photos.cityAlt}
                loading="lazy"
                decoding="async"
              />
            </figure>
          </div>

          <div ref={s2EditorialRef} className="sdf-s2-editorial">
            <span className="sdf-kicker">{copy.scene2.kicker}</span>
            <h3 className="sdf-heading">{renderMultiline(copy.scene2.heading)}</h3>
            <p className="sdf-lead">{copy.scene2.lead}</p>

            <div className="sdf-body-stack">
              {copy.scene2.paragraphs.map((paragraph, idx) => (
                <p key={idx} className="sdf-body">
                  {paragraph}
                </p>
              ))}
            </div>

            <div className="sdf-pillars">
              {copy.scene2.pillars.map((pillar) => (
                <div key={pillar.title} className="sdf-pillar">
                  <h4 className="sdf-pillar-title">{pillar.title}</h4>
                  <p className="sdf-pillar-desc">{pillar.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
          SCENE 03 — DESIGNED FOR YOUR HOLIDAY (360..600vh)
          4 Interactive Expanding Vertical Portrait Frames
      --------------------------------------------------------------------- */}
      <div
        ref={s3LayerRef}
        className="sdf-scene sdf-scene--s3"
        data-scene-active={activeSceneIdx === 2 ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== 2}
      >
        <div className="sdf-container sdf-s3-layout">
          <div ref={s3HeaderRef} className="sdf-s3-header">
            <div>
              <span className="sdf-kicker">{copy.scene3.kicker}</span>
              <h3 className="sdf-heading">{renderMultiline(copy.scene3.heading)}</h3>
            </div>
            <p className="sdf-lead sdf-s3-lead">{copy.scene3.lead}</p>
          </div>

          <div ref={s3GalleryRef} className="sdf-s3-gallery" role="list">
            {copy.scene3.cards.map((card) => {
              const isExpanded = activeHolidayId === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  role="listitem"
                  className={`sdf-holiday-frame ${isExpanded ? 'is-expanded' : ''}`}
                  aria-expanded={isExpanded}
                  onMouseEnter={() => setActiveHolidayId(card.id)}
                  onFocus={() => setActiveHolidayId(card.id)}
                  onClick={() => setActiveHolidayId(card.id)}
                >
                  <img
                    src={card.image}
                    alt={card.alt}
                    className="sdf-holiday-img"
                    style={{ objectPosition: HOLIDAY_FOCAL_POSITIONS[card.id] || '50% 45%' }}
                    loading="lazy"
                    decoding="async"
                  />
                  <div className="sdf-holiday-scrim" aria-hidden="true" />
                  <div className="sdf-holiday-content">
                    <span className="sdf-holiday-label">{card.label}</span>
                    <h4 className="sdf-holiday-title">{renderMultiline(card.title)}</h4>
                    <p className="sdf-holiday-summary">{card.summary}</p>
                    <div className="sdf-holiday-expandable">
                      <p className="sdf-holiday-story">{card.story}</p>
                      <span className="sdf-holiday-atmosphere">{card.atmosphere}</span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
          SCENE 04 — THE BEAUTY OF CENTRAL VIETNAM (600..820vh)
          Horizontal Documentary Journey Driven by Vertical Scroll
      --------------------------------------------------------------------- */}
      <div
        ref={s4LayerRef}
        className="sdf-scene sdf-scene--s4"
        data-scene-active={activeSceneIdx === 3 ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== 3}
      >
        <div className="sdf-container sdf-s4-layout">
          <div ref={s4HeaderRef} className="sdf-s4-header">
            <div className="sdf-s4-heading-col">
              <span className="sdf-kicker">{copy.scene4.kicker}</span>
              <h3 className="sdf-heading">{renderMultiline(copy.scene4.heading)}</h3>
              <p className="sdf-lead sdf-s4-lead">{copy.scene4.lead}</p>
            </div>

            <div className="sdf-s4-route" aria-label={copy.scene4.kicker}>
              <div className="sdf-s4-route-stops">
                {copy.scene4.stops.map((stop, idx) => (
                  <button
                    key={stop.id}
                    type="button"
                    className={`sdf-s4-stop-btn ${activeCentralIdx === idx ? 'is-active' : ''}`}
                    onClick={() => scrollToCentralStop(idx)}
                  >
                    {stop.name}
                  </button>
                ))}
              </div>
              <div className="sdf-s4-route-track" aria-hidden="true">
                <span ref={s4ProgressFillRef} className="sdf-s4-route-fill" />
              </div>
            </div>
          </div>

          <div ref={s4ViewportRef} className="sdf-s4-viewport">
            <div ref={s4TrackRef} className="sdf-s4-track">
              {copy.scene4.stops.map((stop) => (
                <article key={stop.id} className="sdf-central-card">
                  <div className="sdf-central-media">
                    <img
                      src={stop.image}
                      alt={stop.alt}
                      decoding="async"
                    />
                  </div>
                  <div className="sdf-central-body">
                    <span className="sdf-central-distance">{stop.distance}</span>
                    <h4 className="sdf-central-name">{stop.name}</h4>
                    <p className="sdf-central-sub">{stop.subtitle}</p>
                    <p className="sdf-central-desc">{stop.description}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
          SCENE 05 — TRAVEL AT A GLANCE (820..980vh)
          Warm Magazine Ivory Editorial Spread (Zero Vertical Table Lines)
      --------------------------------------------------------------------- */}
      <div
        ref={s5LayerRef}
        className="sdf-scene sdf-scene--s5"
        data-scene-active={activeSceneIdx === 4 ? 'true' : 'false'}
        aria-hidden={activeSceneIdx !== 4}
      >
        <VietnamFlightMotif />

        <div className="sdf-container sdf-s5-layout sdf-s5-content-layer">
          <div ref={s5HeaderRef} className="sdf-s5-masthead">
            <div>
              <span className="sdf-kicker sdf-kicker--ivory">{copy.scene5.kicker}</span>
              <h3 className="sdf-heading sdf-heading--ivory">
                {renderMultiline(copy.scene5.heading)}
              </h3>
            </div>
            <p className="sdf-lead sdf-lead--ivory">{copy.scene5.lead}</p>
          </div>

          <div className="sdf-facts-editorial">
            {copy.scene5.facts.map((fact, idx) => {
              const IconComp = DESTINATION_FACT_ICONS[fact.icon];
              return (
                <div
                  key={fact.id}
                  ref={(el) => {
                    s5FactRefs.current[idx] = el;
                  }}
                  className="sdf-fact-item"
                >
                  <div className="sdf-fact-icon-wrap" aria-hidden="true">
                    {IconComp ? <IconComp size={48} theme="ivory" /> : null}
                  </div>
                  <span className="sdf-fact-label">{fact.label}</span>
                  <strong className="sdf-fact-value">{fact.value}</strong>
                  <p className="sdf-fact-detail">{fact.detail}</p>
                </div>
              );
            })}
          </div>

          <p ref={s5FootRef} className="sdf-s5-footnote">
            {copy.scene5.footnote}
          </p>
        </div>
      </div>

      {/* ---------------------------------------------------------------------
          UNIFIED QUICK SCENE NAVIGATION DOCK + LIVE SCENE SCROLL PROGRESS BAR
      --------------------------------------------------------------------- */}
      <nav
        ref={navDockRef}
        className="sdf-nav-dock"
        aria-label={copy.navAria}
        data-visible="false"
        data-theme="dark"
      >
        {/* Subtle 2.5px Champagne Gold real-time scroll progress bar for active scene (all 5 scenes) */}
        <div className="sdf-dock-progress-track" aria-hidden="true">
          <span ref={dockProgressFillRef} className="sdf-dock-progress-fill" />
        </div>

        <div className="sdf-nav-row">
          <div className="sdf-nav-items">
            {copy.navLabels.map((label, idx) => (
              <button
                key={SCENE_BOUNDS[idx].id}
                type="button"
                className={`sdf-nav-btn ${activeSceneIdx === idx ? 'is-active' : ''}`}
                aria-current={activeSceneIdx === idx ? 'step' : undefined}
                onClick={() => scrollToScene(idx)}
              >
                {label}
              </button>
            ))}
          </div>
          <span className="sdf-nav-sep" aria-hidden="true" />
          <button
            type="button"
            className="sdf-skip-btn"
            aria-label={copy.skipAria}
            onClick={handleSkipSection}
          >
            <span>{copy.skipLabel}</span>
            <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path
                d="M4 6L8 10L12 6"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </div>
      </nav>
    </section>
  );
};

export default DaNangDestinationFilm;
