import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DISCOVERY_MARKER_THRESHOLDS,
  FISH_FLEET,
  FISH_SPRITE_SPECS,
  clampExploreOffset,
  computeFishState,
  createFishSimulation,
  getActiveMilestoneIndex,
  getRevealedMarkerIds,
  resolveOceanPhase,
  stepFishSimulation,
} from './livingOceanEngine.js';
import { getLocalizedPhuQuocConfig } from '../../data/phu-quoc.config.js';

test('OCEAN-01: 6-phase continuous scroll progression and semantic milestones reverse cleanly', () => {
  assert.equal(resolveOceanPhase(0.0), 'ocean-awaits');
  assert.equal(resolveOceanPhase(0.14), 'ocean-awaits');
  assert.equal(resolveOceanPhase(0.22), 'breaking-surface');
  assert.equal(resolveOceanPhase(0.38), 'beneath-light');
  assert.equal(resolveOceanPhase(0.55), 'coral-kingdom');
  assert.equal(resolveOceanPhase(0.75), 'living-ocean');
  assert.equal(resolveOceanPhase(0.95), 'discover-ocean');

  assert.equal(getActiveMilestoneIndex(0.05), 0);
  assert.equal(getActiveMilestoneIndex(0.28), 1);
  assert.equal(getActiveMilestoneIndex(0.52), 2);
  assert.equal(getActiveMilestoneIndex(0.78), 3);
  assert.equal(getActiveMilestoneIndex(0.95), 3);
});

test('OCEAN-02: Multi-layer photorealistic fish fleet stays solid, above reef ridge, and deterministic', () => {
  assert.ok(FISH_SPRITE_SPECS.length >= 8);
  assert.ok(FISH_FLEET.length >= 20);

  const layers = new Set(FISH_FLEET.map((f) => f.layer));
  assert.deepEqual([...layers].sort(), ['bg', 'fg', 'mid']);

  for (const fish of FISH_FLEET) {
    assert.ok(fish.spriteIdx >= 0 && fish.spriteIdx < FISH_SPRITE_SPECS.length);
    // Foreground hero fish must stay 100% opaque (never ghostly over coral!)
    if (fish.layer === 'fg') {
      assert.equal(fish.alpha, 1.0, `${fish.id} foreground fish must remain solid opaque`);
    }
    if (fish.layer === 'mid') {
      assert.ok(fish.alpha >= 0.95, `${fish.id} midground fish must remain nearly solid opaque`);
    }

    const maxSafeY = fish.layer === 'fg' ? 0.56 : fish.layer === 'mid' ? 0.52 : 0.44;
    for (let t = 0; t <= 12; t += 0.5) {
      const s = computeFishState(fish, t, 0.75);
      assert.ok(s.yFrac <= maxSafeY + 1e-6, `${fish.id} crossed coral floor: ${s.yFrac} > ${maxSafeY}`);
      assert.ok(Number.isFinite(s.xFrac) && Number.isFinite(s.pitchRad) && Number.isFinite(s.alpha));
    }
    assert.deepEqual(computeFishState(fish, 4.2, 0.65), computeFishState(fish, 4.2, 0.65));
  }
});

test('OCEAN-03: Discovery markers unlock progressively and match verified KO/VI topics with zero technical labels', () => {
  assert.deepEqual(getRevealedMarkerIds(0.1), []);
  assert.ok(getRevealedMarkerIds(0.40).includes('marine-life'));
  assert.ok(getRevealedMarkerIds(0.52).includes('coral-kingdom'));
  assert.ok(getRevealedMarkerIds(0.52).includes('ocean-conservation'));
  assert.ok(!getRevealedMarkerIds(0.52).includes('ocean-experiences'));
  assert.equal(getRevealedMarkerIds(0.85).length, Object.keys(DISCOVERY_MARKER_THRESHOLDS).length);
  assert.equal(getRevealedMarkerIds(0.0, { isStatic: true }).length, 4);

  for (const lang of ['ko', 'vi']) {
    const cfg = getLocalizedPhuQuocConfig(lang).intoTheBlue;
    assert.equal(cfg.discoveryTopics.length, 4);
    assert.equal(cfg.milestones.length, 4);
    assert.doesNotMatch(
      JSON.stringify({
        sub: cfg.surfaceSubtitle,
        eyebrow: cfg.finaleEyebrow,
        milestones: cfg.milestones.map((m) => m.label),
      }),
      /PHASE\s*0?\d|SC\s*0?4|CHAPTER\s*0?4|\b\d+\s*m\b/i,
      `Customer ${lang} copy must not contain technical labels or fake depth meters`
    );
  }
});

test('OCEAN-04: Reactive fish simulation steers away gently from pointer and never teleports', () => {
  const sim = createFishSimulation();
  const baseline = createFishSimulation();

  // Pick a foreground hero fish and place pointer right on its path
  const targetIdx = sim.findIndex((s) => s.fish.layer === 'fg');
  assert.ok(targetIdx >= 0);

  for (let frame = 0; frame < 15; frame += 1) {
    const tSec = frame * 0.032;
    stepFishSimulation(baseline, { dtSec: 0.032, tSec, progress: 0.72, pointer: null });
    const tx = sim[targetIdx].lastX;
    const ty = sim[targetIdx].lastY;
    stepFishSimulation(sim, {
      dtSec: 0.032,
      tSec,
      progress: 0.72,
      pointer: { active: true, x: tx, y: ty, isTouch: false },
    });
  }

  const reacted = sim[targetIdx];
  const calm = baseline[targetIdx];
  assert.ok(
    Math.abs(reacted.offsetY) > 0.005 || reacted.speedBoost > 0.004,
    'Nearby fish should deflect smoothly or accelerate slightly away from pointer'
  );
  assert.ok(
    Math.hypot(reacted.lastX - calm.lastX, reacted.lastY - calm.lastY) < 0.28,
    'Reactive avoidance must stay organic and never teleport fish across the screen'
  );
  assert.ok(reacted.lastY <= 0.56 + 1e-6);
});

test('OCEAN-05: Bounded exploration camera offset prevents showing unrendered edges', () => {
  const clamped = clampExploreOffset(0.8, -0.9, 1.24, 0.015);
  assert.ok(clamped.x <= clamped.maxFrac);
  assert.ok(clamped.y >= -clamped.maxFrac);
  assert.ok(clamped.maxFrac > 0.05 && clamped.maxFrac < 0.12);

  const zeroZoom = clampExploreOffset(0.5, 0.5, 1.0);
  assert.equal(zeroZoom.x, 0);
  assert.equal(zeroZoom.y, 0);
});
