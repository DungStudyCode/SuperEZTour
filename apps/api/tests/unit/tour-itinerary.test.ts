import assert from 'node:assert/strict';
import test from 'node:test';
import { ApiError } from '../../src/shared/errors.ts';
import { validateItinerary } from '../../src/modules/admin/tour-itinerary.ts';

test('validateItinerary normalizes day numbers, optional times, meals, logistics and images', () => {
  const result = validateItinerary(
    {
      days: [
        {
          id: 'day-1',
          dayNumber: 9,
          titleVi: '  Ngày 1: Đến Đà Nẵng  ',
          titleKo: '  1일차: 다낭 도착  ',
          overviewVi: 'Đón sân bay & nhận phòng',
          overviewKo: '공항 픽업 및 체크인',
          meals: { breakfast: false, lunch: true, lunchNoteVi: 'Hải sản', lunchNoteKo: '해산물', dinner: true },
          accommodationVi: 'Resort 5 sao Mỹ Khê',
          accommodationKo: '미케비치 5성급 리조트',
          transportVi: 'Xe limousine riêng',
          transportKo: '전용 리무진',
          images: [
            { id: 'img-1', url: '/assets/home/hero/da-nang.webp', altVi: 'Đà Nẵng', altKo: '다낭' },
          ],
          activities: [
            {
              id: 'act-1',
              startTime: '08:30',
              endTime: '11:30',
              titleVi: 'Tham quan Bà Nà Hills',
              titleKo: '바나힐 투어',
              descriptionVi: 'Cầu Vàng và làng Pháp',
              descriptionKo: '골든브릿지 및 프랑스 마을',
              location: 'Bà Nà Hills',
              image: null,
            },
          ],
        },
      ],
    },
    false
  );

  assert.equal(result.days[0].dayNumber, 1);
  assert.equal(result.days[0].titleVi, 'Ngày 1: Đến Đà Nẵng');
  assert.equal(result.days[0].activities[0].startTime, '08:30');
  assert.equal(result.days[0].activities[0].endTime, '11:30');
});

test('validateItinerary reports exact field-level errors for invalid time range and missing bilingual titles', () => {
  assert.throws(
    () =>
      validateItinerary(
        {
          days: [
            {
              id: 'day-1',
              dayNumber: 1,
              titleVi: 'Ngày 1',
              titleKo: '',
              overviewVi: '',
              overviewKo: '',
              meals: { breakfast: false, lunch: false, dinner: false },
              accommodationVi: '',
              accommodationKo: '',
              transportVi: '',
              transportKo: '',
              images: [],
              activities: [
                {
                  id: 'act-1',
                  startTime: '14:00',
                  endTime: '11:00',
                  titleVi: 'Ăn trưa',
                  titleKo: '',
                  descriptionVi: '',
                  descriptionKo: '',
                  location: null,
                  image: null,
                },
              ],
            },
          ],
        },
        false
      ),
    (err: unknown) => {
      assert.ok(err instanceof ApiError);
      assert.equal(err.code, 'INVALID_TOUR_ITINERARY');
      const paths = err.fields.map((f) => f.path);
      assert.ok(paths.includes('itinerary.days.0.titleKo'));
      assert.ok(paths.includes('itinerary.days.0.activities.0.endTime'));
      assert.ok(paths.includes('itinerary.days.0.activities.0.titleKo'));
      return true;
    }
  );
});
