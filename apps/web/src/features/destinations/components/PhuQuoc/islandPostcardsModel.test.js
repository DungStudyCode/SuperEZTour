import assert from 'node:assert/strict';
import test from 'node:test';
import { getLocalizedPhuQuocConfig } from '../../data/phu-quoc.config.js';
import {
  POSTCARD_IDS,
  SC02_PHASES,
  computeStagePositions,
  getActiveChapterIndex,
  getAdjacentPostcardId,
  getInteractivePostcardIndices,
  getNavigablePostcardIds,
  getRevealedPostcardIndices,
  getTimelinePhase,
} from './islandPostcardsModel.js';

test('SC02 config removes technical scene labels and provides distinct localized detail stories for all 4 postcards', () => {
  const ko = getLocalizedPhuQuocConfig('ko').postcards;
  const vi = getLocalizedPhuQuocConfig('vi').postcards;

  for (const [lang, cfg] of [
    ['ko', ko],
    ['vi', vi],
  ]) {
    assert.doesNotMatch(
      cfg.eyebrow,
      /PHÂN CẢNH|CHAPTER\s*0?2|SCENE\s*0?2/i,
      `Customer-facing ${lang} eyebrow must not expose technical scene label: ${cfg.eyebrow}`
    );
    assert.equal(cfg.cards.length, 4);
    assert.ok(cfg.exploreCta && cfg.exploreCta.length > 0);
    assert.ok(cfg.detailUi?.backToPostcards);
    assert.ok(cfg.detailUi?.prevLabel && cfg.detailUi?.nextLabel);

    const expectedEditorialTitles = [
      'THE UNTOUCHED PARADISE',
      'THE RHYTHM OF THE ISLAND',
      'THE ART OF SLOW LIVING',
      'GOLDEN ISLAND MOMENTS',
    ];

    const seenLeads = new Set();
    cfg.cards.forEach((card, idx) => {
      assert.equal(card.id, POSTCARD_IDS[idx]);
      assert.ok(card.media?.src, `${lang} card ${card.id} must have hero media`);
      assert.ok(card.detail, `${lang} card ${card.id} must have detail config`);
      assert.equal(card.detail.editorialTitle, expectedEditorialTitles[idx]);
      assert.ok(card.detail.lead.length > 20);
      assert.ok(!seenLeads.has(card.detail.lead), `Duplicate detail lead in ${lang} ${card.id}`);
      seenLeads.add(card.detail.lead);
      assert.ok(Array.isArray(card.detail.paragraphs) && card.detail.paragraphs.length >= 2);
      assert.ok(Array.isArray(card.detail.highlights) && card.detail.highlights.length >= 4);
      assert.ok(Array.isArray(card.detail.supportingPhotos) && card.detail.supportingPhotos.length >= 3);
      for (const photo of card.detail.supportingPhotos) {
        assert.ok(photo.media?.src, `${lang} ${card.id} supporting photo ${photo.mediaKey} must resolve`);
        assert.ok(photo.title && photo.caption);
      }
    });

    // Guard against unverified fake pricing, star ratings, or resort brand claims in Slow Living
    const slowLivingText = JSON.stringify(cfg.cards[2].detail);
    assert.doesNotMatch(slowLivingText, /JW Marriott|InterContinental|Regent|Vinpearl|VND|KRW|\$\d|5 sao|5성급/i);

    // Guard against unverified showtimes/opening hours in Golden Moments
    const goldenText = JSON.stringify(cfg.cards[3].detail);
    assert.doesNotMatch(goldenText, /\b\d{1,2}:\d{2}\b|opening hours|giờ mở cửa|입장료/i);
  }
});

