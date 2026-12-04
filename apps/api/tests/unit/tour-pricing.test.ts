import assert from 'node:assert/strict';
import { test } from 'node:test';
import { previewPricing, projectPricing, type TourPricing } from '../../src/modules/admin/tour-pricing.ts';

test('projectPricing supports all 4 pricing modes and whole-itinerary group pricing', () => {
  const fixed = projectPricing(
    { mode: 'fixed', currency: 'KRW', minGuests: 2, maxGuests: 8, fixed: 250000, tiers: [] },
    true
  );
  assert.equal(fixed.mode, 'fixed');
  assert.equal(fixed.unit, 'person');
  assert.equal(fixed.price, 250000);

  const tiered = projectPricing(
    {
      mode: 'tiered',
      currency: 'KRW',
      minGuests: 2,
      maxGuests: 10,
      fixed: null,
      tiers: [
        { from: 2, to: 4, amount: 340000 },
        { from: 5, to: 10, amount: 260000 },
      ],
    },
    true
  );
  assert.equal(tiered.mode, 'starting');
  assert.equal(tiered.unit, 'person');
  assert.equal(tiered.price, 260000);
  assert.equal(tiered.groupSize, 5);

  const group = projectPricing(
    { mode: 'group', currency: 'VND', minGuests: 2, maxGuests: 12, fixed: null, groupAmount: 18500000, tiers: [] },
    true
  );
  assert.equal(group.mode, 'fixed');
  assert.equal(group.unit, 'group');
  assert.equal(group.price, 18500000);

  const quote = projectPricing(
    { mode: 'quote-only', currency: 'KRW', minGuests: null, maxGuests: null, fixed: null, tiers: [] },
    true
  );
  assert.equal(quote.mode, 'quote-only');
  assert.equal(quote.unit, null);
  assert.equal(quote.price, null);

  assert.throws(
    () => projectPricing({ mode: 'group', currency: 'KRW', minGuests: 2, maxGuests: 6, fixed: null, groupAmount: null, tiers: [] }, true),
    (err: Error & { code?: string }) => err.code === 'INCOMPLETE_TOUR_PRICE'
  );
});

test('projectPricing rejects overlapping child age ranges, seasonal ranges, and invalid surcharge dates', () => {
  assert.throws(
    () =>
      projectPricing(
        {
          mode: 'fixed',
          currency: 'KRW',
          minGuests: 2,
          maxGuests: 8,
          fixed: 200000,
          tiers: [],
          childRules: [
            { id: 'c1', labelVi: 'Em bé', labelKo: '유아', ageFrom: 0, ageTo: 3, pricingType: 'free', value: 0 },
            { id: 'c2', labelVi: 'Trẻ em', labelKo: '아동', ageFrom: 3, ageTo: 11, pricingType: 'percent', value: 75 },
          ],
        },
        false
      ),
    (err: Error & { code?: string }) => err.code === 'INVALID_TOUR_CHILD_PRICING'
  );

  assert.throws(
    () =>
      projectPricing(
        {
          mode: 'fixed',
          currency: 'KRW',
          minGuests: 2,
          maxGuests: 8,
          fixed: 200000,
          tiers: [],
          seasons: [
            { id: 's1', nameVi: 'Hè', labelKo: '여름', nameKo: '여름', dateFrom: '2026-06-01', dateTo: '2026-08-31', adjustmentType: 'percent', adjustmentValue: 15 } as never,
            { id: 's2', nameVi: 'Lễ', nameKo: '연휴', dateFrom: '2026-08-15', dateTo: '2026-09-05', adjustmentType: 'percent', adjustmentValue: 25 },
          ],
        },
        false
      ),
    (err: Error & { code?: string }) => err.code === 'INVALID_TOUR_SEASON_OVERLAP'
  );

  assert.throws(
    () =>
      projectPricing(
        {
          mode: 'fixed',
          currency: 'KRW',
          minGuests: 2,
          maxGuests: 8,
          fixed: 200000,
          tiers: [],
          surcharges: [
            { id: 'sur1', kind: 'holiday', nameVi: 'Lễ', nameKo: '공휴일', chargeBasis: 'per-person', amount: 20000, dateFrom: '2026-05-05', dateTo: '2026-05-01' },
          ],
        },
        false
      ),
    (err: Error & { code?: string }) => err.code === 'INVALID_TOUR_SURCHARGE_DATES'
  );
});

