import { useEffect, useState } from 'react';

/**
 * WEB-PERF-10 — Shared Universal Touch & Input Interaction Contract
 *
 * Principles:
 * - ONE WEBSITE · ALL INPUT METHODS (Mouse, Trackpad, Touch, Stylus, Keyboard, Hybrid).
 * - NEVER infers mouse/touch capability from `window.innerWidth`.
 * - Single shared passive window listener tracks real-time hybrid switching
 *   (e.g., touchscreen laptop Mouse -> Touch, Tablet Touch -> Bluetooth Keyboard/Mouse)
 *   WITHOUT resetting active animations or unmounting components.
 * - Strictly prevents sticky hover, scroll hijacking, double-tap traps, and offscreen rAF.
 */
export const INPUT_MODES = Object.freeze({
  MOUSE: 'mouse',
  TOUCH: 'touch',
  PEN: 'pen',
  KEYBOARD: 'keyboard',
});

let currentInputState = null;
const listeners = new Set();
let globalListenersBound = false;

export function detectInputCapabilities() {
  if (typeof window === 'undefined') {
    return {
      hasFinePointer: true,
      hasCoarsePointer: false,
      canHover: true,
      isHybridCapable: false,
      reducedMotion: false,
      activeInputMode: INPUT_MODES.MOUSE,
      seenModes: [INPUT_MODES.MOUSE],
      modeSwitchCount: 0,
    };
  }

  const mm = (q) => Boolean(window.matchMedia?.(q)?.matches);
  const hasFinePointer = mm('(any-pointer: fine)') || mm('(pointer: fine)');
  const hasCoarsePointer = mm('(any-pointer: coarse)') || mm('(pointer: coarse)') || (navigator.maxTouchPoints || 0) > 0;
  const canHover = mm('(hover: hover)') || mm('(any-hover: hover)');
  const reducedMotion = mm('(prefers-reduced-motion: reduce)');
  const isHybridCapable = hasFinePointer && hasCoarsePointer;
  const initialMode =
    hasFinePointer && !mm('(pointer: coarse)')
      ? INPUT_MODES.MOUSE
      : hasCoarsePointer
        ? INPUT_MODES.TOUCH
        : INPUT_MODES.MOUSE;

  return {
    hasFinePointer,
    hasCoarsePointer,
    canHover,
    isHybridCapable,
    reducedMotion,
    activeInputMode: initialMode,
    seenModes: [initialMode],
    modeSwitchCount: 0,
  };
}

function notifyInputListeners(nextState) {
  currentInputState = Object.freeze({ ...nextState });
  for (const fn of listeners) {
    try {
      fn(currentInputState);
    } catch {
      // Never allow one subscriber to break shared input notifications
    }
  }
}

export function reportInputMode(nextMode) {
  if (!Object.values(INPUT_MODES).includes(nextMode)) return getUniversalInputState();
  const prev = getUniversalInputState();
  if (prev.activeInputMode === nextMode) return prev;
  const seenModes = prev.seenModes.includes(nextMode)
    ? prev.seenModes
    : [...prev.seenModes, nextMode];
  const isHybridCapable =
    prev.isHybridCapable ||
    (seenModes.includes(INPUT_MODES.TOUCH) &&
      (seenModes.includes(INPUT_MODES.MOUSE) || seenModes.includes(INPUT_MODES.KEYBOARD)));

  notifyInputListeners({
    ...prev,
    isHybridCapable,
    activeInputMode: nextMode,
    seenModes,
    modeSwitchCount: prev.modeSwitchCount + 1,
  });
  return currentInputState;
}

function ensureGlobalInputListeners() {
  if (globalListenersBound || typeof window === 'undefined') return;
  globalListenersBound = true;

  const onPointerDown = (e) => {
    const pt = e.pointerType;
    if (pt === 'touch') reportInputMode(INPUT_MODES.TOUCH);
    else if (pt === 'pen') reportInputMode(INPUT_MODES.PEN);
    else if (pt === 'mouse') reportInputMode(INPUT_MODES.MOUSE);
  };

  const onPointerMove = (e) => {
    if (e.pointerType === 'mouse' && currentInputState?.activeInputMode !== INPUT_MODES.MOUSE) {
      // Only switch to mouse on genuine mouse movement (ignores synthetic touch-emulated 0px moves)
      if (Math.abs(e.movementX || 0) > 0 || Math.abs(e.movementY || 0) > 0) {
        reportInputMode(INPUT_MODES.MOUSE);
      }
    } else if (e.pointerType === 'pen') {
      reportInputMode(INPUT_MODES.PEN);
    }
  };

  const onKeyDown = (e) => {
    if (
      e.key === 'Tab' ||
      e.key === 'ArrowRight' ||
      e.key === 'ArrowLeft' ||
      e.key === 'ArrowUp' ||
      e.key === 'ArrowDown' ||
      e.key === 'Enter' ||
      e.key === ' '
    ) {
      reportInputMode(INPUT_MODES.KEYBOARD);
    }
  };

  const mqReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const onReducedChange = (e) => {
    const prev = getUniversalInputState();
    notifyInputListeners({ ...prev, reducedMotion: Boolean(e.matches) });
  };

  window.addEventListener('pointerdown', onPointerDown, { passive: true, capture: true });
  window.addEventListener('pointermove', onPointerMove, { passive: true, capture: true });
  window.addEventListener('keydown', onKeyDown, { passive: true, capture: true });
  mqReduced?.addEventListener?.('change', onReducedChange);
}

