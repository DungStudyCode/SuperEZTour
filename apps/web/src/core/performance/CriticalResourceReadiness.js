import { useEffect, useState } from 'react';

export const READINESS_STATES = Object.freeze({
  LOADING: 'LOADING',
  READY: 'READY',
  DEGRADED: 'DEGRADED',
  ERROR: 'ERROR',
});

/**
 * Declarative route-family critical readiness manifests.
 * Only lists resources required for above-the-fold first paint; never waits for
 * below-the-fold galleries, unvisited scenes, related products, or foreign-locale fonts.
 */
export const ROUTE_READINESS_MANIFESTS = Object.freeze({
  home: {
    family: 'home',
    shellMode: 'signature',
    softTimeoutMs: 2200,
    criticalResources: ['route-chunk', 'hero-primary-media'],
    deferredResources: ['vendor-three', 'hero-secondary-slides', 'below-fold-sections'],
  },
  discovery: {
    family: 'discovery',
    shellMode: 'signature',
    softTimeoutMs: 2400,
    criticalResources: ['route-chunk', 'destination-config', 'first-screen-visual'],
    deferredResources: ['downstream-scenes', 'travel-journal', 'brand-ending'],
  },
  commerce: {
    family: 'commerce',
    shellMode: 'local',
    softTimeoutMs: 2000,
    criticalResources: ['route-chunk', 'catalog-overview'],
    deferredResources: ['related-products', 'quick-preview-drawer'],
  },
  'product-detail': {
    family: 'product-detail',
    shellMode: 'local',
    softTimeoutMs: 2000,
    criticalResources: ['route-chunk', 'product-detail-api'],
    deferredResources: ['related-products', 'customer-stories', 'itinerary-secondary-days'],
  },
  blog: {
    family: 'blog',
    shellMode: 'local',
    softTimeoutMs: 1800,
    criticalResources: ['route-chunk', 'blog-articles-api'],
    deferredResources: ['article-gallery-lightbox', 'related-catalog-cards'],
  },
  'my-trip': {
    family: 'my-trip',
    shellMode: 'local',
    softTimeoutMs: 1600,
    criticalResources: ['route-chunk', 'trip-store'],
    deferredResources: ['consultation-modal'],
  },
  consultation: {
    family: 'consultation',
    shellMode: 'local',
    softTimeoutMs: 1600,
    criticalResources: ['consultation-chunk'],
    deferredResources: [],
  },
});

export function resolveRouteFamily(pathname = '/') {
  const path = String(pathname || '/').toLowerCase();
  if (path === '/' || path === '') return 'home';
  if (/^\/destinations\/[^/]+\/itinerary/.test(path)) return 'commerce';
  if (/^\/destinations\/[^/]+\/blog|^\/blog/.test(path)) return 'blog';
  if (/^\/destinations\/[^/]+/.test(path)) return 'discovery';
  if (path.startsWith('/marketplace/products/')) return 'product-detail';
  if (path.startsWith('/marketplace')) return 'commerce';
  if (path.startsWith('/my-trip') || path.startsWith('/account')) return 'my-trip';
  return 'home';
}

export function getRouteManifest(routeFamilyOrPath) {
  const key = ROUTE_READINESS_MANIFESTS[routeFamilyOrPath]
    ? routeFamilyOrPath
    : resolveRouteFamily(routeFamilyOrPath);
  return ROUTE_READINESS_MANIFESTS[key] || ROUTE_READINESS_MANIFESTS.home;
}

/**
 * Pure readiness tracker enforcing strict distinction between:
 * - LOADING: critical resources still in flight before soft timeout
 * - READY: all critical resources resolved successfully
 * - DEGRADED: soft timeout expired (render usable fallback; background load continues;
 *             NEVER marks timeout as READY; animations stay gated until settled)
 * - ERROR: one or more critical resources failed hard
 */
