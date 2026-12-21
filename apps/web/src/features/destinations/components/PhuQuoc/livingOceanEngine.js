/**
 * WEB-PQ-04-INTERACTIVE — INTO THE BLUE: THE LIVING OCEAN 2.0
 *
 * Pure, deterministic + softly reactive marine life & underwater optics engine for SC04 Phu Quoc.
 * Key upgrades over v1:
 *  1. Unified persistent fish simulation (`createFishSimulation` / `stepFishSimulation`) with:
 *     - Solid photorealistic body opacity (alpha normalization inside `buildCleanFishCanvases`
 *       plus NO ghostly 0.50 transparency over coral reef!).
 *     - Depth-aware pairwise separation so fish in the same depth layer never bunch or overlap.
 *     - Gentle pointer / touch avoidance: nearby fish curve smoothly away, adjust speed briefly,
 *       loosen spacing, then regroup organically into their cruising stream (never chasing cursor!).
 *     - Safe visual corridor in Finale phase so hero fish glide around headlines, CTAs & Depth Rail.
 *  2. Subtle water ripple pool (`spawnWaterRipple`) for pointer/touch surface feedback.
 *  3. Shared bounded underwater camera math (`clampExploreOffset`) preventing image edges from
 *     ever showing during free-look Exploration Mode, Coral Close-up, or Marine Life Tracking.
 *  4. Zero cartoon SVG fish, zero extra DOM nodes per fish, zero duplicate rAF loops.
 */

export function clamp(v, lo, hi) {
  return v < lo ? lo : v > hi ? hi : v;
}

export function clamp01(v) {
  return clamp(v, 0, 1);
}

export function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a, b, t) {
  return a + (b - a) * t;
}

/**
 * Exact pixel-clean alpha-isolated fish bounding boxes measured directly from
 * phu-quoc-underwater-fish-right.webp (884x482) and phu-quoc-underwater-fish-left.webp (976x456).
 */
export const FISH_SPRITE_SPECS = Object.freeze([
  // Facing RIGHT (sheet: 'right')
  Object.freeze({ id: 'butterfly-1', speciesGroup: 'butterflyfish', sheet: 'right', nativeDir: 1, x: 6, y: 25, w: 244, h: 193 }),
  Object.freeze({ id: 'butterfly-2', speciesGroup: 'butterflyfish', sheet: 'right', nativeDir: 1, x: 39, y: 274, w: 249, h: 199 }),
  Object.freeze({ id: 'butterfly-3', speciesGroup: 'butterflyfish', sheet: 'right', nativeDir: 1, x: 213, y: 133, w: 284, h: 228 }),
  Object.freeze({ id: 'chromis-1', speciesGroup: 'chromis', sheet: 'right', nativeDir: 1, x: 351, y: 6, w: 267, h: 141 }),
  Object.freeze({ id: 'chromis-2', speciesGroup: 'chromis', sheet: 'right', nativeDir: 1, x: 387, y: 330, w: 285, h: 146 }),
  // Facing LEFT (sheet: 'left')
  Object.freeze({ id: 'anthias-1', speciesGroup: 'anthias', sheet: 'left', nativeDir: -1, x: 313, y: 6, w: 372, h: 169 }),
  Object.freeze({ id: 'bluetang-1', speciesGroup: 'anthias', sheet: 'left', nativeDir: -1, x: 546, y: 189, w: 285, h: 139 }),
  Object.freeze({ id: 'anthias-2', speciesGroup: 'anthias', sheet: 'left', nativeDir: -1, x: 693, y: 80, w: 277, h: 117 }),
]);

/**
 * 6-Phase Continuous Scroll Architecture (semantic names only; zero technical labels in UI).
 */
export function resolveOceanPhase(progress) {
  const p = clamp01(Number(progress) || 0);
  if (p < 0.15) return 'ocean-awaits';
  if (p < 0.30) return 'breaking-surface';
  if (p < 0.45) return 'beneath-light';
  if (p < 0.65) return 'coral-kingdom';
  if (p < 0.85) return 'living-ocean';
  return 'discover-ocean';
}

/**
 * 4 semantic milestones for the minimal hairline Depth Indicator (zero fake meters).
 */
export function getActiveMilestoneIndex(progress) {
  const p = clamp01(Number(progress) || 0);
  if (p >= 0.65) return 3; // Living Ocean
  if (p >= 0.45) return 2; // Coral Kingdom
  if (p >= 0.15) return 1; // Beneath the Surface
  return 0; // Surface
}

/**
 * Contextual discovery affordance reveal thresholds across SC04 (visible as soon as subject enters).
 */
export const DISCOVERY_MARKER_THRESHOLDS = Object.freeze({
  'coral-kingdom': 0.45,
  'ocean-conservation': 0.48,
  'marine-life': 0.38,
  'ocean-experiences': 0.62,
});

