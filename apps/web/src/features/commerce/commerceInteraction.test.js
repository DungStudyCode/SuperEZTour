import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { ENTRY_SOURCES } from '@superez/contracts';
import {
  DATA_SOURCES,
  PRICING_MODELS,
  PRODUCT_CATEGORIES,
  PUBLICATION_STATUSES,
} from './catalog/productSchema.js';
import { createInternalPreviewContext } from './catalog/publicationPolicy.js';
import { DA_NANG_FIXTURE_PRODUCTS } from './catalog/fixtures/daNangCatalog.fixtures.js';
import { SYNTHETIC_CROSS_DESTINATION_PRODUCTS } from './__fixtures__/crossDestination.fixtures.js';
import {
  CALCULATION_STATUS,
  PRICING_REASON_CODES,
  calculateProductPrice,
} from './pricing/priceCalculator.js';
import { formatCalculationOutcome } from './pricing/priceFormatter.js';
import { ACTION_AVAILABILITY } from './booking/bookingModeResolver.js';
import {
  MAX_COMMERCE_SUMMARY_CHARS,
  buildCollectionInquiryOptions,
  buildCommerceSpecialRequestsSummary,
  buildConsultationOptionsFromCommerce,
  mapProductToDurationKey,
  mapSelectionToTravelerBucket,
  resolveCommerceEntrySource,
  sanitizeRequestedDepartureDate,
} from './adapters/commerceConsultationAdapter.js';
import {
  captureScrollSnapshot,
  createDefaultProductSelection,
  normalizeSelectionForCalculator,
  updateChildCountInSelection,
  updateChildHeightInSelection,
  updateOptionInSelection,
} from './hooks/useCommerceQuickPreview.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENTRY_SOURCE_SET = new Set(ENTRY_SOURCES);

function cloneJson(value) {
  return JSON.parse(JSON.stringify(value));
}

test('I01 creates valid default selections across all 16 Da Nang and 3 cross-destination products', () => {
  const allProducts = [
    ...DA_NANG_FIXTURE_PRODUCTS,
    ...SYNTHETIC_CROSS_DESTINATION_PRODUCTS,
  ];

  for (const product of allProducts) {
    const defaultSel = createDefaultProductSelection(product);
    const normalized = normalizeSelectionForCalculator(product, defaultSel);
    const outcome = calculateProductPrice(product, normalized);

    if (product.pricingConfig.model === PRICING_MODELS.QUOTE_ONLY) {
      assert.equal(outcome.status, CALCULATION_STATUS.QUOTE_REQUIRED);
      assert.equal(outcome.amount, null);
    } else {
      assert.equal(
        outcome.status,
        CALCULATION_STATUS.ESTIMATED_PRICE,
        `Expected default selection for ${product.id} to produce ESTIMATED_PRICE, got ${outcome.status} (${outcome.reasonCode})`
      );
      assert.equal(Number.isSafeInteger(outcome.amount) && outcome.amount > 0, true);
    }
  }
});

