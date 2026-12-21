/**
 * WEB-PQ — AREA 04: SOUTH ISLAND (`nam-dao`) · FROM SUNLIGHT TO STARLIGHT
 * Lightweight Atmospheric Canvas 2D Engines driven via `createManagedRafLoop`.
 * - Strictly 0 WebGL dependency (full parity on HIGH / BALANCED / LITE tiers).
 * - Scroll-driven fireworks & sunset reflections reverse and pause cleanly with scroll!
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const mixRgb = (a, b, t) => [
  Math.round(lerp(a[0], b[0], t)),
  Math.round(lerp(a[1], b[1], t)),
  Math.round(lerp(a[2], b[2], t)),
];
const rgba = (rgb, a) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a.toFixed(3)})`;

/** Chapter 01 — Crystal turquoise sunlight shimmer for aerial descent */
export function drawSouthDaylightOcean({
  ctx,
  width,
  height,
  timeMs,
  progress = 0.4,
  isCompact = false,
  density = 1,
}) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const count = Math.max(5, Math.round((isCompact ? 7 : 15) * Math.max(0.45, density)));
  for (let i = 0; i < count; i += 1) {
    const x = (((i * 0.618033 + p * 0.08) % 1) * width + Math.sin(t * 0.8 + i * 1.6) * 18 + width) % width;
    const y = height * (0.28 + ((i * 0.381966) % 0.62));
    const rx = 18 + (i % 4) * 16;
    const pulse = 0.3 + 0.7 * Math.max(0, Math.sin(t * 1.4 + i * 2.1));
    const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
    g.addColorStop(0, `rgba(255, 250, 232, ${(0.24 * pulse).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(25, 185, 177, ${(0.1 * pulse).toFixed(3)})`);
    g.addColorStop(1, 'rgba(25, 185, 177, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.25);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Chapter 02 — Moving shoreline light ribbon along Bai Sao shallow curve */
export function drawShorelineFoamShimmer({
  ctx,
  width,
  height,
  timeMs,
  progress = 0.3,
  isCompact = false,
  density = 1,
}) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  const waveShift = Math.sin(t * 1.15) * 14;
  ctx.globalCompositeOperation = 'screen';

  // Soft curved foam glint rolling onto shore
  ctx.beginPath();
  ctx.moveTo(0, height * 0.72 + waveShift);
  ctx.bezierCurveTo(
    width * 0.28,
    height * 0.56 + waveShift * 0.6,
    width * 0.62,
    height * 0.8 + waveShift * 0.9,
    width,
    height * 0.62 + waveShift * 0.7
  );
  ctx.strokeStyle = `rgba(255, 252, 240, ${lerp(0.24, 0.42, p).toFixed(3)})`;
  ctx.lineWidth = isCompact ? 1.5 : 2.5;
  ctx.stroke();

  const specks = Math.max(4, Math.round((isCompact ? 6 : 12) * Math.max(0.5, density)));
  for (let i = 0; i < specks; i += 1) {
    const f = i / Math.max(1, specks - 1);
    const x = width * f + Math.sin(t * 0.7 + i * 2) * 12;
    const y = height * (0.58 + Math.sin(f * Math.PI * 1.6) * 0.14) + waveShift * 0.6;
    const a = 0.2 + 0.3 * Math.sin(t * 2 + i * 1.7);
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, 16);
    g.addColorStop(0, `rgba(255, 255, 244, ${Math.max(0, a).toFixed(3)})`);
    g.addColorStop(1, 'rgba(25, 185, 177, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Chapter 07 — Kiss Bridge "Control the Sunset" continuous light & water reflection wash.
 * Keeps real Kiss Bridge photo anchored identically underneath (zero geometry jump!).
 */
export function drawKissBridgeSunsetWash({
  ctx,
  width,
  height,
  timeMs,
  progress = 0.5,
  isCompact = false,
  density = 1,
}) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);

  // Stops: Daylight -> Golden Hour -> The Golden Moment -> Sunset -> Blue Hour
  const stops = [
    { at: 0.0, sky: [170, 224, 242], sun: [255, 250, 232], alpha: 0.14, sunY: 0.22, glow: 0.12 },
    { at: 0.28, sky: [244, 184, 108], sun: [255, 214, 134], alpha: 0.24, sunY: 0.34, glow: 0.26 },
    { at: 0.56, sky: [244, 138, 72], sun: [255, 192, 110], alpha: 0.34, sunY: 0.45, glow: 0.38 },
    { at: 0.78, sky: [198, 92, 112], sun: [244, 128, 96], alpha: 0.32, sunY: 0.56, glow: 0.28 },
    { at: 1.0, sky: [16, 42, 86], sun: [231, 187, 114], alpha: 0.38, sunY: 0.68, glow: 0.18 },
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
  const k = hi.at > lo.at ? (p - lo.at) / (hi.at - lo.at) : 0;
  const sky = mixRgb(lo.sky, hi.sky, k);
  const sun = mixRgb(lo.sun, hi.sun, k);
  const alpha = lerp(lo.alpha, hi.alpha, k);
  const sunY = height * lerp(lo.sunY, hi.sunY, k);
  const sunX = width * lerp(0.46, 0.52, p);
  const glowA = lerp(lo.glow, hi.glow, k);

  ctx.save();
  // Atmospheric sky tint (soft, preserves photo colors!)
  ctx.globalCompositeOperation = p > 0.8 ? 'multiply' : 'screen';
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.74);
  skyGrad.addColorStop(0, rgba(sky, alpha * 0.72));
  skyGrad.addColorStop(1, rgba(sky, 0));
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height * 0.74);

  // Sun disk glow
  ctx.globalCompositeOperation = 'screen';
  const r = Math.min(width, height) * 0.42;
  const sg = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, r);
  sg.addColorStop(0, rgba(sun, glowA * 1.15));
  sg.addColorStop(0.4, rgba(sky, glowA * 0.45));
  sg.addColorStop(1, rgba(sky, 0));
  ctx.fillStyle = sg;
  ctx.fillRect(0, 0, width, height);

  // Subtle sea reflection glints
  const glints = Math.max(4, Math.round((isCompact ? 6 : 12) * Math.max(0.5, density)));
  for (let i = 0; i < glints; i += 1) {
    const f = i / Math.max(1, glints - 1);
    const wy = height * (0.64 + f * 0.3);
    const rx = width * (0.04 + f * 0.1) * (0.88 + 0.12 * Math.sin(t * 1.2 + i * 1.9));
    const cx = sunX + Math.sin(t * 0.7 + i * 2.1) * 14;
    const gg = ctx.createRadialGradient(cx, wy, 0.8, cx, wy, rx);
    gg.addColorStop(0, rgba(sun, glowA * 0.55));
    gg.addColorStop(1, rgba(sun, 0));
    ctx.save();
    ctx.translate(cx, wy);
    ctx.scale(1, 0.22);
    ctx.translate(-cx, -wy);
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(cx, wy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Chapter 08 — Luxury SCROLL-DRIVEN Fireworks over Sunset Town Night Sky.
 * Strictly deterministic from `progress` (0..1): stops when scroll stops, reverses cleanly!
 * Never covers the whole screen, never flashes harshly, zero audio.
 */
const BURSTS = [
  { x: 0.26, y: 0.27, start: 0.32, span: 0.28, color: [231, 187, 114], core: [255, 248, 224], spokes: 20, radius: 0.12 },
  { x: 0.72, y: 0.23, start: 0.42, span: 0.3, color: [239, 117, 94], core: [255, 232, 210], spokes: 22, radius: 0.13 },
  { x: 0.5, y: 0.2, start: 0.52, span: 0.32, color: [255, 236, 180], core: [255, 255, 245], spokes: 26, radius: 0.15 },
  { x: 0.36, y: 0.34, start: 0.62, span: 0.26, color: [110, 198, 248], core: [230, 248, 255], spokes: 18, radius: 0.1 },
  { x: 0.64, y: 0.31, start: 0.68, span: 0.26, color: [231, 187, 114], core: [255, 250, 235], spokes: 20, radius: 0.11 },
];

export function drawScrollFireworks({
  ctx,
  width,
  height,
  progress = 0.5,
  isCompact = false,
  density = 1,
}) {
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);
  if (p < 0.28) return;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const minDim = Math.min(width, height);
  const spokeScale = Math.max(0.55, Math.min(1, density * (isCompact ? 0.72 : 1)));

  for (const b of BURSTS) {
    const local = (p - b.start) / b.span;
    if (local <= 0 || local >= 1.15) continue;

    const cx = width * b.x;
    const cy = height * b.y;
    const maxR = minDim * b.radius;

    // Launch trail (0 -> 0.22)
    if (local < 0.24) {
      const rise = clamp01(local / 0.22);
      const ry = lerp(height * 0.68, cy, rise);
      const grad = ctx.createLinearGradient(cx, ry + 50, cx, ry);
      grad.addColorStop(0, rgba(b.color, 0));
      grad.addColorStop(1, rgba(b.core, 0.85));
      ctx.strokeStyle = grad;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, ry + 48);
      ctx.lineTo(cx, ry);
      ctx.stroke();
      continue;
    }

    // Burst expansion & graceful gravity droop (0.22 -> 1.15)
    const bp = clamp01((local - 0.22) / 0.88);
    const ease = 1 - Math.pow(1 - bp, 3);
    const fade = Math.max(0, 1 - Math.pow(bp, 1.8));
    const count = Math.max(10, Math.round(b.spokes * spokeScale));

    // Soft ambient bloom + water reflection
    const bloom = ctx.createRadialGradient(cx, cy, 2, cx, cy, maxR * 0.85 * ease + 8);
    bloom.addColorStop(0, rgba(b.core, fade * 0.36));
    bloom.addColorStop(0.4, rgba(b.color, fade * 0.16));
    bloom.addColorStop(1, rgba(b.color, 0));
    ctx.fillStyle = bloom;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.85 * ease + 8, 0, Math.PI * 2);
    ctx.fill();

    // Subtle reflection on dark sea surface
    const refY = height * 0.84;
    const refG = ctx.createRadialGradient(cx, refY, 2, cx, refY, maxR * 0.72);
    refG.addColorStop(0, rgba(b.color, fade * 0.16));
    refG.addColorStop(1, rgba(b.color, 0));
    ctx.save();
    ctx.translate(cx, refY);
    ctx.scale(1, 0.24);
    ctx.translate(-cx, -refY);
    ctx.fillStyle = refG;
    ctx.beginPath();
    ctx.arc(cx, refY, maxR * 0.72, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Crisp radial sparks with natural downward arc
    for (let i = 0; i < count; i += 1) {
      const ang = (i / count) * Math.PI * 2 + (b.x * 3.1);
      const len = maxR * (0.68 + ((i * 13) % 7) * 0.05) * ease;
      const droop = bp * bp * minDim * 0.045;
      const sx = cx + Math.cos(ang) * len;
      const sy = cy + Math.sin(ang) * len + droop;
      const tx = cx + Math.cos(ang) * (len * 0.62);
      const ty = cy + Math.sin(ang) * (len * 0.62) + droop * 0.55;

      ctx.strokeStyle = rgba(b.color, fade * 0.72);
      ctx.lineWidth = isCompact ? 1.1 : 1.4;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      ctx.fillStyle = rgba(b.core, fade * 0.92);
      ctx.beginPath();
      ctx.arc(sx, sy, isCompact ? 1.4 : 1.9, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** Chapter 10 — Calm starlight twinkle over night bay */
export function drawStarlightSky({
  ctx,
  width,
  height,
  timeMs,
  isCompact = false,
  density = 1,
}) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  const count = Math.max(12, Math.round((isCompact ? 18 : 38) * Math.max(0.45, density)));
  for (let i = 0; i < count; i += 1) {
    const x = ((i * 0.618033) % 1) * width;
    const y = ((i * 0.381966) % 0.56) * height;
    const twinkle = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(t * (0.8 + (i % 5) * 0.3) + i * 2.7));
    const r = i % 7 === 0 ? 1.8 : 1.1;
    ctx.fillStyle = `rgba(255, 244, 214, ${(twinkle * 0.7).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
