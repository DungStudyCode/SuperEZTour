import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
} from 'react';
import {
  DA_NANG_ATTRACTIONS_UI,
  resolveAttractionMedia,
} from '../../data/attractions/da-nang.attractions';

/**
 * Super EZ Tour — WEB-UX-13 V3 · Scene 01: Iconic Destinations
 * Fullscreen Cinematic Spotlight (6 Featured Landmarks · Scroll + Click)
 *
 * Bespoke per-landmark visual treatments driven at 60fps via imperative ref
 * (zero React re-render per scroll pixel):
 *   01. Bà Nà Hills & Cầu Vàng   — Cloud drift + subtle depth-masked typography + camera dolly
 *   02. Chùa Linh Ứng Sơn Trà     — Solemn architectural mask reveal + mountain mist atmosphere
 *   03. Cầu Rồng                  — Animated SVG line tracing along real bridge spine -> live photo + river shimmer
 *   04. Ngũ Hành Sơn              — Diagonal sunlit volumetric rays across pagoda & cliff
 *   05. Phố cổ Hội An             — Sequential glowing lanterns + Hoai River reflection shimmer
 *   06. Mikazuki Water Park       — Moving water ripples, sunlit caustic refraction & natural water splashes
 */

// Organic water splash & refraction coordinates mapped onto Mikazuki turquoise wave pool
const MIKAZUKI_SPLASHES = Object.freeze([
  { id: 'sp1', x: 26, y: 74, size: 74, delay: 0.0 },
  { id: 'sp2', x: 42, y: 78, size: 88, delay: 0.45 },
  { id: 'sp3', x: 56, y: 72, size: 78, delay: 0.9 },
  { id: 'sp4', x: 71, y: 79, size: 92, delay: 1.35 },
  { id: 'sp5', x: 84, y: 75, size: 68, delay: 1.8 },
]);

