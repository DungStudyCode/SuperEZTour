import { useEffect, useState } from 'react';

export const RENDERING_TIERS = Object.freeze({
  HIGH: 'HIGH',
  BALANCED: 'BALANCED',
  LITE: 'LITE',
});

let cachedWebGLCapability = null;
let lastWebGLFailureAt = 0;
const WEBGL_REASSESS_COOLDOWN_MS = 15000;

export function probeWebGLCapability({ forceReassess = false } = {}) {
  const now = Date.now();
  if (cachedWebGLCapability === true && !forceReassess) return true;
  if (
    cachedWebGLCapability === false &&
    !forceReassess &&
    now - lastWebGLFailureAt < WEBGL_REASSESS_COOLDOWN_MS
  ) {
    return false;
  }
  if (typeof document === 'undefined') {
    cachedWebGLCapability = false;
    lastWebGLFailureAt = now;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1;
    canvas.height = 1;
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    if (!gl) {
      cachedWebGLCapability = false;
      lastWebGLFailureAt = now;
      return false;
    }
    // Avoid calling WEBGL_lose_context.loseContext() on probe canvas because repeated
    // artificial context losses can trip Chromium's GPU-process context-loss watchdog.
    canvas.width = 0;
    canvas.height = 0;
    cachedWebGLCapability = true;
    lastWebGLFailureAt = 0;
    return true;
  } catch {
    cachedWebGLCapability = false;
    lastWebGLFailureAt = now;
    return false;
  }
}

/**
 * Computes GPU-safe internal canvas pixel dimensions for Standard, FHD, QHD, 4K,
 * 21:9 Ultrawide, 32:9 Super Ultrawide, Windows Display Scaling, and DPR 1–3.
 * Preserves exact CSS aspect ratio while preventing 8–18.7 MP fill-rate spikes.
 */
export function computeOptimalCanvasSize(
  cssWidth,
  cssHeight,
  {
    devicePixelRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    maxDpr = 1.5,
    maxPixels = 2_400_000,
    maxSide = 2560,
    minWidth = 320,
    minHeight = 200,
  } = {}
) {
  const safeCssW = Math.max(minWidth, Math.round(Number(cssWidth) || minWidth));
  const safeCssH = Math.max(minHeight, Math.round(Number(cssHeight) || minHeight));
  const rawDpr = Math.max(1, Number(devicePixelRatio) || 1);
  const cappedDpr = Math.min(rawDpr, Math.max(1, Number(maxDpr) || 1.5));

  let targetW = safeCssW * cappedDpr;
  let targetH = safeCssH * cappedDpr;

  const maxDim = Math.max(targetW, targetH);
  if (maxSide > 0 && maxDim > maxSide) {
    const sideScale = maxSide / maxDim;
    targetW *= sideScale;
    targetH *= sideScale;
  }

  const area = targetW * targetH;
  if (maxPixels > 0 && area > maxPixels) {
    const areaScale = Math.sqrt(maxPixels / area);
    targetW *= areaScale;
    targetH *= areaScale;
  }

  const width = Math.max(minWidth, Math.round(targetW));
  const height = Math.max(minHeight, Math.round(targetH));
  const dpr = Number((width / safeCssW).toFixed(3));
  return { width, height, dpr, cssWidth: safeCssW, cssHeight: safeCssH };
}

export function resetWebGLCapabilityCacheForTest() {
  cachedWebGLCapability = null;
  lastWebGLFailureAt = 0;
}

export function reassessWebGLCapability() {
  const available = probeWebGLCapability({ forceReassess: true });
  if (currentState) {
    notifyListeners(computeCurrentState());
  }
  return available;
}

