import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  reassessWebGLCapability,
  useRenderingTier,
} from './AdaptiveRenderingEngine.js';

/**
 * WEB-PERF-09 — Shared Universal Renderer Contract
 *
 * Separates:
 *   A. Effect Definition & Choreography (renderer-independent)
 *   B. Animation Timeline Progress (preserved across failover via progress snapshots)
 *   C. Renderer Capability (WebGL -> Canvas 2D -> CSS GPU -> SVG)
 *   D. Runtime Quality Budget (`computeOptimalCanvasSize` + `canvasTargetFps`)
 *   E. Accessibility Preference (ONLY `prefers-reduced-motion` enters `STATIC`)
 *
 * WebGL is an optional acceleration backend, NEVER a gate for whether a user
 * experiences a designed visual effect.
 */
export const RENDERER_KINDS = Object.freeze({
  WEBGL: 'webgl',
  CANVAS_2D: 'canvas2d',
  CSS_GPU: 'css-gpu',
  SVG: 'svg',
  STATIC: 'static',
});

export const DEFAULT_RENDERER_ORDER = Object.freeze([
  RENDERER_KINDS.WEBGL,
  RENDERER_KINDS.CANVAS_2D,
  RENDERER_KINDS.CSS_GPU,
]);

export function resolveUniversalRenderer({
  preferredOrder = DEFAULT_RENDERER_ORDER,
  canUseWebGL = false,
  canUseAtmosphericCanvas = true,
  reducedMotion = false,
  contextLost = false,
  forcedFallback = false,
} = {}) {
  if (reducedMotion) {
    return Object.freeze({
      kind: RENDERER_KINDS.STATIC,
      isFallback: true,
      reason: 'prefers-reduced-motion',
    });
  }

  const order = Array.isArray(preferredOrder) && preferredOrder.length > 0
    ? preferredOrder
    : DEFAULT_RENDERER_ORDER;

  const webglEligible = Boolean(canUseWebGL) && !contextLost && !forcedFallback;

  for (let i = 0; i < order.length; i += 1) {
    const candidate = order[i];
    if (candidate === RENDERER_KINDS.WEBGL && !webglEligible) {
      continue;
    }
    if (candidate === RENDERER_KINDS.CANVAS_2D && !canUseAtmosphericCanvas) {
      continue;
    }
    return Object.freeze({
      kind: candidate,
      isFallback: i > 0,
      reason:
        i === 0
          ? 'primary'
          : contextLost
            ? 'webgl-context-lost'
            : forcedFallback
              ? 'webgl-creation-failed'
              : 'webgl-unavailable',
    });
  }

  return Object.freeze({
    kind: RENDERER_KINDS.CSS_GPU,
    isFallback: true,
    reason: 'universal-css-fallback',
  });
}

/**
 * Hysteresis-protected renderer failover controller.
 * - Saves live animation state snapshot before switching renderers so timeline NEVER resets.
 * - Enforces cooldown before allowing recovery back to WebGL so rapid context flaps NEVER flicker.
 * - Guarantees at most ONE renderer kind is active at any instant.
 */
