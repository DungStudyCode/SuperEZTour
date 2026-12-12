import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  CANONICAL_DESTINATIONS,
  COLLECTION_LAYOUT_TYPES,
  DATA_SOURCES,
  DURATION_TYPES,
  INTENDED_BOOKING_MODES,
  OPTION_GROUP_KINDS,
  OPTION_PRICE_EFFECT_TYPES,
  PRICE_BASIS_TYPES,
  PRICING_MODELS,
  PRODUCT_CATEGORIES,
  PUBLICATION_STATUSES,
  validateCatalog,
  validateCollection,
  validateProduct,
} from './catalog/productSchema.js';

import {
  PUBLICATION_REASON_CODES,
  VISIBILITY_MODES,
  createInternalPreviewContext,
  evaluateProductPublication,
  isCommerciallyVerified,
  isProductVisible,
  resolveVisibilityContext,
} from './catalog/publicationPolicy.js';

import { createCatalogRepository } from './catalog/catalogRepository.js';

import {
  DA_NANG_FIXTURE_COLLECTIONS,
  DA_NANG_FIXTURE_PRODUCTS,
} from './catalog/fixtures/daNangCatalog.fixtures.js';

import {
  SYNTHETIC_CROSS_DESTINATION_COLLECTIONS,
  SYNTHETIC_CROSS_DESTINATION_PRODUCTS,
} from './__fixtures__/crossDestination.fixtures.js';

import {
  CALCULATION_STATUS,
  PRICING_REASON_CODES,
  calculateProductPrice,
  getProductStartingPrice,
} from './pricing/priceCalculator.js';

import {
  formatCalculationOutcome,
  formatEstimatedTotal,
  formatIllustrativeNotice,
  formatKrwAmount,
  formatPriceBasis,
  formatQuoteRequired,
  formatStartingPrice,
  getEstimatedTotalLabel,
} from './pricing/priceFormatter.js';

import {
  ACTION_AVAILABILITY,
  BOOKING_REASON_CODES,
  DEFAULT_RUNTIME_CAPABILITIES,
  EFFECTIVE_BOOKING_MODES,
  resolveBookingCapability,
} from './booking/bookingModeResolver.js';

import {
  DEFAULT_ROUTING_CAPABILITIES,
  buildProposedCanonicalDetailPath,
  getProductDetailRoute,
} from './booking/productRoutingPolicy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function cloneJson(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function makeVerifiedPublishedProduct(overrides = {}) {
  const base = cloneJson(DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-vch-seafood-dining'));
  return {
    ...base,
    id: 'ver-hn-dining-set',
    slug: 'verified-hanoi-dining-set',
    destinationId: 'ha-noi',
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    dataSource: DATA_SOURCES.API,
    isIllustrative: false,
    commercialVerification: {
      isVerified: true,
      pricingReference: 'CONTRACT-HN-2026-001',
      verifiedBy: 'commerce-ops',
    },
    ...overrides,
  };
}

// =============================================================================
// 18.1 PRODUCT AND COLLECTION SCHEMA TESTS
// =============================================================================

test('S01 valid Da Nang fixture catalog passes full schema, collection, and uniqueness validation', () => {
  const result = validateCatalog({
    products: DA_NANG_FIXTURE_PRODUCTS,
    collections: DA_NANG_FIXTURE_COLLECTIONS,
  });
  assert.equal(result.valid, true, JSON.stringify(result.errors));
  assert.equal(result.errors.length, 0);
  assert.equal(DA_NANG_FIXTURE_PRODUCTS.length, 16);
  assert.equal(DA_NANG_FIXTURE_COLLECTIONS.length, 4);
});

test('S02 rejects missing product ID and invalid URL slug', () => {
  const missingId = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  missingId.id = '';
  const r1 = validateProduct(missingId);
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.code === 'INVALID_PRODUCT_ID'));

  const badSlug = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  badSlug.slug = 'Invalid Slug / With Spaces!';
  const r2 = validateProduct(badSlug);
  assert.equal(r2.valid, false);
  assert.ok(r2.errors.some((e) => e.code === 'INVALID_PRODUCT_SLUG'));
});

test('S03 rejects duplicate product ID and duplicate slug across catalog', () => {
  const p1 = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  const p2 = cloneJson(DA_NANG_FIXTURE_PRODUCTS[1]);
  p2.id = p1.id;

  const dupIdRes = validateCatalog({ products: [p1, p2], collections: [] });
  assert.equal(dupIdRes.valid, false);
  assert.ok(dupIdRes.errors.some((e) => e.code === 'DUPLICATE_PRODUCT_ID'));

  const p3 = cloneJson(DA_NANG_FIXTURE_PRODUCTS[1]);
  p3.slug = p1.slug;
  const dupSlugRes = validateCatalog({ products: [p1, p3], collections: [] });
  assert.equal(dupSlugRes.valid, false);
  assert.ok(dupSlugRes.errors.some((e) => e.code === 'DUPLICATE_PRODUCT_SLUG'));
});

test('S04 rejects unknown destination, invalid category, and invalid category/subtype combination', () => {
  const unknownDest = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  unknownDest.destinationId = 'seoul';
  assert.ok(validateProduct(unknownDest).errors.some((e) => e.code === 'UNKNOWN_DESTINATION'));

  const badCat = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  badCat.category = 'FLIGHT_MARKETPLACE';
  assert.ok(validateProduct(badCat).errors.some((e) => e.code === 'INVALID_CATEGORY'));

  const badSubtype = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  badSubtype.category = PRODUCT_CATEGORIES.DAILY_TOUR;
  badSubtype.subtype = 'ESIM';
  assert.ok(validateProduct(badSubtype).errors.some((e) => e.code === 'INVALID_SUBTYPE_FOR_CATEGORY'));
});

test('S05 rejects missing Korean translation, missing Vietnamese translation, and localized array length mismatch', () => {
  const missingKo = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  missingKo.title.ko = '   ';
  assert.ok(validateProduct(missingKo).errors.some((e) => e.code === 'MISSING_KO_TRANSLATION'));

  const missingVi = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  delete missingVi.description.vi;
  assert.ok(validateProduct(missingVi).errors.some((e) => e.code === 'MISSING_VI_TRANSLATION'));

  const mismatchedHighlights = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  mismatchedHighlights.highlights.vi.push('Thêm một dòng lệch độ dài');
  assert.ok(
    validateProduct(mismatchedHighlights).errors.some(
      (e) => e.code === 'LOCALIZED_ARRAY_PARITY_MISMATCH'
    )
  );
});

