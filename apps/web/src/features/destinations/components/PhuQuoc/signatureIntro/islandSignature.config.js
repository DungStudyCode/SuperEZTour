/**
 * Super EZ Tour — WEB-PQ-09
 * PA3 Signature Destination Cinematic Intro Configuration & Deterministic Timeline
 *
 * Applies uniformly across all 6 Island Universe Worlds:
 *   01 bac-dao       — BẮC ĐẢO            / 푸꾸옥 북부      / North Phu Quoc
 *   02 trung-tam-tay — TRUNG TÂM & TÂY ĐẢO / 푸꾸옥 중부 & 서부 / Central & West Coast
 *   03 dong-dao      — ĐÔNG ĐẢO           / 푸꾸옥 동부      / East Phu Quoc
 *   04 nam-dao       — NAM ĐẢO            / 푸꾸옥 남부      / South Phu Quoc
 *   05 cum-ba-dao    — CỤM 3 ĐẢO          / 푸꾸옥 3섬       / Three Islands
 *   06 hon-thom      — HÒN THƠM           / 혼똔 섬           / Hon Thom
 */

export const SIGNATURE_EYEBROW = 'SUPER EZ TOUR · ISLAND COLLECTION';

export const ISLAND_SIGNATURE_CONFIG = Object.freeze({
  'bac-dao': {
    worldId: 'bac-dao',
    orderCode: '01',
    headlineVi: ['BẮC ĐẢO'],
    headlineKo: ['푸꾸옥 북부'],
    signatureText: 'North Phu Quoc',
    cameraMode: 'push-in',
    objectPosition: '50% 60%',
    scrimTone: 'natural',
    isMultiline: false,
    signatureScale: 0.72,
    signatureOverlapPct: -0.14,
  },
  'trung-tam-tay': {
    worldId: 'trung-tam-tay',
    orderCode: '02',
    headlineVi: ['TRUNG TÂM &', 'TÂY ĐẢO'],
    headlineKo: ['푸꾸옥', '중부 & 서부'],
    signatureText: 'Central & West Coast',
    cameraMode: 'horizon-glide',
    objectPosition: '50% 56%',
    scrimTone: 'warm',
    isMultiline: true,
    signatureScale: 0.80,
    signatureOverlapPct: -0.10,
  },
  'dong-dao': {
    worldId: 'dong-dao',
    orderCode: '03',
    headlineVi: ['ĐÔNG ĐẢO'],
    headlineKo: ['푸꾸옥 동부'],
    signatureText: 'East Phu Quoc',
    cameraMode: 'village-pan',
    objectPosition: '50% 56%',
    scrimTone: 'warm',
    isMultiline: false,
    signatureScale: 0.72,
    signatureOverlapPct: -0.14,
  },
  'nam-dao': {
    worldId: 'nam-dao',
    orderCode: '04',
    headlineVi: ['NAM ĐẢO'],
    headlineKo: ['푸꾸옥 남부'],
    signatureText: 'South Phu Quoc',
    cameraMode: 'arch-reveal',
    objectPosition: '50% 52%',
    scrimTone: 'ocean',
    isMultiline: false,
    signatureScale: 0.74,
    signatureOverlapPct: -0.14,
  },
  'cum-ba-dao': {
    worldId: 'cum-ba-dao',
    orderCode: '05',
    headlineVi: ['CỤM 3 ĐẢO'],
    headlineKo: ['푸꾸옥 3섬'],
    signatureText: 'Three Islands',
    cameraMode: 'aerial-push',
    objectPosition: '50% 54%',
    scrimTone: 'ocean',
    isMultiline: false,
    signatureScale: 0.74,
    signatureOverlapPct: -0.14,
  },
  'hon-thom': {
    worldId: 'hon-thom',
    orderCode: '06',
    headlineVi: ['HÒN THƠM'],
    headlineKo: ['혼똔 섬'],
    signatureText: 'Hon Thom',
    cameraMode: 'cable-rise',
    objectPosition: '50% 50%',
    scrimTone: 'ocean',
    isMultiline: false,
    signatureScale: 0.70,
    signatureOverlapPct: -0.15,
  },
});

