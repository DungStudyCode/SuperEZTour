import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildOverviewMedia,
  evaluateProductCompleteness,
  evaluateWebsiteVisibility,
  formatGuestRange,
  formatTourDuration,
  resolveOverviewPricing,
} from '../src/features/products/tourOverviewModel.ts';
import type { CatalogContent, TourPricing } from '../src/features/products/drafts.ts';

const basePricing: TourPricing = {
  mode: 'fixed',
  currency: 'KRW',
  minGuests: 2,
  maxGuests: 8,
  fixed: 250000,
  tiers: [],
};

const fullFields = {
  nameVi: 'Tour riêng Đà Nẵng 5N4Đ',
  nameKo: '다낭 프라이빗 4박 5일 투어',
  summaryVi: 'Hành trình nghỉ dưỡng riêng tư 5 sao tại Đà Nẵng.',
  summaryKo: '다낭 5성급 프라이빗 휴양 투어입니다.',
  overviewVi: '<p>Chi tiết hành trình khám phá Bà Nà Hills và Hội An.</p>',
  overviewKo: '<p>바나힐과 호이안 프라이빗 투어 상세 설명입니다.</p>',
};

const fullContent: CatalogContent[] = [
  { id: '1', kind: 'highlight', headingKo: null, headingVi: null, bodyKo: '전용 차량', bodyVi: 'Xe riêng đưa đón' },
  { id: '2', kind: 'section', headingKo: '1일차', headingVi: 'Ngày 1', bodyKo: '다낭 도착', bodyVi: 'Đến Đà Nẵng' },
  { id: '3', kind: 'included', headingKo: null, headingVi: null, bodyKo: '가이드 포함', bodyVi: 'Hướng dẫn viên riêng' },
  { id: '4', kind: 'excluded', headingKo: null, headingVi: null, bodyKo: '항공권 제외', bodyVi: 'Vé máy bay quốc tế' },
  { id: '5', kind: 'policy', headingKo: '취소 정책', headingVi: 'Chính sách hủy', bodyKo: '7일 전 무료 취소', bodyVi: 'Miễn phí hủy trước 7 ngày' },
  { id: '6', kind: 'faq', headingKo: '아이 동반 가능한가요?', headingVi: 'Có phù hợp trẻ em không?', bodyKo: '네, 가능합니다.', bodyVi: 'Hoàn toàn phù hợp.' },
];

test('buildOverviewMedia deduplicates cover and caps thumbnails with +N overflow', () => {
  const oneImage = buildOverviewMedia('/img/1.webp', [{ id: 'a', url: '/img/1.webp', altVi: 'A', altKo: 'A' }], []);
  assert.equal(oneImage.coverImage?.url, '/img/1.webp');
  assert.equal(oneImage.imageCount, 1);
  assert.equal(oneImage.visibleThumbs.length, 1);
  assert.equal(oneImage.overflowCount, 0);

  const manyGallery = Array.from({ length: 8 }, (_, idx) => ({
    id: `id-${idx}`,
    url: `/img/${idx + 1}.webp`,
    altVi: `Alt ${idx + 1}`,
    altKo: `대체 ${idx + 1}`,
  }));
  const many = buildOverviewMedia('/img/1.webp', manyGallery, [{ id: 'v1' }, { id: 'v2' }]);
  assert.equal(many.imageCount, 8);
  assert.equal(many.videoCount, 2);
  assert.equal(many.visibleThumbs.length, 5);
  assert.equal(many.overflowCount, 4);
});

test('formatTourDuration and formatGuestRange render VI and KO formats without guessing nights', () => {
  assert.equal(formatTourDuration('multi-day', '7200', 'vi', 4), '5 ngày 4 đêm (5N4Đ)');
  assert.equal(formatTourDuration('multi-day', 7200, 'ko', '4'), '4박 5일');
  assert.equal(formatTourDuration('multi-day', '7200', 'vi', null), '5 ngày');
  assert.equal(formatTourDuration('multi-day', 7200, 'ko', null), '5일');
  assert.equal(formatTourDuration('flexible', '', 'vi'), 'Thời lượng theo yêu cầu');
  assert.equal(formatTourDuration('flexible', '', 'ko'), '맞춤 일정');
  assert.equal(formatTourDuration('day', 480, 'vi'), '8 giờ (Trong ngày)');
  assert.equal(formatTourDuration('day', 480, 'ko'), '8시간 (당일)');
  assert.equal(formatTourDuration('', '', 'vi'), null);

  assert.equal(formatGuestRange(2, 8, 'vi'), '2 – 8 khách');
  assert.equal(formatGuestRange(2, 8, 'ko'), '2~8명');
  assert.equal(formatGuestRange(4, 4, 'vi'), '4 khách');
  assert.equal(formatGuestRange(null, null, 'vi'), null);
});