test('S06 rejects invalid pricing configurations, overlapping tiers, non-integer KRW, and duplicate option IDs', () => {
  const floatPrice = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  floatPrice.pricingConfig.adultTiers[0].unitPrice = 540000.5;
  assert.ok(validateProduct(floatPrice).errors.some((e) => e.code === 'INVALID_KRW_PRICE'));

  const negativePrice = cloneJson(
    DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-vch-seafood-dining')
  );
  negativePrice.pricingConfig.unitPrice = -10000;
  negativePrice.pricingConfig.startingPrice = -10000;
  assert.ok(validateProduct(negativePrice).errors.some((e) => e.code === 'INVALID_KRW_PRICE'));

  const overlappingTiers = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  overlappingTiers.pricingConfig.adultTiers = [
    { minAdults: 2, maxAdults: 4, unitPrice: 600000 },
    { minAdults: 4, maxAdults: 6, unitPrice: 540000 },
  ];
  assert.ok(
    validateProduct(overlappingTiers).errors.some(
      (e) => e.code === 'NON_CONTIGUOUS_OR_OVERLAPPING_TIERS'
    )
  );

  const dupOption = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  dupOption.optionGroups[0].options[1].id = dupOption.optionGroups[0].options[0].id;
  assert.ok(validateProduct(dupOption).errors.some((e) => e.code === 'DUPLICATE_OPTION_ID'));
});

test('S07 rejects malformed collections, embedded product objects, unknown product refs, and duplicate refs', () => {
  const badCol = {
    id: 'BAD ID',
    destinationId: 'unknown',
    slotKey: '',
    layoutType: 'UNKNOWN_GRID',
    title: { ko: '', vi: '' },
    subtitle: { ko: 'a', vi: 'b' },
    productIds: [],
  };
  const r1 = validateCollection(badCol);
  assert.equal(r1.valid, false);
  assert.ok(r1.errors.some((e) => e.code === 'INVALID_COLLECTION_ID'));
  assert.ok(r1.errors.some((e) => e.code === 'EMPTY_COLLECTION_PRODUCTS'));

  const embeddedCol = cloneJson(DA_NANG_FIXTURE_COLLECTIONS[0]);
  embeddedCol.productIds = [cloneJson(DA_NANG_FIXTURE_PRODUCTS[0])];
  assert.ok(
    validateCollection(embeddedCol).errors.some((e) => e.code === 'EMBEDDED_PRODUCT_FORBIDDEN')
  );

  const dupRefCol = cloneJson(DA_NANG_FIXTURE_COLLECTIONS[0]);
  dupRefCol.productIds = ['dn-pkg-pool-villa-4n5d', 'dn-pkg-pool-villa-4n5d'];
  assert.ok(
    validateCollection(dupRefCol).errors.some((e) => e.code === 'DUPLICATE_COLLECTION_PRODUCT_REF')
  );

  const unknownRefCol = cloneJson(DA_NANG_FIXTURE_COLLECTIONS[0]);
  unknownRefCol.productIds = ['non-existent-product-id'];
  const catRes = validateCatalog({
    products: DA_NANG_FIXTURE_PRODUCTS,
    collections: [unknownRefCol],
  });
  assert.equal(catRes.valid, false);
  assert.ok(catRes.errors.some((e) => e.code === 'UNKNOWN_COLLECTION_PRODUCT_REF'));
});

test('S08 preserves exact collection ordering and enforces repository immutability', () => {
  const reversedCol = cloneJson(DA_NANG_FIXTURE_COLLECTIONS[1]);
  const expectedOrder = [...reversedCol.productIds].reverse();
  reversedCol.productIds = expectedOrder;

  const repo = createCatalogRepository({
    products: DA_NANG_FIXTURE_PRODUCTS,
    collections: [reversedCol],
  });
  const previewCtx = createInternalPreviewContext();

  const resolved = repo.getProductsByCollection(reversedCol.id, previewCtx);
  assert.deepEqual(
    resolved.map((p) => p.id),
    expectedOrder
  );

  // Verify returned objects are frozen and cannot mutate repository state
  assert.equal(Object.isFrozen(resolved), true);
  assert.equal(Object.isFrozen(resolved[0]), true);
  assert.throws(() => {
    resolved[0].title.ko = 'MUTATED';
  }, TypeError);

  // Verify Customer Stories is excluded from Catalog Repository (§10.5)
  assert.equal('getVerifiedDestinationStories' in repo, false);
});

// =============================================================================
// 18.2 PUBLICATION POLICY TESTS (FAIL CLOSED)
// =============================================================================

test('P01 DRAFT and UNAVAILABLE products are hidden in both PUBLIC and INTERNAL_PREVIEW contexts', () => {
  const previewCtx = createInternalPreviewContext();

  const draftProd = makeVerifiedPublishedProduct({
    id: 'draft-item',
    slug: 'draft-item',
    publicationStatus: PUBLICATION_STATUSES.DRAFT,
  });
  assert.equal(isProductVisible(draftProd), false);
  assert.equal(isProductVisible(draftProd, previewCtx), false);

  const unavailProd = makeVerifiedPublishedProduct({
    id: 'unavail-item',
    slug: 'unavail-item',
    publicationStatus: PUBLICATION_STATUSES.UNAVAILABLE,
  });
  assert.equal(isProductVisible(unavailProd), false);
  assert.equal(isProductVisible(unavailProd, previewCtx), false);
});

test('P02 PREVIEW products are hidden publicly and visible only in authorized internal preview context', () => {
  const previewItem = DA_NANG_FIXTURE_PRODUCTS[0];
  const publicEval = evaluateProductPublication(previewItem);
  assert.equal(publicEval.visible, false);
  assert.equal(publicEval.reasonCode, PUBLICATION_REASON_CODES.HIDDEN_ILLUSTRATIVE_IN_PUBLIC);

  const authorizedCtx = createInternalPreviewContext();
  const internalEval = evaluateProductPublication(previewItem, authorizedCtx);
  assert.equal(internalEval.visible, true);
  assert.equal(internalEval.requiresIllustrativeWarning, true);
  assert.equal(internalEval.reasonCode, PUBLICATION_REASON_CODES.VISIBLE_AUTHORIZED_PREVIEW);
});

