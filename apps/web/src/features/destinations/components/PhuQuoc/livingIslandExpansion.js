/**
 * Super EZ Tour — WEB-PQ-01-REFINE · Seamless Single-Island Expansion Engine
 *
 * ONE ISLAND — ONE CONTINUOUS VISUAL — SEAMLESS EXPANSION.
 *
 *  Overall SC01 Timeline (`0.00 -> 1.00`):
 *   00%–14%: Protected Opening — Through the Palms
 *   14%–24%: Protected Beach Reveal
 *   24%–76%: Island Reveal (`revealT` mapped continuously 0.00 -> 1.00):
 *     - Phase A (00–15% of reveal): Distant Island seated directly on beach sea horizon (`y=0.50`)
 *     - Phase B (15–40% of reveal): Island grows smoothly; beach zooms past around `50% 50%` horizon
 *     - Phase C (40–80% of reveal): Seamless continuous scale & translation on ONE GPU container
 *     - Phase D (80–100% of reveal): Grand Island Reveal decelerates to 1.000 & holds steady before title
 *   76%–100%: Phase E — Existing Signature Welcome (THE PEARL ISLAND, PHU QUOC, Welcome Panel)
 */

export const REVEAL_START_PROGRESS = 0.24;
export const REVEAL_END_PROGRESS = 0.76;
export const CANONICAL_ISLAND_ORIGIN_Y = 0.48;
export const CANONICAL_PANORAMA_HORIZON_Y = 0.24;
export const BEACH_HORIZON_Y = 0.5;

export function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

/**
 * Resolve semantic SC01 phase name from overall scroll progress `0..1`.
 */
export function resolveLivingIslandPhase(progress) {
  const p = clamp01(progress);
  if (p < 0.14) return 'through-palms';
  if (p < REVEAL_START_PROGRESS) return 'beach-reveal';
  if (p >= REVEAL_END_PROGRESS) {
    return p >= 0.86 ? 'signature-welcome' : 'signature-title';
  }
  const revealT = (p - REVEAL_START_PROGRESS) / (REVEAL_END_PROGRESS - REVEAL_START_PROGRESS);
  if (revealT < 0.15) return 'distant-island';
  if (revealT < 0.4) return 'island-approach';
  if (revealT < 0.8) return 'seamless-expansion';
  return 'grand-island-hold';
}

/**
 * Pure deterministic single-island expansion state at any SC01 scroll progress `0..1`.
 */
