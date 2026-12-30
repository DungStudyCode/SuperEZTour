import React, { useEffect, useId, useImperativeHandle, useMemo, useRef } from 'react';
import { SIGNATURE_GLYPH_DATA } from './signaturePaths.generated';
import { clamp01 } from './islandSignature.config';

/**
 * Computes tight bounding box for an SVG path string so each glyph's reveal
 * mask is strictly isolated to its own outline (zero cross-glyph bleed).
 */
function getPathBounds(d) {
  const tokens = d.match(/[A-Za-z]|-?\d+(?:\.\d+)?/g) || [];
  let cx = 0;
  let cy = 0;
  let cmd = '';
  let i = 0;
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  const upd = (x, y) => {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    if (x < minX) minX = x;
    if (x > maxX) maxX = x;
    if (y < minY) minY = y;
    if (y > maxY) maxY = y;
  };
  while (i < tokens.length) {
    if (/^[A-Za-z]$/.test(tokens[i])) {
      cmd = tokens[i];
      i += 1;
    }
    if (cmd === 'Z' || cmd === 'z') continue;
    if (cmd === 'M' || cmd === 'L') {
      cx = Number(tokens[i++]);
      cy = Number(tokens[i++]);
      upd(cx, cy);
    } else if (cmd === 'H') {
      cx = Number(tokens[i++]);
      upd(cx, cy);
    } else if (cmd === 'V') {
      cy = Number(tokens[i++]);
      upd(cx, cy);
    } else if (cmd === 'Q') {
      const x1 = Number(tokens[i++]);
      const y1 = Number(tokens[i++]);
      cx = Number(tokens[i++]);
      cy = Number(tokens[i++]);
      upd(x1, y1);
      upd(cx, cy);
    } else if (cmd === 'T') {
      cx = Number(tokens[i++]);
      cy = Number(tokens[i++]);
      upd(cx, cy);
    } else if (cmd === 'C') {
      const x1 = Number(tokens[i++]);
      const y1 = Number(tokens[i++]);
      const x2 = Number(tokens[i++]);
      const y2 = Number(tokens[i++]);
      cx = Number(tokens[i++]);
      cy = Number(tokens[i++]);
      upd(x1, y1);
      upd(x2, y2);
      upd(cx, cy);
    } else {
      i += 1;
    }
  }
  if (!Number.isFinite(minX)) {
    return { minX: 0, maxX: 80, minY: -80, maxY: 20, w: 80, h: 100 };
  }
  return {
    minX,
    maxX,
    minY,
    maxY,
    w: Math.max(8, maxX - minX),
    h: Math.max(12, maxY - minY),
  };
}

/**
 * Renders a real vector calligraphy SVG signature (SIL OFL 1.1 · Great Vibes)
 * revealed per-glyph along its cursive italic pen angle with isolated masks
 * and soft feathered alpha edges:
 * - Zero cross-glyph bleed (mathematically impossible for `I` to leak onto `e`).
 * - Zero stray gold slivers or hard vertical cuts on loops/curves.
 * - Zero sudden opacity pop at glyph start.
 * - Exact forward/reverse scroll determinacy at 60 FPS (zero React re-renders).
 */
