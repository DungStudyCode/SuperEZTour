import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  inferHighlightIconKey,
  normalizeCardImageKey,
  resolveAdaptiveHighlights,
  resolveCardDuration,
  resolveCardObjectPosition,
  resolveCardTags,
  resolveDistinctSecondaryImageUrl,
} from './productCardModel.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const readSrc = (rel) => fs.readFileSync(path.join(__dirname, rel), 'utf8');

test('resolveDistinctSecondaryImageUrl skips cover duplicate, videos, and empty entries', () => {
  const cover = '/api/v1/catalog/media/aaa';
  const media = [
    { kind: 'image', url: 'https://localhost:3443/api/v1/catalog/media/aaa' },
    { kind: 'video', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
    { kind: 'image', url: '' },
    { kind: 'image', url: '/api/v1/catalog/media/bbb' },
    { kind: 'image', url: '/api/v1/catalog/media/ccc' },
  ];
  assert.equal(resolveDistinctSecondaryImageUrl(cover, media), '/api/v1/catalog/media/bbb');
  assert.equal(
    resolveDistinctSecondaryImageUrl(cover, [{ kind: 'image', url: cover }]),
    null
  );
  assert.equal(resolveDistinctSecondaryImageUrl(cover, []), null);
  assert.equal(normalizeCardImageKey('https://example.com/a/b/'), '/a/b');
});

test('resolveAdaptiveHighlights adapts per category without empty or fabricated fields', () => {
  const serviceModes = { package: ['올인클루시브', 'Tour trọn gói'] };
  const formats = { day: ['당일 투어', 'Tour trong ngày'], 'multi-day': ['다일 투어', 'Tour nhiều ngày'] };

  const pt = resolveAdaptiveHighlights(
    { categoryId: 'private-tours', serviceMode: 'package', minGuests: 2, maxGuests: 6 },
    'vi',
    { serviceModes, formats }
  );
  assert.equal(pt.length, 2);
  assert.equal(pt[0].text, 'Tour trọn gói');
  assert.equal(pt[1].text, 'Đoàn 2–6 khách');

  const stay = resolveAdaptiveHighlights(
    {
      categoryId: 'accommodation',
      property: { propertyType: 'resort' },
      name: { vi: 'Pullman Phu Quoc Beach Resort', ko: '풀만 푸꾸옥 비치 리조트' },
      summary: { vi: 'Resort ven biển' },
    },
    'vi',
    { serviceModes, formats, unitText: 'phòng/đêm' }
  );
  assert.equal(stay[0].iconKey, 'bed');
  assert.equal(stay[0].text, 'Resort');
  assert.equal(stay[1].text, 'phòng/đêm');

  const golf = resolveAdaptiveHighlights(
    {
      categoryId: 'golf',
      packageTiers: [{ key: 'a', tier: 'COMFORT' }, { key: 'b', tier: 'PREMIUM' }],
    },
    'vi',
    { unitText: 'người/lượt' }
  );
  assert.equal(golf[0].iconKey, 'flag');
  assert.match(golf[0].text, /2 lựa chọn/);

  const hm = resolveAdaptiveHighlights(
    { categoryId: 'private-tours', styles: ['honeymoon'], slug: 'da-nang-honeymoon-escape' },
    'ko',
    { serviceModes }
  );
  assert.equal(hm[0].iconKey, 'heart');
  assert.match(hm[0].text, /2인/);

  const daily = resolveAdaptiveHighlights(
    { categoryId: 'experiences', serviceFormat: 'day', slug: 'daily-tour-hoi-an' },
    'vi',
    { formats }
  );
  assert.equal(daily[0].text, 'Tour trong ngày');
});

test('resolveCardTags splits into max 2 visible plus expandable extras and deduplicates', () => {
  const labels = {
    luxury: { vi: 'Nghỉ dưỡng', ko: '럭셔리' },
    family: { vi: 'Gia đình', ko: '가족' },
    beach: { vi: 'Biển đảo', ko: '해변' },
    culture: { vi: 'Văn hóa', ko: '문화' },
  };
  const res = resolveCardTags(
    { styles: ['luxury', 'family', 'beach', 'culture', 'luxury'] },
    'vi',
    'Tour riêng',
    labels
  );
  assert.deepEqual(res.visibleTags, ['Nghỉ dưỡng', 'Gia đình']);
  assert.deepEqual(res.extraTags, ['Biển đảo', 'Văn hóa']);
  assert.equal(res.extraCount, 2);
});

test('resolveCardDuration avoids fabricating duration for stays and flexible golf', () => {
  const fmt = (p) => (p.durationMinutes ? `${p.durationMinutes}m` : null);
  assert.equal(resolveCardDuration({ categoryId: 'accommodation', durationMinutes: null }, 'vi', fmt), null);
  assert.equal(
    resolveCardDuration({ categoryId: 'golf', serviceFormat: 'flexible', durationMinutes: null }, 'vi', fmt),
    null
  );
  assert.equal(
    resolveCardDuration(
      { categoryId: 'private-tours', styles: ['honeymoon'], durationMinutes: 4320, durationNights: 2 },
      'vi',
      fmt
    ),
    '3 ngày 2 đêm'
  );
});

test('resolveCardObjectPosition and inferHighlightIconKey return sensible defaults', () => {
  assert.equal(resolveCardObjectPosition({ categoryId: 'golf' }), '50% 34%');
  assert.equal(resolveCardObjectPosition({ categoryId: 'accommodation' }), '50% 50%');
  assert.equal(resolveCardObjectPosition({ cover: { objectPosition: '50% 25%' } }), '50% 25%');
  assert.equal(inferHighlightIconKey({ text: 'Xe riêng đưa đón tận nơi' }), 'car');
});

test('Global Shared Product Card V2.1 removes Quick Preview and enforces 16:10 + 3-line clamp', () => {
  const jsx = readSrc('PremiumProductCard.jsx');
  const css = readSrc('PremiumProductCard.css');
  const hub = readSrc('../../destinations/components/CommerceHub/DestinationCommerceHub.jsx');

  assert.doesNotMatch(jsx, /Xem nhanh|빠른 보기|CatalogDialog|DemoDialog|previewDialog/);
  assert.match(jsx, /ProductTierBadge/);
  assert.match(jsx, /const hasTierBadge = Boolean\(product\.productTier\);/);
  assert.doesNotMatch(jsx, /<ProductTierBadge[^>]*tiers=/);
  const productCodeJsx = readSrc('../product-detail/ProductCode.jsx');
  assert.doesNotMatch(productCodeJsx, /<ProductTierBadge[^>]*tiers=/);
  assert.match(jsx, /product\.productCode/);
  assert.doesNotMatch(jsx, /ppc-price-unit/);
  assert.doesNotMatch(css, /\.ppc-price-unit/);
  assert.match(css, /\.ppc-footer\s*\{[\s\S]*?align-items:\s*center;/);
  assert.match(jsx, /fetchSecondaryGalleryImage/);
  assert.match(css, /aspect-ratio:\s*16\s*\/\s*10/);
  assert.match(css, /-webkit-line-clamp:\s*3/);
  assert.match(css, /var\(--font-primary\)/);
  assert.doesNotMatch(hub, /Xem nhanh|미리보기/);
});

test('accommodation type comes from declared data even when promotional text mentions other stays', () => {
  const product = { categoryId: 'accommodation', name: { ko: '빌라 근처', vi: 'Cạnh villa' },
    summary: { ko: '호텔 인근', vi: 'Gần khách sạn' } };
  for (const locale of ['ko','vi']) {
    assert.equal(resolveAdaptiveHighlights(product, locale).some(row => row.iconKey === 'bed'), false);
    const declared = { ...product, accommodation: { profile: { propertyType: 'resort' } } };
    assert.equal(resolveAdaptiveHighlights(declared, locale)[0].text, locale === 'ko' ? '리조트' : 'Resort');
  }
});
