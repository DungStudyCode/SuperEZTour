import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildPhuQuocGatewayCategories,
  isEligiblePhuQuocGatewayProduct,
  resolvePhuQuocCategoryHref,
  resolvePhuQuocMarketplaceHref,
  resolvePhuQuocPrimaryCtaHref,
} from './phuQuocGatewayModel.js';

const SAMPLE_LIVE_ITEMS = [
  {
    id: 'p1',
    slug: 'phu-quoc-family-private-4d3n',
    categoryId: 'private-tours',
    destinationIds: ['phu-quoc'],
    serviceFormat: 'multi-day',
    salesStatus: 'open',
    illustrative: false,
  },
  {
    id: 'p2',
    slug: 'phu-quoc-4-islands-daily-tour',
    categoryId: 'private-tours',
    destinationIds: ['phu-quoc'],
    serviceFormat: 'day',
    salesStatus: 'open',
    illustrative: false,
  },
  {
    id: 'p3',
    slug: 'phu-quoc-honeymoon-4d3n',
    categoryId: 'private-tours',
    destinationIds: ['phu-quoc'],
    styles: ['honeymoon'],
    salesStatus: 'open',
    illustrative: false,
  },
  {
    id: 'p4',
    slug: 'jw-marriott-phu-quoc',
    categoryId: 'accommodation',
    destinationIds: ['phu-quoc'],
    salesStatus: 'inquiry',
    illustrative: false,
  },
  {
    id: 'p5',
    slug: 'vinpearl-golf-phu-quoc',
    categoryId: 'golf',
    destinationIds: ['phu-quoc'],
    salesStatus: 'open',
    illustrative: false,
  },
];

test('PQ-GW-01: Strictly excludes deleted, archived, unpublished, illustrative, and non-Phu-Quoc products', () => {
  const polluted = [
    ...SAMPLE_LIVE_ITEMS,
    { id: 'bad-deleted', slug: 'deleted-spa', categoryId: 'spa-wellness', destinationIds: ['phu-quoc'], deletedAt: '2026-12-18T00:00:00Z', illustrative: false },
    { id: 'bad-archived', slug: 'archived-cruise', categoryId: 'cruises', destinationIds: ['phu-quoc'], publication: 'archived', salesStatus: 'closed', illustrative: false },
    { id: 'bad-draft', slug: 'draft-guide', categoryId: 'local-guides', destinationIds: ['phu-quoc'], publication: 'draft', illustrative: false },
    { id: 'bad-demo', slug: 'demo-ticket', categoryId: 'attraction-tickets', destinationIds: ['phu-quoc'], illustrative: true },
    { id: 'bad-danang', slug: 'danang-car', categoryId: 'private-transport', destinationIds: ['da-nang'], salesStatus: 'open', illustrative: false },
    { id: 'bad-unknown', slug: 'fake-voucher', categoryId: 'fake-vouchers', destinationIds: ['phu-quoc'], salesStatus: 'open', illustrative: false },
  ];

  assert.equal(isEligiblePhuQuocGatewayProduct(polluted[0]), true);
  assert.equal(isEligiblePhuQuocGatewayProduct(polluted[5]), false);
  assert.equal(isEligiblePhuQuocGatewayProduct(polluted[6]), false);
  assert.equal(isEligiblePhuQuocGatewayProduct(polluted[7]), false);
  assert.equal(isEligiblePhuQuocGatewayProduct(polluted[8]), false);
  assert.equal(isEligiblePhuQuocGatewayProduct(polluted[9]), false);
  assert.equal(isEligiblePhuQuocGatewayProduct(polluted[10]), false);

  const cats = buildPhuQuocGatewayCategories(polluted, { isMarketplaceEnabled: true });
  assert.deepEqual(
    cats.map((c) => c.id),
    ['private-tours', 'golf', 'daily-tours', 'honeymoon', 'accommodation']
  );
  // Every rendered category has valid KO/VI names and registered Phu Quoc media
  for (const cat of cats) {
    assert.ok(cat.name.ko && cat.name.vi);
    assert.ok(cat.media?.src?.startsWith('/assets/destinations/phu-quoc/'));
  }
});

test('PQ-GW-02: Never fabricates categories when live catalog is empty', () => {
  assert.deepEqual(buildPhuQuocGatewayCategories([], { isMarketplaceEnabled: true }), []);
  assert.deepEqual(buildPhuQuocGatewayCategories(null, { isMarketplaceEnabled: false }), []);
});

test('PQ-GW-03: Respects Marketplace feature flag for category links & primary CTA', () => {
  assert.equal(resolvePhuQuocPrimaryCtaHref(), '/destinations/phu-quoc/itinerary');

  // Marketplace ON -> verified filtered Marketplace category links + secondary Marketplace CTA
  assert.equal(
    resolvePhuQuocCategoryHref('private-tours', true),
    '/marketplace?destination=phu-quoc&category=tours'
  );
  assert.equal(
    resolvePhuQuocCategoryHref('accommodation', true),
    '/marketplace?destination=phu-quoc&category=accommodation'
  );
  assert.equal(resolvePhuQuocMarketplaceHref(true), '/marketplace?destination=phu-quoc');

  // Marketplace OFF -> never links to disabled /marketplace route; routes to /destinations/phu-quoc/itinerary
  assert.equal(
    resolvePhuQuocCategoryHref('private-tours', false),
    '/destinations/phu-quoc/itinerary#pq-cat-private-tours'
  );
  assert.equal(resolvePhuQuocMarketplaceHref(false), null);
});