export function getUniversalInputState() {
  if (!currentInputState) {
    currentInputState = Object.freeze(detectInputCapabilities());
  }
  ensureGlobalInputListeners();
  return currentInputState;
}

export function subscribeUniversalInput(callback) {
  if (typeof callback !== 'function') return () => {};
  getUniversalInputState();
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function useUniversalInput() {
  const [state, setState] = useState(() => getUniversalInputState());
  useEffect(() => {
    setState(getUniversalInputState());
    return subscribeUniversalInput(setState);
  }, []);
  return state;
}

export function resetUniversalInputForTest() {
  currentInputState = null;
  listeners.clear();
  globalListenersBound = false;
}

/**
 * Computes normalized pointer coordinates strictly inside an element's rect.
 * Returns { px: 0..1, py: 0..1, nx: -1..1, ny: -1..1 } or null if rect is invalid.
 */
export function getNormalizedPointerCoords(el, clientX, clientY) {
  if (!el || !Number.isFinite(clientX) || !Number.isFinite(clientY)) return null;
  const rect = el.getBoundingClientRect();
  if (!rect.width || !rect.height) return null;
  const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
  return {
    px,
    py,
    nx: (px - 0.5) * 2,
    ny: (py - 0.5) * 2,
    rect,
  };
}

/**
 * Passive scroll-driven + optional touch parallax binder.
 * - Zero offscreen rAF (only schedules 1 rAF per scroll event while element is intersecting).
 * - Automatically settles smoothly back to neutral when scrolling pauses or element leaves.
 * - Respects `prefers-reduced-motion: reduce`.
 */
export function bindScrollDrivenParallax({
  targetEl,
  disabled = false,
  onUpdate,
  onSettle,
  settleDelayMs = 260,
}) {
  if (!targetEl || disabled || typeof window === 'undefined') {
    return () => {};
  }

  let isInView = true;
  let rafId = 0;
  let settleTimer = 0;
  let lastScrollY = window.scrollY;
  let lastTime = performance.now();

  let io = null;
  if (typeof IntersectionObserver !== 'undefined') {
    io = new IntersectionObserver(
      ([entry]) => {
        isInView = Boolean(entry?.isIntersecting);
        if (!isInView) {
          onSettle?.();
        }
      },
      { rootMargin: '80px 0px', threshold: 0 }
    );
    io.observe(targetEl);
  }

  const handleScroll = () => {
    if (!isInView) return;
    if (getUniversalInputState().reducedMotion) return;
    if (rafId) return;

    rafId = window.requestAnimationFrame((now) => {
      rafId = 0;
      const rect = targetEl.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const centerProgress = Math.max(
        -1,
        Math.min(1, ((rect.top + rect.height * 0.5) / vh - 0.5) * 2)
      );
      const dy = window.scrollY - lastScrollY;
      const dt = Math.max(8, now - lastTime);
      const velocity = Math.max(-1, Math.min(1, (dy / dt) * 0.55));
      lastScrollY = window.scrollY;
      lastTime = now;

      onUpdate?.({
        nx: Math.max(-1, Math.min(1, centerProgress * 0.65 + velocity * 0.35)),
        ny: Math.max(-1, Math.min(1, centerProgress * 0.85)),
        velocity,
        progress: (centerProgress + 1) * 0.5,
      });

      if (settleTimer) window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        settleTimer = 0;
        onSettle?.();
      }, settleDelayMs);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });

  return () => {
    window.removeEventListener('scroll', handleScroll);
    io?.disconnect();
    if (rafId) window.cancelAnimationFrame(rafId);
    if (settleTimer) window.clearTimeout(settleTimer);
  };
}
