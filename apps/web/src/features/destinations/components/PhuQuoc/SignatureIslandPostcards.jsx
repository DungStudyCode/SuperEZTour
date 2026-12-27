import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight } from 'lucide-react';
import {
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  useRenderingTier,
  useResponsiveCinematicProfile,
} from '../../../../core/performance';
import { getLenis } from '../../../../utils/lenisManager';
import { readPhuQuocSession, writePhuQuocSession } from './phuQuocSessionState';
import SignaturePostcardDetail from './SignaturePostcardDetail';
import {
  CHAPTER_SCROLL_TARGETS,
  computeStagePositions,
  getActiveChapterIndex,
  getInteractivePostcardIndices,
  getNavigablePostcardIds,
  getTimelinePhase,
} from './islandPostcardsModel';
import './SignatureIslandPostcards.css';

gsap.registerPlugin(ScrollTrigger);

// Curved SVG journey path coordinates for the 4 chapter waypoints (viewBox 0 0 1000 62)
const JOURNEY_SVG_PATH = 'M 70 38 C 210 10, 310 54, 360 32 S 560 10, 640 34 S 820 54, 930 26';
const NODE_FRACTIONS = Object.freeze([0.0, 0.333, 0.666, 1.0]);

/**
 * Custom fine-line Signature Postmark SVG emblems (1 per Phu Quoc chapter — zero generic icons).
 */
