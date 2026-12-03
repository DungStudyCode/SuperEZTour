import type { AdminClient } from '../../../api/client';
import type { MediaAsset } from './types';

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 MiB
export const VIDEO_MAX_BYTES = 25 * 1024 * 1024; // 25 MiB
export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp';
export const VIDEO_ACCEPT = 'video/mp4,video/webm,.mp4,.webm';

const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const ALLOWED_VIDEO_MIMES = new Set(['video/mp4', 'video/webm']);
const ALLOWED_IMAGE_EXT = /\.(png|jpe?g|webp)$/i;
const ALLOWED_VIDEO_EXT = /\.(mp4|webm)$/i;

export function adminMediaUrl(url?: string | null): string {
  if (!url) return '';
  return url.replace(/^\/api\/v1\/catalog\/media\//, '/api/v1/admin/catalog/media/');
}

export function formatBytes(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatMimeLabel(mime?: string | null, url?: string | null): string {
  if (mime === 'image/png') return 'PNG';
  if (mime === 'image/jpeg') return 'JPEG';
  if (mime === 'image/webp') return 'WebP';
  if (mime === 'video/mp4') return 'MP4';
  if (mime === 'video/webm') return 'WebM';
  if (url) {
    const ext = url.split('?')[0].match(/\.([a-z0-9]+)$/i)?.[1];
    if (ext) return ext.toUpperCase();
  }
  return '—';
}

export function validateClientFile(file: File, kind: 'image' | 'video'): string | null {
  if (!file.name.trim() || /[\u0000-\u001f\u007f/\\<>]/.test(file.name)) return 'INVALID_NAME';
  if (kind === 'image') {
    if (file.size > IMAGE_MAX_BYTES) return 'LIMIT_IMAGE';
    if (file.type && !ALLOWED_IMAGE_MIMES.has(file.type)) return 'INVALID_TYPE';
    if (!file.type && !ALLOWED_IMAGE_EXT.test(file.name)) return 'INVALID_TYPE';
    return null;
  }
  if (file.size > VIDEO_MAX_BYTES) return 'LIMIT_VIDEO';
  if (file.type && !ALLOWED_VIDEO_MIMES.has(file.type)) return 'INVALID_TYPE';
  if (!file.type && !ALLOWED_VIDEO_EXT.test(file.name)) return 'INVALID_TYPE';
  return null;
}

export async function encodeFileToBase64(file: File): Promise<string> {
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 16384) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 16384));
  }
  return btoa(binary);
}

export async function uploadMediaFile(
  api: AdminClient,
  file: File,
  kind: 'image' | 'video',
  signal?: AbortSignal
): Promise<MediaAsset & { duplicate: boolean }> {
  const validationError = validateClientFile(file, kind);
  if (validationError) throw new Error(validationError);
  const data = await encodeFileToBase64(file);
  const result = await api.write<MediaAsset & { duplicate?: boolean }>(
    '/catalog/media',
    'media_uploaded',
    { filename: file.name, data },
    { signal }
  );
  return {
    id: result.data.id,
    duplicate: Boolean(result.data.duplicate),
    filename: result.data.filename ?? file.name,
    mime: result.data.mime ?? file.type,
    width: result.data.width ?? 0,
    height: result.data.height ?? 0,
    bytes: result.data.bytes ?? file.size,
  };
}

export type ParsedVideoSource =
  | { provider: 'youtube'; videoId: string; canonicalUrl: string; embedUrl: string; thumbnailUrl: string }
  | { provider: 'vimeo'; videoId: string; canonicalUrl: string; embedUrl: string; thumbnailUrl: null }
  | { provider: 'uploaded'; canonicalUrl: string; embedUrl: string; thumbnailUrl: null };

export function parseSafeVideoSource(rawUrl: string): ParsedVideoSource | null {
  const trimmed = rawUrl.trim();
  if (!trimmed || /[<>"'\s]/.test(trimmed)) return null;

  if (/^\/api\/v1\/(?:admin\/)?catalog\/media\/[a-f0-9]{64}$/.test(trimmed)) {
    return {
      provider: 'uploaded',
      canonicalUrl: trimmed,
      embedUrl: adminMediaUrl(trimmed),
      thumbnailUrl: null,
    };
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }
  if (parsed.protocol !== 'https:' || parsed.username || parsed.password || parsed.port) return null;

  if (parsed.hostname === 'youtu.be') {
    const vid = parsed.pathname.slice(1);
    if (/^[A-Za-z0-9_-]{11}$/.test(vid)) {
      return {
        provider: 'youtube',
        videoId: vid,
        canonicalUrl: `https://www.youtube.com/watch?v=${vid}`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${vid}`,
        thumbnailUrl: `https://img.youtube.com/vi/${vid}/hqdefault.jpg`,
      };
    }
  }

  if (
    parsed.hostname === 'www.youtube.com' ||
    parsed.hostname === 'youtube.com' ||
    parsed.hostname === 'm.youtube.com'
  ) {
    let vid: string | null = null;
    if (parsed.pathname === '/watch') vid = parsed.searchParams.get('v');
    const shorts = parsed.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})$/);
    if (shorts) vid = shorts[1];
    if (vid && /^[A-Za-z0-9_-]{11}$/.test(vid)) {
      return {
        provider: 'youtube',
        videoId: vid,
        canonicalUrl: `https://www.youtube.com/watch?v=${vid}`,
        embedUrl: `https://www.youtube-nocookie.com/embed/${vid}`,
        thumbnailUrl: `https://img.youtube.com/vi/${vid}/hqdefault.jpg`,
      };
    }
  }

  if (
    parsed.hostname === 'vimeo.com' ||
    parsed.hostname === 'www.vimeo.com' ||
    parsed.hostname === 'player.vimeo.com'
  ) {
    const match = parsed.pathname.match(/^\/(?:video\/)?([0-9]{6,12})$/);
    if (match) {
      const vid = match[1];
      return {
        provider: 'vimeo',
        videoId: vid,
        canonicalUrl: `https://vimeo.com/${vid}`,
        embedUrl: `https://player.vimeo.com/video/${vid}`,
        thumbnailUrl: null,
      };
    }
  }

  return null;
}