export function clamp01(v) {
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function easeOutCubic(t) {
  const c = clamp01(t);
  return 1 - (1 - c) ** 3;
}

export function easeInOutCubic(t) {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - ((-2 * c + 2) ** 3) / 2;
}

/**
 * Pure deterministic mapping from intro scroll progress p ∈ [0..1]
 * to every visual layer of the PA3 Signature Destination timeline.
 *
 * 0.00–0.10: Establishing Shot (headline already recognizable, eyebrow appears)
 * 0.10–0.25: Monumental Title Reveal (0.94 -> 1.00, subtle rise inside mask)
 * 0.25–0.55: Signature Writing (stroke-by-stroke Champagne Gold calligraphy)
 * 0.55–0.65: Chapter Navigation Reveal (rail draws L->R, dots stagger, arrows last)
 * 0.65–0.80: Reading & Appreciation Hold (full PA3 showcase composition)
 * 0.80–0.95: Cinematic Separation (eyebrow fades, title lifts up, signature drifts down)
 * 0.95–1.00: Seamless Transition into Chapter 01 content (zero flash, zero overlap)
 */
export function computeSignatureTimeline(rawProgress) {
  const p = clamp01(rawProgress);

  // Tầng 1 — Brand Eyebrow
  const eyebrowIn = 0.72 + 0.28 * easeOutCubic(p / 0.10);
  const eyebrowOut = 1 - easeInOutCubic((p - 0.79) / 0.08);
  const eyebrowOp = clamp01(eyebrowIn * eyebrowOut);
  const eyebrowY = -18 * easeInOutCubic((p - 0.79) / 0.10);

  // Tầng 2 — Monumental Serif Headline
  const titleReveal = easeOutCubic((p - 0.02) / 0.23);
  const titleSep = easeInOutCubic((p - 0.80) / 0.14);
  const titleOp = clamp01((0.92 + 0.08 * titleReveal) * (1 - titleSep));
  const titleScale = 0.94 + 0.06 * titleReveal + 0.02 * titleSep;
  const titleY = 18 * (1 - titleReveal) - 52 * titleSep;

  // Tầng 3 — Handwritten Gold Signature (exact 25% -> 55% writing window)
  const sigWrite = clamp01((p - 0.25) / 0.30);
  const sigSep = easeInOutCubic((p - 0.82) / 0.14);
  const sigOp = clamp01((p >= 0.22 ? 1 : easeOutCubic((p - 0.18) / 0.05)) * (1 - sigSep));
  const sigY = 38 * sigSep;

  // Tầng 4 — Chapter Progress Rail (55% -> 65%)
  const navDraw = easeOutCubic((p - 0.55) / 0.08);
  const navDots = easeOutCubic((p - 0.57) / 0.07);
  const navArrows = easeOutCubic((p - 0.61) / 0.05);
  const navOut = 1 - easeInOutCubic((p - 0.80) / 0.11);
  const navOp = clamp01(easeOutCubic((p - 0.54) / 0.04) * navOut);
  const navY = 14 * (1 - easeOutCubic((p - 0.54) / 0.07)) + 16 * (1 - navOut);

  // Overall overlay fade for final 95–100% seamless handoff
  const stageFade = 1 - easeInOutCubic((p - 0.94) / 0.06);

  return {
    p,
    eyebrowOp,
    eyebrowY,
    titleOp,
    titleScale,
    titleY,
    sigWrite,
    sigOp,
    sigY,
    navDraw,
    navDots,
    navArrows,
    navOp,
    navY,
    stageFade,
    isPulseActive: p >= 0.58 && p <= 0.82,
  };
}