export function detectDeviceSignals() {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      cores: null,
      memoryGB: null,
      webglSupported: false,
      saveData: false,
      effectiveType: null,
      reducedMotion: false,
      coarsePointer: false,
      viewportWidth: 1440,
    };
  }

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || null;
  const reducedMotion = Boolean(
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  );
  const coarsePointer = Boolean(
    window.matchMedia?.('(pointer: coarse)').matches
  );

  const rawCores = Number(navigator.hardwareConcurrency);
  const rawMemory = Number(navigator.deviceMemory);
  const cores = Number.isFinite(rawCores) && rawCores > 0 ? rawCores : null;
  const memoryGB = Number.isFinite(rawMemory) && rawMemory > 0 ? rawMemory : null;
  const saveData = Boolean(conn?.saveData);
  const effectiveType = typeof conn?.effectiveType === 'string' ? conn.effectiveType : null;
  const viewportWidth = window.innerWidth || 1440;

  const isSlowNetwork = effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
  const isVeryWeakHardware =
    (cores !== null && cores <= 2) ||
    (memoryGB !== null && memoryGB <= 2) ||
    (cores !== null && cores <= 4 && memoryGB !== null && memoryGB <= 4);
  const isStrongMobile =
    coarsePointer &&
    viewportWidth < 768 &&
    !isVeryWeakHardware &&
    (cores === null || cores >= 6) &&
    (memoryGB === null || memoryGB >= 6);
  const isWeakMobile = coarsePointer && viewportWidth < 768 && !isStrongMobile;

  // Avoid allocating even a probe WebGL context on devices/modes that never enable WebGL.
  const shouldProbeWebGL =
    !reducedMotion &&
    !saveData &&
    !isSlowNetwork &&
    !isVeryWeakHardware &&
    !coarsePointer &&
    viewportWidth >= 900;

  return {
    cores,
    memoryGB,
    webglSupported: shouldProbeWebGL ? probeWebGLCapability() : !isWeakMobile && !isSlowNetwork && !saveData && !isVeryWeakHardware && viewportWidth < 900 ? true : false,
    saveData,
    effectiveType,
    reducedMotion,
    coarsePointer,
    viewportWidth,
  };
}

/**
 * Pure tier classifier combining hardware, network, WebGL, and accessibility signals.
 * Never classifies solely on viewport width; safely handles missing device signals.
 * `reducedMotion` is returned independently so accessibility is respected even on powerful GPUs.
 */
export function classifyRenderingTier(signals) {
  const {
    cores = null,
    memoryGB = null,
    webglSupported = false,
    saveData = false,
    effectiveType = null,
    reducedMotion = false,
    coarsePointer = false,
    viewportWidth = 1440,
  } = signals || {};

  const isSlowNetwork = effectiveType === 'slow-2g' || effectiveType === '2g' || effectiveType === '3g';
  const isVeryWeakHardware =
    (cores !== null && cores <= 2) ||
    (memoryGB !== null && memoryGB <= 2) ||
    (cores !== null && cores <= 4 && memoryGB !== null && memoryGB <= 4);

  const isMobileTouch = coarsePointer && viewportWidth < 768;
  const isStrongMobile =
    isMobileTouch &&
    !isVeryWeakHardware &&
    (cores === null || cores >= 6) &&
    (memoryGB === null || memoryGB >= 6);
  const isConstrainedMobile = isMobileTouch && !isStrongMobile;

  let tier = RENDERING_TIERS.BALANCED;

  if (saveData || isSlowNetwork || !webglSupported || isVeryWeakHardware || isConstrainedMobile) {
    tier = RENDERING_TIERS.LITE;
  } else if (isStrongMobile) {
    // Capable mobile devices receive BALANCED (smooth 30fps canvas, zero Three.js WebGL overhead)
    tier = RENDERING_TIERS.BALANCED;
  } else {
    const strongCores = cores === null ? viewportWidth >= 1024 : cores >= 6;
    const strongMemory = memoryGB === null ? true : memoryGB >= 8;
    const goodNetwork = !effectiveType || effectiveType === '4g';
    if (strongCores && strongMemory && goodNetwork && viewportWidth >= 900) {
      tier = RENDERING_TIERS.HIGH;
    } else {
      tier = RENDERING_TIERS.BALANCED;
    }
  }

  return buildTierCapabilities(tier, {
    reducedMotion: Boolean(reducedMotion),
    webglSupported: Boolean(webglSupported),
    saveData: Boolean(saveData),
    isSlowNetwork,
  });
}