test('a public demo approval only allows a closed non-bookable Da Nang product', () => {
  const approved = {
    ...DA_NANG_FIXTURE_PRODUCTS[0],
    publicationStatus: PUBLICATION_STATUSES.PUBLISHED,
    publicDemoApproved: true,
    salesStatus: 'closed',
    bookingMode: 'UNAVAILABLE',
    destinationIds: ['da-nang'],
  };
  const result = evaluateProductPublication(approved);
  assert.equal(result.visible, true);
  assert.equal(result.requiresIllustrativeWarning, true);
  assert.equal(result.isCommerciallyVerified, false);
  assert.equal(isProductVisible({ ...approved, publicDemoApproved: false }), false);
  assert.equal(isProductVisible({ ...approved, salesStatus: 'open' }), false);
  assert.equal(isProductVisible({ ...approved, bookingMode: 'CONSULTATION_ONLY' }), false);
  assert.equal(isProductVisible({ ...approved, destinationIds: ['da-nang', 'ha-noi'] }), false);
});

test('P03 PUBLISHED products require explicit commercialVerification and non-illustrative status', () => {
  const verifiedProd = makeVerifiedPublishedProduct();
  assert.equal(isCommerciallyVerified(verifiedProd), true);
  assert.equal(isProductVisible(verifiedProd), true);
  assert.equal(isProductVisible(verifiedProd, createInternalPreviewContext()), true);

  // API + PUBLISHED without commercialVerification metadata must still be HIDDEN everywhere
  const unverifiedApiProd = makeVerifiedPublishedProduct({
    id: 'unverified-api',
    slug: 'unverified-api',
    dataSource: DATA_SOURCES.API,
    commercialVerification: null,
  });
  assert.equal(isCommerciallyVerified(unverifiedApiProd), false);
  assert.equal(isProductVisible(unverifiedApiProd), false);
  assert.equal(isProductVisible(unverifiedApiProd, createInternalPreviewContext()), false);
});

test('P04 illustrative product marked PUBLISHED is rejected by strict validation and defensively downgraded by policy', () => {
  const misconfiguredIllustrative = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  misconfiguredIllustrative.publicationStatus = PUBLICATION_STATUSES.PUBLISHED;

  const schemaCheck = validateProduct(misconfiguredIllustrative);
  assert.equal(schemaCheck.valid, false);
  assert.ok(schemaCheck.errors.some((e) => e.code === 'ILLUSTRATIVE_CANNOT_BE_PUBLISHED'));

  // Defense-in-depth inside publicationPolicy: public visibility remains strictly FALSE
  const pubEval = evaluateProductPublication(misconfiguredIllustrative);
  assert.equal(pubEval.visible, false);
  assert.equal(pubEval.wasDowngradedFromPublished, true);
  assert.equal(pubEval.effectivePublicationStatus, PUBLICATION_STATUSES.PREVIEW);

  // Even inside non-strict repository, public lookup cannot see it
  const nonStrictRepo = createCatalogRepository({
    products: [misconfiguredIllustrative],
    collections: [],
    strictValidation: false,
  });
  assert.equal(nonStrictRepo.getProductById(misconfiguredIllustrative.id), null);
});

test('P05 missing, unknown, forged, or browser-tainted contexts fail closed to PUBLIC', () => {
  const forgedPlainObject = { mode: VISIBILITY_MODES.INTERNAL_PREVIEW, allowIllustrative: true };
  assert.equal(resolveVisibilityContext(undefined).mode, VISIBILITY_MODES.PUBLIC);
  assert.equal(resolveVisibilityContext(null).failedClosed, true);
  assert.equal(resolveVisibilityContext('INTERNAL_PREVIEW').failedClosed, true);
  assert.equal(resolveVisibilityContext({ mode: 'STAGING' }).failedClosed, true);
  assert.equal(resolveVisibilityContext(forgedPlainObject).mode, VISIBILITY_MODES.PUBLIC);
  assert.equal(resolveVisibilityContext(forgedPlainObject).failedClosed, true);

  for (const taintedKey of ['queryParam', 'urlHash', 'localStorage', 'sessionStorage', 'cookie', 'nodeEnv']) {
    const tainted = {
      ...createInternalPreviewContext(),
      [taintedKey]: 'true',
    };
    const resolved = resolveVisibilityContext(tainted);
    assert.equal(resolved.mode, VISIBILITY_MODES.PUBLIC);
    assert.equal(resolved.failedClosed, true);
    assert.equal(isProductVisible(DA_NANG_FIXTURE_PRODUCTS[0], tainted), false);
  }
});

test('P06 complete Da Nang fixture catalog exposes zero products via ID, slug, destination, category, or collection in PUBLIC mode', () => {
  const repo = createCatalogRepository({
    products: DA_NANG_FIXTURE_PRODUCTS,
    collections: DA_NANG_FIXTURE_COLLECTIONS,
  });

  assert.equal(repo.getProductsByDestination('da-nang').length, 0);

  for (const cat of Object.values(PRODUCT_CATEGORIES)) {
    assert.equal(repo.getProductsByCategory('da-nang', cat).length, 0);
  }

  for (const product of DA_NANG_FIXTURE_PRODUCTS) {
    assert.equal(repo.getProductById(product.id), null);
    assert.equal(repo.getProductBySlug(product.slug), null);
  }

  for (const col of DA_NANG_FIXTURE_COLLECTIONS) {
    assert.equal(repo.getProductsByCollection(col.id).length, 0);
    assert.equal(repo.getDestinationCollection('da-nang', col.slotKey), null);
  }
});

// =============================================================================
// 18.3 PRICING ENGINE TESTS (ALL 5 MODELS & MONETARY SAFETY)
// =============================================================================

