import { getRenderingState } from './AdaptiveRenderingEngine.js';
import { importWithRetry } from './lazyWithRetry.js';

export const PRELOAD_STATUS = Object.freeze({
  IDLE: 'IDLE',
  PRELOADING: 'PRELOADING',
  PRELOADED: 'PRELOADED',
  FAILED: 'FAILED',
});

const scenePreloadRegistry = new Map();
const preloadedImages = new Set();

function preloadSingleImage(src) {
  if (!src || preloadedImages.has(src) || typeof Image === 'undefined') {
    return Promise.resolve();
  }
  preloadedImages.add(src);
  return new Promise((resolve) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

/**
 * Prefetches a scene's JS chunk and optional critical cover images WITHOUT mounting
 * the React component. Strictly deduplicated and respects saveData / slow networks.
 */
export function preloadScene({ id, chunkLoader, images = [], force = false }) {
  if (!id) return Promise.resolve(PRELOAD_STATUS.IDLE);

  const existing = scenePreloadRegistry.get(id);
  if (existing && (existing.status === PRELOAD_STATUS.PRELOADED || existing.status === PRELOAD_STATUS.PRELOADING)) {
    return existing.promise;
  }

  const rendering = getRenderingState();
  if (!force && !rendering.allowLookaheadPreload) {
    return Promise.resolve(PRELOAD_STATUS.IDLE);
  }

  const tasks = [];
  if (typeof chunkLoader === 'function') {
    tasks.push(importWithRetry(chunkLoader, { retries: 1, baseDelayMs: 500 }));
  }

  if (Array.isArray(images) && images.length > 0 && !rendering.saveData) {
    // Limit speculative cover prefetch to at most 2 essential images per lookahead scene
    images.slice(0, 2).forEach((src) => tasks.push(preloadSingleImage(src)));
  }

  const entry = { status: PRELOAD_STATUS.PRELOADING, promise: null };
  entry.promise = Promise.all(tasks)
    .then(() => {
      entry.status = PRELOAD_STATUS.PRELOADED;
      return PRELOAD_STATUS.PRELOADED;
    })
    .catch(() => {
      entry.status = PRELOAD_STATUS.FAILED;
      return PRELOAD_STATUS.FAILED;
    });

  scenePreloadRegistry.set(id, entry);
  return entry.promise;
}

export function getPreloadStatus(id) {
  return scenePreloadRegistry.get(id)?.status || PRELOAD_STATUS.IDLE;
}

export function resetPreloadRegistryForTest() {
  scenePreloadRegistry.clear();
  preloadedImages.clear();
}
