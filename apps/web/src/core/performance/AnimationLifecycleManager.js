import { getRenderingState } from './AdaptiveRenderingEngine.js';

/**
 * Purges GSAP tweens, timelines, and ScrollTriggers whose DOM targets are no longer
 * connected to the document after an SPA route transition. Prevents detached DOM subtrees
 * (`ku.target` retainers) from accumulating across repeated navigation cycles.
 */
export async function cleanupDetachedRouteAnimations() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  try {
    const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
      import('gsap'),
      import('gsap/ScrollTrigger'),
    ]);

    const triggers = ScrollTrigger?.getAll?.() || [];
    for (const st of triggers) {
      const trig = st?.trigger;
      const pin = st?.pin;
      const trigDetached = trig instanceof Element && !trig.isConnected;
      const pinDetached = pin instanceof Element && !pin.isConnected;
      if (trigDetached || pinDetached) {
        st.kill(true);
      }
    }

    const children = gsap?.globalTimeline?.getChildren?.(true, true, true) || [];
    for (const anim of children) {
      if (typeof anim.targets === 'function') {
        const targets = anim.targets();
        if (!targets.length) continue;
        let hasElement = false;
        let allDetached = true;
        for (const t of targets) {
          if (t instanceof Element) {
            hasElement = true;
            if (t.isConnected) {
              allDetached = false;
              break;
            }
          }
        }
        if (hasElement && allDetached) {
          anim.kill();
        }
      } else if (typeof anim.getChildren === 'function') {
        // Timeline with zero live children after tween sweep -> kill cleanly
        if (anim.getChildren(true, true, false).length === 0) {
          anim.kill();
        }
      }
    }

    ScrollTrigger?.clearScrollMemory?.();
  } catch {
    // Ignore if GSAP has not been loaded on lightweight routes
  }
}

/**
 * Tracks active WebGL contexts globally across the SPA to prevent GPU exhaustion
 * and browser context eviction on low-end laptops/tablets.
 */
const activeWebGLSlots = new Set();

export function getMaxConcurrentWebGLContexts() {
  const { canUseWebGL, tier } = getRenderingState();
  if (!canUseWebGL) return 0;
  return tier === 'HIGH' ? 2 : 0;
}

export function acquireWebGLSlot(ownerId) {
  if (!ownerId) return false;
  if (activeWebGLSlots.has(ownerId)) return true;
  const limit = getMaxConcurrentWebGLContexts();
  if (limit <= 0 || activeWebGLSlots.size >= limit) return false;
  activeWebGLSlots.add(ownerId);
  return true;
}

export function releaseWebGLSlot(ownerId) {
  if (!ownerId) return;
  activeWebGLSlots.delete(ownerId);
}

export function getActiveWebGLCount() {
  return activeWebGLSlots.size;
}

export function clearAllWebGLSlotsForTest() {
  activeWebGLSlots.clear();
}

/**
 * Viewport-aware & visibility-aware requestAnimationFrame controller.
 *
 * Guarantees:
 * - Truly cancels `requestAnimationFrame` when element leaves viewport OR tab is hidden
 *   (0 offscreen rAF callbacks/sec — never schedules empty no-op frames).
 * - Automatically resumes cleanly when element re-enters viewport and tab becomes visible.
 * - Supports adaptive FPS throttling (e.g. 30 FPS on BALANCED tier, 60 FPS on HIGH tier).
 * - Cleans up IntersectionObserver, visibilitychange listener, and pending rAF on destroy().
 */
export function createManagedRafLoop({
  targetEl = null,
  onFrame,
  getFpsLimit = () => getRenderingState().canvasTargetFps || 60,
  rootMargin = '120px 0px',
  threshold = 0.01,
  enabled = true,
  onPause = null,
  onResume = null,
}) {
  if (typeof window === 'undefined' || typeof onFrame !== 'function') {
    return {
      start() {},
      pause() {},
      setEnabled() {},
      isRunning: () => false,
      destroy() {},
    };
  }

  let rafId = 0;
  let destroyed = false;
  let isEnabled = Boolean(enabled);
  let inViewport = !targetEl || typeof IntersectionObserver === 'undefined';
  let tabVisible = typeof document === 'undefined' ? true : !document.hidden;
  let lastFrameTs = 0;
  let lastRenderTs = 0;

  const stopLoop = () => {
    if (rafId) {
      window.cancelAnimationFrame(rafId);
      rafId = 0;
      onPause?.();
    }
  };

  const shouldRun = () => {
    if (destroyed || !isEnabled || !inViewport || !tabVisible) return false;
    const fpsLimit = Number(getFpsLimit());
    return Number.isFinite(fpsLimit) && fpsLimit > 0;
  };

  const tick = (now) => {
    rafId = 0;
    if (!shouldRun()) {
      onPause?.();
      return;
    }

    const fpsLimit = Number(getFpsLimit());
    const minInterval = fpsLimit >= 58 ? 0 : 1000 / Math.max(1, fpsLimit);

    if (minInterval === 0 || lastRenderTs === 0 || now - lastRenderTs >= minInterval - 1.5) {
      const dt = lastFrameTs > 0 ? Math.min(0.05, (now - lastFrameTs) / 1000) : 1 / 60;
      lastFrameTs = now;
      lastRenderTs = now;
      onFrame(now, dt);
    }

    if (shouldRun()) {
      rafId = window.requestAnimationFrame(tick);
    }
  };

  const sync = () => {
    if (shouldRun()) {
      if (!rafId) {
        lastFrameTs = performance.now();
        lastRenderTs = 0;
        onResume?.();
        rafId = window.requestAnimationFrame(tick);
      }
    } else {
      stopLoop();
    }
  };

  const onVisibilityChange = () => {
    tabVisible = !document.hidden;
    sync();
  };

  document.addEventListener('visibilitychange', onVisibilityChange);

  let io = null;
  if (targetEl && typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      (entries) => {
        inViewport = entries.some((entry) => entry.isIntersecting);
        sync();
      },
      { rootMargin, threshold }
    );
    io.observe(targetEl);
  } else {
    sync();
  }

  return {
    start() {
      isEnabled = true;
      sync();
    },
    pause() {
      isEnabled = false;
      stopLoop();
    },
    setEnabled(next) {
      isEnabled = Boolean(next);
      sync();
    },
    isRunning: () => Boolean(rafId),
    destroy() {
      if (destroyed) return;
      destroyed = true;
      stopLoop();
      document.removeEventListener('visibilitychange', onVisibilityChange);
      io?.disconnect();
      io = null;
    },
  };
}