export function resolveIslandExpansionState(progress) {
  const p = clamp01(progress);
  const revealT = clamp01(
    (p - REVEAL_START_PROGRESS) / (REVEAL_END_PROGRESS - REVEAL_START_PROGRESS)
  );
  const phase = resolveLivingIslandPhase(p);

  // 1. Continuous Island Expansion Curve (`revealT: 0.00 -> 0.86`, then rock-steady 1.000 hold 0.86 -> 1.00)
  const expandT = smootherstep(0.0, 0.86, revealT);
  const islandScale = 0.22 + 0.78 * expandT;

  // Seated directly ON the beach horizon (y=0.50) at scale=0.22:
  // Waterline of cutout sits near y0=0.45 -> 0.48 + (0.45 - 0.48)*0.22 + 0.028 = 0.501 (exact beach horizon!)
  const posEase = smootherstep(0.0, 0.84, revealT);
  const islandXPercent = 9.0 * (1 - posEase);
  const islandYPercent = 2.8 * (1 - posEase);

  // 2. Cutout entrance & organic horizon waterline mask:
  // In Phase A (0–15%), waterline sits flush on beach horizon y=0.50 (zero sky gap, zero sticker overhang),
  // then opens smoothly downward as the beach zooms past and clears (revealT: 0.14 -> 0.42).
  const cutoutOpacity = p < REVEAL_START_PROGRESS ? 0 : smoothstep(0.0, 0.09, revealT);
  const waterlineOpen = smootherstep(0.14, 0.42, revealT);
  const cutoutClipSolidPct = 45 + 57 * waterlineOpen; // 45% -> 102%
  const cutoutClipFadePct = 52 + 56 * waterlineOpen;  // 52% -> 108%

  // Subtle natural atmospheric horizon perspective clearing smoothly to crisp sunlight
  const hazeClear = smoothstep(0.06, 0.48, revealT);
  const islandBrightness = 1.06 - 0.06 * hazeClear;
  const islandSaturate = 0.76 + 0.24 * hazeClear;
  const islandContrast = 0.92 + 0.08 * hazeClear;

  // 3. Horizon-Pinned Beach Departure:
  // Beach zooms gently forward around its own sea horizon (`transform-origin: 50% 50%`, `yPercent: 0`)
  // and dissolves smoothly over `revealT: 0.14 -> 0.36` while backdrop horizon stays pinned at `0.500`!
  // -> ZERO dual horizon during beach departure!
  const beachDepartT = smootherstep(0.14, 0.36, revealT);
  const beachOpacity = 1 - beachDepartT;
  const beachYPercent = 0;
  const beachScaleExtra = 0.2 * beachDepartT;

  // 4. Exact Horizon-Locked Seamless Sky + Ocean Backdrop:
  // Where canonical panorama's horizon (y0=0.24) lands on screen at `(islandScale, islandYPercent)`:
  const panoHorizonOnScreen =
    CANONICAL_ISLAND_ORIGIN_Y +
    (CANONICAL_PANORAMA_HORIZON_Y - CANONICAL_ISLAND_ORIGIN_Y) * islandScale +
    islandYPercent / 100;

  // Stay locked to beach's `0.500` until beach is nearly cleared (`0.32`), then glide smoothly to exact
  // `panoHorizonOnScreen` by `0.56` (strictly BEFORE canonical panorama begins blooming at `0.58`!)
  const horizonLockT = smootherstep(0.3, 0.56, revealT);
  const liveHorizon =
    BEACH_HORIZON_Y * (1 - horizonLockT) + panoHorizonOnScreen * horizonLockT;

  const backdropOpacity = smoothstep(0.1, 0.24, revealT);

  // 5. Full Canonical Island Panorama Seamless Bloom (ZERO rectangular border!):
  // Strictly hidden until `revealT >= 0.58` (when islandScale is already >= 0.78).
  // While `islandScale < 0.992`, elliptical mask radius stays STRICTLY <= 48% (inside element box edges!),
  // then opens cleanly to full unmasked 100% ONLY once `islandScale` locks onto `0.992 -> 1.000` (`0.80 -> 0.87`).
  const panoOpacity = smootherstep(0.58, 0.82, revealT);
  const preLockMaskT = smootherstep(0.58, 0.8, revealT);
  const fullUnlockT = smootherstep(0.8, 0.87, revealT);
  // Radial gradient radii (% of element width/height): stays <= 48% until fullUnlockT > 0!
  const panoMaskOuterPct = 36 + 12 * preLockMaskT + 60 * fullUnlockT; // 36% -> 48% (safe) -> 108% (full at scale=1)
  const panoMaskInnerPct = 18 + 14 * preLockMaskT + 70 * fullUnlockT; // 18% -> 32% (soft) -> 102% (full)

  // Cutout steps back cleanly once canonical panorama is 100% opaque & unmasked (`>= 0.86`)
  const cutoutKeepOpacity = cutoutOpacity * (1 - smoothstep(0.86, 0.91, revealT));

  // Grand Reveal gentle breathing scale during Phase E (86%–100%): 1.000 -> 1.020
  const welcomeBreathT = clamp01((p - 0.86) / 0.14);
  const finalScale = p >= REVEAL_END_PROGRESS ? 1.0 + 0.02 * welcomeBreathT : islandScale;

  return {
    progress: p,
    revealT,
    phase,
    islandScale: Number(finalScale.toFixed(5)),
    islandXPercent: Number(islandXPercent.toFixed(4)),
    islandYPercent: Number(islandYPercent.toFixed(4)),
    cutoutOpacity: Number(cutoutKeepOpacity.toFixed(4)),
    cutoutClipSolidPct: Number(cutoutClipSolidPct.toFixed(2)),
    cutoutClipFadePct: Number(cutoutClipFadePct.toFixed(2)),
    islandBrightness: Number(islandBrightness.toFixed(4)),
    islandSaturate: Number(islandSaturate.toFixed(4)),
    islandContrast: Number(islandContrast.toFixed(4)),
    beachOpacity: Number(beachOpacity.toFixed(4)),
    beachYPercent: Number(beachYPercent.toFixed(3)),
    beachScaleExtra: Number(beachScaleExtra.toFixed(4)),
    backdropOpacity: Number(backdropOpacity.toFixed(4)),
    liveHorizon: Number(liveHorizon.toFixed(5)),
    panoHorizonOnScreen: Number(panoHorizonOnScreen.toFixed(5)),
    panoOpacity: Number(panoOpacity.toFixed(4)),
    panoMaskInnerPct: Number(panoMaskInnerPct.toFixed(2)),
    panoMaskOuterPct: Number(panoMaskOuterPct.toFixed(2)),
    isHoldPhase: revealT >= 0.8 && p < REVEAL_END_PROGRESS,
    titleVisible: p >= REVEAL_END_PROGRESS,
  };
}