test('Full-timeline interactive & revealed gating prevents ghost clicks and reverses cleanly', () => {
  // Desktop initial progressive reveal: 0 -> [0] -> [0,1] -> [0,1,2] -> [0,1,2,3]
  assert.deepEqual(getInteractivePostcardIndices(0.0, { isCompact: false }), [0]);
  assert.deepEqual(getInteractivePostcardIndices(0.04, { isCompact: false }), [0, 1]);
  assert.deepEqual(getInteractivePostcardIndices(0.06, { isCompact: false }), [0, 1, 2]);
  assert.deepEqual(getInteractivePostcardIndices(0.08, { isCompact: false }), [0, 1, 2, 3]);
  assert.deepEqual(getInteractivePostcardIndices(0.5, { isCompact: false }), [0, 1, 2, 3]);
  assert.deepEqual(getInteractivePostcardIndices(0.94, { isCompact: false }), [0, 1, 2, 3]);

  // Reverse scroll back to 0.02 shrinks interactive set cleanly (zero ghost clicks on hidden cards)
  assert.deepEqual(getInteractivePostcardIndices(0.02, { isCompact: false }), [0]);
  assert.equal(getTimelinePhase(0.02), SC02_PHASES.INITIAL_REVEAL);
  assert.equal(getTimelinePhase(0.2), SC02_PHASES.CHAPTER_1);
  assert.equal(getTimelinePhase(0.4), SC02_PHASES.CHAPTER_2);
  assert.equal(getTimelinePhase(0.6), SC02_PHASES.CHAPTER_3);
  assert.equal(getTimelinePhase(0.8), SC02_PHASES.CHAPTER_4);
  assert.equal(getTimelinePhase(0.94), SC02_PHASES.FINAL_COLLECTION);

  // Compact mobile excludes offscreen far-flank card during chapters and unlocks all 4 at Final Collection
  assert.deepEqual(getInteractivePostcardIndices(0.2, { isCompact: true }), [0, 1, 3]);
  assert.deepEqual(getInteractivePostcardIndices(0.4, { isCompact: true }), [0, 1, 2]);
  assert.deepEqual(getInteractivePostcardIndices(0.6, { isCompact: true }), [1, 2, 3]);
  assert.deepEqual(getInteractivePostcardIndices(0.8, { isCompact: true }), [0, 2, 3]);
  assert.deepEqual(getInteractivePostcardIndices(0.94, { isCompact: true }), [0, 1, 2, 3]);

  // Reduced-motion static mode exposes all 4 postcards immediately
  assert.deepEqual(getRevealedPostcardIndices(0.0, { isLiteStatic: true }), [0, 1, 2, 3]);
  assert.equal(getActiveChapterIndex(0.75), 3);
});

test('Previous/Next navigation is strictly bounded to revealed postcards in the current timeline', () => {
  const cards = getLocalizedPhuQuocConfig('vi').postcards.cards;

  // At initial reveal (0.01), only Postcard 01 is revealed -> neither prev nor next exists
  const navEarly = getNavigablePostcardIds(cards, 0.01, 'pearl-nature', { isCompact: false });
  assert.deepEqual(navEarly, ['pearl-nature']);
  assert.equal(getAdjacentPostcardId('pearl-nature', navEarly, 'prev'), null);
  assert.equal(getAdjacentPostcardId('pearl-nature', navEarly, 'next'), null);

  // At 0.045, Postcards 01 and 02 are revealed -> can step 01 <-> 02 only
  const navTwo = getNavigablePostcardIds(cards, 0.045, 'pearl-nature', { isCompact: false });
  assert.deepEqual(navTwo, ['pearl-nature', 'island-rhythm']);
  assert.equal(getAdjacentPostcardId('pearl-nature', navTwo, 'next'), 'island-rhythm');
  assert.equal(getAdjacentPostcardId('island-rhythm', navTwo, 'next'), null);
  assert.equal(getAdjacentPostcardId('island-rhythm', navTwo, 'prev'), 'pearl-nature');

  // At Final Collection (0.94), all 4 postcards are navigable
  const navAll = getNavigablePostcardIds(cards, 0.94, 'slow-living', { isCompact: false });
  assert.deepEqual(navAll, POSTCARD_IDS);
  assert.equal(getAdjacentPostcardId('slow-living', navAll, 'prev'), 'island-rhythm');
  assert.equal(getAdjacentPostcardId('slow-living', navAll, 'next'), 'golden-moments');
});

