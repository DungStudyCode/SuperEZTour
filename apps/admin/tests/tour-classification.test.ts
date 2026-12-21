import {unusualTierCurrencies} from '../src/features/products/tourClassificationModel.ts';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  checkItineraryDurationWarning,
  checkPricingTierConflict,
  combineDayDuration,
  extractMultiDayCount,
  formatDayPreview,
  formatMultiDayPreview,
  normalizeSearchText,
  splitDayDuration,
  TOUR_STYLE_OPTIONS,
  validateDurationInputs,
  validateGuestRange,
  validateProductCode,
  validateSlug,
} from '../src/features/products/tourClassificationModel.ts';
import type { TourPricing } from '../src/features/products/drafts.ts';

test('day and multi-day duration helpers convert cleanly without guessing nights', () => {
  assert.deepEqual(splitDayDuration('510'), { hours: '8', minutes: '30' });
  assert.equal(combineDayDuration('8', '30'), '510');
  assert.equal(combineDayDuration('0', '0'), '');

  assert.equal(extractMultiDayCount('7200'), '5');
  assert.equal(extractMultiDayCount('1440'), '1');
  assert.equal(validateDurationInputs('multi-day','7200','4').valid,true);
  assert.equal(validateDurationInputs('multi-day','7200','9').field,'durationNights');
  assert.equal(validateDurationInputs('multi-day','1440','0').field,'durationMinutes');
  assert.equal(formatMultiDayPreview('5', '4').vi, '5 ngày 4 đêm (5N4Đ)');
  assert.equal(formatMultiDayPreview('5', '4').ko, '4박 5일');
  assert.equal(formatMultiDayPreview('4', '3').vi, '4 ngày 3 đêm (4N3Đ)');
  assert.equal(formatMultiDayPreview('5', '').vi, '5 ngày (chưa nhập số đêm)');
  assert.equal(formatDayPreview('510').vi, '8 giờ 30 phút');
  assert.equal(formatDayPreview('510').ko, '8시간 30분');
});

test('guest validation and non-destructive tier conflict checks behave accurately', () => {
  assert.equal(validateGuestRange(null, null).valid, true);
  assert.equal(validateGuestRange(2, 12).valid, true);
  assert.equal(validateGuestRange(0, 5).valid, false);
  assert.equal(validateGuestRange(10, 4).valid, false);

  const tiered: TourPricing = {
    mode: 'tiered',
    currency: 'KRW',
    minGuests: 2,
    maxGuests: 8,
    fixed: null,
    tiers: [
      { from: 2, to: 4, amount: 300000 },
      { from: 5, to: 8, amount: 240000 },
    ],
  };
  assert.equal(checkPricingTierConflict(tiered, 2, 8).hasConflict, false);
  assert.equal(checkPricingTierConflict(tiered, 2, 12).hasBoundaryMismatch, true);
  assert.equal(checkPricingTierConflict(tiered, 3, 6).outOfBoundsCount, 2);
});

test('style taxonomy, search normalization, itinerary warnings, slug and product code validation', () => {
  assert.equal(TOUR_STYLE_OPTIONS.length, 10);
  assert.deepEqual(
    TOUR_STYLE_OPTIONS.map((item) => item.id),
    ['family', 'couple', 'wellness', 'culture', 'discovery', 'luxury', 'food', 'golf', 'honeymoon', 'nature']
  );
  assert.equal(normalizeSearchText('Đà Nẵng'), 'da nang');

  assert.equal(
    checkItineraryDurationWarning({
      serviceFormat: 'multi-day',
      durationMinutes: '5760',
      initialFormat: 'multi-day',
      initialDurationMinutes: '7200',
      itineraryCount: 5,
    }),
    true
  );

  assert.equal(validateSlug('tour-da-nang-5n4d').valid, true);
  assert.equal(validateSlug('Invalid Slug').valid, false);
  assert.equal(validateProductCode('SEZ-PT-DAD-01').valid, true);
  assert.equal(validateProductCode('A').valid, false);
});

test('price warning compares adjacent guest ranges in the same currency without altering either amount',()=>{
  const value={currency:'KRW' as const,tiers:[
    {from:6,to:8,amount:6500000,prices:{KRW:6500000,VND:5500000}},
    {from:4,to:5,amount:380000,prices:{KRW:380000,VND:6000000}}
  ]};
  const before=structuredClone(value);
  assert.deepEqual(unusualTierCurrencies(value,0),['KRW']);
  assert.deepEqual(unusualTierCurrencies(value,1),[]);
  assert.deepEqual(value,before);
});
