/**
 * Single-source-of-truth Scroll + Click controller for Screen 04 / Scene 02 (6 Sequential Topics).
 *
 * Supports weighted topic slots (extra scroll runway for Mountains 4-tier Elevation Journey V2
 * and Rivers 4-waypoint Interactive River Journey V2) while preserving exact bidirectional
 * synchronization between GSAP ScrollTrigger, Lenis, Vertical Photo Navigation clicks,
 * Mountain Elevation Tier clicks, and River Waypoint clicks.
 */

export const NATURE_TOPIC_COUNT = 6;
export const NATURE_TOPIC_COVER_HOLD_OFFSET = 0.14;

/**
 * Weighted topic durations inside Scene 02's sequential 6-topic zone:
 *   0 Ocean (300) · 1 Forest (300) · 2 Mountains (620 for 4-tier descent) ·
 *   3 Caves (300) · 4 Rivers (620 for 4-waypoint SVG journey) · 5 Waterfalls (300) => Total = 2440 units
 */
export const NATURE_TOPIC_WEIGHTS = Object.freeze([300, 300, 620, 300, 620, 300]);

/** Per-topic State A Cover hold offsets (equal ~45-unit feel regardless of slot weight) */
export const NATURE_TOPIC_COVER_OFFSETS = Object.freeze([0.14, 0.14, 0.08, 0.14, 0.08, 0.14]);

/**
 * Mountains State B Interactive sub-band inside Slot 2 (localP in [0.19 .. 0.81] => 384 units):
 *   00-05% Reveal · 05-22% Tier 0 (Summit) · 22-27% T0->1 · 27-44% Tier 1 (Ridge) ·
 *   44-49% T1->2 · 49-66% Tier 2 (Road) · 66-71% T2->3 · 71-92% Tier 3 (Coast) · 92-100% Exit
 */
export const MOUNTAIN_INTERACTIVE_START = 0.19;
export const MOUNTAIN_INTERACTIVE_END = 0.81;
export const MOUNTAIN_INTERACTIVE_SPAN = MOUNTAIN_INTERACTIVE_END - MOUNTAIN_INTERACTIVE_START;

/** Normalized sub-progress hold centers (mP in 0..1) for each of the 4 Mountain tiers (Top -> Bottom) */
export const MOUNTAIN_TIER_HOLD_MP = Object.freeze([0.135, 0.355, 0.575, 0.815]);

/** Slot-local progress offsets (localP in 0..1) corresponding to each Mountain tier's hold center */
export const MOUNTAIN_TIER_HOLD_LOCAL_P = Object.freeze(
  MOUNTAIN_TIER_HOLD_MP.map((mP) => +(MOUNTAIN_INTERACTIVE_START + mP * MOUNTAIN_INTERACTIVE_SPAN).toFixed(4))
);

/** Resolve active Mountain tier index (0..3, Top -> Bottom) from normalized mP (0..1) */
export function resolveMountainTierFromMP(mP) {
  const p = Math.max(0, Math.min(1, mP));
  if (p >= 0.685) return 3; // 04. Ven biển & Chân núi
  if (p >= 0.465) return 2; // 03. Cung đường sườn núi
  if (p >= 0.245) return 1; // 02. Sườn núi cao
  return 0;                 // 01. Đỉnh núi & Biển mây
}

/**
 * Rivers State B Interactive sub-band inside Slot 4 (localP in [0.19 .. 0.81] => 384 units):
 *   00-15% Hold 01 (Sông Cu Đê)   · 15-28% Glide 01 -> 02
 *   28-42% Hold 02 (Đôi bờ Hàn)   · 42-55% Glide 02 -> 03
 *   55-69% Hold 03 (Hướng Sơn Trà)· 69-82% Glide 03 -> 04
 *   82-100% Hold 04 (Cửa sông Hàn)
 */
export const RIVER_INTERACTIVE_START = 0.19;
export const RIVER_INTERACTIVE_END = 0.81;
export const RIVER_INTERACTIVE_SPAN = RIVER_INTERACTIVE_END - RIVER_INTERACTIVE_START;

/** Normalized sub-progress hold centers (rP in 0..1) for each of the 4 River stops */
export const RIVER_STOP_HOLD_RP = Object.freeze([0.075, 0.35, 0.62, 0.9]);

/** Slot-local progress offsets (localP in 0..1) corresponding to each River stop's hold center */
export const RIVER_STOP_HOLD_LOCAL_P = Object.freeze(
  RIVER_STOP_HOLD_RP.map((rP) => +(RIVER_INTERACTIVE_START + rP * RIVER_INTERACTIVE_SPAN).toFixed(4))
);

/** Default normalized path-length fractions for the 4 River waypoints along the SVG curve */
export const RIVER_DEFAULT_NODE_FRACTIONS = Object.freeze([0, 0.365, 0.675, 1]);

function easeSmooth(edge0, edge1, x) {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const u = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return u * u * (3 - 2 * u);
}

