import React, { useEffect, useId, useImperativeHandle, useRef } from 'react';
import { SIGNATURE_GLYPH_DATA } from './signaturePaths.generated';
import { clamp01 } from './islandSignature.config';

/**
 * Renders a real vector calligraphy SVG signature (SIL OFL 1.1 · Great Vibes)
 * revealed stroke-by-stroke via per-glyph centerline mask paths & stroke-dashoffset.
 *
 * Exposes `setProgress(p)` via imperative ref so scroll updates write directly to
 * SVG DOM attributes at 60 FPS with ZERO React re-renders per pixel.
 */
const IslandHandwrittenSignature = React.forwardRef(function IslandHandwrittenSignature(
  { worldId, className = '', initialProgress = 0, label },
  ref
) {
  const sig = SIGNATURE_GLYPH_DATA[worldId];
  const uid = useId().replace(/:/g, '');
  const maskPathRefs = useRef([]);
  const lengthCacheRef = useRef([]);
  const flourishRef = useRef(null);
  const flourishLenRef = useRef(0);

  // Apply progress directly to every glyph centerline mask + tail flourish
  const applyProgress = (rawP) => {
    if (!sig) return;
    const p = clamp01(rawP);
    const glyphs = sig.glyphs;

    for (let i = 0; i < glyphs.length; i += 1) {
      const pathEl = maskPathRefs.current[i];
      if (!pathEl) continue;
      let totalLen = lengthCacheRef.current[i];
      if (!totalLen || !Number.isFinite(totalLen)) {
        try {
          totalLen = Math.max(1, pathEl.getTotalLength());
        } catch {
          totalLen = 120;
        }
        lengthCacheRef.current[i] = totalLen;
      }
      const { t0, t1 } = glyphs[i];
      const local = p <= t0 ? 0 : p >= t1 ? 1 : (p - t0) / Math.max(0.0001, t1 - t0);
      // Slight organic curved rhythm on each stroke (faster mid-stroke, gentle taper)
      const eased = local < 0.5
        ? 2 * local * local
        : 1 - ((-2 * local + 2) ** 2) / 2;
      pathEl.style.strokeDasharray = `${totalLen.toFixed(1)}`;
      pathEl.style.strokeDashoffset = `${(totalLen * (1 - eased)).toFixed(1)}`;
      pathEl.style.opacity = local > 0.001 ? '1' : '0';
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
      flourishRef.current.style.opacity = fLocal > 0.001 ? '0.92' : '0';
    }
  };

  useImperativeHandle(ref, () => ({ setProgress: applyProgress }));

  useEffect(() => {
    lengthCacheRef.current = [];
    flourishLenRef.current = 0;
    applyProgress(initialProgress);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [worldId, initialProgress]);

  if (!sig) return null;

  const maskId = `pq-sig-mask-${worldId}-${uid}`;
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
          <stop offset="0%" stopColor="#FFE8B3" />
          <stop offset="48%" stopColor="#F4CB68" />
          <stop offset="100%" stopColor="#FCE09B" />
        </linearGradient>

        <filter id={shadowId} x="-8%" y="-20%" width="116%" height="150%">
          <feDropShadow dx="0" dy="2" stdDeviation="4.5" floodColor="#051322" floodOpacity="0.68" />
        </filter>

        <mask
          id={maskId}
          maskUnits="userSpaceOnUse"
          x="-80"
          y="-80"
          width="1400"
          height="420"
        >
          <g transform={`translate(${sig.tx}, ${sig.ty})`}>
            {sig.glyphs.map((g, idx) => (
              <path
                key={`${g.ch}-${idx}`}
                ref={(el) => { maskPathRefs.current[idx] = el; }}
                d={g.spine}
                fill="none"
                stroke="#FFFFFF"
                strokeWidth={Math.max(84, (g.sw || 56) * 1.45)}
                strokeLinecap="round"
                strokeLinejoin="round"
                style={{ opacity: 0 }}
              />
            ))}
          </g>
        </mask>
      </defs>

      {/* Complete calligraphic vector glyphs revealed strictly by pen-order centerline masks */}
      <g mask={`url(#${maskId})`} filter={`url(#${shadowId})`}>
        <g transform={`translate(${sig.tx}, ${sig.ty})`}>
          {sig.glyphs.map((g, idx) => (
            <path
              key={`glyph-${g.ch}-${idx}`}
              d={g.d}
              fill={`url(#${gradId})`}
            />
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
