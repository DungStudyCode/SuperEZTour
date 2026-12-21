/**
 * WEB-PQ — EAST ISLAND (`dong-dao`) · THE SOUL OF PHU QUOC
 * Lightweight Atmospheric Canvas 2D Engines driven via `createManagedRafLoop`.
 * - Strictly 0 WebGL dependency (full parity on HIGH / BALANCED / LITE tiers).
 * - Scales cleanly with `density` & `isCompact`, 0 work offscreen.
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

/**
 * Chapter 01 — Dawn sunlight wash & gentle ocean glints across East Coast sea.
 * Continuous `progress` (0..1) lifts the golden horizon glow & widens reflections.
 */
export function drawEastSunriseWater({
  ctx,
  width,
  height,
  timeMs,
  progress = 0.35,
  isCompact = false,
  density = 1,
}) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);

  const sunX = width * lerp(0.56, 0.48, p);
  const sunY = height * lerp(0.58, 0.36, p);
  const glowR = Math.min(width, height) * lerp(0.42, 0.72, p);
  const alpha = lerp(0.18, 0.38, p);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const radial = ctx.createRadialGradient(sunX, sunY, 8, sunX, sunY, glowR);
  radial.addColorStop(0, `rgba(255, 232, 178, ${alpha.toFixed(3)})`);
  radial.addColorStop(0.42, `rgba(229, 174, 99, ${(alpha * 0.52).toFixed(3)})`);
  radial.addColorStop(1, 'rgba(229, 174, 99, 0)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, width, height);

  // Soft dawn shimmer glints on lower half (sea surface)
  const baseCount = isCompact ? 6 : 14;
  const count = Math.max(4, Math.round(baseCount * Math.max(0.45, density)));
  for (let i = 0; i < count; i += 1) {
    const f = i / Math.max(1, count - 1);
    const wy = height * (0.58 + f * 0.36);
    const rx = width * (0.045 + f * 0.14) * (0.86 + 0.14 * Math.sin(t * 0.95 + i * 1.9));
    const ry = 2.5 + f * 4.5;
    const dx = Math.sin(t * 0.62 + i * 2.3) * (10 + f * 14);
    const cx = sunX + dx;
    const g = ctx.createRadialGradient(cx, wy, 0.8, cx, wy, rx);
    g.addColorStop(0, `rgba(255, 224, 158, ${(alpha * 0.56).toFixed(3)})`);
    g.addColorStop(1, 'rgba(229, 174, 99, 0)');
    ctx.save();
    ctx.translate(cx, wy);
    ctx.scale(1, ry / Math.max(1, rx));
    ctx.translate(-cx, -wy);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, wy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Chapter 02 — Subtle morning bay sparkle & drifting ridge mist over Ham Ninh.
 * Keeps boats and architecture razor-sharp (never warps imagery).
 */
export function drawHamNinhWaterShimmer({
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

  ctx.save();
  // Soft drifting mist bands across upper mid-horizon
  const mistBands = isCompact ? 2 : 3;
  for (let i = 0; i < mistBands; i += 1) {
    const mx = ((i * 0.37 + t * 0.012 + p * 0.18) % 1.4 - 0.2) * width;
    const my = height * (0.28 + i * 0.09);
    const rx = width * (0.26 + i * 0.05);
    const ry = height * 0.08;
    const g = ctx.createRadialGradient(mx, my, 4, mx, my, rx);
    g.addColorStop(0, 'rgba(244, 238, 226, 0.14)');
    g.addColorStop(1, 'rgba(244, 238, 226, 0)');
    ctx.save();
    ctx.translate(mx, my);
    ctx.scale(1, ry / Math.max(1, rx));
    ctx.translate(-mx, -my);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(mx, my, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Subtle turquoise-gold sparkles along the sea surface
  ctx.globalCompositeOperation = 'screen';
  const count = Math.max(5, Math.round((isCompact ? 8 : 16) * Math.max(0.45, density)));
  for (let i = 0; i < count; i += 1) {
    const fx = ((i * 0.618033 + p * 0.09) % 1);
    const fy = 0.56 + ((i * 0.381966) % 0.38);
    const x = fx * width + Math.sin(t * 0.8 + i * 1.4) * 14;
    const y = fy * height;
    const pulse = 0.25 + 0.75 * Math.max(0, Math.sin(t * 1.6 + i * 2.1));
    const rx = 10 + (i % 3) * 9;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, rx);
    g.addColorStop(0, `rgba(255, 236, 192, ${(0.28 * pulse).toFixed(3)})`);
    g.addColorStop(1, 'rgba(38, 125, 120, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.24);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Chapter 03 — Natural canopy light rays & delicate mist motes over Suoi Tranh.
 */
export function drawRainforestSunbeams({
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

  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const rays = Math.max(2, Math.round((isCompact ? 3 : 5) * Math.max(0.5, density)));
  const shift = (p - 0.5) * width * 0.14;
  for (let i = 0; i < rays; i += 1) {
    const bx = width * (0.14 + (i / Math.max(1, rays - 1)) * 0.68) + shift + Math.sin(t * 0.28 + i) * 16;
    const beamW = width * (0.06 + (i % 2) * 0.035);
    const pulse = 0.55 + 0.45 * Math.sin(t * 0.55 + i * 1.8);
    const grad = ctx.createLinearGradient(bx, 0, bx + beamW * 1.35, height * 0.88);
    grad.addColorStop(0, `rgba(246, 238, 200, ${(0.16 * pulse).toFixed(3)})`);
    grad.addColorStop(0.55, `rgba(182, 224, 178, ${(0.08 * pulse).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(36, 77, 61, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx - beamW * 0.3, 0);
    ctx.lineTo(bx + beamW * 0.45, 0);
    ctx.lineTo(bx + beamW * 2.1, height);
    ctx.lineTo(bx + beamW * 0.6, height);
    ctx.closePath();
    ctx.fill();
  }

  // Soft forest mist particles
  const motes = Math.max(6, Math.round((isCompact ? 8 : 18) * Math.max(0.45, density)));
  for (let i = 0; i < motes; i += 1) {
    const px = (((i * 0.754877) % 1) * width + Math.sin(t * 0.3 + i * 2.1) * 18 + width) % width;
    const py = (((i * 0.56984) % 1) * height - t * 6 + height * 4) % height;
    const r = 1.4 + (i % 3) * 1.1;
    const a = 0.14 + 0.18 * (0.5 + 0.5 * Math.sin(t * 1.1 + i));
    ctx.fillStyle = `rgba(244, 238, 214, ${a.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Chapter 03C — Gentle rising waterfall pool mist & shimmering plunge light.
 */
export function drawWaterfallMist({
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
  const puffs = Math.max(3, Math.round((isCompact ? 4 : 8) * Math.max(0.5, density)));
  for (let i = 0; i < puffs; i += 1) {
    const cycle = ((t * 0.16 + i / puffs) % 1);
    const px = width * (0.34 + ((i * 0.13) % 0.34)) + Math.sin(t * 0.5 + i * 1.7) * 20;
    const py = height * (0.82 - cycle * 0.28);
    const r = Math.min(width, height) * (0.09 + cycle * 0.1);
    const a = Math.sin(cycle * Math.PI) * 0.16;
    const g = ctx.createRadialGradient(px, py, 2, px, py, r);
    g.addColorStop(0, `rgba(240, 248, 246, ${a.toFixed(3)})`);
    g.addColorStop(1, 'rgba(240, 248, 246, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Chapter 07 — Calm wide-horizon morning glint for quiet farewell.
 */
export function drawCoastalMorningAtmosphere({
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
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const cx = width * 0.5;
  const cy = height * lerp(0.42, 0.34, p);
  const g = ctx.createRadialGradient(cx, cy, 12, cx, cy, Math.min(width, height) * 0.6);
  g.addColorStop(0, `rgba(244, 232, 200, ${lerp(0.18, 0.28, p).toFixed(3)})`);
  g.addColorStop(0.55, `rgba(38, 125, 120, ${lerp(0.08, 0.12, p).toFixed(3)})`);
  g.addColorStop(1, 'rgba(16, 47, 56, 0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, width, height);

  const count = Math.max(4, Math.round((isCompact ? 5 : 10) * Math.max(0.5, density)));
  for (let i = 0; i < count; i += 1) {
    const x = width * (0.2 + ((i * 0.618033) % 0.6)) + Math.sin(t * 0.45 + i * 2) * 14;
    const y = height * (0.62 + (i / count) * 0.26);
    const pulse = 0.3 + 0.7 * Math.sin(t * 1.1 + i * 1.7);
    const rx = 18 + (i % 3) * 14;
    const gl = ctx.createRadialGradient(x, y, 0.5, x, y, rx);
    gl.addColorStop(0, `rgba(255, 240, 206, ${(0.18 * pulse).toFixed(3)})`);
    gl.addColorStop(1, 'rgba(255, 240, 206, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.22);
    ctx.translate(-x, -y);
    ctx.fillStyle = gl;
    ctx.beginPath();
    ctx.arc(x, y, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