export function getRevealedMarkerIds(progress, { isStatic = false } = {}) {
  if (isStatic) return Object.keys(DISCOVERY_MARKER_THRESHOLDS);
  const p = clamp01(Number(progress) || 0);
  return Object.entries(DISCOVERY_MARKER_THRESHOLDS)
    .filter(([, threshold]) => p >= threshold)
    .map(([id]) => id);
}

/**
 * Safe overscan clamping for bounded interactive camera offset so image edges NEVER appear.
 * Given a stage scale `zoom >= 1`, the maximum safe translate fraction per axis is `(zoom - 1) / (2 * zoom)`.
 */
export function clampExploreOffset(offsetXFrac, offsetYFrac, zoom = 1.24, safetyMargin = 0.015) {
  const z = Math.max(1, Number(zoom) || 1);
  const maxFrac = Math.max(0, (z - 1) / (2 * z) - safetyMargin);
  return {
    x: clamp(Number(offsetXFrac) || 0, -maxFrac, maxFrac),
    y: clamp(Number(offsetYFrac) || 0, -maxFrac, maxFrac),
    maxFrac,
  };
}

/**
 * Multi-layer reef fish fleet (22 well-spaced, solid, photorealistic swimmers across 3 planes):
 * Reduced slightly from 26 -> 22 with wider vertical & horizontal phase separation so big fish
 * NEVER cluster awkwardly or create artificial overlap walls.
 *
 * Opacity policy (Defect B fix):
 *  - `bg`: 0.72–0.82 + atmospheric teal tinting/softening (reads distant, NOT ghostly!)
 *  - `mid`: 0.96–1.00 + slight cool contrast balance (coral NEVER bleeds through!)
 *  - `fg`: 1.00 SOLID opaque!
 */
export const FISH_FLEET = Object.freeze([
  // --- BACKGROUND SCHOOLS (10 distant swimmers in upper pelagic water y ∈ [0.19..0.41]) ---
  { id: 'bg-01', spriteIdx: 3, group: 'chromis', layer: 'bg', dir: 1, baseY: 0.21, ampY: 0.018, widthFrac: 0.044, speed: 0.021, phase: 0.05, freq: 2.1, alpha: 0.78 },
  { id: 'bg-02', spriteIdx: 4, group: 'chromis', layer: 'bg', dir: 1, baseY: 0.26, ampY: 0.016, widthFrac: 0.040, speed: 0.023, phase: 0.24, freq: 2.2, alpha: 0.75 },
  { id: 'bg-03', spriteIdx: 3, group: 'chromis', layer: 'bg', dir: 1, baseY: 0.23, ampY: 0.020, widthFrac: 0.036, speed: 0.020, phase: 0.45, freq: 2.0, alpha: 0.72 },
  { id: 'bg-04', spriteIdx: 4, group: 'chromis', layer: 'bg', dir: 1, baseY: 0.29, ampY: 0.015, widthFrac: 0.042, speed: 0.024, phase: 0.68, freq: 2.3, alpha: 0.76 },
  { id: 'bg-05', spriteIdx: 3, group: 'chromis', layer: 'bg', dir: 1, baseY: 0.25, ampY: 0.017, widthFrac: 0.038, speed: 0.022, phase: 0.88, freq: 2.1, alpha: 0.74 },

  { id: 'bg-06', spriteIdx: 5, group: 'anthias', layer: 'bg', dir: -1, baseY: 0.34, ampY: 0.018, widthFrac: 0.046, speed: 0.019, phase: 0.14, freq: 2.0, alpha: 0.80 },
  { id: 'bg-07', spriteIdx: 7, group: 'anthias', layer: 'bg', dir: -1, baseY: 0.38, ampY: 0.016, widthFrac: 0.041, speed: 0.021, phase: 0.36, freq: 2.1, alpha: 0.76 },
  { id: 'bg-08', spriteIdx: 6, group: 'anthias', layer: 'bg', dir: -1, baseY: 0.32, ampY: 0.017, widthFrac: 0.044, speed: 0.018, phase: 0.58, freq: 1.9, alpha: 0.78 },
  { id: 'bg-09', spriteIdx: 7, group: 'anthias', layer: 'bg', dir: -1, baseY: 0.40, ampY: 0.014, widthFrac: 0.037, speed: 0.022, phase: 0.79, freq: 2.1, alpha: 0.74 },
  { id: 'bg-10', spriteIdx: 5, group: 'anthias', layer: 'bg', dir: -1, baseY: 0.36, ampY: 0.016, widthFrac: 0.039, speed: 0.020, phase: 0.96, freq: 2.0, alpha: 0.75 },

  // --- MIDGROUND REEF CRUISERS (8 solid swimmers cruising above reef y <= 0.52) ---
  { id: 'mid-01', spriteIdx: 0, group: 'butterflyfish', layer: 'mid', dir: 1, baseY: 0.42, ampY: 0.022, widthFrac: 0.068, speed: 0.029, phase: 0.08, freq: 2.5, alpha: 0.98 },
  { id: 'mid-02', spriteIdx: 1, group: 'butterflyfish', layer: 'mid', dir: 1, baseY: 0.49, ampY: 0.018, widthFrac: 0.062, speed: 0.031, phase: 0.36, freq: 2.6, alpha: 0.96 },
  { id: 'mid-03', spriteIdx: 3, group: 'chromis', layer: 'mid', dir: 1, baseY: 0.30, ampY: 0.020, widthFrac: 0.064, speed: 0.035, phase: 0.22, freq: 2.8, alpha: 0.97 },
  { id: 'mid-04', spriteIdx: 4, group: 'chromis', layer: 'mid', dir: 1, baseY: 0.36, ampY: 0.016, widthFrac: 0.060, speed: 0.034, phase: 0.68, freq: 2.7, alpha: 0.96 },

  { id: 'mid-05', spriteIdx: 5, group: 'anthias', layer: 'mid', dir: -1, baseY: 0.39, ampY: 0.020, widthFrac: 0.076, speed: 0.032, phase: 0.16, freq: 2.5, alpha: 0.98 },
  { id: 'mid-06', spriteIdx: 6, group: 'anthias', layer: 'mid', dir: -1, baseY: 0.47, ampY: 0.018, widthFrac: 0.072, speed: 0.033, phase: 0.50, freq: 2.6, alpha: 0.99 },
  { id: 'mid-07', spriteIdx: 7, group: 'anthias', layer: 'mid', dir: -1, baseY: 0.33, ampY: 0.019, widthFrac: 0.064, speed: 0.036, phase: 0.78, freq: 2.7, alpha: 0.97 },
  { id: 'mid-08', spriteIdx: 2, group: 'butterflyfish', layer: 'mid', dir: 1, baseY: 0.45, ampY: 0.019, widthFrac: 0.070, speed: 0.028, phase: 0.88, freq: 2.4, alpha: 0.98 },

  // --- FOREGROUND HERO CLIMAX SWIMMERS (4 solid opaque hero swimmers, widely staggered phases!) ---
  { id: 'fg-01', spriteIdx: 2, group: 'butterflyfish', layer: 'fg', dir: 1, baseY: 0.52, ampY: 0.022, widthFrac: 0.106, speed: 0.038, phase: 0.10, freq: 2.8, alpha: 1.0 },
  { id: 'fg-02', spriteIdx: 0, group: 'butterflyfish', layer: 'fg', dir: 1, baseY: 0.43, ampY: 0.020, widthFrac: 0.088, speed: 0.042, phase: 0.58, freq: 3.0, alpha: 1.0 },
  { id: 'fg-03', spriteIdx: 5, group: 'anthias', layer: 'fg', dir: -1, baseY: 0.46, ampY: 0.022, widthFrac: 0.112, speed: 0.040, phase: 0.34, freq: 2.7, alpha: 1.0 },
  { id: 'fg-04', spriteIdx: 6, group: 'anthias', layer: 'fg', dir: -1, baseY: 0.54, ampY: 0.018, widthFrac: 0.100, speed: 0.041, phase: 0.82, freq: 2.6, alpha: 1.0 },
]);

