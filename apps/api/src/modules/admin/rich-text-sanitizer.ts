/**
 * Server-side Rich Text HTML Sanitizer (C04 / AC18)
 * - Allowlists strictly safe editorial tags & attributes.
 * - Strips scripts, iframes, objects, styles, event handlers, javascript: URLs, and unsafe Word markup.
 * - Preserves legacy plain text 100% backward-compatibly.
 */

const ALLOWED_TAGS = new Set([
  'h2', 'h3', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's',
  'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
]);

const VOID_TAGS = new Set(['br', 'hr', 'img']);
const DROP_WITH_CONTENT = /<\s*(script|style|iframe|object|embed|svg|math|form|noscript|template)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi;
const COMMENTS = /<!--[\s\S]*?-->/g;

function escapeAttr(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function isSafeHref(raw: string): boolean {
  const val = raw.trim();
  if (!val || /[\u0000-\u001f\s]/.test(val)) return false;
  if (/^mailto:[^\s<>"]+@[^\s<>"]+$/i.test(val)) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

function isSafeImageSrc(raw: string): boolean {
  const val = raw.trim();
  if (!val || val.length > 2048 || /[\u0000-\u001f\s<>"\\]/.test(val) || /(^|\/)\.\.(\/|$)/.test(val)) {
    return false;
  }
  if (/^\/api\/v1\/(?:admin\/)?catalog\/media\/[a-f0-9]{64}$/.test(val)) return true;
  if (/^\/assets\/[A-Za-z0-9/_%.-]+$/.test(val)) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'https:' && !parsed.username && !parsed.password;
  } catch {
    return false;
  }
}

function normalizeImageSrc(raw: string): string {
  return raw.trim().replace(/^\/api\/v1\/admin\/catalog\/media\//, '/api/v1/catalog/media/');
}

function parseAttributes(attrText: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const regex = /([a-zA-Z][a-zA-Z0-9-]*)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(attrText)) !== null) {
    const name = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[name] = val;
  }
  return attrs;
}

export function sanitizeRichText(input: string | null | undefined): string | null {
  if (input === null || input === undefined) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  // Backward compatibility: preserve plain text without any HTML tags untouched
  if (!/[<>]/.test(trimmed)) {
    return trimmed.slice(0, 40000);
  }

  let cleaned = trimmed.replace(COMMENTS, '').replace(DROP_WITH_CONTENT, '');

  // Replace every HTML tag using strict allowlist
  cleaned = cleaned.replace(/<\s*(\/?)\s*([a-zA-Z][a-zA-Z0-9]*)([^>]*)>/g, (_full, closing: string, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (closing) {
      return VOID_TAGS.has(tag) ? '' : `</${tag}>`;
    }

    const attrs = parseAttributes(rawAttrs || '');
    const safeAttrs: string[] = [];

    if (tag === 'a') {
      if (attrs.href && isSafeHref(attrs.href)) {
        safeAttrs.push(`href="${escapeAttr(attrs.href.trim())}"`);
        safeAttrs.push('target="_blank"');
        safeAttrs.push('rel="noopener noreferrer"');
      }
    } else if (tag === 'img') {
      if (!attrs.src || !isSafeImageSrc(attrs.src)) return '';
      safeAttrs.push(`src="${escapeAttr(normalizeImageSrc(attrs.src))}"`);
      if (attrs.alt !== undefined) safeAttrs.push(`alt="${escapeAttr(attrs.alt.slice(0, 500))}"`);
      if (attrs['data-align'] && /^(left|center|right)$/.test(attrs['data-align'])) {
        safeAttrs.push(`data-align="${attrs['data-align']}"`);
      }
      if (attrs['data-caption']) {
        safeAttrs.push(`data-caption="${escapeAttr(attrs['data-caption'].slice(0, 500))}"`);
      }
      if (attrs['data-asset-id'] && /^[a-f0-9]{64}$/.test(attrs['data-asset-id'])) {
        safeAttrs.push(`data-asset-id="${attrs['data-asset-id']}"`);
      }
    } else if (tag === 'p' || tag === 'h2' || tag === 'h3') {
      const alignMatch = attrs.style?.match(/text-align\s*:\s*(left|center|right|justify)/i);
      const dataAlign = attrs['data-align']?.match(/^(left|center|right|justify)$/i)?.[1];
      const align = (dataAlign ?? alignMatch?.[1])?.toLowerCase();
      if (align) {
        safeAttrs.push(`style="text-align: ${align}"`);
      }
    } else if (tag === 'th' || tag === 'td') {
      const cs = Number(attrs.colspan);
      const rs = Number(attrs.rowspan);
      if (Number.isInteger(cs) && cs >= 2 && cs <= 12) safeAttrs.push(`colspan="${cs}"`);
      if (Number.isInteger(rs) && rs >= 2 && rs <= 12) safeAttrs.push(`rowspan="${rs}"`);
    }

    const attrStr = safeAttrs.length ? ' ' + safeAttrs.join(' ') : '';
    return VOID_TAGS.has(tag) ? `<${tag}${attrStr} />` : `<${tag}${attrStr}>`;
  });

  // Ensure no dangling script/event artifacts or empty-only markup remain
  const plainText = cleaned.replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').trim();
  const hasMedia = /<img\s/i.test(cleaned);
  if (!plainText && !hasMedia) return null;

  return cleaned.trim().slice(0, 40000);
}