test('resolveOverviewPricing handles fixed, tiered, quote-only, invalid fallback and legacy price', () => {
  const fixed = resolveOverviewPricing({
    pricing: basePricing,
    pricingDirty: false,
    hasSavedPricing: true,
    previewReference: 250000,
  });
  assert.equal(fixed.kind, 'priced');
  assert.equal(fixed.amount, 250000);
  assert.equal(fixed.isStarting, false);

  const tiered = resolveOverviewPricing({
    pricing: {
      mode: 'tiered',
      currency: 'KRW',
      minGuests: 2,
      maxGuests: 6,
      fixed: null,
      tiers: [{ from: 2, to: 4, amount: 300000 }, { from: 5, to: 6, amount: 220000 }],
    },
    pricingDirty: false,
    hasSavedPricing: true,
    previewReference: 220000,
  });
  assert.equal(tiered.kind, 'priced');
  assert.equal(tiered.isStarting, true);
  assert.equal(tiered.amount, 220000);

  const quoteFallback = resolveOverviewPricing({
    pricing: { mode: 'fixed', currency: 'KRW', minGuests: 2, maxGuests: 6, fixed: null, tiers: [] },
    pricingDirty: true,
    hasSavedPricing: false,
    previewReference: null,
    previewInvalid: true,
  });
  assert.equal(quoteFallback.kind, 'invalid-quote');

  const group = resolveOverviewPricing({
    pricing: { mode: 'group', currency: 'VND', minGuests: 2, maxGuests: 12, fixed: null, groupAmount: 15000000, tiers: [] },
    pricingDirty: false,
    hasSavedPricing: true,
    previewReference: 15000000,
  });
  assert.equal(group.kind, 'priced');
  assert.equal(group.amount, 15000000);
  assert.equal(group.unitVi, 'trọn đoàn');

  const legacy = resolveOverviewPricing({
    pricing: { mode: 'quote-only', currency: 'KRW', minGuests: null, maxGuests: null, fixed: null, tiers: [] },
    pricingDirty: false,
    hasSavedPricing: false,
    savedPriceMode: 'starting',
    savedPriceAmount: 195000,
    savedPriceCurrency: 'KRW',
  });
  assert.equal(legacy.kind, 'priced');
  assert.equal(legacy.isStarting, true);
  assert.equal(legacy.amount, 195000);
});

test('evaluateProductCompleteness avoids false completion and isolates developing items', () => {
  const partial = evaluateProductCompleteness({
    destination: 'da-nang',
    serviceFormat: '',
    durationMinutes: '',
    styles: [],
    pricing: { mode: 'quote-only', currency: 'KRW', minGuests: null, maxGuests: null, fixed: null, tiers: [] },
    pricingDirty: false,
    hasSavedPricing: false,
    cover: null,
    gallery: [],
    videos: [],
    fields: { nameVi: 'Tour Đà Nẵng', nameKo: '', summaryVi: '', summaryKo: '', overviewVi: '', overviewKo: '' },
    contentItems: [],
  });
  assert.equal(partial.percent, 0);
  assert.equal(partial.completedCount, 0);
  assert.equal(partial.implementedCount, 7);
  assert.equal(partial.items.find((i) => i.id === 'classification')?.status, 'incomplete');
  assert.equal(partial.items.find((i) => i.id === 'intro')?.status, 'incomplete');
  assert.equal(partial.items.find((i) => i.id === 'addons')?.status, 'developing');

  const configured: Parameters<typeof evaluateProductCompleteness>[0] = {
    destination: 'da-nang',
    serviceFormat: 'multi-day',
    durationMinutes: '7200',
    styles: ['luxury', 'family'],
    pricing: basePricing,
    pricingDirty: false,
    hasSavedPricing: true,
    cover: '/img/1.webp',
    gallery: [{ id: '1', url: '/img/1.webp', altVi: 'Ảnh 1', altKo: '이미지 1' }],
    videos: [],
    fields: fullFields,
    contentItems: fullContent,
  };
  const complete = evaluateProductCompleteness(configured);
  for (const exceeds of [false,true]) {
    const structured = evaluateProductCompleteness({...configured,contentItems:[],structuredDays:2,itineraryExceedsDuration:exceeds});
    assert.equal(structured.items.find(i=>i.id==='program')?.status,exceeds?'incomplete':'complete');
  }
  assert.equal(complete.percent, 100);
  assert.equal(complete.completedCount, 7);
  assert.equal(complete.items.find((i) => i.id === 'addons')?.status, 'developing');
});

test('evaluateWebsiteVisibility separates configured placements from live public visibility', () => {
  const blockedDraft = evaluateWebsiteVisibility({
    publication: 'draft',
    salesStatus: 'closed',
    placements: ['marketplace', 'homepage'],
    serviceFormat: 'multi-day',
    durationMinutes: '7200',
    cover: null,
    gallery: [],
    fields: { ...fullFields, overviewKo: '' },
    pricing: basePricing,
    pricingDirty: false,
    hasSavedPricing: true,
    contentItems: [],
  });
  assert.equal(blockedDraft.isPublished, false);
  assert.equal(blockedDraft.isEligibleToPublish, false);
  assert.equal(blockedDraft.configuredCount, 2);
  assert.equal(blockedDraft.liveCount, 0);
  assert.equal(blockedDraft.placements[0].state, 'configured-blocked');
  assert.equal(blockedDraft.placements[2].state, 'unconfigured');

  const livePublished = evaluateWebsiteVisibility({
    publication: 'published',
    salesStatus: 'open',
    placements: ['marketplace', 'destination'],
    serviceFormat: 'multi-day',
    durationMinutes: '7200',
    cover: '/img/1.webp',
    gallery: [{ url: '/img/1.webp', altVi: 'Ảnh 1', altKo: '이미지 1' }],
    fields: fullFields,
    pricing: basePricing,
    pricingDirty: false,
    hasSavedPricing: true,
    contentItems: fullContent,
  });
  assert.equal(livePublished.isPublished, true);
  assert.equal(livePublished.liveCount, 2);
  assert.equal(livePublished.placements[0].state, 'live');
  assert.equal(livePublished.placements[1].state, 'unconfigured');
  assert.equal(livePublished.placements[2].state, 'live');
});