function PostcardStampIcon({ id }) {
  switch (id) {
    case 'pearl-nature':
      return (
        <svg viewBox="0 0 32 32" className="pq-pc__stamp-svg" aria-hidden="true">
          <circle cx="16" cy="14" r="4.2" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path
            d="M7 18.5C9.5 11.5 13 8 16 8s6.5 3.5 9 10.5M5 23.5c3.5-2 7-2 11 0s7.5 2 11 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'island-rhythm':
      return (
        <svg viewBox="0 0 32 32" className="pq-pc__stamp-svg" aria-hidden="true">
          <path
            d="M6 19h20l-2.8 4.5H8.8L6 19Zm10-11v11m0-11 7 8h-7M4 26.5c4-1.6 8 1.6 12 0s8 1.6 12 0"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'slow-living':
      return (
        <svg viewBox="0 0 32 32" className="pq-pc__stamp-svg" aria-hidden="true">
          <path
            d="M16 25V13m0 0c-3.5-4.5-8-4.5-10.5-1.5m10.5 1.5c3.5-4.5 8-4.5 10.5-1.5m-10.5 1.5c-2.5-6-6.5-7.5-8.5-6m8.5 6c2.5-6 6.5-7.5 8.5-6M7 25h18"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'golden-moments':
    default:
      return (
        <svg viewBox="0 0 32 32" className="pq-pc__stamp-svg" aria-hidden="true">
          <path
            d="M9.5 19a6.5 6.5 0 0 1 13 0M16 7.5v2.8m-6.8 1.2 2 2m11.6-2-2 2M5 19.5h22M8 23.5h16M11.5 27h9"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

/**
 * WEB-PQ-02-REFINE · SC02 — The Pearl Island · Interactive Signature Island Postcards
 *
 * Interactive cinematic postcard storytelling controlled by GSAP ScrollTrigger:
 *  00–10%: Editorial header & 4 postcards fan sequentially (01 -> 02 -> 03 -> 04) into sunlit gallery
 *  10–30%: 01. The Pearl Island spotlight + flanking preview cards
 *  30–50%: 02. Island Rhythm curtain reveal
 *  50–70%: 03. Slow Island Living diagonal editorial reveal
 *  70–86%: 04. Golden Moments sunlit horizon reveal
 *  86–100%: All 4 postcards converge into enlarged museum-grade Signature Collection
 *
 * Full-Timeline Interaction:
 * - Every visibly revealed postcard with a safe hit target opens its shared Editorial Detail Story
 *   at ANY point in the scroll timeline (initial reveal, individual chapters, movement, final collection, reverse scroll).
 * - Unrevealed or off-stage cards have pointer-events disabled (zero ghost clicks).
 * - Opening/closing uses shared-element FLIP continuity and preserves exact SC02 scroll progress.
 */
const SignatureIslandPostcards = ({ destination }) => {
  const data = destination?.postcards;
  const cards = useMemo(() => data?.cards || [], [data?.cards]);
  const locale = destination?.locale === 'vi' ? 'vi' : 'ko';

  const { tier, reducedMotion } = useRenderingTier();
  const { profile } = useResponsiveCinematicProfile();
  // Pure CSS/SVG gallery needs zero WebGL — keep full interactive journey across ALL tiers; ONLY reducedMotion is static
  const isLiteStatic = reducedMotion;

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const stageRef = useRef(null);
  const cardRefs = useRef([]);
  const cardPaperRefs = useRef([]);
  const photoMaskRefs = useRef([]);
  const photoImgRefs = useRef([]);
  const storyRefs = useRef([]);
  const collectionOverlayRef = useRef(null);
  const pathRef = useRef(null);
  const progressPathRef = useRef(null);
  const pearlRef = useRef(null);
  const pearlHaloRef = useRef(null);
  const scrollTriggerRef = useRef(null);
  const prefetchedUrlsRef = useRef(new Set());

  const [activeIdx, setActiveIdx] = useState(() => readPhuQuocSession().activePostcardIndex || 0);
  useEffect(() => {
    writePhuQuocSession({ activePostcardIndex: activeIdx });
  }, [activeIdx]);
  const [isCollectionPhase, setIsCollectionPhase] = useState(false);
  const [timelinePhase, setTimelinePhase] = useState(
    isLiteStatic ? 'final-collection' : 'initial-reveal'
  );
  const [interactiveMask, setInteractiveMask] = useState(
    isLiteStatic ? '0,1,2,3' : '0'
  );
  const [nodeCoords, setNodeCoords] = useState([
    { x: 70, y: 38 },
    { x: 360, y: 32 },
    { x: 640, y: 34 },
    { x: 930, y: 26 },
  ]);

  // Shared Postcard Detail Overlay state
  const [openDetailId, setOpenDetailId] = useState(null);
  const [originSnapshot, setOriginSnapshot] = useState(null);
  const [detailNavProgress, setDetailNavProgress] = useState(0);

  const activeIdxRef = useRef(0);
  const collectionPhaseRef = useRef(false);
  const timelinePhaseRef = useRef(isLiteStatic ? 'final-collection' : 'initial-reveal');
  const interactiveMaskRef = useRef(isLiteStatic ? '0,1,2,3' : '0');
  const currentProgressRef = useRef(0);
  const isCompactRef = useRef(typeof window !== 'undefined' ? window.innerWidth <= 900 : false);
  const openDetailIdRef = useRef(null);

  useEffect(() => {
    openDetailIdRef.current = openDetailId;
  }, [openDetailId]);

  const interactiveSet = useMemo(
    () => new Set(interactiveMask.split(',').filter(Boolean).map(Number)),
    [interactiveMask]
  );

  // Responsive WebP props (DPR density srcSet without Blink sizes leak)
  const cardImgProps = useMemo(
    () =>
      cards.map((card) =>
        getResponsiveImageProps(card.media, {
          preset: 'editorial',
          priority: false,
        })
      ),
    [cards]
  );

  // Predictive preloading of supporting photography ONLY when a card is active/hovered/focused in SC02
  const prefetchCardSupportingMedia = useCallback(
    (cardIdx) => {
      if (typeof window === 'undefined') return;
      const targetCard = cards[cardIdx];
      const photos = targetCard?.detail?.supportingPhotos;
      if (!Array.isArray(photos) || photos.length === 0) return;

      for (const photo of photos) {
        const preferredSrc =
          window.innerWidth <= 900 && photo.media?.variants?.[768]
            ? photo.media.variants[768]
            : photo.media?.variants?.[1280] || photo.media?.src;
        if (!preferredSrc || prefetchedUrlsRef.current.has(preferredSrc)) continue;
        prefetchedUrlsRef.current.add(preferredSrc);
        const img = new window.Image();
        img.decoding = 'async';
        img.src = preferredSrc;
      }
    },
    [cards]
  );

  // Gently warm the currently spotlighted card's supporting photos once SC02 is mounted
  useEffect(() => {
    prefetchCardSupportingMedia(activeIdx);
  }, [activeIdx, prefetchCardSupportingMedia]);

  // Smoothly scroll to a specific postcard chapter (Journey Progress waypoints)
  const jumpToChapter = useCallback(
    (idx) => {
      if (isLiteStatic) {
        setActiveIdx(idx);
        return;
      }
      const st = scrollTriggerRef.current;
      if (!st) return;
      const targetProgress = CHAPTER_SCROLL_TARGETS[idx] ?? 0.2;
      const targetY = Math.round(st.start + (st.end - st.start) * targetProgress);
      const lenis = getLenis();
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(targetY, { duration: 1.05 });
      } else {
        window.scrollTo({ top: targetY, behavior: 'smooth' });
      }
    },
    [isLiteStatic]
  );

  // Scroll to next section anchor (SC03 / SC07) or verified related Discovery anchor
  const scrollToAnchor = useCallback(
    (selectorOrId) => {
      const cleanId = String(selectorOrId || '').replace(/^#/, '');
      const targetEl =
        (cleanId && document.getElementById(cleanId)) ||
        document.getElementById('season') ||
        document.querySelector('[data-scene-controller="final-cta"]') ||
        document.getElementById('final-cta');
      if (!targetEl) return;
      const lenis = getLenis();
      if (lenis && typeof lenis.scrollTo === 'function') {
        lenis.scrollTo(targetEl, { duration: 1.05 });
      } else {
        targetEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  // Open Shared Editorial Postcard Detail from ANY interactive postcard at ANY timeline phase
  const openPostcardDetail = useCallback(
    (idx, triggerEl = null) => {
      // Guard against rapid repeated clicks / duplicate overlays
      if (openDetailIdRef.current) return;
      const targetCard = cards[idx];
      if (!targetCard) return;

      const liveProgress = scrollTriggerRef.current?.progress ?? currentProgressRef.current;
      const allowedIndices = getInteractivePostcardIndices(liveProgress, {
        isLiteStatic,
        isCompact: isCompactRef.current,
      });
      if (!isLiteStatic && !allowedIndices.includes(idx)) {
        return; // Ghost-click guard for unrevealed or off-stage cards
      }

      const cardEl = cardRefs.current[idx] || triggerEl;
      const paperEl = cardPaperRefs.current[idx] || triggerEl || cardEl;
      const rect = paperEl?.getBoundingClientRect?.() || null;
      const rotation = cardEl ? Number(gsap.getProperty(cardEl, 'rotation')) || 0 : 0;
      const scrollY = window.scrollY || window.pageYOffset || 0;

      prefetchCardSupportingMedia(idx);

      setOriginSnapshot({
        cardId: targetCard.id,
        rect: rect
          ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }
          : null,
        rotation,
        scrollY,
        progress: liveProgress,
      });
      setDetailNavProgress(liveProgress);
      setOpenDetailId(targetCard.id);
    },
    [cards, isLiteStatic, prefetchCardSupportingMedia]
  );

  // Live return geometry callback (recalculates exact target card rect after resize / Prev / Next)
  const getReturnGeometry = useCallback(
    (cardId) => {
      const idx = cards.findIndex((c) => c.id === cardId);
      if (idx < 0) return null;
      const cardEl = cardRefs.current[idx];
      const paperEl = cardPaperRefs.current[idx] || cardEl;
      if (!paperEl) return null;
      const rect = paperEl.getBoundingClientRect();
      if (rect.width <= 10 || rect.height <= 10) return null;
      const rotation = cardEl ? Number(gsap.getProperty(cardEl, 'rotation')) || 0 : 0;
      return {
        rect: {
          left: rect.left,
          top: rect.top,
          width: rect.width,
          height: rect.height,
        },
        rotation,
      };
    },
    [cards]
  );

  // Close Detail View cleanly & restore keyboard focus without disturbing scroll position
  const handleCloseDetail = useCallback(
    (closedId) => {
      setOpenDetailId(null);
      setOriginSnapshot(null);

      window.requestAnimationFrame(() => {
        const closedIdx = cards.findIndex((c) => c.id === closedId);
        const focusEl =
          (closedIdx >= 0 && cardRefs.current[closedIdx]) ||
          cardRefs.current[activeIdxRef.current];
        if (focusEl && focusEl.tabIndex >= 0) {
          focusEl.focus({ preventScroll: true });
        }
      });
    },
    [cards]
  );

  const handleSelectDetailCard = useCallback(
    (nextId) => {
      const nextIdx = cards.findIndex((c) => c.id === nextId);
      if (nextIdx < 0) return;
      prefetchCardSupportingMedia(nextIdx);
      setOpenDetailId(nextId);
    },
    [cards, prefetchCardSupportingMedia]
  );

  // Universal Touch / Pointer active feedback with pointercancel cleanup (GOV-10)
  const handleCardPointerDown = useCallback((e) => {
    e.currentTarget.dataset.inputActive = 'true';
  }, []);

  const handleCardPointerClear = useCallback((e) => {
    delete e.currentTarget.dataset.inputActive;
  }, []);

  // Master GSAP ScrollTrigger Postcard Choreography (0% -> 100%)
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || cards.length < 4) return undefined;

    // Sample exact SVG curve coordinates for the 4 chapter waypoints
    const svgPath = pathRef.current;
    let totalLen = 0;
    if (svgPath && typeof svgPath.getTotalLength === 'function') {
      totalLen = svgPath.getTotalLength();
      const sampled = NODE_FRACTIONS.map((f) => {
        const pt = svgPath.getPointAtLength(totalLen * f);
        return { x: +pt.x.toFixed(1), y: +pt.y.toFixed(1) };
      });
      setNodeCoords(sampled);
      if (progressPathRef.current) {
        progressPathRef.current.style.strokeDasharray = `${totalLen}`;
        progressPathRef.current.style.strokeDashoffset = `${totalLen}`;
      }
    }

    if (isLiteStatic) {
      interactiveMaskRef.current = '0,1,2,3';
      setInteractiveMask('0,1,2,3');
      timelinePhaseRef.current = 'final-collection';
      setTimelinePhase('final-collection');
      return () => {
        releaseResponsiveImageListeners(sectionEl);
      };
    }

    const updateJourneyPath = (progress) => {
      if (!svgPath || totalLen <= 0) return;
      const pathP = Math.max(0, Math.min(1, (progress - 0.08) / 0.84));
      if (progressPathRef.current) {
        progressPathRef.current.style.strokeDashoffset = `${(totalLen * (1 - pathP)).toFixed(2)}`;
      }
      const pt = svgPath.getPointAtLength(totalLen * pathP);
      if (pearlRef.current) {
        pearlRef.current.setAttribute('cx', pt.x.toFixed(1));
        pearlRef.current.setAttribute('cy', pt.y.toFixed(1));
      }
      if (pearlHaloRef.current) {
        pearlHaloRef.current.setAttribute('cx', pt.x.toFixed(1));
        pearlHaloRef.current.setAttribute('cy', pt.y.toFixed(1));
      }
    };

    const syncProgressState = (p) => {
      currentProgressRef.current = p;
      updateJourneyPath(p);

      const inCollection = p >= 0.855;
      if (inCollection !== collectionPhaseRef.current) {
        collectionPhaseRef.current = inCollection;
        setIsCollectionPhase(inCollection);
      }

      const nextIdx = getActiveChapterIndex(p);
      if (nextIdx !== activeIdxRef.current) {
        activeIdxRef.current = nextIdx;
        setActiveIdx(nextIdx);
      }

      const nextPhase = getTimelinePhase(p, { isLiteStatic: false });
      if (nextPhase !== timelinePhaseRef.current) {
        timelinePhaseRef.current = nextPhase;
        setTimelinePhase(nextPhase);
      }

      const nextMask = getInteractivePostcardIndices(p, {
        isLiteStatic: false,
        isCompact: isCompactRef.current,
      }).join(',');
      if (nextMask !== interactiveMaskRef.current) {
        interactiveMaskRef.current = nextMask;
        setInteractiveMask(nextMask);
      }
    };

    const ctx = gsap.context(() => {
      const stageRect = stageRef.current?.getBoundingClientRect?.();
      const firstCardEl = cardRefs.current[0];
      const baseCardW = firstCardEl?.offsetWidth || 600;
      const baseCardH = firstCardEl?.offsetHeight || 400;

      const POS = computeStagePositions({
        viewportWidth: window.innerWidth,
        viewportHeight: window.innerHeight,
        stageWidth: stageRect?.width || Math.min(1240, window.innerWidth * 0.94),
        stageHeight: stageRect?.height || Math.max(240, window.innerHeight * 0.44),
        cardWidth: baseCardW,
        cardHeight: baseCardH,
      });

      const isCompact = POS.isCompact;
      isCompactRef.current = isCompact;
      const isBalanced = tier === 'BALANCED';

      const c0 = cardRefs.current[0];
      const c1 = cardRefs.current[1];
      const c2 = cardRefs.current[2];
      const c3 = cardRefs.current[3];

      // Initial Framed Entry State (00%):
      // Postcard 01 is immediately framed & interactive inside the compact stage (zero blank frame).
      // Postcards 02, 03, 04 start tucked just inside the stage boundary and fan smoothly in (zero edge flights).
      gsap.set(headerRef.current, { opacity: 1, y: 8 });
      gsap.set(c0, {
        xPercent: 0,
        yPercent: 5,
        scale: +(POS.center.scale * 0.92).toFixed(3),
        rotation: -2.4,
        opacity: 1,
        zIndex: 14,
      });
      gsap.set(c1, {
        xPercent: +(POS.rightNear.xPercent * 0.72).toFixed(2),
        yPercent: 12,
        scale: +(POS.rightNear.scale * 0.9).toFixed(3),
        rotation: 5.5,
        opacity: 0,
        zIndex: 8,
      });
      gsap.set(c2, {
        xPercent: +(POS.rightFar.xPercent * 0.86).toFixed(2),
        yPercent: 6,
        scale: +(POS.rightFar.scale * 0.9).toFixed(3),
        rotation: 7.5,
        opacity: 0,
        zIndex: 4,
      });
      gsap.set(c3, {
        xPercent: +(POS.leftNear.xPercent * 0.72).toFixed(2),
        yPercent: 12,
        scale: +(POS.leftNear.scale * 0.9).toFixed(3),
        rotation: -5.5,
        opacity: 0,
        zIndex: 8,
      });

      gsap.set(photoMaskRefs.current[0], { clipPath: 'inset(0% 0% 0% 0% round 8px)' });
      gsap.set(photoMaskRefs.current.slice(1), { clipPath: 'inset(10% 4% 10% 4% round 8px)' });
      gsap.set(photoImgRefs.current, { scale: 1.08, yPercent: 2.2 });
      gsap.set(storyRefs.current, { autoAlpha: 0, y: 14 });
      gsap.set(collectionOverlayRef.current, { autoAlpha: 0, y: 14 });

      const scrollEnd = isCompact
        ? isBalanced
          ? '+=300%'
          : '+=360%'
        : isBalanced
          ? '+=460%'
          : '+=580%';

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionEl,
          start: 'top top',
          end: scrollEnd,
          pin: true,
          scrub: 1.1,
          anticipatePin: 1,
          refreshPriority: -2,
          onUpdate: (self) => {
            syncProgressState(self.progress);
          },
        },
      });
      scrollTriggerRef.current = tl.scrollTrigger;

      // ================================================================
      // 00% -> 10%: Header Settle & Sequential 01 -> 02 -> 03 -> 04 Fan-In
      // ================================================================
      tl.to(headerRef.current, { opacity: 1, y: 0, duration: 5.5, ease: 'power2.out' }, 0)
        .to(c0, { ...POS.center, duration: 8.5, ease: 'power3.out' }, 1.0)
        .to(c1, { ...POS.rightNear, duration: 7.5, ease: 'power2.out' }, 2.5)
        .to(c2, { ...POS.rightFar, duration: 7.5, ease: 'power2.out' }, 4.5)
        .to(c3, { ...POS.leftNear, duration: 7.5, ease: 'power2.out' }, 6.5)
        .to(
          photoMaskRefs.current[0],
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 7, ease: 'power2.out' },
          2
        )
        .to(photoMaskRefs.current.slice(1), { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 6.5, stagger: 1.0 }, 3.5);

      // ================================================================
      // 10% -> 30%: Chapter 01 — The Pearl Island Spotlight + Parallax
      // ================================================================
      tl.to(storyRefs.current[0], { autoAlpha: 1, y: 0, duration: 4.5, ease: 'power2.out' }, 10)
        .to(photoImgRefs.current[0], { scale: 1.01, yPercent: -2.2, duration: 18, ease: 'none' }, 10)
        .to(storyRefs.current[0], { autoAlpha: 0, y: -12, duration: 3.5, ease: 'power1.in' }, 26.5);

      // ================================================================
      // 30% -> 50%: Chapter 02 — Island Rhythm Sweeps Center (Curtain Mask)
      // ================================================================
      tl.set(photoMaskRefs.current[1], { clipPath: 'inset(0% 100% 0% 0% round 8px)' }, 29.2)
        .to(c0, { ...POS.leftNear, duration: 7, ease: 'power2.inOut' }, 29.5)
        .to(c3, { ...POS.leftFar, duration: 7, ease: 'power2.inOut' }, 29.5)
        .to(c1, { ...POS.center, duration: 7, ease: 'power3.inOut' }, 29.5)
        .to(c2, { ...POS.rightNear, duration: 7, ease: 'power2.inOut' }, 29.5)
        .to(
          photoMaskRefs.current[1],
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 6.5, ease: 'power2.out' },
          30.5
        )
        .to(storyRefs.current[1], { autoAlpha: 1, y: 0, duration: 4.5, ease: 'power2.out' }, 33)
        .to(photoImgRefs.current[1], { scale: 1.01, yPercent: -2.2, duration: 16, ease: 'none' }, 32)
        .to(storyRefs.current[1], { autoAlpha: 0, y: -12, duration: 3.5, ease: 'power1.in' }, 46.5);

      // ================================================================
      // 50% -> 70%: Chapter 03 — Slow Island Living Sweeps Center (Diagonal Mask)
      // ================================================================
      tl.set(photoMaskRefs.current[2], { clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 18%)' }, 49.2)
        .to(c1, { ...POS.leftNear, duration: 7, ease: 'power2.inOut' }, 49.5)
        .to(c0, { ...POS.leftFar, duration: 7, ease: 'power2.inOut' }, 49.5)
        .to(c2, { ...POS.center, duration: 7, ease: 'power3.inOut' }, 49.5)
        .to(c3, { ...POS.rightNear, duration: 7, ease: 'power2.inOut' }, 49.5)
        .to(
          photoMaskRefs.current[2],
          { clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)', duration: 6.5, ease: 'power2.out' },
          50.5
        )
        .to(storyRefs.current[2], { autoAlpha: 1, y: 0, duration: 4.5, ease: 'power2.out' }, 53)
        .to(photoImgRefs.current[2], { scale: 1.01, yPercent: -2.2, duration: 16, ease: 'none' }, 52)
        .to(storyRefs.current[2], { autoAlpha: 0, y: -12, duration: 3.5, ease: 'power1.in' }, 66.5);

      // ================================================================
      // 70% -> 86%: Chapter 04 — Golden Moments Sweeps Center (Horizon Reveal)
      // ================================================================
      tl.set(photoMaskRefs.current[3], { clipPath: 'inset(12% 0% 12% 0% round 8px)' }, 68.5)
        .to(c2, { ...POS.leftNear, duration: 6.5, ease: 'power2.inOut' }, 68.8)
        .to(c1, { ...POS.leftFar, duration: 6.5, ease: 'power2.inOut' }, 68.8)
        .to(c3, { ...POS.center, duration: 6.5, ease: 'power3.inOut' }, 68.8)
        .to(c0, { ...POS.rightNear, duration: 6.5, ease: 'power2.inOut' }, 68.8)
        .to(
          photoMaskRefs.current[3],
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 6, ease: 'power2.out' },
          69.8
        )
        .to(storyRefs.current[3], { autoAlpha: 1, y: 0, duration: 4, ease: 'power2.out' }, 72)
        .to(photoImgRefs.current[3], { scale: 1.01, yPercent: -2.2, duration: 13, ease: 'none' }, 71)
        .to(storyRefs.current[3], { autoAlpha: 0, y: -12, duration: 2.8, ease: 'power1.in' }, 83.2);

      // ================================================================
      // 86% -> 100%: Enlarged 4-Postcard Signature Collection Convergence & Hold
      // ================================================================
      tl.to(c0, { ...POS.grid[0], duration: 5.5, ease: 'power3.inOut' }, 85.5)
        .to(c1, { ...POS.grid[1], duration: 5.5, ease: 'power3.inOut' }, 85.9)
        .to(c2, { ...POS.grid[2], duration: 5.5, ease: 'power3.inOut' }, 86.3)
        .to(c3, { ...POS.grid[3], duration: 5.5, ease: 'power3.inOut' }, 86.7)
        .to(collectionOverlayRef.current, { autoAlpha: 1, y: 0, duration: 4.0, ease: 'power2.out' }, 88.8)
        .to({}, { duration: 7.2 });

      // Synchronize immediately after ScrollTrigger calculates live start/end so tier/profile
      // transitions never leave interactive cards stuck at progress 0.
      tl.scrollTrigger?.refresh();
      syncProgressState(tl.scrollTrigger?.progress ?? currentProgressRef.current);
    }, sectionEl);

    const rafSync = window.requestAnimationFrame(() => {
      if (scrollTriggerRef.current) {
        ScrollTrigger.update();
        syncProgressState(scrollTriggerRef.current.progress);
      }
    });

    return () => {
      window.cancelAnimationFrame(rafSync);
      scrollTriggerRef.current = null;
      releaseResponsiveImageListeners(sectionEl);
      ctx.revert();
    };
  }, [cards.length, isLiteStatic, profile, tier]);

  // Active detail card & revealed navigable postcard IDs (bounded strictly to current timeline progress)
  const openCard = useMemo(
    () => (openDetailId ? cards.find((c) => c.id === openDetailId) || null : null),
    [cards, openDetailId]
  );

  const navigableDetailIds = useMemo(() => {
    if (!openDetailId) return [];
    return getNavigablePostcardIds(cards, detailNavProgress, openDetailId, {
      isLiteStatic,
      isCompact: isCompactRef.current,
    });
  }, [cards, detailNavProgress, isLiteStatic, openDetailId]);

  if (!data || cards.length < 4) return null;

  const activeCard = cards[activeIdx] || cards[0];
  const activeMood = isCollectionPhase ? 'collection' : activeCard.moodToken;
  const exploreCta = data.exploreCta || (locale === 'vi' ? 'Khám phá câu chuyện' : '이야기 열어보기');

  const detailOverlay = openCard ? (
    <SignaturePostcardDetail
      card={openCard}
      cards={cards}
      navigableIds={navigableDetailIds}
      originSnapshot={originSnapshot}
      locale={locale}
      ui={data.detailUi || {}}
      reducedMotion={reducedMotion}
      tier={tier}
      getReturnGeometry={getReturnGeometry}
      onClose={handleCloseDetail}
      onSelectCard={handleSelectDetailCard}
      onNavigateAnchor={scrollToAnchor}
    />
  ) : null;

  // LITE / prefers-reduced-motion: bright static editorial + full Interactive Detail support (0 CLS)
  if (isLiteStatic) {
    return (
      <section
        ref={sectionRef}
        id="pearl-island-gallery"
        className="pq-pc pq-pc--lite"
        data-pq-mood={activeCard.moodToken}
        data-pq-tier={reducedMotion ? 'reduced-motion' : tier}
        data-pq-phase="final-collection"
        data-detail-open={openCard ? 'true' : 'false'}
        aria-label={data.heading}
      >
        <div className="pq-pc__inner pq-pc__inner--lite">
          <header className="pq-pc__header">
            <span className="pq-pc__eyebrow">{data.eyebrow}</span>
            <h2 className="pq-pc__heading">{data.heading}</h2>
            <p className="pq-pc__subheading">{data.subheading}</p>
          </header>

          {/* Interactive 4-chapter tabs */}
          <div className="pq-pc__lite-tabs" role="tablist" aria-label={data.heading}>
            {cards.map((card, idx) => (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={activeIdx === idx}
                className={`pq-pc__lite-tab ${activeIdx === idx ? 'is-active' : ''}`}
                onClick={() => setActiveIdx(idx)}
              >
                <span className="pq-pc__lite-tab-code">{card.code}</span>
                <span>{card.title}</span>
              </button>
            ))}
          </div>

          {/* Active Large Postcard Spotlight (Clickable to open editorial detail) */}
          <article className="pq-pc__lite-featured">
            <div
              role="button"
              tabIndex={0}
              className="pq-pc__card-paper pq-pc__card-paper--lite pq-pc__card-paper--interactive"
              data-postcard-id={activeCard.id}
              data-interactive="true"
              aria-label={`${activeCard.code} ${activeCard.title} — ${exploreCta}`}
              onClick={(e) => openPostcardDetail(activeIdx, e.currentTarget)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openPostcardDetail(activeIdx, e.currentTarget);
                }
              }}
              onPointerDown={handleCardPointerDown}
              onPointerUp={handleCardPointerClear}
              onPointerLeave={handleCardPointerClear}
              onPointerCancel={handleCardPointerClear}
            >
              <div className="pq-pc__photo-frame">
                <img
                  {...cardImgProps[activeIdx]}
                  alt={activeCard.media?.alt?.[locale] || activeCard.title}
                  className="pq-pc__photo"
                  style={{ objectPosition: activeCard.media?.defaultPosition || '50% 50%' }}
                />
              </div>
              <div className="pq-pc__card-meta">
                <span className="pq-pc__card-stamp-code">
                  {activeCard.code} · {activeCard.stampTitle}
                </span>
                <span className="pq-pc__explore-cue">
                  <span>{exploreCta}</span>
                  <ArrowUpRight size={13} aria-hidden="true" />
                </span>
              </div>
            </div>

            <div className="pq-pc__lite-story">
              <div className="pq-pc__story-top">
                <PostcardStampIcon id={activeCard.id} />
                <span className="pq-pc__story-sub">{activeCard.subtitle}</span>
              </div>
              <h3 className="pq-pc__story-title">{activeCard.title}</h3>
              <p className="pq-pc__story-excerpt">{activeCard.excerpt}</p>
              <p className="pq-pc__story-essence">{activeCard.essence}</p>
              <button
                type="button"
                className="pq-pc__lite-open-btn"
                onClick={(e) => openPostcardDetail(activeIdx, e.currentTarget)}
              >
                <span>{exploreCta}</span>
                <ArrowUpRight size={14} aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* Complete 4-Postcard Signature Collection */}
          <div className="pq-pc__lite-collection">
            <div className="pq-pc__collection-head">
              <span className="pq-pc__eyebrow">{data.collectionEyebrow}</span>
              <h3 className="pq-pc__collection-title">{data.collectionHeading}</h3>
              <p className="pq-pc__collection-lead">{data.collectionLead}</p>
            </div>
            <div className="pq-pc__lite-grid">
              {cards.map((card, idx) => (
                <button
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                    cardPaperRefs.current[idx] = el;
                  }}
                  type="button"
                  className={`pq-pc__lite-mini ${activeIdx === idx ? 'is-active' : ''}`}
                  data-postcard-id={card.id}
                  data-interactive="true"
                  onClick={(e) => {
                    setActiveIdx(idx);
                    openPostcardDetail(idx, e.currentTarget);
                  }}
                  onPointerDown={handleCardPointerDown}
                  onPointerUp={handleCardPointerClear}
                  onPointerLeave={handleCardPointerClear}
                  onPointerCancel={handleCardPointerClear}
                >
                  <div className="pq-pc__photo-frame">
                    <img
                      {...cardImgProps[idx]}
                      alt={card.media?.alt?.[locale] || card.title}
                      className="pq-pc__photo"
                      style={{ objectPosition: card.media?.defaultPosition || '50% 50%' }}
                    />
                  </div>
                  <div className="pq-pc__lite-mini-meta">
                    <span className="pq-pc__card-stamp-code">{card.code}</span>
                    <span className="pq-pc__lite-mini-title">{card.title}</span>
                  </div>
                  <span className="pq-pc__explore-cue pq-pc__explore-cue--compact">
                    <span>{exploreCta}</span>
                    <ArrowUpRight size={12} aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
            <div className="pq-pc__lite-next-wrap">
              <button
                type="button"
                className="pq-pc__next-btn"
                onClick={() => scrollToAnchor('season')}
              >
                <span>{data.nextCue}</span>
                <ArrowDown size={14} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        {detailOverlay}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      id="pearl-island-gallery"
      className="pq-pc"
      data-pq-mood={activeMood}
      data-pq-tier={tier}
      data-pq-active-chapter={activeIdx + 1}
      data-pq-phase={timelinePhase}
      data-pq-collection={isCollectionPhase ? 'true' : 'false'}
      data-detail-open={openCard ? 'true' : 'false'}
      aria-label={data.heading}
    >
      {/* Subtle Sunlit Tropical Editorial Mood Halo (Zero dark overlay) */}
      <div className="pq-pc__atmosphere" aria-hidden="true" />

      <div className="pq-pc__inner">
        {/* A + B · Editorial Eyebrow & Main Heading (Zero technical scene labels) */}
        <header className="pq-pc__header" ref={headerRef}>
          <span className="pq-pc__eyebrow">{data.eyebrow}</span>
          <h2 className="pq-pc__heading">{data.heading}</h2>
          <p className="pq-pc__subheading">{data.subheading}</p>
        </header>

        {/* C · Multi-Layer Cinematic Four Postcard Collection Stage */}
        <div className="pq-pc__stage" ref={stageRef}>
          {cards.map((card, idx) => {
            const isActive = !isCollectionPhase && activeIdx === idx;
            const isInteractive = interactiveSet.has(idx);
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`pq-pc__card ${isActive ? 'is-active' : ''} ${isCollectionPhase ? 'is-collection' : ''
                  } ${isInteractive ? 'is-interactive' : 'is-dormant-card'}`}
                data-postcard-id={card.id}
                data-interactive={isInteractive ? 'true' : 'false'}
                onClick={isInteractive ? (e) => openPostcardDetail(idx, e.currentTarget) : undefined}
                onMouseEnter={isInteractive ? () => prefetchCardSupportingMedia(idx) : undefined}
                onFocus={isInteractive ? () => prefetchCardSupportingMedia(idx) : undefined}
                onPointerDown={isInteractive ? handleCardPointerDown : undefined}
                onPointerUp={handleCardPointerClear}
                onPointerLeave={handleCardPointerClear}
                onPointerCancel={handleCardPointerClear}
                role="button"
                tabIndex={isInteractive ? 0 : -1}
                aria-hidden={!isInteractive ? 'true' : undefined}
                aria-disabled={!isInteractive ? 'true' : undefined}
                aria-label={`${card.code} ${card.title} — ${exploreCta}`}
                onKeyDown={(e) => {
                  if (!isInteractive) return;
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openPostcardDetail(idx, e.currentTarget);
                  }
                }}
              >
                <div
                  ref={(el) => {
                    cardPaperRefs.current[idx] = el;
                  }}
                  className="pq-pc__card-paper"
                >
                  <div
                    className="pq-pc__photo-mask"
                    ref={(el) => {
                      photoMaskRefs.current[idx] = el;
                    }}
                  >
                    <img
                      {...cardImgProps[idx]}
                      ref={(el) => {
                        photoImgRefs.current[idx] = el;
                      }}
                      alt={card.media?.alt?.[locale] || card.title}
                      className="pq-pc__photo"
                      style={{ objectPosition: card.media?.defaultPosition || '50% 50%' }}
                    />
                  </div>
                  <div className="pq-pc__card-meta">
                    <div className="pq-pc__card-stamp">
                      <PostcardStampIcon id={card.id} />
                      <span className="pq-pc__card-stamp-code">
                        {card.code} · {card.stampTitle}
                      </span>
                    </div>
                    <span className="pq-pc__explore-cue">
                      <span>{exploreCta}</span>
                      <ArrowUpRight size={13} aria-hidden="true" />
                    </span>
                  </div>
                  <div className="pq-pc__card-collection-caption">
                    <span className="pq-pc__card-collection-title">{card.title}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* D · Curved Scroll-Synced SVG Journey Progress Line & 4 Full Unclipped Labels */}
        <nav className="pq-pc__journey" aria-label={data.clickHint}>
          <svg
            className="pq-pc__journey-svg"
            viewBox="0 0 1000 62"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              ref={pathRef}
              d={JOURNEY_SVG_PATH}
              className="pq-pc__journey-track"
            />
            <path
              ref={progressPathRef}
              d={JOURNEY_SVG_PATH}
              className="pq-pc__journey-progress"
            />
            {nodeCoords.map((pt, idx) => (
              <circle
                key={cards[idx]?.id || idx}
                cx={pt.x}
                cy={pt.y}
                r={activeIdx === idx && !isCollectionPhase ? 6.2 : 4.4}
                className={`pq-pc__journey-dot ${idx <= activeIdx || isCollectionPhase ? 'is-visited' : ''
                  } ${activeIdx === idx && !isCollectionPhase ? 'is-active' : ''}`}
              />
            ))}
            <circle
              ref={pearlHaloRef}
              cx={nodeCoords[0].x}
              cy={nodeCoords[0].y}
              r="10.5"
              className="pq-pc__journey-pearl-halo"
            />
            <circle
              ref={pearlRef}
              cx={nodeCoords[0].x}
              cy={nodeCoords[0].y}
              r="5.2"
              className="pq-pc__journey-pearl"
            />
          </svg>

          <div className="pq-pc__journey-nodes">
            {cards.map((card, idx) => {
              const isCurrent = !isCollectionPhase && activeIdx === idx;
              return (
                <button
                  key={card.id}
                  type="button"
                  className={`pq-pc__node-btn ${isCurrent ? 'is-active' : ''} ${idx < activeIdx || isCollectionPhase ? 'is-visited' : ''
                    }`}
                  onClick={() => jumpToChapter(idx)}
                  aria-current={isCurrent ? 'step' : undefined}
                >
                  <span className="pq-pc__node-code">{card.code}</span>
                  <span className="pq-pc__node-label">{card.title}</span>
                </button>
              );
            })}
          </div>
        </nav>

        {/* E + F + G · Collection Summary / Chapter Narrative, Supporting Description & Continue CTA */}
        <div className="pq-pc__story-slot">
          {cards.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                storyRefs.current[idx] = el;
              }}
              className="pq-pc__story"
              aria-hidden={isCollectionPhase || activeIdx !== idx}
            >
              <div className="pq-pc__story-head">
                <span className="pq-pc__story-index">{card.code}</span>
                <span className="pq-pc__story-divider" aria-hidden="true" />
                <span className="pq-pc__story-sub">{card.subtitle}</span>
              </div>
              <h3 className="pq-pc__story-title">{card.title}</h3>
              <p className="pq-pc__story-excerpt">{card.excerpt}</p>
            </div>
          ))}

          {/* Final Collection Summary, Supporting Description & CTA (Zero overlap with Journey Progress) */}
          <div
            ref={collectionOverlayRef}
            className="pq-pc__collection-finale"
            aria-hidden={!isCollectionPhase}
          >
            <span className="pq-pc__eyebrow pq-pc__eyebrow--collection">
              {data.collectionEyebrow}
            </span>
            <h3 className="pq-pc__collection-title">{data.collectionHeading}</h3>
            <p className="pq-pc__collection-lead">{data.collectionLead}</p>
            <button
              type="button"
              className="pq-pc__next-btn"
              onClick={() => scrollToAnchor('season')}
            >
              <span>{data.nextCue}</span>
              <ArrowDown size={14} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      {detailOverlay}
    </section>
  );
};

export default SignatureIslandPostcards;
