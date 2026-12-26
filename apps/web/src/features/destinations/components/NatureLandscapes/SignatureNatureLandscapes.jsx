import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { getLenis } from '../../../../utils/lenisManager';
import { DA_NANG_NATURE_DATA } from '../../data/nature/da-nang.nature';
import {
  NatureArrowIcon,
  NatureLoupeIcon,
} from './NatureLandscapeIcons';
import CinematicNavigationDock from './CinematicNavigationDock';
import {
  createNatureNav,
  MOUNTAIN_INTERACTIVE_END,
  MOUNTAIN_INTERACTIVE_SPAN,
  MOUNTAIN_INTERACTIVE_START,
  MOUNTAIN_TIER_HOLD_LOCAL_P,
  NATURE_TOPIC_COVER_OFFSETS,
  NATURE_TOPIC_WEIGHTS,
  RIVER_DEFAULT_NODE_FRACTIONS,
  RIVER_INTERACTIVE_END,
  RIVER_INTERACTIVE_SPAN,
  RIVER_INTERACTIVE_START,
  RIVER_STOP_HOLD_LOCAL_P,
  resolveMountainTierFromMP,
  resolveRiverJourneyFromRP,
  resolveTopicProgress,
} from './natureScrollNav';
import NatureOpeningScene from './NatureOpeningScene';
import NatureElementsStage from './NatureElementsStage';
import NatureCloserLookScene from './NatureCloserLookScene';
import './SignatureNatureLandscapes.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Normalized Master Timeline Scale (0 .. 3400 units)
 *   0..300      (Scene 01 · 300vh — OWNER APPROVED & FROZEN): Pure Panorama + Sequential Reveal
 *   300..350    (Transition 01 -> 02 Selector): Coastline Dive -> Warm Ivory Selector Canvas
 *   350..590    (PA2 Cinematic Nature Selector · 240vh):
 *                 350..420 Reveal (6 cover artworks) | 420..510 Hold | 510..590 Morph to Photo Nav
 *   590..3030   (Sequential 6-Topic Zone · 2440vh weighted slots):
 *                 Slot 0 Ocean (590..890 · 300vh) | Slot 1 Forest (890..1190 · 300vh)
 *                 Slot 2 Mountains (1190..1810 · 620vh — 4-Tier Elevation Journey V2)
 *                 Slot 3 Caves (1810..2110 · 300vh)
 *                 Slot 4 Rivers (2110..2730 · 620vh — 4-Waypoint Interactive River Journey V2)
 *                 Slot 5 Waterfalls (2730..3030 · 300vh)
 *   3030..3140  (Exit Transition Waterfalls -> Scene 03 · 110vh): Photo Nav exits, Warm Ivory bridge
 *   3140..3320  (Scene 03 · 180vh — FROZEN): Vertical-Driven Horizontal Fine Art Exhibition
 *   3320..3400  (Exit Transition -> Screen 05 #culinary — FROZEN)
 */
const MASTER_UNITS = 3400;
const DESKTOP_SCROLL_VH = 3400;
const TABLET_SCROLL_VH = 2120;

const S2_SEL_HOLD = 455;
const S2_TOPICS_START = 590;
const S2_TOPICS_END = 3030;
const S2_TOPICS_SPAN = S2_TOPICS_END - S2_TOPICS_START; // 2440 units (300+300+620+300+620+300)

const TOPIC_BRIDGE_PAIRS = Object.freeze([
  'ocean-to-forest',
  'forest-to-mountains',
  'mountains-to-stone',
  'stone-to-rivers',
  'rivers-to-waterfalls',
]);

const NATURE_SCENE_BOUNDS = Object.freeze([
  { id: 'opening', start: 0, end: 332, hold: 266 },
  { id: 'elements', start: 332, end: 3090, hold: S2_SEL_HOLD },
  { id: 'exhibition', start: 3090, end: 3400, hold: 3162 },
]);

function smoothstep(edge0, edge1, x) {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const u = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return u * u * (3 - 2 * u);
}

function resolveViewportMode() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return 'desktop';
  }
  // WEB-PERF-08: ONLY prefers-reduced-motion enters static flow; mobile & tablet run full responsive pinned choreography
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return 'flow';
  }
  if (
    window.matchMedia('(max-width: 1024px)').matches ||
    window.matchMedia('(max-height: 520px)').matches
  ) {
    return 'tablet';
  }
  return 'desktop';
}

function resolveSceneIdx(t) {
  if (t >= NATURE_SCENE_BOUNDS[2].start) return 2;
  if (t >= NATURE_SCENE_BOUNDS[1].start) return 1;
  return 0;
}

/**
 * Super EZ Tour — Screen 04 · Signature Nature & Landscapes ("The Elements of Da Nang" · PA4 V2)
 * Unified Master Pinned Scroll Experience (Desktop 800vh · Tablet 480vh · Mobile Natural Flow)
 * inheriting Screen 02 & Screen 03 choreography with refreshPriority: -3 strictly after #climate.
 */
