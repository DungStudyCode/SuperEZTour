import test from 'node:test';
import assert from 'node:assert/strict';
import {
  PERSONALIZED_JOURNEY_MAP,
  PQ_SESSION_STORAGE_KEY,
  createEmptySessionState,
  readPhuQuocSession,
  recordVisitedWorld,
  recordWorldChapterProgress,
  writePhuQuocSession,
} from './phuQuocSessionState.js';

function installMockSessionStorage() {
  const store = new Map();
  globalThis.window = {
    sessionStorage: {
      getItem: (k) => (store.has(k) ? store.get(k) : null),
      setItem: (k, v) => store.set(k, String(v)),
      removeItem: (k) => store.delete(k),
    },
  };
  return store;
}

test('PQ-SESSION-01: preserves 6/6 visited worlds, climate, postcard, and chapter progress', () => {
  installMockSessionStorage();
  assert.deepEqual(readPhuQuocSession().visitedIds, []);

  for (const id of ['bac-dao', 'trung-tam-tay', 'dong-dao', 'nam-dao', 'hon-thom', 'cum-ba-dao']) {
    recordVisitedWorld(id);
  }
  recordWorldChapterProgress('hon-thom', 'coaster', 0.54);
  writePhuQuocSession({
    activePostcardIndex: 2,
    climateMonth: 8,
    climateTab: 'seasons',
    returningFromWorld: true,
    lastScrollY: 4820,
    lastSceneId: 'commerce-gateway',
    scrollAnchor: { sceneId: 'commerce-gateway', offsetRatio: 0.25, scrollY: 4820 },
    itineraryScrollY: 640,
  });

  const s = readPhuQuocSession();
  assert.equal(s.visitedIds.length, 6);
  assert.equal(s.lastVisitedWorldId, 'hon-thom');
  assert.equal(s.worldProgress['hon-thom'].chapterId, 'coaster');
  assert.equal(s.worldProgress['hon-thom'].progress, 0.54);
  assert.equal(s.activePostcardIndex, 2);
  assert.equal(s.climateMonth, 8);
  assert.equal(s.climateTab, 'seasons');
  assert.equal(s.returningFromWorld, true);
  assert.equal(s.lastScrollY, 4820);
  assert.equal(s.lastSceneId, 'commerce-gateway');
  assert.deepEqual(s.scrollAnchor, { sceneId: 'commerce-gateway', offsetRatio: 0.25, scrollY: 4820 });
  assert.equal(s.itineraryScrollY, 640);
});

test('PQ-SESSION-02: sanitizes invalid IDs, out-of-range values, and corrupted JSON safely', () => {
  const store = installMockSessionStorage();
  store.set(PQ_SESSION_STORAGE_KEY, '{not-json');
  assert.deepEqual(readPhuQuocSession(), createEmptySessionState());

  store.set(
    PQ_SESSION_STORAGE_KEY,
    JSON.stringify({
      visitedIds: ['bac-dao', 'bac-dao', 'hacked-id', 123],
      activePostcardIndex: 99,
      climateMonth: 13,
      climateTab: 'invalid',
      mapScrollProgress: 5,
      lastScrollY: -200,
      lastSceneId: 42,
    })
  );
  const s = readPhuQuocSession();
  assert.deepEqual(s.visitedIds, ['bac-dao']);
  assert.equal(s.activePostcardIndex, 0);
  assert.equal(s.climateMonth, null);
  assert.equal(s.climateTab, 'weather');
  assert.equal(s.mapScrollProgress, null);
  assert.equal(s.lastScrollY, null);
  assert.equal(s.lastSceneId, null);
});

test('PQ-SESSION-03: personalized journey mapping covers all 6 canonical worlds with KO/VI copy', () => {
  for (const id of ['bac-dao', 'trung-tam-tay', 'dong-dao', 'nam-dao', 'hon-thom', 'cum-ba-dao']) {
    const entry = PERSONALIZED_JOURNEY_MAP[id];
    assert.ok(entry && entry.categories.length >= 1);
    assert.ok(entry.ko && entry.vi);
  }
});
