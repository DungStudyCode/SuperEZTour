/**
 * WEB-PQ-02-REFINE · Pure Logic & Geometry Model for Interactive Signature Island Postcards (SC02)
 *
 * Single source of truth for:
 * - Deterministic reveal & interactive availability across the full 0% -> 100% scroll timeline
 * - Zero ghost-click protection for unrevealed or off-stage cards
 * - Responsive desktop Final Collection geometry (15-25% larger postcards, dynamic width/height clamping)
 * - Previous/Next detail navigation bounded strictly to currently revealed postcards
 */

export const POSTCARD_IDS = Object.freeze([
  'pearl-nature',
  'island-rhythm',
  'slow-living',
  'golden-moments',
]);

// Target scroll progress where each chapter holds center spotlight cleanly
export const CHAPTER_SCROLL_TARGETS = Object.freeze([0.2, 0.4, 0.6, 0.8]);

// Scroll progress thresholds where each postcard finishes entering visibly into the gallery
export const POSTCARD_REVEAL_THRESHOLDS = Object.freeze([0.0, 0.035, 0.055, 0.075]);

// Named semantic phases for audit matrices and data attributes
export const SC02_PHASES = Object.freeze({
  INITIAL_REVEAL: 'initial-reveal',
  CHAPTER_1: 'chapter-1',
  CHAPTER_2: 'chapter-2',
  CHAPTER_3: 'chapter-3',
  CHAPTER_4: 'chapter-4',
  FINAL_COLLECTION: 'final-collection',
});

/**
 * Clamp numeric value to [min, max].
 */
export function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

/**
 * Resolve semantic phase name from normalized SC02 timeline progress (0..1).
 */
export function getTimelinePhase(progress, { isLiteStatic = false } = {}) {
  if (isLiteStatic) return SC02_PHASES.FINAL_COLLECTION;
  const p = clamp(Number(progress) || 0, 0, 1);
  if (p < 0.1) return SC02_PHASES.INITIAL_REVEAL;
  if (p < 0.29) return SC02_PHASES.CHAPTER_1;
  if (p < 0.49) return SC02_PHASES.CHAPTER_2;
  if (p < 0.685) return SC02_PHASES.CHAPTER_3;
  if (p < 0.855) return SC02_PHASES.CHAPTER_4;
  return SC02_PHASES.FINAL_COLLECTION;
}

/**
 * Resolve currently spotlighted chapter index (0..3) from progress.
 */
export function getActiveChapterIndex(progress) {
  const p = clamp(Number(progress) || 0, 0, 1);
  if (p < 0.285) return 0;
  if (p < 0.485) return 1;
  if (p < 0.68) return 2;
  return 3;
}

/**
 * Determine which postcard indices (0..3) have been revealed in the timeline at `progress`.
 * Used for Previous/Next detail navigation:
 * - Strictly monotonic along scroll progress (0 -> [0] -> [0,1] -> [0,1,2] -> [0,1,2,3])
 * - Reverses deterministically on reverse scroll
 * - Always returns all 4 at Final Collection State (>= 0.855) or reduced-motion static mode
 */
export function getRevealedPostcardIndices(progress, { isLiteStatic = false, isCompact = false } = {}) {
  if (isLiteStatic) return [0, 1, 2, 3];
  const p = clamp(Number(progress) || 0, 0, 1);
  if (p >= 0.855) return [0, 1, 2, 3];

  // On compact mobile viewports, far-flank cards stay offscreen until they move into near-flank/center.
  // Align revealed set cleanly with cards that have genuinely appeared in the mobile viewport:
  // Ch1 (0..0.29): c0 center, c1 rightNear (at 0.035), c3 leftNear (at 0.075); c2 arrives in Ch2 (0.295)
  if (isCompact) {
    if (p < 0.035) return [0];
    if (p < 0.075) return [0, 1];
    if (p < 0.295) return [0, 1, 3];
    return [0, 1, 2, 3];
  }

  const out = [];
  for (let i = 0; i < POSTCARD_REVEAL_THRESHOLDS.length; i += 1) {
    if (p >= POSTCARD_REVEAL_THRESHOLDS[i]) {
      out.push(i);
    }
  }
  return out.length > 0 ? out : [0];
}

/**
 * Determine which postcard indices currently have a safe, visible on-stage hit target
 * (prevents ghost clicks on unrevealed or offscreen far-flank cards).
 */