const IslandHandwrittenSignature = React.forwardRef(function IslandHandwrittenSignature(
  { worldId, className = '', initialProgress = 0, label },
  ref
) {
  const sig = SIGNATURE_GLYPH_DATA[worldId];
  const uid = useId().replace(/:/g, '');
  const gradSweepRefs = useRef([]);
  const stopARefs = useRef([]);
  const stopBRefs = useRef([]);
  const flourishRef = useRef(null);
  const flourishLenRef = useRef(0);

  // Precompute isolated bounding boxes & slanted sweep geometry once per world
  const glyphMeta = useMemo(() => {
    if (!sig) return [];
    const slantDx = -0.34; // ~19° italic cursive slant matching Great Vibes
    return sig.glyphs.map((g) => {
      const b = getPathBounds(g.d);
      const pad = Math.max(12, b.h * 0.14);
      const yMid = (b.minY + b.maxY) * 0.5;
      // Extra x span so slanted edge clears top-right & bottom-left corners smoothly
      const slantSpan = b.h * 0.36;
      const startX = b.minX - slantSpan - 12;
      const endX = b.maxX + slantSpan + 12;
      const feather = Math.max(14, b.w * 0.24);
      return {
        ch: g.ch,
        d: g.d,
        t0: g.t0,
        t1: g.t1,
        b,
        pad,
        yMid,
        startX,
        endX,
        feather,
        slantDx,
        maskRectX: b.minX - pad - 16,
        maskRectY: b.minY - pad,
        maskRectW: b.w + pad * 2 + 32,
        maskRectH: b.h + pad * 2,
      };
    });
  }, [sig]);

  const applyProgress = (rawP) => {
    if (!sig) return;
    const p = clamp01(rawP);

    for (let i = 0; i < glyphMeta.length; i += 1) {
      const m = glyphMeta[i];
      const gradEl = gradSweepRefs.current[i];
      const stopA = stopARefs.current[i];
      const stopB = stopBRefs.current[i];
      if (!gradEl || !stopA || !stopB) continue;

      const local = p <= m.t0 ? 0 : p >= m.t1 ? 1 : (p - m.t0) / Math.max(0.0001, m.t1 - m.t0);
      // Organic fountain-pen rhythm (gentle start, fluid mid-stroke, soft finish)
      const eased = local < 0.5
        ? 2 * local * local
        : 1 - ((-2 * local + 2) ** 2) / 2;

      const headX = m.startX + (m.endX - m.startX + m.feather) * eased;
      const tailX = headX - m.feather;
      const dy = m.b.h * 0.52;
      const tilt = dy * m.slantDx;

      // Update gradient line along cursive pen angle in user space
      gradEl.setAttribute('x1', (tailX - tilt).toFixed(1));
      gradEl.setAttribute('y1', (m.yMid + dy).toFixed(1));
      gradEl.setAttribute('x2', (headX + tilt).toFixed(1));
      gradEl.setAttribute('y2', (m.yMid - dy).toFixed(1));

      if (local <= 0.0005) {
        stopA.setAttribute('stop-opacity', '0');
        stopB.setAttribute('stop-opacity', '0');
      } else if (local >= 0.9995) {
        stopA.setAttribute('stop-opacity', '1');
        stopB.setAttribute('stop-opacity', '1');
      } else {
        stopA.setAttribute('stop-opacity', '1');
        stopB.setAttribute('stop-opacity', '0');
      }
    }

    if (flourishRef.current) {
      if (!flourishLenRef.current) {
        try {
          flourishLenRef.current = Math.max(1, flourishRef.current.getTotalLength());
        } catch {
          flourishLenRef.current = 260;
        }
      }
      const fLen = flourishLenRef.current;
      const ft0 = sig.flourishT0 ?? 0.9;
      const fLocal = clamp01((p - ft0) / Math.max(0.02, 1 - ft0));
      const fEase = 1 - (1 - fLocal) ** 3;
      flourishRef.current.style.strokeDasharray = `${fLen.toFixed(1)}`;
      flourishRef.current.style.strokeDashoffset = `${(fLen * (1 - fEase)).toFixed(1)}`;
      flourishRef.current.style.opacity = fLocal > 0.002 ? (Math.min(1, fLocal * 5) * 0.92).toFixed(3) : '0';
    }
  };

  useImperativeHandle(ref, () => ({ setProgress: applyProgress }));

  useEffect(() => {
    flourishLenRef.current = 0;
    applyProgress(initialProgress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldId, initialProgress]);

  if (!sig) return null;

  const gradId = `pq-sig-gold-${worldId}-${uid}`;
  const shadowId = `pq-sig-glow-${worldId}-${uid}`;

  return (
    <svg
      className={`isig-signature-svg ${className}`}
      viewBox={sig.viewBox}
      role="img"
      aria-label={label || sig.text}
      preserveAspectRatio="xMidYMid meet"
      focusable="false"
    >
      <defs>
        <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="12%">
          <stop offset="0%" stopColor="#FFE9B8" />
          <stop offset="48%" stopColor="#F4CA64" />
          <stop offset="100%" stopColor="#FCE2A2" />
        </linearGradient>

        {/* Refined editorial shadow — warm & subtle instead of heavy black */}
        <filter id={shadowId} x="-8%" y="-20%" width="116%" height="150%">
          <feDropShadow dx="0" dy="1.5" stdDeviation="2.8" floodColor="#071828" floodOpacity="0.46" />
        </filter>

        {/* Strictly isolated per-glyph slanted calligraphic feather masks */}
        {glyphMeta.map((m, idx) => {
          const sweepId = `pq-sig-sw-${worldId}-${uid}-${idx}`;
          const maskId = `pq-sig-mk-${worldId}-${uid}-${idx}`;
          return (
            <React.Fragment key={`defs-${m.ch}-${idx}`}>
              <linearGradient
                id={sweepId}
                ref={(el) => { gradSweepRefs.current[idx] = el; }}
                gradientUnits="userSpaceOnUse"
                x1={m.startX}
                y1={m.yMid}
                x2={m.startX + m.feather}
                y2={m.yMid}
              >
                <stop
                  ref={(el) => { stopARefs.current[idx] = el; }}
                  offset="0%"
                  stopColor="#FFFFFF"
                  stopOpacity="0"
                />
                <stop
                  ref={(el) => { stopBRefs.current[idx] = el; }}
                  offset="100%"
                  stopColor="#FFFFFF"
                  stopOpacity="0"
                />
              </linearGradient>
              <mask
                id={maskId}
                maskUnits="userSpaceOnUse"
                x={m.maskRectX}
                y={m.maskRectY}
                width={m.maskRectW}
                height={m.maskRectH}
              >
                <rect
                  x={m.maskRectX}
                  y={m.maskRectY}
                  width={m.maskRectW}
                  height={m.maskRectH}
                  fill={`url(#${sweepId})`}
                />
              </mask>
            </React.Fragment>
          );
        })}
      </defs>

      {/* Complete calligraphic vector glyphs, each revealed solely by its own isolated mask */}
      <g filter={`url(#${shadowId})`}>
        <g transform={`translate(${sig.tx}, ${sig.ty})`}>
          {glyphMeta.map((m, idx) => (
            <g key={`glyph-${m.ch}-${idx}`} mask={`url(#pq-sig-mk-${worldId}-${uid}-${idx})`}>
              <path d={m.d} fill={`url(#${gradId})`} />
            </g>
          ))}
        </g>
      </g>

      {/* Delicate calligraphic tail flourish */}
      <path
        ref={flourishRef}
        d={sig.flourish}
        fill="none"
        stroke={`url(#${gradId})`}
        strokeWidth="2.4"
        strokeLinecap="round"
        filter={`url(#${shadowId})`}
        style={{ opacity: 0 }}
      />
    </svg>
  );
});

export default IslandHandwrittenSignature;