/**
 * Pure deterministic baseline position (kept for unit tests & initial state seeding).
 */
export function computeFishState(fish, tSec, progress) {
  const scrollDrift = progress * (fish.layer === 'fg' ? 0.20 : fish.layer === 'mid' ? 0.14 : 0.09);
  const rawU = (tSec * fish.speed + fish.phase + scrollDrift) % 1.38;
  const span = rawU - 0.19;

  const xFrac = fish.dir === 1 ? span : 1 - span;
  const waveArg = tSec * 0.85 + fish.phase * 14.0 + span * 3.8;
  const rawY = fish.baseY + Math.sin(waveArg) * fish.ampY;
  const dyDt = Math.cos(waveArg) * fish.ampY * 0.85;

  const maxSafeY = fish.layer === 'fg' ? 0.56 : fish.layer === 'mid' ? 0.52 : 0.44;
  const yFrac = Math.min(maxSafeY, Math.max(0.16, rawY));
  const pitchRad = clamp(dyDt * 3.6, -0.16, 0.16) * fish.dir;
  const edgeFade = smoothstep(-0.18, -0.02, span) * (1 - smoothstep(1.02, 1.18, span));

  // Solid presence — foreground hero fish stay 100% OPAQUE (never 50% ghostly!)
  let layerPresence = 0;
  if (fish.layer === 'bg') {
    layerPresence = smoothstep(0.28, 0.42, progress);
  } else if (fish.layer === 'mid') {
    layerPresence = smoothstep(0.32, 0.46, progress);
  } else {
    layerPresence = smoothstep(0.50, 0.65, progress);
  }

  return {
    xFrac,
    yFrac,
    pitchRad,
    alpha: fish.alpha * edgeFade * layerPresence,
    undulationPhase: tSec * fish.freq * Math.PI + fish.phase * 18.0,
  };
}

/**
 * Create mutable reactive simulation state for smooth pointer avoidance,
 * depth-aware separation, speed surge, and safe regrouping.
 */
