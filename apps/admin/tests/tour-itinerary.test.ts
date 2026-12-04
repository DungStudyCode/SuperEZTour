import assert from 'node:assert/strict';
import test from 'node:test';
import {
  copyDayContent,
  createEmptyActivity,
  createEmptyDay,
  evaluateDayCompletion,
  evaluateItineraryProgress,
  hydrateItinerary,
  reorderList,
  resolveExpectedDayCount,
  resolveItineraryMode,
  validateItineraryClient,
} from '../src/features/products/itinerary/tourItineraryModel.ts';

test('resolveItineraryMode and expected day count adapt across day, multi-day, and flexible tours', () => {
  assert.equal(resolveItineraryMode('day'), 'day');
  assert.equal(resolveExpectedDayCount('day', '480'), 1);

  assert.equal(resolveItineraryMode('multi-day'), 'multi-day');
  assert.equal(resolveExpectedDayCount('multi-day', '7200'), 5);

  assert.equal(resolveItineraryMode('flexible'), 'flexible');
  assert.equal(resolveExpectedDayCount('flexible', ''), null);
});

test('hydrateItinerary preserves legacy section content without losing existing itineraries', () => {
  const hydrated = hydrateItinerary(
    undefined,
    [
      {
        id: 'sec-1',
        kind: 'section',
        headingVi: 'Ngày 1: Hà Nội',
        headingKo: '1일차: 하노이',
        bodyVi: 'Tham quan phố cổ',
        bodyKo: '구시가지 투어',
      },
    ],
    'multi-day',
    2880
  );
  assert.equal(hydrated.days.length, 1);
  assert.equal(hydrated.days[0].titleVi, 'Ngày 1: Hà Nội');
  assert.equal(hydrated.days[0].overviewKo, '구시가지 투어');
});

test('evaluateDayCompletion, reorderList, copyDayContent and client field validation work accurately', () => {
  const day1 = createEmptyDay(1, {
    titleVi: 'Ngày 1',
    titleKo: '1일차',
    overviewVi: 'Tổng quan',
    overviewKo: '개요',
    activities: [
      createEmptyActivity({ startTime: '08:00', endTime: '10:00', titleVi: 'A', titleKo: 'A-KO' }),
      createEmptyActivity({ startTime: '10:30', endTime: '12:00', titleVi: 'B', titleKo: 'B-KO' }),
    ],
  });
  assert.equal(evaluateDayCompletion(day1), 'complete');

  const reordered = reorderList(day1.activities, 0, 1);
  assert.equal(reordered[0].titleVi, 'B');

  const day2 = copyDayContent(createEmptyDay(2), day1);
  assert.equal(day2.titleVi, 'Ngày 1');
  assert.notEqual(day2.activities[0].id, day1.activities[0].id);

  const progress = evaluateItineraryProgress([day1, createEmptyDay(2)]);
  assert.equal(progress.completed, 1);
  assert.equal(progress.total, 2);
  assert.equal(progress.percent, 50);

  const invalidDay = createEmptyDay(1, {
    titleVi: 'Có tiêu đề VI',
    titleKo: '',
    activities: [createEmptyActivity({ startTime: '15:00', endTime: '12:00', titleVi: 'Act', titleKo: '' })],
  });
  const issues = validateItineraryClient([invalidDay]);
  assert.ok(issues.some((i) => i.path === 'itinerary.days.0.titleKo'));
  assert.ok(issues.some((i) => i.path === 'itinerary.days.0.activities.0.endTime'));
  assert.ok(issues.some((i) => i.path === 'itinerary.days.0.activities.0.titleKo'));
});
