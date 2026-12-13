import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import { CULINARY_UI_COPY } from '../../data/culinary/da-nang.culinary';

/**
 * Super EZ Tour — WEB-UX-14 · Scene 01: A Feast for the Senses
 * Scroll-driven Overhead Culinary Banquet Table
 *
 * Progression inside Scene 01 (localP 0..1):
 *   0.00 -> 0.52 : Camera rotates smoothly from angled 3D perspective (24deg) to true overhead (0deg)
 *                  while the 5 authentic Da Nang dishes glide onto the linen/sandstone table
 *                  one by one with synchronized shadows + fresh herb & dipping sauce accents.
 *   0.52 -> 0.80 : Editorial typography ("THE TASTE OF DA NANG" + title + lead) reveals cleanly
 *                  once table composition is complete, holding steady for reading.
 *   0.80 -> 1.00 : Camera zooms gracefully toward the central Mì Quảng dish to hand off into Scene 02.
 */

const clamp01 = (v) => Math.max(0, Math.min(1, v));

const CulinaryFeastScene = forwardRef(function CulinaryFeastScene(
  {
    dishes = [],
    culinaryData = null,
    language = 'ko',
    viewportMode = 'desktop',
    reducedMotion = false,
    onSelectDish,
  },
  ref
) {
  const ui = CULINARY_UI_COPY[language] || CULINARY_UI_COPY.ko;
  const stageRef = useRef(null);
  const tableRef = useRef(null);
  const plateRefs = useRef([]);
  const garnishRefs = useRef([]);
  const headerRef = useRef(null);

  useImperativeHandle(
    ref,
    () => ({
      applyProgress(localP) {
        const p = clamp01(localP);
        const table = tableRef.current;
        const header = headerRef.current;

        if (reducedMotion || viewportMode === 'flow') {
          if (table) {
            table.style.transform = 'perspective(1400px) rotateX(0deg) scale(1)';
          }
          if (header) {
            header.style.opacity = '1';
            header.style.transform = 'translate3d(0, 0, 0)';
          }
          plateRefs.current.forEach((el) => {
            if (el) {
              el.style.opacity = '1';
              el.style.setProperty('--plate-arrive', '1');
            }
          });
          garnishRefs.current.forEach((el) => {
            if (el) el.style.opacity = '1';
          });
          return;
        }

        // Camera transition: angled banquet (22deg) -> crisp overhead (0deg) -> zoom into Dish 01 (0.78..1.00)
        const overheadT = clamp01(p / 0.48);
        const zoomT = clamp01((p - 0.78) / 0.22);
        const tiltDeg = 22 * (1 - overheadT);
        const tableScale = 0.92 + overheadT * 0.08 + zoomT * 0.28;
        const tableShiftY = (1 - overheadT) * 24 - zoomT * 18;

        if (table) {
          table.style.transform = `perspective(1400px) rotateX(${tiltDeg.toFixed(2)}deg) translate3d(0, ${tableShiftY.toFixed(1)}px, 0) scale(${tableScale.toFixed(4)})`;
        }

        // Sequential dish arrival on table (0.00 -> 0.44): Dish 0 crisp immediately, 4 dishes glide in cleanly
        for (let i = 0; i < dishes.length; i += 1) {
          const el = plateRefs.current[i];
          if (!el) continue;
          const start = i === 0 ? 0 : 0.04 + (i - 1) * 0.085;
          const arrive = i === 0 ? 1 : clamp01((p - start) / 0.14);
          const focusFade = i === 0 ? 1 : 1 - zoomT * 0.72;
          el.style.opacity = (arrive * focusFade).toFixed(4);
          el.style.setProperty('--plate-arrive', arrive.toFixed(4));
        }

        // Fresh herb sprigs & dipping sauce accents appear after plates settle (0.24..0.46)
        const garnishAlpha = clamp01((p - 0.22) / 0.2) * (1 - zoomT * 0.85);
        garnishRefs.current.forEach((el) => {
          if (el) el.style.opacity = garnishAlpha.toFixed(4);
        });

        // Typography reveal smoothly once table unfolds (0.18 -> 0.36), holds steady, fades cleanly on zoom
        if (header) {
          const textIn = clamp01((p - 0.14) / 0.18);
          const textOut = 1 - clamp01((p - 0.78) / 0.14);
          const alpha = Math.min(textIn, textOut);
          const shiftY = (1 - textIn) * 20 - (1 - textOut) * 14;
          header.style.opacity = alpha.toFixed(4);
          header.style.transform = `translate3d(0, ${shiftY.toFixed(1)}px, 0)`;
        }
      },
    }),
    [dishes, reducedMotion, viewportMode]
  );

  return (
    <div
      ref={stageRef}
      className={`cul-feast-stage cul-feast-stage--${viewportMode}`}
      data-culinary-scene="feast"
    >
      {/* Sunlit Warm Sandstone & Natural Linen Dining Table */}
      <div className="cul-feast-sunlight" aria-hidden="true" />

      <div ref={tableRef} className="cul-feast-table">
        {/* Subtle Editorial Table Runner & Ceramic Linework */}
        <div className="cul-feast-runner" aria-hidden="true" />

        {/* Subtle Botanical & Dipping-Sauce SVG Culinary Accents (No Emoji, No Fake 3D) */}
        <div
          ref={(el) => {
            garnishRefs.current[0] = el;
          }}
          className="cul-feast-garnish cul-feast-garnish--tl"
          aria-hidden="true"
        >
          <svg viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="34" stroke="#B53324" strokeOpacity="0.24" strokeWidth="1.2" />
            <circle cx="60" cy="60" r="22" fill="#B53324" fillOpacity="0.14" />
            <path d="M22 86C34 72 48 64 62 60M44 96C50 82 58 72 72 64" stroke="#2E6B47" strokeOpacity="0.45" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>

        <div
          ref={(el) => {
            garnishRefs.current[1] = el;
          }}
          className="cul-feast-garnish cul-feast-garnish--br"
          aria-hidden="true"
        >
          <svg viewBox="0 0 120 120" fill="none">
            <circle cx="60" cy="60" r="36" stroke="#C89B42" strokeOpacity="0.3" strokeWidth="1.2" strokeDasharray="3 4" />
            <path d="M36 52C52 38 74 36 88 54C74 70 50 72 36 52Z" stroke="#2E6B47" strokeOpacity="0.4" strokeWidth="1.4" />
            <path d="M40 52H84" stroke="#2E6B47" strokeOpacity="0.35" strokeWidth="1.1" />
          </svg>
        </div>

        {/* 5 Real Culinary Dishes Placed Overhead with Synchronized Shadows */}
        {dishes.map((dish, idx) => {
          const oh = dish.meta?.overhead || { x: 50, y: 50, scale: 0.9, rot: 0 };
          return (
            <button
              key={`feast-${dish.id}`}
              ref={(el) => {
                plateRefs.current[idx] = el;
              }}
              type="button"
              className={`cul-feast-plate${idx === 0 ? ' is-center-hero' : ''}`}
              data-feast-dish={dish.id}
              style={{
                left: `${oh.x}%`,
                top: `${oh.y}%`,
                '--plate-scale': oh.scale,
                '--plate-rot': `${oh.rot}deg`,
                '--plate-accent': dish.meta?.accentColor || '#B53324',
              }}
              onClick={() => onSelectDish?.(idx)}
              aria-label={`${dish.displayName} — ${ui.feastPlateCta}`}
            >
              <span className="cul-plate-rim">
                <img
                  src={dish.coverMedia?.src || dish.image}
                  alt={dish.displayName}
                  className="cul-plate-img"
                  style={{
                    objectPosition: dish.coverMedia?.defaultFocal || '50% 50%',
                  }}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </span>
              <span className="cul-plate-label">
                <span className="cul-plate-ch">{dish.chapter || `0${idx + 1}`}</span>
                <span className="cul-plate-name">{dish.displayName}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* Editorial Feast Typography Overlay (Reveals cleanly after table composition settles) */}
      <div ref={headerRef} className="cul-feast-header">
        <span className="cul-feast-eyebrow">{ui.feastEyebrow}</span>
        <h2 className="cul-feast-title">
          {culinaryData?.title || 'Hành Trình Đánh Thức Vị Giác'}
        </h2>
        {culinaryData?.subtitle && (
          <p className="cul-feast-subtitle">{culinaryData.subtitle}</p>
        )}
        <p className="cul-feast-hint">{ui.feastHint}</p>
      </div>
    </div>
  );
});

export default CulinaryFeastScene;