export function createFishSimulation() {
  return FISH_FLEET.map((fish) => ({
    fish,
    u: fish.phase, // normalized progress along swim lane [0 .. 1.38]
    offsetY: 0, // vertical avoidance / separation displacement
    velY: 0,
    speedBoost: 0, // gentle surge when dodging a pointer/touch ripple
    pitch: 0,
    phaseAcc: fish.phase * 18.0,
    scaredTimer: 0,
    lastX: fish.dir === 1 ? fish.phase - 0.19 : 1.19 - fish.phase,
    lastY: fish.baseY,
  }));
}

/**
 * Advance reactive fish simulation by `dtSec` seconds (pure, deterministic when pointer is null).
 * - Smoothly separates fish inside the same depth layer so silhouettes never mash together.
 * - Gently nudges fish near pointer/touch away along an organic arc, temporarily speeding up,
 *   then seamlessly relaxing back into their school lane (never chasing cursor or teleporting!).
 */
export function stepFishSimulation(sim, {
  dtSec,
  tSec,
  progress,
  pointer,
  trackedGroup = null,
}) {
  const dt = clamp(Number(dtSec) || 0.016, 0.001, 0.05);
  const p = clamp01(Number(progress) || 0);
  const pointerActive = Boolean(pointer && pointer.active);
  const px = pointerActive ? pointer.x : -10;
  const py = pointerActive ? pointer.y : -10;
  const isTouchPulse = Boolean(pointerActive && pointer.isTouch);

  // Pairwise depth-aware separation offsets
  const sepY = new Float32Array(sim.length);
  const sepU = new Float32Array(sim.length);

  for (let i = 0; i < sim.length; i += 1) {
    const a = sim[i];
    for (let j = i + 1; j < sim.length; j += 1) {
      const b = sim[j];
      if (a.fish.layer !== b.fish.layer) continue;
      const minDx = a.fish.layer === 'fg' ? 0.19 : a.fish.layer === 'mid' ? 0.13 : 0.085;
      const minDy = a.fish.layer === 'fg' ? 0.115 : a.fish.layer === 'mid' ? 0.08 : 0.055;
      const dx = a.lastX - b.lastX;
      const dy = a.lastY - b.lastY;
      if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
        const pushY = (1 - Math.abs(dy) / minDy) * (dy >= 0 ? 1 : -1) * 0.085;
        sepY[i] += pushY;
        sepY[j] -= pushY;
        const pushU = (1 - Math.abs(dx) / minDx) * 0.018;
        sepU[i] += a.fish.dir === b.fish.dir ? (dx >= 0 ? pushU : -pushU) : pushU * 0.5;
        sepU[j] -= a.fish.dir === b.fish.dir ? (dx >= 0 ? pushU : -pushU) : pushU * 0.5;
      }
    }
  }

  let trackedSumX = 0;
  let trackedSumY = 0;
  let trackedCount = 0;

  for (let i = 0; i < sim.length; i += 1) {
    const item = sim[i];
    const { fish } = item;

    const span = item.u - 0.19;
    const xFrac = fish.dir === 1 ? span : 1 - span;
    const waveArg = tSec * 0.85 + fish.phase * 14.0 + span * 3.8;
    const naturalY = fish.baseY + Math.sin(waveArg) * fish.ampY;
    const curY = naturalY + item.offsetY;

    // 1. Gentle Pointer / Touch Avoidance (curves smoothly outward & speeds slightly)
    let targetPushY = sepY[i];
    let targetBoost = sepU[i];

    if (pointerActive) {
      const dx = xFrac - px;
      const dy = curY - py;
      const dist = Math.hypot(dx, dy * 1.15);
      const radius = fish.layer === 'fg'
        ? (isTouchPulse ? 0.25 : 0.21)
        : fish.layer === 'mid'
          ? (isTouchPulse ? 0.21 : 0.17)
          : 0.12;

      if (dist < radius) {
        const strength = (1 - dist / radius);
        const smooth = strength * strength;
        const verticalSign = Math.abs(dy) < 0.02 ? (i % 2 === 0 ? -1 : 1) : (dy >= 0 ? 1 : -1);
        targetPushY += verticalSign * smooth * (fish.layer === 'fg' ? 0.11 : 0.085);
        targetBoost += smooth * (fish.layer === 'fg' ? 0.045 : 0.035);
        item.scaredTimer = Math.max(item.scaredTimer, 0.75 * smooth);
      }
    }

    // 2. Smooth vertical steering & spring return to natural lane
    const springK = 2.6;
    const damp = 4.2;
    const desiredOffsetY = clamp(targetPushY, -0.14, 0.14);
    const accY = (desiredOffsetY - item.offsetY) * springK - item.velY * damp;
    item.velY += accY * dt;
    item.offsetY = clamp(item.offsetY + item.velY * dt, -0.15, 0.15);

    // 3. Smooth horizontal speed surge & gentle return
    item.speedBoost = lerp(item.speedBoost, clamp(targetBoost, -0.008, 0.055), clamp01(dt * 4.2));
    item.scaredTimer = Math.max(0, item.scaredTimer - dt);

    // Slow down subtly when tracking a species group so observer can appreciate swimming detail
    const isTracked = Boolean(trackedGroup && fish.group === trackedGroup);
    const groupSlow = trackedGroup ? (isTracked ? 0.62 : 0.85) : 1.0;

    item.u = (item.u + (fish.speed * groupSlow + item.speedBoost) * dt) % 1.38;

    // 4. Advance body undulation faster when swimming briskly
    const freqScale = 1 + item.speedBoost * 18.0 + (isTracked ? -0.15 : 0);
    item.phaseAcc += fish.freq * Math.PI * freqScale * dt;

    // 5. Final clamped coordinates (stays comfortably above hard coral & below surface!)
    const nextSpan = item.u - 0.19;
    const nextX = fish.dir === 1 ? nextSpan : 1 - nextSpan;
    const maxSafeY = fish.layer === 'fg' ? 0.56 : fish.layer === 'mid' ? 0.52 : 0.44;
    // Slight safe corridor push during Finale so big hero fish glide beneath/beside center CTAs
    const finaleActive = smoothstep(0.84, 0.94, p);
    const centerCtaPush = finaleActive > 0.05 && nextX > 0.25 && nextX < 0.75 && naturalY < 0.42
      ? (0.42 - naturalY) * 0.6 * finaleActive
      : 0;
    const finalY = clamp(naturalY + item.offsetY + centerCtaPush, 0.16, maxSafeY);

    const dyDt = Math.cos(waveArg) * fish.ampY * 0.85 + item.velY;
    const targetPitch = clamp(dyDt * 3.8, -0.22, 0.22) * fish.dir;
    item.pitch = lerp(item.pitch, targetPitch, clamp01(dt * 6.5));

    item.lastX = nextX;
    item.lastY = finalY;

    if (isTracked && nextX > 0.06 && nextX < 0.94) {
      trackedSumX += nextX;
      trackedSumY += finalY;
      trackedCount += 1;
    }
  }

  return trackedCount > 0
    ? { x: trackedSumX / trackedCount, y: trackedSumY / trackedCount, found: true }
    : { x: 0.5, y: 0.42, found: false };
}