/**
 * Draws the seamless fullscreen sunlit Sky & Phu Quoc Ocean Backdrop locked to `liveHorizon`
 * using exact sky & sea RGB tones sampled from `phu-quoc-living-island-panorama.webp`.
 */
export function drawSeamlessOceanSkyBackdrop(ctx, w, h, timeMs, state, isCompactBudget) {
  if (!ctx || w <= 0 || h <= 0 || state.backdropOpacity <= 0.005) return;

  const hy = Math.max(0.18, Math.min(0.56, state.liveHorizon)) * h;
  const t = timeMs * 0.001;

  ctx.save();
  ctx.globalAlpha = clamp01(state.backdropOpacity);

  // 1. Bright Sunlit Tropical Sky matched seamlessly to canonical island panorama's luminous horizon
  const skyGrad = ctx.createLinearGradient(0, 0, 0, hy);
  skyGrad.addColorStop(0, '#9fc3e2');
  skyGrad.addColorStop(0.48, '#b9d4e8');
  skyGrad.addColorStop(0.82, '#d5e4ef');
  skyGrad.addColorStop(1, '#e7eff4');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, w, Math.ceil(hy) + 2);

  // Soft sunlit tropical cloud puffs drifting high above the horizon
  const cloudCount = isCompactBudget ? 3 : 5;
  for (let i = 0; i < cloudCount; i += 1) {
    const cx = w * (0.1 + i * 0.21) + Math.sin(t * 0.14 + i * 1.7) * w * 0.02;
    const cy = hy * (0.4 + (i % 2) * 0.25);
    const rx = w * (0.15 + (i % 3) * 0.045);
    const ry = hy * (0.2 + (i % 2) * 0.08);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(1, Math.max(0.2, ry / rx));
    const cGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    cGrad.addColorStop(0, 'rgba(255, 255, 255, 0.44)');
    cGrad.addColorStop(0.55, 'rgba(250, 253, 255, 0.18)');
    cGrad.addColorStop(1, 'rgba(250, 253, 255, 0)');
    ctx.fillStyle = cGrad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Continuous Phu Quoc Turquoise-to-Emerald Ocean below `liveHorizon`
  const seaGrad = ctx.createLinearGradient(0, hy, 0, h);
  seaGrad.addColorStop(0, '#6aa3cb');
  seaGrad.addColorStop(0.14, '#478db2');
  seaGrad.addColorStop(0.45, '#277f9a');
  seaGrad.addColorStop(0.78, '#0c687a');
  seaGrad.addColorStop(1, '#04555d');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, Math.floor(hy), w, h - Math.floor(hy) + 2);

  // Delicate atmospheric mist band kissing the horizon line for photorealistic depth
  const mistH = Math.max(12, h * 0.04);
  const mistGrad = ctx.createLinearGradient(0, hy - mistH * 0.65, 0, hy + mistH * 0.5);
  mistGrad.addColorStop(0, 'rgba(231, 239, 244, 0)');
  mistGrad.addColorStop(0.5, 'rgba(231, 239, 244, 0.42)');
  mistGrad.addColorStop(1, 'rgba(106, 163, 203, 0)');
  ctx.fillStyle = mistGrad;
  ctx.fillRect(0, hy - mistH, w, mistH * 2);

  // Subtle animated sunlit ocean ripples strictly below horizon
  const rippleRows = isCompactBudget ? 6 : 10;
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < rippleRows; i += 1) {
    const frac = (i + 0.5) / rippleRows;
    const ry = hy + (h - hy) * (0.08 + frac * frac * 0.86);
    const rx = w * (0.14 + frac * 0.24);
    const cx = w * (0.15 + ((i * 0.37) % 0.7)) + Math.sin(t * 0.55 + i * 2.1) * w * 0.025;
    const alpha = 0.04 + 0.045 * (0.5 + 0.5 * Math.sin(t * 1.1 + i * 1.7));
    const rGrad = ctx.createRadialGradient(cx, ry, 0, cx, ry, rx);
    rGrad.addColorStop(0, `rgba(210, 248, 246, ${alpha.toFixed(4)})`);
    rGrad.addColorStop(1, 'rgba(210, 248, 246, 0)');
    ctx.fillStyle = rGrad;
    ctx.beginPath();
    ctx.ellipse(cx, ry, rx, Math.max(2, (h - hy) * 0.012 * (0.5 + frac)), 0, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