test('C01 TIERED_PER_PERSON evaluates every adult tier boundary, package options, and quote threshold', () => {
  const villaPkg = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-pkg-pool-villa-4n5d');

  const start = getProductStartingPrice(villaPkg);
  assert.equal(start.status, CALCULATION_STATUS.STARTING_PRICE);
  assert.equal(start.amount, 540000);
  assert.equal(start.basisGroupSize, 4);

  // Below minimum (1 adult < minAdults 2) -> QUOTE_REQUIRED
  const oneAdult = calculateProductPrice(villaPkg, {
    adults: 1,
    options: { 'package-arrangement': 'tour-pack-only' },
  });
  assert.equal(oneAdult.status, CALCULATION_STATUS.QUOTE_REQUIRED);
  assert.equal(oneAdult.amount, null);
  assert.equal(oneAdult.reasonCode, PRICING_REASON_CODES.GROUP_BELOW_MINIMUM_SIZE);

  // Exact tier boundaries: 2 -> 660k, 3 -> 590k, 4 -> 540k, 5 -> 510k, 6 -> 510k
  const expectedUnitByAdult = new Map([
    [2, 660000],
    [3, 590000],
    [4, 540000],
    [5, 510000],
    [6, 510000],
  ]);

  for (const [adults, expectedUnit] of expectedUnitByAdult.entries()) {
    const res = calculateProductPrice(villaPkg, {
      adults,
      options: { 'package-arrangement': 'tour-pack-only' },
    });
    assert.equal(res.status, CALCULATION_STATUS.ESTIMATED_PRICE);
    assert.equal(res.unitAmount, expectedUnit);
    assert.equal(res.amount, expectedUnit * adults);
    assert.notEqual(res.status, 'CONFIRMED_PRICE');
  }

  // Hotel-inclusive option (+350,000 per billed person): 4 adults * (540,000 + 350,000) = 3,560,000
  const withResort = calculateProductPrice(villaPkg, {
    adults: 4,
    options: { 'package-arrangement': 'resort-stay-included' },
  });
  assert.equal(withResort.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(withResort.amount, 3560000);

  // Quote threshold (7 adults >= quoteThresholdAdults 7) -> QUOTE_REQUIRED
  const sevenAdults = calculateProductPrice(villaPkg, {
    adults: 7,
    options: { 'package-arrangement': 'tour-pack-only' },
  });
  assert.equal(sevenAdults.status, CALCULATION_STATUS.QUOTE_REQUIRED);
  assert.equal(sevenAdults.amount, null);
  assert.equal(sevenAdults.reasonCode, PRICING_REASON_CODES.GROUP_SIZE_REQUIRES_QUOTE);
});

test('C02 TIERED_PER_PERSON evaluates product-specific child height bands and flat child rules', () => {
  const villaPkg = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-pkg-pool-villa-4n5d');

  // Missing childHeightsCm when children > 0 -> INCOMPLETE_SELECTION
  const missingHeights = calculateProductPrice(villaPkg, {
    adults: 2,
    children: 2,
    options: { 'package-arrangement': 'tour-pack-only' },
  });
  assert.equal(missingHeights.status, CALCULATION_STATUS.INCOMPLETE_SELECTION);
  assert.equal(missingHeights.reasonCode, PRICING_REASON_CODES.MISSING_CHILD_HEIGHTS);

  // 2 adults (660k * 2 = 1,320k) + child 95cm (0원) + child 120cm (320k) + child 145cm (adult rate 660k) = 2,300,000원
  const withBandChildren = calculateProductPrice(villaPkg, {
    adults: 2,
    children: 3,
    childHeightsCm: [95, 120, 145],
    options: { 'package-arrangement': 'tour-pack-only' },
  });
  assert.equal(withBandChildren.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(withBandChildren.amount, 2300000);

  // Family package uses different 3..8 adult range and FLAT child policy (no heights required)
  const familyPkg = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-pkg-family-3gen-3n4d');
  const twoAdultsFamily = calculateProductPrice(familyPkg, {
    adults: 2,
    options: { 'package-arrangement': 'tour-pack-only' },
  });
  assert.equal(twoAdultsFamily.status, CALCULATION_STATUS.QUOTE_REQUIRED);

  const sevenAdultsOneChildFamily = calculateProductPrice(familyPkg, {
    adults: 7,
    children: 1,
    options: { 'package-arrangement': 'tour-pack-only' },
  });
  // 7 adults * 430,000 + 1 child * 250,000 = 3,260,000
  assert.equal(sevenAdultsOneChildFamily.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(sevenAdultsOneChildFamily.amount, 3260000);
});

test('C03 PER_PERSON, PER_VEHICLE, PER_UNIT, and QUOTE_ONLY models calculate accurately', () => {
  // PER_PERSON (Seafood Dining Voucher: 35,000 * 4 = 140,000)
  const diningVoucher = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-vch-seafood-dining');
  const diningRes = calculateProductPrice(diningVoucher, { adults: 4 });
  assert.equal(diningRes.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(diningRes.amount, 140000);

  // Children on product with childPolicy.enabled === false -> QUOTE_REQUIRED
  const diningWithChild = calculateProductPrice(diningVoucher, { adults: 2, children: 1 });
  assert.equal(diningWithChild.status, CALCULATION_STATUS.QUOTE_REQUIRED);
  assert.equal(diningWithChild.reasonCode, PRICING_REASON_CODES.CHILD_PRICING_REQUIRES_QUOTE);

  // PER_VEHICLE (Airport Transfer: SUV max 4 pax, round-trip multiplier 2 -> 19,000 * 2 = 38,000)
  const transfer = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-ess-airport-transfer');
  const suvRoundTrip = calculateProductPrice(transfer, {
    passengers: 4,
    options: {
      'transfer-vehicle-type': 'suv-7-seat',
      'transfer-direction': 'round-trip',
    },
  });
  assert.equal(suvRoundTrip.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(suvRoundTrip.amount, 38000);

  // Vehicle capacity overflow (5 passengers in 4-pax SUV) -> QUOTE_REQUIRED (never silently adds 2nd vehicle)
  const suvOverflow = calculateProductPrice(transfer, {
    passengers: 5,
    options: {
      'transfer-vehicle-type': 'suv-7-seat',
      'transfer-direction': 'one-way',
    },
  });
  assert.equal(suvOverflow.status, CALCULATION_STATUS.QUOTE_REQUIRED);
  assert.equal(suvOverflow.amount, null);
  assert.equal(suvOverflow.reasonCode, PRICING_REASON_CODES.VEHICLE_CAPACITY_EXCEEDED);

  // PER_UNIT (eSIM 7-day plan 7,900 * 3 units = 23,700)
  const esim = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-ess-vietnam-esim');
  const esimRes = calculateProductPrice(esim, {
    quantity: 3,
    options: { 'esim-day-plan': 'esim-7days' },
  });
  assert.equal(esimRes.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(esimRes.amount, 23700);

  // QUOTE_ONLY (Golf & Local Guide)
  const golfPkg = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-pkg-golf-leisure-3n4d');
  const golfRes = calculateProductPrice(golfPkg, { adults: 4 });
  assert.equal(golfRes.status, CALCULATION_STATUS.QUOTE_REQUIRED);
  assert.equal(golfRes.amount, null);
  assert.equal(golfRes.reasonCode, PRICING_REASON_CODES.PRODUCT_QUOTE_ONLY);
});

test('C04 enforces strict monetary safety, option validation, input immutability, and determinism', () => {
  const ticket = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-ess-attraction-tickets');

  for (const badQty of [0, -1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, Number.MAX_SAFE_INTEGER + 1]) {
    const res = calculateProductPrice(ticket, { quantity: badQty });
    assert.equal(res.status, CALCULATION_STATUS.INVALID_SELECTION);
    assert.equal(res.amount, null);
  }

  // Arithmetic overflow test with synthetic safe-integer inputs whose product exceeds MAX_SAFE_INTEGER
  const highUnitProduct = makeVerifiedPublishedProduct({
    id: 'overflow-test',
    slug: 'overflow-test',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    subtype: 'TICKET',
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_UNIT,
      unitPrice: 5000000000000000,
      startingPrice: 5000000000000000,
      minQuantity: 1,
      maxQuantity: 10,
    },
  });
  const overflowRes = calculateProductPrice(highUnitProduct, { quantity: 3 });
  assert.equal(overflowRes.status, CALCULATION_STATUS.INVALID_SELECTION);
  assert.equal(overflowRes.reasonCode, PRICING_REASON_CODES.ARITHMETIC_OVERFLOW);
  assert.equal(overflowRes.amount, null);

  // Caller price override tampering rejected
  const tampered = calculateProductPrice(ticket, { quantity: 2, unitPrice: 100 });
  assert.equal(tampered.status, CALCULATION_STATUS.INVALID_SELECTION);
  assert.equal(tampered.reasonCode, PRICING_REASON_CODES.CALLER_PRICE_OVERRIDE_FORBIDDEN);

  // Unknown option rejected
  const banaTour = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-day-bana-hills-private');
  const unknownOpt = calculateProductPrice(banaTour, {
    adults: 4,
    options: { 'guide-companion': 'non-existent-option' },
  });
  assert.equal(unknownOpt.status, CALCULATION_STATUS.INVALID_SELECTION);
  assert.equal(unknownOpt.reasonCode, PRICING_REASON_CODES.UNKNOWN_OPTION_VALUE);

  // Input immutability & determinism
  const inputSelection = {
    adults: 4,
    options: { 'guide-companion': 'with-korean-guide' },
    requestedDate: '2026-12-15',
  };
  const beforeProductJson = JSON.stringify(banaTour);
  const beforeSelectionJson = JSON.stringify(inputSelection);

  const run1 = calculateProductPrice(banaTour, inputSelection);
  const run2 = calculateProductPrice(banaTour, inputSelection);

  assert.equal(JSON.stringify(banaTour), beforeProductJson);
  assert.equal(JSON.stringify(inputSelection), beforeSelectionJson);
  assert.deepEqual(run1, run2);
  // 4 adults * 79,000 + 80,000 flat guide = 396,000
  assert.equal(run1.amount, 396000);
});

// =============================================================================
// 18.4 PRICE FORMATTER TESTS
// =============================================================================

test('F01 formats Korean and Vietnamese KRW amounts, starting prices, totals, bases, and notices cleanly', () => {
  assert.equal(formatKrwAmount(890000, 'ko'), '890,000원');
  assert.equal(formatKrwAmount(890000, 'vi'), '890.000 KRW');

  assert.equal(formatStartingPrice(890000, 'ko'), '890,000원~');
  assert.equal(formatStartingPrice(890000, 'vi'), 'Từ 890.000 KRW');

  assert.equal(getEstimatedTotalLabel('ko'), '예상 총액');
  assert.equal(getEstimatedTotalLabel('vi'), 'Tổng tạm tính');
  assert.equal(formatEstimatedTotal(320000, 'ko'), '예상 총액 320,000원');
  assert.equal(formatEstimatedTotal(320000, 'vi'), 'Tổng tạm tính 320.000 KRW');

  assert.equal(formatPriceBasis({ basisType: PRICE_BASIS_TYPES.PER_PERSON }, 'ko'), '1인 기준');
  assert.equal(
    formatPriceBasis({ basisType: PRICE_BASIS_TYPES.PER_PERSON, basisGroupSize: 4 }, 'ko'),
    '1인 기준 (4인 출발)'
  );
  assert.equal(formatPriceBasis({ basisType: PRICE_BASIS_TYPES.PER_VEHICLE }, 'ko'), '1대 기준');
  assert.equal(formatPriceBasis({ basisType: PRICE_BASIS_TYPES.PER_UNIT }, 'ko'), '1매 기준');

  assert.equal(formatPriceBasis({ basisType: PRICE_BASIS_TYPES.PER_PERSON }, 'vi'), 'Giá / khách');
  assert.equal(formatPriceBasis({ basisType: PRICE_BASIS_TYPES.PER_VEHICLE }, 'vi'), 'Giá / xe');
  assert.equal(formatPriceBasis({ basisType: PRICE_BASIS_TYPES.PER_UNIT }, 'vi'), 'Giá / đơn vị');

  assert.equal(formatQuoteRequired('ko'), '맞춤 견적 필요');
  assert.equal(formatQuoteRequired('vi'), 'Cần báo giá riêng');
  assert.ok(formatIllustrativeNotice('ko').includes('예시 요금'));
  assert.ok(formatIllustrativeNotice('vi').includes('Giá minh họa'));
});

test('F02 never produces NaN원, undefined원, null KRW, or 0원 for invalid or missing amounts', () => {
  const invalidValues = [null, undefined, 0, -5000, Number.NaN, Number.POSITIVE_INFINITY, '890000', 12.34];
  for (const bad of invalidValues) {
    assert.equal(formatKrwAmount(bad, 'ko'), null);
    assert.equal(formatKrwAmount(bad, 'vi'), null);

    const startKo = formatStartingPrice(bad, 'ko');
    const startVi = formatStartingPrice(bad, 'vi');
    const estKo = formatEstimatedTotal(bad, 'ko');
    const estVi = formatEstimatedTotal(bad, 'vi');

    assert.equal(startKo, '맞춤 견적 필요');
    assert.equal(startVi, 'Cần báo giá riêng');
    assert.equal(estKo, '맞춤 견적 필요');
    assert.equal(estVi, 'Cần báo giá riêng');

    for (const str of [startKo, startVi, estKo, estVi]) {
      assert.equal(str.includes('NaN'), false);
      assert.equal(str.includes('undefined'), false);
      assert.equal(str.includes('null'), false);
      assert.equal(str !== '0원' && str !== '0 KRW', true);
    }
  }

  const outcomeDisplay = formatCalculationOutcome(
    { status: CALCULATION_STATUS.QUOTE_REQUIRED, amount: null, isIllustrative: true },
    'ko'
  );
  assert.equal(outcomeDisplay.primaryText, '맞춤 견적 필요');
  assert.equal(outcomeDisplay.isQuoteRequired, true);
});

// =============================================================================
// 18.5 BOOKING CAPABILITY RESOLVER TESTS
// =============================================================================

test('B01 separates intendedBookingMode from effectiveBookingMode and blocks illustrative products in PUBLIC context', () => {
  const esimFixture = DA_NANG_FIXTURE_PRODUCTS.find((p) => p.id === 'dn-ess-vietnam-esim');
  assert.equal(esimFixture.intendedBookingMode, INTENDED_BOOKING_MODES.INSTANT_BOOKING);

  // Public context: hidden illustrative product -> UNAVAILABLE
  const pubRes = resolveBookingCapability(esimFixture);
  assert.equal(pubRes.intendedBookingMode, INTENDED_BOOKING_MODES.INSTANT_BOOKING);
  assert.equal(pubRes.effectiveBookingMode, null);
  assert.equal(pubRes.actionAvailability, ACTION_AVAILABILITY.UNAVAILABLE);
  assert.equal(pubRes.canSubmit, false);
  assert.equal(pubRes.canCheckout, false);
  assert.equal(pubRes.canPay, false);

  // Authorized internal preview context: matches exact §15.3 specification without mutating product
  const previewRes = resolveBookingCapability(esimFixture, {
    visibilityContext: createInternalPreviewContext(),
  });
  assert.equal(previewRes.intendedBookingMode, INTENDED_BOOKING_MODES.INSTANT_BOOKING);
  assert.equal(previewRes.effectiveBookingMode, EFFECTIVE_BOOKING_MODES.CONSULTATION);
  assert.equal(previewRes.actionAvailability, ACTION_AVAILABILITY.PREVIEW_ONLY);
  assert.equal(previewRes.canSubmit, false);
  assert.equal(esimFixture.intendedBookingMode, INTENDED_BOOKING_MODES.INSTANT_BOOKING);
});

test('B02 enforces destination capability isolation, fails closed on unknown capabilities, and supports synthetic future capabilities only for verified non-illustrative products', () => {
  // Default runtime configuration has zero live transactional capabilities enabled
  assert.equal(DEFAULT_RUNTIME_CAPABILITIES.checkoutEnabled, false);
  assert.equal(DEFAULT_RUNTIME_CAPABILITIES.paymentEnabled, false);
  assert.equal(DEFAULT_RUNTIME_CAPABILITIES.liveInventoryEnabled, false);
  assert.equal(DEFAULT_RUNTIME_CAPABILITIES.liveConsultationDestinations.length, 0);

  const verifiedHanoi = makeVerifiedPublishedProduct({
    id: 'ver-hn-tour',
    slug: 'ver-hn-tour',
    destinationId: 'ha-noi',
    intendedBookingMode: INTENDED_BOOKING_MODES.INSTANT_BOOKING,
  });
  const verifiedDaNang = makeVerifiedPublishedProduct({
    id: 'ver-dn-tour',
    slug: 'ver-dn-tour',
    destinationId: 'da-nang',
    intendedBookingMode: INTENDED_BOOKING_MODES.INSTANT_BOOKING,
  });

  // Unknown capability keys fail closed to UNAVAILABLE
  const unknownCapsRes = resolveBookingCapability(verifiedHanoi, {
    runtimeCapabilities: { unverifiedMagicCheckout: true },
  });
  assert.equal(unknownCapsRes.actionAvailability, ACTION_AVAILABILITY.UNAVAILABLE);
  assert.equal(unknownCapsRes.reasonCode, BOOKING_REASON_CODES.INVALID_CAPABILITY_CONFIG);

  // Synthetic Hanoi-only live consultation capability: Hanoi gets LIVE_ACTION_AVAILABLE (downgraded to CONSULTATION), while Da Nang stays PREVIEW_ONLY
  const syntheticHanoiConsultCaps = {
    liveConsultationDestinations: ['ha-noi'],
    liveConsultationRoutes: ['/', '/destinations/ha-noi'],
  };

  const hnConsult = resolveBookingCapability(verifiedHanoi, {
    entryRoute: '/destinations/ha-noi',
    runtimeCapabilities: syntheticHanoiConsultCaps,
  });
  assert.equal(hnConsult.effectiveBookingMode, EFFECTIVE_BOOKING_MODES.CONSULTATION);
  assert.equal(hnConsult.actionAvailability, ACTION_AVAILABILITY.LIVE_ACTION_AVAILABLE);
  assert.equal(hnConsult.canSubmit, true);
  assert.equal(hnConsult.canCheckout, false);
  assert.equal(hnConsult.canPay, false);

  const dnRestricted = resolveBookingCapability(verifiedDaNang, {
    entryRoute: '/destinations/da-nang',
    runtimeCapabilities: syntheticHanoiConsultCaps,
  });
  assert.equal(dnRestricted.actionAvailability, ACTION_AVAILABILITY.PREVIEW_ONLY);
  assert.equal(dnRestricted.canSubmit, false);

  // Illustrative product NEVER gets LIVE_ACTION_AVAILABLE even if synthetic instant capabilities are passed
  const illustrativeHanoi = SYNTHETIC_CROSS_DESTINATION_PRODUCTS[0];
  const blockedIllustrativeLive = resolveBookingCapability(illustrativeHanoi, {
    visibilityContext: createInternalPreviewContext(),
    runtimeCapabilities: {
      instantBookingDestinations: ['ha-noi'],
      checkoutEnabled: true,
      paymentEnabled: true,
      liveInventoryEnabled: true,
      liveConsultationDestinations: ['ha-noi'],
    },
  });
  assert.equal(blockedIllustrativeLive.actionAvailability, ACTION_AVAILABILITY.PREVIEW_ONLY);
  assert.equal(blockedIllustrativeLive.canSubmit, false);
  assert.equal(blockedIllustrativeLive.canCheckout, false);
});

test('B03 evaluates all four intendedBookingModes, blocks UNAVAILABLE products, and never enables unverified checkout/payment/voucher issuance', () => {
  const unavailableProduct = makeVerifiedPublishedProduct({
    id: 'ver-unavail',
    slug: 'ver-unavail',
    publicationStatus: PUBLICATION_STATUSES.UNAVAILABLE,
    intendedBookingMode: INTENDED_BOOKING_MODES.CONSULTATION,
  });
  const unavailRes = resolveBookingCapability(unavailableProduct);
  assert.equal(unavailRes.actionAvailability, ACTION_AVAILABILITY.UNAVAILABLE);
  assert.equal(unavailRes.effectiveBookingMode, null);
  assert.equal(unavailRes.canSubmit, false);

  for (const mode of Object.values(INTENDED_BOOKING_MODES)) {
    const prod = makeVerifiedPublishedProduct({
      id: `ver-mode-${mode.toLowerCase().replace(/_/g, '-')}`,
      slug: `ver-mode-${mode.toLowerCase().replace(/_/g, '-')}`,
      destinationId: 'da-nang',
      intendedBookingMode: mode,
    });

    // Missing capabilities (default runtime): all Da Nang modes resolve safely to PREVIEW_ONLY CONSULTATION without live submission
    const defaultRes = resolveBookingCapability(prod);
    assert.equal(defaultRes.intendedBookingMode, mode);
    assert.equal(defaultRes.effectiveBookingMode, EFFECTIVE_BOOKING_MODES.CONSULTATION);
    assert.equal(defaultRes.actionAvailability, ACTION_AVAILABILITY.PREVIEW_ONLY);
    assert.equal(defaultRes.canSubmit, false);
    assert.equal(defaultRes.canCheckout, false);
    assert.equal(defaultRes.canPay, false);
    assert.equal(defaultRes.canIssueVoucher, false);
  }

  // Invalid catalog throws deterministic error when strictValidation is true
  assert.throws(
    () => createCatalogRepository({ products: [{ id: 'bad' }], collections: [] }),
    (err) => err.code === 'INVALID_COMMERCE_CATALOG'
  );
});

// =============================================================================
// 18.6 PRODUCT ROUTING POLICY TESTS
// =============================================================================

test('R01 returns null for all products in default runtime and never trusts fixture detailRoute strings or redirects to /', () => {
  assert.equal(DEFAULT_ROUTING_CAPABILITIES.pdpRoutesRegistered, false);

  for (const product of DA_NANG_FIXTURE_PRODUCTS) {
    assert.equal(getProductDetailRoute(product), null);
    assert.equal(
      getProductDetailRoute(product, { visibilityContext: createInternalPreviewContext() }),
      null
    );
  }

  // Fixture route string injection cannot enable navigation
  const injectedRouteFixture = cloneJson(DA_NANG_FIXTURE_PRODUCTS[0]);
  injectedRouteFixture.detailRoute = '/private-packages/fake-live-route';
  assert.equal(
    getProductDetailRoute(injectedRouteFixture, {
      visibilityContext: createInternalPreviewContext(),
    }),
    null
  );

  // Unknown or invalid products return null
  assert.equal(getProductDetailRoute(null), null);
  assert.equal(getProductDetailRoute({}), null);

  // Hidden product does not expose a detail route even under synthetic enabled routing capabilities
  const syntheticRouting = {
    pdpRoutesRegistered: true,
    enabledCategories: [PRODUCT_CATEGORIES.PRIVATE_PACKAGE],
  };
  assert.equal(
    getProductDetailRoute(DA_NANG_FIXTURE_PRODUCTS[0], {
      routingCapabilities: syntheticRouting,
    }),
    null
  );

  // Verified visible product with synthetic enabled routing resolves canonical path (never '/')
  const verifiedPkg = makeVerifiedPublishedProduct({
    id: 'ver-pkg',
    slug: 'verified-da-nang-package',
    category: PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
    subtype: 'LUXURY_RESORT',
  });
  const resolvedPath = getProductDetailRoute(verifiedPkg, {
    routingCapabilities: syntheticRouting,
  });
  assert.equal(resolvedPath, '/private-packages/verified-da-nang-package');
  assert.notEqual(resolvedPath, '/');
  assert.equal(buildProposedCanonicalDetailPath(DA_NANG_FIXTURE_PRODUCTS[4]), '/daily-tours/da-nang-ba-na-hills-private-day-tour');
});

// =============================================================================
// 18.7 CROSS-DESTINATION REUSABILITY TESTS
// =============================================================================

test('X01 reuses schema, repository, publication policy, pricing engine, and booking resolver across Da Nang, Hanoi, and Phu Quoc without destination coupling', () => {
  const combinedProducts = [
    ...DA_NANG_FIXTURE_PRODUCTS,
    ...SYNTHETIC_CROSS_DESTINATION_PRODUCTS,
  ];
  const combinedCollections = [
    ...DA_NANG_FIXTURE_COLLECTIONS,
    ...SYNTHETIC_CROSS_DESTINATION_COLLECTIONS,
  ];

  const validation = validateCatalog({
    products: combinedProducts,
    collections: combinedCollections,
  });
  assert.equal(validation.valid, true, JSON.stringify(validation.errors));

  const repo = createCatalogRepository({
    products: combinedProducts,
    collections: combinedCollections,
  });

  // Public mode hides all illustrative items across every destination
  for (const dest of CANONICAL_DESTINATIONS) {
    assert.equal(repo.getProductsByDestination(dest).length, 0);
  }

  const previewCtx = createInternalPreviewContext();
  const dnProducts = repo.getProductsByDestination('da-nang', previewCtx);
  const hnProducts = repo.getProductsByDestination('ha-noi', previewCtx);
  const pqProducts = repo.getProductsByDestination('phu-quoc', previewCtx);

  assert.equal(dnProducts.length, 16);
  assert.equal(hnProducts.length, 2);
  assert.equal(pqProducts.length, 1);
  assert.ok(hnProducts.every((p) => p.destinationId === 'ha-noi'));
  assert.ok(pqProducts.every((p) => p.destinationId === 'phu-quoc'));

  // Hanoi package supports solo 1-adult and 9-adult bookings (unlike Da Nang 2..6)
  const hnPkg = repo.getProductById('syn-hn-heritage-walk-2n3d', previewCtx);
  const soloRes = calculateProductPrice(hnPkg, { adults: 1 });
  assert.equal(soloRes.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(soloRes.amount, 780000);

  const nineAdultsTwoChildren = calculateProductPrice(hnPkg, { adults: 9, children: 2 });
  // 9 * 370,000 + 2 * 190,000 = 3,710,000
  assert.equal(nineAdultsTwoChildren.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(nineAdultsTwoChildren.amount, 3710000);

  // Hanoi vehicle transfer supports 2 vehicles (unlike Da Nang 1 vehicle) and rejects tour adult/child fields
  const hnVehicle = repo.getProductById('syn-hn-noibai-sedan-transfer', previewCtx);
  const twoSedansForFivePax = calculateProductPrice(hnVehicle, {
    passengers: 5,
    vehicles: 2,
    options: { 'hn-vehicle-class': 'hn-sedan-3pax' },
  });
  assert.equal(twoSedansForFivePax.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(twoSedansForFivePax.amount, 48000);

  const rejectedTourFieldsOnVehicle = calculateProductPrice(hnVehicle, {
    adults: 2,
    options: { 'hn-vehicle-class': 'hn-sedan-3pax' },
  });
  assert.equal(rejectedTourFieldsOnVehicle.status, CALCULATION_STATUS.INVALID_SELECTION);
  assert.equal(rejectedTourFieldsOnVehicle.reasonCode, PRICING_REASON_CODES.UNKNOWN_SELECTION_FIELD);

  // Phu Quoc unit voucher calculates purely by quantity
  const pqVoucher = repo.getProductById('syn-pq-sunset-dining-pass', previewCtx);
  const pqRes = calculateProductPrice(pqVoucher, { quantity: 5 });
  assert.equal(pqRes.status, CALCULATION_STATUS.ESTIMATED_PRICE);
  assert.equal(pqRes.amount, 225000);
});

// =============================================================================
// 18.8 ARCHITECTURE & DEPENDENCY DIRECTION TESTS
// =============================================================================

test('A01 enforces pure Node-compatible architecture, zero React/UI/browser imports, zero circular dependencies, and strict folder boundaries', () => {
  // Core domain & adapter directories must remain 100% pure Node.js (zero React/UI/DOM imports)
  const pureDomainDirs = ['catalog', 'pricing', 'booking'];

  function collectRuntimeJsFiles(dir) {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    const files = [];
    for (const entry of entries) {
      if (entry.name === '__fixtures__') continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        files.push(...collectRuntimeJsFiles(full));
      } else if (entry.isFile() && entry.name.endsWith('.js') && !entry.name.endsWith('.test.js')) {
        files.push(full);
      }
    }
    return files;
  }

  const runtimeFiles = pureDomainDirs.flatMap((sub) =>
    collectRuntimeJsFiles(path.join(__dirname, sub))
  );
  assert.equal(runtimeFiles.length, 8);

  const importRegex = /from\s+['"]([^'"]+)['"]/g;
  const dependencyGraph = new Map();

  for (const filePath of runtimeFiles) {
    const source = fs.readFileSync(filePath, 'utf8');
    const relFile = path.relative(__dirname, filePath).replace(/\\/g, '/');

    // No browser globals in executable code (strip comments and string literals before identifier check)
    const strippedCode = source
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\/\/.*$/gm, '');
    const codeWithoutStrings = strippedCode
      .replace(/'(?:\\.|[^'\\])*'/g, "''")
      .replace(/"(?:\\.|[^"\\])*"/g, '""')
      .replace(/`(?:\\.|[^`\\])*`/g, '``');

    for (const browserGlobal of ['window', 'document', 'localStorage', 'sessionStorage', 'navigator']) {
      const globalPattern = new RegExp(`\\b${browserGlobal}\\b`);
      assert.equal(
        globalPattern.test(codeWithoutStrings),
        false,
        `Runtime commerce file "${relFile}" must not reference browser global "${browserGlobal}".`
      );
    }

    const edges = [];
    let match;
    while ((match = importRegex.exec(strippedCode)) !== null) {
      const spec = match[1];

      // Forbidden external/UI/destination/legacy imports
      for (const forbidden of [
        'react',
        'gsap',
        'lenis',
        'three',
        'maplibre',
        'lucide-react',
        'destinations/',
        'DaNang',
        'Hanoi',
        '__fixtures__',
        'components/',
        'hooks/',
        'adapters/',
      ]) {
        assert.equal(
          spec.includes(forbidden),
          false,
          `Runtime commerce file "${relFile}" contains forbidden import "${spec}".`
        );
      }

      if (spec.startsWith('.')) {
        const resolvedTarget = path.resolve(path.dirname(filePath), spec);
        assert.equal(
          resolvedTarget.startsWith(__dirname),
          true,
          `Relative import "${spec}" in "${relFile}" escapes features/commerce/ boundary.`
        );
        edges.push(path.relative(__dirname, resolvedTarget).replace(/\\/g, '/'));
      } else {
        assert.equal(
          spec,
          '@superez/contracts',
          `Unexpected external package import "${spec}" in "${relFile}".`
        );
      }
    }

    dependencyGraph.set(relFile, edges);
  }

  // Verify zero circular dependencies via DFS
  const visiting = new Set();
  const visited = new Set();

  function detectCycle(node, stack = []) {
    if (visiting.has(node)) {
      assert.fail(`Circular dependency detected: ${[...stack, node].join(' -> ')}`);
    }
    if (visited.has(node)) return;
    visiting.add(node);
    for (const neighbor of dependencyGraph.get(node) || []) {
      detectCycle(neighbor, [...stack, node]);
    }
    visiting.delete(node);
    visited.add(node);
  }

  for (const node of dependencyGraph.keys()) {
    detectCycle(node);
  }
});