export function createRendererFailoverController({
  ownerId = 'universal-effect',
  preferredOrder = DEFAULT_RENDERER_ORDER,
  cooldownMs = 12000,
  nowFn = () => Date.now(),
  onChange = null,
} = {}) {
  let contextLost = false;
  let forcedFallback = false;
  let lastFailoverAt = 0;
  let savedProgress = null;

  const resolve = (capabilities = {}) =>
    resolveUniversalRenderer({
      preferredOrder,
      canUseWebGL: capabilities.canUseWebGL,
      canUseAtmosphericCanvas: capabilities.canUseAtmosphericCanvas !== false,
      reducedMotion: Boolean(capabilities.reducedMotion),
      contextLost,
      forcedFallback,
    });

  const saveProgress = (snapshot) => {
    if (snapshot && typeof snapshot === 'object') {
      savedProgress = { ...snapshot, savedAt: nowFn() };
    }
  };

  const getSavedProgress = () => savedProgress;

  const reportContextLost = (snapshot = null, capabilities = {}) => {
    if (snapshot) saveProgress(snapshot);
    contextLost = true;
    lastFailoverAt = nowFn();
    const next = resolve(capabilities);
    onChange?.(next, savedProgress, ownerId);
    return next;
  };

  const reportCreationFailed = (snapshot = null, capabilities = {}) => {
    if (snapshot) saveProgress(snapshot);
    forcedFallback = true;
    lastFailoverAt = nowFn();
    const next = resolve(capabilities);
    onChange?.(next, savedProgress, ownerId);
    return next;
  };

  const tryRecoverPrimary = (capabilities = {}) => {
    if (!contextLost && !forcedFallback) {
      return resolve(capabilities);
    }
    const elapsed = nowFn() - lastFailoverAt;
    if (elapsed < cooldownMs) {
      return resolve(capabilities);
    }
    contextLost = false;
    forcedFallback = false;
    const next = resolve(capabilities);
    onChange?.(next, savedProgress, ownerId);
    return next;
  };

  return {
    ownerId,
    resolve,
    saveProgress,
    getSavedProgress,
    reportContextLost,
    reportCreationFailed,
    tryRecoverPrimary,
    isDegraded: () => contextLost || forcedFallback,
  };
}

/**
 * React hook binding `useRenderingTier()` to `createRendererFailoverController()`.
 * Returns `{ rendererKind, isFallback, reason, savedProgressRef, reportFailover, reportRestored }`.
 */
export function useUniversalRenderer({
  ownerId = 'universal-effect',
  preferredOrder = DEFAULT_RENDERER_ORDER,
  cooldownMs = 12000,
} = {}) {
  const renderingTier = useRenderingTier();
  const savedProgressRef = useRef(null);
  const [failoverState, setFailoverState] = useState({
    contextLost: false,
    forcedFallback: false,
    lastFailoverAt: 0,
  });

  const resolved = useMemo(
    () =>
      resolveUniversalRenderer({
        preferredOrder,
        canUseWebGL: renderingTier.canUseWebGL,
        canUseAtmosphericCanvas: renderingTier.canUseAtmosphericCanvas,
        reducedMotion: renderingTier.reducedMotion,
        contextLost: failoverState.contextLost,
        forcedFallback: failoverState.forcedFallback,
      }),
    [
      preferredOrder,
      renderingTier.canUseWebGL,
      renderingTier.canUseAtmosphericCanvas,
      renderingTier.reducedMotion,
      failoverState.contextLost,
      failoverState.forcedFallback,
    ]
  );

  const reportFailover = useCallback((reason = 'context-lost', snapshot = null) => {
    if (snapshot && typeof snapshot === 'object') {
      savedProgressRef.current = { ...snapshot, savedAt: Date.now() };
    }
    setFailoverState({
      contextLost: reason === 'context-lost',
      forcedFallback: reason !== 'context-lost',
      lastFailoverAt: Date.now(),
    });
  }, []);

  const reportRestored = useCallback(() => {
    setFailoverState((prev) => {
      if (!prev.contextLost && !prev.forcedFallback) return prev;
      if (Date.now() - prev.lastFailoverAt < cooldownMs) return prev;
      reassessWebGLCapability();
      return { contextLost: false, forcedFallback: false, lastFailoverAt: prev.lastFailoverAt };
    });
  }, [cooldownMs]);

  // Listen to visibility return to gently allow reassessment after cooldown
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const onVis = () => {
      if (!document.hidden) {
        reportRestored();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [reportRestored]);

  return {
    ownerId,
    rendererKind: resolved.kind,
    isFallback: resolved.isFallback,
    reason: resolved.reason,
    renderingTier,
    savedProgressRef,
    reportFailover,
    reportRestored,
  };
}