export function buildTierCapabilities(tier, flags = {}) {
  const reducedMotion = Boolean(flags.reducedMotion);
  const webglSupported = flags.webglSupported !== false;
  const saveData = Boolean(flags.saveData);
  const isSlowNetwork = Boolean(flags.isSlowNetwork);

  const isHigh = tier === RENDERING_TIERS.HIGH;
  const isBalanced = tier === RENDERING_TIERS.BALANCED;
  const isLite = tier === RENDERING_TIERS.LITE;

  // WebGL strictly allowed ONLY on HIGH tier with WebGL available and reducedMotion OFF
  const canUseWebGL = isHigh && webglSupported && !reducedMotion;
  // 2D atmospheric/optical canvases stay active across ALL tiers (HIGH/BALANCED/LITE) with
  // quality/FPS scaling so every device preserves full visual effects; ONLY reducedMotion disables them.
  const canUseAtmosphericCanvas = !reducedMotion;
  const canvasTargetFps = !canUseAtmosphericCanvas ? 0 : isHigh ? 60 : isBalanced ? 30 : 24;
  const maxDpr = isHigh ? 1.5 : isBalanced ? 1.25 : 1;
  const particleDensity = reducedMotion ? 0 : isHigh ? 1 : isBalanced ? 0.72 : 0.55;
  const useSmoothScroll = !reducedMotion;
  const allowLookaheadPreload = !saveData && !isSlowNetwork;

  return Object.freeze({
    tier,
    isLite,
    reducedMotion,
    webglSupported,
    saveData,
    isSlowNetwork,
    canUseWebGL,
    canUseAtmosphericCanvas,
    canvasTargetFps,
    maxDpr,
    particleDensity,
    useSmoothScroll,
    allowLookaheadPreload,
  });
}

// Singleton runtime state with hysteresis (one-way safe downgrade, never flickers)
const TIER_ORDER = {
  [RENDERING_TIERS.HIGH]: 2,
  [RENDERING_TIERS.BALANCED]: 1,
  [RENDERING_TIERS.LITE]: 0,
};

let currentState = null;
let downgradedFloor = null;
let lastDowngradeAt = 0;
const listeners = new Set();
let initialized = false;
let fpsMonitorStop = null;

function computeCurrentState() {
  const base = classifyRenderingTier(detectDeviceSignals());
  if (downgradedFloor && TIER_ORDER[downgradedFloor] < TIER_ORDER[base.tier]) {
    return buildTierCapabilities(downgradedFloor, base);
  }
  return base;
}

function notifyListeners(next) {
  const prev = currentState;
  if (
    prev &&
    prev.tier === next.tier &&
    prev.reducedMotion === next.reducedMotion &&
    prev.saveData === next.saveData &&
    prev.webglSupported === next.webglSupported
  ) {
    return;
  }
  currentState = next;
  listeners.forEach((cb) => {
    try {
      cb(currentState);
    } catch {
      // Isolate subscriber errors
    }
  });
}

function ensureInitialized() {
  if (initialized) return;
  initialized = true;
  currentState = computeCurrentState();

  if (typeof window === 'undefined') return;

  const mqMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onSignalChange = () => {
    notifyListeners(computeCurrentState());
  };
  mqMotion?.addEventListener?.('change', onSignalChange);

  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  conn?.addEventListener?.('change', onSignalChange);
}

export function getRenderingState() {
  ensureInitialized();
  return currentState;
}

export function subscribeRenderingTier(listener) {
  ensureInitialized();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Safely downgrade rendering tier (HIGH -> BALANCED -> LITE) with cooldown hysteresis
 * so transient spikes never cause tier oscillation or flicker.
 */
export function requestSafeDowngrade(targetTier) {
  ensureInitialized();
  const now = Date.now();
  if (now - lastDowngradeAt < 8000) return currentState;

  const currentRank = TIER_ORDER[currentState.tier];
  const nextTier =
    targetTier && TIER_ORDER[targetTier] < currentRank
      ? targetTier
      : currentState.tier === RENDERING_TIERS.HIGH
        ? RENDERING_TIERS.BALANCED
        : RENDERING_TIERS.LITE;

  if (TIER_ORDER[nextTier] >= currentRank) return currentState;

  lastDowngradeAt = now;
  downgradedFloor = nextTier;

  // Apply on next idle/animation frame so scroll position & active interaction stay intact
  const apply = () => notifyListeners(computeCurrentState());
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(apply);
  } else {
    apply();
  }
  return currentState;
}

/**
 * Bidirectional safe tier recovery once the device stabilizes (hysteresis cooldown 15s prevents oscillation).
 */
export function requestSafeRecovery() {
  ensureInitialized();
  if (!downgradedFloor) return currentState;
  const now = Date.now();
  if (now - lastDowngradeAt < 15000) return currentState;

  downgradedFloor = null;
  lastDowngradeAt = now;

  const apply = () => notifyListeners(computeCurrentState());
  if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
    window.requestAnimationFrame(apply);
  } else {
    apply();
  }
  return currentState;
}

