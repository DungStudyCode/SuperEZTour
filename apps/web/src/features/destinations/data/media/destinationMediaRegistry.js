/**
 * Super EZ Tour — WEB-ASSET-01 · Centralized Destination Media Registry Foundation
 *
 * Reusable registry helpers designed to scale cleanly across all 10 Vietnam destinations.
 * Each destination stores its static assets in ONE flat directory:
 *   `/assets/destinations/{destinationId}/{destinationId}-{category}-{subject}-{variant}.webp`
 *
 * Components consume assets by stable semantic ID and may override presentation fields
 * (objectPosition, aspectRatio, caption, etc.) without duplicating physical files or
 * hardcoding asset paths.
 */

export function createDestinationMediaRegistry({ destinationId, basePath, entries }) {
  const normalizedBase = basePath.endsWith('/') ? basePath : `${basePath}/`;
  const byId = {};

  for (const [id, entry] of Object.entries(entries)) {
    const src = entry.src || `${normalizedBase}${entry.filename}`;
    let frozenVariants = null;
    if (entry.variants && typeof entry.variants === 'object') {
      const resolved = {};
      for (const [w, fileOrUrl] of Object.entries(entry.variants)) {
        if (!fileOrUrl) continue;
        resolved[w] = fileOrUrl.startsWith('/') ? fileOrUrl : `${normalizedBase}${fileOrUrl}`;
      }
      if (Object.keys(resolved).length > 0) {
        frozenVariants = Object.freeze(resolved);
      }
    }
    byId[id] = Object.freeze({
      id,
      destinationId,
      src,
      variants: frozenVariants,
      width: entry.width || undefined,
      height: entry.height || undefined,
      category: entry.category,
      alt: Object.freeze({
        ko: entry.alt?.ko || '',
        vi: entry.alt?.vi || '',
      }),
      defaultPosition: entry.defaultPosition || '50% 50%',
      credit: entry.credit ? Object.freeze({ ...entry.credit }) : null,
      aiArtwork: Boolean(entry.aiArtwork),
      aiReconstructed: Boolean(entry.credit?.isAiReconstructed || entry.aiReconstructed),
    });
  }

  return Object.freeze({
    destinationId,
    basePath: normalizedBase,
    entries: Object.freeze(byId),
  });
}

export function getDestinationMedia(registry, id, overrides = null) {
  const asset = registry?.entries?.[id];
  if (!asset) {
    throw new Error(
      `[DestinationMediaRegistry] Unknown media id "${id}" in registry "${registry?.destinationId || 'unknown'}"`
    );
  }
  if (!overrides) return asset;
  return {
    ...asset,
    ...overrides,
    alt: overrides.alt ? { ...asset.alt, ...overrides.alt } : asset.alt,
    credit: overrides.credit ? { ...(asset.credit || {}), ...overrides.credit } : asset.credit,
  };
}

export function getDestinationMediaSrc(registry, id) {
  return getDestinationMedia(registry, id).src;
}

export function getDestinationMediaCredit(registry, id) {
  return getDestinationMedia(registry, id).credit;
}

export function listDestinationMediaByCategory(registry, category) {
  return Object.values(registry?.entries || {}).filter((item) => item.category === category);
}
