import assert from 'node:assert/strict';
import test from 'node:test';
import { getLocalizedPhuQuocConfig } from '../../data/phu-quoc.config.js';
import {
  REVEAL_END_PROGRESS,
  REVEAL_START_PROGRESS,
  resolveIslandExpansionState,
  resolveLivingIslandPhase,
} from './livingIslandExpansion.js';

test('PQ-EXP-01: Single canonical island expands monotonically (0.20 -> 1.00) with zero transform reset', () => {
  let prevScale = 0;
  let prevX = Infinity;

  for (let i = 0; i <= 100; i += 1) {
    const p = REVEAL_START_PROGRESS + ((REVEAL_END_PROGRESS - REVEAL_START_PROGRESS) * i) / 100;
    const st = resolveIslandExpansionState(p);

    assert.ok(
      st.islandScale >= prevScale - 1e-6,
      `Island scale must grow monotonically without reset; at reveal ${i}% got ${st.islandScale} < ${prevScale}`
    );
    assert.ok(
      st.islandXPercent <= prevX + 1e-6,
      `Island X glide must move monotonically toward center; at reveal ${i}% got ${st.islandXPercent} > ${prevX}`
    );
    prevScale = st.islandScale;
    prevX = st.islandXPercent;
  }

  // Starts small at distant horizon & finishes exact 1.000 centered before title phase
  const startSt = resolveIslandExpansionState(REVEAL_START_PROGRESS);
  const holdStartSt = resolveIslandExpansionState(
    REVEAL_START_PROGRESS + (REVEAL_END_PROGRESS - REVEAL_START_PROGRESS) * 0.88
  );
  const endSt = resolveIslandExpansionState(REVEAL_END_PROGRESS - 0.001);

  assert.equal(startSt.islandScale, 0.22);
  assert.equal(startSt.panoOpacity, 0, 'Full panorama rectangle must not show while island is tiny');
  assert.equal(holdStartSt.islandScale, 1.0);
  assert.equal(holdStartSt.islandXPercent, 0);
  assert.equal(holdStartSt.islandYPercent, 0);
  assert.equal(holdStartSt.panoOpacity, 1);
  assert.equal(endSt.titleVisible, false, 'PHU QUOC typography must remain hidden during Grand Island Hold');
  assert.equal(resolveIslandExpansionState(REVEAL_END_PROGRESS).titleVisible, true);
});

test('PQ-EXP-02: Horizon locks pixel-exact to expanding panorama before bloom & mask stays inside box edges', () => {
  for (let i = 56; i <= 100; i += 2) {
    const p = REVEAL_START_PROGRESS + ((REVEAL_END_PROGRESS - REVEAL_START_PROGRESS) * i) / 100;
    const st = resolveIslandExpansionState(p);
    assert.ok(
      Math.abs(st.liveHorizon - st.panoHorizonOnScreen) < 1e-4,
      `Double horizon forbidden during bloom at reveal ${i}%: backdrop=${st.liveHorizon}, pano=${st.panoHorizonOnScreen}`
    );
    if (st.islandScale < 0.985 && st.panoOpacity > 0) {
      assert.ok(
        st.panoMaskOuterPct <= 48.5,
        `Rectangular border forbidden while scaled < 0.985 at reveal ${i}%: outerPct=${st.panoMaskOuterPct}`
      );
    }
  }
});

test('PQ-EXP-03: Reverse scroll is 100% deterministic with zero timers or drift', () => {
  const fwd35 = resolveIslandExpansionState(0.35);
  const fwd60 = resolveIslandExpansionState(0.6);
  const rev35 = resolveIslandExpansionState(0.35);
  assert.deepEqual(fwd35, rev35);
  assert.ok(fwd60.islandScale > fwd35.islandScale);

  assert.equal(resolveLivingIslandPhase(0.05), 'through-palms');
  assert.equal(resolveLivingIslandPhase(0.18), 'beach-reveal');
  assert.equal(resolveLivingIslandPhase(0.27), 'distant-island');
  assert.equal(resolveLivingIslandPhase(0.38), 'island-approach');
  assert.equal(resolveLivingIslandPhase(0.55), 'seamless-expansion');
  assert.equal(resolveLivingIslandPhase(0.71), 'grand-island-hold');
  assert.equal(resolveLivingIslandPhase(0.8), 'signature-title');
  assert.equal(resolveLivingIslandPhase(0.92), 'signature-welcome');
});

test('PQ-EXP-04: SC01 config uses ONLY canonical island visual (zero multi-frame flight array)', () => {
  const cfg = getLocalizedPhuQuocConfig('vi').livingIsland.media;
  assert.equal(cfg.flightFrames, undefined, 'Multi-frame flight array must be removed');
  assert.equal(cfg.distantIslands, undefined, 'Separate mismatched distant island silhouette must be removed');
  assert.equal(cfg.islandPanorama.id, 'living-island-panorama');
  assert.equal(cfg.islandCutout.id, 'living-island-cutout');
  assert.equal(cfg.islandRidgeMask.id, 'living-island-ridge-mask');
});