/**
 * Lightweight passive FPS health monitor (active during scroll bursts, pauses at rest -> 0 offscreen rAF).
 * Supports BOTH safe downgrade (< 24 FPS × 3 consecutive windows after 3.5s grace) AND
 * automatic recovery back to hardware baseline (>= 48 FPS × 3 consecutive windows after 15s cooldown).
 */
export function startFpsHealthMonitor() {
  ensureInitialized();
  if (typeof window === 'undefined' || fpsMonitorStop) return fpsMonitorStop || (() => {});
  if (currentState.reducedMotion) {
    return () => {};
  }

  let rafId = 0;
  let idleTimer = 0;
  const monitorStartedAt = performance.now();
  let windowStart = monitorStartedAt;
  let frameCount = 0;
  let consecutiveLowWindows = 0;
  let consecutiveHealthyWindows = 0;
  let stopped = false;

  const pauseLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    frameCount = 0;
    consecutiveLowWindows = 0;
    consecutiveHealthyWindows = 0;
  };

  const canMonitor = () =>
    !stopped &&
    !document.hidden &&
    !currentState?.reducedMotion &&
    (currentState?.tier === RENDERING_TIERS.HIGH || Boolean(downgradedFloor));

  const tick = (now) => {
    rafId = 0;
    if (!canMonitor()) {
      pauseLoop();
      return;
    }

    // Ignore initial 3.5s chunk hydration window so normal page startup never causes a false downgrade
    if (now - monitorStartedAt < 3500) {
      windowStart = now;
      frameCount = 0;
      rafId = window.requestAnimationFrame(tick);
      return;
    }

    frameCount += 1;
    const elapsed = now - windowStart;
    if (elapsed >= 1500) {
      const fps = (frameCount * 1000) / elapsed;
      if (currentState?.tier === RENDERING_TIERS.HIGH && fps < 24) {
        consecutiveLowWindows += 1;
        consecutiveHealthyWindows = 0;
        if (consecutiveLowWindows >= 3) {
          consecutiveLowWindows = 0;
          requestSafeDowngrade(RENDERING_TIERS.BALANCED);
        }
      } else if (downgradedFloor && fps >= 48) {
        consecutiveHealthyWindows += 1;
        consecutiveLowWindows = 0;
        if (consecutiveHealthyWindows >= 3) {
          consecutiveHealthyWindows = 0;
          requestSafeRecovery();
        }
      } else {
        consecutiveLowWindows = 0;
        consecutiveHealthyWindows = 0;
      }
      windowStart = now;
      frameCount = 0;
    }
    rafId = window.requestAnimationFrame(tick);
  };

  const kickActivityWindow = () => {
    if (!canMonitor()) return;
    if (!rafId) {
      windowStart = performance.now();
      frameCount = 0;
      rafId = window.requestAnimationFrame(tick);
    }
    if (idleTimer) window.clearTimeout(idleTimer);
    idleTimer = window.setTimeout(() => {
      idleTimer = 0;
      pauseLoop();
    }, 3500);
  };

  const onVisibility = () => {
    if (stopped) return;
    if (document.hidden) {
      if (idleTimer) {
        window.clearTimeout(idleTimer);
        idleTimer = 0;
      }
      pauseLoop();
    }
  };

  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener('scroll', kickActivityWindow, { passive: true });
  window.addEventListener('wheel', kickActivityWindow, { passive: true });
  window.addEventListener('touchmove', kickActivityWindow, { passive: true });

  const stop = () => {
    if (stopped) return;
    stopped = true;
    if (idleTimer) {
      window.clearTimeout(idleTimer);
      idleTimer = 0;
    }
    pauseLoop();
    document.removeEventListener('visibilitychange', onVisibility);
    window.removeEventListener('scroll', kickActivityWindow);
    window.removeEventListener('wheel', kickActivityWindow);
    window.removeEventListener('touchmove', kickActivityWindow);
    fpsMonitorStop = null;
  };

  fpsMonitorStop = stop;
  return stop;
}

export function useRenderingTier() {
  const [state, setState] = useState(() => getRenderingState());

  useEffect(() => {
    setState(getRenderingState());
    return subscribeRenderingTier(setState);
  }, []);

  return state;
}
