import type { AdminClient } from '../../../api/client';
import type { MediaAsset } from './types';

export const IMAGE_MAX_BYTES = 5 * 1024 * 1024; // 5 MiB
export const VIDEO_MAX_BYTES = 25 * 1024 * 1024; // 25 MiB
export const IMAGE_ACCEPT = 'image/png,image/jpeg,image/webp,.png,.jpg,.jpeg,.webp';
export const VIDEO_ACCEPT = 'video/mp4,video/webm,.mp4,.webm';

const uploadErrors: Record<string, [string, string]> = {
  LIMIT_IMAGE: ['Ảnh vượt quá 5 MB.', '이미지가 5 MB를 초과했습니다.'],
  LIMIT_VIDEO: ['Video vượt quá 25 MB.', '영상이 25 MB를 초과했습니다.'],
  INVALID_NAME: ['Tên tệp không hợp lệ.', '파일 이름이 올바르지 않습니다.'],
  INVALID_TYPE: ['Định dạng tệp không được hỗ trợ.', '지원하지 않는 파일 형식입니다.'],
  INVALID_MEDIA_IMAGE: ['Không đọc được ảnh. Kiểm tra tệp PNG, JPG hoặc WebP.', '이미지를 읽을 수 없습니다. PNG, JPG 또는 WebP 파일을 확인하세요.'],
  INVALID_MEDIA_VIDEO: ['Không đọc được video MP4 hoặc WebM.', 'MP4 또는 WebM 영상을 읽을 수 없습니다.'],
  MEDIA_STORAGE_QUOTA: ['Thư viện Media đã hết dung lượng.', '미디어 라이브러리의 저장 공간이 부족합니다.'],
  MEDIA_STORAGE_UNAVAILABLE: ['Kho Media tạm thời không khả dụng.', '미디어 저장소를 일시적으로 사용할 수 없습니다.'],
  MEDIA_DECODER_BUSY: ['Máy chủ đang xử lý tệp khác. Vui lòng thử lại.', '서버가 다른 파일을 처리 중입니다. 다시 시도하세요.'],
  BODY_TOO_LARGE: ['Tệp vượt giới hạn của máy chủ.', '파일이 서버 제한을 초과했습니다.'],
  NETWORK: ['Mất kết nối trong khi tải lên.', '업로드 중 연결이 끊겼습니다.'],
  TIMEOUT: ['Hết thời gian chờ tải lên.', '업로드 시간이 초과되었습니다.'],
};

export function uploadErrorMessage(code?:string): [string, string] {
  return (code && uploadErrors[code]) || ['Không tải được tệp. Vui lòng thử lại.', '파일을 업로드하지 못했습니다. 다시 시도하세요.'];
}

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
  signal?: AbortSignal,
  onUploadProgress?: (percent: number) => void
): Promise<MediaAsset & { duplicate: boolean }> {
  const validationError = validateClientFile(file, kind);
  if (validationError) throw new Error(validationError);
  const data = await encodeFileToBase64(file);
  const result = await api.write<MediaAsset & { duplicate?: boolean }>(
    '/catalog/media',
    'media_uploaded',
    { filename: file.name, data },
    { signal, onUploadProgress }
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
