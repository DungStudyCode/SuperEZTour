/**
 * WEB-PQ-HON-THOM-V2 — THE ISLAND OF ADVENTURE (`hon-thom`)
 * Pure Canvas 2D Cinematic Atmospheric Engines driven via `createManagedRafLoop`.
 * - Strictly 0 WebGL dependency (full visual parity across HIGH / BALANCED / LITE tiers).
 * - All signature motions (Water Slide, Roller Coaster, Eagle's Eye, Beach Sparkle)
 *   respond deterministically to scroll progress: pause on scroll stop, reverse cleanly!
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;

/** Scene 01 — Tropical Ocean Approach Shimmer */
export function drawHonThomOceanGlow({
  ctx,
  width,
  height,
  timeMs,
  progress = 0.25,
  isCompact = false,
  density = 1,
}) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const count = Math.max(6, Math.round((isCompact ? 8 : 16) * Math.max(0.45, density)));
  for (let i = 0; i < count; i += 1) {
    const x = (((i * 0.618033 + p * 0.06) % 1) * width + Math.sin(t * 0.9 + i * 1.4) * 18 + width) % width;
    const y = height * (0.34 + ((i * 0.381966) % 0.58));
    const rx = 18 + (i % 4) * 14;
    const pulse = 0.28 + 0.72 * Math.max(0, Math.sin(t * 1.3 + i * 1.9));
    const g = ctx.createRadialGradient(x, y, 1, x, y, rx);
    g.addColorStop(0, `rgba(255, 252, 236, ${(0.22 * pulse).toFixed(3)})`);
    g.addColorStop(0.5, `rgba(0, 184, 181, ${(0.12 * pulse).toFixed(3)})`);
    g.addColorStop(1, 'rgba(0, 184, 181, 0)');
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

/**
 * Scene 03 — SIGNATURE EXPERIENCE 01: Aquatopia Water Slide Motion & Splash Burst
 * - p in [0.00..0.30]: subtle sunlit water mist & climbing anticipation
 * - p in [0.30..0.65]: curved water speed ribbons streaming outward from focal vanishing point
 * - p in [0.65..0.84]: refreshing splash bloom & droplets expanding cleanly from bottom
 * - p in [0.84..1.00]: droplets dissipate leaving crisp sunlit panorama unobstructed!
 */
export function drawWaterSlideMotion({
  ctx,
  width,
  height,
  timeMs,
  progress = 0,
  isCompact = false,
  density = 1,
}) {
  const p = clamp01(progress);
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);
  ctx.save();

  // Dynamic slide speed ribbons (peaks during 0.30 -> 0.65)
  const slideEnv = p < 0.25 ? 0 : p < 0.68 ? Math.sin(((p - 0.25) / 0.43) * Math.PI) : 0;
  if (slideEnv > 0.02) {
    const cx = width * (0.5 + Math.sin(p * 11.5) * 0.08);
    const cy = height * lerp(0.38, 0.56, clamp01((p - 0.25) / 0.42));
    const lines = Math.max(10, Math.round((isCompact ? 12 : 24) * Math.max(0.45, density)));
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < lines; i += 1) {
      const ang = (i / lines) * Math.PI * 2 + p * 1.4;
      const r0 = Math.min(width, height) * (0.14 + ((i * 7 + p * 40) % 10) * 0.025);
      const r1 = r0 + Math.min(width, height) * (0.18 + slideEnv * 0.24);
      const x0 = cx + Math.cos(ang) * r0;
      const y0 = cy + Math.sin(ang) * r0 * 0.72;
      const x1 = cx + Math.cos(ang) * r1;
      const y1 = cy + Math.sin(ang) * r1 * 0.72;
      const grad = ctx.createLinearGradient(x0, y0, x1, y1);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      grad.addColorStop(0.55, `rgba(176, 244, 246, ${(0.32 * slideEnv).toFixed(3)})`);
      grad.addColorStop(1, `rgba(255, 255, 255, ${(0.52 * slideEnv).toFixed(3)})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = isCompact ? 1.5 : 2.3;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x1, y1);
      ctx.stroke();
    }
  }

  // Refreshing splash crown & droplets expanding from bottom (0.64 -> 0.88), then 100% clear!
  const splashLocal = (p - 0.62) / 0.24;
  if (splashLocal > 0 && splashLocal < 1) {
    const easeOut = 1 - Math.pow(1 - splashLocal, 2.4);
    const fade = Math.sin(splashLocal * Math.PI);
    const crestY = height * lerp(1.06, 0.54, easeOut);
    const rg = ctx.createRadialGradient(width * 0.5, height * 0.96, 20, width * 0.5, crestY, Math.max(width, height) * 0.78);
    rg.addColorStop(0, `rgba(255, 255, 255, ${(0.52 * fade).toFixed(3)})`);
    rg.addColorStop(0.42, `rgba(116, 228, 232, ${(0.30 * fade).toFixed(3)})`);
    rg.addColorStop(1, 'rgba(0, 184, 181, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, width, height);

    const drops = Math.max(10, Math.round((isCompact ? 12 : 28) * Math.max(0.5, density)));
    for (let i = 0; i < drops; i += 1) {
      const f = i / Math.max(1, drops - 1);
      const dx = width * (0.04 + f * 0.92) + Math.sin(i * 3.1 + p * 8) * 16;
      const arch = Math.sin(f * Math.PI);
      const dy = height * (0.98 - easeOut * (0.28 + arch * 0.42) - (i % 4) * 0.045);
      const r = 3 + (i % 5) * (isCompact ? 1.4 : 2.4) * fade;
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.66 * fade).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(dx, dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (p < 0.25) {
    // Calm sparkling pool mist on entrance
    const mist = Math.max(4, Math.round((isCompact ? 5 : 9) * Math.max(0.5, density)));
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < mist; i += 1) {
      const x = ((i * 0.37 + Math.sin(t * 0.4 + i) * 0.04) % 1) * width;
      const y = height * (0.65 + (i % 3) * 0.11);
      const rad = 26 + (i % 3) * 20;
      const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.14)');
      g.addColorStop(1, 'rgba(0, 184, 181, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

/**
 * Scene 06 — SIGNATURE EXPERIENCE 02: Roaring Timbers Roller Coaster Wind & Golden Sun Flare
 * - Gentle directional speed streaks peak ONLY during THE DROP (0.45..0.66) and BANKED TURN (0.66..0.80)
 * - Stops cleanly when scroll stops; zero jarring strobe or motion-sickness shake!
 */
export function drawRollerCoasterAtmosphere({
  ctx,
  width,
  height,
  progress = 0,
  isCompact = false,
  density = 1,
}) {
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);
  ctx.save();

  // Golden sun glint cresting THE PEAK (0.32 -> 0.48)
  const peakGlow = p > 0.28 && p < 0.52 ? Math.sin(((p - 0.28) / 0.24) * Math.PI) : 0;
  if (peakGlow > 0.02) {
    const gx = width * 0.52;
    const gy = height * 0.24;
    const gr = Math.min(width, height) * 0.48;
    const sun = ctx.createRadialGradient(gx, gy, 4, gx, gy, gr);
    sun.addColorStop(0, `rgba(255, 232, 168, ${(0.36 * peakGlow).toFixed(3)})`);
    sun.addColorStop(0.5, `rgba(246, 138, 56, ${(0.14 * peakGlow).toFixed(3)})`);
    sun.addColorStop(1, 'rgba(246, 138, 56, 0)');
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, width, height);
  }

  // Controlled wind streaks along peripheral edges during DROP & TURN (0.45 -> 0.80)
  const rush = p > 0.44 && p < 0.82 ? Math.sin(((p - 0.44) / 0.38) * Math.PI) : 0;
  if (rush > 0.02) {
    const count = Math.max(8, Math.round((isCompact ? 10 : 20) * Math.max(0.45, density)));
    const tilt = p > 0.64 ? (p - 0.64) * 0.65 : 0;
    ctx.globalCompositeOperation = 'screen';
    for (let i = 0; i < count; i += 1) {
      const side = i % 2 === 0 ? 1 : -1;
      const spread = 0.06 + ((i * 0.31) % 0.24);
      const sx = side < 0 ? width * spread : width * (1 - spread);
      const sy = ((i * 0.43 + p * 3.8) % 1) * height;
      const len = 60 + (i % 4) * 44 * rush;
      ctx.strokeStyle = `rgba(255, 236, 198, ${(0.28 * rush).toFixed(3)})`;
      ctx.lineWidth = isCompact ? 1.2 : 1.7;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + side * (22 + tilt * 35), sy + len);
      ctx.stroke();
    }
  }

  ctx.restore();
}

/**
 * Scene 07 — SIGNATURE EXPERIENCE 03: Eagle's Eye Sky Ascent & Horizon Clarity
 */
export function drawEagleEyeSky({
  ctx,
  width,
  height,
  timeMs,
  progress = 0,
  isCompact = false,
  density = 1,
}) {
  const p = clamp01(progress);
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  // High-altitude crisp azure sky lift
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.52);
  skyGrad.addColorStop(0, `rgba(182, 232, 255, ${(lerp(0.08, 0.22, p)).toFixed(3)})`);
  skyGrad.addColorStop(1, 'rgba(182, 232, 255, 0)');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height * 0.52);

  // Soft passing high-altitude cloud wisps scrolling downward as tower ascends
  const wisps = Math.max(3, Math.round((isCompact ? 3 : 6) * Math.max(0.5, density)));
  for (let i = 0; i < wisps; i += 1) {
    const cx = (((i * 0.29 + t * 0.008) % 1) * 1.2 - 0.1) * width;
    const cy = height * (0.14 + (i % 3) * 0.14 + p * 0.22);
    const rx = width * (0.14 + (i % 3) * 0.06);
    const ry = height * 0.05;
    const cg = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    cg.addColorStop(0, `rgba(255, 255, 255, ${(0.14 * (1 - Math.abs(p - 0.5))).toFixed(3)})`);
    cg.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

/**
 * Scene 08 — Bai Trao Horizontal Beach Sunlight Sparkles
 */
export function drawBeachSparkle({
  ctx,
  width,
  height,
  timeMs,
  progress = 0.2,
  isCompact = false,
  density = 1,
}) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const count = Math.max(5, Math.round((isCompact ? 6 : 14) * Math.max(0.45, density)));
  for (let i = 0; i < count; i += 1) {
    const x = (((i * 0.517 - p * 0.28) % 1) + 1) % 1 * width;
    const y = height * (0.52 + ((i * 0.29) % 0.36));
    const a = 0.2 + 0.45 * Math.max(0, Math.sin(t * 1.9 + i * 2.3));
    const r = 10 + (i % 3) * 8;
    const g = ctx.createRadialGradient(x, y, 0.5, x, y, r);
    g.addColorStop(0, `rgba(255, 253, 240, ${a.toFixed(3)})`);
    g.addColorStop(1, 'rgba(0, 184, 181, 0)');
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(1, 0.28);
    ctx.translate(-x, -y);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}
