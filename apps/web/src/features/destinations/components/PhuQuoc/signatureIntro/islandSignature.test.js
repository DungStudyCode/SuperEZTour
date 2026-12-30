import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  ISLAND_SIGNATURE_CONFIG,
  SIGNATURE_EYEBROW,
  computeSignatureTimeline,
} from './islandSignature.config.js';
import { SIGNATURE_GLYPH_DATA } from './signaturePaths.generated.js';

const EXPECTED_WORLD_IDS = [
  'bac-dao',
  'trung-tam-tay',
  'dong-dao',
  'nam-dao',
  'cum-ba-dao',
  'hon-thom',
];

test('PQ09-01: All 6 Island Universe Worlds have complete KO/VI PA3 config & shared eyebrow', () => {
  assert.equal(SIGNATURE_EYEBROW, 'SUPER EZ TOUR · ISLAND COLLECTION');
  assert.deepEqual(Object.keys(ISLAND_SIGNATURE_CONFIG), EXPECTED_WORLD_IDS);

  for (const wid of EXPECTED_WORLD_IDS) {
    const cfg = ISLAND_SIGNATURE_CONFIG[wid];
    assert.ok(cfg.headlineVi.length >= 1, `${wid} missing VI headline`);
    assert.ok(cfg.headlineKo.length >= 1, `${wid} missing KO headline`);
    assert.ok(cfg.signatureText.length >= 4, `${wid} missing signatureText`);
    assert.ok(cfg.cameraMode, `${wid} missing cameraMode`);
  }
});

test('PQ09-02: All 6 Worlds have unique vector calligraphy SVG signatures with sequential strokes', () => {
  assert.deepEqual(Object.keys(SIGNATURE_GLYPH_DATA), EXPECTED_WORLD_IDS);
  const seenTexts = new Set();

  for (const wid of EXPECTED_WORLD_IDS) {
    const sig = SIGNATURE_GLYPH_DATA[wid];
    assert.equal(sig.text, ISLAND_SIGNATURE_CONFIG[wid].signatureText);
    assert.equal(seenTexts.has(sig.text), false, `Duplicate signature text on ${wid}`);
    seenTexts.add(sig.text);
    assert.ok(sig.glyphs.length >= 6, `${wid} too few glyphs`);
    assert.ok(sig.flourish && sig.flourish.startsWith('M'), `${wid} missing flourish path`);

    // Verify strictly monotonic writing intervals across glyphs
    let prevT0 = -1;
    for (const g of sig.glyphs) {
      assert.ok(g.d.length > 20, `${wid} empty glyph path for ${g.ch}`);
      assert.ok(g.spine.startsWith('M'), `${wid} missing spine path for ${g.ch}`);
      assert.ok(g.t0 >= prevT0, `${wid} non-monotonic glyph start time`);
      assert.ok(g.t1 > g.t0 && g.t1 <= 1.0001, `${wid} invalid glyph duration`);
      prevT0 = g.t0;
    }
  }
});

test('PQ09-03: Timeline is deterministic forward/reverse & hits exact Section 6 checkpoints', () => {
  const s00 = computeSignatureTimeline(0.0);
  const s15 = computeSignatureTimeline(0.15);
  const s30 = computeSignatureTimeline(0.30);
  const s45 = computeSignatureTimeline(0.45);
  const s55 = computeSignatureTimeline(0.55);
  const s70 = computeSignatureTimeline(0.70);
  const s85 = computeSignatureTimeline(0.85);
  const s100 = computeSignatureTimeline(1.0);

  // Establishing shot already recognizable at 0%
  assert.ok(s00.titleOp > 0.85, 'Headline must be visible at 0%');
  assert.equal(s00.sigWrite, 0, 'Signature not yet started at 0%');

  // Monumental title reveal rises monotonically 0 -> 15%
  assert.ok(s15.titleScale > s00.titleScale);

  // Signature writes strictly 25% -> 55%
  assert.ok(s30.sigWrite > 0.1 && s30.sigWrite < 0.3, `Expected sigWrite~0.167 at 30%, got ${s30.sigWrite}`);
  assert.ok(s45.sigWrite > s30.sigWrite && s45.sigWrite < 0.8);
  assert.equal(s55.sigWrite, 1, 'Signature must finish exactly at 55%');

  // Reading & appreciation hold at 70%
  assert.equal(s70.sigWrite, 1);
  assert.equal(s70.eyebrowOp, 1);
  assert.equal(s70.titleOp, 1);
  assert.ok(s70.navOp > 0.95);
  assert.equal(s70.isPulseActive, true);

  // Cinematic separation at 85% / 90%: title lifts UP, signature drifts DOWN
  const s90 = computeSignatureTimeline(0.90);
  assert.ok(s85.titleY < -5, 'Title should drift upward during separation');
  assert.ok(s85.sigY > 0, 'Signature should begin drifting downward at 85%');
  assert.ok(s90.sigY > 15, 'Signature should clearly drift downward by 90%');

  // Seamless handoff at 100%
  assert.equal(s100.stageFade, 0);
  assert.equal(s100.titleOp, 0);
  assert.equal(s100.sigOp, 0);

  // Reverse scroll determinacy check
  assert.deepEqual(computeSignatureTimeline(0.45), s45);
});

test('PQ10-05: Hon Thom Korean signature headline matches canonical name (혼똔 섬)', () => {
  assert.deepEqual(ISLAND_SIGNATURE_CONFIG['hon-thom'].headlineKo, ['혼똔 섬']);
});
