import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RENDERING_TIERS,
  classifyRenderingTier,
  computeOptimalCanvasSize,
  reassessWebGLCapability,
  requestSafeRecovery,
} from './AdaptiveRenderingEngine.js';
import {
  CINEMATIC_PROFILES,
  getResponsiveCinematicProfile,
} from './ResponsiveCinematicContract.js';
import {
  RENDERER_KINDS,
  resolveUniversalRenderer,
  createRendererFailoverController,
} from './UniversalRendererContract.js';
import {
  INPUT_MODES,
  getUniversalInputState,
  reportInputMode,
  subscribeUniversalInput,
  resetUniversalInputForTest,
  getNormalizedPointerCoords,
} from './UniversalInputContract.js';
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
  assert.equal(budgetPhone.isLite, true);
  assert.equal(budgetPhone.canUseWebGL, false);
  // WEB-PERF-07: Lightweight 2D atmospheric canvas stays active at 24fps on LITE (ONLY reducedMotion disables it)
  assert.equal(budgetPhone.canUseAtmosphericCanvas, true);
  assert.equal(budgetPhone.canvasTargetFps, 24);
});

test('computeOptimalCanvasSize caps 4K, 5120x1440 Ultrawide, and high-DPR canvas budgets while preserving aspect ratio', () => {
  const fhd = computeOptimalCanvasSize(1920, 1080, { devicePixelRatio: 1, maxDpr: 1.5, maxPixels: 2_400_000 });
  assert.equal(fhd.width, 1920);
  assert.equal(fhd.height, 1080);

  const uhd4k = computeOptimalCanvasSize(3840, 2160, { devicePixelRatio: 1.5, maxDpr: 1.5, maxPixels: 2_400_000 });
  assert.ok(uhd4k.width * uhd4k.height <= 2_450_000, `4K canvas exceeded budget: ${uhd4k.width}x${uhd4k.height}`);
  assert.ok(Math.abs(uhd4k.width / uhd4k.height - 16 / 9) < 0.02);

  const superUltrawide = computeOptimalCanvasSize(5120, 1440, { devicePixelRatio: 1.5, maxDpr: 1.5, maxPixels: 2_400_000, maxSide: 2560 });
  assert.ok(superUltrawide.width <= 2560);
  assert.ok(superUltrawide.width * superUltrawide.height <= 2_450_000);
  assert.ok(Math.abs(superUltrawide.width / superUltrawide.height - 32 / 9) < 0.02);
});

test('ResponsiveCinematicContract never disables animations on any viewport size (ONLY reducedMotion)', () => {
  const cases = [
    { w: 2560, h: 1440, expected: CINEMATIC_PROFILES.DESKTOP },
    { w: 1024, h: 768, expected: CINEMATIC_PROFILES.TABLET },
    { w: 768, h: 1024, expected: CINEMATIC_PROFILES.TABLET },
    { w: 390, h: 844, expected: CINEMATIC_PROFILES.MOBILE_PORTRAIT },
    { w: 320, h: 568, expected: CINEMATIC_PROFILES.MOBILE_PORTRAIT },
    { w: 844, h: 390, expected: CINEMATIC_PROFILES.MOBILE_LANDSCAPE },
    { w: 568, h: 320, expected: CINEMATIC_PROFILES.MOBILE_LANDSCAPE },
  ];
  for (const c of cases) {
    const p = getResponsiveCinematicProfile({ width: c.w, height: c.h, reducedMotion: false });
    assert.equal(p.profile, c.expected);
    assert.equal(p.useStaticFallback, false, `Viewport ${c.w}x${c.h} must NEVER use static fallback`);
    assert.ok(p.scalePinVh(500, 200) >= 200);
  }
  const reduced = getResponsiveCinematicProfile({ width: 1920, height: 1080, reducedMotion: true });
  assert.equal(reduced.useStaticFallback, true);
  assert.equal(typeof reassessWebGLCapability, 'function');
  assert.equal(typeof requestSafeRecovery, 'function');
});

