import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import SectionErrorBoundary from './SectionErrorBoundary';
import { preloadScene } from './ProgressiveScenePreloader';
import { useRenderingTier } from './AdaptiveRenderingEngine';

export const SCENE_LIFECYCLE = Object.freeze({
  DORMANT: 'DORMANT',
  LOOKAHEAD: 'LOOKAHEAD',
  ACTIVE: 'ACTIVE',
});

function MountNotifier({ id, onResolved }) {
  useEffect(() => {
    onResolved?.(id);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('superez:scene-mounted', { detail: { id } }));
    }
  }, [id, onResolved]);
  return null;
}

function shouldActivateForTargetId(id, targetId, sceneOrder = null) {
  if (!targetId) return true; // Broad reveal (e.g., POP scroll restoration)
  const cleanTarget = String(targetId).replace(/^#/, '');
  if (!cleanTarget) return true;
  if (id && cleanTarget === id) return true;
  if (Array.isArray(sceneOrder) && id) {
    const myIdx = sceneOrder.indexOf(id);
    const targetIdx = sceneOrder.indexOf(cleanTarget);
    if (myIdx !== -1 && targetIdx !== -1) {
      // Mount all upstream scenes up to and including target so GSAP pin geometry above target is exact,
      // while keeping downstream scenes below target DORMANT!
      return myIdx <= targetIdx;
    }
  }
  return false;
}

/**
 * Shared Progressive Scene Controller (`ACTIVE` / `LOOKAHEAD` / `DORMANT`).
 *
 * Scroll Geometry Protection guarantees:
 * - Strictly separates LOOKAHEAD (chunk + cover prefetch only) from ACTIVE (React mount).
 * - Preserves stable outer host (`data-scene-controller` + `data-lazy-section`) across Suspense
 *   resolution and GSAP `.pin-spacer` wrapping so DestinationHeader anchors & scroll spy never drift.
 * - Never unmounts a mounted/pinned scene; instead transitions `data-scene-lifecycle` back to
 *   `DORMANT` when scrolled far away so child `createManagedRafLoop` canvases pause (`0/sec` rAF).
 * - Deep-link safe: mounts upstream scenes up to `window.location.hash` / `detail.targetId` and
 *   invokes `onMount` strictly AFTER the lazy Suspense boundary resolves.
 */
export default function ViewportSceneController({
  id,
  minHeight = '70vh',
  mobileMinHeight = null,
  reducedMotionMinHeight = null,
  background = '#061426',
  tone = 'dark',
  lookaheadMargin = '1400px 0px',
  mountMargin = '550px 0px',
  preloadChunk = null,
  preloadImages = [],
  sceneOrder = null,
  className = '',
  onLifecycleChange = null,
  onMount = null,
  children,
}) {
  const hostRef = useRef(null);
  const renderingTier = useRenderingTier();

  const initialMatchesHash = () => {
    if (typeof window === 'undefined' || !window.location.hash) return false;
    return shouldActivateForTargetId(id, window.location.hash, sceneOrder);
  };

  const [lifecycle, setLifecycle] = useState(() =>
    initialMatchesHash() ? SCENE_LIFECYCLE.ACTIVE : SCENE_LIFECYCLE.DORMANT
  );
  const [hasMounted, setHasMounted] = useState(() => initialMatchesHash());

  const resolvedMinHeight = useMemo(() => {
    if (renderingTier.reducedMotion && reducedMotionMinHeight) {
      return reducedMotionMinHeight;
    }
    if (typeof window !== 'undefined' && window.innerWidth < 768 && mobileMinHeight) {
      return mobileMinHeight;
    }
    return minHeight;
  }, [renderingTier.reducedMotion, reducedMotionMinHeight, mobileMinHeight, minHeight]);

  useEffect(() => {
    onLifecycleChange?.(lifecycle, id);
  }, [lifecycle, id, onLifecycleChange]);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof window === 'undefined') return undefined;

    const activateForHash = () => {
      if (window.location.hash && shouldActivateForTargetId(id, window.location.hash, sceneOrder)) {
        setHasMounted(true);
        setLifecycle(SCENE_LIFECYCLE.ACTIVE);
      }
    };

    const onRevealEvent = (event) => {
      const targetId = event?.detail?.targetId || null;
      if (shouldActivateForTargetId(id, targetId, sceneOrder)) {
        setHasMounted(true);
        setLifecycle(SCENE_LIFECYCLE.ACTIVE);
      }
    };

    window.addEventListener('hashchange', activateForHash);
    window.addEventListener('superez:reveal-destination-sections', onRevealEvent);

    if (typeof IntersectionObserver === 'undefined') {
      setHasMounted(true);
      setLifecycle(SCENE_LIFECYCLE.ACTIVE);
      return () => {
        window.removeEventListener('hashchange', activateForHash);
        window.removeEventListener('superez:reveal-destination-sections', onRevealEvent);
      };
    }

    let lookaheadObserver = null;
    let mountObserver = null;

    const rafId = window.requestAnimationFrame(() => {
      // 1. Lookahead observer: preload ONLY (never mounts React component)
      if (!hasMounted && (preloadChunk || preloadImages.length > 0)) {
        lookaheadObserver = new IntersectionObserver(
          (entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
              setLifecycle((prev) =>
                prev === SCENE_LIFECYCLE.DORMANT ? SCENE_LIFECYCLE.LOOKAHEAD : prev
              );
              preloadScene({
                id: id || 'scene',
                chunkLoader: preloadChunk,
                images: preloadImages,
              });
              lookaheadObserver?.disconnect();
            }
          },
          { rootMargin: lookaheadMargin, threshold: 0 }
        );
        lookaheadObserver.observe(el);
      }

      // 2. Active/Mount observer: mounts on proximity & toggles ACTIVE vs DORMANT without unmounting
      mountObserver = new IntersectionObserver(
        (entries) => {
          const isNear = entries.some((entry) => entry.isIntersecting);
          if (isNear) {
            setHasMounted(true);
            setLifecycle(SCENE_LIFECYCLE.ACTIVE);
          } else {
            setLifecycle((prev) =>
              prev === SCENE_LIFECYCLE.ACTIVE ? SCENE_LIFECYCLE.DORMANT : prev
            );
          }
        },
        { rootMargin: mountMargin, threshold: 0 }
      );
      mountObserver.observe(el);
    });

    return () => {
      window.cancelAnimationFrame(rafId);
      lookaheadObserver?.disconnect();
      mountObserver?.disconnect();
      window.removeEventListener('hashchange', activateForHash);
      window.removeEventListener('superez:reveal-destination-sections', onRevealEvent);
    };
  }, [id, hasMounted, lookaheadMargin, mountMargin, preloadChunk, preloadImages, sceneOrder]);

  const placeholder = (
    <div
      id={id}
      className={className}
      style={{ minHeight: resolvedMinHeight, background }}
      data-scene-state={lifecycle}
      aria-busy="true"
    />
  );

  const renderedChildren =
    typeof children === 'function'
      ? children({ lifecycle, isActive: lifecycle === SCENE_LIFECYCLE.ACTIVE })
      : children;

  return (
    <div
      ref={hostRef}
      data-scene-controller={id || undefined}
      data-lazy-section={id || undefined}
      data-scene-lifecycle={lifecycle}
    >
      {hasMounted ? (
        <SectionErrorBoundary id={id} minHeight={resolvedMinHeight} tone={tone}>
          <Suspense fallback={placeholder}>
            {renderedChildren}
            {onMount ? <MountNotifier id={id} onResolved={onMount} /> : null}
          </Suspense>
        </SectionErrorBoundary>
      ) : (
        placeholder
      )}
    </div>
  );
}
