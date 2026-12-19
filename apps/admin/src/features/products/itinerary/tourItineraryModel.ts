import {activityWindow} from './activityTime.ts';
import type { AdminFieldIssue } from '../../../api/client';
import type {
  CatalogContent,
  ItineraryActivity,
  ItineraryDay,
  ItineraryImage,
  TourItinerary,
} from '../drafts';

export type ItineraryMode = 'day' | 'multi-day' | 'flexible';
export type DayCompletionStatus = 'complete' | 'partial' | 'empty';

export function makeItineraryId(prefix: string): string {
  const rand = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${rand}`;
}

export function createEmptyActivity(seed?: Partial<ItineraryActivity>): ItineraryActivity {
  return {
    id: makeItineraryId('act'),
    startTime: seed?.startTime ?? null,
    endTime: seed?.endTime ?? null,
    titleVi: seed?.titleVi ?? '',
    titleKo: seed?.titleKo ?? '',
    descriptionVi: seed?.descriptionVi ?? '',
    descriptionKo: seed?.descriptionKo ?? '',
    location: seed?.location ?? '',
    image: seed?.image ? { ...seed.image, id: makeItineraryId('img') } : null,
  };
}

export function createEmptyDay(dayNumber: number, seed?: Partial<ItineraryDay>): ItineraryDay {
  return {
    id: makeItineraryId('day'),
    dayNumber,
    titleVi: seed?.titleVi ?? '',
    titleKo: seed?.titleKo ?? '',
    overviewVi: seed?.overviewVi ?? '',
    overviewKo: seed?.overviewKo ?? '',
    meals: {
      breakfast: seed?.meals?.breakfast ?? false,
      breakfastNoteVi: seed?.meals?.breakfastNoteVi ?? '',
      breakfastNoteKo: seed?.meals?.breakfastNoteKo ?? '',
      lunch: seed?.meals?.lunch ?? false,
      lunchNoteVi: seed?.meals?.lunchNoteVi ?? '',
      lunchNoteKo: seed?.meals?.lunchNoteKo ?? '',
      dinner: seed?.meals?.dinner ?? false,
      dinnerNoteVi: seed?.meals?.dinnerNoteVi ?? '',
      dinnerNoteKo: seed?.meals?.dinnerNoteKo ?? '',
    },
    accommodationVi: seed?.accommodationVi ?? '',
    accommodationKo: seed?.accommodationKo ?? '',
    transportVi: seed?.transportVi ?? '',
    transportKo: seed?.transportKo ?? '',
    images: (seed?.images ?? []).map((img) => ({ ...img, id: makeItineraryId('img') })),
    activities: (seed?.activities ?? []).map((act) => createEmptyActivity(act)),
  };
}

export function resolveItineraryMode(serviceFormat: string | null | undefined): ItineraryMode {
  if (serviceFormat === 'day' || serviceFormat === 'half-day') return 'day';
  if (serviceFormat === 'multi-day') return 'multi-day';
  return 'flexible';
}

export function resolveExpectedDayCount(
  serviceFormat: string | null | undefined,
  durationMinutes: string | number | null | undefined
): number | null {
  const mode = resolveItineraryMode(serviceFormat);
  if (mode === 'day') return 1;
  if (mode === 'flexible') return null;
  const mins = typeof durationMinutes === 'string' ? Number(durationMinutes) : durationMinutes;
  if (!mins || !Number.isFinite(mins) || mins < 1440) return 1;
  return Math.max(1, Math.min(30, Math.round(mins / 1440)));
}

export function dayHasContent(day: ItineraryDay): boolean {
  return Boolean(
    day.titleVi.trim() ||
      day.titleKo.trim() ||
      day.overviewVi.trim() ||
      day.overviewKo.trim() ||
      day.accommodationVi.trim() ||
      day.accommodationKo.trim() ||
      day.transportVi.trim() ||
      day.transportKo.trim() ||
      day.meals.breakfast ||
      day.meals.lunch ||
      day.meals.dinner ||
      day.images.length > 0 ||
      day.activities.some(
        (a) =>
          a.titleVi.trim() ||
          a.titleKo.trim() ||
          a.descriptionVi.trim() ||
          a.descriptionKo.trim() ||
          (a.location ?? '').trim() ||
          a.startTime ||
          a.endTime ||
          a.image
      )
  );
}

export function hydrateItinerary(
  saved: TourItinerary | undefined,
  legacyContent: CatalogContent[] | undefined,
  serviceFormat: string | null | undefined,
  durationMinutes: string | number | null | undefined
): TourItinerary {
  if (saved?.days && saved.days.length > 0) {
    return {
      days: saved.days.map((day, idx) => ({
        ...createEmptyDay(idx + 1),
        ...day,
        dayNumber: idx + 1,
        meals: {
          breakfast: Boolean(day.meals?.breakfast),
          breakfastNoteVi: day.meals?.breakfastNoteVi ?? '',
          breakfastNoteKo: day.meals?.breakfastNoteKo ?? '',
          lunch: Boolean(day.meals?.lunch),
          lunchNoteVi: day.meals?.lunchNoteVi ?? '',
          lunchNoteKo: day.meals?.lunchNoteKo ?? '',
          dinner: Boolean(day.meals?.dinner),
          dinnerNoteVi: day.meals?.dinnerNoteVi ?? '',
          dinnerNoteKo: day.meals?.dinnerNoteKo ?? '',
        },
        images: day.images ?? [],
        activities: (day.activities ?? []).map((act) => ({
          ...act,
          startTime: act.startTime ?? null,
          endTime: act.endTime ?? null,
          location: act.location ?? '',
          image: act.image ?? null,
        })),
      })),
    };
  }

  const legacySections = (legacyContent ?? []).filter((item) => item.kind === 'section');
  if (legacySections.length > 0) {
    return {
      days: legacySections.map((sec, idx) =>
        createEmptyDay(idx + 1, {
          titleVi: sec.headingVi ?? '',
          titleKo: sec.headingKo ?? '',
          overviewVi: sec.bodyVi ?? '',
          overviewKo: sec.bodyKo ?? '',
        })
      ),
    };
  }

  const expected = resolveExpectedDayCount(serviceFormat, durationMinutes) ?? 1;
  return {
    days: Array.from({ length: expected }, (_, idx) => createEmptyDay(idx + 1)),
  };
}

export function evaluateDayCompletion(day: ItineraryDay): DayCompletionStatus {
  const hasBilingualTitle = Boolean(day.titleVi.trim() && day.titleKo.trim());
  const hasRichDetail = Boolean(
    (day.overviewVi.trim() && day.overviewKo.trim()) ||
      day.activities.some((a) => a.titleVi.trim() && a.titleKo.trim())
  );
  if (hasBilingualTitle && hasRichDetail) return 'complete';
  if (dayHasContent(day)) return 'partial';
  return 'empty';
}

export function evaluateItineraryProgress(days: ItineraryDay[]) {
  const total = days.length;
  let completed = 0;
  let partial = 0;
  for (const day of days) {
    const status = evaluateDayCompletion(day);
    if (status === 'complete') completed += 1;
    else if (status === 'partial') partial += 1;
  }
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;
  return { completed, partial, total, percent };
}

export function reorderList<T>(list: T[], fromIndex: number, toIndex: number): T[] {
  if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || fromIndex >= list.length || toIndex >= list.length) {
    return list;
  }
  const next = [...list];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function copyDayContent(target: ItineraryDay, source: ItineraryDay): ItineraryDay {
  return {
    ...target,
    titleVi: source.titleVi,
    titleKo: source.titleKo,
    overviewVi: source.overviewVi,
    overviewKo: source.overviewKo,
    meals: { ...source.meals },
    accommodationVi: source.accommodationVi,
    accommodationKo: source.accommodationKo,
    transportVi: source.transportVi,
    transportKo: source.transportKo,
    images: source.images.map((img) => ({ ...img, id: makeItineraryId('img') })),
    activities: source.activities.map((act) => createEmptyActivity(act)),
  };
}

export function validateItineraryClient(days: ItineraryDay[]): AdminFieldIssue[] {
  const issues: AdminFieldIssue[] = [];
  days.forEach((day, dayIndex) => {
    const hasContent = dayHasContent(day);
    if (hasContent) {
      if (!day.titleVi.trim()) issues.push({ path: `itinerary.days.${dayIndex}.titleVi`, code: 'REQUIRED' });
      if (!day.titleKo.trim()) issues.push({ path: `itinerary.days.${dayIndex}.titleKo`, code: 'REQUIRED' });
    }
    day.activities.forEach((act, actIndex) => {
      const hasAct = Boolean(
        act.startTime ||
          act.endTime ||
          act.titleVi.trim() ||
          act.titleKo.trim() ||
          act.descriptionVi.trim() ||
          act.descriptionKo.trim() ||
          (act.location ?? '').trim() ||
          act.image
      );
      const window=activityWindow(day.activities,actIndex);
      if (window.startError) {
        issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.startTime`, code: 'INVALID_TIME_RANGE' });
      }
      if (window.endError) {
        issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.endTime`, code: 'INVALID_TIME_RANGE' });
      }
      if (hasAct) {
        if (!act.titleVi.trim()) {
          issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.titleVi`, code: 'REQUIRED' });
        }
        if (!act.titleKo.trim()) {
          issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.titleKo`, code: 'REQUIRED' });
        }
      }
    });
  });
  return issues;
}

export function renumberDays(days: ItineraryDay[]): ItineraryDay[] {
  return days.map((day, idx) => ({ ...day, dayNumber: idx + 1 }));
}

export function toItineraryImage(item: {
  id?: string;
  assetId?: string | null;
  url: string;
  altKo?: string | null;
  altVi?: string | null;
  filename?: string | null;
}): ItineraryImage {
  const fallbackAlt = (item.filename ?? 'Tour photo').replace(/\.[^.]+$/, '');
  return {
    id: makeItineraryId('img'),
    assetId: item.assetId ?? null,
    url: item.url,
    altVi: item.altVi?.trim() || fallbackAlt,
    altKo: item.altKo?.trim() || fallbackAlt,
  };
}
