import assert from 'node:assert/strict';
import test from 'node:test';
import { PHU_QUOC_MEDIA_REGISTRY } from '../../data/media/phu-quoc.media.js';
import {
  EAST_ISLAND_CHAPTERS,
  EAST_ISLAND_COPY,
  EAST_ISLAND_SERVICES_ROUTE,
  EAST_ISLAND_WORLD_ID,
  EAST_LIFE_ENTRIES,
  EAST_MEDIA_KEYS,
  HAM_NINH_DISHES,
  HAM_NINH_HOTSPOTS,
  PEPPER_VARIETIES,
  SUOI_TRANH_GALLERY_KEYS,
  SUOI_TRANH_STAGES,
} from './eastIsland.data.js';

const entries = PHU_QUOC_MEDIA_REGISTRY.entries;

test('EAST-01: World 03 ID, 7 chapters, and all media keys resolve cleanly in canonical registry', () => {
  assert.equal(EAST_ISLAND_WORLD_ID, 'dong-dao');
  assert.equal(EAST_ISLAND_SERVICES_ROUTE, '/destinations/phu-quoc/itinerary');
  assert.deepEqual(
    EAST_ISLAND_CHAPTERS.map((c) => c.id),
    [
      'first-light',
      'ham-ninh',
      'suoi-tranh',
      'pepper-garden',
      'east-life',
      'ham-ninh-taste',
      'quiet-goodbye',
    ]
  );

  for (const [k, mediaKey] of Object.entries(EAST_MEDIA_KEYS)) {
    assert.ok(entries[mediaKey], `EAST_MEDIA_KEYS.${k} missing in registry: ${mediaKey}`);
  }
  for (const key of SUOI_TRANH_GALLERY_KEYS) {
    assert.ok(entries[key], `Gallery mediaKey missing: ${key}`);
  }
});

test('EAST-02: Every hotspot, pepper variety, journal entry, and dish owns a UNIQUE photo & KO/VI copy', () => {
  // 4 distinct Ham Ninh hotspots
  assert.equal(HAM_NINH_HOTSPOTS.length, 4);
  const hsKeys = HAM_NINH_HOTSPOTS.map((h) => h.mediaKey);
  assert.equal(new Set(hsKeys).size, hsKeys.length, 'Ham Ninh hotspots must use unique photos');
  for (const h of HAM_NINH_HOTSPOTS) {
    assert.ok(entries[h.mediaKey], `Missing hotspot mediaKey: ${h.mediaKey}`);
    assert.ok(h.ko.title && h.ko.story && h.ko.experience && h.ko.note);
    assert.ok(h.vi.title && h.vi.story && h.vi.experience && h.vi.note);
  }

  // 4 distinct REAL macro peppercorn photos (never CSS-tinted duplicates)
  assert.equal(PEPPER_VARIETIES.length, 4);
  assert.deepEqual(
    PEPPER_VARIETIES.map((p) => p.id),
    ['green', 'black', 'white', 'red']
  );
  const pKeys = PEPPER_VARIETIES.map((p) => p.mediaKey);
  assert.equal(new Set(pKeys).size, 4, 'All 4 pepper varieties must have distinct photos');
  for (const pv of PEPPER_VARIETIES) {
    assert.equal(entries[pv.mediaKey]?.aiArtwork, false, `Pepper ${pv.id} must use real photo`);
  }

  // 5 unique journal photos
  assert.equal(EAST_LIFE_ENTRIES.length, 5);
  assert.equal(new Set(EAST_LIFE_ENTRIES.map((e) => e.mediaKey)).size, 5);

  // 6 unique dish photos with explicit origin separation
  assert.equal(HAM_NINH_DISHES.length, 6);
  assert.equal(new Set(HAM_NINH_DISHES.map((d) => d.mediaKey)).size, 6);
  assert.equal(HAM_NINH_DISHES[0].id, 'steamed-crab');
  assert.equal(HAM_NINH_DISHES[0].origin, 'ham-ninh');
  assert.equal(HAM_NINH_DISHES[1].origin, 'ham-ninh');
  assert.ok(HAM_NINH_DISHES.slice(2).every((d) => d.origin === 'phu-quoc'));

  // 3 Suoi Tranh stages
  assert.equal(SUOI_TRANH_STAGES.length, 3);
  assert.equal(new Set(SUOI_TRANH_STAGES.map((s) => s.mediaKey)).size, 3);
});

test('EAST-03: Zero fake prices, pier honesty, Suoi Tranh seasonality, and bilingual copy completeness', () => {
  const blob = JSON.stringify({
    EAST_ISLAND_COPY,
    HAM_NINH_HOTSPOTS,
    SUOI_TRANH_STAGES,
    PEPPER_VARIETIES,
    EAST_LIFE_ENTRIES,
    HAM_NINH_DISHES,
  });

  // Zero prices / currency symbols
  assert.doesNotMatch(blob, /\d[\d.,]*\s*(₫|VND|원|KRW|\$|USD)/i);
  // Honesty around dismantled 2020 Ham Ninh pier
  assert.match(blob, /2020/);
  // Suoi Tranh seasonality noted
  assert.match(blob, /5–10|5~10/);
  assert.match(blob, /11–4|11~4/);
  // Complete KO & VI top-level chapters
  for (const ch of EAST_ISLAND_CHAPTERS) {
    assert.ok(ch.ko.length > 0 && ch.vi.length > 0);
  }
});