export function createReadinessTracker(manifest, onChange) {
  const requiredIds = Array.isArray(manifest?.criticalResources)
    ? [...manifest.criticalResources]
    : [];
  const statuses = new Map(requiredIds.map((id) => [id, READINESS_STATES.LOADING]));
  let timedOut = false;
  let timerId = null;
  let disposed = false;

  const computeSnapshot = () => {
    const entries = Array.from(statuses.entries());
    const hasError = entries.some(([, s]) => s === READINESS_STATES.ERROR);
    const allReady = entries.every(([, s]) => s === READINESS_STATES.READY);

    let status = READINESS_STATES.LOADING;
    if (allReady) {
      status = READINESS_STATES.READY;
    } else if (hasError) {
      status = READINESS_STATES.ERROR;
    } else if (timedOut) {
      status = READINESS_STATES.DEGRADED;
    }

    return {
      family: manifest?.family || 'home',
      status,
      canRevealUI: status === READINESS_STATES.READY || status === READINESS_STATES.DEGRADED,
      canRunAnimations: status === READINESS_STATES.READY,
      timedOut,
      completedCount: entries.filter(([, s]) => s === READINESS_STATES.READY).length,
      totalCount: entries.length,
    };
  };

  let snapshot = computeSnapshot();

  const emit = () => {
    if (disposed) return;
    const next = computeSnapshot();
    if (
      next.status !== snapshot.status ||
      next.completedCount !== snapshot.completedCount ||
      next.timedOut !== snapshot.timedOut
    ) {
      snapshot = next;
      if (snapshot.status === READINESS_STATES.READY && timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
      onChange?.(snapshot);
    }
  };

  const softTimeoutMs = Number(manifest?.softTimeoutMs) || 2200;
  if (requiredIds.length > 0 && softTimeoutMs > 0) {
    timerId = setTimeout(() => {
      timerId = null;
      if (!disposed && snapshot.status === READINESS_STATES.LOADING) {
        timedOut = true;
        emit();
      }
    }, softTimeoutMs);
  }

  return {
    getSnapshot: () => snapshot,
    markReady(resourceId) {
      if (disposed || !statuses.has(resourceId)) return snapshot;
      statuses.set(resourceId, READINESS_STATES.READY);
      emit();
      return snapshot;
    },
    markError(resourceId) {
      if (disposed || !statuses.has(resourceId)) return snapshot;
      statuses.set(resourceId, READINESS_STATES.ERROR);
      emit();
      return snapshot;
    },
    dispose() {
      disposed = true;
      if (timerId) {
        clearTimeout(timerId);
        timerId = null;
      }
    },
  };
}

/**
 * React hook for tracking critical above-the-fold readiness on a route.
 */
export function useCriticalReadiness(routeFamily, criticalMap = {}) {
  const manifest = getRouteManifest(routeFamily);
  const keys = Object.keys(criticalMap);
  const serialized = keys.map((k) => `${k}:${criticalMap[k]}`).join('|');

  const [snapshot, setSnapshot] = useState(() => ({
    family: manifest.family,
    status: keys.length === 0 ? READINESS_STATES.READY : READINESS_STATES.LOADING,
    canRevealUI: keys.length === 0,
    canRunAnimations: keys.length === 0,
    timedOut: false,
    completedCount: 0,
    totalCount: keys.length,
  }));

  useEffect(() => {
    if (keys.length === 0) {
      setSnapshot({
        family: manifest.family,
        status: READINESS_STATES.READY,
        canRevealUI: true,
        canRunAnimations: true,
        timedOut: false,
        completedCount: 0,
        totalCount: 0,
      });
      return undefined;
    }

    const tracker = createReadinessTracker(
      { ...manifest, criticalResources: keys },
      (next) => setSnapshot(next)
    );

    for (const key of keys) {
      if (criticalMap[key] === READINESS_STATES.READY || criticalMap[key] === true) {
        tracker.markReady(key);
      } else if (criticalMap[key] === READINESS_STATES.ERROR) {
        tracker.markError(key);
      }
    }
    setSnapshot(tracker.getSnapshot());

    return () => tracker.dispose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [manifest.family, serialized]);

  return snapshot;
}
