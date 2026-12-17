import React, { Suspense, useEffect, useRef, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let pendingRefreshTimer = null;
let pendingRefreshRaf = 0;

/**
 * Coalesced ScrollTrigger refresh coordinator.
 * Deduplicates bursts of progressive scene mounts into a single safe rAF pass
 * without refreshing on every individual image decode.
 */
export function scheduleScrollTriggerRefresh(delayMs = 180) {
  if (typeof window === 'undefined') return;
  if (pendingRefreshTimer) clearTimeout(pendingRefreshTimer);
  if (pendingRefreshRaf) {
    window.cancelAnimationFrame(pendingRefreshRaf);
    pendingRefreshRaf = 0;
  }
  pendingRefreshTimer = setTimeout(() => {
    pendingRefreshTimer = null;
    pendingRefreshRaf = window.requestAnimationFrame(() => {
      pendingRefreshRaf = 0;
      try {
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      } catch {
        // Ignore refresh errors during rapid route teardown
      }
    });
  }, delayMs);
}

export function cancelScheduledScrollTriggerRefresh() {
  if (pendingRefreshTimer) {
    clearTimeout(pendingRefreshTimer);
    pendingRefreshTimer = null;
  }
  if (pendingRefreshRaf) {
    window.cancelAnimationFrame(pendingRefreshRaf);
    pendingRefreshRaf = 0;
  }
}

/**
 * Mounts heavy below-the-fold sections only when approaching the viewport
 * (or immediately when a user clicks an anchor/header navigation link).
 * Preserves exact placeholder height & section `id` so anchor jumps and
 * visual continuity remain seamless with zero blank flashes.
 */
const ViewportLazySection = ({
  id,
  minHeight = '65vh',
  background = '#061426',
  rootMargin = '650px 0px',
  className = '',
  children,
}) => {
  const hostRef = useRef(null);
  const [shouldMount, setShouldMount] = useState(false);

  useEffect(() => {
    if (shouldMount) return undefined;

    // If URL hash already targets this section (or a section below), mount immediately
    if (typeof window !== 'undefined' && window.location.hash && id) {
      if (window.location.hash === `#${id}`) {
        setShouldMount(true);
        return undefined;
      }
    }

    const onRevealRequest = () => {
      setShouldMount(true);
    };
    window.addEventListener('superez:reveal-destination-sections', onRevealRequest);
    window.addEventListener('hashchange', onRevealRequest);

    let observer = null;
    // Wait one animation frame so route-entry scrollTo(0, 0) settles before observing
    const rafId = requestAnimationFrame(() => {
      const el = hostRef.current;
      if (!el || typeof IntersectionObserver === 'undefined') {
        setShouldMount(true);
        return;
      }

      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            setShouldMount(true);
            observer?.disconnect();
          }
        },
        { rootMargin, threshold: 0 },
      );

      observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener('superez:reveal-destination-sections', onRevealRequest);
      window.removeEventListener('hashchange', onRevealRequest);
    };
  }, [shouldMount, rootMargin, id]);

  useEffect(() => {
    if (shouldMount) {
      scheduleScrollTriggerRefresh(160);
    }
  }, [shouldMount]);

  const placeholder = (
    <div
      id={id}
      className={className}
      style={{ minHeight, background }}
      aria-busy="true"
    />
  );

  return (
    <div ref={hostRef} data-lazy-section={id || undefined}>
      {shouldMount ? (
        <Suspense fallback={placeholder}>{children}</Suspense>
      ) : (
        placeholder
      )}
    </div>
  );
};

export default ViewportLazySection;
