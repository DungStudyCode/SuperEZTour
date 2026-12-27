import { useCallback, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { getLenis } from '../../../../utils/lenisManager';
import { readCurrentScrollY } from '../../../../hooks/useNavbarScroll';

function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function readSectionHash() {
  const hash = window.location.hash.slice(1);
  try {
    return decodeURIComponent(hash).trim();
  } catch {
    return '';
  }
}

function getCompactHeaderOffset() {
  if (typeof window === 'undefined') return 62;
  return document.querySelector('.site-header')?.offsetHeight ?? 0;
}

/**
 * Resolves the stable outer DOM container for a destination section ID:
 * - Prefers `[data-lazy-section="<id>"]` (ViewportLazySection host) because it never
 *   unmounts on Suspense resolution and always wraps GSAP's `.pin-spacer` cleanly.
 * - Falls back to `.pin-spacer` parent or the element itself for non-lazy sections.
 */
function getSectionAnchorElement(sectionId) {
  if (!sectionId || typeof document === 'undefined') return null;
  const escapedId =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(sectionId)
      : sectionId.replace(/["\\]/g, '\\$&');
  const lazyHost =
    document.querySelector(`[data-scene-controller="${escapedId}"]`) ||
    document.querySelector(`[data-lazy-section="${escapedId}"]`);
  if (lazyHost) return lazyHost;

  const el = document.getElementById(sectionId);
  if (!el) return null;
  if (el.parentElement && el.parentElement.classList.contains('pin-spacer')) {
    return el.parentElement;
  }
  return el;
}

const PHU_QUOC_WORLD_HASHES = new Set([
  'north-island',
  'west-coast',
  'east-island',
  'south-island',
  'hon-thom',
  'three-islands',
  'island-taste',
]);

function hasPhuQuocSavedMobileAnchor() {
  if (typeof window === 'undefined' || window.innerWidth > 767) return false;
  if (window.location.pathname !== '/destinations/phu-quoc') return false;
  try {
    const raw = window.sessionStorage.getItem('superez_pq_discovery_v1');
    if (!raw) return false;
    const saved = JSON.parse(raw);
    return Boolean(
      (saved?.scrollAnchor && typeof saved.scrollAnchor.scrollY === 'number' && saved.scrollAnchor.scrollY > 40) ||
      (typeof saved?.lastScrollY === 'number' && saved.lastScrollY > 40)
    );
  } catch {
    return false;
  }
}

export default function DestinationAnchors() {
  const location = useLocation();
  const settleTimersRef = useRef([]);
  const settleObserverRef = useRef(null);
  const settleSceneListenerRef = useRef(null);
  const userInteractedRef = useRef(false);

  const clearSettleTimers = useCallback(() => {
    for (const timerId of settleTimersRef.current) {
      window.clearTimeout(timerId);
    }
    settleTimersRef.current = [];
    if (settleObserverRef.current) {
      settleObserverRef.current.disconnect();
      settleObserverRef.current = null;
    }
    if (settleSceneListenerRef.current && typeof window !== 'undefined') {
      window.removeEventListener('superez:scene-mounted', settleSceneListenerRef.current);
      settleSceneListenerRef.current = null;
    }
  }, []);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const onUserScrollIntent = () => {
      userInteractedRef.current = true;
      clearSettleTimers();
    };
    window.addEventListener('wheel', onUserScrollIntent, { passive: true });
    window.addEventListener('touchstart', onUserScrollIntent, { passive: true });
    window.addEventListener('superez:cancel-anchor-settle', onUserScrollIntent);
    return () => {
      window.removeEventListener('wheel', onUserScrollIntent);
      window.removeEventListener('touchstart', onUserScrollIntent);
      window.removeEventListener('superez:cancel-anchor-settle', onUserScrollIntent);
    };
  }, [clearSettleTimers]);

  useEffect(() => clearSettleTimers, [clearSettleTimers]);

  const scrollToSection = useCallback(
    (id, options = {}) => {
      const { immediate = false } = options;
      if (!id || typeof document === 'undefined') return false;

      const initialAnchor = getSectionAnchorElement(id);
      if (!initialAnchor) return false;

      clearSettleTimers();
      userInteractedRef.current = false;

      if (typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('superez:reveal-destination-sections', {
            detail: { targetId: id },
          })
        );
      }

      const reducedMotion = immediate || isReducedMotionPreferred();

      const performScrollToAnchor = (durationSec, forceImmediate = false) => {
        const anchorEl = getSectionAnchorElement(id);
        if (!anchorEl) return;

        ScrollTrigger.sort();
        ScrollTrigger.refresh();

        const headerOffset = getCompactHeaderOffset();
        const currentY = readCurrentScrollY();
        const targetTop = Math.max(
          0,
          Math.round(anchorEl.getBoundingClientRect().top + currentY - headerOffset)
        );

        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.resize();
          lenis.scrollTo(targetTop, {
            duration: forceImmediate || reducedMotion ? 0 : durationSec,
            immediate: forceImmediate || reducedMotion,
          });
        } else {
          window.scrollTo({
            top: targetTop,
            behavior: forceImmediate || reducedMotion ? 'auto' : 'smooth',
          });
        }
      };

      const checkAndCorrectDrift = (durationSec = 0.45, forceImmediate = false) => {
        if (userInteractedRef.current) return;
        const anchorEl = getSectionAnchorElement(id);
        if (!anchorEl) return;

        ScrollTrigger.sort();
        ScrollTrigger.refresh();
        getLenis()?.resize?.();

        const headerOffset = getCompactHeaderOffset();
        const drift = Math.abs(anchorEl.getBoundingClientRect().top - headerOffset);
        if (drift > 24) {
          performScrollToAnchor(durationSec, forceImmediate);
        }
      };

      performScrollToAnchor(0.95, immediate);

      // Re-align whenever an upstream lazy ViewportSceneController finishes resolving & pinning
      let sceneDebounceId = null;
      const onSceneMounted = () => {
        if (userInteractedRef.current) return;
        if (sceneDebounceId !== null) window.clearTimeout(sceneDebounceId);
        sceneDebounceId = window.setTimeout(() => {
          sceneDebounceId = null;
          checkAndCorrectDrift(immediate ? 0 : 0.35, immediate);
        }, 220);
        settleTimersRef.current.push(sceneDebounceId);
      };
      if (typeof window !== 'undefined') {
        window.addEventListener('superez:scene-mounted', onSceneMounted);
        settleSceneListenerRef.current = onSceneMounted;
      }

      // Watch document height mutations (lazy chunks & GSAP pin-spacers mounting above target)
      if (typeof ResizeObserver !== 'undefined' && document.documentElement) {
        let lastDocHeight = document.documentElement.scrollHeight;
        let debounceId = null;
        const ro = new ResizeObserver(() => {
          if (userInteractedRef.current) {
            ro.disconnect();
            return;
          }
          const nextHeight = document.documentElement.scrollHeight;
          if (Math.abs(nextHeight - lastDocHeight) < 20) return;
          lastDocHeight = nextHeight;
          if (debounceId !== null) window.clearTimeout(debounceId);
          debounceId = window.setTimeout(() => {
            debounceId = null;
            checkAndCorrectDrift(immediate ? 0 : 0.4, immediate);
          }, 160);
          settleTimersRef.current.push(debounceId);
        });
        ro.observe(document.documentElement);
        settleObserverRef.current = ro;
      }

      // Scheduled verification passes + automatic cleanup once layout settles
      const scheduleSettleCheck = (delayMs) => {
        const timerId = window.setTimeout(() => checkAndCorrectDrift(immediate ? 0 : 0.4, immediate), delayMs);
        settleTimersRef.current.push(timerId);
      };
      scheduleSettleCheck(420);
      scheduleSettleCheck(1150);
      scheduleSettleCheck(2100);
      if (immediate) scheduleSettleCheck(3200);

      const cleanupTimer = window.setTimeout(() => {
        if (settleObserverRef.current) {
          settleObserverRef.current.disconnect();
          settleObserverRef.current = null;
        }
        if (settleSceneListenerRef.current && typeof window !== 'undefined') {
          window.removeEventListener('superez:scene-mounted', settleSceneListenerRef.current);
          settleSceneListenerRef.current = null;
        }
      }, immediate ? 4200 : 3000);
      settleTimersRef.current.push(cleanupTimer);

      return true;
    },
    [clearSettleTimers]
  );

  // Deep-link on initial URL #hash + Browser Back/Forward (popstate / hashchange) + Footer sync
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const applyLocationHash = (event) => {
      const rawHash = readSectionHash();
      clearSettleTimers();
      if (!rawHash) {
        // PQ06-01: Do not yank back to top on Phu Quoc Mobile when restoring a saved SC06/SC07 scrollAnchor
        if (event?.type === 'popstate' && hasPhuQuocSavedMobileAnchor()) {
          return;
        }
        const reducedMotion = isReducedMotionPreferred();
        const lenis = getLenis();
        if (lenis && typeof lenis.scrollTo === 'function') {
          lenis.scrollTo(0, {
            duration: reducedMotion ? 0 : 0.85,
            immediate: reducedMotion,
          });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      // PQ06-01: Phu Quoc world overlays manage their own Map Hold scroll; reveal SC05 without locking outer scroll
      if (
        window.location.pathname === '/destinations/phu-quoc' &&
        PHU_QUOC_WORLD_HASHES.has(rawHash)
      ) {
        window.dispatchEvent(
          new CustomEvent('superez:reveal-destination-sections', {
            detail: { targetId: 'island-wonders' },
          })
        );
        return;
      }

      const matched = scrollToSection(rawHash);
      if (!matched) {
        window.history.replaceState(
          window.history.state,
          '',
          `${window.location.pathname}${window.location.search}`
        );
      }
    };

    const initialHash = readSectionHash();
    let initialTimer = null;
    if (initialHash) {
      if (
        window.location.pathname === '/destinations/phu-quoc' &&
        PHU_QUOC_WORLD_HASHES.has(initialHash)
      ) {
        window.dispatchEvent(
          new CustomEvent('superez:reveal-destination-sections', {
            detail: { targetId: 'island-wonders' },
          })
        );
      } else {
        initialTimer = window.setTimeout(() => {
          const matched = scrollToSection(initialHash, { immediate: true });
          if (!matched) {
            window.history.replaceState(
              window.history.state,
              '',
              `${window.location.pathname}${window.location.search}`
            );
          }
        }, 180);
      }
    }

    window.addEventListener('popstate', applyLocationHash);
    window.addEventListener('hashchange', applyLocationHash);

    return () => {
      if (initialTimer !== null) {
        window.clearTimeout(initialTimer);
      }
      window.removeEventListener('popstate', applyLocationHash);
      window.removeEventListener('hashchange', applyLocationHash);
    };
  }, [location.pathname, location.hash, scrollToSection, clearSettleTimers]);

  return null;
}
