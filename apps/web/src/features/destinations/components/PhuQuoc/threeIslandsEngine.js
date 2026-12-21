/**
 * WEB-PQ — THREE ISLANDS V2 · Lightweight Canvas 2D Ocean Atmosphere Engine
 * Zero WebGL required — works seamlessly on HIGH / BALANCED / LITE tiers.
 * Driven strictly by scroll progress refs via `createManagedRafLoop` (0 rAF offscreen).
 */

export function drawIslandOceanShimmer(ctx, w, h, t, progress = 0, options = {}) {
  const density = options.density ?? 1;
  ctx.clearRect(0, 0, w, h);

  // Soft sunlit sparkles across turquoise sea
  const count = Math.max(18, Math.round(52 * density));
  ctx.save();
  for (let i = 0; i < count; i += 1) {
    const seed = i * 19.37;
    const x = ((Math.sin(seed) * 0.5 + 0.5) * w + t * (6 + (i % 5) * 2.2) + progress * 48) % w;
    const bandY = h * (0.28 + ((i * 0.6180339) % 0.68));
    const pulse = 0.25 + 0.75 * Math.pow(Math.max(0, Math.sin(t * (1.2 + (i % 4) * 0.35) + seed)), 3);
    const len = 8 + (i % 7) * 5;
    ctx.fillStyle = `rgba(248, 243, 232, ${(pulse * 0.38).toFixed(3)})`;
    ctx.fillRect(x, bandY, len, 1.5);
  }

  // Gentle sweeping turquoise light caustic lines
  ctx.strokeStyle = 'rgba(130, 232, 242, 0.16)';
  ctx.lineWidth = 1.25;
  for (let r = 0; r < 5; r += 1) {
    ctx.beginPath();
    const baseY = h * (0.34 + r * 0.14);
    for (let x = 0; x <= w; x += 28) {
      const y = baseY + Math.sin(x * 0.011 + t * (0.8 + r * 0.18) + progress * 4) * (5 + r * 1.4);
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawCoralLightRays(ctx, w, h, t, progress = 0, options = {}) {
  const density = options.density ?? 1;
  ctx.clearRect(0, 0, w, h);

  const rays = Math.max(4, Math.round(7 * density));
  ctx.save();
  for (let i = 0; i < rays; i += 1) {
    const baseX = (w / (rays + 1)) * (i + 1) + Math.sin(t * 0.45 + i * 1.7 + progress * 3) * 26;
    const topW = 24 + (i % 3) * 14;
    const botW = topW * 3.4;
    const grad = ctx.createLinearGradient(baseX, 0, baseX + 42, h * 0.85);
    grad.addColorStop(0, 'rgba(165, 245, 250, 0.24)');
    grad.addColorStop(0.55, 'rgba(69, 202, 224, 0.09)');
    grad.addColorStop(1, 'rgba(7, 95, 118, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(baseX - topW * 0.5, 0);
    ctx.lineTo(baseX + topW * 0.5, 0);
    ctx.lineTo(baseX + botW * 0.5 + 36, h * 0.88);
    ctx.lineTo(baseX - botW * 0.5 + 36, h * 0.88);
    ctx.closePath();
    ctx.fill();
  }

  // Soft rising micro-bubbles
  const bubbles = Math.max(10, Math.round(24 * density));
  for (let i = 0; i < bubbles; i += 1) {
    const x = ((i * 73.13) % w) + Math.sin(t * 1.1 + i) * 10;
    const y = h - (((t * (16 + (i % 5) * 6) + i * 51) % (h + 24)));
    const r = 1.6 + (i % 4) * 1.1;
    ctx.strokeStyle = 'rgba(220, 250, 255, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawShoreFoamRipples(ctx, w, h, t, progress = 0) {
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  const surge = Math.sin(t * 1.1 + progress * 5) * 12;
  for (let k = 0; k < 3; k += 1) {
    const yBase = h * (0.76 + k * 0.07) + surge * (k + 1) * 0.35;
    ctx.strokeStyle = `rgba(248, 243, 232, ${(0.34 - k * 0.09).toFixed(2)})`;
    ctx.lineWidth = 2.4 - k * 0.5;
    ctx.beginPath();
    for (let x = 0; x <= w; x += 24) {
      const y = yBase + Math.sin(x * 0.015 + t * 1.2 + k * 1.4) * 5.5;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  ctx.restore();
}
