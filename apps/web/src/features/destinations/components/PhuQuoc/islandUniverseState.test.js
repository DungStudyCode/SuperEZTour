import test from 'node:test';
import assert from 'node:assert/strict';
import {
  UNIVERSE_PHASES,
  createInitialUniverseState,
  islandUniverseReducer,
  isWorldLockedOpen,
} from './islandUniverseState.js';
import {
  AN_THOI_INSET_VIEWBOX,
  ARCHIPELAGO_POLYS,
  MAIN_ISLAND_POLYS,
  WORLD_MAP_ANCHORS,
  computeWorldCameraTransform,
} from './phuQuocGeoMapData.js';

test('UNIVERSE-01: Full lifecycle OPENING -> MAP_READY -> PREVIEW -> ENTER -> ACTIVE -> RETURN -> MAP_RESTORED', () => {
  let state = createInitialUniverseState({ phase: UNIVERSE_PHASES.OPENING });
  state = islandUniverseReducer(state, { type: 'COMPLETE_OPENING' });
  assert.equal(state.phase, UNIVERSE_PHASES.MAP_READY);
  assert.equal(state.openingCompleted, true);

  state = islandUniverseReducer(state, { type: 'PREVIEW_WORLD', worldId: 'hon-thom' });
  assert.equal(state.phase, UNIVERSE_PHASES.DESTINATION_PREVIEW);
  assert.equal(state.previewWorldId, 'hon-thom');

  state = islandUniverseReducer(state, { type: 'ENTER_WORLD', worldId: 'hon-thom' });
  assert.equal(state.phase, UNIVERSE_PHASES.ENTERING_WORLD);
  assert.equal(isWorldLockedOpen(state.phase), true);
  const token = state.transitionToken;

  state = islandUniverseReducer(state, { type: 'FINISH_ENTER_WORLD', token });
  assert.equal(state.phase, UNIVERSE_PHASES.WORLD_ACTIVE);
  assert.deepEqual(state.visitedIds, ['hon-thom']);

  state = islandUniverseReducer(state, { type: 'RETURN_TO_MAP' });
  assert.equal(state.phase, UNIVERSE_PHASES.RETURNING_TO_MAP);
  const returnToken = state.transitionToken;

  state = islandUniverseReducer(state, { type: 'FINISH_RETURN_TO_MAP', token: returnToken });
  assert.equal(state.phase, UNIVERSE_PHASES.MAP_RESTORED);
  assert.equal(state.activeWorldId, null);
  assert.equal(state.lastVisitedWorldId, 'hon-thom');
  assert.deepEqual(state.visitedIds, ['hon-thom']);
  assert.equal(isWorldLockedOpen(state.phase), false);
});

test('UNIVERSE-02: Guards against rapid clicks, stale tokens, and mid-transition interruption', () => {
  let state = createInitialUniverseState();
  state = islandUniverseReducer(state, { type: 'ENTER_WORLD', worldId: 'hon-gam-ghi' });
  const firstToken = state.transitionToken;

  // Duplicate enter for same world is ignored
  const dup = islandUniverseReducer(state, { type: 'ENTER_WORLD', worldId: 'hon-gam-ghi' });
  assert.equal(dup.transitionToken, firstToken);

  // Interrupt mid-enter with RETURN_TO_MAP
  state = islandUniverseReducer(state, { type: 'RETURN_TO_MAP' });
  assert.equal(state.phase, UNIVERSE_PHASES.RETURNING_TO_MAP);

  // Old enter completion token must NOT reopen world
  const stale = islandUniverseReducer(state, { type: 'FINISH_ENTER_WORLD', token: firstToken });
  assert.equal(stale.phase, UNIVERSE_PHASES.RETURNING_TO_MAP);

  // Instant switch to another world (e.g. from connected journey or rapid click)
  state = islandUniverseReducer(state, {
    type: 'ENTER_WORLD',
    worldId: 'trung-tam-tay',
    section: 'culinary',
    instant: true,
  });
  assert.equal(state.phase, UNIVERSE_PHASES.WORLD_ACTIVE);
  assert.equal(state.activeWorldId, 'trung-tam-tay');
  assert.equal(state.initialSection, 'culinary');
  assert.deepEqual(state.visitedIds, ['hon-gam-ghi', 'trung-tam-tay']);

  // Exit to Commerce Gateway always succeeds
  state = islandUniverseReducer(state, { type: 'EXIT_TO_GATEWAY' });
  assert.equal(state.phase, UNIVERSE_PHASES.EXITING_SC05);
  assert.equal(state.activeWorldId, null);
});

test('UNIVERSE-03: Real geographic map data covers all 6 unified areas with distinct camera anchors', () => {
  assert.equal(MAIN_ISLAND_POLYS.length, 1);
  assert.ok(ARCHIPELAGO_POLYS.length >= 10);

  const expectedIds = [
    'bac-dao',
    'trung-tam-tay',
    'dong-dao',
    'nam-dao',
    'hon-thom',
    'cum-ba-dao',
  ];
  assert.deepEqual(Object.keys(WORLD_MAP_ANCHORS), expectedIds);

  // Hon Thom sits north of the unified 3-island cluster
  assert.ok(WORLD_MAP_ANCHORS['hon-thom'].y < WORLD_MAP_ANCHORS['cum-ba-dao'].y);

  // All 4 polygons for Móng Tay, Gầm Ghì, Mây Rút Trong & Ngoài map to `cum-ba-dao`
  const clusterPolys = ARCHIPELAGO_POLYS.filter((p) => p.worldId === 'cum-ba-dao');
  assert.equal(clusterPolys.length, 4);

  const cam = computeWorldCameraTransform('hon-thom');
  assert.ok(cam.scale > 3.5);
  assert.ok(cam.originX > 0 && cam.originX < 100);
  assert.ok(cam.originY > 0 && cam.originY < 100);

  // Magnified An Thoi inset box must frame both Hon Thom and the unified 3-island cluster
  for (const id of ['hon-thom', 'cum-ba-dao']) {
    const a = WORLD_MAP_ANCHORS[id];
    assert.ok(a.x > AN_THOI_INSET_VIEWBOX.x && a.x < AN_THOI_INSET_VIEWBOX.x + AN_THOI_INSET_VIEWBOX.w);
    assert.ok(a.y > AN_THOI_INSET_VIEWBOX.y && a.y < AN_THOI_INSET_VIEWBOX.y + AN_THOI_INSET_VIEWBOX.h);
  }
});
