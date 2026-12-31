import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenis } from '../utils/activeScroll';

const COMPACT_ENTER_Y = 55;
const COMPACT_EXIT_Y = 20;
const HIDE_MIN_Y = 220;
const DOWN_ACCUM_TO_HIDE = 24;
const UP_ACCUM_TO_SHOW = -10;
const MIN_DELTA_JITTER = 6;
const STATE_FLIP_COOLDOWN_MS = 180;

function getHideThresholdY() {
  if (typeof window === 'undefined') return HIDE_MIN_Y;
  return Math.max(HIDE_MIN_Y, Math.round(window.innerHeight * 0.63));
}

export function readCurrentScrollY() {
  if (typeof window === 'undefined') return 0;
  const nativeY = Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
  const lenis = getLenis();
  if (lenis && typeof lenis.scroll === 'number' && Number.isFinite(lenis.scroll)) {
    const lenisY = Math.max(0, lenis.scroll);
    // Guard against stale Lenis scroll right after programmatic route-entry window.scrollTo(0, 0)
    if (nativeY <= 2 && lenisY > 60) {
      return nativeY;
    }
    if (Math.abs(lenisY - nativeY) > 120 && lenis.velocity === 0) {
      return nativeY;
    }
    return lenisY;
  }
  return nativeY;
}

function computeProgress(currentY) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return 0;
  const docEl = document.documentElement;
  const body = document.body;
  const scrollHeight = Math.max(
    docEl ? docEl.scrollHeight : 0,
    body ? body.scrollHeight : 0
  );
  const totalScroll = scrollHeight - window.innerHeight;
  if (totalScroll <= 2) return 0;
  const raw = (currentY / totalScroll) * 100;
  return Math.min(100, Math.max(0, raw));
}

/**
 * Shared Smart Navbar scroll hook for Homepage & Destination Pages:
 * - At top: full height, visible.
 * - Scroll down (> 200px) with sustained downward travel: smoothly hides Navbar upward.
 * - Scroll up with sustained upward travel: immediately reveals Navbar in compact height.
 * - Uses directional accumulation + cooldown hysteresis to eliminate flicker on fast scroll,
 *   reverse scroll, trackpad inertia, and GSAP ScrollTrigger pin/unpin reflows.
 * - Synchronized with both native scroll and Lenis smooth scroll.
 */
export function useNavbarScroll({ pauseHide = false } = {}) {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(() => readCurrentScrollY() > COMPACT_ENTER_Y);
  const [isHidden, setIsHidden] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(() => computeProgress(readCurrentScrollY()));

  const lastYRef = useRef(0);
  const directionAccumRef = useRef(0);
  const lastHiddenFlipAtRef = useRef(0);
  const isHiddenRef = useRef(false);
  const suppressHideUntilRef = useRef(0);
  const pauseHideRef = useRef(pauseHide);
  pauseHideRef.current = pauseHide;

  const syncRootHiddenAttr = useCallback((hidden) => {
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.dataset.navbarHidden = hidden ? 'true' : 'false';
    }
  }, []);

  const setHiddenStable = useCallback((nextHidden, force = false) => {
    if (isHiddenRef.current === nextHidden) return;
    const now = Date.now();
    if (!force && now - lastHiddenFlipAtRef.current < STATE_FLIP_COOLDOWN_MS) {
      return;
    }
    isHiddenRef.current = nextHidden;
    lastHiddenFlipAtRef.current = now;
    syncRootHiddenAttr(nextHidden);
    setIsHidden(nextHidden);
  }, [syncRootHiddenAttr]);

  const suppressAutoHide = useCallback((durationMs = 1400) => {
    suppressHideUntilRef.current = Math.max(
      suppressHideUntilRef.current,
      Date.now() + durationMs
    );
    directionAccumRef.current = 0;
    setHiddenStable(false, true);
  }, [setHiddenStable]);

  useEffect(() => {
    if (pauseHide) {
      directionAccumRef.current = 0;
      setHiddenStable(false, true);
    }
  }, [pauseHide, setHiddenStable]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let rafId = 0;
    let pendingDirectionUpdate = false;
    lastYRef.current = readCurrentScrollY();
    directionAccumRef.current = 0;
    syncRootHiddenAttr(false);
    setHiddenStable(false, true);

    const syncScrollState = (updateDirection = true) => {
      rafId = 0;
      pendingDirectionUpdate = false;

      const currentY = readCurrentScrollY();
      const delta = currentY - lastYRef.current;
      const nextProgress = computeProgress(currentY);

      setIsScrolled((prev) => {
        if (currentY > COMPACT_ENTER_Y) return true;
        if (currentY <= COMPACT_EXIT_Y) return false;
        return prev;
      });

      const isSuppressed =
        currentY <= getHideThresholdY() ||
        pauseHideRef.current ||
        Date.now() < suppressHideUntilRef.current;

      if (isSuppressed) {
        directionAccumRef.current = 0;
        setHiddenStable(false, true);
      } else if (updateDirection && Math.abs(delta) >= MIN_DELTA_JITTER) {
        // Reset accumulator whenever scroll direction reverses
        if (
          (delta > 0 && directionAccumRef.current < 0) ||
          (delta < 0 && directionAccumRef.current > 0)
        ) {
          directionAccumRef.current = 0;
        }
        directionAccumRef.current += delta;

        if (directionAccumRef.current >= DOWN_ACCUM_TO_HIDE) {
          directionAccumRef.current = 0;
          setHiddenStable(true);
        } else if (directionAccumRef.current <= UP_ACCUM_TO_SHOW) {
          directionAccumRef.current = 0;
          setHiddenStable(false);
        }
      }

      lastYRef.current = currentY;
      setScrollProgress((prev) => (Math.abs(prev - nextProgress) < 0.05 ? prev : nextProgress));
    };

    const scheduleSync = (withDirection) => {
      if (withDirection) pendingDirectionUpdate = true;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => syncScrollState(pendingDirectionUpdate));
    };

    const onScroll = () => scheduleSync(true);
    const onLayoutChange = () => scheduleSync(false);

    syncScrollState(false);
    const routeSettleTimer = window.setTimeout(() => syncScrollState(false), 120);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onLayoutChange, { passive: true });

    // Also attach to Lenis scroll events if Lenis is initialized (now or shortly after route mount)
    let boundLenis = null;
    const attachLenis = () => {
      const lenis = getLenis();
      if (lenis && lenis !== boundLenis && typeof lenis.on === 'function') {
        if (boundLenis && typeof boundLenis.off === 'function') {
          boundLenis.off('scroll', onScroll);
        }
        boundLenis = lenis;
        boundLenis.on('scroll', onScroll);
      }
    };
    attachLenis();
    const lenisAttachTimer = window.setTimeout(attachLenis, 250);

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onLayoutChange);
      if (document.documentElement) resizeObserver.observe(document.documentElement);
      if (document.body) resizeObserver.observe(document.body);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(routeSettleTimer);
      window.clearTimeout(lenisAttachTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onLayoutChange);
      if (boundLenis && typeof boundLenis.off === 'function') {
        boundLenis.off('scroll', onScroll);
      }
      if (resizeObserver) resizeObserver.disconnect();
      if (typeof document !== 'undefined' && document.documentElement) {
        delete document.documentElement.dataset.navbarHidden;
      }
    };
  }, [location.pathname, location.search, setHiddenStable, syncRootHiddenAttr]);

  return { isScrolled, isHidden, scrollProgress, suppressAutoHide };
}

export default useNavbarScroll;
