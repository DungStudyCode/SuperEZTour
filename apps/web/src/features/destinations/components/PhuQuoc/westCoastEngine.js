/**
 * WEB-PQ-SC05-WORLD02 — Dedicated Atmospheric Canvas 2D Engine for Central & West Coast
 * Lightweight, GPU-friendly, driven via `createManagedRafLoop` (0/sec offscreen).
 * Supports continuous `progress` (0..1) interpolation for seamless day -> sunset -> night shifts.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const mixRgb = (a, b, t) => [
  Math.round(lerp(a[0], b[0], t)),
  Math.round(lerp(a[1], b[1], t)),
  Math.round(lerp(a[2], b[2], t)),
];
const rgba = (rgb, alpha) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${alpha.toFixed(3)})`;

/**
 * Animated solar path shimmer over Bai Truong (Long Beach) sunset water.
 * Accepts continuous `phase` (0..1 normalized progress OR legacy 0..2 integer phase index).
 */
export function drawSunsetHorizonGlow({ ctx, width, height, timeMs, phase = 0.5, isCompact = false, density = 1 }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);

  // Normalize seamlessly: values in [0..1] map directly; values > 1 map [0..2] -> [0..1]
  const p = phase > 1 ? clamp01(phase / 2) : clamp01(phase);

  // Stops: Day Cyan/Warm -> Golden Amber -> Rose Twilight -> Deep Indigo Dusk
  const stops = [
    { at: 0.0, core: [255, 248, 224], mid: [255, 224, 168], water: [255, 240, 206], sunY: 0.24, sunX: 0.26, alpha: 0.30 },
    { at: 0.35, core: [255, 214, 134], mid: [244, 168, 86], water: [255, 206, 126], sunY: 0.38, sunX: 0.44, alpha: 0.40 },
    { at: 0.68, core: [255, 164, 98], mid: [216, 98, 72], water: [255, 168, 108], sunY: 0.50, sunX: 0.62, alpha: 0.44 },
    { at: 1.0, core: [228, 122, 152], mid: [108, 62, 128], water: [226, 146, 158], sunY: 0.62, sunX: 0.78, alpha: 0.34 },
  ];

  let lo = stops[0];
  let hi = stops[stops.length - 1];
  for (let i = 0; i < stops.length - 1; i += 1) {
    if (p >= stops[i].at && p <= stops[i + 1].at) {
      lo = stops[i];
      hi = stops[i + 1];
      break;
    }
  }
  const localT = hi.at > lo.at ? (p - lo.at) / (hi.at - lo.at) : 0;
  const coreRgb = mixRgb(lo.core, hi.core, localT);
  const midRgb = mixRgb(lo.mid, hi.mid, localT);
  const waterRgb = mixRgb(lo.water, hi.water, localT);
  const sx = width * (lerp(lo.sunX, hi.sunX, localT) + Math.sin(t * 0.14) * 0.008);
  const sy = height * lerp(lo.sunY, hi.sunY, localT);
  const haloAlpha = lerp(lo.alpha, hi.alpha, localT);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const r = Math.min(width, height) * 0.56;
  const grad = ctx.createRadialGradient(sx, sy, 8, sx, sy, r);
  grad.addColorStop(0, rgba(coreRgb, haloAlpha));
  grad.addColorStop(0.42, rgba(midRgb, haloAlpha * 0.52));
  grad.addColorStop(1, rgba(midRgb, 0));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Soft organic radial sun-path shimmer along the lower sea surface
  const baseGlints = isCompact ? 6 : 14;
  const glints = Math.max(4, Math.round(baseGlints * Math.max(0.45, density)));
  for (let i = 0; i < glints; i += 1) {
    const f = i / Math.max(1, glints - 1);
    const wy = height * (0.58 + f * 0.38);
    const rx = width * (0.06 + f * 0.16) * (0.85 + 0.15 * Math.sin(t * 1.1 + i * 1.7));
    const ry = 4 + f * 7;
    const dx = Math.sin(t * 0.7 + i * 2.1) * (8 + f * 15);
    const cx = sx + dx;
    const glintGrad = ctx.createRadialGradient(cx, wy, 1, cx, wy, rx);
    glintGrad.addColorStop(0, rgba(waterRgb, haloAlpha * 0.68));
    glintGrad.addColorStop(1, rgba(waterRgb, 0));
    ctx.save();
    ctx.translate(cx, wy);
    ctx.scale(1, ry / Math.max(1, rx));
    ctx.translate(-cx, -wy);
    ctx.fillStyle = glintGrad;
    ctx.beginPath();
    ctx.arc(cx, wy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Soft drifting warm amber lantern bokeh for Phu Quoc Night Market (intensity scales with `phase` 0..1) */
export function drawLanternBokeh({ ctx, width, height, timeMs, phase = 0.7, isCompact = false, density = 1 }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);
  const intensity = lerp(0.35, 1.0, clamp01(phase));
  const baseCount = isCompact ? 9 : 20;
  const count = Math.max(5, Math.round(baseCount * Math.max(0.45, density)));
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i += 1) {
    const px = (((i * 0.618033) % 1) * width + Math.sin(t * 0.35 + i * 1.9) * 20 + width) % width;
    const py = (((i * 0.381966) % 0.68) * height + Math.cos(t * 0.42 + i * 1.3) * 12 + height) % height;
    const rad = 14 + (i % 4) * 12;
    const pulse = (0.45 + 0.55 * Math.sin(t * 1.2 + i * 2.3)) * intensity;
    const g = ctx.createRadialGradient(px, py, 1, px, py, rad);
    g.addColorStop(0, `rgba(255, 202, 120, ${(0.28 * pulse).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(224, 118, 62, ${(0.11 * pulse).toFixed(3)})`);
    g.addColorStop(1, 'rgba(224, 118, 62, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, rad, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Gentle slanted warm sunbeams inside traditional craft house */
export function drawCraftSunbeams({ ctx, width, height, timeMs, phase = 0.5, isCompact = false, density = 1 }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);
  const rays = Math.max(2, Math.round((isCompact ? 2 : 4) * Math.max(0.5, density)));
  const shift = (clamp01(phase) - 0.5) * width * 0.14;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < rays; i += 1) {
    const x0 = width * (0.24 + i * 0.16) + shift + Math.sin(t * 0.22 + i) * 14;
    const beamW = width * 0.09;
    const grad = ctx.createLinearGradient(x0, 0, x0 + width * 0.12, height);
    grad.addColorStop(0, 'rgba(255, 226, 174, 0.20)');
    grad.addColorStop(0.6, 'rgba(255, 210, 148, 0.08)');
    grad.addColorStop(1, 'rgba(255, 210, 148, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(x0, 0);
    ctx.lineTo(x0 + beamW, 0);
    ctx.lineTo(x0 + beamW + width * 0.16, height);
    ctx.lineTo(x0 + width * 0.1, height);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}
