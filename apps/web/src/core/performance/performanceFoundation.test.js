import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RENDERING_TIERS,
  classifyRenderingTier,
} from './AdaptiveRenderingEngine.js';
import {
  READINESS_STATES,
  createReadinessTracker,
  resolveRouteFamily,
  getRouteManifest,
} from './CriticalResourceReadiness.js';
import { importWithRetry } from './lazyWithRetry.js';
import {
  PRELOAD_STATUS,
  preloadScene,
  getPreloadStatus,
  resetPreloadRegistryForTest,
} from './ProgressiveScenePreloader.js';
import {
  createManagedRafLoop,
  acquireWebGLSlot,
  releaseWebGLSlot,
  getActiveWebGLCount,
  clearAllWebGLSlotsForTest,
} from './AnimationLifecycleManager.js';
import {
  buildResponsiveSrcSet,
  selectVariantForViewport,
  getResponsiveImageProps,
} from './responsiveMedia.js';

test('AdaptiveRenderingEngine classifies HIGH, BALANCED, LITE and respects reducedMotion independently', () => {
  // Powerful desktop with WebGL and 4G -> HIGH
  const high = classifyRenderingTier({
    cores: 8,
    memoryGB: 16,
    webglSupported: true,
    saveData: false,
    effectiveType: '4g',
    reducedMotion: false,
    coarsePointer: false,
    viewportWidth: 1440,
  });
  assert.equal(high.tier, RENDERING_TIERS.HIGH);
  assert.equal(high.canUseWebGL, true);
  assert.equal(high.canvasTargetFps, 60);

  // Powerful desktop WITH reducedMotion -> still HIGH hardware tier, but reducedMotion disables WebGL & canvas & smoothScroll
  const highReduced = classifyRenderingTier({
    cores: 12,
    memoryGB: 32,
    webglSupported: true,
    saveData: false,
    effectiveType: '4g',
    reducedMotion: true,
    coarsePointer: false,
    viewportWidth: 1920,
  });
  assert.equal(highReduced.tier, RENDERING_TIERS.HIGH);
  assert.equal(highReduced.reducedMotion, true);
  assert.equal(highReduced.canUseWebGL, false);
  assert.equal(highReduced.canUseAtmosphericCanvas, false);
  assert.equal(highReduced.useSmoothScroll, false);

  // Mid laptop (4 cores, 8GB, WebGL OK) -> BALANCED (no WebGL, 30 FPS canvas)
  const balanced = classifyRenderingTier({
    cores: 4,
    memoryGB: 8,
    webglSupported: true,
    saveData: false,
    effectiveType: '4g',
    reducedMotion: false,
    coarsePointer: false,
    viewportWidth: 1366,
  });
  assert.equal(balanced.tier, RENDERING_TIERS.BALANCED);
  assert.equal(balanced.canUseWebGL, false);
  assert.equal(balanced.canUseAtmosphericCanvas, true);
  assert.equal(balanced.canvasTargetFps, 30);

  // Missing device signals (Safari/Firefox) on desktop with WebGL -> does not crash, resolves safely
  const missingSignals = classifyRenderingTier({
    cores: null,
    memoryGB: null,
    webglSupported: true,
    saveData: false,
    effectiveType: null,
    reducedMotion: false,
    coarsePointer: false,
    viewportWidth: 1280,
  });
  assert.equal(missingSignals.tier, RENDERING_TIERS.HIGH);

  // WebGL disabled -> LITE
  const noWebGL = classifyRenderingTier({
    cores: 8,
    memoryGB: 16,
    webglSupported: false,
    saveData: false,
    effectiveType: '4g',
    reducedMotion: false,
    coarsePointer: false,
    viewportWidth: 1440,
  });
  assert.equal(noWebGL.tier, RENDERING_TIERS.LITE);
  assert.equal(noWebGL.canUseWebGL, false);

  // Slow 3G or Save-Data -> LITE regardless of desktop viewport
  const slowNet = classifyRenderingTier({
    cores: 8,
    memoryGB: 16,
    webglSupported: true,
    saveData: true,
    effectiveType: '3g',
    reducedMotion: false,
    coarsePointer: false,
    viewportWidth: 1440,
  });
  assert.equal(slowNet.tier, RENDERING_TIERS.LITE);
  assert.equal(slowNet.allowLookaheadPreload, false);
});

