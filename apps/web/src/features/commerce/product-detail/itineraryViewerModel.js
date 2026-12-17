import { contentOf, localized, selectedPackage } from './private-tour/privateTourPresentation.js';

/**
 * Normalize itinerary days from any canonical product shape:
 * 1) product.itinerary (Admin Catalog structured itinerary)
 * 2) selectedPackage(product, selection)?.itinerary or product.privateTour?.itinerary
 * 3) product.content blocks with kind === 'section' (fallback editorial itinerary)
 */
export function normalizeItineraryDays(product, selection = {}) {
  if (!product) return [];

  const adminDays = Array.isArray(product.itinerary) && product.itinerary.length > 0
    ? product.itinerary.map((day, idx) => ({
        id: day.id ?? `day-${idx + 1}`,
        day: day.dayNumber ?? idx + 1,
        title: { ko: day.titleKo || day.titleVi || '', vi: day.titleVi || day.titleKo || '' },
        overview: { ko: day.overviewKo || '', vi: day.overviewVi || '' },
        location: day.location || '',
        meals: day.meals ?? null,
        accommodation: { ko: day.accommodationKo || '', vi: day.accommodationVi || '' },
        transport: { ko: day.transportKo || '', vi: day.transportVi || '' },
        image: day.image?.url ? day.image : null,
        images: Array.isArray(day.images) ? day.images : [],
        activities: (day.activities ?? []).map((act, aIdx) => ({
          id: act.id ?? `act-${idx}-${aIdx}`,
          time: act.startTime ? (act.endTime ? `${act.startTime}–${act.endTime}` : act.startTime) : '',
          location: act.location || '',
          text: { ko: act.titleKo || act.titleVi || '', vi: act.titleVi || act.titleKo || '' },
          description: { ko: act.descriptionKo || '', vi: act.descriptionVi || '' },
          image: act.image || (act.imageUrl ? { url: act.imageUrl } : null),
        })),
      }))
    : [];

  if (adminDays.length > 0) return adminDays;

  const pkgDays = selectedPackage(product, selection)?.itinerary ?? product.privateTour?.itinerary ?? [];
  if (pkgDays.length > 0) {
    return pkgDays.map((day, idx) => ({
      id: day.id ?? `pkg-day-${idx + 1}`,
      day: day.day ?? idx + 1,
      title: day.title ?? { ko: '', vi: '' },
      overview: day.overview ?? { ko: '', vi: '' },
      location: day.location || '',
      meals: day.meals ?? null,
      accommodation: day.accommodation ?? { ko: '', vi: '' },
      transport: day.transport ?? { ko: '', vi: '' },
      image: day.image ? (typeof day.image === 'string' ? { url: day.image } : day.image) : null,
      images: Array.isArray(day.images) ? day.images : [],
      activities: (day.activities ?? []).map((act, aIdx) => ({
        id: act.id ?? `pkg-act-${idx}-${aIdx}`,
        time: act.time || '',
        location: act.location || '',
        text: typeof act === 'string' ? { ko: act, vi: act } : (act.text ?? act.title ?? { ko: '', vi: '' }),
        description: act.description ?? { ko: '', vi: '' },
        image: act.image || null,
      })),
    }));
  }

  return contentOf(product, 'section').map((sec, idx) => ({
    id: sec.id ?? `sec-${idx + 1}`,
    day: idx + 1,
    title: sec.heading ?? { ko: '', vi: '' },
    overview: { ko: '', vi: '' },
    location: '',
    meals: null,
    accommodation: { ko: '', vi: '' },
    transport: { ko: '', vi: '' },
    image: null,
    images: [],
    activities: [
      {
        id: `${sec.id ?? idx}-body`,
        time: '',
        location: '',
        text: sec.body ?? { ko: '', vi: '' },
        description: { ko: '', vi: '' },
        image: null,
      },
    ],
  }));
}

/**
 * Determine navigation display flags based on product format and normalized days.
 * Single-day tours never render redundant day sidebar or Prev/Next footer controls.
 */
export function getItineraryViewerMode(product, days) {
  const count = Array.isArray(days) ? days.length : 0;
  const isDayTour =
    ['day', 'half-day'].includes(product?.serviceFormat) ||
    product?.privateTour?.kind === 'daily';
  const isSingleDay = count <= 1 || (isDayTour && count <= 1);
  const showDayNavigation = !isDayTour && count > 1;
  const isFlexibleTour = product?.serviceFormat === 'flexible';

  return {
    dayCount: count,
    isDayTour,
    isSingleDay,
    showDayNavigation,
    isFlexibleTour,
  };
}

/**
 * Extract a concise sidebar/tab subtitle for a day entry.
 */
export function extractDaySubtitle(entry, locale) {
  if (!entry) return '';
  if (entry.location && entry.location.trim()) return entry.location.trim();

  const title = localized(entry.title, locale).trim();
  if (title) return title;

  for (const act of entry.activities ?? []) {
    const loc = act?.location?.trim();
    if (loc) {
      const concise = loc.split(/[–—\-|,]/)[0]?.trim() || loc;
      if (concise) return concise;
    }
  }
  return '';
}

export function formatDayBadge(dayNumber, locale) {
  const num = Number(dayNumber) || 1;
  if (locale === 'ko') return `${num}일차`;
  return `Ngày ${String(num).padStart(2, '0')}`;
}

export function formatMealParts(meals, locale) {
  if (!meals) return [];
  return [
    meals.breakfast && (locale === 'ko'
      ? `조식${meals.breakfastNoteKo ? ` (${meals.breakfastNoteKo})` : ''}`
      : `Sáng${meals.breakfastNoteVi ? ` (${meals.breakfastNoteVi})` : ''}`),
    meals.lunch && (locale === 'ko'
      ? `중식${meals.lunchNoteKo ? ` (${meals.lunchNoteKo})` : ''}`
      : `Trưa${meals.lunchNoteVi ? ` (${meals.lunchNoteVi})` : ''}`),
    meals.dinner && (locale === 'ko'
      ? `석식${meals.dinnerNoteKo ? ` (${meals.dinnerNoteKo})` : ''}`
      : `Tối${meals.dinnerNoteVi ? ` (${meals.dinnerNoteVi})` : ''}`),
  ].filter(Boolean);
}

export function clampDayIndex(index, totalDays) {
  if (!Number.isFinite(totalDays) || totalDays <= 0) return 0;
  return Math.min(Math.max(0, Math.trunc(index)), totalDays - 1);
}
