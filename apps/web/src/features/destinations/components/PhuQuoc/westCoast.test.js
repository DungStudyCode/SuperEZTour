import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  WEST_COAST_COPY,
  WEST_COAST_DINH_CAU_NODES,
  WEST_COAST_DISHES,
  WEST_COAST_DUONG_DONG_ITEMS,
  WEST_COAST_MEDIA_KEYS,
  WEST_COAST_NIGHT_ITEMS,
  WEST_COAST_ONG_LANG_HOTSPOTS,
  WEST_COAST_SERVICES_ROUTE,
  WEST_COAST_SUNSET_PHASES,
  WEST_COAST_TIMELINE,
  WEST_COAST_WORLD_ID,
} from './westCoast.data.js';
import { getPhuQuocMedia } from '../../data/media/phu-quoc.media.js';

test('WEST-01: World 02 ID, 8-chapter timeline, and all media keys resolve cleanly', () => {
  assert.equal(WEST_COAST_WORLD_ID, 'trung-tam-tay');
  assert.equal(WEST_COAST_TIMELINE.length, 8);
  for (const [k, mediaId] of Object.entries(WEST_COAST_MEDIA_KEYS)) {
    const m = getPhuQuocMedia(mediaId);
    assert.ok(m, `Missing media ${mediaId} for ${k}`);
    assert.ok(m.credit?.license && m.credit?.author, `${k} missing credit`);
  }
});

test('WEST-02: Every interactive item owns a unique photo and complete KO/VI copy', () => {
  for (const group of [WEST_COAST_DUONG_DONG_ITEMS, WEST_COAST_NIGHT_ITEMS, WEST_COAST_DISHES]) {
    const seen = new Set();
    for (const item of group) {
      assert.ok(item.id && item.mediaKey && item.objectPosition);
      assert.ok(!seen.has(item.mediaKey), `Duplicate mediaKey ${item.mediaKey}`);
      seen.add(item.mediaKey);
      assert.ok(getPhuQuocMedia(item.mediaKey));
      assert.ok(item.ko && item.vi);
    }
  }
  assert.equal(WEST_COAST_ONG_LANG_HOTSPOTS.length, 3);
  assert.equal(WEST_COAST_DINH_CAU_NODES.length, 3);
  assert.equal(WEST_COAST_SUNSET_PHASES.length, 5);
  assert.equal(WEST_COAST_DISHES.length, 7);
});

test('WEST-03: Zero direct commerce, zero prices, zero internal jargon, verified bridge route', () => {
  assert.equal(WEST_COAST_SERVICES_ROUTE, '/destinations/phu-quoc/itinerary');
  const jsx = fs.readFileSync(new URL('./WestCoastWorld.jsx', import.meta.url), 'utf8');
  assert.ok(!jsx.includes('PremiumProductCard'));
  assert.ok(!jsx.includes('formatCatalogPriceAmount'));
  assert.ok(!jsx.includes('productSlugs'));

  const prose = JSON.stringify(WEST_COAST_COPY);
  for (const banned of ['CC0', 'CC BY', 'asset-gap', 'Scene ID', 'Destination 02']) {
    assert.ok(!prose.includes(banned), `Banned token "${banned}" in World 02 prose`);
  }
});