test('CriticalResourceReadiness distinguishes LOADING, READY, DEGRADED (timeout != READY), and ERROR', async () => {
  assert.equal(resolveRouteFamily('/'), 'home');
  assert.equal(resolveRouteFamily('/destinations/da-nang'), 'discovery');
  assert.equal(resolveRouteFamily('/destinations/da-nang/itinerary'), 'commerce');
  assert.equal(resolveRouteFamily('/marketplace/products/da-nang-premium-private-4d3n'), 'product-detail');
  assert.equal(resolveRouteFamily('/destinations/da-nang/blog'), 'blog');
  assert.equal(resolveRouteFamily('/my-trip'), 'my-trip');

  assert.equal(getRouteManifest('home').shellMode, 'signature');
  assert.equal(getRouteManifest('discovery').shellMode, 'signature');
  assert.equal(getRouteManifest('commerce').shellMode, 'local');
  assert.equal(getRouteManifest('product-detail').shellMode, 'local');
  assert.equal(getRouteManifest('blog').shellMode, 'local');

  // Timeout transitions to DEGRADED (never READY!), allows UI fallback, keeps animations gated
  const snapshots = [];
  const tracker = createReadinessTracker(
    { family: 'discovery', softTimeoutMs: 40, criticalResources: ['chunk', 'hero'] },
    (snap) => snapshots.push(snap)
  );
  assert.equal(tracker.getSnapshot().status, READINESS_STATES.LOADING);
  tracker.markReady('chunk');
  await new Promise((r) => setTimeout(r, 70));

  const degraded = tracker.getSnapshot();
  assert.equal(degraded.status, READINESS_STATES.DEGRADED);
  assert.equal(degraded.timedOut, true);
  assert.equal(degraded.canRevealUI, true);
  assert.equal(degraded.canRunAnimations, false);

  // Completing remaining resource transitions DEGRADED -> READY
  tracker.markReady('hero');
  assert.equal(tracker.getSnapshot().status, READINESS_STATES.READY);
  assert.equal(tracker.getSnapshot().canRunAnimations, true);
  tracker.dispose();

  // Hard error state
  const errTracker = createReadinessTracker(
    { family: 'home', softTimeoutMs: 500, criticalResources: ['chunk'] },
    () => {}
  );
  errTracker.markError('chunk');
  assert.equal(errTracker.getSnapshot().status, READINESS_STATES.ERROR);
  errTracker.dispose();
});

test('importWithRetry retries transient chunk failures and succeeds', async () => {
  let attempts = 0;
  const result = await importWithRetry(
    async () => {
      attempts += 1;
      if (attempts < 2) throw new Error('ChunkLoadError');
      return { ok: true };
    },
    { retries: 2, baseDelayMs: 10 }
  );
  assert.equal(attempts, 2);
  assert.deepEqual(result, { ok: true });
});

test('ProgressiveScenePreloader deduplicates preloads without mounting React', async () => {
  resetPreloadRegistryForTest();
  let calls = 0;
  const loader = async () => {
    calls += 1;
    return { default: () => null };
  };

  const p1 = preloadScene({ id: 'test-scene', chunkLoader: loader, force: true });
  const p2 = preloadScene({ id: 'test-scene', chunkLoader: loader, force: true });
  const [r1, r2] = await Promise.all([p1, p2]);

  assert.equal(r1, PRELOAD_STATUS.PRELOADED);
  assert.equal(r2, PRELOAD_STATUS.PRELOADED);
  assert.equal(getPreloadStatus('test-scene'), PRELOAD_STATUS.PRELOADED);
  assert.equal(calls, 1);
  resetPreloadRegistryForTest();
});

test('createManagedRafLoop cancels rAF offscreen and on tab hidden (0/sec offscreen)', () => {
  const prevWindow = globalThis.window;
  const prevDocument = globalThis.document;
  const prevIO = globalThis.IntersectionObserver;

  let nextRafId = 1;
  const scheduled = new Map();
  let cancelledCount = 0;
  let ioCallback = null;
  const listeners = {};

  globalThis.window = {
    requestAnimationFrame(cb) {
      const id = nextRafId++;
      scheduled.set(id, cb);
      return id;
    },
    cancelAnimationFrame(id) {
      if (scheduled.delete(id)) cancelledCount += 1;
    },
  };
  globalThis.document = {
    hidden: false,
    addEventListener(type, fn) {
      listeners[type] = fn;
    },
    removeEventListener(type, fn) {
      if (listeners[type] === fn) delete listeners[type];
    },
  };
  globalThis.IntersectionObserver = class {
    constructor(cb) {
      ioCallback = cb;
    }
    observe() {}
    disconnect() {}
  };

  try {
    let frames = 0;
    const loop = createManagedRafLoop({
      targetEl: {},
      onFrame: () => {
        frames += 1;
      },
      getFpsLimit: () => 60,
    });

    // Initially offscreen before IntersectionObserver intersects -> 0 scheduled rAF
    assert.equal(scheduled.size, 0);
    assert.equal(loop.isRunning(), false);

    // Enters viewport -> schedules rAF and runs frames
    ioCallback([{ isIntersecting: true }]);
    assert.equal(scheduled.size, 1);
    assert.equal(loop.isRunning(), true);
    const [firstId, firstCb] = [...scheduled.entries()][0];
    scheduled.delete(firstId);
    firstCb(100);
    assert.equal(frames, 1);
    assert.equal(scheduled.size, 1);

    // Leaves viewport -> MUST call cancelAnimationFrame and leave 0 scheduled rAFs
    ioCallback([{ isIntersecting: false }]);
    assert.equal(scheduled.size, 0);
    assert.equal(loop.isRunning(), false);
    assert.ok(cancelledCount >= 1);

    // Re-enters viewport, then tab hides -> cancels cleanly again
    ioCallback([{ isIntersecting: true }]);
    assert.equal(scheduled.size, 1);
    globalThis.document.hidden = true;
    listeners.visibilitychange?.();
    assert.equal(scheduled.size, 0);
    assert.equal(loop.isRunning(), false);

    // Destroy cleans up listener
    loop.destroy();
    assert.equal(listeners.visibilitychange, undefined);
  } finally {
    globalThis.window = prevWindow;
    globalThis.document = prevDocument;
    globalThis.IntersectionObserver = prevIO;
  }
});