test('previewPricing computes adults, child ages, weekend/holiday/addon surcharges, packages, and seasons for whole itinerary', () => {
  const complex: TourPricing = {
    mode: 'tiered',
    currency: 'KRW',
    minGuests: 2,
    maxGuests: 10,
    fixed: null,
    tiers: [
      { from: 2, to: 4, amount: 300000 },
      { from: 5, to: 10, amount: 240000 },
    ],
    childRules: [
      { id: 'kid', labelVi: 'Trẻ em 2-11', labelKo: '아동', ageFrom: 2, ageTo: 11, pricingType: 'percent', value: 50 },
      { id: 'infant', labelVi: 'Em bé', labelKo: '유아', ageFrom: 0, ageTo: 1, pricingType: 'free', value: 0 },
    ],
    packages: [
      { id: 'std', tier: 'standard', nameVi: 'Tiêu chuẩn', nameKo: '스탠다드', adjustmentType: 'included', adjustmentValue: 0 },
      { id: 'vip', tier: 'premium', nameVi: 'Cao cấp', nameKo: '프리미엄', adjustmentType: 'fixed-per-person', adjustmentValue: 50000 },
    ],
    seasons: [
      { id: 'summer', nameVi: 'Hè', nameKo: '성수기', dateFrom: '2026-06-01', dateTo: '2026-08-31', adjustmentType: 'percent', adjustmentValue: 10 },
    ],
    surcharges: [
      { id: 'wknd', kind: 'weekend', nameVi: 'Cuối tuần', nameKo: '주말', chargeBasis: 'per-group', amount: 40000, dateFrom: null, dateTo: null, optional: false },
      { id: 'gala', kind: 'addon', nameVi: 'Bữa tối Gala', nameKo: '갈라 디너', chargeBasis: 'per-person', amount: 30000, dateFrom: null, dateTo: null, optional: true },
    ],
  };

  // Saturday 2026-06-13 (in summer season + weekend), 4 adults + 1 kid + 1 infant = 6 guests total -> tier 240,000
  // Base: 4 * 240,000 = 960,000
  // Kid (50% of 240,000): 120,000; Infant: 0 -> Subtotal: 1,080,000
  // VIP Package: 6 * 50,000 = 300,000
  // Summer Season (10% of 1,080,000): 108,000
  // Surcharges: weekend 40,000 + gala (6 * 30,000 = 180,000) = 220,000
  // Total = 1,080,000 + 300,000 + 108,000 + 220,000 = 1,708,000
  const result = previewPricing(complex, 4, {
    children: [
      { ruleId: 'kid', count: 1 },
      { ruleId: 'infant', count: 1 },
    ],
    departureDate: '2026-06-13',
    packageId: 'vip',
    surchargeIds: ['gala'],
  });

  assert.equal(result.reference, 240000);
  assert.equal(result.breakdown.baseTotal, 960000);
  assert.equal(result.breakdown.childrenTotal, 120000);
  assert.equal(result.breakdown.packageAdjustment, 300000);
  assert.equal(result.breakdown.seasonAdjustment, 108000);
  assert.equal(result.breakdown.surchargeTotal, 220000);
  assert.equal(result.breakdown.matchedSeasonId, 'summer');
  assert.deepEqual(result.breakdown.appliedSurchargeIds, ['wknd', 'gala']);
  assert.equal(result.total, 1708000);
});
