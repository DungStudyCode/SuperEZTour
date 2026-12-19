import {activityWindow} from '../catalog/activity-time.ts';
import type { PoolClient } from 'pg';
import { ApiError } from '../../shared/errors.ts';

const shortId = { type: 'string', minLength: 1, maxLength: 64, pattern: '^[A-Za-z0-9_-]+$' };
const assetHash = { type: ['string', 'null'], pattern: '^[a-f0-9]{64}$' };
const mediaUrl = { type: 'string', minLength: 1, maxLength: 512, pattern: '^/(api/v1/catalog/media/[a-f0-9]{64}|assets/[A-Za-z0-9/_.-]+)$' };
const optionalTime = { type: ['string', 'null'], pattern: '^([01]\\d|2[0-3]):[0-5]\\d$' };
const textField = { type: 'string', maxLength: 4000 };
const shortField = { type: 'string', maxLength: 240 };

export const itineraryImageSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'url', 'altKo', 'altVi'],
  properties: {
    id: shortId,
    assetId: assetHash,
    url: mediaUrl,
    altKo: shortField,
    altVi: shortField,
  },
};

export const itineraryActivitySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['id', 'titleVi', 'titleKo', 'descriptionVi', 'descriptionKo'],
  properties: {
    id: shortId,
    startTime: optionalTime,
    endTime: optionalTime,
    titleVi: shortField,
    titleKo: shortField,
    descriptionVi: textField,
    descriptionKo: textField,
    location: { type: ['string', 'null'], maxLength: 240 },
    image: {
      anyOf: [itineraryImageSchema, { type: 'null' }],
    },
  },
};

export const itineraryMealsSchema = {
  type: 'object',
  additionalProperties: false,
  required: ['breakfast', 'lunch', 'dinner'],
  properties: {
    breakfast: { type: 'boolean' },
    breakfastNoteVi: shortField,
    breakfastNoteKo: shortField,
    lunch: { type: 'boolean' },
    lunchNoteVi: shortField,
    lunchNoteKo: shortField,
    dinner: { type: 'boolean' },
    dinnerNoteVi: shortField,
    dinnerNoteKo: shortField,
  },
};

export const itineraryDaySchema = {
  type: 'object',
  additionalProperties: false,
  required: [
    'id',
    'dayNumber',
    'titleVi',
    'titleKo',
    'overviewVi',
    'overviewKo',
    'meals',
    'accommodationVi',
    'accommodationKo',
    'transportVi',
    'transportKo',
    'images',
    'activities',
  ],
  properties: {
    id: shortId,
    dayNumber: { type: 'integer', minimum: 1, maximum: 30 },
    titleVi: shortField,
    titleKo: shortField,
    overviewVi: textField,
    overviewKo: textField,
    meals: itineraryMealsSchema,
    accommodationVi: shortField,
    accommodationKo: shortField,
    transportVi: shortField,
    transportKo: shortField,
    images: { type: 'array', maxItems: 12, items: itineraryImageSchema },
    activities: { type: 'array', maxItems: 30, items: itineraryActivitySchema },
  },
};

export const tourItinerarySchema = {
  type: 'object',
  additionalProperties: false,
  required: ['days'],
  properties: {
    days: { type: 'array', maxItems: 30, items: itineraryDaySchema },
  },
};

export type ItineraryImage = {
  id: string;
  assetId?: string | null;
  url: string;
  altKo: string;
  altVi: string;
};

export type ItineraryActivity = {
  id: string;
  startTime?: string | null;
  endTime?: string | null;
  titleVi: string;
  titleKo: string;
  descriptionVi: string;
  descriptionKo: string;
  location?: string | null;
  image?: ItineraryImage | null;
};

export type ItineraryMeals = {
  breakfast: boolean;
  breakfastNoteVi?: string;
  breakfastNoteKo?: string;
  lunch: boolean;
  lunchNoteVi?: string;
  lunchNoteKo?: string;
  dinner: boolean;
  dinnerNoteVi?: string;
  dinnerNoteKo?: string;
};

export type ItineraryDay = {
  id: string;
  dayNumber: number;
  titleVi: string;
  titleKo: string;
  overviewVi: string;
  overviewKo: string;
  meals: ItineraryMeals;
  accommodationVi: string;
  accommodationKo: string;
  transportVi: string;
  transportKo: string;
  images: ItineraryImage[];
  activities: ItineraryActivity[];
};

export type TourItinerary = {
  days: ItineraryDay[];
};

function sanitizePlain(value: string | null | undefined): string {
  return (value ?? '').replace(/[<>]/g, '').trim();
}

