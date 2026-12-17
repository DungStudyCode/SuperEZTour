import { useEffect, useState } from 'react';

export const RENDERING_TIERS = Object.freeze({
  HIGH: 'HIGH',
  BALANCED: 'BALANCED',
  LITE: 'LITE',
});

let cachedWebGLCapability = null;

export function probeWebGLCapability() {
  if (cachedWebGLCapability !== null) return cachedWebGLCapability;
  if (typeof document === 'undefined') {
    cachedWebGLCapability = false;
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: true }) ||
      canvas.getContext('experimental-webgl');
    if (!gl) {
      cachedWebGLCapability = false;
      return false;
    }
    const loseExt = gl.getExtension('WEBGL_lose_context');
    loseExt?.loseContext();
    cachedWebGLCapability = true;
    return true;
  } catch {
    cachedWebGLCapability = false;
    return false;
  }
}

export function resetWebGLCapabilityCacheForTest() {
  cachedWebGLCapability = null;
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
    (cores !== null ? cores >= 6 : false) &&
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
  // 2D atmospheric canvas allowed on HIGH (60fps) and BALANCED (30fps) when reducedMotion OFF
  const canUseAtmosphericCanvas = (isHigh || isBalanced) && !reducedMotion;
  const canvasTargetFps = !canUseAtmosphericCanvas ? 0 : isHigh ? 60 : 30;
  const maxDpr = isHigh ? 1.5 : isBalanced ? 1.25 : 1;
  const particleDensity = reducedMotion || isLite ? 0 : isHigh ? 1 : 0.55;
  const useSmoothScroll = !reducedMotion && !isLite;
  const allowLookaheadPreload = !saveData && !isSlowNetwork;

  return Object.freeze({
    tier,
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
 * Lightweight passive FPS health monitor (only active while on HIGH tier, tab visible,
 * and during active interaction/scroll bursts — automatically pauses when idle so 0 rAFs run at rest).
 * Requires sustained < 32 FPS across 2 consecutive 1.5s windows before downgrading to BALANCED.
 */
export function startFpsHealthMonitor() {
  ensureInitialized();
  if (typeof window === 'undefined' || fpsMonitorStop) return fpsMonitorStop || (() => {});
  if (currentState.tier !== RENDERING_TIERS.HIGH || currentState.reducedMotion) {
    return () => {};
  }

  let rafId = 0;
  let idleTimer = 0;
  let windowStart = performance.now();
  let frameCount = 0;
  let consecutiveLowWindows = 0;
  let stopped = false;

  const pauseLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    }
    frameCount = 0;
    consecutiveLowWindows = 0;
  };

  const tick = (now) => {
    rafId = 0;
    if (stopped || document.hidden || currentState?.tier !== RENDERING_TIERS.HIGH) {
      pauseLoop();
      return;
    }

    frameCount += 1;
    const elapsed = now - windowStart;
    if (elapsed >= 1500) {
      const fps = (frameCount * 1000) / elapsed;
      if (fps < 32) {
        consecutiveLowWindows += 1;
        if (consecutiveLowWindows >= 2) {
          requestSafeDowngrade(RENDERING_TIERS.BALANCED);
          stop();
          return;
        }
      } else {
        consecutiveLowWindows = 0;
      }
      windowStart = now;
      frameCount = 0;
    }
    rafId = window.requestAnimationFrame(tick);
  };

  const kickActivityWindow = () => {
    if (stopped || document.hidden || currentState?.tier !== RENDERING_TIERS.HIGH) return;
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
