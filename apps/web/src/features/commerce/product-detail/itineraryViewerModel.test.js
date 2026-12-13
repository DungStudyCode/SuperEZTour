import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clampDayIndex,
  extractDaySubtitle,
  formatDayBadge,
  formatMealParts,
  getItineraryViewerMode,
  normalizeItineraryDays,
} from './itineraryViewerModel.js';

test('single-day tour hides day sidebar and prev/next navigation', () => {
  const product = {
    id: 'day-tour-1',
    serviceFormat: 'day',
    itinerary: [
      {
        id: 'd1',
        dayNumber: 1,
        titleKo: '오행산 & 호이안 데이 투어',
        titleVi: 'Ngũ Hành Sơn & Hội An trong ngày',
        activities: [
          {
            id: 'a1',
            startTime: '08:30',
            endTime: '10:30',
            titleKo: '오행산 탐방',
            titleVi: 'Tham quan Ngũ Hành Sơn',
            descriptionKo: '전용 차량으로 이동합니다.',
            descriptionVi: 'Di chuyển bằng xe riêng.',
          },
        ],
      },
    ],
  };

  const days = normalizeItineraryDays(product);
  const mode = getItineraryViewerMode(product, days);

  assert.equal(days.length, 1);
  assert.equal(days[0].activities[0].time, '08:30–10:30');
  assert.equal(mode.isSingleDay, true);
  assert.equal(mode.showDayNavigation, false);
});

test('multi-day 4D3N tour normalizes all days, activities, photos, and enables day navigation', () => {
  const product = {
    id: 'dn-4d3n',
    serviceFormat: 'multi-day',
    itinerary: [1, 2, 3, 4].map((n) => ({
      id: `day-${n}`,
      dayNumber: n,
      titleKo: `${n}일차 일정`,
      titleVi: `Lịch trình ngày ${n}`,
      activities: [
        {
          id: `act-${n}-1`,
          startTime: '09:00',
          titleKo: `활동 ${n}`,
          titleVi: `Hoạt động ${n}`,
          descriptionKo: `설명 ${n}`,
          descriptionVi: `Mô tả ${n}`,
          image: { url: `/api/v1/catalog/media/img-${n}`, altKo: '사진', altVi: 'Ảnh' },
        },
      ],
    })),
  };

  const days = normalizeItineraryDays(product);
  const mode = getItineraryViewerMode(product, days);

  assert.equal(days.length, 4);
  assert.equal(mode.showDayNavigation, true);
  assert.equal(mode.isSingleDay, false);
  assert.equal(days[2].activities[0].image.url, '/api/v1/catalog/media/img-3');
  assert.equal(extractDaySubtitle(days[1], 'vi'), 'Lịch trình ngày 2');
  assert.equal(extractDaySubtitle(days[1], 'ko'), '2일차 일정');
  assert.equal(formatDayBadge(1, 'vi'), 'Ngày 01');
  assert.equal(formatDayBadge(1, 'ko'), '1일차');
});

test('5-day tour meals and clamping behave accurately across KO/VI', () => {
  const meals = {
    breakfast: true,
    breakfastNoteKo: '호텔 조식',
    breakfastNoteVi: 'Buffet sáng',
    lunch: true,
    lunchNoteKo: '현지식',
    lunchNoteVi: 'Đặc sản địa phương',
    dinner: false,
  };

  assert.deepEqual(formatMealParts(meals, 'ko'), ['조식 (호텔 조식)', '중식 (현지식)']);
  assert.deepEqual(formatMealParts(meals, 'vi'), ['Sáng (Buffet sáng)', 'Trưa (Đặc sản địa phương)']);
  assert.equal(clampDayIndex(-3, 5), 0);
  assert.equal(clampDayIndex(9, 5), 4);
  assert.equal(clampDayIndex(2, 5), 2);
  assert.equal(clampDayIndex(0, 0), 0);
});

test('single-day structured itinerary without day serviceFormat also avoids redundant navigation', () => {
  const product = {
    id: 'single-custom',
    serviceFormat: 'flexible',
    itinerary: [
      { id: 'only-day', dayNumber: 1, titleVi: 'Lịch trình 1 ngày', titleKo: '당일 일정', activities: [] },
    ],
  };

  const days = normalizeItineraryDays(product);
  const mode = getItineraryViewerMode(product, days);
  assert.equal(mode.showDayNavigation, false);
  assert.equal(mode.isFlexibleTour, true);
});
