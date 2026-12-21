import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  NORTHERN_ISLAND_COAST_GANH_DAU,
  NORTHERN_ISLAND_COAST_RACH_VEM,
  NORTHERN_ISLAND_COPY,
  NORTHERN_ISLAND_CREDITS,
  NORTHERN_ISLAND_CULTURE_ITEMS,
  NORTHERN_ISLAND_DISHES,
  NORTHERN_ISLAND_FOREST_ITEMS,
  NORTHERN_ISLAND_GW_SCENES,
  NORTHERN_ISLAND_MEDIA_KEYS,
  NORTHERN_ISLAND_SAFARI_ANIMALS,
  NORTHERN_ISLAND_SERVICES_ROUTE,
  NORTHERN_ISLAND_WONDER_REALMS,
} from './northernIsland.data.js';
import { getPhuQuocMedia } from '../../data/media/phu-quoc.media.js';

test('NORTH-01: All referenced World 01 editorial media keys resolve with valid credit provenance', () => {
  for (const [k, mediaId] of Object.entries(NORTHERN_ISLAND_MEDIA_KEYS)) {
    const media = getPhuQuocMedia(mediaId);
    assert.ok(media, `Missing media ${mediaId} for ${k}`);
    assert.ok(media.credit?.license && media.credit?.author, `${k} missing credit metadata`);
  }
  assert.ok(NORTHERN_ISLAND_CREDITS.length >= 10);
});

test('NORTH-02: Every interactive item owns a unique photo and complete KO/VI copy', () => {
  const groups = [
    NORTHERN_ISLAND_FOREST_ITEMS,
    NORTHERN_ISLAND_SAFARI_ANIMALS,
    NORTHERN_ISLAND_GW_SCENES,
    NORTHERN_ISLAND_COAST_RACH_VEM,
    NORTHERN_ISLAND_COAST_GANH_DAU,
    NORTHERN_ISLAND_CULTURE_ITEMS,
  ];
  for (const group of groups) {
    const seen = new Set();
    for (const item of group) {
      assert.ok(item.id && item.mediaKey && item.objectPosition);
      assert.ok(!seen.has(item.mediaKey), `Duplicate mediaKey ${item.mediaKey}`);
      seen.add(item.mediaKey);
      assert.ok(getPhuQuocMedia(item.mediaKey));
      for (const lang of ['ko', 'vi']) {
        assert.ok(item[lang]?.label && item[lang]?.intro);
      }
    }
  }
  for (const r of NORTHERN_ISLAND_WONDER_REALMS) {
    assert.ok(r.mediaKey && getPhuQuocMedia(r.mediaKey));
  }
  for (const d of NORTHERN_ISLAND_DISHES) {
    assert.ok(d.mediaKey && getPhuQuocMedia(d.mediaKey));
  }
  assert.equal(NORTHERN_ISLAND_WONDER_REALMS.length, 6);
  assert.equal(NORTHERN_ISLAND_DISHES.length, 7);
  assert.match(NORTHERN_ISLAND_COPY.vi.rachVem.ethics, /đừng chạm tay/i);
  assert.match(NORTHERN_ISLAND_COPY.ko.rachVem.ethics, /물 밖으로 꺼내/);
});

test('NORTH-03: Zero direct commerce, zero internal jargon, verified bridge route', () => {
  assert.equal(NORTHERN_ISLAND_SERVICES_ROUTE, '/destinations/phu-quoc/itinerary');
  const jsx = fs.readFileSync(new URL('./NorthernIslandWorld.jsx', import.meta.url), 'utf8');
  assert.ok(!jsx.includes('ContextualProductLinks'), 'Direct commerce strip must be removed');
  assert.ok(!jsx.includes('formatCatalogPriceAmount'), 'Prices must not appear in World 01');
  assert.ok(!jsx.includes('NORTHERN_ISLAND_PRODUCT_SLUGS'), 'Hardcoded product slugs must be removed');

  const proseOnly = JSON.stringify({
    opening: NORTHERN_ISLAND_COPY.vi.opening,
    wild: NORTHERN_ISLAND_COPY.vi.wild,
    safari: NORTHERN_ISLAND_COPY.vi.safari,
    wonders: NORTHERN_ISLAND_COPY.vi.wonders,
    grandWorld: NORTHERN_ISLAND_COPY.vi.grandWorld,
    rachVem: NORTHERN_ISLAND_COPY.vi.rachVem,
    ganhDau: NORTHERN_ISLAND_COPY.vi.ganhDau,
    culture: NORTHERN_ISLAND_COPY.vi.culture,
  });
  for (const banned of ['CC0', 'CC BY', 'asset-gap', 'Thông tin thực tế', 'Destination 02', 'Scene ID']) {
    assert.ok(!proseOnly.includes(banned), `Banned technical token "${banned}" found in storytelling prose`);
  }
});