test('AnimationLifecycleManager WebGL slot helper resets cleanly', () => {
  clearAllWebGLSlotsForTest();
  assert.equal(getActiveWebGLCount(), 0);
  // In Node environment without WebGL, slot acquisition returns false safely
  assert.equal(acquireWebGLSlot('hero-stage'), false);
  releaseWebGLSlot('hero-stage');
  assert.equal(getActiveWebGLCount(), 0);
});

test('AdaptiveRenderingEngine distinguishes flagship mobile (BALANCED) from weak mobile (LITE)', () => {
  const flagshipPhone = classifyRenderingTier({
    cores: 8,
    memoryGB: 8,
    webglSupported: true,
    saveData: false,
    effectiveType: '4g',
    reducedMotion: false,
    coarsePointer: true,
    viewportWidth: 390,
  });
  assert.equal(flagshipPhone.tier, RENDERING_TIERS.BALANCED);
  assert.equal(flagshipPhone.canUseWebGL, false);
  assert.equal(flagshipPhone.canUseAtmosphericCanvas, true);
  assert.equal(flagshipPhone.canvasTargetFps, 30);

  const budgetPhone = classifyRenderingTier({
    cores: 4,
    memoryGB: 4,
    webglSupported: true,
    saveData: false,
    effectiveType: '4g',
    reducedMotion: false,
    coarsePointer: true,
    viewportWidth: 390,
  });
  assert.equal(budgetPhone.tier, RENDERING_TIERS.LITE);
  assert.equal(budgetPhone.canUseWebGL, false);
  assert.equal(budgetPhone.canUseAtmosphericCanvas, false);
});

test('responsiveMedia builds srcSet, selects viewport variants, and enforces Hero vs below-fold priority', () => {
  const heroSrc = '/assets/destinations/da-nang/da-nang-city-arrival-panorama.webp';
  const srcSet = buildResponsiveSrcSet(heroSrc);
  assert.ok(srcSet.includes('768w'));
  assert.ok(srcSet.includes('1280w'));
  assert.ok(srcSet.includes('1344w'));

  assert.equal(selectVariantForViewport(heroSrc, 390, 1), '/assets/destinations/da-nang/da-nang-city-arrival-panorama-768w.webp');
  assert.equal(selectVariantForViewport(heroSrc, 1200, 1), '/assets/destinations/da-nang/da-nang-city-arrival-panorama-1280w.webp');
  assert.equal(selectVariantForViewport(heroSrc, 1920, 1), heroSrc);

  const heroProps = getResponsiveImageProps(heroSrc, { preset: 'hero', priority: true });
  assert.equal(heroProps.loading, 'eager');
  assert.equal(heroProps.fetchPriority, 'high');
  assert.equal(heroProps.width, 1344);
  assert.equal(heroProps.height, 756);

  const cardProps = getResponsiveImageProps('/assets/home/product-collection/home-service-private-tour.webp', {
    preset: 'thumbnail',
    priority: false,
  });
  assert.equal(cardProps.loading, 'lazy');
  assert.equal(cardProps.decoding, 'async');
  assert.equal(cardProps.fetchPriority, undefined);
  assert.ok(cardProps.src.includes('480w'));
  assert.ok(cardProps.srcSet.includes('1x') && cardProps.srcSet.includes('2x'));
  assert.equal(cardProps.sizes, undefined);
});
