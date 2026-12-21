/**
 * WEB-UX-26 · Blog SEO Head & Structured Data Manager
 * - Sets locale-aware title, meta description, canonical link, hreflang alternates, OG tags.
 * - Strictly sets `robots="noindex, nofollow"` and omits Article JSON-LD for DRAFT articles.
 * - Emits schema.org Article JSON-LD ONLY when `article.status === 'PUBLISHED' && article.publishedAt`.
 */
import { useEffect } from 'react';

function upsertMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!content) {
    if (el) el.remove();
    return null;
  }
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
  return el;
}

function upsertLink(rel, href, extra = {}) {
  const selector = extra.hreflang
    ? `link[rel="${rel}"][hreflang="${extra.hreflang}"]`
    : `link[rel="${rel}"]`;
  let el = document.head.querySelector(selector);
  if (!href) {
    if (el) el.remove();
    return null;
  }
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    for (const [k, v] of Object.entries(extra)) el.setAttribute(k, v);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
  return el;
}

export function useBlogSeo({
  title,
  description,
  canonicalPath,
  imageUrl,
  locale = 'ko',
  isDraft = false,
  article = null,
}) {
  useEffect(() => {
    if (typeof document === 'undefined' || typeof window === 'undefined') return undefined;

    const prevTitle = document.title;
    const prevLang = document.documentElement.lang;
    const origin = window.location.origin;
    const canonicalUrl = canonicalPath ? `${origin}${canonicalPath}` : window.location.href;
    const absImage = imageUrl
      ? imageUrl.startsWith('http')
        ? imageUrl
        : `${origin}${imageUrl}`
      : '';

    document.documentElement.lang = locale;
    if (title) document.title = title;

    upsertMeta('name', 'description', description || '');
    upsertMeta('name', 'robots', isDraft ? 'noindex, nofollow' : 'index, follow');
    upsertMeta('property', 'og:title', title || '');
    upsertMeta('property', 'og:description', description || '');
    upsertMeta('property', 'og:type', article ? 'article' : 'website');
    if (absImage) upsertMeta('property', 'og:image', absImage);

    upsertLink('canonical', canonicalUrl);
    upsertLink('alternate', `${canonicalUrl}${canonicalUrl.includes('?') ? '&' : '?'}lang=ko`, { hreflang: 'ko' });
    upsertLink('alternate', `${canonicalUrl}${canonicalUrl.includes('?') ? '&' : '?'}lang=vi`, { hreflang: 'vi' });

    const ldId = 'superez-blog-article-ldjson';
    const existingLd = document.getElementById(ldId);
    if (existingLd) existingLd.remove();

    const bcId = 'superez-blog-breadcrumb-ldjson';
    const existingBc = document.getElementById(bcId);
    if (existingBc) existingBc.remove();

    // STRICT: Emit Article & BreadcrumbList JSON-LD ONLY for published articles with real publishedAt
    if (article && !isDraft && article.status === 'PUBLISHED' && article.publishedAt) {
      const script = document.createElement('script');
      script.id = ldId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description,
        image: absImage ? [absImage] : undefined,
        datePublished: article.publishedAt,
        dateModified: article.updatedAt || article.publishedAt,
        author: {
          '@type': 'Organization',
          name: article.author || 'Super EZ Tour Editorial',
        },
        publisher: {
          '@type': 'Organization',
          name: 'Super EZ Tour',
        },
        mainEntityOfPage: canonicalUrl,
        inLanguage: locale,
      });
      document.head.appendChild(script);

      const destSlug = article.destinationSlugs?.[0] || '';
      const listItems = [
        { '@type': 'ListItem', position: 1, name: 'Super EZ Tour', item: origin },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Travel Journal',
          item: destSlug ? `${origin}/destinations/${destSlug}/blog` : `${origin}/blog`,
        },
        { '@type': 'ListItem', position: 3, name: title, item: canonicalUrl },
      ];
      const bcScript = document.createElement('script');
      bcScript.id = bcId;
      bcScript.type = 'application/ld+json';
      bcScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: listItems,
      });
      document.head.appendChild(bcScript);
    }

    return () => {
      document.title = prevTitle;
      document.documentElement.lang = prevLang || 'ko';
      const ld = document.getElementById(ldId);
      if (ld) ld.remove();
      const bc = document.getElementById(bcId);
      if (bc) bc.remove();
    };
  }, [title, description, canonicalPath, imageUrl, locale, isDraft, article]);
}