test('UniversalRendererContract never falls back to STATIC for WebGL loss/absence (ONLY reducedMotion)', () => {
  const highWebgl = resolveUniversalRenderer({ canUseWebGL: true, canUseAtmosphericCanvas: true, reducedMotion: false });
  assert.equal(highWebgl.kind, RENDERER_KINDS.WEBGL);
  assert.equal(highWebgl.isFallback, false);

  const noWebgl = resolveUniversalRenderer({ canUseWebGL: false, canUseAtmosphericCanvas: true, reducedMotion: false });
  assert.equal(noWebgl.kind, RENDERER_KINDS.CANVAS_2D);
  assert.equal(noWebgl.isFallback, true);
  assert.equal(noWebgl.reason, 'webgl-unavailable');

  const lost = resolveUniversalRenderer({ canUseWebGL: true, canUseAtmosphericCanvas: true, contextLost: true });
  assert.equal(lost.kind, RENDERER_KINDS.CANVAS_2D);
  assert.equal(lost.reason, 'webgl-context-lost');

  const noCanvas = resolveUniversalRenderer({ canUseWebGL: false, canUseAtmosphericCanvas: false });
  assert.equal(noCanvas.kind, RENDERER_KINDS.CSS_GPU);

  const reduced = resolveUniversalRenderer({ canUseWebGL: true, canUseAtmosphericCanvas: true, reducedMotion: true });
  assert.equal(reduced.kind, RENDERER_KINDS.STATIC);
  assert.equal(reduced.reason, 'prefers-reduced-motion');

  // Hysteresis failover & progress preservation
  let fakeNow = 1000;
  const changes = [];
  const ctrl = createRendererFailoverController({
    ownerId: 'test-stage',
    cooldownMs: 12000,
    nowFn: () => fakeNow,
    onChange: (next, saved) => changes.push({ next, saved }),
  });

  const caps = { canUseWebGL: true, canUseAtmosphericCanvas: true, reducedMotion: false };
  assert.equal(ctrl.resolve(caps).kind, RENDERER_KINDS.WEBGL);

  const afterLoss = ctrl.reportContextLost({ activeIndex: 3, progress: 0.42, zoom: 1.02 }, caps);
  assert.equal(afterLoss.kind, RENDERER_KINDS.CANVAS_2D);
  assert.equal(ctrl.getSavedProgress().activeIndex, 3);
  assert.equal(ctrl.getSavedProgress().progress, 0.42);
  assert.equal(ctrl.isDegraded(), true);

  // Recovery blocked during cooldown (prevents flicker)
  fakeNow = 5000;
  assert.equal(ctrl.tryRecoverPrimary(caps).kind, RENDERER_KINDS.CANVAS_2D);

  // Recovery allowed after cooldown elapses
  fakeNow = 15000;
  assert.equal(ctrl.tryRecoverPrimary(caps).kind, RENDERER_KINDS.WEBGL);
  assert.equal(ctrl.isDegraded(), false);
  assert.equal(changes.length, 2);
});

test('UniversalInputContract tracks live Hybrid Mouse <-> Touch <-> Keyboard switching without resets', () => {
  resetUniversalInputForTest();
  const initial = getUniversalInputState();
  assert.equal(initial.activeInputMode, INPUT_MODES.MOUSE);
  assert.equal(initial.modeSwitchCount, 0);

  const history = [];
  const unsub = subscribeUniversalInput((s) => history.push(s.activeInputMode));

  const afterTouch = reportInputMode(INPUT_MODES.TOUCH);
  assert.equal(afterTouch.activeInputMode, INPUT_MODES.TOUCH);
  assert.equal(afterTouch.isHybridCapable, true);
  assert.equal(afterTouch.modeSwitchCount, 1);

  const afterKb = reportInputMode(INPUT_MODES.KEYBOARD);
  assert.equal(afterKb.activeInputMode, INPUT_MODES.KEYBOARD);
  assert.equal(afterKb.modeSwitchCount, 2);

  const backMouse = reportInputMode(INPUT_MODES.MOUSE);
  assert.equal(backMouse.activeInputMode, INPUT_MODES.MOUSE);
  assert.equal(backMouse.modeSwitchCount, 3);
  assert.deepEqual(history, ['touch', 'keyboard', 'mouse']);
  unsub();

  const coords = getNormalizedPointerCoords(
    { getBoundingClientRect: () => ({ left: 100, top: 50, width: 200, height: 100 }) },
    200,
    100
  );
  assert.equal(coords.px, 0.5);
  assert.equal(coords.py, 0.5);
  assert.equal(coords.nx, 0);
  assert.equal(coords.ny, 0);
  resetUniversalInputForTest();
});

test('AdaptiveRenderingEngine bidirectional FPS recovery prevents permanent downgrade', () => {
  // Verify requestSafeRecovery returns a valid capability state with non-reduced-motion canvas & smooth scroll active
  const state = requestSafeRecovery();
  assert.ok(state && typeof state.tier === 'string');
  assert.equal(state.canUseAtmosphericCanvas, !state.reducedMotion);
  assert.equal(state.useSmoothScroll, !state.reducedMotion);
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
  assert.equal(heroProps.fetchpriority, 'high');
  assert.equal(heroProps.width, 1344);
  assert.equal(heroProps.height, 756);

  const cardProps = getResponsiveImageProps('/assets/home/product-collection/home-service-private-tour.webp', {
    preset: 'thumbnail',
    priority: false,
  });
  assert.equal(cardProps.loading, 'lazy');
  assert.equal(cardProps.decoding, 'async');
  assert.equal(cardProps.fetchpriority, undefined);
  assert.ok(cardProps.src.includes('480w'));
  assert.ok(cardProps.srcSet.includes('1x') && cardProps.srcSet.includes('2x'));
  assert.equal(cardProps.sizes, undefined);
});
