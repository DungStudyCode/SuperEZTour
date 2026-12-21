import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EXPLORE_TASTE_UI,
  PHU_QUOC_CHAPTERS,
  matchChapterProducts,
} from './exploreTastePhuQuoc.data.js';
import { getPhuQuocMedia } from '../../data/media/phu-quoc.media.js';

test('EXPLORE-01: 6 chapters accurately distinguish 4 main-island regions and 2 southern island areas', () => {
  assert.equal(PHU_QUOC_CHAPTERS.length, 6);
  const main = PHU_QUOC_CHAPTERS.filter((c) => c.group === 'main-island');
  const south = PHU_QUOC_CHAPTERS.filter((c) => c.group === 'southern-island');
  assert.deepEqual(main.map((c) => c.id), ['bac-dao', 'trung-tam-tay', 'dong-dao', 'nam-dao']);
  assert.deepEqual(south.map((c) => c.id), ['hon-thom', 'cum-ba-dao']);

  // Every chapter has valid KO/VI copy, registered media, attractions, experiences, flavors
  for (const ch of PHU_QUOC_CHAPTERS) {
    assert.ok(getPhuQuocMedia(ch.heroMediaId), `Missing hero media ${ch.heroMediaId} for ${ch.id}`);
    for (const lang of ['ko', 'vi']) {
      const c = ch.copy[lang];
      assert.ok(c.name && c.headline && c.intro && c.audience);
      assert.ok(c.attractions.length >= 1);
      assert.ok(c.experiences.length >= 1);
      assert.ok(c.flavors.length >= 1);
      for (const a of c.attractions) {
        assert.ok(getPhuQuocMedia(a.mediaId), `Missing attraction media ${a.mediaId}`);
      }
      for (const f of c.flavors) {
        assert.ok(getPhuQuocMedia(f.mediaId), `Missing flavor media ${f.mediaId}`);
      }
    }
  }
  assert.equal(EXPLORE_TASTE_UI.ko.tabs.length, 4);
  assert.equal(EXPLORE_TASTE_UI.vi.tabs.length, 4);
});

test('EXPLORE-02: SC06 culinary highlights migrated honestly without fake restaurants on Hon Gam Ghi', () => {
  const cluster = PHU_QUOC_CHAPTERS.find((c) => c.id === 'cum-ba-dao');
  assert.match(cluster.copy.vi.flavors[0].summary, /không có nhà hàng cố định/i);

  const mayRutAttraction = cluster.copy.vi.attractions.map((a) => `${a.title} ${a.summary}`).join(' ');
  assert.match(mayRutAttraction, /Mây Rút Trong/);
  assert.match(mayRutAttraction, /Mây Rút Ngoài/);

  const central = PHU_QUOC_CHAPTERS.find((c) => c.id === 'trung-tam-tay');
  const centralFlavors = central.copy.vi.flavors.map((f) => f.name).join(' ');
  assert.match(centralFlavors, /Gỏi cá trích/);
  assert.match(centralFlavors, /Nước mắm/);
  assert.match(centralFlavors, /Bún quậy/);
});

test('EXPLORE-03: Contextual commerce matcher excludes illustrative/deleted items and never fabricates products', () => {
  const sample = [
    { id: '1', slug: 'daily-tour-509fc3e2-bfb3-4a95-87b1-709ff80582f4', title: { vi: 'Tour 4 đảo & Hòn Thơm' } },
    { id: '2', slug: 'deleted-tour', deletedAt: '2026-01-01', title: { vi: 'Hòn Thơm deleted' } },
    { id: '3', slug: 'fake-tour', illustrative: true, title: { vi: 'Hòn Thơm demo' } },
  ];
  const matched = matchChapterProducts(
    PHU_QUOC_CHAPTERS.find((c) => c.id === 'hon-thom'),
    sample
  );
  assert.equal(matched.length, 1);
  assert.equal(matched[0].id, '1');
  assert.deepEqual(matchChapterProducts(PHU_QUOC_CHAPTERS[0], []), []);
});