export function getInteractivePostcardIndices(progress, { isLiteStatic = false, isCompact = false } = {}) {
  if (isLiteStatic) return [0, 1, 2, 3];
  const p = clamp(Number(progress) || 0, 0, 1);
  if (p >= 0.855) return [0, 1, 2, 3];

  if (!isCompact) {
    // Desktop: all cards revealed so far stay cleanly within the wide gallery stage
    return getRevealedPostcardIndices(p, { isLiteStatic: false, isCompact: false });
  }

  // Compact / Mobile: only center + near flanking cards have safe on-screen hit targets;
  // far-flank card sits off the narrow screen edge and MUST have pointer-events disabled (zero ghost clicks).
  if (p < 0.035) return [0];
  if (p < 0.075) return [0, 1];
  if (p < 0.295) return [0, 1, 3]; // c0 center, c1 rightNear, c3 leftNear (c2 is rightFar offscreen)
  if (p < 0.495) return [0, 1, 2]; // c1 center, c0 leftNear, c2 rightNear (c3 is leftFar offscreen)
  if (p < 0.685) return [1, 2, 3]; // c2 center, c1 leftNear, c3 rightNear (c0 is leftFar offscreen)
  return [0, 2, 3]; // c3 center, c2 leftNear, c0 rightNear (c1 is leftFar offscreen)
}

/**
 * Compute navigable postcard IDs inside Detail View.
 * Guarantees the opened card ID is always present and preserves canonical 01->04 order.
 */
export function getNavigablePostcardIds(cards, progress, openedId, options = {}) {
  const revealedIdxSet = new Set(getRevealedPostcardIndices(progress, options));
  const openedIdx = cards.findIndex((c) => c.id === openedId);
  if (openedIdx >= 0) {
    revealedIdxSet.add(openedIdx);
  }
  return cards
    .filter((_, idx) => revealedIdxSet.has(idx))
    .map((c) => c.id);
}

/**
 * Compute adjacent postcard ID for Previous/Next controls inside Detail View.
 */
export function getAdjacentPostcardId(currentId, navigableIds, direction) {
  if (!Array.isArray(navigableIds) || navigableIds.length <= 1) return null;
  const idx = navigableIds.indexOf(currentId);
  if (idx < 0) return null;
  const nextIdx = idx + (direction === 'next' ? 1 : -1);
  if (nextIdx < 0 || nextIdx >= navigableIds.length) return null;
  return navigableIds[nextIdx];
}

/**
 * Compute responsive multi-layer stage positions dynamically from actual stage & card dimensions.
 *
 * WEB-PQ-02-REFINE — COMPACT CINEMATIC POSTCARD COMPOSITION:
 * - Anchors all 4 postcards inside ONE centered stage (1100–1240px max on Desktop/4K/Ultrawide)
 *   so cards never drift toward viewport edges on wide screens.
 * - Keeps active postcard prominent at center (xPercent: 0, zIndex: 14).
 * - Pulls near & far flanking cards close as a unified fanned collection so EVERY inactive card
 *   retains >= 62% visible width (Card 03 is never buried behind Card 02 or clipped off-screen).
 * - Uses balanced 22–28px gaps in Final Collection inside the exact same centered stage.
 */
