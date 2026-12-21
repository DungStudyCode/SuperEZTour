/**
 * WEB-PQ-SC05-WORLD01 — Dedicated 2D Canvas Signature Engines for North Island
 *
 * Each chapter gets its OWN genuinely distinct atmospheric/lighting simulation
 * (all driven by `createManagedRafLoop` — 0/sec offscreen, zero static Three.js,
 * zero mobile/LITE kill-switches, respects `prefers-reduced-motion`).
 */

const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const lerp = (a, b, t) => a + (b - a) * t;
const smoothstep = (e0, e1, x) => {
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
};

function drawMotes(ctx, w, h, t, count, colorFn, driftX, driftY, maxR) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i += 1) {
    const sx = (i * 0.754877) % 1;
    const sy = (i * 0.56984) % 1;
    const x = (sx * w + Math.sin(t * 0.55 + i * 1.9) * driftX * 2.4 + w) % w;
    const y = (sy * h + t * driftY * (0.6 + (i % 3) * 0.25) + h * 10) % h;
    const pulse = 0.4 + 0.6 * Math.sin(t * 1.45 + i * 2.2);
    const r = 1 + (i % 4) * (maxR / 4);
    ctx.fillStyle = colorFn(pulse, i);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** CH01 — Into the Wild (Phu Quoc National Park): diffused golden canopy sun rays + floating pollen + forest mist */
export function drawForestAtmosphere({ ctx, width, height, timeMs, progress = 0.3, isCompact = false }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);

  // Soft diffused diagonal forest sunlight rays
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rays = isCompact ? 3 : 5;
  for (let i = 0; i < rays; i += 1) {
    const cx = width * (0.22 + i * 0.145) + Math.sin(t * 0.26 + i * 1.2) * 20;
    const r = width * (0.14 + (i % 2) * 0.06);
    const grad = ctx.createRadialGradient(cx, height * 0.14, 6, cx, height * 0.14, r);
    grad.addColorStop(0, `rgba(248, 232, 178, ${(0.18 - progress * 0.04).toFixed(3)})`);
    grad.addColorStop(0.55, 'rgba(218, 236, 188, 0.07)');
    grad.addColorStop(1, 'rgba(218, 236, 188, 0)');
    ctx.save();
    ctx.translate(cx, height * 0.14);
    ctx.scale(0.5, 3.0);
    ctx.translate(-cx, -height * 0.14);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, height * 0.14, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Gentle lower forest canopy mist receding as camera pushes in
  const mistAlpha = lerp(0.24, 0.07, clamp01(progress));
  for (let i = 0; i < 3; i += 1) {
    const cx = width * (0.2 + i * 0.3) + Math.sin(t * 0.22 + i) * 32;
    const cy = height * (0.78 - i * 0.06);
    const rx = width * 0.34;
    const grad = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
    grad.addColorStop(0, `rgba(216, 236, 224, ${mistAlpha.toFixed(3)})`);
    grad.addColorStop(1, 'rgba(216, 236, 224, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, 0.34);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Sunlit pollen motes
  drawMotes(
    ctx,
    width,
    height,
    t,
    isCompact ? 12 : 24,
    (pulse) => `rgba(255, 240, 192, ${(0.22 + 0.26 * pulse).toFixed(3)})`,
    11,
    -5,
    2.6
  );
}

/** CH02 — Wildlife Adventure (Safari): warm morning savanna golden dust + drifting mist */
export function drawSafariAtmosphere({ ctx, width, height, timeMs, isCompact = false }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);

  const sun = ctx.createRadialGradient(
    width * 0.78,
    height * 0.18,
    10,
    width * 0.78,
    height * 0.18,
    width * 0.48
  );
  sun.addColorStop(0, 'rgba(255, 228, 168, 0.24)');
  sun.addColorStop(0.55, 'rgba(244, 198, 122, 0.07)');
  sun.addColorStop(1, 'rgba(244, 198, 122, 0)');
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  drawMotes(
    ctx,
    width,
    height,
    t,
    isCompact ? 12 : 26,
    (pulse) => `rgba(255, 228, 166, ${(0.18 + 0.24 * pulse).toFixed(3)})`,
    16,
    -3.5,
    2.8
  );
}

/** CH03 — World of Wonders (VinWonders): sunlit sky shimmer + delicate golden castle motes */
export function drawWondersAtmosphere({ ctx, width, height, timeMs, isCompact = false }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);

  drawMotes(
    ctx,
    width,
    height,
    t,
    isCompact ? 14 : 28,
    (pulse, idx) =>
      idx % 3 === 0
        ? `rgba(255, 246, 214, ${(0.28 + 0.34 * pulse).toFixed(3)})`
        : `rgba(176, 236, 244, ${(0.18 + 0.22 * pulse).toFixed(3)})`,
    14,
    -6.5,
    3.2
  );
}

/**
 * CH04 — Grand World: TRUE 4-PHASE CONTINUOUS DAY -> GOLDEN HOUR -> TWILIGHT -> NIGHT ILLUMINATION
 * Rendered over the EXACT SAME photograph/composition — zero mismatched crossfades!
 */
export function drawGrandWorldLighting({ ctx, width, height, timeMs, progress = 0, isCompact = false }) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);

  const golden = smoothstep(0.18, 0.42, p) * (1 - smoothstep(0.62, 0.85, p) * 0.72);
  const twilight = smoothstep(0.45, 0.72, p);
  const night = smoothstep(0.68, 0.96, p);

  // 1. Sky & atmospheric color shift (Day -> Golden -> Blue Hour -> Night)
  if (golden > 0.02) {
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, `rgba(245, 168, 86, ${(0.24 * golden).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(232, 134, 68, ${(0.12 * golden).toFixed(3)})`);
    g.addColorStop(1, 'rgba(20, 28, 44, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  if (twilight > 0.02) {
    const sky = ctx.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, `rgba(14, 28, 66, ${(0.56 * twilight + 0.18 * night).toFixed(3)})`);
    sky.addColorStop(0.55, `rgba(18, 36, 72, ${(0.34 * twilight + 0.2 * night).toFixed(3)})`);
    sky.addColorStop(1, `rgba(8, 16, 36, ${(0.42 * twilight + 0.22 * night).toFixed(3)})`);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, width, height);
  }

  // 2. Architectural & canal-bank lanterns igniting sequentially from twilight -> night
  const lampPower = smoothstep(0.48, 0.9, p);
  if (lampPower > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lamps = [
      [0.14, 0.56, 38], [0.22, 0.52, 42], [0.31, 0.58, 36],
      [0.41, 0.54, 48], [0.50, 0.49, 52], [0.59, 0.55, 44],
      [0.68, 0.51, 46], [0.77, 0.57, 40], [0.86, 0.53, 42],
    ];
    lamps.forEach(([fx, fy, rad], i) => {
      const flicker = 0.88 + 0.12 * Math.sin(t * 2.2 + i * 1.7);
      const lx = width * fx;
      const ly = height * fy;
      const r = rad * (isCompact ? 0.72 : 1.05);
      const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, r);
      glow.addColorStop(0, `rgba(255, 224, 148, ${(0.62 * lampPower * flicker).toFixed(3)})`);
      glow.addColorStop(0.45, `rgba(255, 178, 86, ${(0.28 * lampPower * flicker).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(255, 152, 54, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(lx, ly, r, 0, Math.PI * 2);
      ctx.fill();

      // Liquid-gold animated reflection rippling vertically down into the canal water
      const ry = height * 0.78 + Math.sin(t * 1.6 + i) * 4;
      const refl = ctx.createRadialGradient(lx + Math.sin(t * 2 + i) * 3, ry, 1, lx, ry, r * 0.9);
      refl.addColorStop(0, `rgba(255, 206, 122, ${(0.38 * lampPower * flicker).toFixed(3)})`);
      refl.addColorStop(1, 'rgba(255, 180, 90, 0)');
      ctx.save();
      ctx.translate(lx, ry);
      ctx.scale(0.55, 1.5);
      ctx.translate(-lx, -ry);
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.arc(lx, ry, r * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
    ctx.restore();
  }

  // Subtle moving canal water shimmer in all phases
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const count = isCompact ? 6 : 12;
  for (let i = 0; i < count; i += 1) {
    const wy = height * (0.68 + (i / count) * 0.28);
    ctx.beginPath();
    for (let x = 0; x <= width; x += isCompact ? 48 : 30) {
      const y = wy + Math.sin(x * 0.012 + t * 1.1 + i) * 2.4;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle =
      lampPower > 0.35
        ? `rgba(255, 222, 166, ${(0.06 + lampPower * 0.08).toFixed(3)})`
        : 'rgba(196, 240, 242, 0.09)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
  ctx.restore();
}

/** CH05 — Coastal Escape (Rach Vem & Ganh Dau): natural shallow water caustics & gentle glints */
export function drawCoastalWaterAtmosphere({ ctx, width, height, timeMs, isCompact = false }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const waves = isCompact ? 7 : 13;
  for (let i = 0; i < waves; i += 1) {
    const baseY = height * (0.56 + (i / waves) * 0.42);
    ctx.beginPath();
    for (let x = 0; x <= width; x += isCompact ? 44 : 26) {
      const y =
        baseY +
        Math.sin(x * 0.009 + t * 0.9 + i * 1.1) * 3.5 +
        Math.cos(x * 0.018 - t * 0.65 + i) * 1.8;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(194, 248, 244, ${(0.08 + (i % 3) * 0.035).toFixed(3)})`;
    ctx.lineWidth = 1.25;
    ctx.stroke();
  }

  // Soft sunlit water sparkles
  const glints = isCompact ? 10 : 22;
  for (let i = 0; i < glints; i += 1) {
    const gx = width * (0.05 + ((i * 0.317) % 0.9));
    const gy = height * (0.58 + ((i * 0.213) % 0.36));
    const pulse = Math.max(0, Math.sin(t * 2.2 + i * 1.8)) ** 4;
    if (pulse < 0.1) continue;
    ctx.fillStyle = `rgba(255, 253, 245, ${(0.34 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 4 + (i % 3) * 2.2, 1.1, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** CH06 — Taste of Northern Island: subtle warm curling steam & coastal evening lantern bokeh */
export function drawCulinarySteamAtmosphere({ ctx, width, height, timeMs, isCompact = false }) {
  const t = timeMs * 0.001;
  ctx.clearRect(0, 0, width, height);

  // Subtle upward curling steam wisps
  for (let i = 0; i < (isCompact ? 3 : 5); i += 1) {
    const phase = (t * 0.18 + i / 5) % 1;
    const cx = width * (0.25 + i * 0.13) + Math.sin(t * 0.8 + i * 2.1) * 18;
    const cy = height * (0.85 - phase * 0.42);
    const r = 42 + phase * 68;
    const alpha = Math.sin(phase * Math.PI) * 0.11;
    const g = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
    g.addColorStop(0, `rgba(255, 246, 232, ${alpha.toFixed(3)})`);
    g.addColorStop(1, 'rgba(255, 246, 232, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  drawMotes(
    ctx,
    width,
    height,
    t,
    isCompact ? 8 : 16,
    (pulse) => `rgba(255, 206, 128, ${(0.14 + 0.18 * pulse).toFixed(3)})`,
    6,
    -4.5,
    4.8
  );
}

/**
 * VINWONDERS — 6-Realm Continuous Scroll Signature Engine (0..1)
 *  0.00–0.18: Fantasy Gateway (warm sunlit castle aura)
 *  0.18–0.36: Adventure World (controlled kinetic rail speed arcs)
 *  0.36–0.54: Water World (splash crest sweep & turquoise caustics)
 *  0.54–0.70: Ocean Palace (underwater refraction rays & gentle bubbles)
 *  0.70–0.85: Fairy Tale World (soft golden-pastel sparkles)
 *  0.85–1.00: Spectacular Finale (evening illumination + fountain light arcs)
 */
export function drawVinWondersJourneyFrame({ ctx, width, height, timeMs, progress = 0, isCompact = false }) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);
  ctx.clearRect(0, 0, width, height);

  // 1. Adventure World kinetic trail arcs (18–36%)
  const thrill = smoothstep(0.16, 0.24, p) * (1 - smoothstep(0.32, 0.40, p));
  if (thrill > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const localU = clamp01((p - 0.18) / 0.18);
    const arcs = isCompact ? 3 : 6;
    for (let i = 0; i < arcs; i += 1) {
      const y0 = height * (0.28 + i * 0.09);
      const shift = (localU * 1.4 - 0.2) * width;
      const g = ctx.createLinearGradient(shift - 180, y0, shift + 160, y0 - 48);
      g.addColorStop(0, 'rgba(255, 224, 148, 0)');
      g.addColorStop(0.55, `rgba(255, 224, 148, ${(0.28 * thrill).toFixed(3)})`);
      g.addColorStop(1, 'rgba(130, 232, 240, 0)');
      ctx.strokeStyle = g;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(0, y0 + Math.sin(t * 2 + i) * 8);
      ctx.quadraticCurveTo(width * 0.5, y0 - 65 + localU * 40, width, y0 - 18);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 2. Water World splash crest wave (36–54%)
  const water = smoothstep(0.34, 0.42, p) * (1 - smoothstep(0.54, 0.62, p));
  if (water > 0.02) {
    ctx.save();
    const waveY = lerp(height * 0.92, height * 0.36, clamp01((p - 0.34) / 0.16));
    const grad = ctx.createLinearGradient(0, waveY - 40, 0, height);
    grad.addColorStop(0, `rgba(176, 244, 242, ${(0.34 * water).toFixed(3)})`);
    grad.addColorStop(0.28, `rgba(24, 168, 184, ${(0.28 * water).toFixed(3)})`);
    grad.addColorStop(1, `rgba(8, 86, 118, ${(0.36 * water).toFixed(3)})`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, height);
    for (let x = 0; x <= width; x += isCompact ? 38 : 22) {
      const y = waveY + Math.sin(x * 0.012 + t * 2.4) * 14 + Math.cos(x * 0.025 - t * 1.8) * 6;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fill();

    // Splash spray droplets along crest
    ctx.fillStyle = `rgba(240, 255, 254, ${(0.58 * water).toFixed(3)})`;
    const drops = isCompact ? 12 : 24;
    for (let i = 0; i < drops; i += 1) {
      const dx = ((i * 0.273 + t * 0.06) % 1) * width;
      const dy = waveY - 8 - Math.abs(Math.sin(t * 3 + i * 1.7)) * 34;
      ctx.beginPath();
      ctx.arc(dx, dy, 1.4 + (i % 3) * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Ocean Palace underwater rays & bubbles (54–70%)
  const ocean = smoothstep(0.52, 0.59, p) * (1 - smoothstep(0.68, 0.75, p));
  if (ocean > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(6, 54, 88, ${(0.44 * ocean).toFixed(3)})`;
    ctx.fillRect(0, 0, width, height);
    ctx.globalCompositeOperation = 'screen';
    const rays = isCompact ? 3 : 5;
    for (let i = 0; i < rays; i += 1) {
      const topX = width * (0.2 + i * 0.15) + Math.sin(t * 0.4 + i) * 20;
      const g = ctx.createLinearGradient(topX, 0, topX + (i - 2) * 35, height * 0.9);
      g.addColorStop(0, `rgba(148, 232, 245, ${(0.22 * ocean).toFixed(3)})`);
      g.addColorStop(1, 'rgba(148, 232, 245, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(topX - 24, 0);
      ctx.lineTo(topX + 24, 0);
      ctx.lineTo(topX + 95 + (i - 2) * 28, height);
      ctx.lineTo(topX - 95 + (i - 2) * 28, height);
      ctx.closePath();
      ctx.fill();
    }
    // Delicate rising bubbles
    const bubbles = isCompact ? 10 : 20;
    for (let i = 0; i < bubbles; i += 1) {
      const bx = width * (((i * 0.371) % 0.9) + 0.05) + Math.sin(t * 1.4 + i) * 10;
      const by = height * (1 - ((t * 0.14 + i * 0.19) % 1));
      ctx.strokeStyle = `rgba(210, 248, 255, ${(0.44 * ocean).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(bx, by, 2.2 + (i % 4) * 1.8, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 4. Fairy Tale warm glow (70–85%) + Spectacular Finale evening lights (85–100%)
  const fairy = smoothstep(0.68, 0.76, p) * (1 - smoothstep(0.84, 0.90, p));
  const finale = smoothstep(0.82, 0.92, p);
  if (finale > 0.02) {
    const dusk = ctx.createLinearGradient(0, 0, 0, height);
    dusk.addColorStop(0, `rgba(10, 22, 54, ${(0.56 * finale).toFixed(3)})`);
    dusk.addColorStop(1, `rgba(8, 18, 42, ${(0.34 * finale).toFixed(3)})`);
    ctx.fillStyle = dusk;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const bursts = [
      [0.32, 0.28, '#f7cf86'],
      [0.52, 0.22, '#8ee8f2'],
      [0.70, 0.30, '#f4b878'],
    ];
    bursts.forEach(([fx, fy, col], i) => {
      const pulse = 0.65 + 0.35 * Math.sin(t * 2.1 + i * 2.0);
      const r = (isCompact ? 62 : 98) * pulse;
      const g = ctx.createRadialGradient(width * fx, height * fy, 2, width * fx, height * fy, r);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(255, 220, 150, 0)');
      ctx.globalAlpha = 0.32 * finale;
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(width * fx, height * fy, r, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  // Ambient sparkles across Gateway & Fairy Tale realms
  const sparkleAlpha = Math.max(0.28 * (1 - smoothstep(0.16, 0.24, p)), 0.55 * fairy, 0.72 * finale);
  if (sparkleAlpha > 0.04) {
    drawMotes(
      ctx,
      width,
      height,
      t,
      isCompact ? 12 : 24,
      (pulse, idx) =>
        idx % 2 === 0
          ? `rgba(255, 240, 198, ${(sparkleAlpha * (0.4 + 0.6 * pulse)).toFixed(3)})`
          : `rgba(176, 238, 246, ${(sparkleAlpha * (0.32 + 0.5 * pulse)).toFixed(3)})`,
      12,
      -5,
      3.0
    );
  }
}

/** Gành Dầu sunset ocean progression */
export function drawGanhDauSunsetFrame({ ctx, width, height, timeMs, progress = 0, isCompact = false }) {
  const p = clamp01(progress);
  drawCoastalWaterAtmosphere({ ctx, width, height, timeMs, isCompact });
  const sunset = smoothstep(0.45, 0.96, p);
  if (sunset > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    const g = ctx.createLinearGradient(0, 0, 0, height);
    g.addColorStop(0, `rgba(246, 162, 86, ${(0.38 * sunset).toFixed(3)})`);
    g.addColorStop(0.55, `rgba(232, 134, 72, ${(0.22 * sunset).toFixed(3)})`);
    g.addColorStop(1, 'rgba(18, 28, 44, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }
}
