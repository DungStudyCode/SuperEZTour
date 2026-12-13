/**
 * WEB-UX-26 · Blog Media Resolver
 * Resolves media IDs from the centralized Da Nang Image Registry (`DA_NANG_MEDIA_REGISTRY`)
 * or canonical `/api/v1/catalog/media/<sha256>` paths without duplicating image assets.
 */
import { getDaNangMedia, getDaNangMediaSrc } from '../destinations/data/media/da-nang.media.js';

export function resolveBlogMedia(mediaId) {
  if (!mediaId || typeof mediaId !== 'string') {
    return { src: '', isAiIllustration: false, alt: { ko: '', vi: '' } };
  }
  const trimmed = mediaId.trim();
  if (/^\/api\/v1\/catalog\/media\/[a-f0-9]{64}$/.test(trimmed)) {
    return { src: trimmed, isAiIllustration: false, alt: { ko: '', vi: '' } };
  }
  if (/^[a-f0-9]{64}$/.test(trimmed)) {
    return { src: `/api/v1/catalog/media/${trimmed}`, isAiIllustration: false, alt: { ko: '', vi: '' } };
  }
  if (/^\/assets\//.test(trimmed)) {
    return {
      src: trimmed,
      isAiIllustration: /-ai\.webp$/i.test(trimmed),
      alt: { ko: '', vi: '' },
    };
  }

  const entry = getDaNangMedia(trimmed);
  if (entry) {
    return {
      src: entry.src,
      isAiIllustration: Boolean(entry.aiArtwork || trimmed.startsWith('journal-')),
      alt: entry.alt || { ko: '', vi: '' },
      objectPosition: entry.defaultPosition || '50% 45%',
    };
  }

  const fallbackSrc = getDaNangMediaSrc('journal-coast') || '';
  return {
    src: fallbackSrc,
    isAiIllustration: true,
    alt: { ko: '', vi: '' },
    objectPosition: '50% 45%',
  };
}
