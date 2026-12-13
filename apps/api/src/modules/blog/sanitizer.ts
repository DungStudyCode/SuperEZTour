/**
 * WEB-UX-26 · Blog Editorial Content Sanitizer & Reading-Time Calculator
 *
 * Strictly prevents XSS (<script>, event handlers, javascript:/data: URLs) across
 * titles, excerpts, structured rich blocks, media URLs, embeds, and source links.
 */
import { sanitizeRichText } from '../admin/rich-text-sanitizer.ts';
import { ApiError } from '../../shared/errors.ts';

export type BlogLocale = 'ko' | 'vi';

export interface BlogTextBlock {
  type: 'paragraph' | 'list' | 'image' | 'table' | 'video';
  text?: string;
  items?: string[];
  ordered?: boolean;
  mediaId?: string;
  caption?: string;
  alt?: string;
  headers?: string[];
  rows?: string[][];
  embedUrl?: string;
}

export interface BlogSection {
  id: string;
  heading: string;
  paragraphs: string[];
  blocks?: BlogTextBlock[];
}

export interface BlogSource {
  name: string;
  url: string;
}

const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,119}$/;
const SECTION_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
const SAFE_EMBED_HOSTS = new Set([
  'www.youtube.com',
  'youtube.com',
  'www.youtube-nocookie.com',
  'player.vimeo.com',
]);

export function sanitizePlainText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  const stripped = raw
    .replace(/<\s*(script|style|iframe|object|embed|svg|math)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return stripped.slice(0, maxLen);
}

export function sanitizeSlug(raw: unknown): string {
  const value = String(raw ?? '').trim().toLowerCase();
  if (!SLUG_PATTERN.test(value)) {
    throw new ApiError(422, 'INVALID_SLUG', [{ path: 'slug', code: 'INVALID_SLUG' }]);
  }
  return value;
}

