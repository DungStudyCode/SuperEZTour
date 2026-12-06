/**
 * Unified Mixed Media Gallery Ordering Helper (DATA-UNIFICATION-01 · G1)
 *
 * Contract:
 * 1. Preserves the exact interleaved image/video order returned by the API
 *    (`product.media`) — never groups or sorts by media `kind`.
 * 2. Keeps `product.cover` independent of gallery ordering: does NOT hoist
 *    cover to index 0 or mutate saved album positions. Falls back to `[cover]`
 *    only when `product.media` has zero resolvable items.
 * 3. Preserves relative order after media URL filtering (public or preview).
 * 4. Shared identically across Protected Preview and Public PDP.
 */

export const YOUTUBE_WATCH_RE = /^https:\/\/www\.youtube\.com\/watch\?v=([A-Za-z0-9_-]{11})$/;
export const VIMEO_URL_RE = /^https:\/\/(?:player\.)?vimeo\.com\/(?:video\/)?(\d+)$/;

export function resolveOrderedGalleryItems(product, resolveMedia) {
  const mediaList = Array.isArray(product?.media) ? product.media : [];
  const items = [];

  for (const raw of mediaList) {
    if (!raw || typeof raw !== 'object') continue;
    if (!resolveMedia(raw.url)) continue;
    items.push({
      ...raw,
      kind: raw.kind === 'video' ? 'video' : 'image',
    });
  }

  if (items.length > 0) {
    return items;
  }

  if (product?.cover?.url && resolveMedia(product.cover.url)) {
    return [{ ...product.cover, kind: 'image' }];
  }

  return [];
}

export function resolveVideoProvider(url) {
  if (typeof url !== 'string') return { provider: 'unknown', id: null };
  const yt = url.match(YOUTUBE_WATCH_RE);
  if (yt) return { provider: 'youtube', id: yt[1] };
  const vimeo = url.match(VIMEO_URL_RE);
  if (vimeo) return { provider: 'vimeo', id: vimeo[1] };
  return { provider: 'direct', id: null };
}
