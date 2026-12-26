import assert from 'node:assert/strict';
import test from 'node:test';
import { PHU_QUOC_MEDIA_REGISTRY } from '../../data/media/phu-quoc.media.js';
import {
  AQUA_GROUPS,
  AQUA_RIDES,
  BAI_TRAO_ACTIVITIES,
  COASTER_STAGES,
  EAGLE_STOPS,
  EXOTICA_SPOTS,
  HON_THOM_COPY,
  HON_THOM_DINING,
  HON_THOM_GUIDE,
  HON_THOM_HASH,
  HON_THOM_MAP_STOPS,
  HON_THOM_MEDIA,
  HON_THOM_NAV,
  HON_THOM_SERVICES_ROUTE,
  HON_THOM_WORLD_ID,
  SANTO_THEMES,
} from './honThom.data.js';

const entries = PHU_QUOC_MEDIA_REGISTRY.entries;

test('HONTHOM-01: World ID, hash, services route, 10 nav groups, and 8 map stops resolve cleanly', () => {
  assert.equal(HON_THOM_WORLD_ID, 'hon-thom');
  assert.equal(HON_THOM_HASH, '#hon-thom');
  assert.equal(HON_THOM_SERVICES_ROUTE, '/destinations/phu-quoc/itinerary');
  assert.equal(HON_THOM_NAV.length, 10);
  assert.equal(HON_THOM_MAP_STOPS.length, 8);
  for (const [k, key] of Object.entries(HON_THOM_MEDIA)) {
    assert.ok(entries[key], `HON_THOM_MEDIA.${k} missing: ${key}`);
  }
  for (const stop of HON_THOM_MAP_STOPS) {
    assert.ok(entries[stop.mediaKey], `Map stop ${stop.id} media missing: ${stop.mediaKey}`);
    assert.ok(stop.ko.name && stop.vi.name);
  }
});

test('HONTHOM-02: Aquatopia, Exotica, Coaster, Eagle Eye, Bai Trao, Santo, Dining, and Guide media all resolve', () => {
  assert.equal(AQUA_GROUPS.length, 4);
  assert.equal(AQUA_RIDES.length, 8);
  for (const ride of AQUA_RIDES) {
    assert.ok(entries[ride.mediaKey], `Ride ${ride.id} media missing`);
    assert.ok(ride.ko.name && ride.vi.name && ride.ko.note && ride.vi.note);
  }
  assert.equal(EXOTICA_SPOTS.length, 3);
  assert.equal(COASTER_STAGES.length, 6);
  assert.equal(EAGLE_STOPS.length, 4);
  assert.equal(BAI_TRAO_ACTIVITIES.length, 4);
  assert.equal(SANTO_THEMES.length, 4);
  assert.equal(HON_THOM_DINING.length, 6);
  assert.equal(HON_THOM_GUIDE.length, 10);
  for (const list of [EXOTICA_SPOTS, BAI_TRAO_ACTIVITIES, SANTO_THEMES, HON_THOM_DINING, HON_THOM_GUIDE]) {
    for (const item of list) {
      assert.ok(entries[item.mediaKey], `Missing mediaKey for ${item.id}: ${item.mediaKey}`);
    }
  }
});

test('HONTHOM-03: Zero fake prices, verified Roaring Timbers specs, honest disclaimers, KO/VI parity', () => {
  const blob = JSON.stringify({
    HON_THOM_COPY,
    HON_THOM_MAP_STOPS,
    AQUA_RIDES,
    EXOTICA_SPOTS,
    COASTER_STAGES,
    EAGLE_STOPS,
    BAI_TRAO_ACTIVITIES,
    SANTO_THEMES,
    HON_THOM_DINING,
    HON_THOM_GUIDE,
  });
  assert.doesNotMatch(blob, /\d[\d.,]*\s*(₫|VND|원|KRW|\$|USD)/i);
  assert.match(blob, /890/);
  assert.match(blob, /80\s*km\/h/);
  // Verify Eagle's Eye does NOT falsely claim 360° real photo viewer
  assert.doesNotMatch(JSON.stringify(EAGLE_STOPS), /360°|360도|360 độ/);
  // Verify no invented ride height restrictions (e.g. "120cm", "140cm")
  assert.doesNotMatch(JSON.stringify(AQUA_RIDES), /\b\d{3}\s*cm\b/i);
  // Verify KO/VI nav parity
  for (const n of HON_THOM_NAV) {
    assert.ok(n.ko.length > 0 && n.vi.length > 0);
  }
});
