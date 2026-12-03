import React from 'react';
import { adminMediaUrl } from '../media/uploadService';

const ALLOWED_TAGS = new Set([
  'h2', 'h3', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's',
  'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
]);

function safeHref(raw: string | null): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (/^mailto:[^\s<>"]+@[^\s<>"]+$/i.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

function safeImgSrc(raw: string | null, useAdminProxy: boolean): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /(^|\/)\.\.(\/|$)/.test(trimmed)) return null;
  if (/^\/api\/v1\/(?:admin\/)?catalog\/media\/[a-f0-9]{64}$/.test(trimmed)) {
    return useAdminProxy ? adminMediaUrl(trimmed) : trimmed.replace(/^\/api\/v1\/admin\/catalog\/media\//, '/api/v1/catalog/media/');
  }
  if (/^\/assets\/[A-Za-z0-9/_%.-]+$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

function renderNode(node: ChildNode, key: string, useAdminProxy: boolean): React.ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  if (!ALLOWED_TAGS.has(tag)) {
    // Render text children of unknown inline wrappers safely; drop dangerous blocks
    if (['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form'].includes(tag)) return null;
    const children = Array.from(el.childNodes).map((child, idx) => renderNode(child, `${key}-${idx}`, useAdminProxy));
    return <React.Fragment key={key}>{children}</React.Fragment>;
  }

  if (tag === 'br') return <br key={key} />;
  if (tag === 'hr') return <hr key={key} />;

  if (tag === 'img') {
    const src = safeImgSrc(el.getAttribute('src'), useAdminProxy);
    if (!src) return null;
    const alt = el.getAttribute('alt') ?? '';
    const caption = el.getAttribute('data-caption') ?? '';
    const align = el.getAttribute('data-align') ?? 'center';
    const alignClass =
      align === 'left' ? 'rt-align-left' : align === 'right' ? 'rt-align-right' : 'rt-align-center';
    return (
      <figure key={key} className={`rt-figure ${alignClass}`}>
        <img src={src} alt={alt} loading="lazy" />
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
    );
  }

  const children = Array.from(el.childNodes).map((child, idx) => renderNode(child, `${key}-${idx}`, useAdminProxy));
  const props: Record<string, unknown> = { key };

  if (tag === 'a') {
    const href = safeHref(el.getAttribute('href'));
    if (!href) return <span key={key}>{children}</span>;
    props.href = href;
    props.target = '_blank';
    props.rel = 'noopener noreferrer';
  }

  if (tag === 'p' || tag === 'h2' || tag === 'h3') {
    const alignMatch = el.getAttribute('style')?.match(/text-align\s*:\s*(left|center|right|justify)/i);
    if (alignMatch) {
      props.style = { textAlign: alignMatch[1].toLowerCase() };
    }
  }

  if (tag === 'th' || tag === 'td') {
    const cs = Number(el.getAttribute('colspan'));
    const rs = Number(el.getAttribute('rowspan'));
    if (Number.isInteger(cs) && cs >= 2 && cs <= 12) props.colSpan = cs;
    if (Number.isInteger(rs) && rs >= 2 && rs <= 12) props.rowSpan = rs;
  }

  return React.createElement(tag, props, children);
}

interface SafeRichTextViewProps {
  html?: string | null;
  className?: string;
  useAdminProxy?: boolean;
}

/**
 * Pure React AST Rich Text Renderer (zero dangerouslySetInnerHTML).
 * Backward-compatible with legacy plain text overviews.
 */
export function SafeRichTextView({ html, className, useAdminProxy = true }: SafeRichTextViewProps) {
  if (!html || !html.trim()) return null;
  const trimmed = html.trim();

  // Plain-text backward compatibility (AC16)
  if (!/<[a-z][\s\S]*>/i.test(trimmed)) {
    const paragraphs = trimmed.split(/\n{2,}/).filter((p) => p.trim());
    return (
      <div className={className}>
        {paragraphs.map((p, idx) => (
          <p key={idx} style={{ whiteSpace: 'pre-line' }}>
            {p.trim()}
          </p>
        ))}
      </div>
    );
  }

  if (typeof DOMParser === 'undefined') {
    return <div className={className}>{trimmed.replace(/<[^>]+>/g, ' ')}</div>;
  }

  const doc = new DOMParser().parseFromString(trimmed, 'text/html');
  const nodes = Array.from(doc.body.childNodes).map((node, idx) => renderNode(node, `n-${idx}`, useAdminProxy));
  return <div className={className}>{nodes}</div>;
}