const SignatureNatureLandscapes = ({ natureData = DA_NANG_NATURE_DATA }) => {
  const { isKorean } = useLanguage();
  const lang = isKorean ? 'ko' : 'vi';
  const ui = natureData.ui[lang];

  const [viewportMode, setViewportMode] = useState(resolveViewportMode);
  const isPinned = viewportMode !== 'flow';

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [activeTopicIdx, setActiveTopicIdx] = useState(0);
  const [s2Phase, setS2Phase] = useState('selector');
  const [attentionSeq, setAttentionSeq] = useState(0);
  const [oceanDemoSplit, setOceanDemoSplit] = useState(null);
  const [mountainTierIdx, setMountainTierIdx] = useState(0);
  const [riverStopIdx, setRiverStopIdx] = useState(0);

  const activeElementId = natureData.elements[activeTopicIdx]?.id || natureData.elements[0].id;

  // Master stage & scene layer refs
  const sectionRef = useRef(null);
  const s1LayerRef = useRef(null);
  const s2LayerRef = useRef(null);
  const s3LayerRef = useRef(null);
  const s1Refs = useRef({});
  const s2Refs = useRef({});
  const s3Refs = useRef({});

  // Master bottom Quick Navigation & Progress Dock refs
  const masterDockRef = useRef(null);
  const flowSceneRefs = useRef([]);
  const scrollTriggerRef = useRef(null);
  const natureNavRef = useRef(null);
  const lastSceneIdxRef = useRef(0);
  const lastTopicIdxRef = useRef(0);
  const lastS2PhaseRef = useRef('selector');
  const lastOceanDemoRef = useRef(null);
  const lastMountainTierRef = useRef(0);
  const lastRiverStopRef = useRef(0);
  const wasNavDockedRef = useRef(false);

  // Shared Fine Art Lightbox state (FLIP shared-element transition + 2x zoom & pan)
  const [lightbox, setLightbox] = useState(null); // { slides, index, originRect }
  const [isZoomed, setIsZoomed] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const panStartRef = useRef(null);
  const triggerRef = useRef(null);
  const closeBtnRef = useRef(null);
  const lightboxImgRef = useRef(null);
  const savedScrollYRef = useRef(0);
  const touchStartRef = useRef(null);

  // Responsive mode listener (Desktop 800vh / Tablet 480vh / Mobile & Reduced-Motion Flow)
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const queries = [
      window.matchMedia('(prefers-reduced-motion: reduce)'),
      window.matchMedia('(max-width: 1024px)'),
      window.matchMedia('(max-height: 520px)'),
    ];
    const onChange = () => setViewportMode(resolveViewportMode());
    queries.forEach((mq) => mq.addEventListener?.('change', onChange));
    window.addEventListener('resize', onChange);
    return () => {
      queries.forEach((mq) => mq.removeEventListener?.('change', onChange));
      window.removeEventListener('resize', onChange);
    };
  }, []);

  /* =========================================================================
     MASTER PINNED SCROLL TIMELINE (Desktop 800vh · Tablet 480vh · refreshPriority -3)
     Intentionally excludes `isKorean` and `activeElementId` so switching language
     or switching natural elements NEVER jumps scroll or resets timeline progress!
     ========================================================================= */
  useEffect(() => {
    if (!isPinned || !sectionRef.current) {
      scrollTriggerRef.current = null;
      return undefined;
    }

    const totalScrollVh = viewportMode === 'tablet' ? TABLET_SCROLL_VH : DESKTOP_SCROLL_VH;

    const applyTopicVisuals = (t, topicIdx, localP) => {
      const s2 = s2Refs.current;
      if (!s2) return;

      const inTopics = t >= S2_TOPICS_START && t <= S2_TOPICS_END;
      const pastTopics = t > S2_TOPICS_END;

      // Update active thumbnail progress bar smoothly at 60fps
      if (s2.verticalNav) {
        const navProgress = inTopics ? localP : pastTopics ? 1 : 0;
        s2.verticalNav.style.setProperty('--topic-progress', navProgress.toFixed(4));
      }

      // Before topics start (PA2 Selector & Stage 3 Morph): GSAP owns portalFrame; show pure Cover artwork
      if (!inTopics && !pastTopics) {
        if (s2.coverMediaLayer) {
          s2.coverMediaLayer.style.opacity = '1';
          s2.coverMediaLayer.style.transform = 'scale(1.06)';
        }
        if (s2.interactiveMediaLayer) {
          s2.interactiveMediaLayer.style.opacity = '0';
        }
        if (s2.introLayer) {
          s2.introLayer.style.opacity = '0';
          s2.introLayer.style.visibility = 'hidden';
        }
        if (s2.interactiveLayer) {
          s2.interactiveLayer.style.opacity = '0';
          s2.interactiveLayer.style.visibility = 'hidden';
        }
        if (s2.discoverLayer) {
          s2.discoverLayer.style.opacity = '0';
          s2.discoverLayer.style.visibility = 'hidden';
        }
        if (s2.topicBridge) {
          s2.topicBridge.style.opacity = '0';
        }
        return;
      }

      // Past topics (Exit transition into Scene 03): keep Waterfalls Discover More fading cleanly via GSAP
      if (pastTopics) {
        if (s2.portalFrame) s2.portalFrame.style.opacity = '0';
        if (s2.introLayer) {
          s2.introLayer.style.opacity = '0';
          s2.introLayer.style.visibility = 'hidden';
        }
        if (s2.interactiveLayer) {
          s2.interactiveLayer.style.opacity = '0';
          s2.interactiveLayer.style.visibility = 'hidden';
        }
        if (s2.topicBridge) s2.topicBridge.style.opacity = '0';
        if (s2.discoverLayer) {
          const exitFade = 1 - smoothstep(S2_TOPICS_END, S2_TOPICS_END + 48, t);
          s2.discoverLayer.style.opacity = exitFade.toFixed(3);
          s2.discoverLayer.style.visibility = exitFade > 0.01 ? 'visible' : 'hidden';
          s2.discoverLayer.style.clipPath = 'inset(0% 0% 0% 0%)';
          s2.discoverLayer.style.transform = `translate3d(0, ${(-18 * (1 - exitFade)).toFixed(1)}px, 0)`;
        }
        return;
      }

      // INSIDE SEQUENTIAL 6-TOPIC ZONE (590..3030 · weighted slots, localP in 0..1)
      const isMountains = topicIdx === 2;
      const isRivers = topicIdx === 4;
      const isExtendedTopic = isMountains || isRivers;
      const coverEnd = isExtendedTopic ? 0.16 : 0.3;
      const coverFadeEnd = isExtendedTopic ? 0.2 : 0.36;
      const interFadeStart = isExtendedTopic ? 0.15 : 0.28;
      const interFadeEnd = isExtendedTopic ? 0.2 : 0.35;
      const interUiStart = isMountains
        ? MOUNTAIN_INTERACTIVE_START
        : isRivers
          ? RIVER_INTERACTIVE_START
          : 0.34;
      const interUiEnd = isMountains
        ? MOUNTAIN_INTERACTIVE_END
        : isRivers
          ? RIVER_INTERACTIVE_END
          : 0.71;
      const portalShrinkStart = isExtendedTopic ? 0.8 : 0.69;
      const portalShrinkEnd = isExtendedTopic ? 0.85 : 0.76;
      const discoverStart = isExtendedTopic ? 0.82 : 0.72;
      const discoverInEnd = isExtendedTopic ? 0.86 : 0.77;
      const discoverOutStart = isExtendedTopic ? 0.96 : 0.94;
      const bridgeOutStart = isExtendedTopic ? 0.955 : 0.93;
      const bridgeInEnd = isExtendedTopic ? 0.04 : 0.065;

      // 1. State A Cover Artwork -> smoothly dissolves to reveal State B interactive media
      if (s2.coverMediaLayer) {
        const coverOp = localP <= coverEnd ? 1 : 1 - smoothstep(coverEnd, coverFadeEnd, localP);
        const coverScale = 1.06 - 0.04 * Math.min(1, localP / Math.max(0.05, coverEnd));
        s2.coverMediaLayer.style.opacity = coverOp.toFixed(3);
        s2.coverMediaLayer.style.transform = `scale(${coverScale.toFixed(4)})`;
      }

      // 2. State B Authentic Interactive Media behind Cover
      if (s2.interactiveMediaLayer) {
        const interMediaOp = localP < interFadeStart ? 0 : smoothstep(interFadeStart, interFadeEnd, localP);
        s2.interactiveMediaLayer.style.opacity = interMediaOp.toFixed(3);
      }

      // 2B. Mountains 4-Tier Elevation Journey V2 (60fps layered directional masking + curved SVG orb + synced copy)
      if (isMountains) {
        const mP = Math.max(
          0,
          Math.min(1, (localP - MOUNTAIN_INTERACTIVE_START) / MOUNTAIN_INTERACTIVE_SPAN)
        );
        const u01 = smoothstep(0.22, 0.27, mP);
        const u12 = smoothstep(0.44, 0.49, mP);
        const u23 = smoothstep(0.66, 0.71, mP);

        const layers = s2.mountainLayers;
        if (Array.isArray(layers)) {
          // Tier 0 (Summit & Cloud Sea): gentle altitude drift & mist lift on exit
          if (layers[0]) {
            const s0 = 1.055 - 0.03 * Math.min(1, mP / 0.25) + 0.03 * u01;
            const y0 = -2.2 * u01;
            layers[0].style.opacity = '1';
            layers[0].style.clipPath = 'inset(0% 0% 0% 0%)';
            layers[0].style.transform = `translate3d(0, ${y0.toFixed(2)}%, 0) scale(${s0.toFixed(4)})`;
          }
          // Tier 1 (High Ridge): descends cleanly through summit mist via vertical clip-path wipe
          if (layers[1]) {
            const b1 = (1 - u01) * 100;
            const s1 = 1.09 - 0.06 * u01 - 0.02 * Math.max(0, Math.min(1, (mP - 0.27) / 0.17)) + 0.025 * u12;
            const y1 = (1 - u01) * 3.5 - u12 * 2.5;
            layers[1].style.opacity = u01 > 0.002 ? '1' : '0';
            layers[1].style.clipPath = `inset(0% 0% ${b1.toFixed(2)}% 0%)`;
            layers[1].style.transform = `translate3d(0, ${y1.toFixed(2)}%, 0) scale(${s1.toFixed(4)})`;
          }
          // Tier 2 (Winding Pass Road): diagonal directional masking + forward push onto Hai Van curve
          if (layers[2]) {
            const lead = u12 * 132;
            const trail = Math.max(0, lead - 32);
            const rTop = Math.min(100, lead);
            const rBot = Math.min(100, trail);
            const s2Scale = 1.1 - 0.075 * u12 - 0.015 * Math.max(0, Math.min(1, (mP - 0.49) / 0.17)) + 0.02 * u23;
            const x2 = (1 - u12) * 2.8 - u23 * 1.4;
            layers[2].style.opacity = u12 > 0.002 ? '1' : '0';
            layers[2].style.clipPath =
              u12 >= 0.998
                ? 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)'
                : `polygon(0% 0%, ${rTop.toFixed(2)}% 0%, ${rBot.toFixed(2)}% 100%, 0% 100%)`;
            layers[2].style.transform = `translate3d(${x2.toFixed(2)}%, 0, 0) scale(${s2Scale.toFixed(4)})`;
          }
          // Tier 3 (Coastal Foothills & Da Nang Bay): horizon-expanding wide panoramic reveal
          if (layers[3]) {
            const vIns = (1 - u23) * 24;
            const hIns = (1 - u23) * 28;
            const rad = (1 - u23) * 18;
            const s3Scale = 1.095 - 0.075 * u23 - 0.02 * Math.max(0, Math.min(1, (mP - 0.71) / 0.21));
            layers[3].style.opacity = u23 > 0.002 ? Math.min(1, u23 * 2.4).toFixed(3) : '0';
            layers[3].style.clipPath =
              u23 >= 0.998
                ? 'inset(0% 0% 0% 0% round 0px)'
                : `inset(${vIns.toFixed(2)}% ${hIns.toFixed(2)}% ${vIns.toFixed(2)}% ${hIns.toFixed(2)}% round ${rad.toFixed(1)}px)`;
            layers[3].style.transform = `translate3d(0, 0, 0) scale(${s3Scale.toFixed(4)})`;
          }
        }

        // Soft atmospheric cloud/mist pass peaking naturally during Tier 0 -> 1 descent (never darkens image)
        if (s2.mountainMistVeil) {
          const summitDrift = (1 - u01) * 0.28;
          const descendSweep = Math.sin(u01 * Math.PI) * 0.62;
          const mistOp = Math.min(0.76, summitDrift + descendSweep);
          const mistY = (1 - u01) * 14 - u01 * 28;
          s2.mountainMistVeil.style.opacity = mistOp.toFixed(3);
          s2.mountainMistVeil.style.transform = `translate3d(0, ${mistY.toFixed(1)}%, 0)`;
        }

        // Synced curved Hai Van Pass SVG progress stroke + luminous Champagne Gold orb
        const pathEl = s2.mountainCurveFill;
        if (pathEl && typeof pathEl.getTotalLength === 'function') {
          const totalLen = pathEl.getTotalLength();
          // Map tier hold centers cleanly onto 0..1 of the curved path
          const curveP = Math.max(0, Math.min(1, (mP - 0.08) / 0.78));
          pathEl.style.strokeDasharray = `${totalLen.toFixed(1)}`;
          pathEl.style.strokeDashoffset = `${(totalLen * (1 - curveP)).toFixed(1)}`;
          if (s2.mountainCurveOrb) {
            const pt = pathEl.getPointAtLength(totalLen * curveP);
            s2.mountainCurveOrb.setAttribute('transform', `translate(${pt.x.toFixed(2)}, ${pt.y.toFixed(2)})`);
          }
        }

        // Editorial story & credit retract-before-reveal sync across every tier transition
        if (s2.mountainCaptionCard) {
          let capVis = 1;
          let capY = 0;
          const bands = [
            [0.22, 0.27],
            [0.44, 0.49],
            [0.66, 0.71],
          ];
          for (let b = 0; b < bands.length; b += 1) {
            const [bStart, bEnd] = bands[b];
            if (mP >= bStart && mP <= bEnd) {
              const u = (mP - bStart) / (bEnd - bStart);
              if (u < 0.45) {
                const out = smoothstep(0, 0.45, u);
                capVis = 1 - out;
                capY = -10 * out;
              } else if (u > 0.55) {
                const inn = smoothstep(0.55, 1, u);
                capVis = inn;
                capY = 12 * (1 - inn);
              } else {
                capVis = 0;
                capY = 8;
              }
              break;
            }
          }
          s2.mountainCaptionCard.style.opacity = capVis.toFixed(3);
          s2.mountainCaptionCard.style.transform = `translate3d(0, ${capY.toFixed(1)}px, 0)`;
        }
      }

      // 2C. Rivers Interactive Journey V2 (60fps scroll-driven SVG curve orb, Champagne Gold stroke & light trail)
      if (isRivers) {
        const rP = Math.max(
          0,
          Math.min(1, (localP - RIVER_INTERACTIVE_START) / RIVER_INTERACTIVE_SPAN)
        );
        const nodeFracs = Array.isArray(s2.riverNodeFractions)
          ? s2.riverNodeFractions
          : RIVER_DEFAULT_NODE_FRACTIONS;
        const { pathFrac, isMoving } = resolveRiverJourneyFromRP(rP, nodeFracs);
        s2.riverLatestScrollFrac = pathFrac;
        if (!s2.riverOrbOverride?.active && typeof s2.renderRiverSvgAtFrac === 'function') {
          s2.renderRiverSvgAtFrac(pathFrac, isMoving);
        }
      }

      // 3. Portal Frame (scales out gracefully into Warm Ivory Discover More)
      // Uses gsap.set so GSAP's transform cache stays 100% synced when scrolling backward across 590 into Stage 3 Morph
      if (s2.portalFrame) {
        const shrinkU = smoothstep(portalShrinkStart, portalShrinkEnd, localP);
        gsap.set(s2.portalFrame, {
          opacity: 1 - shrinkU,
          scale: 1 - 0.12 * shrinkU,
          yPercent: -4 * shrinkU,
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          borderRadius: `${(shrinkU * 10).toFixed(1)}px`,
        });
      }

      // 4. State A Cover Typography (100% hidden BEFORE Interactive appears!)
      if (s2.introLayer) {
        const enterU = smoothstep(0.0, isExtendedTopic ? 0.04 : 0.07, localP);
        const exitU = smoothstep(isExtendedTopic ? 0.145 : 0.28, isExtendedTopic ? 0.185 : 0.33, localP);
        const op = enterU * (1 - exitU);
        const ty = (1 - enterU) * 24 - exitU * 20;
        s2.introLayer.style.opacity = op.toFixed(3);
        s2.introLayer.style.visibility = op > 0.01 ? 'visible' : 'hidden';
        s2.introLayer.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      }

      // 5. State B Interactive Controls (100% hidden BEFORE Discover More appears!)
      if (s2.interactiveLayer) {
        const uiInEnd = isExtendedTopic ? interUiStart + 0.031 : 0.39; // 00-05% of extended sub-band
        const uiOutStart = isExtendedTopic ? interUiEnd - 0.042 : 0.67; // clean hold before Discover More
        const enterU = smoothstep(interUiStart, uiInEnd, localP);
        const exitU = smoothstep(uiOutStart, interUiEnd, localP);
        const op = enterU * (1 - exitU);
        const ty = (1 - enterU) * 16 - exitU * 14;
        s2.interactiveLayer.style.opacity = op.toFixed(3);
        s2.interactiveLayer.style.visibility = op > 0.01 ? 'visible' : 'hidden';
        s2.interactiveLayer.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
      }

      // 6. State C Warm Ivory Discover More (hands off cleanly to next topic bridge)
      if (s2.discoverLayer) {
        const enterU = smoothstep(discoverStart, discoverInEnd, localP);
        const exitU = topicIdx < 5 ? smoothstep(discoverOutStart, 0.992, localP) : 0;
        const op = enterU * (1 - exitU);
        const clipTop = (1 - enterU) * 10;
        s2.discoverLayer.style.opacity = op.toFixed(3);
        s2.discoverLayer.style.visibility = op > 0.01 ? 'visible' : 'hidden';
        s2.discoverLayer.style.clipPath = `inset(${clipTop.toFixed(2)}% 0% 0% 0%)`;
        s2.discoverLayer.style.transform = 'translate3d(0, 0, 0)';
      }

      // 7. Bespoke Adjacent Topic-to-Topic Cinematic Transition Curtain (zero flash across 1.00 / 0.00 seam!)
      if (s2.topicBridge) {
        let bridgeOp = 0;
        let pairKey = '';
        let bridgeDir = 'out';
        if (topicIdx < 5 && localP >= bridgeOutStart) {
          bridgeOp = smoothstep(bridgeOutStart, 0.995, localP);
          pairKey = TOPIC_BRIDGE_PAIRS[topicIdx] || '';
          bridgeDir = 'out';
        } else if (topicIdx > 0 && localP <= bridgeInEnd) {
          bridgeOp = 1 - smoothstep(0.0, bridgeInEnd, localP);
          pairKey = TOPIC_BRIDGE_PAIRS[topicIdx - 1] || '';
          bridgeDir = 'in';
        }
        s2.topicBridge.style.opacity = bridgeOp.toFixed(3);
        s2.topicBridge.style.setProperty('--bridge-p', bridgeOp.toFixed(3));
        if (pairKey) {
          if (s2.topicBridge.dataset.bridgePair !== pairKey) {
            s2.topicBridge.dataset.bridgePair = pairKey;
          }
          if (s2.topicBridge.dataset.bridgeDir !== bridgeDir) {
            s2.topicBridge.dataset.bridgeDir = bridgeDir;
          }
        }
      }
    };

    const syncProgressDerivedUI = (progress) => {
      const clamped = Math.max(0, Math.min(1, progress));
      const t = clamped * MASTER_UNITS;
      const nextScene = resolveSceneIdx(t);

      if (nextScene !== lastSceneIdxRef.current) {
        lastSceneIdxRef.current = nextScene;
        setActiveSceneIdx(nextScene);
      }

      // Single-source-of-truth weighted sequential topic mapping across 6 slots (590..2710)
      const resolvedTopic = resolveTopicProgress(t, S2_TOPICS_START, S2_TOPICS_END, NATURE_TOPIC_WEIGHTS);
      const nextTopicIdx = t < S2_TOPICS_START ? 0 : resolvedTopic.topicIdx;
      const localP = t < S2_TOPICS_START ? 0 : t > S2_TOPICS_END ? 1 : resolvedTopic.localP;

      if (t >= S2_TOPICS_START && nextTopicIdx !== lastTopicIdxRef.current) {
        lastTopicIdxRef.current = nextTopicIdx;
        setActiveTopicIdx(nextTopicIdx);
      }

      // Sync active Mountain Elevation tier (0..3, Top -> Bottom) from scroll progress (only updates React state on tier change!)
      if (t >= S2_TOPICS_START && nextTopicIdx === 2) {
        const mP = Math.max(
          0,
          Math.min(1, (localP - MOUNTAIN_INTERACTIVE_START) / MOUNTAIN_INTERACTIVE_SPAN)
        );
        const nextTier = resolveMountainTierFromMP(mP);
        if (nextTier !== lastMountainTierRef.current) {
          lastMountainTierRef.current = nextTier;
          setMountainTierIdx(nextTier);
        }
      }

      // Sync active River Waypoint stop (0..3) from scroll progress (only updates React state on waypoint arrival!)
      if (t >= S2_TOPICS_START && nextTopicIdx === 4) {
        const rP = Math.max(
          0,
          Math.min(1, (localP - RIVER_INTERACTIVE_START) / RIVER_INTERACTIVE_SPAN)
        );
        const { activeIdx: nextStop } = resolveRiverJourneyFromRP(rP);
        if (nextStop !== lastRiverStopRef.current) {
          lastRiverStopRef.current = nextStop;
          setRiverStopIdx(nextStop);
        }
      }

      // Coarse Scene 02 UI phase (React state updates ONLY on phase transitions!)
      let nextS2Phase = 'selector';
      if (t >= S2_TOPICS_START) {
        const isExt = nextTopicIdx === 2 || nextTopicIdx === 4;
        if (localP >= (isExt ? 0.82 : 0.72)) nextS2Phase = 'discover';
        else if (localP >= (isExt ? MOUNTAIN_INTERACTIVE_START : 0.34)) nextS2Phase = 'interactive';
        else nextS2Phase = 'cover';
      }
      if (nextS2Phase !== lastS2PhaseRef.current) {
        lastS2PhaseRef.current = nextS2Phase;
        setS2Phase(nextS2Phase);
      }

      // Drive 60fps direct DOM frame visuals for the active topic
      applyTopicVisuals(t, nextTopicIdx, localP);

      // One-shot Attention Shimmer right when 6 Selector cards finish docking into Vertical Photo Nav
      if (t >= 586 && t < 740 && !wasNavDockedRef.current) {
        wasNavDockedRef.current = true;
        setAttentionSeq((n) => n + 1);
      } else if (t < 500 && wasNavDockedRef.current) {
        wasNavDockedRef.current = false;
      }

      // Optional 1-beat scroll-driven demonstration glide for Ocean comparison slider (Slot 0 · 0.38..0.48)
      let nextOceanDemo = null;
      if (t >= S2_TOPICS_START && nextTopicIdx === 0 && localP >= 0.38 && localP <= 0.48) {
        const u = (localP - 0.38) / 0.1;
        nextOceanDemo = +(0.5 - Math.sin(u * Math.PI * 2) * 0.14).toFixed(3);
      }
      if (nextOceanDemo !== lastOceanDemoRef.current) {
        lastOceanDemoRef.current = nextOceanDemo;
        setOceanDemoSplit(nextOceanDemo);
      }

      if (masterDockRef.current) {
        const showDock = clamped > 0.004 && clamped < 0.995;
        masterDockRef.current.setVisible(showDock);
        const s0 = Math.max(
          0,
          Math.min(1, (t - NATURE_SCENE_BOUNDS[0].start) / (NATURE_SCENE_BOUNDS[0].end - NATURE_SCENE_BOUNDS[0].start))
        );
        const s1 = Math.max(
          0,
          Math.min(1, (t - NATURE_SCENE_BOUNDS[1].start) / (NATURE_SCENE_BOUNDS[1].end - NATURE_SCENE_BOUNDS[1].start))
        );
        const s2 = Math.max(
          0,
          Math.min(1, (t - NATURE_SCENE_BOUNDS[2].start) / (NATURE_SCENE_BOUNDS[2].end - NATURE_SCENE_BOUNDS[2].start))
        );
        masterDockRef.current.setSegmentProgress([s0, s1, s2]);
      }
    };

    const ctx = gsap.context(() => {
      const s1 = s1Refs.current;
      const s2 = s2Refs.current;
      const s3 = s3Refs.current;

      const s1MaskLines = s1.editorial
        ? Array.from(s1.editorial.querySelectorAll('[data-s1-mask-line]'))
        : [];
      const s1Lead = s1.editorial?.querySelector('[data-s1-stagger-body]') || null;
      const s1Cue = s1.editorial?.querySelector('[data-s1-stagger-cue]') || null;

      const calloutGroups = [0, 1, 2, 3].map((idx) => ({
        path: s1.leaders?.querySelector(`.snl-leader-path[data-callout-index="${idx}"]`) || null,
        pin: s1.leaders?.querySelector(`.snl-leader-target[data-callout-index="${idx}"]`) || null,
        pulse: s1.leaders?.querySelector(`.snl-leader-pulse[data-callout-index="${idx}"]`) || null,
        label: s1.leaders?.querySelector(`.snl-leader-label[data-callout-index="${idx}"]`) || null,
        title: s1.leaders?.querySelector(`[data-callout-title="${idx}"]`) || null,
        sub: s1.leaders?.querySelector(`[data-callout-sub="${idx}"]`) || null,
      }));

      const s2SelLines = s2.selectorHeader
        ? Array.from(s2.selectorHeader.querySelectorAll('[data-s2-sel-line]'))
        : [];
      const s2SelHint = s2.selectorHeader?.querySelector('[data-s2-sel-hint]') || null;
      const s2SelCards = Array.isArray(s2.selectorCards) ? s2.selectorCards.filter(Boolean) : [];
      const s2SelInners = s2.selectorLayer
        ? Array.from(s2.selectorLayer.querySelectorAll('[data-s2-selector-reveal]'))
        : [];
      const s2SelMetas = s2.selectorLayer
        ? Array.from(s2.selectorLayer.querySelectorAll('[data-s2-selector-meta]'))
        : [];
      const s2PnavCards = Array.isArray(s2.pnavCards) ? s2.pnavCards.filter(Boolean) : [];

      // Strict clean initial states: 0% shows 100% pure untouched panorama, ZERO text, ZERO annotations!
      gsap.set(s1LayerRef.current, { autoAlpha: 1 });
      if (s1.bg) gsap.set(s1.bg, { scale: 1.09, yPercent: -1.5, transformOrigin: '50% 50%' });

      if (s1.leaders) gsap.set(s1.leaders, { autoAlpha: 1 });
      calloutGroups.forEach((g) => {
        if (g.path) gsap.set(g.path, { strokeDasharray: 100, strokeDashoffset: 100, opacity: 0 });
        if (g.pin) gsap.set(g.pin, { scale: 0, autoAlpha: 0 });
        if (g.pulse) gsap.set(g.pulse, { scale: 0.7, autoAlpha: 0 });
        if (g.label) gsap.set(g.label, { autoAlpha: 0, y: 8, scale: 0.97 });
        if (g.title) gsap.set(g.title, { autoAlpha: 0, y: 6 });
        if (g.sub) gsap.set(g.sub, { autoAlpha: 0, y: 6 });
      });

      if (s1MaskLines.length) gsap.set(s1MaskLines, { yPercent: 112, autoAlpha: 0 });
      if (s1Lead) gsap.set(s1Lead, { y: 18, autoAlpha: 0 });
      if (s1Cue) gsap.set(s1Cue, { y: 12, autoAlpha: 0 });

      // Scene 02 PA2+PA3 initial states (opens into 6-Panel Selector -> morphs into Fullscreen + Photo Nav)
      gsap.set(s2LayerRef.current, {
        autoAlpha: 0,
        clipPath: 'inset(18% 6% 18% 6% round 20px)',
      });
      if (s2.portalFrame) {
        gsap.set(s2.portalFrame, {
          scale: 0.88,
          xPercent: 0,
          yPercent: 0,
          clipPath: 'inset(14% 12% 14% 12% round 16px)',
          borderRadius: '0px',
          opacity: 0,
          transformOrigin: '50% 50%',
        });
      }
      if (s2.bgDrift) gsap.set(s2.bgDrift, { scale: 1, yPercent: 0, transformOrigin: '50% 50%' });

      if (s2.selectorLayer) gsap.set(s2.selectorLayer, { autoAlpha: 1 });
      if (s2.selectorBg) gsap.set(s2.selectorBg, { opacity: 1 });
      if (s2.selectorHeader) gsap.set(s2.selectorHeader, { autoAlpha: 1, y: 0 });
      if (s2SelLines.length) gsap.set(s2SelLines, { yPercent: 112, autoAlpha: 0 });
      if (s2SelHint) gsap.set(s2SelHint, { y: 12, autoAlpha: 0 });
      if (s2SelCards.length) {
        gsap.set(s2SelCards, { transformOrigin: '0% 0%', x: 0, y: 0, scaleX: 1, scaleY: 1 });
      }
      if (s2SelInners.length) {
        gsap.set(s2SelInners, { clipPath: 'inset(100% 0% 0% 0% round 14px)' });
      }
      if (s2SelMetas.length) gsap.set(s2SelMetas, { autoAlpha: 0, y: 14 });

      // Keep verticalNav at resting x:0 so getBoundingClientRect() gives 100% exact morph target coords!
      if (s2.verticalNav) gsap.set(s2.verticalNav, { autoAlpha: 0, x: 0 });

      // Scene 03 initial Warm Ivory hidden state
      gsap.set(s3LayerRef.current, { autoAlpha: 0 });
      if (s3.header) gsap.set(s3.header, { autoAlpha: 0, y: 24 });
      if (s3.filters) gsap.set(s3.filters, { autoAlpha: 0, y: 16 });
      if (s3.viewport) gsap.set(s3.viewport, { autoAlpha: 0, y: 34 });
      if (s3.track) gsap.set(s3.track, { x: 0 });
      if (s3.outro) gsap.set(s3.outro, { autoAlpha: 0, y: 14 });
      if (s3.exitVeil) gsap.set(s3.exitVeil, { opacity: 0 });

      const getHorizontalTravel = () => {
        if (!s3.viewport || !s3.track) return 0;
        const overflow = s3.track.scrollWidth - s3.viewport.clientWidth;
        return overflow > 0 ? -(overflow + 24) : 0;
      };

      const tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: {
          id: 'da-nang-nature-landscapes',
          trigger: sectionRef.current,
          start: 'top top',
          end: `+=${totalScrollVh}%`,
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          refreshPriority: -3,
          invalidateOnRefresh: true,
          onUpdate: (self) => syncProgressDerivedUI(self.progress),
          onRefresh: (self) => syncProgressDerivedUI(self.progress),
        },
      });

      scrollTriggerRef.current = tl.scrollTrigger;
      tl.to({}, { duration: MASTER_UNITS }, 0);

      /* =====================================================================
         SCENE 01 (0..300 · 100% of Scene 01) — STRICT SCROLL-DRIVEN SEQUENTIAL REVEAL
         ===================================================================== */
      // 0–15% (0..45): Pure full-bleed panorama with subtle gentle camera glide (ZERO text/annotations)
      if (s1.bg) {
        tl.to(s1.bg, { scale: 1.055, yPercent: 0, duration: 45, ease: 'none' }, 0);
      }

      // 15–55% (45..165): 4 Sequential Geographic Annotations (30 units each)
      //   15–25% (45..75)   : Coastline & City
      //   25–35% (75..105)  : Da Nang Bay
      //   35–45% (105..135) : Truong Son · Ba Na Ridge
      //   45–55% (135..165) : Son Tra Peninsula
      calloutGroups.forEach((g, idx) => {
        const t0 = 45 + idx * 30;
        if (g.pin) {
          tl.to(g.pin, { scale: 1, autoAlpha: 1, duration: 5, ease: 'back.out(1.7)' }, t0);
        }
        if (g.pulse) {
          tl.fromTo(
            g.pulse,
            { scale: 0.85, autoAlpha: 0.88 },
            { scale: 2.5, autoAlpha: 0, duration: 10, ease: 'power2.out', immediateRender: false },
            t0 + 2
          );
        }
        if (g.path) {
          tl.set(g.path, { opacity: 1 }, t0 + 4);
          tl.to(g.path, { strokeDashoffset: 0, duration: 11, ease: 'power2.out' }, t0 + 4);
        }
        if (g.label) {
          tl.to(g.label, { autoAlpha: 1, y: 0, scale: 1, duration: 8, ease: 'power2.out' }, t0 + 13);
        }
        if (g.title) {
          tl.to(g.title, { autoAlpha: 1, y: 0, duration: 7, ease: 'power2.out' }, t0 + 17);
        }
        if (g.sub) {
          tl.to(g.sub, { autoAlpha: 1, y: 0, duration: 7, ease: 'power2.out' }, t0 + 21);
        }
      });

      // Gentle camera drift through annotations + 55–65% (165..195) full 4-annotation reading hold
      if (s1.bg) {
        tl.to(s1.bg, { scale: 1.035, yPercent: 0.8, duration: 150, ease: 'none' }, 45);
      }

      // 65–72% (195..216): Clean Sequential Retraction -> Returns to 100% Pure Panorama!
      // Boxes retract (195..204) -> SVG lines retract back to dots (201..210) -> Anchor dots vanish (209..215)
      [...calloutGroups].reverse().forEach((g, revIdx) => {
        const rBox = 195 + revIdx * 1.4;
        if (g.label) {
          tl.to(g.label, { autoAlpha: 0, y: -7, duration: 4.5, ease: 'power1.in' }, rBox);
        }
        if (g.path) {
          tl.to(g.path, { strokeDashoffset: 100, duration: 7.5, ease: 'power2.in' }, 201 + revIdx * 0.6);
          tl.set(g.path, { opacity: 0 }, 210.5);
        }
        if (g.pin) {
          tl.to(g.pin, { scale: 0, autoAlpha: 0, duration: 4.5, ease: 'power2.in' }, 209 + revIdx * 0.4);
        }
      });

      // 72–80% (216..240): ONLY AFTER all annotations are 100% hidden -> Editorial Title Cluster Reveal!
      if (s1MaskLines[0]) {
        tl.to(s1MaskLines[0], { yPercent: 0, autoAlpha: 1, duration: 9, ease: 'power3.out' }, 216);
      }
      if (s1MaskLines[1]) {
        tl.to(s1MaskLines[1], { yPercent: 0, autoAlpha: 1, duration: 11, ease: 'power3.out' }, 220);
      }
      if (s1Lead) {
        tl.to(s1Lead, { y: 0, autoAlpha: 1, duration: 10, ease: 'power2.out' }, 226);
      }
      if (s1Cue) {
        tl.to(s1Cue, { y: 0, autoAlpha: 1, duration: 8, ease: 'power2.out' }, 232);
      }

      // 80–100% (240..300): Calm Editorial Reading Hold (text 100% stationary, subtle background motion)
      if (s1.bg) {
        tl.to(s1.bg, { scale: 1.015, yPercent: 1.6, duration: 60, ease: 'none' }, 240);
      }

      /* =====================================================================
         300..350 · TRANSITION 01 -> 02 SELECTOR (SCENE 01 COMPLETELY FROZEN)
         ===================================================================== */
      if (s1.bg) {
        tl.to(
          s1.bg,
          { scale: 1.24, yPercent: -4, transformOrigin: '42% 54%', duration: 46, ease: 'power2.in' },
          300
        );
      }
      if (s1.editorial) {
        tl.to(s1.editorial, { autoAlpha: 0, y: -24, duration: 22, ease: 'power1.in' }, 300);
      }

      tl.to(
        s2LayerRef.current,
        {
          autoAlpha: 1,
          clipPath: 'inset(0% 0% 0% 0% round 0px)',
          duration: 42,
          ease: 'power2.inOut',
        },
        310
      );
      tl.to(s1LayerRef.current, { autoAlpha: 0, duration: 16, ease: 'power1.out' }, 340);

      /* =====================================================================
         350..590 (240vh) · PA2 + PA3 — CINEMATIC NATURE SELECTOR & MORPH
           Stage 1 (350..420): Masked title + staggered left-to-right clip-path 6 new cover panels
           Stage 2 (420..510): Reading & selection hold (hover accordion, click directly to any topic)
           Stage 3 (510..590): Continuous scroll morph -> active cover expands fullscreen while all 6
                               covers fly & dock 1:1 into Right-Edge Vertical Photo Navigation
         ===================================================================== */
      if (s2SelLines[0]) {
        tl.to(s2SelLines[0], { yPercent: 0, autoAlpha: 1, duration: 18, ease: 'power3.out' }, 348);
      }
      if (s2SelLines[1]) {
        tl.to(s2SelLines[1], { yPercent: 0, autoAlpha: 1, duration: 22, ease: 'power3.out' }, 354);
      }
      if (s2SelHint) {
        tl.to(s2SelHint, { y: 0, autoAlpha: 1, duration: 16, ease: 'power2.out' }, 364);
      }
      if (s2SelInners.length) {
        tl.to(
          s2SelInners,
          {
            clipPath: 'inset(0% 0% 0% 0% round 14px)',
            duration: 28,
            stagger: 5.5,
            ease: 'power3.out',
          },
          364
        );
      }
      if (s2SelMetas.length) {
        tl.to(
          s2SelMetas,
          {
            autoAlpha: 1,
            y: 0,
            duration: 18,
            stagger: 2.2,
            ease: 'power2.out',
          },
          380
        );
      }

      // Stage 3 — Continuous Scroll Morph (510..590)
      if (s2.selectorHeader) {
        tl.to(s2.selectorHeader, { autoAlpha: 0, y: -22, duration: 20, ease: 'power2.in' }, 510);
      }
      if (s2.selectorBg) {
        tl.to(s2.selectorBg, { opacity: 0, duration: 42, ease: 'power1.inOut' }, 516);
      }
      if (s2.portalFrame) {
        tl.to(
          s2.portalFrame,
          {
            opacity: 1,
            scale: 1,
            clipPath: 'inset(0% 0% 0% 0% round 0px)',
            duration: 60,
            ease: 'power2.inOut',
          },
          516
        );
      }
      if (s2SelMetas.length) {
        tl.to(s2SelMetas, { autoAlpha: 0, duration: 28, ease: 'power1.in' }, 518);
      }

      s2SelCards.forEach((card, idx) => {
        const targetCard = s2PnavCards[idx];
        if (!targetCard) return;
        tl.to(
          card,
          {
            x: () => {
              const tRect = targetCard.getBoundingClientRect();
              const cRect = card.getBoundingClientRect();
              return tRect.left - cRect.left;
            },
            y: () => {
              const tRect = targetCard.getBoundingClientRect();
              const cRect = card.getBoundingClientRect();
              return tRect.top - cRect.top;
            },
            scaleX: () => {
              const tRect = targetCard.getBoundingClientRect();
              const cRect = card.getBoundingClientRect();
              return cRect.width ? tRect.width / cRect.width : 0.4;
            },
            scaleY: () => {
              const tRect = targetCard.getBoundingClientRect();
              const cRect = card.getBoundingClientRect();
              return cRect.height ? tRect.height / cRect.height : 0.2;
            },
            duration: 62,
            ease: 'power2.inOut',
          },
          516 + idx * 0.9
        );
      });

      if (s2.verticalNav) {
        tl.to(s2.verticalNav, { autoAlpha: 1, duration: 14, ease: 'power1.out' }, 572);
      }
      if (s2.selectorLayer) {
        tl.to(s2.selectorLayer, { autoAlpha: 0, duration: 10, ease: 'power1.out' }, 578);
      }

      /* =====================================================================
         590..3030 (2440vh) · SEQUENTIAL 6-TOPIC ZONE (Driven 60fps by applyTopicVisuals)
           Weighted slots: Ocean(300) -> Forest(300) -> Mountains(620) -> Caves(300) -> Rivers(620) -> Waterfalls(300)
         ===================================================================== */

      /* =====================================================================
         3030..3140 (110vh) · EXIT TRANSITION WATERFALLS -> SCENE 03 EXHIBITION
         ===================================================================== */
      if (s2.verticalNav) {
        tl.to(s2.verticalNav, { autoAlpha: 0, x: 24, duration: 32, ease: 'power2.in' }, 3030);
      }
      tl.to(s3LayerRef.current, { autoAlpha: 1, duration: 36, ease: 'power1.out' }, 3046);
      tl.to(s2LayerRef.current, { autoAlpha: 0, duration: 22, ease: 'power1.out' }, 3082);

      if (s3.header) {
        tl.to(s3.header, { autoAlpha: 1, y: 0, duration: 28, ease: 'power2.out' }, 3060);
      }
      if (s3.filters) {
        tl.to(s3.filters, { autoAlpha: 1, y: 0, duration: 24, ease: 'power2.out' }, 3070);
      }
      if (s3.viewport) {
        tl.to(s3.viewport, { autoAlpha: 1, y: 0, duration: 28, ease: 'power2.out' }, 3080);
      }

      /* =====================================================================
         3140..3320 (180vh) · SCENE 03 — SCROLLING PHOTO EXHIBITION (FROZEN)
         ===================================================================== */
      if (s3.track) {
        tl.to(
          s3.track,
          {
            x: () => getHorizontalTravel(),
            duration: 144,
            ease: 'none',
          },
          3158
        );

        const nearPlates = s3.track.querySelectorAll('[data-depth-tier="near"]');
        const farPlates = s3.track.querySelectorAll('[data-depth-tier="far"]');
        if (nearPlates.length) {
          tl.fromTo(nearPlates, { y: 12 }, { y: -12, duration: 144, ease: 'none' }, 3158);
        }
        if (farPlates.length) {
          tl.fromTo(farPlates, { y: -10 }, { y: 10, duration: 144, ease: 'none' }, 3158);
        }
      }

      /* =====================================================================
         3320..3400 · EXIT TRANSITION — SETTLE & RELEASE PIN TO SCREEN 05 (FROZEN)
         ===================================================================== */
      if (s3.outro) {
        tl.to(s3.outro, { autoAlpha: 1, y: 0, duration: 24, ease: 'power2.out' }, 3320);
      }
      if (s3.exitVeil) {
        tl.to(s3.exitVeil, { opacity: 0.72, duration: 36, ease: 'power1.inOut' }, 3354);
      }

      // Preserve exact active topic & progress when viewport height resizes while pinned inside #nature
      let lastViewportHeight = window.innerHeight;
      let pendingResizeProgress = null;
      const handleRefreshInit = () => {
        const st = scrollTriggerRef.current;
        if (!st) return;
        const heightChanged = Math.abs(window.innerHeight - lastViewportHeight) > 4;
        if (heightChanged && st.progress > 0.002 && st.progress < 0.998) {
          pendingResizeProgress = st.progress;
        }
      };
      const handleRefreshDone = () => {
        lastViewportHeight = window.innerHeight;
        const st = scrollTriggerRef.current;
        if (!st || pendingResizeProgress === null) return;
        const targetProgress = pendingResizeProgress;
        pendingResizeProgress = null;
        const restoredY = Math.max(0, Math.round(st.start + (st.end - st.start) * targetProgress));
        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(restoredY, { immediate: true, force: true });
        } else if (typeof window !== 'undefined') {
          window.scrollTo({ top: restoredY, behavior: 'instant' });
        }
        ScrollTrigger.update();
        st.getTween?.()?.progress(1);
        syncProgressDerivedUI(targetProgress);
      };
      ScrollTrigger.addEventListener('refreshInit', handleRefreshInit);
      ScrollTrigger.addEventListener('refresh', handleRefreshDone);

      // Mount single-source-of-truth natureNav bound directly to live ScrollTrigger start/end
      natureNavRef.current = createNatureNav({
        weights: NATURE_TOPIC_WEIGHTS,
        getRange: () => {
          const st = scrollTriggerRef.current;
          if (!st) return [0, 0];
          const spanPx = st.end - st.start;
          return [
            st.start + spanPx * (S2_TOPICS_START / MASTER_UNITS),
            st.start + spanPx * (S2_TOPICS_END / MASTER_UNITS),
          ];
        },
        onSync: (state) => {
          if (state.inRange && state.topicIdx !== lastTopicIdxRef.current) {
            lastTopicIdxRef.current = state.topicIdx;
            setActiveTopicIdx(state.topicIdx);
          }
        },
        jump: (targetY) => {
          const safeY = Math.max(0, Math.round(targetY));
          const lenis = getLenis();
          if (lenis && typeof lenis.scrollTo === 'function') {
            lenis.scrollTo(safeY, { immediate: true, force: true });
          } else if (typeof window !== 'undefined') {
            window.scrollTo({ top: safeY, behavior: 'instant' });
          }
          ScrollTrigger.update();
          scrollTriggerRef.current?.getTween?.()?.progress(1);
        },
      });

      syncProgressDerivedUI(tl.scrollTrigger ? tl.scrollTrigger.progress : 0);
      return () => {
        ScrollTrigger.removeEventListener('refreshInit', handleRefreshInit);
        ScrollTrigger.removeEventListener('refresh', handleRefreshDone);
      };
    }, sectionRef);

    const rafId = window.requestAnimationFrame(() => {
      ScrollTrigger.sort();
      ScrollTrigger.refresh();
      natureNavRef.current?.sync(true);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      natureNavRef.current?.destroy();
      natureNavRef.current = null;
      scrollTriggerRef.current = null;
      ctx.revert();
      ScrollTrigger.getById('da-nang-nature-landscapes')?.kill();
    };
  }, [isPinned, viewportMode]);

  // Mobile & Reduced-Motion Flow mode: sync floating compact Dock visibility, active scene & 3-segment progress
  useEffect(() => {
    if (isPinned || !sectionRef.current) return undefined;
    let rafId = 0;

    const updateFlowDock = () => {
      rafId = 0;
      const rootEl = sectionRef.current;
      const dock = masterDockRef.current;
      if (!rootEl || !dock) return;

      const vh = window.innerHeight || 800;
      const rootRect = rootEl.getBoundingClientRect();
      const visible = rootRect.top < vh * 0.72 && rootRect.bottom > vh * 0.24;
      dock.setVisible(visible);

      const probeY = vh * 0.42;
      const segs = [0, 0, 0];
      let nextActive = 0;

      for (let i = 0; i < 3; i += 1) {
        const el = flowSceneRefs.current[i];
        if (!el) continue;
        const r = el.getBoundingClientRect();
        const span = Math.max(1, r.height);
        const p = Math.max(0, Math.min(1, (probeY - r.top) / span));
        segs[i] = p;
        if (r.top <= probeY) {
          nextActive = i;
        }
      }

      dock.setSegmentProgress(segs);
      if (nextActive !== lastSceneIdxRef.current) {
        lastSceneIdxRef.current = nextActive;
        setActiveSceneIdx(nextActive);
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateFlowDock);
    };

    updateFlowDock();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
    };
  }, [isPinned]);

  // Smooth scroll helpers for Bottom Quick Navigation Dock & Skip Screen 04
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
    (sceneIdx) => {
      const target = NATURE_SCENE_BOUNDS[sceneIdx];
      if (!target) return;
      const st = scrollTriggerRef.current;
      if (st) {
        const y = st.start + (st.end - st.start) * (target.hold / MASTER_UNITS);
        smoothScrollToY(y);
        return;
      }
      const flowTarget = flowSceneRefs.current[sceneIdx];
      if (flowTarget) {
        const top = flowTarget.getBoundingClientRect().top + window.scrollY - 64;
        smoothScrollToY(top);
      }
    },
    [smoothScrollToY]
  );

  // Direct Click Navigation into ANY of the 6 topics (skips intermediate topics, lands on State A Cover!)
  const handleSelectTopicIndex = useCallback(
    (topicIdx) => {
      const safeIdx = Math.max(0, Math.min(natureData.elements.length - 1, topicIdx));
      lastTopicIdxRef.current = safeIdx;
      setActiveTopicIdx(safeIdx);
      if (safeIdx === 2) {
        lastMountainTierRef.current = 0;
        setMountainTierIdx(0);
      }
      if (safeIdx === 4) {
        lastRiverStopRef.current = 0;
        setRiverStopIdx(0);
      }
      if (natureNavRef.current) {
        const offset = NATURE_TOPIC_COVER_OFFSETS[safeIdx] ?? 0.14;
        natureNavRef.current.go(safeIdx, offset);
      }
    },
    [natureData.elements.length]
  );

  // Direct Click Navigation to ANY of the 4 Mountain Elevation Tiers (skips intermediate tiers cleanly!)
  const handleSelectMountainTier = useCallback((tierIdx) => {
    const safeTier = Math.max(0, Math.min(MOUNTAIN_TIER_HOLD_LOCAL_P.length - 1, tierIdx));
    lastMountainTierRef.current = safeTier;
    setMountainTierIdx(safeTier);
    lastTopicIdxRef.current = 2;
    setActiveTopicIdx(2);
    if (natureNavRef.current) {
      natureNavRef.current.go(2, MOUNTAIN_TIER_HOLD_LOCAL_P[safeTier]);
    }
  }, []);

  // Direct Click Navigation to ANY of the 4 River Waypoints (syncs scroll position directly, zero intermediate backdrop flash!)
  const handleSelectRiverStop = useCallback((stopIdx) => {
    const safeStop = Math.max(0, Math.min(RIVER_STOP_HOLD_LOCAL_P.length - 1, stopIdx));
    lastRiverStopRef.current = safeStop;
    setRiverStopIdx(safeStop);
    lastTopicIdxRef.current = 4;
    setActiveTopicIdx(4);
    if (natureNavRef.current) {
      natureNavRef.current.go(4, RIVER_STOP_HOLD_LOCAL_P[safeStop]);
    }
  }, []);

  const handleSkipSection = useCallback(() => {
    const nextScreen =
      document.getElementById('attractions') ||
      document.getElementById('culinary') ||
      sectionRef.current?.parentElement?.nextElementSibling ||
      sectionRef.current?.nextElementSibling;
    if (nextScreen) {
      const top = nextScreen.getBoundingClientRect().top + window.scrollY;
      smoothScrollToY(top);
      return;
    }
    const st = scrollTriggerRef.current;
    if (st) smoothScrollToY(st.end + 24);
  }, [smoothScrollToY]);

  /* =========================================================================
     SHARED FINE ART LIGHTBOX (Preserves exact master timeline position!)
     ========================================================================= */
  const openLightbox = useCallback((slides, index, triggerEl, originRect = null) => {
    savedScrollYRef.current = window.scrollY;
    triggerRef.current = triggerEl || document.activeElement;
    const lenis = getLenis();
    lenis?.stop?.();
    document.body.style.overflow = 'hidden';
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
    setLightbox({ slides, index, originRect });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox(null);
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
    document.body.style.overflow = '';
    const lenis = getLenis();
    lenis?.start?.();
    const targetY = savedScrollYRef.current;
    window.requestAnimationFrame(() => {
      if (Math.abs(window.scrollY - targetY) > 2) {
        window.scrollTo({ top: targetY, behavior: 'auto' });
      }
      triggerRef.current?.focus?.({ preventScroll: true });
    });
  }, []);

  const stepLightbox = useCallback((delta) => {
    setIsZoomed(false);
    setPan({ x: 0, y: 0 });
    setLightbox((prev) => {
      if (!prev || !prev.slides.length) return prev;
      const nextIdx = (prev.index + delta + prev.slides.length) % prev.slides.length;
      return { ...prev, index: nextIdx, originRect: null };
    });
  }, []);

  // FLIP Shared Element Transition into fullscreen Lightbox
  useLayoutEffect(() => {
    if (!lightbox?.originRect || !lightboxImgRef.current) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;

    const imgEl = lightboxImgRef.current;
    const from = lightbox.originRect;
    const to = imgEl.getBoundingClientRect();
    if (!to.width || !to.height || !from.width || !from.height) return;

    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const scale = Math.max(0.28, Math.min(1, from.width / to.width));

    imgEl.style.transition = 'none';
    imgEl.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${scale})`;
    imgEl.style.opacity = '0.75';
    void imgEl.offsetWidth;
    imgEl.style.transition = 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 320ms ease';
    imgEl.style.transform = 'translate3d(0, 0, 0) scale(1)';
    imgEl.style.opacity = '1';
  }, [lightbox]);

  useEffect(() => {
    if (!lightbox) return undefined;
    closeBtnRef.current?.focus();

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        stepLightbox(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        stepLightbox(-1);
      } else if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        setIsZoomed(true);
      } else if (e.key === '-') {
        e.preventDefault();
        setIsZoomed(false);
        setPan({ x: 0, y: 0 });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightbox, closeLightbox, stepLightbox]);

  useEffect(() => {
    return () => {
      document.body.style.overflow = '';
      getLenis()?.start?.();
    };
  }, []);

  const toggleZoom = () => {
    setIsZoomed((prev) => {
      if (prev) setPan({ x: 0, y: 0 });
      return !prev;
    });
  };

  const handleVisualPointerDown = (e) => {
    if (!isZoomed) return;
    setIsPanning(true);
    panStartRef.current = { x: e.clientX - pan.x, y: e.clientY - pan.y };
  };

  const handleVisualPointerMove = (e) => {
    if (!isPanning || !panStartRef.current) return;
    const nx = Math.max(-240, Math.min(240, e.clientX - panStartRef.current.x));
    const ny = Math.max(-180, Math.min(180, e.clientY - panStartRef.current.y));
    setPan({ x: nx, y: ny });
  };

  const handleVisualPointerUp = () => {
    setIsPanning(false);
    panStartRef.current = null;
  };

  const handleTouchStart = (e) => {
    if (isZoomed) return;
    const t = e.touches?.[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e) => {
    if (isZoomed) return;
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches?.[0];
    if (!start || !t) return;
    const dx = t.clientX - start.x;
    const dy = t.clientY - start.y;
    if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      stepLightbox(dx < 0 ? 1 : -1);
    }
  };

  const activeSlide = lightbox ? lightbox.slides[lightbox.index] : null;
  const activeCopy = activeSlide ? activeSlide[lang] : null;

  const activeCoverEl = natureData.elements[activeTopicIdx] || natureData.elements[0];
  const exhibitionPreviewPlate = natureData.closerLook?.items?.[0] || null;

  const dockItems = [
    {
      id: NATURE_SCENE_BOUNDS[0].id,
      label: ui.sceneNavLabels[0],
      previewSrc: natureData.opening.image,
      previewAlt: natureData.opening[lang]?.alt || ui.sceneNavLabels[0],
      previewPosition: natureData.opening.objectPosition || '50% 54%',
    },
    {
      id: NATURE_SCENE_BOUNDS[1].id,
      label: ui.sceneNavLabels[1],
      previewSrc: activeCoverEl?.coverImage || natureData.elements[0].coverImage,
      previewAlt: activeCoverEl?.[lang]?.title || ui.sceneNavLabels[1],
      previewPosition: activeCoverEl?.selectorPosition || '50% 50%',
    },
    {
      id: NATURE_SCENE_BOUNDS[2].id,
      label: ui.sceneNavLabels[2],
      previewSrc: exhibitionPreviewPlate?.src || natureData.opening.image,
      previewAlt: exhibitionPreviewPlate?.[lang]?.title || ui.sceneNavLabels[2],
      previewPosition: exhibitionPreviewPlate?.objectPosition || '52% 30%',
    },
  ];

  return (
    <section
      id="nature"
      ref={sectionRef}
      className={`snl-root ${isPinned ? 'snl-master-stage' : 'snl-flow-stage'}`}
      data-scroll-mode={viewportMode}
      lang={lang}
      aria-label={ui.sectionAria}
    >
      {isPinned ? (
        <>
          {/* SCENE 01 LAYER (0–35%) */}
          <div
            ref={s1LayerRef}
            className="snl-scene-layer snl-scene-layer--s1"
            data-scene-active={activeSceneIdx === 0 ? 'true' : 'false'}
            aria-hidden={activeSceneIdx !== 0}
          >
            <NatureOpeningScene
              opening={natureData.opening}
              lang={lang}
              isPinned
              isActive={activeSceneIdx === 0}
              sceneRefs={s1Refs}
            />
          </div>

          {/* SCENE 02 LAYER (25–75% · Interactive Hold 35–65%) */}
          <div
            ref={s2LayerRef}
            className="snl-scene-layer snl-scene-layer--s2"
            data-scene-active={activeSceneIdx === 1 ? 'true' : 'false'}
            aria-hidden={activeSceneIdx !== 1}
          >
            <NatureElementsStage
              elements={natureData.elements}
              lang={lang}
              ui={ui}
              viewportMode={viewportMode}
              onOpenLightbox={openLightbox}
              isPinned
              isActive={activeSceneIdx === 1}
              activeTopicIdx={activeTopicIdx}
              s2Phase={s2Phase}
              attentionSeq={attentionSeq}
              oceanDemoSplit={oceanDemoSplit}
              mountainTierIdx={mountainTierIdx}
              onSelectMountainTier={handleSelectMountainTier}
              riverStopIdx={riverStopIdx}
              onSelectRiverStop={handleSelectRiverStop}
              sceneRefs={s2Refs}
              onSelectTopicIndex={handleSelectTopicIndex}
            />
          </div>

          {/* SCENE 03 LAYER (65–100% · Vertical-Driven Horizontal Fine Art Exhibition) */}
          <div
            ref={s3LayerRef}
            className="snl-scene-layer snl-scene-layer--s3"
            data-scene-active={activeSceneIdx === 2 ? 'true' : 'false'}
            aria-hidden={activeSceneIdx !== 2}
          >
            <NatureCloserLookScene
              closerLook={natureData.closerLook}
              lang={lang}
              ui={ui}
              onOpenLightbox={openLightbox}
              isPinned
              sceneRefs={s3Refs}
              activeElementId={activeElementId}
            />
          </div>

          {/* PREMIUM CINEMATIC NAVIGATION DOCK V2 (Desktop / Tablet Pinned) */}
          <CinematicNavigationDock
            ref={masterDockRef}
            variant="nature-v2"
            items={dockItems}
            activeIndex={activeSceneIdx}
            onSelectItem={scrollToScene}
            skipLabel={ui.skipLabel}
            skipAria={ui.skipAria}
            onSkip={handleSkipSection}
            navAriaLabel={ui.sceneNavAria}
            viewportMode={viewportMode}
          />
        </>
      ) : (
        /* MOBILE & REDUCED-MOTION NATURAL FLOW MODE (Zero Pinning, Full Interactivity) */
        <>
          <div
            ref={(node) => {
              flowSceneRefs.current[0] = node;
            }}
            data-flow-scene="0"
          >
            <NatureOpeningScene opening={natureData.opening} lang={lang} isPinned={false} />
          </div>
          <div
            ref={(node) => {
              flowSceneRefs.current[1] = node;
            }}
            data-flow-scene="1"
          >
            <NatureElementsStage
              elements={natureData.elements}
              lang={lang}
              ui={ui}
              viewportMode={viewportMode}
              onOpenLightbox={openLightbox}
              isPinned={false}
              activeTopicIdx={activeTopicIdx}
              onSelectTopicIndex={(idx) => {
                lastTopicIdxRef.current = idx;
                setActiveTopicIdx(idx);
              }}
            />
          </div>
          <div
            ref={(node) => {
              flowSceneRefs.current[2] = node;
            }}
            data-flow-scene="2"
          >
            <NatureCloserLookScene
              closerLook={natureData.closerLook}
              lang={lang}
              ui={ui}
              onOpenLightbox={openLightbox}
              isPinned={false}
              activeElementId={activeElementId}
            />
          </div>

          {/* COMPACT FLOATING NAVIGATION DOCK V2 (Mobile / Flow Mode · >= 44px Touch Targets) */}
          <CinematicNavigationDock
            ref={masterDockRef}
            variant="nature-v2"
            items={dockItems}
            activeIndex={activeSceneIdx}
            onSelectItem={scrollToScene}
            skipLabel={ui.skipLabel}
            skipAria={ui.skipAria}
            onSkip={handleSkipSection}
            navAriaLabel={ui.sceneNavAria}
            viewportMode={viewportMode}
            fixedOnMobile
          />
        </>
      )}

      {/* SHARED FINE ART LIGHTBOX (FLIP Entry + 2x Zoom/Pan + Prev/Next + Swipe + Esc) */}
      {lightbox &&
        activeSlide &&
        activeCopy &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="snl-lightbox-backdrop"
            role="dialog"
            aria-modal="true"
            aria-label={ui.lightboxAria}
            data-lenis-prevent
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div className="snl-lightbox-shell">
              <div className="snl-lightbox-topbar">
                <span className="snl-lightbox-counter">
                  {String(lightbox.index + 1).padStart(2, '0')} /{' '}
                  {String(lightbox.slides.length).padStart(2, '0')}
                </span>

                <div className="snl-lightbox-top-actions">
                  <button
                    type="button"
                    className={`snl-lightbox-zoom-btn${isZoomed ? ' is-active' : ''}`}
                    aria-pressed={isZoomed}
                    onClick={toggleZoom}
                  >
                    <NatureLoupeIcon size={14} />
                    <span>{isZoomed ? ui.lightboxZoomOut : ui.lightboxZoomIn}</span>
                  </button>

                  <button
                    ref={closeBtnRef}
                    type="button"
                    className="snl-lightbox-close"
                    onClick={closeLightbox}
                    aria-label={ui.lightboxClose}
                  >
                    <span>{ui.lightboxClose}</span>
                    <span className="snl-lightbox-close-x" aria-hidden="true">×</span>
                  </button>
                </div>
              </div>

              <div className="snl-lightbox-body">
                <div
                  className={`snl-lightbox-visual${isZoomed ? ' is-zoomed' : ''}${isPanning ? ' is-panning' : ''
                    }`}
                  onPointerDown={handleVisualPointerDown}
                  onPointerMove={handleVisualPointerMove}
                  onPointerUp={handleVisualPointerUp}
                  onPointerLeave={handleVisualPointerUp}
                  onDoubleClick={toggleZoom}
                >
                  <img
                    ref={lightboxImgRef}
                    key={activeSlide.src}
                    src={activeSlide.src}
                    alt={activeCopy.title}
                    className="snl-lightbox-img"
                    style={
                      isZoomed
                        ? {
                          transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(2.08)`,
                        }
                        : undefined
                    }
                    draggable={false}
                  />
                </div>

                <aside className="snl-lightbox-info">
                  <div className="snl-lightbox-meta">
                    <span className="snl-lightbox-tag">{activeCopy.tag}</span>
                    {activeCopy.location && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{activeCopy.location}</span>
                      </>
                    )}
                  </div>
                  <h4 className="snl-lightbox-title">{activeCopy.title}</h4>
                  <p className="snl-lightbox-story">{activeCopy.story}</p>
                  {activeCopy.note && <p className="snl-lightbox-note">{activeCopy.note}</p>}

                  {activeSlide.credit && (
                    <div className="snl-lightbox-credit">
                      <span>{ui.photoCreditPrefix}: </span>
                      <a
                        href={activeSlide.credit.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {activeSlide.credit.photographer} ({activeSlide.credit.license})
                      </a>
                    </div>
                  )}

                  {lightbox.slides.length > 1 && (
                    <div className="snl-lightbox-nav">
                      <button
                        type="button"
                        className="snl-lightbox-nav-btn"
                        onClick={() => stepLightbox(-1)}
                        aria-label={ui.lightboxPrev}
                      >
                        <NatureArrowIcon size={16} direction="left" />
                        <span>{ui.lightboxPrev}</span>
                      </button>
                      <button
                        type="button"
                        className="snl-lightbox-nav-btn"
                        onClick={() => stepLightbox(1)}
                        aria-label={ui.lightboxNext}
                      >
                        <span>{ui.lightboxNext}</span>
                        <NatureArrowIcon size={16} direction="right" />
                      </button>
                    </div>
                  )}
                </aside>
              </div>
            </div>
          </div>,
          document.body
        )}
    </section>
  );
};

export default SignatureNatureLandscapes;
