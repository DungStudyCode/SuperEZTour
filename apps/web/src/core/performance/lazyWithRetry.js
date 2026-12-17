import { lazy } from 'react';

const DEFAULT_RETRIES = 2;
const DEFAULT_BASE_DELAY_MS = 600;
const STALE_RELOAD_KEY = 'superez_stale_chunk_reload_at';
const STALE_RELOAD_COOLDOWN_MS = 30000;

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isChunkOrPreloadError(error) {
  if (!error) return false;
  const msg = String(error?.message || error).toLowerCase();
  return (
    msg.includes('failed to fetch dynamically imported module') ||
    msg.includes('importing a module script failed') ||
    msg.includes('chunkloaderror') ||
    msg.includes('unable to preload css') ||
    msg.includes('loading chunk') ||
    msg.includes('loading css chunk')
  );
}

/**
 * Performs at most ONE guarded reload within a 30-second window when a stale
 * deployment hash causes a chunk/CSS 404 — never creates an infinite reload loop.
 */
export function tryGuardedStaleChunkReload() {
  if (typeof window === 'undefined' || typeof sessionStorage === 'undefined') return false;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return false;
  try {
    const now = Date.now();
    const prev = Number(sessionStorage.getItem(STALE_RELOAD_KEY) || 0);
    if (Number.isFinite(prev) && now - prev < STALE_RELOAD_COOLDOWN_MS) {
      return false;
    }
    sessionStorage.setItem(STALE_RELOAD_KEY, String(now));
    window.location.reload();
    return true;
  } catch {
    return false;
  }
}

/**
 * Hooks Vite's `vite:preloadError` event so stale CSS/JS chunk 404s after a new
 * production release recover cleanly with a single guarded refresh instead of a blank screen.
 */
export function registerStaleChunkRecovery() {
  if (typeof window === 'undefined') return () => {};
  const handler = (event) => {
    if (tryGuardedStaleChunkReload()) {
      event?.preventDefault?.();
    }
  };
  window.addEventListener('vite:preloadError', handler);
  return () => window.removeEventListener('vite:preloadError', handler);
}

/**
 * Resilient dynamic import wrapper with exponential backoff + jitter
 * for flaky 4G / Slow 4G connections. Bounded retry count (never retries infinitely).
 */
export async function importWithRetry(
  importer,
  { retries = DEFAULT_RETRIES, baseDelayMs = DEFAULT_BASE_DELAY_MS } = {}
) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await importer();
    } catch (error) {
      lastError = error;
      if (attempt >= retries) break;
      const jitter = Math.round(Math.random() * 180);
      const delay = baseDelayMs * Math.pow(2, attempt) + jitter;
      await wait(delay);
    }
  }
  throw lastError;
}

/**
 * Drop-in replacement for React.lazy() with bounded chunk retry recovery.
 */
export function lazyWithRetry(importer, options) {
  return lazy(() => importWithRetry(importer, options));
}
