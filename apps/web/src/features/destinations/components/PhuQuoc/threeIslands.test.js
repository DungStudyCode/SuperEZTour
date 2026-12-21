import assert from 'node:assert/strict';
import test from 'node:test';
import { PHU_QUOC_MEDIA_REGISTRY } from '../../data/media/phu-quoc.media.js';
import {
  THREE_ISLANDS_COPY,
  THREE_ISLANDS_DATA,
  THREE_ISLANDS_SERVICES_ROUTE,
  THREE_ISLANDS_WORLD_ID,
  computeThreeIslandsLayout,
} from './threeIslands.data.js';

const entries = PHU_QUOC_MEDIA_REGISTRY.entries;

test('THREE-01: Unified ID, 3 islands, 9 strictly unique media keys, KO/VI completeness', () => {
  assert.equal(THREE_ISLANDS_WORLD_ID, 'cum-ba-dao');
  assert.equal(THREE_ISLANDS_SERVICES_ROUTE, '/destinations/phu-quoc/itinerary');
  assert.equal(THREE_ISLANDS_DATA.length, 3);
  assert.deepEqual(
    THREE_ISLANDS_DATA.map((x) => x.id),
    ['hon-mong-tay', 'hon-gam-ghi', 'hon-may-rut']
  );

  // Zero duplicated photos across ALL 3 islands (3 gallery photos each = 9 unique keys!)
  const allKeys = THREE_ISLANDS_DATA.flatMap((isl) => isl.galleryKeys);
  assert.equal(allKeys.length, 9);
  assert.equal(new Set(allKeys).size, 9, 'All 9 gallery images across 3 islands must be unique');
  for (const key of allKeys) {
    assert.ok(entries[key], `Missing mediaKey in registry: ${key}`);
  }

  for (const isl of THREE_ISLANDS_DATA) {
    assert.ok(isl.ko.name && isl.ko.intro && isl.ko.diningNote && isl.ko.tip);
    assert.ok(isl.vi.name && isl.vi.intro && isl.vi.diningNote && isl.vi.tip);
    assert.equal(isl.ko.highlights.length, 3);
    assert.equal(isl.vi.highlights.length, 3);
  }
});

test('THREE-02: Shared timeline hits exact 0-15 / 15-35 / 35-55 / 55-75 / 75-90 / 90-100 targets', () => {
  // 0–15% Equal
  const t0 = computeThreeIslandsLayout(0.05);
  assert.equal(t0.activeIdx, -1);
  assert.ok(Math.abs(t0.weights[0] - 33.333) < 0.01);

  // 15–35% Island 1 = 60 / 20 / 20
  const t1 = computeThreeIslandsLayout(0.25);
  assert.equal(t1.activeIdx, 0);
  assert.deepEqual(t1.weights, [60, 20, 20]);

  // 35–55% Island 2 = 20 / 60 / 20
  const t2 = computeThreeIslandsLayout(0.45);
  assert.equal(t2.activeIdx, 1);
  assert.deepEqual(t2.weights, [20, 60, 20]);

  // 55–75% Island 3 = 20 / 20 / 60
  const t3 = computeThreeIslandsLayout(0.65);
  assert.equal(t3.activeIdx, 2);
  assert.deepEqual(t3.weights, [20, 20, 60]);

  // 75–90% Back to Equal
  const t4 = computeThreeIslandsLayout(0.86);
  assert.equal(t4.activeIdx, -1);
  assert.ok(Math.abs(t4.weights[0] - 33.333) < 0.01);

  // 90–100% Ending CTA visible
  const t5 = computeThreeIslandsLayout(0.98);
  assert.equal(t5.ctaOpacity, 1);
});

test('THREE-03: Zero fake prices, no fixed restaurant claim on Hon Gam Ghi', () => {
  const blob = JSON.stringify({ THREE_ISLANDS_COPY, THREE_ISLANDS_DATA });
  assert.doesNotMatch(blob, /\d[\d.,]*\s*(₫|VND|원|KRW|\$|USD)/i);
  const gamGhi = THREE_ISLANDS_DATA.find((x) => x.id === 'hon-gam-ghi');
  assert.match(gamGhi.vi.diningNote, /không có nhà hàng cố định/i);
  const mayRut = THREE_ISLANDS_DATA.find((x) => x.id === 'hon-may-rut');
  assert.match(mayRut.vi.intro, /Trong/);
  assert.match(mayRut.vi.intro, /Ngoài/);
});