/**
 * Extract 100% pure individual fish canvases using connected-component flood-fill
 * on each sprite's bounding box:
 *  - Strips ANY neighboring fin triangle that intersects the crop rectangle.
 *  - Normalizes solid interior body pixels (`alpha >= 175 -> 255`) so fish bodies
 *    never look faintly translucent against bright coral reefs (Defect B fix!).
 */
export function buildCleanFishCanvases(rightImg, leftImg) {
  if (typeof document === 'undefined') return [];
  const results = [];
  for (const spec of FISH_SPRITE_SPECS) {
    const srcImg = spec.sheet === 'right' ? rightImg : leftImg;
    if (!srcImg || !srcImg.complete || srcImg.naturalWidth === 0) {
      results.push(null);
      continue;
    }
    const c = document.createElement('canvas');
    c.width = spec.w;
    c.height = spec.h;
    const ctx = c.getContext('2d', { willReadFrequently: true });
    if (!ctx) {
      results.push(null);
      continue;
    }
    ctx.drawImage(srcImg, spec.x, spec.y, spec.w, spec.h, 0, 0, spec.w, spec.h);
    try {
      const imgData = ctx.getImageData(0, 0, spec.w, spec.h);
      const { data, width, height } = imgData;
      const total = width * height;
      const label = new Int32Array(total);
      let nextLabel = 1;
      let bestLabel = 0;
      let bestSize = 0;
      const stack = new Int32Array(total);

      for (let i = 0; i < total; i += 1) {
        if (label[i] !== 0 || data[i * 4 + 3] < 20) continue;
        let sp = 0;
        let size = 0;
        stack[sp++] = i;
        label[i] = nextLabel;
        while (sp > 0) {
          const cur = stack[--sp];
          size += 1;
          const x = cur % width;
          const y = (cur / width) | 0;
          if (x > 0) {
            const n = cur - 1;
            if (label[n] === 0 && data[n * 4 + 3] >= 20) { label[n] = nextLabel; stack[sp++] = n; }
          }
          if (x < width - 1) {
            const n = cur + 1;
            if (label[n] === 0 && data[n * 4 + 3] >= 20) { label[n] = nextLabel; stack[sp++] = n; }
          }
          if (y > 0) {
            const n = cur - width;
            if (label[n] === 0 && data[n * 4 + 3] >= 20) { label[n] = nextLabel; stack[sp++] = n; }
          }
          if (y < height - 1) {
            const n = cur + width;
            if (label[n] === 0 && data[n * 4 + 3] >= 20) { label[n] = nextLabel; stack[sp++] = n; }
          }
        }
        if (size > bestSize) {
          bestSize = size;
          bestLabel = nextLabel;
        }
        nextLabel += 1;
      }

      if (bestLabel > 0) {
        for (let i = 0; i < total; i += 1) {
          const aIdx = i * 4 + 3;
          if (label[i] !== bestLabel) {
            data[aIdx] = 0;
          } else if (data[aIdx] >= 175) {
            // Solid opaque body interior so coral NEVER bleeds through foreground fish
            data[aIdx] = 255;
          }
        }
        ctx.putImageData(imgData, 0, 0);
      }
    } catch {
      // Fallback to raw crop if canvas readback is unavailable
    }
    results.push(c);
  }
  return results;
}

