import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Parse CSS object-position (e.g. "50% 54%") into normalized [0..1, 0..1] ratios.
 */
function parseObjectPosition(posStr = '50% 50%') {
  const parts = String(posStr).trim().split(/\s+/);
  const parseAxis = (token, fallback) => {
    if (!token) return fallback;
    if (token === 'left' || token === 'top') return 0;
    if (token === 'right' || token === 'bottom') return 1;
    if (token === 'center') return 0.5;
    const num = Number.parseFloat(token);
    return Number.isFinite(num) ? num / 100 : fallback;
  };
  return [parseAxis(parts[0], 0.5), parseAxis(parts[1], 0.5)];
}

/**
 * Project a native-image coordinate { x: 0..100, y: 0..100 } into viewport container percentages
 * accounting for `object-fit: cover`, `object-position`, and Scene 01's reading-hold camera transform.
 * Callouts without `anchorImage` return their static `(targetX, targetY)` completely untouched.
 */
function resolveCalloutTarget(callout, boxW, boxH, imgSize, objectPosition, isPinned) {
  if (!callout.anchorImage || !(boxW > 0) || !(boxH > 0)) {
    return { x: callout.targetX, y: callout.targetY };
  }
  const iw = imgSize.w > 0 ? imgSize.w : 1600;
  const ih = imgSize.h > 0 ? imgSize.h : 1067;
  const [posX, posY] = parseObjectPosition(objectPosition);
  const coverScale = Math.max(boxW / iw, boxH / ih);
  const rw = iw * coverScale;
  const rh = ih * coverScale;
  const offsetX = (boxW - rw) * posX;
  const offsetY = (boxH - rh) * posY;

  // Match s1.bg steady camera transform during the 55–65% reading hold (scale ~1.038, yPercent ~+0.6%)
  const holdScale = isPinned ? 1.038 : 1;
  const holdYShift = isPinned ? 0.006 : 0;

  const project = (pt) => {
    const rawVx = (offsetX + (pt.x / 100) * rw) / boxW;
    const rawVy = (offsetY + (pt.y / 100) * rh) / boxH;
    const vx = 0.5 + (rawVx - 0.5) * holdScale;
    const vy = 0.5 + (rawVy - 0.5) * holdScale + holdYShift;
    return { x: vx * 100, y: vy * 100 };
  };

  const primary = project(callout.anchorImage);
  if (
    callout.anchorImagePortrait &&
    (primary.x > 94 || primary.x < 6 || primary.y > 94 || primary.y < 6)
  ) {
    return project(callout.anchorImagePortrait);
  }
  return primary;
}

/**
 * SCENE 01 — WHERE MOUNTAINS MEET THE SEA (Visual Correction)
 * - ZERO overlays, ZERO dark navy scrims, ZERO gradients, ZERO vignette, ZERO haze/fog,
 *   ZERO watermark, ZERO canvas/shader overlays over the panorama photograph.
 *   Preserves 100% original brightness, color fidelity, and optical crispness.
 * - Strict scroll-driven sequential choreography (driven by Master Timeline in Pinned Mode):
 *     0–15%  : Pure untouched panorama with subtle camera glide
 *     15–25% : Annotation 1 (Coastline & City) — dot -> pulse -> SVG line -> box -> title/desc
 *     25–35% : Annotation 2 (Da Nang Bay)
 *     35–45% : Annotation 3 (Truong Son / Ba Na Ridge)
 *     45–55% : Annotation 4 (Son Tra Peninsula)
 *     55–65% : Hold all 4 annotations steadily for reading
 *     65–72% : Retract boxes, SVG lines back to dots, and dots -> 100% pure panorama
 *     72–80% : Line-masked editorial title cluster reveal (NEVER overlapping annotations!)
 *     80–100%: Reading hold with gentle background drift -> Transition to Scene 02
 */