export function validateItinerary(input: TourItinerary, requireComplete: boolean): TourItinerary {
  const issues: { path: string; code: string }[] = [];
  const dayIds = new Set<string>();

  const normalizedDays: ItineraryDay[] = input.days.map((day, dayIndex) => {
    if (dayIds.has(day.id)) {
      issues.push({ path: `itinerary.days.${dayIndex}.id`, code: 'DUPLICATE_ID' });
    }
    dayIds.add(day.id);

    const titleVi = sanitizePlain(day.titleVi);
    const titleKo = sanitizePlain(day.titleKo);
    const overviewVi = sanitizePlain(day.overviewVi);
    const overviewKo = sanitizePlain(day.overviewKo);
    const accommodationVi = sanitizePlain(day.accommodationVi);
    const accommodationKo = sanitizePlain(day.accommodationKo);
    const transportVi = sanitizePlain(day.transportVi);
    const transportKo = sanitizePlain(day.transportKo);

    const actIds = new Set<string>();
    const activities: ItineraryActivity[] = day.activities.map((act, actIndex) => {
      if (actIds.has(act.id)) {
        issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.id`, code: 'DUPLICATE_ID' });
      }
      actIds.add(act.id);

      const startTime = act.startTime?.trim() || null;
      const endTime = act.endTime?.trim() || null;
      const aTitleVi = sanitizePlain(act.titleVi);
      const aTitleKo = sanitizePlain(act.titleKo);
      const descriptionVi = sanitizePlain(act.descriptionVi);
      const descriptionKo = sanitizePlain(act.descriptionKo);
      const location = act.location ? sanitizePlain(act.location) : null;

      const window=activityWindow(day.activities,actIndex);
      if (window.startError) {
        issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.startTime`, code: 'INVALID_TIME_RANGE' });
      }
      if (window.endError) {
        issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.endTime`, code: 'INVALID_TIME_RANGE' });
      }
      const hasAnyActivityField = Boolean(
        startTime || endTime || aTitleVi || aTitleKo || descriptionVi || descriptionKo || location || act.image
      );
      if (hasAnyActivityField) {
        if (!aTitleVi) {
          issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.titleVi`, code: 'REQUIRED' });
        }
        if (!aTitleKo) {
          issues.push({ path: `itinerary.days.${dayIndex}.activities.${actIndex}.titleKo`, code: 'REQUIRED' });
        }
      }

      return {
        id: act.id,
        startTime,
        endTime,
        titleVi: aTitleVi,
        titleKo: aTitleKo,
        descriptionVi,
        descriptionKo,
        location,
        image: act.image
          ? {
              id: act.image.id,
              assetId: act.image.assetId ?? null,
              url: act.image.url.trim(),
              altKo: sanitizePlain(act.image.altKo),
              altVi: sanitizePlain(act.image.altVi),
            }
          : null,
      };
    });

    const hasDayContent = Boolean(
      titleVi ||
        titleKo ||
        overviewVi ||
        overviewKo ||
        accommodationVi ||
        accommodationKo ||
        transportVi ||
        transportKo ||
        day.meals.breakfast ||
        day.meals.lunch ||
        day.meals.dinner ||
        day.images.length > 0 ||
        activities.length > 0
    );

    if (hasDayContent || requireComplete) {
      if (!titleVi) {
        issues.push({ path: `itinerary.days.${dayIndex}.titleVi`, code: 'REQUIRED' });
      }
      if (!titleKo) {
        issues.push({ path: `itinerary.days.${dayIndex}.titleKo`, code: 'REQUIRED' });
      }
    }

    return {
      id: day.id,
      dayNumber: dayIndex + 1,
      titleVi,
      titleKo,
      overviewVi,
      overviewKo,
      meals: {
        breakfast: Boolean(day.meals.breakfast),
        breakfastNoteVi: sanitizePlain(day.meals.breakfastNoteVi),
        breakfastNoteKo: sanitizePlain(day.meals.breakfastNoteKo),
        lunch: Boolean(day.meals.lunch),
        lunchNoteVi: sanitizePlain(day.meals.lunchNoteVi),
        lunchNoteKo: sanitizePlain(day.meals.lunchNoteKo),
        dinner: Boolean(day.meals.dinner),
        dinnerNoteVi: sanitizePlain(day.meals.dinnerNoteVi),
        dinnerNoteKo: sanitizePlain(day.meals.dinnerNoteKo),
      },
      accommodationVi,
      accommodationKo,
      transportVi,
      transportKo,
      images: day.images.map((img) => ({
        id: img.id,
        assetId: img.assetId ?? null,
        url: img.url.trim(),
        altKo: sanitizePlain(img.altKo),
        altVi: sanitizePlain(img.altVi),
      })),
      activities,
    };
  });

  if (issues.length > 0) {
    throw new ApiError(422, 'INVALID_TOUR_ITINERARY', issues);
  }

  return { days: normalizedDays };
}

export async function readItinerary(db: Pick<PoolClient, 'query'>, id: string): Promise<TourItinerary | undefined> {
  const {
    rows: [row],
  } = await db.query<{ days: ItineraryDay[] }>(
    'SELECT days FROM superez_catalog.private_tour_itinerary WHERE product_id=$1',
    [id]
  );
  return row ? { days: row.days } : undefined;
}

export async function saveItinerary(db: PoolClient, id: string, itinerary: TourItinerary) {
  await db.query(
    `INSERT INTO superez_catalog.private_tour_itinerary (product_id, days, updated_at)
     VALUES ($1, $2::jsonb, now())
     ON CONFLICT (product_id) DO UPDATE SET days = excluded.days, updated_at = now()`,
    [id, JSON.stringify(itinerary.days)]
  );
}