// Lantern glow coordinates mapped directly onto the actual hanging lantern garland in da-nang-heritage-hoi-an-lanterns.webp
const HOI_AN_LANTERNS = Object.freeze([
  { id: 'l1', x: 28, y: 54, size: 58, delay: 0.04 },
  { id: 'l2', x: 40, y: 54, size: 64, delay: 0.09 },
  { id: 'l3', x: 53, y: 52, size: 62, delay: 0.14 },
  { id: 'l4', x: 66, y: 54, size: 66, delay: 0.19 },
  { id: 'l5', x: 79, y: 53, size: 68, delay: 0.24 },
  { id: 'l6', x: 91, y: 50, size: 66, delay: 0.29 },
]);

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const AttractionSpotlightScene = forwardRef(function AttractionSpotlightScene(
  {
    spotlights = [],
    activeIndex = 0,
    language = 'ko',
    viewportMode = 'desktop',
    reducedMotion = false,
    onSelectSpotlight,
    onOpenQuickView,
  },
  ref
) {
  const ui = DA_NANG_ATTRACTIONS_UI[language] || DA_NANG_ATTRACTIONS_UI.ko;
  const stageRef = useRef(null);
  const slideRefs = useRef([]);
  const imgRefs = useRef([]);
  const copyRefs = useRef([]);
  const dragonPathMainRef = useRef(null);
  const dragonPathArchRef = useRef(null);
  const dragonOverlayRef = useRef(null);
  const thumbProgressRefs = useRef([]);
  const thumbRailRef = useRef(null);
  const thumbBtnRefs = useRef([]);

  // Pre-measure Dragon Bridge SVG stroke lengths once for 60fps scroll tracing
  const dragonLengthsRef = useRef({ main: 1200, arch: 1400 });

  useEffect(() => {
    const mainEl = dragonPathMainRef.current;
    const archEl = dragonPathArchRef.current;
    if (mainEl && typeof mainEl.getTotalLength === 'function') {
      const len = Math.ceil(mainEl.getTotalLength());
      dragonLengthsRef.current.main = len;
      mainEl.style.strokeDasharray = `${len}`;
    }
    if (archEl && typeof archEl.getTotalLength === 'function') {
      const len = Math.ceil(archEl.getTotalLength());
      dragonLengthsRef.current.arch = len;
      archEl.style.strokeDasharray = `${len}`;
    }
  }, []);

  // Auto-center active thumbnail inside Mobile horizontal swipe strip
  useEffect(() => {
    if (viewportMode !== 'flow') return;
    const rail = thumbRailRef.current;
    const btn = thumbBtnRefs.current[activeIndex];
    if (!rail || !btn) return;
    const targetLeft =
      btn.offsetLeft - rail.clientWidth / 2 + btn.clientWidth / 2;
    rail.scrollTo({
      left: Math.max(0, targetLeft),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [activeIndex, viewportMode, reducedMotion]);

  // 60fps Imperative visual update driven by ScrollTrigger
  useImperativeHandle(
    ref,
    () => ({
      applyProgress({ activeIdx, localP }) {
        const total = spotlights.length;
        const clampedLocal = clamp01(localP);

        for (let i = 0; i < total; i += 1) {
          const slide = slideRefs.current[i];
          const img = imgRefs.current[i];
          const copy = copyRefs.current[i];
          const prog = thumbProgressRefs.current[i];
          const item = spotlights[i];
          if (!slide) continue;

          const isActive = i === activeIdx;
          const isPrev = i === activeIdx - 1;
          slide.dataset.active = isActive ? 'true' : 'false';
          slide.style.zIndex = isActive ? '4' : isPrev ? '2' : '1';

          if (prog) {
            const thumbFill = i < activeIdx ? 1 : isActive ? clampedLocal : 0;
            prog.style.transform = `scaleX(${thumbFill.toFixed(4)})`;
          }

          if (!isActive) {
            slide.style.opacity = isPrev && clampedLocal < 0.14 ? '1' : '0';
            slide.style.pointerEvents = 'none';
            if (copy) {
              copy.style.opacity = '0';
              copy.style.transform = 'translate3d(0, 18px, 0)';
            }
            continue;
          }

          slide.style.pointerEvents = 'auto';
          const enterT = reducedMotion ? 1 : clamp01(clampedLocal / 0.18);
          // Smooth entry opacity; hold solid through reading window (0.18..0.82)
          const slideOpacity =
            i === 0 ? 1 : reducedMotion ? 1 : clamp01(clampedLocal / 0.13);
          slide.style.opacity = slideOpacity.toFixed(4);

          // Subtle camera dolly across reading window (never aggressive)
          const dollyScale = reducedMotion
            ? 1
            : 1.055 - clampedLocal * 0.045;

          if (img) {
            img.style.transform = `scale(${dollyScale.toFixed(4)})`;

            // Bespoke architectural reveals per landmark
            if (item.effectVariant === 'linh-ung-arch' && !reducedMotion) {
              const insetX = (1 - enterT) * 14;
              const insetY = (1 - enterT) * 6;
              img.style.clipPath =
                enterT >= 0.99
                  ? 'none'
                  : `inset(${insetY.toFixed(2)}% ${insetX.toFixed(2)}% ${insetY.toFixed(2)}% ${insetX.toFixed(2)}% round ${((1 - enterT) * 28).toFixed(1)}px)`;
            } else if (
              item.effectVariant === 'mikazuki-water-refraction' &&
              !reducedMotion
            ) {
              // Fluid expanding water wave reveal on entry
              const waveClip = (1 - enterT) * 10;
              img.style.clipPath =
                enterT >= 0.99
                  ? 'none'
                  : `inset(${waveClip.toFixed(2)}% 0% 0% 0% round ${((1 - enterT) * 44).toFixed(0)}px ${((1 - enterT) * 44).toFixed(0)}px 0 0)`;
            } else {
              img.style.clipPath = 'none';
            }
          }

          // Bespoke Dragon Bridge real-architecture SVG line tracing -> live photo reveal
          if (item.effectVariant === 'dragon-svg-trace') {
            const tracePhase = reducedMotion
              ? 1
              : clamp01(clampedLocal / 0.24);
            const fadeOutLine = reducedMotion
              ? 0
              : 1 - clamp01((clampedLocal - 0.22) / 0.14);
            const mainEl = dragonPathMainRef.current;
            const archEl = dragonPathArchRef.current;
            const overlayEl = dragonOverlayRef.current;

            if (mainEl) {
              const len = dragonLengthsRef.current.main;
              mainEl.style.strokeDashoffset = `${(len * (1 - tracePhase)).toFixed(1)}`;
            }
            if (archEl) {
              const len = dragonLengthsRef.current.arch;
              const archP = clamp01((tracePhase - 0.12) / 0.88);
              archEl.style.strokeDashoffset = `${(len * (1 - archP)).toFixed(1)}`;
            }
            if (overlayEl) {
              overlayEl.style.opacity = (
                fadeOutLine * (tracePhase > 0.01 ? 1 : 0)
              ).toFixed(4);
            }
            // During initial SVG trace, crisp photo materializes smoothly underneath
            if (img && !reducedMotion) {
              const photoReveal = clamp01(0.32 + tracePhase * 0.68);
              img.style.opacity = photoReveal.toFixed(4);
            }
          } else if (img) {
            img.style.opacity = '1';
          }

          // Expose normalized localP on slide for CSS-driven cloud drift, light rays & lantern stagger
          slide.style.setProperty('--spot-p', clampedLocal.toFixed(4));
          slide.style.setProperty('--spot-enter', enterT.toFixed(4));

          // Typography reveal: Slide 0 is crisp immediately at localP=0; Slides 1..5 enter cleanly 0.04..0.16, hold steady 65%+, exit 0.86..0.98
          if (copy) {
            if (reducedMotion) {
              copy.style.opacity = '1';
              copy.style.transform = 'translate3d(0, 0, 0)';
            } else {
              const copyIn =
                i === 0 ? 1 : clamp01((clampedLocal - 0.04) / 0.12);
              const copyOut =
                i === total - 1
                  ? 1
                  : 1 - clamp01((clampedLocal - 0.86) / 0.12);
              const alpha = Math.min(copyIn, copyOut);
              const shiftY = (1 - copyIn) * 18 - (1 - copyOut) * 14;
              copy.style.opacity = alpha.toFixed(4);
              copy.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
            }
          }
        }
      },
    }),
    [spotlights, reducedMotion]
  );

  // Sync mobile / flow state cleanly when activeIndex changes without ScrollTrigger scrubbing
  useEffect(() => {
    if (viewportMode !== 'flow' && !reducedMotion) return;
    const total = spotlights.length;
    for (let i = 0; i < total; i += 1) {
      const slide = slideRefs.current[i];
      const img = imgRefs.current[i];
      const copy = copyRefs.current[i];
      const prog = thumbProgressRefs.current[i];
      const isActive = i === activeIndex;
      if (slide) {
        slide.dataset.active = isActive ? 'true' : 'false';
        slide.style.opacity = isActive ? '1' : '0';
        slide.style.zIndex = isActive ? '4' : '1';
        slide.style.pointerEvents = isActive ? 'auto' : 'none';
        slide.style.setProperty('--spot-p', '0.45');
        slide.style.setProperty('--spot-enter', '1');
      }
      if (img) {
        img.style.transform = 'scale(1)';
        img.style.clipPath = 'none';
        img.style.opacity = '1';
      }
      if (copy) {
        copy.style.opacity = isActive ? '1' : '0';
        copy.style.transform = 'translate3d(0, 0, 0)';
      }
      if (prog) {
        prog.style.transform = `scaleX(${isActive ? 1 : 0})`;
      }
    }
    if (dragonOverlayRef.current) {
      dragonOverlayRef.current.style.opacity = '0';
    }
  }, [activeIndex, viewportMode, reducedMotion, spotlights.length]);

  const handleExploreClick = (attraction, event) => {
    const heroSlide =
      stageRef.current?.querySelector(
        `.att-spot-slide[data-spot-id="${attraction.id}"]`
      ) || event.currentTarget;
    const rect = heroSlide?.getBoundingClientRect?.() || null;
    onOpenQuickView?.(attraction, rect, 'spotlight');
  };

  return (
    <div
      ref={stageRef}
      className={`att-spot-stage att-spot-stage--${viewportMode}`}
      data-active-spotlight={spotlights[activeIndex]?.id || ''}
    >
      {/* Fullscreen Preloaded Spotlight Layers */}
      <div className="att-spot-canvas">
        {spotlights.map((item, idx) => {
          const media = resolveAttractionMedia(item.coverMediaId);
          const isCurrent = idx === activeIndex;
          const titleText =
            item.spotlightTitle?.[language] || item.name?.[language] || '';
          const alignClass = `att-spot-copy--${item.textAlign || 'bottom-left'}`;
          const isCentralExtension = Boolean(item.isCentralExtension);

          return (
            <article
              key={item.id}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className={`att-spot-slide att-spot-slide--${item.effectVariant || 'default'}`}
              data-spot-id={item.id}
              data-active={isCurrent ? 'true' : 'false'}
              aria-hidden={!isCurrent}
            >
              {/* Crisp Original Fullscreen Photograph (Zero Full-Screen Dark Wash) */}
              <div className="att-spot-media-wrap">
                {media && (
                  <img
                    ref={(el) => {
                      imgRefs.current[idx] = el;
                    }}
                    src={media.src}
                    alt={media.alt?.[language] || titleText}
                    className="att-spot-img"
                    style={{
                      objectPosition: media.defaultFocal || '50% 50%',
                    }}
                    loading="eager"
                    decoding="async"
                  />
                )}

                {/* BESPOKE EFFECT 01: Bà Nà Hills & Cầu Vàng — Soft Drifting Valley Clouds (Zero Noisy Watermark) */}
                {item.effectVariant === 'golden-bridge-clouds' && (
                  <div className="att-fx-clouds" aria-hidden="true">
                    <span className="att-fx-cloud att-fx-cloud--a" />
                    <span className="att-fx-cloud att-fx-cloud--b" />
                  </div>
                )}

                {/* BESPOKE EFFECT 02: Chùa Linh Ứng — Mountain Peninsula Mist & Soft Sunlight */}
                {item.effectVariant === 'linh-ung-arch' && (
                  <div className="att-fx-linhung-aura" aria-hidden="true" />
                )}

                {/* BESPOKE EFFECT 03: Cầu Rồng — Animated Real-Architecture SVG Line Tracing + Han River Shimmer */}
                {item.effectVariant === 'dragon-svg-trace' && (
                  <>
                    <div
                      ref={dragonOverlayRef}
                      className="att-fx-dragon-trace"
                      aria-hidden="true"
                    >
                      <svg
                        viewBox="0 0 1600 1068"
                        preserveAspectRatio="xMidYMid slice"
                        className="att-fx-dragon-svg"
                      >
                        <defs>
                          <linearGradient
                            id="dragonGoldStroke"
                            x1="0%"
                            y1="0%"
                            x2="100%"
                            y2="0%"
                          >
                            <stop offset="0%" stopColor="#fff4d2" />
                            <stop offset="50%" stopColor="#e5c176" />
                            <stop offset="100%" stopColor="#fff2c8" />
                          </linearGradient>
                        </defs>
                        {/* Real Dragon Bridge deck spine from left bank toward east span */}
                        <path
                          ref={dragonPathMainRef}
                          d="M 96 716 Q 305 668 518 608 Q 715 552 938 540"
                          fill="none"
                          stroke="url(#dragonGoldStroke)"
                          strokeWidth="3.2"
                          strokeLinecap="round"
                        />
                        {/* Undulating golden dragon arches faithfully tracing the bridge steel waves */}
                        <path
                          ref={dragonPathArchRef}
                          d="M 136 706 C 218 642 292 630 374 646 C 436 658 468 594 532 572 C 602 548 654 576 704 530 C 760 482 820 508 866 520"
                          fill="none"
                          stroke="url(#dragonGoldStroke)"
                          strokeWidth="3.8"
                          strokeLinecap="round"
                        />
                      </svg>
                    </div>
                    <div className="att-fx-river-shimmer" aria-hidden="true" />
                  </>
                )}

                {/* BESPOKE EFFECT 04: Ngũ Hành Sơn — Diagonal Volumetric Sunlight Rays */}
                {item.effectVariant === 'marble-light-rays' && (
                  <div className="att-fx-marble-rays" aria-hidden="true">
                    <span className="att-fx-ray att-fx-ray--1" />
                    <span className="att-fx-ray att-fx-ray--2" />
                    <span className="att-fx-ray att-fx-ray--3" />
                  </div>
                )}

                {/* BESPOKE EFFECT 05: Phố cổ Hội An — Sequential Glowing Silk Lanterns + Hoai River Reflection */}
                {item.effectVariant === 'hoi-an-lanterns' && (
                  <>
                    <div className="att-fx-lantern-field" aria-hidden="true">
                      {HOI_AN_LANTERNS.map((lantern, lIdx) => (
                        <span
                          key={lantern.id}
                          className="att-fx-lantern-orb"
                          style={{
                            left: `${lantern.x}%`,
                            top: `${lantern.y}%`,
                            width: `${lantern.size}px`,
                            height: `${lantern.size}px`,
                            '--lantern-idx': lIdx,
                          }}
                        />
                      ))}
                    </div>
                    <div className="att-fx-hoai-shimmer" aria-hidden="true" />
                  </>
                )}

                {/* BESPOKE EFFECT 06: Mikazuki Water Park — Moving Water Surface, Sunlit Caustic Refraction & Natural Water Splashes */}
                {item.effectVariant === 'mikazuki-water-refraction' && (
                  <>
                    <div className="att-fx-mikazuki-caustics" aria-hidden="true">
                      <span className="att-fx-caustic att-fx-caustic--a" />
                      <span className="att-fx-caustic att-fx-caustic--b" />
                    </div>
                    <div className="att-fx-mikazuki-water" aria-hidden="true" />
                    <div className="att-fx-mikazuki-splashes" aria-hidden="true">
                      {MIKAZUKI_SPLASHES.map((sp, sIdx) => (
                        <span
                          key={sp.id}
                          className="att-fx-splash-ring"
                          style={{
                            left: `${sp.x}%`,
                            top: `${sp.y}%`,
                            width: `${sp.size}px`,
                            height: `${Math.round(sp.size * 0.42)}px`,
                            '--splash-idx': sIdx,
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Editorial Landmark Copy (Positioned per photo to keep subject completely clear) */}
              <div
                ref={(el) => {
                  copyRefs.current[idx] = el;
                }}
                className={`att-spot-copy ${alignClass}`}
              >
                <div className="att-spot-meta-row">
                  <span className="att-spot-counter">
                    0{idx + 1} / 0{spotlights.length}
                  </span>
                  <span
                    className={`att-spot-region-pill${isCentralExtension ? ' is-extension' : ''}`}
                  >
                    {item.regionalTag?.[language]}
                  </span>
                </div>

                <h2 className="att-spot-title">{titleText}</h2>
                <p className="att-spot-location">{item.location?.[language]}</p>
                <p className="att-spot-desc">
                  {item.shortDescription?.[language]}
                </p>

                <div className="att-spot-actions">
                  <button
                    type="button"
                    className="att-spot-cta"
                    onClick={(e) => handleExploreClick(item, e)}
                    tabIndex={isCurrent ? 0 : -1}
                  >
                    <span>{ui.spotlightExploreBtn}</span>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path
                        d="M5 12H19M19 12L13 6M19 12L13 18"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Subtle Editorial Attribution Corner (Zero Obtrusive Badge) */}
              {media?.attribution?.credit && (
                <div className="att-spot-credit" aria-hidden="true">
                  {ui.photoCreditPrefix}: {media.attribution.credit}
                </div>
              )}
            </article>
          );
        })}
      </div>

      {/* Bottom Cinematic 6-Thumbnail Horizontal Navigation Strip (Clearly above Dock V2) */}
      <div
        className="att-thumb-strip-wrap"
        role="region"
        aria-label={ui.spotlightEyebrow}
      >
        <div ref={thumbRailRef} className="att-thumb-rail">
          {spotlights.map((item, idx) => {
            const media = resolveAttractionMedia(item.coverMediaId);
            const isCurrent = idx === activeIndex;
            const thumbLabel =
              item.spotlightTitle?.[language] || item.name?.[language] || '';
            return (
              <button
                key={`thumb-${item.id}`}
                ref={(el) => {
                  thumbBtnRefs.current[idx] = el;
                }}
                type="button"
                className={`att-thumb-card${isCurrent ? ' is-active' : ''}`}
                aria-current={isCurrent ? 'true' : undefined}
                data-spot-thumb={item.id}
                onClick={() => onSelectSpotlight?.(idx)}
              >
                {media && (
                  <img
                    src={media.src}
                    alt={thumbLabel}
                    className="att-thumb-img"
                    style={{
                      objectPosition: media.defaultFocal || '50% 50%',
                    }}
                    loading="eager"
                    decoding="async"
                  />
                )}
                <span className="att-thumb-scrim" aria-hidden="true" />
                <span className="att-thumb-content">
                  <span className="att-thumb-num">0{idx + 1}</span>
                  <span className="att-thumb-name">{thumbLabel}</span>
                </span>
                <span className="att-thumb-progress-track" aria-hidden="true">
                  <span
                    ref={(el) => {
                      thumbProgressRefs.current[idx] = el;
                    }}
                    className="att-thumb-progress-fill"
                  />
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
});

export default AttractionSpotlightScene;
