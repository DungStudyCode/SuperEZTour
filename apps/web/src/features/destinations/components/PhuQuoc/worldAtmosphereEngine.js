/**
 * WEB-PQ-SC05-V3 — THE ISLAND UNIVERSE · Live Atmosphere & Motion Engines
 *
 * Distinct, photorealism-compatible 2D Canvas ambient engines (all driven through
 * `createManagedRafLoop` in React — zero duplicate loops, zero static Three.js imports,
 * zero mobile/LITE effect kill-switches).
 *
 * Reuses SC04 `livingOceanEngine.js` directly for World 07 (Hon Gam Ghi — The Coral Sanctuary)
 * without touching SC04 source files.
 */

import {
  clamp,
  clamp01,
  lerp,
  smoothstep,
  drawLivingOceanFrame,
} from './livingOceanEngine.js';

/**
 * Animated sunlit ocean canvas beneath the real Wikimedia SVG coastline map.
 * Supports continuous `revealProgress` (0..1) so sunlight rises smoothly out of SC04 ocean
 * during the unified Opening -> Living Island Map scroll sequence.
 */
export function drawOceanMapFrame({
  ctx,
  width,
  height,
  timeMs,
  isCompactBudget = false,
  revealProgress = 1,
}) {
  const t = timeMs * 0.001;
  const rp = clamp01(revealProgress);
  const openingMix = 1 - smoothstep(0.08, 0.42, rp);

  // Deep coastal ocean gradient rising from SC04 underwater teal into crisp aerial marine depth
  const bg = ctx.createRadialGradient(
    width * 0.5,
    height * lerp(0.72, 0.46, smoothstep(0, 0.4, rp)),
    Math.min(width, height) * 0.05,
    width * 0.5,
    height * 0.5,
    Math.max(width, height) * 0.78
  );
  bg.addColorStop(0, openingMix > 0.1 ? '#128596' : '#10788b');
  bg.addColorStop(0.32, '#0b566e');
  bg.addColorStop(0.68, '#07324d');
  bg.addColorStop(1, '#041a2d');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft diffused sunlit ocean glow during Opening -> Map reveal (zero hard polygon edges!)
  if (openingMix > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const shaftCount = isCompactBudget ? 3 : 5;
    for (let i = 0; i < shaftCount; i += 1) {
      const cx = width * (0.2 + (i / Math.max(1, shaftCount - 1)) * 0.6) + Math.sin(t * 0.28 + i) * 24;
      const cy = height * 0.22;
      const r = width * (0.18 + (i % 2) * 0.08);
      const glow = ctx.createRadialGradient(cx, cy, r * 0.05, cx, cy, r);
      glow.addColorStop(0, `rgba(176, 240, 238, ${(0.14 * openingMix).toFixed(3)})`);
      glow.addColorStop(0.55, `rgba(101, 201, 195, ${(0.06 * openingMix).toFixed(3)})`);
      glow.addColorStop(1, 'rgba(101, 201, 195, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(0.55, 2.8);
      ctx.translate(-cx, -cy);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // Subtle bathymetric shallow halo around center island footprint
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const reefHalo = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.04,
    width * 0.5,
    height * 0.5,
    Math.min(width, height) * 0.38
  );
  reefHalo.addColorStop(0, `rgba(101, 201, 195, ${(0.22 * (0.35 + 0.65 * rp)).toFixed(3)})`);
  reefHalo.addColorStop(0.6, 'rgba(8, 127, 140, 0.08)');
  reefHalo.addColorStop(1, 'rgba(8, 127, 140, 0)');
  ctx.fillStyle = reefHalo;
  ctx.fillRect(0, 0, width, height);
  ctx.restore();

  // Subtle bathymetric swell bands drifting gently across the gulf
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const bandCount = isCompactBudget ? 6 : 11;
  for (let i = 0; i < bandCount; i += 1) {
    const baseY = ((i + 0.5) / bandCount) * height;
    const driftY = Math.sin(t * 0.28 + i * 1.1) * 10;
    const amp = 7 + (i % 3) * 4;
    ctx.beginPath();
    for (let x = -20; x <= width + 20; x += isCompactBudget ? 48 : 30) {
      const y =
        baseY +
        driftY +
        Math.sin(x * 0.0075 + t * 0.42 + i * 0.9) * amp +
        Math.cos(x * 0.004 - t * 0.24 + i * 1.7) * (amp * 0.55);
      if (x === -20) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(143, 228, 226, ${(0.045 + (i % 2) * 0.025).toFixed(3)})`;
    ctx.lineWidth = i % 3 === 0 ? 1.6 : 1.0;
    ctx.stroke();
  }
  ctx.restore();

  // Gentle drifting sunlit glints over water
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const glintCount = isCompactBudget ? 18 : 36;
  for (let i = 0; i < glintCount; i += 1) {
    const seed = (i * 0.61803398875) % 1;
    const seed2 = ((i * 0.381966 + 0.17) % 1);
    const gx = width * (0.04 + ((seed + t * 0.006 * (i % 2 === 0 ? 1 : -0.7) + 1) % 0.92));
    const gy = height * (0.05 + seed2 * 0.9);
    const pulse = Math.max(0, Math.sin(t * 1.45 + i * 2.17)) ** 4;
    if (pulse < 0.12) continue;
    ctx.fillStyle = `rgba(255, 248, 225, ${(0.28 * pulse).toFixed(3)})`;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 3.2 + (i % 4) * 2.2, 0.95, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Very soft drifting cloud shadows across open sea
  ctx.save();
  const cloudCount = isCompactBudget ? 2 : 3;
  for (let i = 0; i < cloudCount; i += 1) {
    const span = width + 420;
    const cx = ((t * (12 + i * 5) + i * (span / cloudCount)) % span) - 210;
    const cy = height * (0.22 + i * 0.28);
    const rx = 180 + i * 45;
    const ry = 76 + i * 18;
    const cloud = ctx.createRadialGradient(cx, cy, 10, cx, cy, rx);
    cloud.addColorStop(0, 'rgba(3, 18, 32, 0.22)');
    cloud.addColorStop(1, 'rgba(3, 18, 32, 0)');
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = cloud;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawSoftMotes(ctx, width, height, t, count, color, speedY, speedX = 6, maxR = 2.6) {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i += 1) {
    const sx = (i * 0.754877) % 1;
    const sy = (i * 0.56984) % 1;
    const x = ((sx * width + Math.sin(t * 0.6 + i * 1.7) * speedX * 3 + width) % width);
    const y = ((sy * height + t * speedY * (0.65 + (i % 3) * 0.25) + height * 10) % height);
    const pulse = 0.45 + 0.55 * Math.sin(t * 1.6 + i * 2.3);
    const r = 1.0 + (i % 4) * (maxR / 4);
    ctx.fillStyle = color(pulse);
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHorizonMist(ctx, width, height, t, yFrac, thickness, alpha, tint = '245, 239, 225') {
  ctx.save();
  for (let i = 0; i < 3; i += 1) {
    const cx = width * (0.18 + i * 0.34) + Math.sin(t * (0.18 + i * 0.05) + i * 2) * width * 0.08;
    const cy = height * yFrac + Math.cos(t * 0.22 + i) * 10;
    const rx = width * (0.34 + (i % 2) * 0.12);
    const ry = height * thickness;
    const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
    grad.addColorStop(0, `rgba(${tint}, ${alpha})`);
    grad.addColorStop(1, `rgba(${tint}, 0)`);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, ry / rx);
    ctx.translate(-cx, -cy);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/**
 * Draws the live signature visual choreography for each of the 8 Phu Quoc worlds.
 */
export function drawWorldAtmosphereFrame({
  worldId,
  ctx,
  width,
  height,
  timeMs,
  progress = 0.35,
  isCompactBudget = false,
  memorialMode = false,
  fishSheets = null,
  fishSim = null,
  ripples = [],
}) {
  const t = timeMs * 0.001;
  const p = clamp01(progress);

  // Strict respectful stillness for Nha tu Phu Quoc memorial view
  if (worldId === 'nam-dao' && memorialMode) {
    ctx.clearRect(0, 0, width, height);
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, 'rgba(18, 22, 28, 0.42)');
    grad.addColorStop(0.55, 'rgba(20, 22, 25, 0.28)');
    grad.addColorStop(1, 'rgba(12, 16, 22, 0.62)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);
    return;
  }

  // World 07 — Hon Gam Ghi: reuse SC04 Living Ocean engine verbatim!
  if (worldId === 'hon-gam-ghi') {
    const diveProgress = lerp(0.1, 0.86, p);
    drawLivingOceanFrame({
      ctx,
      width,
      height,
      timeMs,
      progress: diveProgress,
      isCompactBudget,
      fishSheets,
      fishSim,
      ripples,
    });
    return;
  }

  ctx.clearRect(0, 0, width, height);

  if (worldId === 'bac-dao') {
    // Forest mist drifting -> blue-hour lantern illumination & water reflections
    const nightMix = smoothstep(0.25, 0.85, p);
    drawHorizonMist(ctx, width, height, t, 0.68, 0.14, (0.14 * (1 - nightMix * 0.4)).toFixed(3), '215, 236, 228');

    // Evening warm water reflection streaks rising with journey progress
    if (nightMix > 0.05) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const count = isCompactBudget ? 9 : 18;
      for (let i = 0; i < count; i += 1) {
        const rx = width * (0.08 + ((i * 0.173) % 0.84));
        const ry = height * (0.62 + ((i * 0.29) % 0.3));
        const w = 14 + (i % 4) * 10 + Math.sin(t * 2.1 + i) * 5;
        const glow = ctx.createRadialGradient(rx, ry, 1, rx, ry, w);
        glow.addColorStop(0, `rgba(255, 208, 128, ${(0.28 * nightMix).toFixed(3)})`);
        glow.addColorStop(1, 'rgba(255, 190, 95, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.ellipse(rx, ry, w, 3.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // Soft firefly / golden canopy motes
    drawSoftMotes(
      ctx,
      width,
      height,
      t,
      isCompactBudget ? 12 : 24,
      (pulse) => `rgba(244, 212, 138, ${(0.18 + 0.24 * pulse * (0.4 + 0.6 * nightMix)).toFixed(3)})`,
      -10,
      7,
      3.0
    );
    return;
  }

  if (worldId === 'trung-tam-tay') {
    // Sunset coastline -> night market amber glow & gentle culinary steam wisps
    const glow = ctx.createRadialGradient(
      width * 0.52,
      height * 0.44,
      20,
      width * 0.52,
      height * 0.44,
      width * 0.56
    );
    glow.addColorStop(0, `rgba(242, 174, 102, ${(0.18 + p * 0.12).toFixed(3)})`);
    glow.addColorStop(1, 'rgba(242, 174, 102, 0)');
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();

    // Warm night-market lantern bokeh drifting along bottom horizon
    drawSoftMotes(
      ctx,
      width,
      height,
      t,
      isCompactBudget ? 10 : 20,
      (pulse) => `rgba(255, 194, 114, ${(0.16 * pulse + 0.08).toFixed(3)})`,
      -6,
      5,
      6.5
    );

    // Subtle rising culinary steam wisps
    drawHorizonMist(ctx, width, height, t * 1.4, 0.78, 0.12, '0.11', '255, 240, 222');
    return;
  }

  if (worldId === 'dong-dao') {
    // Gliding calm sea surface + morning mist + gentle mountain parallax silhouette
    drawHorizonMist(ctx, width, height, t * 0.75, 0.48, 0.16, '0.16', '224, 240, 238');

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const lineCount = isCompactBudget ? 7 : 13;
    for (let i = 0; i < lineCount; i += 1) {
      const y = height * (0.58 + (i / lineCount) * 0.36);
      ctx.beginPath();
      for (let x = 0; x <= width; x += isCompactBudget ? 44 : 26) {
        const wy = y + Math.sin(x * 0.011 + t * 0.9 + i * 1.2) * (2.5 + (i % 3));
        if (x === 0) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.strokeStyle = `rgba(208, 240, 238, ${(0.08 + (i % 3) * 0.03).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
    ctx.restore();

    // Distant calm wooden fishing boat silhouette gently bobbing on morning tide
    const boatX = width * (0.24 + p * 0.42);
    const boatY = height * 0.64 + Math.sin(t * 1.4) * 3.5;
    ctx.save();
    ctx.translate(boatX, boatY);
    ctx.rotate(Math.sin(t * 1.2) * 0.025);
    ctx.fillStyle = 'rgba(12, 34, 48, 0.48)';
    ctx.beginPath();
    ctx.moveTo(-26, 0);
    ctx.quadraticCurveTo(0, 10, 28, 0);
    ctx.lineTo(22, -4);
    ctx.lineTo(-22, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillRect(-6, -12, 12, 8);
    ctx.fillRect(-1, -24, 1.8, 12);
    ctx.restore();
    return;
  }

  if (worldId === 'nam-dao') {
    // Day beach -> golden-hour sun shafts -> evening show shimmer
    const golden = smoothstep(0.15, 0.72, p);
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rays = isCompactBudget ? 3 : 5;
    for (let i = 0; i < rays; i += 1) {
      const topX = width * (0.58 + i * 0.08) + Math.sin(t * 0.3 + i) * 18;
      const spread = (i - 1.5) * width * 0.14;
      const g = ctx.createLinearGradient(topX, 0, topX + spread, height * 0.85);
      g.addColorStop(0, `rgba(255, 224, 158, ${(0.12 + golden * 0.08).toFixed(3)})`);
      g.addColorStop(1, 'rgba(255, 210, 130, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(topX - 18, 0);
      ctx.lineTo(topX + 18, 0);
      ctx.lineTo(topX + spread + 90, height * 0.88);
      ctx.lineTo(topX + spread - 90, height * 0.88);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    drawSoftMotes(
      ctx,
      width,
      height,
      t,
      isCompactBudget ? 12 : 24,
      (pulse) => `rgba(255, 225, 166, ${(0.22 * pulse).toFixed(3)})`,
      -4,
      8,
      3.4
    );
    return;
  }

  if (worldId === 'hon-thom') {
    // REFERENCE WORLD: Continuous cable-car cabin journey over moving turquoise sea & islands!
    // 1. Subtle distant turquoise ocean swells below horizon
    const horizonY = height * 0.56;
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const swells = isCompactBudget ? 7 : 12;
    for (let i = 0; i < swells; i += 1) {
      const frac = i / swells;
      const sy = horizonY + frac * (height - horizonY);
      const speed = (0.7 + frac * 1.4) * (0.4 + p * 0.8);
      ctx.beginPath();
      for (let x = -10; x <= width + 10; x += isCompactBudget ? 44 : 26) {
        const y =
          sy +
          Math.sin(x * 0.008 - t * speed + i * 1.1) * (2.5 + frac * 6) +
          Math.cos(x * 0.015 + t * 0.7 + i) * 1.6;
        if (x === -10) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(195, 245, 240, ${(0.07 + frac * 0.14).toFixed(3)})`;
      ctx.lineWidth = 1.0 + frac * 1.1;
      ctx.stroke();
    }
    ctx.restore();

    // 2. Parallax distant islet silhouettes sliding opposite cabin travel
    const islandShift = p * width * 0.14;
    ctx.save();
    ctx.fillStyle = 'rgba(11, 56, 70, 0.28)';
    ctx.beginPath();
    ctx.moveTo(width * 0.08 - islandShift, horizonY + 8);
    ctx.quadraticCurveTo(width * 0.18 - islandShift, horizonY - 26, width * 0.30 - islandShift, horizonY + 8);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(9, 44, 58, 0.32)';
    ctx.beginPath();
    ctx.moveTo(width * 0.70 - islandShift * 0.65, horizonY + 10);
    ctx.quadraticCurveTo(width * 0.82 - islandShift * 0.65, horizonY - 34, width * 0.96 - islandShift * 0.65, horizonY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // 3. Catenary steel cable line soaring cleanly above the headline from An Thoi tower toward Hon Thom
    const p0x = -width * 0.02;
    const p0y = height * 0.14;
    const p1x = width * 0.54;
    const p1y = height * 0.24;
    const p2x = width * 1.02;
    const p2y = height * 0.18;

    const evalCable = (u) => {
      const inv = 1 - u;
      const x = inv * inv * p0x + 2 * inv * u * p1x + u * u * p2x;
      const y = inv * inv * p0y + 2 * inv * u * p1y + u * u * p2y;
      return { x, y };
    };

    ctx.save();
    ctx.strokeStyle = 'rgba(245, 239, 225, 0.56)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.quadraticCurveTo(p1x, p1y, p2x, p2y);
    ctx.stroke();

    // Parallel return haul cable
    ctx.strokeStyle = 'rgba(245, 239, 225, 0.28)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(p0x, p0y - 7);
    ctx.quadraticCurveTo(p1x, p1y - 6, p2x, p2y - 7);
    ctx.stroke();

    // Moving Hero Cable Car Cabin riding directly on the catenary curve!
    const cabinU = clamp(0.14 + p * 0.72, 0.08, 0.92);
    const pt = evalCable(cabinU);
    const sway = Math.sin(t * 1.65) * 0.045;

    ctx.translate(pt.x, pt.y);
    ctx.rotate(sway);

    // Hanger grip & arm
    ctx.strokeStyle = '#e7ad68';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.lineTo(0, 18);
    ctx.stroke();
    ctx.fillStyle = '#0f283f';
    ctx.fillRect(-7, -6, 14, 7);

    // Gondola body (luxury cream + navy + gold trim + panoramic glass!)
    const gw = isCompactBudget ? 44 : 58;
    const gh = isCompactBudget ? 30 : 38;
    ctx.fillStyle = 'rgba(9, 28, 44, 0.88)';
    ctx.strokeStyle = '#e7ad68';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-gw / 2, 18, gw, gh, 9);
    ctx.fill();
    ctx.stroke();

    // Panoramic tinted windows glowing with sunlit sky
    const winGrad = ctx.createLinearGradient(0, 22, 0, 18 + gh - 8);
    winGrad.addColorStop(0, 'rgba(176, 238, 240, 0.78)');
    winGrad.addColorStop(1, 'rgba(32, 118, 134, 0.56)');
    ctx.fillStyle = winGrad;
    ctx.beginPath();
    ctx.roundRect(-gw / 2 + 5, 23, gw - 10, gh - 14, 5);
    ctx.fill();

    // Window pillar
    ctx.fillStyle = 'rgba(9, 28, 44, 0.7)';
    ctx.fillRect(-1, 23, 2, gh - 14);
    ctx.restore();

    // Soft sea-breeze sunlight sparkles
    drawSoftMotes(
      ctx,
      width,
      height,
      t,
      isCompactBudget ? 10 : 18,
      (pulse) => `rgba(255, 249, 230, ${(0.22 * pulse).toFixed(3)})`,
      2,
      14,
      2.4
    );
    return;
  }

  if (worldId === 'hon-mong-tay') {
    // Speedboat approach V-wake expanding across turquoise water + subtle palm shadow fronds
    const originX = width * 0.5;
    const originY = height * lerp(0.92, 0.62, p);

    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const wakeLines = isCompactBudget ? 5 : 9;
    for (let i = 0; i < wakeLines; i += 1) {
      const wavePhase = ((t * 0.85 + i / wakeLines) % 1);
      const spreadX = (0.14 + wavePhase * 0.44) * width;
      const dropY = wavePhase * height * 0.36;
      const alpha = (1 - wavePhase) * 0.32;
      ctx.strokeStyle = `rgba(235, 252, 250, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 2.0 + wavePhase * 3.5;

      // Left V-wake
      ctx.beginPath();
      ctx.moveTo(originX - 8, originY);
      ctx.quadraticCurveTo(originX - spreadX * 0.55, originY + dropY * 0.45, originX - spreadX, originY + dropY);
      ctx.stroke();

      // Right V-wake
      ctx.beginPath();
      ctx.moveTo(originX + 8, originY);
      ctx.quadraticCurveTo(originX + spreadX * 0.55, originY + dropY * 0.45, originX + spreadX, originY + dropY);
      ctx.stroke();
    }

    // Center white foam glint right at bow approach
    const bowGlow = ctx.createRadialGradient(originX, originY, 2, originX, originY, 34);
    bowGlow.addColorStop(0, 'rgba(255, 255, 255, 0.58)');
    bowGlow.addColorStop(1, 'rgba(200, 248, 244, 0)');
    ctx.fillStyle = bowGlow;
    ctx.beginPath();
    ctx.ellipse(originX, originY + 4, 34, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    drawSoftMotes(
      ctx,
      width,
      height,
      t,
      isCompactBudget ? 10 : 18,
      (pulse) => `rgba(220, 252, 248, ${(0.24 * pulse).toFixed(3)})`,
      3,
      9,
      2.6
    );
    return;
  }

  // World 08 — Hon May Rut: Slow Paradise (rhythmic waves, warm sunlight motes, gentle palm sway shadow)
  const tideIn = (Math.sin(t * 0.65) + 1) * 0.5;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 3; i += 1) {
    const waveY = height * (0.68 + i * 0.085) - tideIn * 22 + Math.sin(t * 0.9 + i * 1.4) * 5;
    ctx.beginPath();
    for (let x = 0; x <= width; x += isCompactBudget ? 40 : 24) {
      const y = waveY + Math.sin(x * 0.009 + t * 0.8 + i) * 7;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(240, 250, 246, ${(0.26 - i * 0.06).toFixed(3)})`;
    ctx.lineWidth = 2.6 - i * 0.5;
    ctx.stroke();
  }
  ctx.restore();

  // Gentle hammock-breeze golden light motes
  drawSoftMotes(
    ctx,
    width,
    height,
    t * 0.7,
    isCompactBudget ? 10 : 18,
    (pulse) => `rgba(255, 224, 168, ${(0.18 + 0.2 * pulse).toFixed(3)})`,
    -2.5,
    10,
    3.2
  );
}