/**
 * Draw an individual photorealistic fish with progressive sine-wave body/tail undulation.
 * Uses atmospheric color harmony (NOT alpha translucency!) for distant layers.
 */
function drawUndulatingFish(
  ctx,
  cleanFishCanvas,
  fallbackImg,
  spec,
  drawW,
  x,
  y,
  pitchRad,
  dir,
  undulationPhase,
  alpha,
  layer,
  isHighlighted,
  dimForFocus
) {
  const source = cleanFishCanvas || fallbackImg;
  if (!source) return;
  if (!cleanFishCanvas && (!fallbackImg.complete || fallbackImg.naturalWidth === 0)) return;
  if (alpha <= 0.015) return;

  const aspect = spec.h / spec.w;
  const drawH = drawW * aspect;
  const slices = layer === 'bg' ? 5 : 9;
  const sliceSrcX0 = cleanFishCanvas ? 0 : spec.x;
  const sliceSrcY0 = cleanFishCanvas ? 0 : spec.y;
  const sliceSrcW = spec.w / slices;
  const sliceDstW = drawW / slices;
  const flipX = dir !== spec.nativeDir;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(pitchRad);
  if (flipX) {
    ctx.scale(-1, 1);
  }
  ctx.globalAlpha = dimForFocus ? alpha * 0.42 : alpha;

  if (layer === 'bg') {
    ctx.filter = 'saturate(0.58) brightness(0.92) contrast(0.88)';
  } else if (layer === 'mid') {
    ctx.filter = isHighlighted
      ? 'saturate(1.06) brightness(1.04) contrast(1.02)'
      : 'saturate(0.86) brightness(0.96) contrast(0.96)';
  } else if (isHighlighted) {
    ctx.filter = 'saturate(1.08) brightness(1.05)';
  }

  for (let i = 0; i < slices; i += 1) {
    const sx = sliceSrcX0 + i * sliceSrcW;
    const dx = -drawW * 0.5 + i * sliceDstW;
    const uFromHead = spec.nativeDir === 1 ? (slices - 1 - i) / (slices - 1) : i / (slices - 1);
    const flex = Math.pow(uFromHead, 1.85);
    const offsetY = Math.sin(undulationPhase - uFromHead * 2.8) * drawH * 0.052 * flex;

    ctx.drawImage(
      source,
      sx,
      sliceSrcY0,
      sliceSrcW + 0.4,
      spec.h,
      dx,
      -drawH * 0.5 + offsetY,
      sliceDstW + 0.85,
      drawH
    );
  }

  ctx.restore();
}

/**
 * Master 2D Canvas frame renderer for SC04 — THE LIVING OCEAN 2.0.
 * Combines surface sparkles, volumetric god rays, marine snow, reactive 3-layer undulating fish,
 * subtle pointer water ripples, plunge & ambient bubbles, and dappled coral caustics inside ONE loop.
 */
