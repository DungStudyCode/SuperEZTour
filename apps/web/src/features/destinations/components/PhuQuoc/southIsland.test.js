import assert from 'node:assert/strict';
import test from 'node:test';
import { PHU_QUOC_MEDIA_REGISTRY } from '../../data/media/phu-quoc.media.js';
import {
  BAI_KHEM_THEMES,
  BAI_SAO_THEMES,
  CABLE_STOPS,
  HON_THOM_WORLD_ID,
  NIGHT_SCENES,
  PRISON_TIMELINE,
  SOUTH_CHAPTERS,
  SOUTH_COPY,
  SOUTH_DISHES,
  SOUTH_DISH_GROUPS,
  SOUTH_ISLAND_SERVICES_ROUTE,
  SOUTH_ISLAND_WORLD_ID,
  SOUTH_MEDIA,
  SUNSET_TOWN_SPOTS,
} from './southIsland.data.js';

const entries = PHU_QUOC_MEDIA_REGISTRY.entries;

test('SOUTH-01: World 04 ID, 10 chapters, and all media keys resolve cleanly', () => {
  assert.equal(SOUTH_ISLAND_WORLD_ID, 'nam-dao');
  assert.equal(HON_THOM_WORLD_ID, 'hon-thom');
  assert.equal(SOUTH_ISLAND_SERVICES_ROUTE, '/destinations/phu-quoc/itinerary');
  assert.equal(SOUTH_CHAPTERS.length, 10);
  for (const [k, key] of Object.entries(SOUTH_MEDIA)) {
    assert.ok(entries[key], `SOUTH_MEDIA.${k} missing: ${key}`);
  }
});

test('SOUTH-02: Zero starfish on Bai Sao, real documentary prison photos, unique dish photos', () => {
  // Bai Sao must NOT use starfish images
  for (const t of BAI_SAO_THEMES) {
    assert.ok(entries[t.mediaKey], `Bai Sao key missing: ${t.mediaKey}`);
    assert.doesNotMatch(t.mediaKey, /starfish|rach-vem/i);
  }
  assert.equal(new Set(BAI_SAO_THEMES.map((t) => t.mediaKey)).size, 4);

  // Bai Khem distinguishes access & uses 4 distinct photos
  assert.equal(new Set(BAI_KHEM_THEMES.map((t) => t.mediaKey)).size, 4);
  for (const t of BAI_KHEM_THEMES) {
    assert.ok(t.ko.access && t.vi.access);
  }

  // Prison uses 100% REAL photos (aiArtwork: false)
  for (const item of PRISON_TIMELINE) {
    assert.equal(entries[item.mediaKey]?.aiArtwork, false, `Prison photo must be real: ${item.mediaKey}`);
  }

  // 4 cable car stops including verified 7,899.9m / 7.899,9 m & Hon Thom link
  assert.equal(CABLE_STOPS.length, 4);
  assert.equal(new Set(CABLE_STOPS.map((c) => c.mediaKey)).size, 4);

  // 5 Sunset Town landmarks
  assert.equal(SUNSET_TOWN_SPOTS.length, 5);
  assert.equal(new Set(SUNSET_TOWN_SPOTS.map((s) => s.mediaKey)).size, 5);

  // 4 Night scenes
  assert.equal(NIGHT_SCENES.length, 4);
  assert.equal(new Set(NIGHT_SCENES.map((n) => n.mediaKey)).size, 4);

  // 8 UNIQUE dishes & 4 category filters (+ All)
  assert.equal(SOUTH_DISH_GROUPS.length, 5);
  assert.equal(SOUTH_DISHES.length, 8);
  assert.equal(new Set(SOUTH_DISHES.map((d) => d.mediaKey)).size, 8);
});

test('SOUTH-03: Zero fake prices, verified historical dates, cable car length, KO/VI completeness', () => {
  const blob = JSON.stringify({
    SOUTH_COPY,
    BAI_SAO_THEMES,
    BAI_KHEM_THEMES,
    PRISON_TIMELINE,
    CABLE_STOPS,
    SUNSET_TOWN_SPOTS,
    NIGHT_SCENES,
    SOUTH_DISHES,
  });
  assert.doesNotMatch(blob, /\d[\d.,]*\s*(₫|VND|원|KRW|\$|USD)/i);
  assert.match(blob, /7\.899,9|7,899\.9/);
  assert.match(blob, /1949–1950/);
  assert.match(blob, /1966–1967/);
  assert.match(blob, /1995/);
  for (const ch of SOUTH_CHAPTERS) {
    assert.ok(ch.ko.length > 0 && ch.vi.length > 0);
  }
});