test('Compact stage geometry keeps all 4 postcards unified inside 1100-1240px stage with zero clipping', () => {
  // Desktop 1440x900: centered 1240px stage, cardWidth ~504px -> active prominent, far card >= 60% visible
  const pos1440 = computeStagePositions({
    viewportWidth: 1440,
    viewportHeight: 900,
    stageWidth: 1240,
    stageHeight: 396,
    cardWidth: 504,
    cardHeight: 340,
  });

  // Final collection: 4 cards tightly unified inside 1240px with balanced gap (22-30px)
  const cardW1440 = 504 * pos1440.grid[0].scale;
  assert.ok(cardW1440 >= 260 && cardW1440 <= 300, `Expected compact unified card width 260-300px, got ${cardW1440.toFixed(1)}`);
  const outerEdge1440 = (Math.abs(pos1440.grid[3].xPercent) / 100) * 504 + cardW1440 / 2;
  assert.ok(outerEdge1440 <= 1240 / 2, `Rightmost collection card must stay inside 1240px stage (${outerEdge1440.toFixed(1)} <= 620)`);

  const centerW = 504 * pos1440.center.scale;
  const nearW = 504 * pos1440.rightNear.scale;
  const farW = 504 * pos1440.rightFar.scale;
  const nearRight = (pos1440.rightNear.xPercent / 100) * 504 + nearW / 2;
  const farLeft = (pos1440.rightFar.xPercent / 100) * 504 - farW / 2;
  const farRight = (pos1440.rightFar.xPercent / 100) * 504 + farW / 2;
  const farExposedRatio = 1 - Math.max(0, nearRight - farLeft) / farW;

  assert.ok(centerW >= 460, `Active postcard should stay prominent (>=460px), got ${centerW.toFixed(1)}`);
  assert.ok(farRight <= 1240 / 2 + 1, `Far postcard must not escape centered stage (${farRight.toFixed(1)} <= 620)`);
  assert.ok(farExposedRatio >= 0.62, `Far postcard (Card 03) must stay >=62% visible, got ${(farExposedRatio * 100).toFixed(1)}%`);

  // Laptop 1366x768, Full HD 1920x1080, QHD 2560x1440 & Ultrawide 3440x1440 stay compact inside bounds
  for (const [vw, vh, sw, sh, cw, ch] of [
    [1366, 768, 1240, 330, 470, 318],
    [1920, 1080, 1240, 410, 504, 340],
    [2560, 1440, 1240, 410, 504, 340],
    [3440, 1440, 1240, 410, 504, 340],
  ]) {
    const pos = computeStagePositions({ viewportWidth: vw, viewportHeight: vh, stageWidth: sw, stageHeight: sh, cardWidth: cw, cardHeight: ch });
    const rw = cw * pos.grid[0].scale;
    const halfSpan = (Math.abs(pos.grid[3].xPercent) / 100) * cw + rw / 2;
    assert.ok(halfSpan <= Math.min(sw, 1240) / 2 + 1, `Viewport ${vw}x${vh} exceeds compact stage (${halfSpan.toFixed(1)})`);
    const farHalf = (Math.abs(pos.rightFar.xPercent) / 100) * cw + (cw * pos.rightFar.scale) / 2;
    assert.ok(farHalf <= Math.min(sw, 1240) / 2 + 1, `Viewport ${vw}x${vh} far card exceeds compact stage (${farHalf.toFixed(1)})`);
  }

  // Mobile 390x844 switches to 2x2 grid cleanly
  const pos390 = computeStagePositions({
    viewportWidth: 390,
    viewportHeight: 844,
    stageWidth: 366,
    stageHeight: 350,
    cardWidth: 335,
    cardHeight: 240,
  });
  assert.equal(pos390.isCompact, true);
  assert.equal(pos390.grid.length, 4);
});
