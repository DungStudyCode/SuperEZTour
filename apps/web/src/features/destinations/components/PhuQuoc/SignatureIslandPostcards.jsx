import React, { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown } from 'lucide-react';
import {
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  useRenderingTier,
} from '../../../../core/performance';
import { getLenis } from '../../../../utils/lenisManager';
import './SignatureIslandPostcards.css';

gsap.registerPlugin(ScrollTrigger);

// Target progress points where each chapter holds center spotlight cleanly
const CHAPTER_SCROLL_TARGETS = Object.freeze([0.2, 0.4, 0.6, 0.8]);

// Exact curved SVG journey path coordinates for the 4 chapter nodes (viewBox 0 0 1000 72)
const JOURNEY_SVG_PATH = 'M 70 44 C 210 12, 310 64, 360 36 S 560 12, 640 38 S 820 62, 930 30';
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
 * WEB-PQ-02 · SC02 — The Pearl Island · Signature Island Postcards
 *
 * Cinematic Postcard Gallery choreography controlled by GSAP ScrollTrigger:
 *  00–10%: Editorial header & 4 postcards fan gracefully into the sunlit gallery
 *  10–30%: 01. The Pearl Island expands center-stage with side postcards flanking left/right
 *  30–50%: 02. Island Rhythm sweeps into center spotlight via vertical curtain mask
 *  50–70%: 03. Slow Island Living sweeps into center spotlight via diagonal editorial mask
 *  70–90%: 04. Golden Moments sweeps into center spotlight with warm Sunset Gold horizon glow
 *  90–100%: All 4 postcards converge into a complete museum-grade 4-postcard collection
 *
 * Synchronized curved SVG journey path with continuously gliding Sunset Gold anchor pearl.
 * Supports both scroll scrubbing (forward/reverse) and direct click navigation.
 * Adaptive Rendering: HIGH (full parallax + 580vh), BALANCED (460vh lighter motion),
 * LITE / reducedMotion (static sunlit editorial + interactive switcher + 4-postcard grid, 0 CLS).
 */