export function computeStagePositions({
  viewportWidth = 1440,
  viewportHeight = 900,
  stageWidth = 1220,
  stageHeight = 380,
  cardWidth = 500,
  cardHeight = 336,
} = {}) {
  const isCompact = viewportWidth <= 900;
  const safeCardW = Math.max(240, cardWidth);
  const safeCardH = Math.max(165, cardHeight);
  const safeStageW = Math.max(300, stageWidth);
  const safeStageH = Math.max(210, stageHeight);

  if (isCompact) {
    // 2x2 collection spread scaled cleanly inside mobile/tablet stage
    const maxWScale = (safeStageW * 0.455) / safeCardW;
    const maxHScale = (safeStageH * 0.455) / safeCardH;
    const gridScale = clamp(Math.min(maxWScale, maxHScale), 0.38, 0.54);
    const xOff = clamp(((safeStageW * 0.245) / safeCardW) * 100, 23, 34);
    const yOff = clamp(((safeStageH * 0.25) / safeCardH) * 100, 23, 33);

    // Center card stays prominent while flanking peeks hug tightly inside narrow screens
    const centerScale = clamp((safeStageH * 0.92) / safeCardH, 0.72, 1.0);
    const nearScale = +(centerScale * 0.58).toFixed(3);
    const farScale = +(centerScale * 0.44).toFixed(3);

    return {
      isCompact: true,
      center: { xPercent: 0, yPercent: 0, scale: +centerScale.toFixed(3), rotation: -0.4, opacity: 1, zIndex: 14 },
      leftNear: { xPercent: -64, yPercent: 6, scale: nearScale, rotation: -4.8, opacity: 0.86, zIndex: 6 },
      leftFar: { xPercent: -108, yPercent: 12, scale: farScale, rotation: -7.5, opacity: 0.0, zIndex: 2 },
      rightNear: { xPercent: 64, yPercent: 6, scale: nearScale, rotation: 4.8, opacity: 0.86, zIndex: 6 },
      rightFar: { xPercent: 108, yPercent: 12, scale: farScale, rotation: 7.5, opacity: 0.0, zIndex: 2 },
      grid: [
        { xPercent: -xOff, yPercent: -yOff, scale: +gridScale.toFixed(3), rotation: -1.6, opacity: 1, zIndex: 10 },
        { xPercent: xOff, yPercent: -yOff, scale: +gridScale.toFixed(3), rotation: 1.4, opacity: 1, zIndex: 10 },
        { xPercent: -xOff, yPercent: yOff, scale: +gridScale.toFixed(3), rotation: 1.4, opacity: 1, zIndex: 10 },
        { xPercent: xOff, yPercent: yOff, scale: +gridScale.toFixed(3), rotation: -1.6, opacity: 1, zIndex: 10 },
      ],
    };
  }

  // Desktop (> 900px) — Strictly bounded within centered stage (never scaled by full 4K/Ultrawide width)
  const boundedStageW = Math.min(safeStageW, 1240);
  const centerScale = clamp((safeStageH * 0.94) / safeCardH, 0.72, 1.0);
  const centerRenderedW = safeCardW * centerScale;

  // Compact fanned proportions so EVERY inactive card sits close AND retains >= 62% visible width
  const nearScale = +(centerScale * 0.56).toFixed(3);
  const farScale = +(centerScale * 0.455).toFixed(3);
  const nearRenderedW = safeCardW * nearScale;
  const farRenderedW = safeCardW * farScale;

  // Place near cards softly tucked behind active card (~20-26% tucked behind center, 74-80% visible)
  const maxAllowedOuterHalf = boundedStageW * 0.492; // Stay strictly inside centered stage with edge safety
  const idealNearCenterPx = centerRenderedW * 0.5 + nearRenderedW * 0.5 - nearRenderedW * 0.22;
  // Place far card tucked gently behind near card (~28-34% overlapped, ~66-72% clearly visible!)
  const idealFarCenterPx = idealNearCenterPx + nearRenderedW * 0.5 + farRenderedW * 0.5 - farRenderedW * 0.30;

  // If the stage is tighter (e.g. 1024px–1180px laptop), compress uniformly while keeping far edge inside bounds
  const requiredOuterHalf = idealFarCenterPx + farRenderedW * 0.52;
  const compress = requiredOuterHalf > maxAllowedOuterHalf
    ? Math.max(0.76, maxAllowedOuterHalf / requiredOuterHalf)
    : 1.0;

  const nearCenterPx = idealNearCenterPx * compress;
  const farCenterPx = Math.min(idealFarCenterPx * compress, maxAllowedOuterHalf - farRenderedW * 0.52);

  const nearX = +((nearCenterPx / safeCardW) * 100).toFixed(2);
  const farX = +((farCenterPx / safeCardW) * 100).toFixed(2);

  // Final Collection 4-across inside the same unified stage with compact 24–30px visual spacing
  const gapPx = clamp(boundedStageW * 0.022, 22, 30);
  const targetCollectionW = Math.min(boundedStageW - 16, 1200);
  const availCardW = (targetCollectionW - gapPx * 3 - 20) / 4;
  const scaleByW = availCardW / safeCardW;
  const scaleByH = (safeStageH * 0.85) / safeCardH;
  const gridScale = clamp(Math.min(scaleByW, scaleByH), 0.44, 0.62);

  const renderedGridW = safeCardW * gridScale;
  const stepPx = renderedGridW + gapPx;
  const innerX = +(((stepPx * 0.5) / safeCardW) * 100).toFixed(2);
  const outerX = +(((stepPx * 1.5) / safeCardW) * 100).toFixed(2);

  return {
    isCompact: false,
    center: { xPercent: 0, yPercent: 0, scale: +centerScale.toFixed(3), rotation: -0.35, opacity: 1, zIndex: 14 },
    leftNear: { xPercent: -nearX, yPercent: 4.5, scale: nearScale, rotation: -3.6, opacity: 0.94, zIndex: 8 },
    leftFar: { xPercent: -farX, yPercent: -3.5, scale: farScale, rotation: -6.2, opacity: 0.88, zIndex: 4 },
    rightNear: { xPercent: nearX, yPercent: 4.5, scale: nearScale, rotation: 3.6, opacity: 0.94, zIndex: 8 },
    rightFar: { xPercent: farX, yPercent: -3.5, scale: farScale, rotation: 6.2, opacity: 0.88, zIndex: 4 },
    grid: [
      { xPercent: -outerX, yPercent: 1.8, scale: +gridScale.toFixed(3), rotation: -1.8, opacity: 1, zIndex: 10 },
      { xPercent: -innerX, yPercent: -1.6, scale: +gridScale.toFixed(3), rotation: 1.2, opacity: 1, zIndex: 11 },
      { xPercent: innerX, yPercent: 1.6, scale: +gridScale.toFixed(3), rotation: -1.2, opacity: 1, zIndex: 11 },
      { xPercent: outerX, yPercent: -1.8, scale: +gridScale.toFixed(3), rotation: 1.8, opacity: 1, zIndex: 10 },
    ],
  };
}