/**
 * Resolve active River stop index (0..3) and exact SVG curve fraction (0..1) from normalized rP (0..1).
 * Keeps the current stop's content visible while the orb glides along the curve toward the next stop,
 * switching cleanly as the orb reaches the target waypoint.
 */
export function resolveRiverJourneyFromRP(rP, nodeFractions = RIVER_DEFAULT_NODE_FRACTIONS) {
  const p = Math.max(0, Math.min(1, rP));
  const f0 = nodeFractions[0] ?? 0;
  const f1 = nodeFractions[1] ?? 0.365;
  const f2 = nodeFractions[2] ?? 0.675;
  const f3 = nodeFractions[3] ?? 1;

  let pathFrac = f0;
  let isMoving = false;
  if (p <= 0.15) {
    pathFrac = f0;
  } else if (p < 0.28) {
    pathFrac = f0 + (f1 - f0) * easeSmooth(0.15, 0.28, p);
    isMoving = true;
  } else if (p <= 0.42) {
    pathFrac = f1;
  } else if (p < 0.55) {
    pathFrac = f1 + (f2 - f1) * easeSmooth(0.42, 0.55, p);
    isMoving = true;
  } else if (p <= 0.69) {
    pathFrac = f2;
  } else if (p < 0.82) {
    pathFrac = f2 + (f3 - f2) * easeSmooth(0.69, 0.82, p);
    isMoving = true;
  } else {
    pathFrac = f3;
  }

  let activeIdx = 0;
  if (p >= 0.812) activeIdx = 3;
  else if (p >= 0.542) activeIdx = 2;
  else if (p >= 0.272) activeIdx = 1;

  return { activeIdx, pathFrac, isMoving };
}

function buildNormalizedBounds(weights) {
  const arr = Array.isArray(weights) && weights.length > 0 ? weights : NATURE_TOPIC_WEIGHTS;
  const total = arr.reduce((sum, w) => sum + (w > 0 ? w : 1), 0);
  const bounds = [];
  let acc = 0;
  for (let i = 0; i < arr.length; i += 1) {
    const w = arr[i] > 0 ? arr[i] : 1;
    const start = acc / total;
    acc += w;
    const end = acc / total;
    bounds.push({ start, end, span: end - start });
  }
  return bounds;
}

export function resolveTopicProgress(
  scrollY,
  rangeStart,
  rangeEnd,
  weightsOrCount = NATURE_TOPIC_WEIGHTS
) {
  if (!(rangeEnd > rangeStart)) {
    return { inRange: false, topicIdx: 0, localP: 0, overallP: 0 };
  }
  const weights = Array.isArray(weightsOrCount)
    ? weightsOrCount
    : Array.from({ length: weightsOrCount || NATURE_TOPIC_COUNT }, () => 1);
  const bounds = buildNormalizedBounds(weights);

  const raw = (scrollY - rangeStart) / (rangeEnd - rangeStart);
  const clamped = Math.max(0, Math.min(1, raw));

  let topicIdx = bounds.length - 1;
  let localP = 1;
  for (let i = 0; i < bounds.length; i += 1) {
    if (clamped < bounds[i].end || i === bounds.length - 1) {
      topicIdx = i;
      localP = bounds[i].span > 0 ? Math.max(0, Math.min(1, (clamped - bounds[i].start) / bounds[i].span)) : 0;
      break;
    }
  }

  return {
    inRange: raw >= 0 && raw <= 1,
    topicIdx,
    localP,
    overallP: clamped,
  };
}

export function createNatureNav({
  getRange,
  onSync,
  jump,
  weights = NATURE_TOPIC_WEIGHTS,
}) {
  const bounds = buildNormalizedBounds(weights);
  const count = bounds.length;
  let currentIdx = -1;

  const sync = (force = false) => {
    const [a, b] = getRange();
    if (!(b > a)) return null;
    const state = resolveTopicProgress(window.scrollY, a, b, weights);
    if (force || state.topicIdx !== currentIdx) {
      currentIdx = state.topicIdx;
    }
    onSync?.(state);
    return state;
  };

  const go = (index, localOffset = null) => {
    const [a, b] = getRange();
    if (!(b > a)) return;
    const safeIdx = Math.max(0, Math.min(count - 1, index));
    const fallbackOffset = NATURE_TOPIC_COVER_OFFSETS[safeIdx] ?? NATURE_TOPIC_COVER_HOLD_OFFSET;
    const resolvedOffset = typeof localOffset === 'number' ? localOffset : fallbackOffset;
    const safeOffset = Math.max(0.02, Math.min(0.95, resolvedOffset));
    const slot = bounds[safeIdx];
    const normalizedP = slot.start + slot.span * safeOffset;
    const targetY = Math.round(a + (b - a) * normalizedP);
    jump(targetY);
    window.requestAnimationFrame(() => sync(true));
  };

  return {
    go,
    sync,
    destroy() {
      currentIdx = -1;
    },
  };
}

export default createNatureNav;
