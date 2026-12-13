import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react';
import { CULINARY_UI_COPY } from '../../data/culinary/da-nang.culinary';

/**
 * Super EZ Tour — WEB-UX-14 · Scene 02: Signature Flavors
 * 60% Food Photography & Scroll-Driven Ingredient Discovery + 40% Editorial Story
 *
 * Features:
 * - Dynamic per-dish surface tone & accent color (Warm Ivory, Herbal Ivory, Deep Navy, Golden Linen)
 * - 5 bespoke per-dish atmospheric effects (rising-steam, ingredient-assembly, macro-texture,
 *   broth-ripple, candlelight-parallax) — NEVER dark-washing the food photography
 * - Scroll-driven Ingredient Discovery around the dish with animated SVG leader lines
 *   (reveals sequentially during hold, interactive on hover/touch, retracts cleanly before next dish!)
 * - Preserves 100% of original dish story, highlights, flavorNotes, spot, and TripBuilder preference toggle
 * - Bottom photo thumbnail strip cleanly above Dock V2 with 60fps Champagne Gold progress bar
 */

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const CulinaryFlavorsScene = forwardRef(function CulinaryFlavorsScene(
  {
    dishes = [],
    activeIndex = 0,
    culinaryData = null,
    language = 'ko',
    viewportMode = 'desktop',
    reducedMotion = false,
    selectedNames = [],
    onToggleSaveDish,
    onSelectDish,
    onOpenQuickView,
  },
  ref
) {
  const ui = CULINARY_UI_COPY[language] || CULINARY_UI_COPY.ko;
  const stageRef = useRef(null);
  const slideRefs = useRef([]);
  const photoRefs = useRef([]);
  const storyRefs = useRef([]);
  const lineRefs = useRef({});
  const chipRefs = useRef({});
  const thumbProgressRefs = useRef([]);
  const thumbRailRef = useRef(null);
  const thumbBtnRefs = useRef([]);

  const [focusedIngKey, setFocusedIngKey] = useState(null);

  // Auto-center active dish thumbnail on mobile horizontal rail
  useEffect(() => {
    if (viewportMode !== 'flow') return;
    const rail = thumbRailRef.current;
    const btn = thumbBtnRefs.current[activeIndex];
    if (!rail || !btn) return;
    rail.scrollTo({
      left: Math.max(0, btn.offsetLeft - rail.clientWidth / 2 + btn.clientWidth / 2),
      behavior: reducedMotion ? 'auto' : 'smooth',
    });
  }, [activeIndex, viewportMode, reducedMotion]);

  // Reset ingredient hover/focus when active dish changes
  useEffect(() => {
    setFocusedIngKey(null);
  }, [activeIndex]);

  // 60fps Imperative visual sync driven directly by master ScrollTrigger
  useImperativeHandle(
    ref,
    () => ({
      applyProgress({ activeIdx, localP }) {
        const total = dishes.length;
        const p = clamp01(localP);

        const activeDish = dishes[activeIdx];
        if (stageRef.current && activeDish?.meta) {
          stageRef.current.dataset.tone = activeDish.meta.tone || 'light';
          stageRef.current.style.setProperty(
            '--cul-surface-bg',
            activeDish.meta.surfaceBg || '#F7F5EF'
          );
          stageRef.current.style.setProperty(
            '--cul-accent',
            activeDish.meta.accentColor || '#B53324'
          );
          stageRef.current.style.setProperty(
            '--cul-accent-soft',
            activeDish.meta.accentSoft || 'rgba(181, 51, 36, 0.12)'
          );
        }

        for (let i = 0; i < total; i += 1) {
          const slide = slideRefs.current[i];
          const photo = photoRefs.current[i];
          const story = storyRefs.current[i];
          const prog = thumbProgressRefs.current[i];
          const dish = dishes[i];
          if (!slide) continue;

          const isActive = i === activeIdx;
          slide.dataset.active = isActive ? 'true' : 'false';
          slide.style.zIndex = isActive ? '4' : '1';
          slide.style.pointerEvents = isActive ? 'auto' : 'none';

          if (prog) {
            const fill = i < activeIdx ? 1 : isActive ? p : 0;
            prog.style.transform = `scaleX(${fill.toFixed(4)})`;
          }

          if (!isActive) {
            slide.style.opacity = '0';
            continue;
          }

          // Smooth dish enter (0..0.12), solid 70%+ reading/interaction hold (0.12..0.86), graceful retract (0.86..0.98)
          const enterT = reducedMotion ? 1 : clamp01(p / 0.12);
          const exitT =
            i === total - 1 || reducedMotion
              ? 1
              : 1 - clamp01((p - 0.88) / 0.1);
          const slideAlpha = Math.min(i === 0 ? 1 : enterT, exitT);
          slide.style.opacity = slideAlpha.toFixed(4);
          slide.style.setProperty('--dish-p', p.toFixed(4));

          if (photo) {
            if (reducedMotion) {
              photo.style.transform = 'scale(1)';
              photo.style.clipPath = 'none';
            } else {
              const dolly =
                dish.meta?.effectVariant === 'macro-texture' ||
                dish.meta?.effectVariant === 'crispy-steam-macro'
                  ? 1.075 - p * 0.06
                  : 1.04 - p * 0.035;
              photo.style.transform = `scale(${dolly.toFixed(4)})`;
              const clipInset = (1 - enterT) * 7;
              photo.style.clipPath =
                enterT >= 0.99
                  ? 'none'
                  : `inset(${clipInset.toFixed(2)}% ${clipInset.toFixed(2)}% ${clipInset.toFixed(2)}% ${clipInset.toFixed(2)}% round 22px)`;
            }
          }

          if (story) {
            if (reducedMotion) {
              story.style.opacity = '1';
              story.style.transform = 'translate3d(0, 0, 0)';
            } else {
              const storyIn = i === 0 ? 1 : clamp01((p - 0.04) / 0.12);
              const storyAlpha = Math.min(storyIn, exitT);
              const shiftY = (1 - storyIn) * 18 - (1 - exitT) * 12;
              story.style.opacity = storyAlpha.toFixed(4);
              story.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
            }
          }

          // Scroll-driven Ingredient Discovery: sequential SVG leader lines & callout chips
          // Appear staggered 0.14..0.52, hold through 0.78, RETRACT cleanly 0.78..0.88 before dish exits!
          const anchors = dish.meta?.anchors || [];
          const isSequentialFocus = Boolean(dish.meta?.sequentialFocus);
          const activeStepIdx = Math.min(
            anchors.length - 1,
            Math.max(0, Math.floor(((p - 0.14) / 0.56) * anchors.length))
          );
          for (let a = 0; a < anchors.length; a += 1) {
            const key = `${dish.id}-${a}`;
            const lineEl = lineRefs.current[key];
            const chipEl = chipRefs.current[key];
            const ingStart = 0.14 + a * 0.11;
            const ingIn = reducedMotion ? 1 : clamp01((p - ingStart) / 0.09);
            const ingOut =
              i === total - 1 || reducedMotion
                ? 1
                : 1 - clamp01((p - 0.8) / 0.09);
            const ingP = Math.min(ingIn, ingOut);
            // When sequentialFocus is active, gently emphasize the currently active scroll step without visual clutter
            const focusWeight =
              isSequentialFocus && !reducedMotion && ingP > 0.5
                ? a === activeStepIdx
                  ? 1
                  : 0.74
                : 1;

            if (lineEl) {
              lineEl.style.strokeDashoffset = `${(100 * (1 - ingP)).toFixed(1)}`;
              lineEl.style.opacity = (ingP > 0.02 ? focusWeight : 0).toFixed(3);
            }
            if (chipEl) {
              chipEl.style.opacity = (ingP * focusWeight).toFixed(4);
              chipEl.style.transform = `translate(-50%, -50%) translate3d(0, ${((1 - ingP) * 10).toFixed(1)}px, 0) scale(${(0.94 + ingP * 0.06).toFixed(4)})`;
              chipEl.style.pointerEvents = ingP > 0.55 ? 'auto' : 'none';
            }
          }
        }
      },
    }),
    [dishes, reducedMotion]
  );

  // Flow / reduced-motion static sync
  useEffect(() => {
    if (viewportMode !== 'flow' && !reducedMotion) return;
    const activeDish = dishes[activeIndex];
    if (stageRef.current && activeDish?.meta) {
      stageRef.current.dataset.tone = activeDish.meta.tone || 'light';
      stageRef.current.style.setProperty('--cul-surface-bg', activeDish.meta.surfaceBg || '#F7F5EF');
      stageRef.current.style.setProperty('--cul-accent', activeDish.meta.accentColor || '#B53324');
      stageRef.current.style.setProperty('--cul-accent-soft', activeDish.meta.accentSoft || 'rgba(181, 51, 36, 0.12)');
    }
    dishes.forEach((dish, i) => {
      const slide = slideRefs.current[i];
      const photo = photoRefs.current[i];
      const story = storyRefs.current[i];
      const prog = thumbProgressRefs.current[i];
      const isActive = i === activeIndex;
      if (slide) {
        slide.dataset.active = isActive ? 'true' : 'false';
        slide.style.opacity = isActive ? '1' : '0';
        slide.style.zIndex = isActive ? '4' : '1';
        slide.style.pointerEvents = isActive ? 'auto' : 'none';
      }
      if (photo) {
        photo.style.transform = 'scale(1)';
        photo.style.clipPath = 'none';
      }
      if (story) {
        story.style.opacity = isActive ? '1' : '0';
        story.style.transform = 'translate3d(0, 0, 0)';
      }
      if (prog) {
        prog.style.transform = `scaleX(${isActive ? 1 : 0})`;
      }
    });
  }, [activeIndex, viewportMode, reducedMotion, dishes]);

  const activeDish = dishes[activeIndex] || dishes[0];

  return (
    <div
      ref={stageRef}
      className={`cul-flavors-stage cul-flavors-stage--${viewportMode}`}
      data-culinary-scene="flavors"
      data-active-dish={activeDish?.id || ''}
      data-tone={activeDish?.meta?.tone || 'light'}
    >
      <div className="cul-flavors-slides">
        {dishes.map((dish, idx) => {
          const isCurrent = idx === activeIndex;
          const isSaved = selectedNames.includes(dish.name);
          const highlights = Array.isArray(dish.highlights) ? dish.highlights : [];
          const anchors = dish.meta?.anchors || [];

          return (
            <article
              key={`flavor-${dish.id}`}
              ref={(el) => {
                slideRefs.current[idx] = el;
              }}
              className={`cul-flavor-slide cul-flavor-slide--${dish.meta?.effectVariant || 'default'}`}
              data-dish-id={dish.id}
              data-active={isCurrent ? 'true' : 'false'}
              aria-hidden={!isCurrent}
            >
              {/* 60% LEFT: Cinematic Food Photography + Bespoke Effect + Scroll Ingredient Discovery */}
              <div className="cul-flavor-visual-col">
                <div className="cul-flavor-frame">
                  <img
                    ref={(el) => {
                      photoRefs.current[idx] = el;
                    }}
                    src={dish.coverMedia?.src || dish.image}
                    alt={dish.displayName}
                    className="cul-flavor-img"
                    style={{
                      objectPosition: dish.coverMedia?.defaultFocal || '50% 50%',
                    }}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding="async"
                  />

                  {/* BESPOKE PER-DISH ATMOSPHERIC EFFECTS (Subtle, Never Darkens Dish) */}
                  {dish.meta?.effectVariant === 'rising-steam' && (
                    <div className="cul-fx-steam" aria-hidden="true">
                      <span className="cul-steam-plume cul-steam-plume--1" />
                      <span className="cul-steam-plume cul-steam-plume--2" />
                      <span className="cul-steam-plume cul-steam-plume--3" />
                    </div>
                  )}

                  {dish.meta?.effectVariant === 'ingredient-assembly' && (
                    <div className="cul-fx-herb-gleam" aria-hidden="true" />
                  )}

                  {dish.meta?.effectVariant === 'macro-texture' && (
                    <div className="cul-fx-ember-sweep" aria-hidden="true" />
                  )}

                  {dish.meta?.effectVariant === 'broth-ripple' && (
                    <div className="cul-fx-broth-ripple" aria-hidden="true">
                      <span className="cul-broth-ring cul-broth-ring--1" />
                      <span className="cul-broth-ring cul-broth-ring--2" />
                    </div>
                  )}

                  {dish.meta?.effectVariant === 'crispy-steam-macro' && (
                    <>
                      <div className="cul-fx-steam cul-fx-steam--banhxeo" aria-hidden="true">
                        <span className="cul-steam-plume cul-steam-plume--1" />
                        <span className="cul-steam-plume cul-steam-plume--2" />
                      </div>
                      <div className="cul-fx-crispy-macro" aria-hidden="true" />
                    </>
                  )}

                  {/* Scroll-Driven Animated SVG Leader Lines + Interactive Ingredient Chips (Desktop & Tablet) */}
                  {viewportMode !== 'flow' && highlights.length > 0 && (
                    <div className="cul-ing-layer">
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="cul-ing-svg"
                        aria-hidden="true"
                      >
                        {anchors.slice(0, highlights.length).map((pt, aIdx) => {
                          const key = `${dish.id}-${aIdx}`;
                          const isFocused = focusedIngKey === key;
                          return (
                            <g key={key}>
                              <line
                                ref={(el) => {
                                  lineRefs.current[key] = el;
                                }}
                                x1={pt.ax}
                                y1={pt.ay}
                                x2={pt.lx}
                                y2={pt.ly}
                                pathLength="100"
                                strokeDasharray="100"
                                strokeDashoffset="100"
                                className={`cul-ing-line${isFocused ? ' is-focused' : ''}`}
                              />
                              <circle
                                cx={pt.ax}
                                cy={pt.ay}
                                r={isFocused ? '1.25' : '0.9'}
                                className="cul-ing-dot"
                              />
                            </g>
                          );
                        })}
                      </svg>

                      {anchors.slice(0, highlights.length).map((pt, aIdx) => {
                        const key = `${dish.id}-${aIdx}`;
                        const isFocused = focusedIngKey === key;
                        return (
                          <button
                            key={`chip-${key}`}
                            ref={(el) => {
                              chipRefs.current[key] = el;
                            }}
                            type="button"
                            className={`cul-ing-chip cul-ing-chip--${pt.align}${isFocused ? ' is-focused' : ''}`}
                            style={{ left: `${pt.lx}%`, top: `${pt.ly}%` }}
                            onMouseEnter={() => setFocusedIngKey(key)}
                            onMouseLeave={() => setFocusedIngKey(null)}
                            onFocus={() => setFocusedIngKey(key)}
                            onBlur={() => setFocusedIngKey(null)}
                            onClick={() =>
                              setFocusedIngKey((prev) => (prev === key ? null : key))
                            }
                            tabIndex={isCurrent ? 0 : -1}
                          >
                            <span className="cul-ing-idx">0{aIdx + 1}</span>
                            <span className="cul-ing-text">{highlights[aIdx]}</span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Top Clean Chapter & Category Badge */}
                  <div className="cul-flavor-photo-badge">
                    <span>{dish.chapter || `0${idx + 1}`} / 0{dishes.length}</span>
                    {dish.categoryLabel && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{dish.categoryLabel}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* 40% RIGHT: Editorial Story Panel (100% from recovered dish data) */}
              <aside
                ref={(el) => {
                  storyRefs.current[idx] = el;
                }}
                className="cul-flavor-editorial-col"
              >
                <span className="cul-ed-eyebrow">{ui.flavorsEyebrow}</span>
                <h3 className="cul-ed-title">{dish.displayName}</h3>
                {dish.secondaryName && (
                  <p className="cul-ed-secondary">{dish.secondaryName}</p>
                )}

                {dish.slogan && (
                  <p className="cul-ed-slogan">{dish.slogan}</p>
                )}
                {dish.desc && <p className="cul-ed-desc">{dish.desc}</p>}

                {dish.flavorPills.length > 0 && (
                  <div className="cul-ed-block">
                    <span className="cul-ed-label">{ui.flavorProfileLabel}</span>
                    <div className="cul-ed-pills">
                      {dish.flavorPills.map((note, nIdx) => (
                        <span key={`fn-${nIdx}`} className="cul-ed-pill">
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* On mobile flow, show the recovered ingredients cleanly as an editorial list */}
                {viewportMode === 'flow' && highlights.length > 0 && (
                  <div className="cul-ed-block">
                    <span className="cul-ed-label">{ui.ingredientsLabel}</span>
                    <ul className="cul-ed-mobile-ing">
                      {highlights.map((h, hIdx) => (
                        <li key={`ming-${hIdx}`}>{h}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {dish.spot && (
                  <div className="cul-ed-spot">
                    <span className="cul-ed-label">{ui.recommendedSpotLabel}</span>
                    <p className="cul-ed-spot-text">{dish.spot}</p>
                  </div>
                )}

                <div className="cul-ed-actions">
                  <button
                    type="button"
                    className="cul-ed-cta-primary"
                    onClick={(e) =>
                      onOpenQuickView?.(
                        dish,
                        e.currentTarget.getBoundingClientRect()
                      )
                    }
                    tabIndex={isCurrent ? 0 : -1}
                  >
                    <span>{ui.flavorsExploreBtn}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                      <path
                        d="M5 12H19M19 12L13 6M19 12L13 18"
                        stroke="currentColor"
                        strokeWidth="1.7"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>

                  <button
                    type="button"
                    className={`cul-ed-cta-save${isSaved ? ' is-saved' : ''}`}
                    onClick={() => onToggleSaveDish?.(dish.name)}
                    aria-pressed={isSaved}
                    tabIndex={isCurrent ? 0 : -1}
                  >
                    <span>
                      {isSaved
                        ? culinaryData?.btnChosen || 'Đã chọn món này'
                        : culinaryData?.btnAdd || 'Thêm vào thực đơn'}
                    </span>
                  </button>
                </div>
              </aside>
            </article>
          );
        })}
      </div>

      {/* Bottom 5-Dish Photo Thumbnail Strip (Positioned cleanly above Dock V2) */}
      <div className="cul-thumb-strip-wrap" role="region" aria-label={ui.flavorsEyebrow}>
        <div ref={thumbRailRef} className="cul-thumb-rail">
          {dishes.map((dish, idx) => {
            const isCurrent = idx === activeIndex;
            return (
              <button
                key={`cthumb-${dish.id}`}
                ref={(el) => {
                  thumbBtnRefs.current[idx] = el;
                }}
                type="button"
                className={`cul-thumb-card${isCurrent ? ' is-active' : ''}`}
                aria-current={isCurrent ? 'true' : undefined}
                data-culinary-thumb={dish.id}
                onClick={() => onSelectDish?.(idx)}
              >
                <img
                  src={dish.coverMedia?.src || dish.image}
                  alt={dish.displayName}
                  className="cul-thumb-img"
                  style={{
                    objectPosition: dish.coverMedia?.defaultFocal || '50% 50%',
                  }}
                  loading="lazy"
                  decoding="async"
                />
                <span className="cul-thumb-scrim" aria-hidden="true" />
                <span className="cul-thumb-meta">
                  <span className="cul-thumb-num">{dish.chapter || `0${idx + 1}`}</span>
                  <span className="cul-thumb-name">{dish.displayName}</span>
                </span>
                <span className="cul-thumb-prog-track" aria-hidden="true">
                  <span
                    ref={(el) => {
                      thumbProgressRefs.current[idx] = el;
                    }}
                    className="cul-thumb-prog-fill"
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

export default CulinaryFlavorsScene;
