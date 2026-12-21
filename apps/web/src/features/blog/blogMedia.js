/**
 * Shared Blog Media Resolver (multi-destination)
 * Resolves media IDs from the centralized destination Image Registries
 * (`DA_NANG_MEDIA_REGISTRY`, `PHU_QUOC_MEDIA_REGISTRY`) or canonical
 * `/api/v1/catalog/media/<sha256>` paths without duplicating assets.
 */
import {
  DA_NANG_MEDIA_REGISTRY,
  getDaNangMedia,
  getDaNangMediaSrc,
} from '../destinations/data/media/da-nang.media.js';
import {
  PHU_QUOC_MEDIA_REGISTRY,
  getPhuQuocMedia,
  getPhuQuocMediaSrc,
} from '../destinations/data/media/phu-quoc.media.js';

function mapRegistryEntry(entry, trimmed) {
  return {
    src: entry.src,
    isAiIllustration: Boolean(entry.aiArtwork || trimmed.startsWith('journal-')),
    alt: entry.alt || { ko: '', vi: '' },
    objectPosition: entry.defaultPosition || '50% 45%',
  };
}

function hasKey(registry, key) {
  return Boolean(registry?.entries && Object.prototype.hasOwnProperty.call(registry.entries, key));
}

export function resolveBlogMedia(mediaId, destinationId = null) {
  if (!mediaId || typeof mediaId !== 'string') {
    return { src: '', isAiIllustration: false, alt: { ko: '', vi: '' }, objectPosition: '50% 45%' };
  }
  const trimmed = mediaId.trim();
  if (/^\/api\/v1\/catalog\/media\/[a-f0-9]{64}$/.test(trimmed)) {
    return { src: trimmed, isAiIllustration: false, alt: { ko: '', vi: '' }, objectPosition: '50% 48%' };
  }
  if (/^[a-f0-9]{64}$/.test(trimmed)) {
    return {
      src: `/api/v1/catalog/media/${trimmed}`,
      isAiIllustration: false,
      alt: { ko: '', vi: '' },
      objectPosition: '50% 48%',
    };
  }
  if (/^\/assets\//.test(trimmed)) {
    return {
      src: trimmed,
      isAiIllustration: /-ai\.webp$/i.test(trimmed),
      alt: { ko: '', vi: '' },
      objectPosition: '50% 45%',
    };
  }

  // Destination-priority lookup prevents cross-city leaks or wrong fallback images
  if (destinationId === 'phu-quoc') {
    if (hasKey(PHU_QUOC_MEDIA_REGISTRY, trimmed)) {
      return mapRegistryEntry(getPhuQuocMedia(trimmed), trimmed);
    }
    return {
      src: getPhuQuocMediaSrc('living-island-panorama') || '',
      isAiIllustration: true,
      alt: { ko: '', vi: '' },
      objectPosition: '50% 48%',
    };
  }

  if (hasKey(DA_NANG_MEDIA_REGISTRY, trimmed)) {
    return mapRegistryEntry(getDaNangMedia(trimmed), trimmed);
  }

  // Global `/blog` mode seamlessly resolves Phu Quoc registry assets too
  if (hasKey(PHU_QUOC_MEDIA_REGISTRY, trimmed)) {
    return mapRegistryEntry(getPhuQuocMedia(trimmed), trimmed);
  }

  return {
    src: getDaNangMediaSrc('journal-coast') || '',
    isAiIllustration: true,
    alt: { ko: '', vi: '' },
    objectPosition: '50% 45%',
  };
}