const NatureOpeningScene = ({ opening, lang, isPinned = false, sceneRefs = null }) => {
  const copy = opening[lang];
  const localRunwayRef = useRef(null);
  const localBgRef = useRef(null);
  const localEditorialRef = useRef(null);
  const localLeadersRef = useRef(null);

  const [activeCalloutId, setActiveCalloutId] = useState(null);
  const [svgBox, setSvgBox] = useState({ w: 1920, h: 1080 });
  const [naturalSize, setNaturalSize] = useState({ w: 1600, h: 1067 });

  const assignRef = (key, node, localRef) => {
    localRef.current = node;
    if (sceneRefs?.current) {
      sceneRefs.current[key] = node;
    }
  };

  // Track exact pixel dimensions of the leader overlay so SVG renders in true 1:1 CSS pixels
  // (eliminating preserveAspectRatio="none" + non-scaling-stroke dash quirks in Chromium)
  useEffect(() => {
    const el = localLeadersRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    const updateBox = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const nextW = Math.round(rect.width);
        const nextH = Math.round(rect.height);
        setSvgBox((prev) => (prev.w === nextW && prev.h === nextH ? prev : { w: nextW, h: nextH }));
      }
    };

    updateBox();
    if (typeof ResizeObserver === 'function') {
      const ro = new ResizeObserver(updateBox);
      ro.observe(el);
      return () => ro.disconnect();
    }
    window.addEventListener('resize', updateBox);
    return () => window.removeEventListener('resize', updateBox);
  }, []);

  // Flow Mode ONLY (Mobile / reduced-motion): clean natural reveal with zero dark overlay
  useEffect(() => {
    if (isPinned) return undefined;
    const root = localRunwayRef.current;
    if (!root || typeof window === 'undefined') return undefined;

    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      if (localBgRef.current) {
        gsap.fromTo(
          localBgRef.current,
          { scale: 1.07, yPercent: -1.5 },
          {
            scale: 1.01,
            yPercent: 1.5,
            ease: 'none',
            scrollTrigger: {
              trigger: root,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.6,
            },
          }
        );
      }
      if (localEditorialRef.current) {
        const items = localEditorialRef.current.querySelectorAll('[data-s1-flow-reveal]');
        if (items.length) {
          gsap.fromTo(
            items,
            { opacity: 0, y: 18 },
            {
              opacity: 1,
              y: 0,
              duration: 0.72,
              stagger: 0.1,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: { trigger: root, start: 'top 78%', once: true },
            }
          );
        }
      }
    }, root);

    return () => mm.revert();
  }, [isPinned]);

  return (
    <div
      className={`snl-opening-runway${isPinned ? ' is-pinned-scene' : ''}`}
      ref={(node) => assignRef('root', node, localRunwayRef)}
    >
      <div className="snl-opening-sticky">
        {/* Layer 1: Pure, Original, Unfiltered Aerial Panorama of Da Nang (ZERO overlays/scrims!) */}
        <div className="snl-opening-media" aria-hidden="true">
          <img
            ref={(node) => assignRef('bg', node, localBgRef)}
            src={opening.image}
            alt={copy.alt}
            className="snl-opening-img"
            style={{ objectPosition: opening.objectPosition }}
            loading="eager"
            decoding="async"
            onLoad={(e) => {
              const nw = e.currentTarget.naturalWidth;
              const nh = e.currentTarget.naturalHeight;
              if (nw > 0 && nh > 0) {
                setNaturalSize((prev) => (prev.w === nw && prev.h === nh ? prev : { w: nw, h: nh }));
              }
            }}
          />
        </div>

        {/* Layer 2: Sequential Scroll-Driven SVG Leader Annotations (15%..72%, 100% gone before title!) */}
        <div
          className="snl-opening-leaders"
          ref={(node) => assignRef('leaders', node, localLeadersRef)}
        >
          <svg
            className="snl-leaders-svg"
            viewBox={`0 0 ${svgBox.w} ${svgBox.h}`}
            aria-hidden="true"
          >
            {opening.callouts.map((c, idx) => {
              const target = resolveCalloutTarget(
                c,
                svgBox.w,
                svgBox.h,
                naturalSize,
                opening.objectPosition,
                isPinned
              );
              const x1 = (target.x / 100) * svgBox.w;
              const y1 = (target.y / 100) * svgBox.h;
              const x2 = (c.labelX / 100) * svgBox.w;
              const y2 = (c.labelY / 100) * svgBox.h;
              const elbowX = (x1 + x2) / 2;
              const isHighlighted = activeCalloutId === c.id;
              return (
                <g key={c.id} className={isHighlighted ? 'is-highlighted' : ''}>
                  <path
                    className="snl-leader-path"
                    data-callout-index={idx}
                    pathLength="100"
                    d={`M ${x1.toFixed(1)} ${y1.toFixed(1)} L ${elbowX.toFixed(1)} ${y2.toFixed(1)} L ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                    fill="none"
                  />
                </g>
              );
            })}
          </svg>

          {opening.callouts.map((c, idx) => {
            const target = resolveCalloutTarget(
              c,
              svgBox.w,
              svgBox.h,
              naturalSize,
              opening.objectPosition,
              isPinned
            );
            return (
              <React.Fragment key={`pin-${c.id}`}>
                <span
                  className="snl-leader-pulse"
                  data-callout-index={idx}
                  style={{ left: `${target.x.toFixed(2)}%`, top: `${target.y.toFixed(2)}%` }}
                  aria-hidden="true"
                />
                <span
                  className={`snl-leader-node snl-leader-target${
                    activeCalloutId === c.id ? ' is-active' : ''
                  }`}
                  data-callout-index={idx}
                  style={{ left: `${target.x.toFixed(2)}%`, top: `${target.y.toFixed(2)}%` }}
                  aria-hidden="true"
                />
              </React.Fragment>
            );
          })}

          {opening.callouts.map((c, idx) => {
            const cCopy = c[lang];
            const alignRight = c.labelX > 50;
            return (
              <button
                key={c.id}
                type="button"
                data-callout-index={idx}
                className={`snl-leader-label${alignRight ? ' is-right' : ''}${
                  activeCalloutId === c.id ? ' is-active' : ''
                }`}
                style={{ left: `${c.labelX}%`, top: `${c.labelY}%` }}
                onMouseEnter={() => setActiveCalloutId(c.id)}
                onMouseLeave={() => setActiveCalloutId(null)}
                onFocus={() => setActiveCalloutId(c.id)}
                onBlur={() => setActiveCalloutId(null)}
                onClick={() => setActiveCalloutId((prev) => (prev === c.id ? null : c.id))}
              >
                <span className="snl-leader-title" data-callout-title={idx}>
                  {cCopy.title}
                </span>
                <span className="snl-leader-sub" data-callout-sub={idx}>
                  {cCopy.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* Layer 3: Editorial Title Cluster (Appears ONLY at 72%..80% AFTER all annotations vanish!) */}
        <div
          className="snl-opening-inner"
          ref={(node) => assignRef('editorial', node, localEditorialRef)}
        >
          <div className="snl-line-mask" data-s1-flow-reveal>
            <span className="snl-eyebrow" data-s1-mask-line="0">
              {copy.eyebrow}
            </span>
          </div>
          <div className="snl-line-mask" data-s1-flow-reveal>
            <h2 className="snl-opening-title" data-s1-mask-line="1">
              {copy.title}
            </h2>
          </div>
          <p className="snl-opening-lead" data-s1-stagger-body data-s1-flow-reveal>
            {copy.lead}
          </p>
          <div className="snl-opening-cue" data-s1-stagger-cue data-s1-flow-reveal>
            <span className="snl-opening-cue-line" aria-hidden="true" />
            <span>{copy.scrollCue}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NatureOpeningScene;