export function drawLivingOceanFrame({
  ctx,
  width,
  height,
  timeMs,
  progress,
  isCompactBudget,
  fishSheets,
  fishSim,
  ripples,
  trackedGroup = null,
  coralSpotlight = null,
}) {
  ctx.clearRect(0, 0, width, height);
  const t = timeMs * 0.001;
  const isNarrow = width < 760;

  // 1. Surface Sunlight Glints (00–27%)
  const surfacePresence = 1 - smoothstep(0.16, 0.27, progress);
  if (surfacePresence > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glintCount = isCompactBudget ? 10 : 20;
    for (let i = 0; i < glintCount; i += 1) {
      const gx = width * (0.06 + ((i * 0.371) % 0.88));
      const gy = height * (0.55 + ((i * 0.193) % 0.34));
      const pulse = Math.max(0, Math.sin(t * 2.1 + i * 1.9) ** 4);
      if (pulse < 0.08) continue;
      ctx.fillStyle = `rgba(255, 253, 245, ${(0.36 * pulse * surfacePresence).toFixed(4)})`;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 4 + (i % 4) * 2.4, 1.15, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Volumetric Natural Underwater God Rays (14–100%)
  const rayPresence = smoothstep(0.13, 0.28, progress) * (1 - smoothstep(0.92, 1.0, progress) * 0.18);
  if (rayPresence > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const rayCount = isCompactBudget ? 4 : 6;
    for (let i = 0; i < rayCount; i += 1) {
      const sway = Math.sin(t * 0.34 + i * 1.4) * width * 0.022;
      const topX = width * (0.24 + i * 0.105) + sway;
      const spreadX = (i - (rayCount - 1) * 0.5) * width * 0.13;
      const botX = topX + spreadX;
      const halfTop = width * (0.015 + (i % 2) * 0.008);
      const halfBot = width * (0.062 + (i % 3) * 0.02);
      const pulse = 0.7 + 0.3 * Math.sin(t * 0.58 + i * 2.1);
      const alpha = (isCompactBudget ? 0.06 : 0.082) * pulse * rayPresence;

      const grad = ctx.createLinearGradient(topX, 0, botX, height * 0.88);
      grad.addColorStop(0, `rgba(220, 253, 248, ${alpha.toFixed(4)})`);
      grad.addColorStop(0.45, `rgba(101, 201, 195, ${(alpha * 0.42).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(8, 127, 140, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(topX - halfTop, 0);
      ctx.lineTo(topX + halfTop, 0);
      ctx.lineTo(botX + halfBot, height * 0.9);
      ctx.lineTo(botX - halfBot, height * 0.9);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Optional Coral Exploration light focus cone (soft natural caustic spotlight)
  if (coralSpotlight && coralSpotlight.opacity > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const sx = width * coralSpotlight.x;
    const sy = height * coralSpotlight.y;
    const sr = Math.max(width, height) * 0.34;
    const spotGrad = ctx.createRadialGradient(sx, sy, sr * 0.06, sx, sy, sr);
    spotGrad.addColorStop(0, `rgba(226, 253, 248, ${(0.22 * coralSpotlight.opacity).toFixed(4)})`);
    spotGrad.addColorStop(0.45, `rgba(101, 201, 195, ${(0.1 * coralSpotlight.opacity).toFixed(4)})`);
    spotGrad.addColorStop(1, 'rgba(8, 127, 140, 0)');
    ctx.fillStyle = spotGrad;
    ctx.fillRect(0, 0, width, height);
    ctx.restore();
  }

  // 3. Delicate Layered Marine Snow (Drifting Plankton Specks, 16–100%)
  const snowPresence = smoothstep(0.16, 0.32, progress);
  if (snowPresence > 0.02) {
    ctx.save();
    const snowCount = isCompactBudget ? 22 : 40;
    for (let i = 0; i < snowCount; i += 1) {
      const seed = i * 2.39996;
      const depthLayer = i % 3;
      const speedY = 0.006 + depthLayer * 0.0045;
      const driftX = Math.sin(t * (0.28 + depthLayer * 0.1) + seed) * 0.014;
      const x = ((((seed * 0.413) % 1) + driftX + 1) % 1) * width;
      const y = ((((seed * 0.719 - t * speedY) % 1) + 1) % 1) * height;
      const r = 0.75 + depthLayer * 0.55;
      const twinkle = 0.5 + 0.5 * Math.sin(t * 1.1 + seed * 3);
      const alpha = (0.08 + depthLayer * 0.06) * twinkle * snowPresence;
      ctx.fillStyle = `rgba(225, 249, 246, ${alpha.toFixed(4)})`;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Reactive Multi-Layer Photorealistic Undulating Fish System
  const rightImg = fishSheets?.right;
  const leftImg = fishSheets?.left;
  const cleanCanvases = fishSheets?.clean || [];
  const scaleBoost = isNarrow ? 1.48 : 1.0;

  if (rightImg || leftImg) {
    const layers = ['bg', 'mid', 'fg'];
    for (const layerName of layers) {
      let renderedInLayer = 0;
      const maxInLayer = isCompactBudget && layerName === 'bg' ? 6 : 99;
      for (let i = 0; i < FISH_FLEET.length; i += 1) {
        const fish = FISH_FLEET[i];
        if (fish.layer !== layerName) continue;
        if (renderedInLayer >= maxInLayer) break;

        const spec = FISH_SPRITE_SPECS[fish.spriteIdx];
        const fallbackImg = spec.sheet === 'right' ? rightImg : leftImg;
        const cleanCanvas = cleanCanvases[fish.spriteIdx] || null;
        if (!cleanCanvas && !fallbackImg) continue;

        const simItem = fishSim?.[i];
        let xFrac;
        let yFrac;
        let pitchRad;
        let undulationPhase;
        let span;

        if (simItem) {
          xFrac = simItem.lastX;
          yFrac = simItem.lastY;
          pitchRad = simItem.pitch;
          undulationPhase = simItem.phaseAcc;
          span = simItem.u - 0.19;
        } else {
          const st = computeFishState(fish, t, progress);
          xFrac = st.xFrac;
          yFrac = st.yFrac;
          pitchRad = st.pitchRad;
          undulationPhase = st.undulationPhase;
          span = (fish.dir === 1 ? st.xFrac : 1 - st.xFrac);
        }

        const edgeFade = smoothstep(-0.18, -0.02, span) * (1 - smoothstep(1.02, 1.18, span));
        const layerPresence = layerName === 'bg'
          ? smoothstep(0.28, 0.42, progress)
          : layerName === 'mid'
            ? smoothstep(0.32, 0.46, progress)
            : smoothstep(0.50, 0.65, progress);

        const alpha = fish.alpha * edgeFade * layerPresence;
        if (alpha <= 0.02) continue;

        const isHighlighted = Boolean(trackedGroup && fish.group === trackedGroup);
        const dimForFocus = Boolean(trackedGroup && !isHighlighted);
        const drawW = Math.max(26, width * fish.widthFrac * scaleBoost);

        drawUndulatingFish(
          ctx,
          cleanCanvas,
          fallbackImg,
          spec,
          drawW,
          xFrac * width,
          yFrac * height,
          pitchRad,
          fish.dir,
          undulationPhase,
          alpha,
          layerName,
          isHighlighted,
          dimForFocus
        );
        renderedInLayer += 1;
      }
    }
  }

  // 5. Subtle Interactive Water Ripples (pointer/touch feedback)
  if (ripples && ripples.length > 0 && progress > 0.14) {
    ctx.save();
    for (let i = ripples.length - 1; i >= 0; i -= 1) {
      const rp = ripples[i];
      const age = (timeMs - rp.bornMs) * 0.001;
      if (age > 1.35) {
        ripples.splice(i, 1);
        continue;
      }
      const k = age / 1.35;
      const eased = 1 - Math.pow(1 - k, 2.2);
      const radius = 14 + eased * (rp.maxRadius || 76);
      const alpha = (1 - k) * (rp.strength || 0.34);

      ctx.strokeStyle = `rgba(220, 253, 250, ${alpha.toFixed(4)})`;
      ctx.lineWidth = 1.2 - k * 0.55;
      ctx.beginPath();
      ctx.ellipse(rp.x * width, rp.y * height, radius, radius * 0.58, 0, 0, Math.PI * 2);
      ctx.stroke();

      if (age > 0.14 && age < 1.15) {
        const k2 = (age - 0.14) / 1.01;
        ctx.strokeStyle = `rgba(101, 201, 195, ${((1 - k2) * alpha * 0.55).toFixed(4)})`;
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.ellipse(rp.x * width, rp.y * height, radius * 0.64, radius * 0.37, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // 6. Specular-Rimmed Rising Air Bubbles (Strong plunge burst 15–31%, gentle ambient below)
  const plungeBurst = smoothstep(0.14, 0.22, progress) * (1 - smoothstep(0.28, 0.44, progress));
  const deepAmbient = smoothstep(0.20, 0.36, progress) * 0.34;
  const bubbleStrength = Math.max(plungeBurst, deepAmbient);
  if (bubbleStrength > 0.02) {
    ctx.save();
    const count = isCompactBudget ? 18 : 32;
    for (let i = 0; i < count; i += 1) {
      const seed = i * 1.6180339;
      const speed = 0.052 + (i % 6) * 0.014;
      const yFrac = 1 - ((t * speed + seed * 0.73) % 1.08);
      const xBase = 0.06 + ((seed * 3.17) % 0.88);
      const wobble = Math.sin(t * 1.7 + seed * 6) * 0.007;
      const bx = (xBase + wobble) * width;
      const by = yFrac * height;
      const r = (1.5 + (i % 5) * 1.05) * (0.72 + plungeBurst * 0.5);
      const alpha = (0.16 + 0.22 * (1 - Math.abs(yFrac - 0.45))) * bubbleStrength;

      ctx.strokeStyle = `rgba(232, 252, 252, ${alpha.toFixed(4)})`;
      ctx.lineWidth = 0.85;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = `rgba(255, 255, 255, ${(alpha * 1.35).toFixed(4)})`;
      ctx.beginPath();
      ctx.arc(bx - r * 0.32, by - r * 0.32, Math.max(0.55, r * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 7. Dappled Organic Water Caustics Shimmering over Coral Reef (45–100%)
  const causticPresence = smoothstep(0.45, 0.66, progress);
  if (causticPresence > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const nodes = isCompactBudget ? 12 : 20;
    for (let i = 0; i < nodes; i += 1) {
      const seed = i * 2.173;
      const u = (seed * 1.91) % 1;
      const v = (seed * 3.37) % 1;
      const cx = width * (0.05 + u * 0.9) + Math.sin(t * 0.86 + seed) * width * 0.018;
      const cy = height * (0.56 + v * 0.4) + Math.cos(t * 0.74 + seed * 1.3) * height * 0.012;
      const rx = width * (0.024 + (i % 4) * 0.011);
      const ry = rx * 0.24;
      const pulse = 0.45 + 0.55 * Math.sin(t * 1.45 + seed * 4.2);
      const alpha = (isCompactBudget ? 0.042 : 0.064) * pulse * causticPresence;

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rx);
      grad.addColorStop(0, `rgba(218, 253, 248, ${alpha.toFixed(4)})`);
      grad.addColorStop(0.55, `rgba(101, 201, 195, ${(alpha * 0.34).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(101, 201, 195, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, Math.sin(t * 0.38 + i) * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}