export function isSafeExternalHttpsUrl(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const val = raw.trim();
  if (!val || val.length > 2048 || /[\u0000-\u001f\s<>"'`\\]/.test(val)) return false;
  try {
    const parsed = new URL(val);
    if (parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password) return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host.endsWith('.local') ||
      /^127\./.test(host) ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^169\.254\./.test(host) ||
      /^\[?::1\]?$/.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export function isSafeMediaIdentifier(raw: unknown): boolean {
  if (typeof raw !== 'string') return false;
  const val = raw.trim();
  if (!val || val.length > 255 || /[\u0000-\u001f\s<>"'`\\]/.test(val) || /(^|\/)\.\.(\/|$)/.test(val)) {
    return false;
  }
  if (/^[a-z0-9][a-z0-9_-]{1,120}$/i.test(val)) return true; // Registry ID or 64-hex SHA256 asset ID
  if (/^\/api\/v1\/catalog\/media\/[a-f0-9]{64}$/.test(val)) return true;
  if (/^\/assets\/[A-Za-z0-9/_.-]+$/.test(val)) return true;
  return false;
}

export function isSafeVideoEmbedUrl(raw: unknown): boolean {
  if (!isSafeExternalHttpsUrl(raw)) return false;
  try {
    const parsed = new URL(String(raw).trim());
    return SAFE_EMBED_HOSTS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

export function sanitizeSources(raw: unknown): BlogSource[] {
  if (!Array.isArray(raw)) return [];
  const out: BlogSource[] = [];
  for (const item of raw.slice(0, 20)) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    const name = sanitizePlainText(rec.name, 200);
    const url = typeof rec.url === 'string' ? rec.url.trim() : '';
    if (!name || !isSafeExternalHttpsUrl(url)) {
      throw new ApiError(422, 'INVALID_SOURCE_URL', [{ path: 'sources', code: 'UNSAFE_URL' }]);
    }
    out.push({ name, url });
  }
  return out;
}

function sanitizeBlock(raw: unknown): BlogTextBlock | null {
  if (!raw || typeof raw !== 'object') return null;
  const b = raw as Record<string, unknown>;
  const type = b.type;
  if (type === 'paragraph') {
    const text = sanitizeRichText(typeof b.text === 'string' ? b.text : '') ?? '';
    return text ? { type: 'paragraph', text } : null;
  }
  if (type === 'list') {
    const items = Array.isArray(b.items)
      ? b.items.map((x) => sanitizePlainText(x, 600)).filter(Boolean).slice(0, 40)
      : [];
    return items.length ? { type: 'list', ordered: Boolean(b.ordered), items } : null;
  }
  if (type === 'image') {
    const mediaId = typeof b.mediaId === 'string' ? b.mediaId.trim() : '';
    if (!isSafeMediaIdentifier(mediaId)) {
      throw new ApiError(422, 'INVALID_MEDIA_ID', [{ path: 'sections.blocks.mediaId', code: 'UNSAFE_MEDIA' }]);
    }
    return {
      type: 'image',
      mediaId,
      alt: sanitizePlainText(b.alt, 240),
      caption: sanitizePlainText(b.caption, 320),
    };
  }
  if (type === 'table') {
    const headers = Array.isArray(b.headers)
      ? b.headers.map((h) => sanitizePlainText(h, 120)).slice(0, 8)
      : [];
    const rows = Array.isArray(b.rows)
      ? b.rows
          .slice(0, 40)
          .map((r) => (Array.isArray(r) ? r.map((c) => sanitizePlainText(c, 300)).slice(0, 8) : []))
          .filter((r) => r.length > 0)
      : [];
    return headers.length || rows.length ? { type: 'table', headers, rows } : null;
  }
  if (type === 'video') {
    const embedUrl = typeof b.embedUrl === 'string' ? b.embedUrl.trim() : '';
    if (!isSafeVideoEmbedUrl(embedUrl)) {
      throw new ApiError(422, 'UNSAFE_EMBED_URL', [{ path: 'sections.blocks.embedUrl', code: 'UNSAFE_URL' }]);
    }
    return {
      type: 'video',
      embedUrl,
      caption: sanitizePlainText(b.caption, 240),
    };
  }
  return null;
}

export function sanitizeSections(raw: unknown): BlogSection[] {
  if (!Array.isArray(raw)) return [];
  const usedIds = new Set<string>();
  const out: BlogSection[] = [];

  for (let i = 0; i < Math.min(raw.length, 30); i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') continue;
    const rec = item as Record<string, unknown>;
    let id = typeof rec.id === 'string' ? rec.id.trim().toLowerCase() : `section-${i + 1}`;
    if (!SECTION_ID_PATTERN.test(id)) id = `section-${i + 1}`;
    while (usedIds.has(id)) id = `${id}-${i + 1}`;
    usedIds.add(id);

    const heading = sanitizePlainText(rec.heading, 200);
    const paragraphs = Array.isArray(rec.paragraphs)
      ? rec.paragraphs
          .slice(0, 40)
          .map((p) => sanitizePlainText(p, 5000))
          .filter(Boolean)
      : [];
    const blocks = Array.isArray(rec.blocks)
      ? rec.blocks.slice(0, 40).map(sanitizeBlock).filter((x): x is BlogTextBlock => x !== null)
      : undefined;

    if (!heading && paragraphs.length === 0 && (!blocks || blocks.length === 0)) continue;
    out.push({
      id,
      heading,
      paragraphs,
      ...(blocks && blocks.length > 0 ? { blocks } : {}),
    });
  }
  return out;
}

/**
 * Computes realistic reading minutes strictly from editorial body text (min 1 minute).
 * - Vietnamese / Latin: ~220 words per minute.
 * - Korean (Hangul): ~480 non-whitespace characters per minute.
 */
export function computeReadingMinutes(sections: BlogSection[], locale: BlogLocale): number {
  const chunks: string[] = [];
  for (const s of sections) {
    if (s.heading) chunks.push(s.heading);
    for (const p of s.paragraphs) chunks.push(p);
    if (s.blocks) {
      for (const b of s.blocks) {
        if (b.text) chunks.push(b.text.replace(/<[^>]+>/g, ' '));
        if (b.items) chunks.push(...b.items);
        if (b.rows) {
          for (const row of b.rows) chunks.push(...row);
        }
      }
    }
  }
  const combined = chunks.join(' ').trim();
  if (!combined) return 1;

  if (locale === 'ko') {
    const charCount = combined.replace(/\s+/g, '').length;
    return Math.max(1, Math.min(180, Math.ceil(charCount / 480)));
  }
  const wordCount = combined.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.min(180, Math.ceil(wordCount / 220)));
}
