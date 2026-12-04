import React from 'react';

const ALLOWED_TAGS = new Set([
  'h2', 'h3', 'p', 'br', 'hr', 'strong', 'b', 'em', 'i', 'u', 's',
  'ul', 'ol', 'li', 'blockquote', 'a', 'img', 'figure', 'figcaption',
  'table', 'thead', 'tbody', 'tr', 'th', 'td',
]);

function safeHref(raw) {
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

function safeImgSrc(raw) {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || /(^|\/)\.\.(\/|$)/.test(trimmed)) return null;
  if (/^\/api\/v1\/(?:admin\/)?catalog\/media\/[a-f0-9]{64}$/.test(trimmed)) return trimmed;
  if (/^\/assets\/[A-Za-z0-9/_%.-]+$/.test(trimmed)) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' ? trimmed : null;
  } catch {
    return null;
  }
}

function renderSafeNode(node, key) {
  if (node.nodeType === Node.TEXT_NODE) return node.textContent;
  if (node.nodeType !== Node.ELEMENT_NODE) return null;

  const tag = node.tagName.toLowerCase();
  if (!ALLOWED_TAGS.has(tag)) {
    if (['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math', 'form'].includes(tag)) return null;
    const kids = Array.from(node.childNodes).map((c, i) => renderSafeNode(c, `${key}-${i}`));
    return <React.Fragment key={key}>{kids}</React.Fragment>;
  }

  if (tag === 'br') return <br key={key} />;
  if (tag === 'hr') return <hr key={key} />;

  if (tag === 'img') {
    const src = safeImgSrc(node.getAttribute('src'));
    if (!src) return null;
    const alt = node.getAttribute('alt') || '';
    const caption = node.getAttribute('data-caption') || '';
    const align = node.getAttribute('data-align') || 'center';
    return (
      <figure
        key={key}
        style={{
          margin: '14px 0',
          textAlign: align === 'left' ? 'left' : align === 'right' ? 'right' : 'center',
        }}
      >
        <img
          src={src}
          alt={alt}
          loading="lazy"
          style={{ maxWidth: '100%', height: 'auto', borderRadius: 10 }}
        />
        {caption && (
          <figcaption style={{ marginTop: 6, fontSize: '0.84rem', color: '#5c6f84' }}>
            {caption}
          </figcaption>
        )}
      </figure>
    );
  }

  const kids = Array.from(node.childNodes).map((c, i) => renderSafeNode(c, `${key}-${i}`));
  const props = { key };

  if (tag === 'a') {
    const href = safeHref(node.getAttribute('href'));
    if (!href) return <span key={key}>{kids}</span>;
    props.href = href;
    props.target = '_blank';
    props.rel = 'noopener noreferrer';
  }

  if (tag === 'p' || tag === 'h2' || tag === 'h3') {
    const alignMatch = node.getAttribute('style')?.match(/text-align\s*:\s*(left|center|right|justify)/i);
    if (alignMatch) props.style = { textAlign: alignMatch[1].toLowerCase() };
  }

  if (tag === 'th' || tag === 'td') {
    const cs = Number(node.getAttribute('colspan'));
    const rs = Number(node.getAttribute('rowspan'));
    if (Number.isInteger(cs) && cs >= 2 && cs <= 12) props.colSpan = cs;
    if (Number.isInteger(rs) && rs >= 2 && rs <= 12) props.rowSpan = rs;
  }

  return React.createElement(tag, props, kids);
}

/**
 * Pure React AST Rich Text Renderer for Customer Product Detail (AC15 & AC16).
 * Zero dangerouslySetInnerHTML; renders legacy plain text identically to <p>.
 */
export function SafeRichTextOverview({ text, className = '' }) {
  if (!text || !text.trim()) return null;
  const trimmed = text.trim();

  if (!/<[a-z][\s\S]*>/i.test(trimmed)) {
    return <p className={className || undefined}>{trimmed}</p>;
  }

  if (typeof DOMParser === 'undefined') {
    return <p className={className || undefined}>{trimmed.replace(/<[^>]+>/g, ' ')}</p>;
  }

  const doc = new DOMParser().parseFromString(trimmed, 'text/html');
  const nodes = Array.from(doc.body.childNodes).map((node, i) => renderSafeNode(node, `ov-${i}`));
  return <div className={`pd-rich-overview ${className}`.trim()}>{nodes}</div>;
}
