import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getLenis } from '../utils/lenisManager';

const COMPACT_ENTER_Y = 40;
const COMPACT_EXIT_Y = 12;
const HIDE_THRESHOLD_Y = 200;
const DOWN_DELTA_MIN = 6;
const UP_DELTA_MIN = -4;

function readCurrentScrollY() {
  if (typeof window === 'undefined') return 0;
  const lenis = getLenis();
  if (lenis && typeof lenis.scroll === 'number' && Number.isFinite(lenis.scroll)) {
    return Math.max(0, lenis.scroll);
  }
  return Math.max(0, window.scrollY || document.documentElement.scrollTop || 0);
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
 * Shared Da Nang-style Smart Navbar scroll hook for Homepage & Destination Pages:
 * - At top: full height, visible.
 * - Scroll down (> 200px): smoothly hides Navbar upward (translateY(-100%)).
 * - Scroll up: immediately reveals Navbar in compact height; restores full height at top.
 * - Compatible with Lenis, ResizeObserver, and route transitions.
 */
export function useNavbarScroll({ pauseHide = false } = {}) {
  const location = useLocation();
  const [isScrolled, setIsScrolled] = useState(() => readCurrentScrollY() > COMPACT_ENTER_Y);
  const [isHidden, setIsHidden] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(() => computeProgress(readCurrentScrollY()));

  const lastYRef = useRef(0);
  const suppressHideUntilRef = useRef(0);
  const pauseHideRef = useRef(pauseHide);
  pauseHideRef.current = pauseHide;

  const suppressAutoHide = useCallback((durationMs = 1400) => {
    suppressHideUntilRef.current = Date.now() + durationMs;
    setIsHidden(false);
  }, []);

  useEffect(() => {
    if (pauseHide) {
      setIsHidden(false);
    }
  }, [pauseHide]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let rafId = 0;
    lastYRef.current = readCurrentScrollY();
    setIsHidden(false);

    const syncScrollState = (updateDirection = true) => {
      rafId = 0;
      const currentY = readCurrentScrollY();
      const delta = currentY - lastYRef.current;
      const nextProgress = computeProgress(currentY);

      setIsScrolled((prev) => {
        if (currentY > COMPACT_ENTER_Y) return true;
        if (currentY <= COMPACT_EXIT_Y) return false;
        return prev;
      });

      if (
        currentY <= HIDE_THRESHOLD_Y ||
        pauseHideRef.current ||
        Date.now() < suppressHideUntilRef.current
      ) {
        setIsHidden(false);
      } else if (updateDirection) {
        if (delta >= DOWN_DELTA_MIN) {
          setIsHidden(true);
        } else if (delta <= UP_DELTA_MIN) {
          setIsHidden(false);
        }
      }

      lastYRef.current = currentY;
      setScrollProgress((prev) => (Math.abs(prev - nextProgress) < 0.05 ? prev : nextProgress));
    };

    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => syncScrollState(true));
    };

    const onLayoutChange = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => syncScrollState(false));
    };

    syncScrollState(false);
    const routeSettleTimer = window.setTimeout(() => syncScrollState(false), 120);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onLayoutChange, { passive: true });

    let resizeObserver = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(onLayoutChange);
      if (document.documentElement) resizeObserver.observe(document.documentElement);
      if (document.body) resizeObserver.observe(document.body);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.clearTimeout(routeSettleTimer);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onLayoutChange);
      if (resizeObserver) resizeObserver.disconnect();
    };
  }, [location.pathname, location.search]);

  return { isScrolled, isHidden, scrollProgress, suppressAutoHide };
}

export default useNavbarScroll;