test('I02 updates single-select options, multi-addons, child counts, and height bands immutably with accurate integer KRW recalculation', () => {
  const villaPkg = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-pkg-pool-villa-4n5d');
  const s0 = createDefaultProductSelection(villaPkg);
  assert.equal(s0.adults, 4);
  assert.equal(s0.options['package-arrangement'], 'tour-pack-only');

  // Switch to resort-stay-included (+350,000 per billed person)
  const s1 = updateOptionInSelection(
    villaPkg,
    s0,
    'package-arrangement',
    'resort-stay-included'
  );
  assert.equal(s0.options['package-arrangement'], 'tour-pack-only'); // immutable
  assert.equal(s1.options['package-arrangement'], 'resort-stay-included');

  // Add 2 children -> auto-initializes 2 valid height entries, then customize to 95cm (0원) and 145cm (adult equivalent)
  const s2 = updateChildCountInSelection(villaPkg, s1, 2);
  assert.equal(s2.children, 2);
  assert.equal(s2.childHeightsCm.length, 2);

  const s3 = updateChildHeightInSelection(
    villaPkg,
    updateChildHeightInSelection(villaPkg, s2, 0, 95),
    1,
    145
  );
  assert.deepEqual(s3.childHeightsCm, [95, 145]);

  // 4 adults * 540,000 + child0 (0) + child1 (540,000) = 2,700,000 base
  // 5 billed persons * 350,000 resort delta = 1,750,000
  // Total = 4,450,000 KRW
  const outcome = calculateProductPrice(
    villaPkg,
    normalizeSelectionForCalculator(villaPkg, s3)
  );
  assert.equal(outcome.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(outcome.amount, 4450000);

  // Airport transfer: SUV round-trip = 19,000 * 2 = 38,000; 5 pax on 4-pax SUV -> QUOTE_REQUIRED
  const transfer = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-ess-airport-transfer');
  const t0 = createDefaultProductSelection(transfer);
  const tRoundTrip = updateOptionInSelection(
    transfer,
    t0,
    'transfer-direction',
    'round-trip'
  );
  const rtOutcome = calculateProductPrice(
    transfer,
    normalizeSelectionForCalculator(transfer, tRoundTrip)
  );
  assert.equal(rtOutcome.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(rtOutcome.amount, 38000);

  const overflowOutcome = calculateProductPrice(
    transfer,
    normalizeSelectionForCalculator(transfer, { ...tRoundTrip, passengers: 5 })
  );
  assert.equal(overflowOutcome.status, CALCULATION_STATUS.QUOTE_REQUIRED);
  assert.equal(
    overflowOutcome.reasonCode,
    PRICING_REASON_CODES.VEHICLE_CAPACITY_EXCEEDED
  );
});

test('I03 preserves user selections and integer KRW totals intact across KO <-> VI language switching', () => {
  const previewCtx = createInternalPreviewContext();
  const spaVoucher = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-vch-wellness-spa');

  // Product-keyed selection map (mirrors useCommerceQuickPreview state)
  const selectionsByProductId = {
    [spaVoucher.id]: {
      ...updateOptionInSelection(
        spaVoucher,
        createDefaultProductSelection(spaVoucher),
        'spa-duration-plan',
        'aroma-90min'
      ),
      quantity: 3,
      requestedDate: '2027-02-14',
    },
  };

  const activeSelection = selectionsByProductId[spaVoucher.id];
  const calc = calculateProductPrice(
    spaVoucher,
    normalizeSelectionForCalculator(spaVoucher, activeSelection)
  );
  // 3 * 39,000 = 117,000
  assert.equal(calc.amount, 117000);

  const koDisplay = formatCalculationOutcome(calc, 'ko');
  const viDisplay = formatCalculationOutcome(calc, 'vi');
  assert.equal(koDisplay.primaryText, '예상 총액 117,000원');
  assert.equal(viDisplay.primaryText, 'Tổng tạm tính 117.000 KRW');

  const koConsult = buildConsultationOptionsFromCommerce({
    product: spaVoucher,
    selection: activeSelection,
    locale: 'ko',
    visibilityContext: previewCtx,
    today: '2026-11-29',
  });
  const viConsult = buildConsultationOptionsFromCommerce({
    product: spaVoucher,
    selection: activeSelection,
    locale: 'vi',
    visibilityContext: previewCtx,
    today: '2026-11-29',
  });

  assert.equal(koConsult.ok, true);
  assert.equal(viConsult.ok, true);
  assert.equal(koConsult.consultationOptions.departureDate, '2027-02-14');
  assert.equal(viConsult.consultationOptions.departureDate, '2027-02-14');
  assert.equal(koConsult.consultationOptions.travelers, '3-5');
  assert.equal(viConsult.consultationOptions.travelers, '3-5');
  assert.ok(koConsult.consultationOptions.specialRequests.includes('아로마 & 핫스톤 90분'));
  assert.ok(
    viConsult.consultationOptions.specialRequests.includes(
      'Massage tinh dầu & đá nóng 90 phút'
    )
  );
});

test('I04 enforces contract-faithful consultation mapping, summary bounds, date sanitization, and fail-closed PUBLIC blocking', () => {
  const villaPkg = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-pkg-pool-villa-4n5d');

  // 1. Fail-closed in default PUBLIC mode: illustrative fixture CANNOT produce consultation options
  const blockedPublic = buildConsultationOptionsFromCommerce({
    product: villaPkg,
    selection: createDefaultProductSelection(villaPkg),
    locale: 'ko',
  });
  assert.equal(blockedPublic.ok, false);
  assert.equal(blockedPublic.consultationOptions, null);

  // 2. Unavailable product blocked even in preview context
  const unavail = cloneJson(villaPkg);
  unavail.publicationStatus = PUBLICATION_STATUSES.UNAVAILABLE;
  const blockedUnavail = buildConsultationOptionsFromCommerce({
    product: unavail,
    selection: createDefaultProductSelection(unavail),
    visibilityContext: createInternalPreviewContext(),
  });
  assert.equal(blockedUnavail.ok, false);
  assert.equal(blockedUnavail.reasonCode, 'HIDDEN_UNAVAILABLE');
  assert.equal(blockedUnavail.consultationOptions, null);

  // 3. Verified ENTRY_SOURCES mapping across all categories
  for (const cat of Object.values(PRODUCT_CATEGORIES)) {
    const src = resolveCommerceEntrySource(cat);
    assert.equal(ENTRY_SOURCE_SET.has(src), true);
  }

  // 4. Traveler buckets match QuoteModal <select> options ('1', '2', '3-5', '6-10', '10+')
  assert.equal(mapSelectionToTravelerBucket(villaPkg, { adults: 1, children: 0 }), '1');
  assert.equal(mapSelectionToTravelerBucket(villaPkg, { adults: 2, children: 0 }), '2');
  assert.equal(mapSelectionToTravelerBucket(villaPkg, { adults: 3, children: 2 }), '3-5');
  assert.equal(mapSelectionToTravelerBucket(villaPkg, { adults: 6, children: 2 }), '6-10');
  assert.equal(mapSelectionToTravelerBucket(villaPkg, { adults: 9, children: 3 }), '10+');

  // 5. Duration mapping
  assert.equal(mapProductToDurationKey(villaPkg), '5d4n');

  // 6. Date sanitization (rejects past & impossible dates, preserves valid >= today)
  assert.equal(sanitizeRequestedDepartureDate('2026-11-28', '2026-11-29'), '');
  assert.equal(sanitizeRequestedDepartureDate('2026-02-30', '2026-11-29'), '');
  assert.equal(sanitizeRequestedDepartureDate('not-a-date', '2026-11-29'), '');
  assert.equal(sanitizeRequestedDepartureDate('2026-12-25', '2026-11-29'), '2026-12-25');

  // 7. Bounded summary <= 900 chars, strips control chars, includes illustrative marker
  const hugeNote = `고객 요청\u0000\u0007 ${'가나다라마바사아자차카타파하 '.repeat(120)}`;
  const summary = buildCommerceSpecialRequestsSummary({
    product: villaPkg,
    selection: createDefaultProductSelection(villaPkg),
    locale: 'ko',
    userNote: hugeNote,
  });
  assert.equal(summary.length <= MAX_COMMERCE_SUMMARY_CHARS, true);
  assert.equal(summary.startsWith('[예시 상품 상담 / 참고 견적]'), true);
  assert.equal(/\u0000|\u0007/.test(summary), false);

  // 8. Collection-level inquiry helper produces valid contract source
  const colInquiry = buildCollectionInquiryOptions({
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    locale: 'ko',
  });
  assert.equal(colInquiry.source, 'premium-services');
  assert.equal(colInquiry.destinationId, 'da-nang');
});

test('I05 verifies CSS scoping, reduced motion, zero network submission calls, and safe SSR scroll snapshot', () => {
  const snap = captureScrollSnapshot({ productId: 'dn-pkg-pool-villa-4n5d', sectionId: 'private-packages' });
  assert.equal(snap.scrollY, 0);
  assert.equal(snap.productId, 'dn-pkg-pool-villa-4n5d');

  // Verify ProductQuickPreview.css is 100% scoped under .sez-qp and sez-qp-* keyframes
  const cssSource = fs
    .readFileSync(path.join(__dirname, 'components/ProductQuickPreview.css'), 'utf8')
    .replace(/\/\*[\s\S]*?\*\//g, '');

  assert.equal(cssSource.includes('@media (prefers-reduced-motion: reduce)'), true);
  assert.equal(cssSource.includes('@media (max-width: 767px)'), true);

  const withoutAtBlocks = cssSource
    .replace(/@keyframes\s+sez-qp-[a-z-]+\s*\{(?:\s*(?:from|to|\d+%)\s*\{[^{}]*\}\s*)+\}/g, '')
    .replace(/@media[^{]+\{/g, '');

  const selectorBlocks = [...withoutAtBlocks.matchAll(/([^{}]+)\{/g)].map((m) =>
    m[1].trim()
  );
  assert.ok(selectorBlocks.length > 0);
  for (const block of selectorBlocks) {
    for (const sel of block.split(',').map((s) => s.trim()).filter(Boolean)) {
      assert.equal(
        sel.startsWith('.sez-qp'),
        true,
        `Unscoped CSS selector "${sel}" found in ProductQuickPreview.css`
      );
    }
  }

  // Verify zero network/fetch/lead-submission imports in Task 04 interaction modules
  for (const relPath of [
    'adapters/commerceConsultationAdapter.js',
    'hooks/useCommerceQuickPreview.js',
    'components/ProductQuickPreview.jsx',
  ]) {
    const code = fs.readFileSync(path.join(__dirname, relPath), 'utf8');
    for (const forbiddenToken of [
      'fetch(',
      'XMLHttpRequest',
      'consultationApiService',
      '/api/v1/leads',
    ]) {
      assert.equal(
        code.includes(forbiddenToken),
        false,
        `Module ${relPath} must not contain live network submission token "${forbiddenToken}"`
      );
    }
  }
});