const SignatureIslandPostcards = ({ destination }) => {
  const data = destination?.postcards;
  const cards = useMemo(() => data?.cards || [], [data?.cards]);
  const locale = destination?.locale === 'vi' ? 'vi' : 'ko';

  const { tier, reducedMotion } = useRenderingTier();
  const isLiteStatic = reducedMotion || tier === 'LITE';

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const cardRefs = useRef([]);
  const photoMaskRefs = useRef([]);
  const photoImgRefs = useRef([]);
  const storyRefs = useRef([]);
  const collectionOverlayRef = useRef(null);
  const pathRef = useRef(null);
  const progressPathRef = useRef(null);
  const pearlRef = useRef(null);
  const pearlHaloRef = useRef(null);
  const scrollTriggerRef = useRef(null);

  const [activeIdx, setActiveIdx] = useState(0);
  const [isCollectionPhase, setIsCollectionPhase] = useState(false);
  const [nodeCoords, setNodeCoords] = useState([
    { x: 70, y: 44 },
    { x: 360, y: 36 },
    { x: 640, y: 38 },
    { x: 930, y: 30 },
  ]);
  const activeIdxRef = useRef(0);
  const collectionPhaseRef = useRef(false);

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

  // Smoothly scroll to a specific postcard chapter (works in both pinned scroll mode & LITE mode)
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

  // Scroll to next section anchor (SC03 / SC07)
  const scrollToNextSection = useCallback(() => {
    const nextEl =
      document.getElementById('season') ||
      document.querySelector('[data-scene-controller="final-cta"]') ||
      document.getElementById('final-cta');
    if (!nextEl) return;
    const lenis = getLenis();
    if (lenis && typeof lenis.scrollTo === 'function') {
      lenis.scrollTo(nextEl, { duration: 1.1 });
    } else {
      nextEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  }, [reducedMotion]);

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
      return () => {
        releaseResponsiveImageListeners(sectionEl);
      };
    }

    const updateJourneyPath = (progress) => {
      if (!svgPath || totalLen <= 0) return;
      // Map scroll 0.08 -> 0.92 across full SVG journey path 0 -> 1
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

    const ctx = gsap.context(() => {
      const isCompact = window.innerWidth <= 900;
      const isBalanced = tier === 'BALANCED';

      // Geometry presets for Desktop vs Tablet/Mobile (zero overlap across all 6 viewports)
      const POS = isCompact
        ? {
            center: { xPercent: 0, yPercent: 0, scale: 1, rotation: -0.4, opacity: 1, zIndex: 14 },
            leftNear: { xPercent: -76, yPercent: 8, scale: 0.56, rotation: -6, opacity: 0.78, zIndex: 6 },
            leftFar: { xPercent: -102, yPercent: 14, scale: 0.44, rotation: -9, opacity: 0.4, zIndex: 3 },
            rightNear: { xPercent: 76, yPercent: 8, scale: 0.56, rotation: 6, opacity: 0.78, zIndex: 6 },
            rightFar: { xPercent: 102, yPercent: 14, scale: 0.44, rotation: 9, opacity: 0.4, zIndex: 3 },
            // 90–100% 2x2 collection spread on mobile/tablet (xPercent/yPercent relative to unscaled card)
            grid: [
              { xPercent: -27, yPercent: -28, scale: 0.46, rotation: -2.0, opacity: 1, zIndex: 10 },
              { xPercent: 27, yPercent: -28, scale: 0.46, rotation: 1.8, opacity: 1, zIndex: 10 },
              { xPercent: -27, yPercent: 28, scale: 0.46, rotation: 1.6, opacity: 1, zIndex: 10 },
              { xPercent: 27, yPercent: 28, scale: 0.46, rotation: -1.8, opacity: 1, zIndex: 10 },
            ],
          }
        : {
            center: { xPercent: 0, yPercent: 0, scale: 1, rotation: -0.4, opacity: 1, zIndex: 14 },
            leftNear: { xPercent: -84, yPercent: 7, scale: 0.56, rotation: -5.5, opacity: 0.9, zIndex: 7 },
            leftFar: { xPercent: -116, yPercent: 14, scale: 0.44, rotation: -9, opacity: 0.58, zIndex: 4 },
            rightNear: { xPercent: 84, yPercent: 7, scale: 0.56, rotation: 5.5, opacity: 0.9, zIndex: 7 },
            rightFar: { xPercent: 116, yPercent: 14, scale: 0.44, rotation: 9, opacity: 0.58, zIndex: 4 },
            // 90–100% 4-column Signature Collection spread (xPercent relative to unscaled 576px card -> 100% inside stage)
            grid: [
              { xPercent: -75, yPercent: 3, scale: 0.46, rotation: -2.0, opacity: 1, zIndex: 10 },
              { xPercent: -25, yPercent: -2.5, scale: 0.46, rotation: 1.3, opacity: 1, zIndex: 11 },
              { xPercent: 25, yPercent: 2.5, scale: 0.46, rotation: -1.3, opacity: 1, zIndex: 11 },
              { xPercent: 75, yPercent: -3, scale: 0.46, rotation: 2.0, opacity: 1, zIndex: 10 },
            ],
          };

      const c0 = cardRefs.current[0];
      const c1 = cardRefs.current[1];
      const c2 = cardRefs.current[2];
      const c3 = cardRefs.current[3];

      // Initial Framed Entry State (00%): Header & Postcard 01 already visible (zero blank frame on deep-link!)
      gsap.set(headerRef.current, { opacity: 1, y: 12 });
      gsap.set(c0, { xPercent: 0, yPercent: 10, scale: 0.88, rotation: -3.5, opacity: 1, zIndex: 14 });
      gsap.set(c1, { xPercent: 48, yPercent: 20, scale: 0.52, rotation: 7, opacity: 0.35, zIndex: 7 });
      gsap.set(c2, { xPercent: 84, yPercent: 28, scale: 0.42, rotation: 11, opacity: 0.2, zIndex: 5 });
      gsap.set(c3, { xPercent: -52, yPercent: 20, scale: 0.48, rotation: -8, opacity: 0.35, zIndex: 4 });

      gsap.set(photoMaskRefs.current[0], { clipPath: 'inset(0% 0% 0% 0% round 8px)' });
      gsap.set(photoMaskRefs.current.slice(1), { clipPath: 'inset(10% 4% 10% 4% round 8px)' });
      gsap.set(photoImgRefs.current, { scale: 1.09, yPercent: 2.5 });
      gsap.set(storyRefs.current, { autoAlpha: 0, y: 18 });
      gsap.set(collectionOverlayRef.current, { autoAlpha: 0, y: 18 });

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
          scrub: 1.15,
          anticipatePin: 1,
          refreshPriority: -2,
          onUpdate: (self) => {
            const p = self.progress;
            updateJourneyPath(p);
            const inCollection = p >= 0.86;
            if (inCollection !== collectionPhaseRef.current) {
              collectionPhaseRef.current = inCollection;
              setIsCollectionPhase(inCollection);
            }
            const nextIdx = p < 0.28 ? 0 : p < 0.48 ? 1 : p < 0.68 ? 2 : 3;
            if (nextIdx !== activeIdxRef.current) {
              activeIdxRef.current = nextIdx;
              setActiveIdx(nextIdx);
            }
          },
        },
      });
      scrollTriggerRef.current = tl.scrollTrigger;

      // ================================================================
      // 00% -> 10%: Header Reveal & 4 Postcards Fan Into Gallery Space
      // ================================================================
      tl.to(headerRef.current, { opacity: 1, y: 0, duration: 6, ease: 'power2.out' }, 0)
        .to(c0, { ...POS.center, duration: 9, ease: 'power3.out' }, 1.5)
        .to(c1, { ...POS.rightNear, duration: 9, ease: 'power2.out' }, 2.8)
        .to(c2, { ...POS.rightFar, duration: 9, ease: 'power2.out' }, 4.0)
        .to(c3, { ...POS.leftNear, duration: 9, ease: 'power2.out' }, 5.0)
        .to(
          photoMaskRefs.current[0],
          { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 8, ease: 'power2.out' },
          3
        )
        .to(photoMaskRefs.current.slice(1), { clipPath: 'inset(0% 0% 0% 0% round 8px)', duration: 7, stagger: 0.6 }, 4);

      // ================================================================
      // 10% -> 30%: Chapter 01 — The Pearl Island Spotlight + Parallax
      // ================================================================
      tl.to(storyRefs.current[0], { autoAlpha: 1, y: 0, duration: 4.5, ease: 'power2.out' }, 10)
        .to(photoImgRefs.current[0], { scale: 1.01, yPercent: -2.5, duration: 18, ease: 'none' }, 10)
        .to(storyRefs.current[0], { autoAlpha: 0, y: -14, duration: 3.5, ease: 'power1.in' }, 26.5);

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
        .to(photoImgRefs.current[1], { scale: 1.01, yPercent: -2.5, duration: 16, ease: 'none' }, 32)
        .to(storyRefs.current[1], { autoAlpha: 0, y: -14, duration: 3.5, ease: 'power1.in' }, 46.5);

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
        .to(photoImgRefs.current[2], { scale: 1.01, yPercent: -2.5, duration: 16, ease: 'none' }, 52)
        .to(storyRefs.current[2], { autoAlpha: 0, y: -14, duration: 3.5, ease: 'power1.in' }, 66.5);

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
        .to(photoImgRefs.current[3], { scale: 1.01, yPercent: -2.5, duration: 13, ease: 'none' }, 71)
        .to(storyRefs.current[3], { autoAlpha: 0, y: -14, duration: 2.8, ease: 'power1.in' }, 83.2);

      // ================================================================
      // 86% -> 100%: 4-Postcard Signature Collection Convergence & Hold
      // ================================================================
      tl.to(c0, { ...POS.grid[0], duration: 5.5, ease: 'power3.inOut' }, 85.8)
        .to(c1, { ...POS.grid[1], duration: 5.5, ease: 'power3.inOut' }, 86.2)
        .to(c2, { ...POS.grid[2], duration: 5.5, ease: 'power3.inOut' }, 86.6)
        .to(c3, { ...POS.grid[3], duration: 5.5, ease: 'power3.inOut' }, 87.0)
        .to(collectionOverlayRef.current, { autoAlpha: 1, y: 0, duration: 4.0, ease: 'power2.out' }, 89.2)
        // 93.2 -> 100: Generous reading & admiration hold for all 4 converged postcards
        .to({}, { duration: 6.8 });
    }, sectionEl);

    return () => {
      scrollTriggerRef.current = null;
      releaseResponsiveImageListeners(sectionEl);
      ctx.revert();
    };
  }, [cards.length, isLiteStatic, tier]);

  if (!data || cards.length < 4) return null;

  const activeCard = cards[activeIdx] || cards[0];
  const activeMood = isCollectionPhase ? 'collection' : activeCard.moodToken;

  // LITE / prefers-reduced-motion: bright static editorial + interactive 4-postcard switcher & collection (0 CLS)
  if (isLiteStatic) {
    return (
      <section
        ref={sectionRef}
        id="pearl-island-gallery"
        className="pq-pc pq-pc--lite"
        data-pq-mood={activeCard.moodToken}
        data-pq-tier={reducedMotion ? 'reduced-motion' : tier}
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

          {/* Active Large Postcard Spotlight */}
          <article className="pq-pc__lite-featured">
            <div className="pq-pc__card-paper pq-pc__card-paper--lite">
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
                <span className="pq-pc__card-coords">{activeCard.coords}</span>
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
            </div>
          </article>

          {/* Complete 4-Postcard Signature Collection */}
          <div className="pq-pc__lite-collection">
            <div className="pq-pc__collection-head">
              <span className="pq-pc__eyebrow">{data.collectionEyebrow}</span>
              <h3 className="pq-pc__collection-title">{data.collectionHeading}</h3>
            </div>
            <div className="pq-pc__lite-grid">
              {cards.map((card, idx) => (
                <button
                  key={card.id}
                  type="button"
                  className={`pq-pc__lite-mini ${activeIdx === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveIdx(idx)}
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
                </button>
              ))}
            </div>
          </div>
        </div>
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
      data-pq-collection={isCollectionPhase ? 'true' : 'false'}
      aria-label={data.heading}
    >
      {/* Subtle Sunlit Tropical Editorial Mood Halo (Zero dark overlay) */}
      <div className="pq-pc__atmosphere" aria-hidden="true" />

      <div className="pq-pc__inner">
        {/* Top Editorial Header */}
        <header className="pq-pc__header" ref={headerRef}>
          <span className="pq-pc__eyebrow">{data.eyebrow}</span>
          <h2 className="pq-pc__heading">{data.heading}</h2>
          <p className="pq-pc__subheading">{data.subheading}</p>
        </header>

        {/* Multi-Layer Cinematic Postcard Stage (Center Spotlight + Flanking Postcards -> 4-Card Convergence) */}
        <div className="pq-pc__stage">
          {cards.map((card, idx) => {
            const isActive = !isCollectionPhase && activeIdx === idx;
            return (
              <div
                key={card.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className={`pq-pc__card ${isActive ? 'is-active' : ''} ${
                  isCollectionPhase ? 'is-collection' : ''
                }`}
                data-postcard-id={card.id}
                onClick={() => jumpToChapter(idx)}
                role="button"
                tabIndex={0}
                aria-label={`${card.code} ${card.title}`}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    jumpToChapter(idx);
                  }
                }}
              >
                <div className="pq-pc__card-paper">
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
                    <span className="pq-pc__card-coords">{card.coords}</span>
                  </div>
                  <div className="pq-pc__card-collection-caption">
                    <span className="pq-pc__card-collection-title">{card.title}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Synchronized Editorial Story & 90–100% Collection Finale Slot */}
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
              <p className="pq-pc__story-essence">{card.essence}</p>
            </div>
          ))}

          {/* 90–100% Collection Finale Caption & Transition Cue */}
          <div
            ref={collectionOverlayRef}
            className="pq-pc__collection-finale"
            aria-hidden={!isCollectionPhase}
          >
            <span className="pq-pc__eyebrow">{data.collectionEyebrow}</span>
            <h3 className="pq-pc__collection-title">{data.collectionHeading}</h3>
            <p className="pq-pc__collection-lead">{data.collectionLead}</p>
            <button
              type="button"
              className="pq-pc__next-btn"
              onClick={scrollToNextSection}
            >
              <span>{data.nextCue}</span>
              <ArrowDown size={14} aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Curved Scroll-Synced SVG Journey Path + 4 Interactive Chapter Waypoints */}
        <nav className="pq-pc__journey" aria-label={data.clickHint}>
          <svg
            className="pq-pc__journey-svg"
            viewBox="0 0 1000 72"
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
                r={activeIdx === idx && !isCollectionPhase ? 6.5 : 4.5}
                className={`pq-pc__journey-dot ${
                  idx <= activeIdx || isCollectionPhase ? 'is-visited' : ''
                } ${activeIdx === idx && !isCollectionPhase ? 'is-active' : ''}`}
              />
            ))}
            <circle
              ref={pearlHaloRef}
              cx={nodeCoords[0].x}
              cy={nodeCoords[0].y}
              r="11"
              className="pq-pc__journey-pearl-halo"
            />
            <circle
              ref={pearlRef}
              cx={nodeCoords[0].x}
              cy={nodeCoords[0].y}
              r="5.5"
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
                  className={`pq-pc__node-btn ${isCurrent ? 'is-active' : ''} ${
                    idx < activeIdx || isCollectionPhase ? 'is-visited' : ''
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
      </div>
    </section>
  );
};

export default SignatureIslandPostcards;
