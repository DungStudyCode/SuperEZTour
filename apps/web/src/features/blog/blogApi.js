import {marketCategory} from '@superez/contracts/marketplace';
/**
 * Shared Signature Travel Journal Canonical API Client & Live Catalog Product Resolver
 *
 * Production safety:
 * - In production builds (`import.meta.env.DEV === false`), reads EXCLUSIVELY from
 *   canonical `/api/v1/blog/*` endpoints (returning strictly PUBLISHED articles).
 *   Zero static JSON is bundled into production builds (dead-code eliminated by Vite).
 * - In local development review (`import.meta.env.DEV === true`), attempts canonical API
 *   and Admin Draft Preview first, and only falls back to the local dev review dataset
 *   (all DRAFT articles, publishedAt: null) when no published/preview items exist yet.
 */
import { catalogPaths, readCatalog } from '../../pages/Marketplace/catalogClient.js';
import {
  formatCanonicalProductPrice,
  resolveProductCoverSrc,
  resolveProductDetailUrl,
  resolveProductSummary,
  resolveProductTitle,
} from '../destinations/components/CommerceHub/da-nang.commerce-hub.config.js';
import { getBlogDestinationConfig } from './blogDestinationConfig.js';

export const SERVICE_CATEGORY_META = Object.freeze({
  'private-tours': {
    vi: 'Tour riêng Đà Nẵng',
    ko: '다낭 단독 투어',
    mediaId: 'journal-ba-na',
    hubCategory: 'private-tours',
    catalogCategories: ['private-tours'],
  },
  accommodation: {
    vi: 'Khách sạn & Resort',
    ko: '호텔·리조트',
    mediaId: 'journal-resort',
    hubCategory: 'accommodation',
    catalogCategories: ['accommodation'],
  },
  'tours-experiences': {
    vi: 'Tour & Trải nghiệm',
    ko: '투어·체험',
    mediaId: 'journal-hoi-an',
    hubCategory: 'experiences',
    catalogCategories: ['daily-tours', 'cruises'],
  },
  golf: {
    vi: 'Golf Đà Nẵng',
    ko: '다낭 골프',
    mediaId: 'journal-golf',
    hubCategory: 'golf',
    catalogCategories: ['golf'],
  },
  'tickets-vouchers': {
    vi: 'Vé & Voucher',
    ko: '티켓·바우처',
    mediaId: 'journal-food',
    hubCategory: 'tickets-vouchers',
    catalogCategories: ['attraction-tickets', 'spa-wellness'],
  },
  essentials: {
    vi: 'Tiện ích du lịch',
    ko: '여행 편의 서비스',
    mediaId: 'journal-transport',
    hubCategory: 'essentials',
    catalogCategories: ['private-transport', 'local-guides'],
  },
});

export function getServiceCategoryMeta(serviceKey, destinationId = 'da-nang') {
  const base = SERVICE_CATEGORY_META[serviceKey] || SERVICE_CATEGORY_META['private-tours'];
  const destCfg = getBlogDestinationConfig(destinationId);
  const override = destCfg?.serviceLabels?.[serviceKey] || destCfg?.serviceLabels?.['private-tours'];
  if (!override) return base;
  return {
    ...base,
    vi: override.vi || base.vi,
    ko: override.ko || base.ko,
    mediaId: override.mediaId || base.mediaId,
  };
}

function computeReadingMinutesFromSections(sections = [], locale = 'vi') {
  const text = sections
    .flatMap((s) => [s.heading || '', ...(s.paragraphs || [])])
    .join(' ')
    .trim();
  if (!text) return 1;
  if (locale === 'ko') {
    return Math.max(1, Math.ceil(text.replace(/\s+/g, '').length / 480));
  }
  return Math.max(1, Math.ceil(text.split(/\s+/).filter(Boolean).length / 220));
}

function normalizeImportedArticleForDevPreview(raw) {
  const sectionsKo = (raw.sections || []).map((s) => ({
    id: s.id,
    heading: s.heading?.ko || '',
    paragraphs: s.paragraphs?.ko || [],
  }));
  const sectionsVi = (raw.sections || []).map((s) => ({
    id: s.id,
    heading: s.heading?.vi || '',
    paragraphs: s.paragraphs?.vi || [],
  }));
  return {
    id: raw.id,
    slug: raw.slug,
    status: 'DRAFT',
    author: raw.author || 'Super EZ Tour Editorial',
    publishedAt: null,
    editorialCheckedAt: raw.editorialCheckedAt || null,
    featuredOrder: raw.featuredOrder ?? null,
    coverMediaId: raw.coverMediaId || null,
    inlineMediaIds: raw.inlineMediaIds || [],
    inlineCaptions: raw.inlineCaptions || {},
    discoveryLink: raw.discoveryLink || null,
    tags: raw.tags || [],
    isAiIllustration: Boolean(raw.isAiIllustration || raw.coverMediaId?.startsWith('journal-')),
    relatedServiceCategory: raw.relatedServiceCategory || null,
    destinationSlugs: raw.destinationSlugs || ['da-nang'],
    categoryId: raw.categoryId,
    categoryIds: [raw.categoryId],
    relatedProductIds: raw.relatedProductIds || [],
    sources: raw.sources || [],
    revision: 1,
    updatedAt: null,
    readingMinutes: {
      ko: computeReadingMinutesFromSections(sectionsKo, 'ko'),
      vi: computeReadingMinutesFromSections(sectionsVi, 'vi'),
    },
    title: raw.title,
    excerpt: raw.excerpt,
    seo: raw.seo || { ko: { title: '', description: '' }, vi: { title: '', description: '' } },
    sections: { ko: sectionsKo, vi: sectionsVi },
  };
}

const devPreviewCache = new Map();

async function loadDevOnlyDraftPackage(destination = null) {
  if (!import.meta.env.DEV) return null;
  const cacheKey = destination || '__all__';
  if (!devPreviewCache.has(cacheKey)) {
    const qs = destination ? `?destination=${encodeURIComponent(destination)}` : '';
    const p = fetch(`/__dev/blog-draft-preview.json${qs}`, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((raw) => {
        if (!raw) return null;
        return {
          categories: (raw.categories || []).map((c, idx) => ({
            id: c.id,
            sortOrder: idx + 1,
            coverMediaId: c.coverMediaId || null,
            name: c.name,
            articleCount: (raw.articles || []).filter((a) => a.categoryId === c.id).length,
          })),
          articles: (raw.articles || []).map(normalizeImportedArticleForDevPreview),
        };
      })
      .catch(() => null);
    devPreviewCache.set(cacheKey, p);
  }
  return devPreviewCache.get(cacheKey);
}

async function fetchJson(url, signal) {
  const res = await fetch(url, {
    credentials: 'same-origin',
    headers: { Accept: 'application/json' },
    signal,
  });
  if (!res.ok) {
    const err = new Error(`HTTP ${res.status}`);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

function scoreRelatedArticle(base, candidate) {
  if (!base || !candidate || candidate.slug === base.slug) return -1;
  let score = 0;
  if (candidate.categoryId === base.categoryId) score += 10;
  const baseDests = new Set(base.destinationSlugs || []);
  if ((candidate.destinationSlugs || []).some((d) => baseDests.has(d))) score += 4;
  if (base.relatedServiceCategory && candidate.relatedServiceCategory === base.relatedServiceCategory) {
    score += 3;
  }
  const baseTags = new Set((base.tags || []).map((t) => String(t).toLowerCase()));
  for (const tag of candidate.tags || []) {
    if (baseTags.has(String(tag).toLowerCase())) score += 2;
  }
  return score;
}

/**
 * Fetches blog listing & categories from canonical API.
 * Strictly returns ONLY PUBLISHED articles in production; supports DRAFT review in DEV.
 */
export async function loadBlogListing({ destination = null, signal } = {}) {
  const qs = new URLSearchParams({ limit: '50' });
  if (destination) qs.set('destination', destination);

  try {
    const [catData, listData] = await Promise.all([
      fetchJson(`/api/v1/blog/categories${destination ? `?destination=${encodeURIComponent(destination)}` : ''}`, signal),
      fetchJson(`/api/v1/blog/articles?${qs.toString()}`, signal),
    ]);

    if (listData.items && listData.items.length > 0) {
      return {
        categories: catData.categories || [],
        articles: listData.items,
        source: 'canonical-public-api',
        isDraftPreview: false,
      };
    }

    if (import.meta.env.DEV) {
      try {
        const preview = await fetchJson(`/api/v1/admin/blog/preview/articles?${qs.toString()}`, signal);
        if (Array.isArray(preview.items) && preview.items.length > 0) {
          return {
            categories: preview.categories || catData.categories || [],
            articles: preview.items,
            source: 'canonical-admin-preview-api',
            isDraftPreview: preview.items.some((a) => a.status !== 'PUBLISHED'),
          };
        }
      } catch {
        // Not signed into Admin or endpoint not deployed on remote bridge yet
      }

      const devPkg = await loadDevOnlyDraftPackage(destination);
      if (devPkg) {
        const filtered = destination
          ? devPkg.articles.filter((a) => a.destinationSlugs.includes(destination))
          : devPkg.articles;
        return {
          categories: devPkg.categories.map((c) => ({
            ...c,
            articleCount: filtered.filter((a) => a.categoryId === c.id).length,
          })),
          articles: filtered,
          source: 'local-dev-draft-preview',
          isDraftPreview: true,
        };
      }
    }

    return {
      categories: catData.categories || [],
      articles: [],
      source: 'canonical-public-api',
      isDraftPreview: false,
    };
  } catch (err) {
    if (err?.name === 'AbortError') throw err;

    if (import.meta.env.DEV) {
      const devPkg = await loadDevOnlyDraftPackage(destination);
      if (devPkg) {
        const filtered = destination
          ? devPkg.articles.filter((a) => a.destinationSlugs.includes(destination))
          : devPkg.articles;
        return {
          categories: devPkg.categories.map((c) => ({
            ...c,
            articleCount: filtered.filter((a) => a.categoryId === c.id).length,
          })),
          articles: filtered,
          source: 'local-dev-draft-preview',
          isDraftPreview: true,
        };
      }
    }

    return {
      categories: [],
      articles: [],
      source: 'unavailable',
      isDraftPreview: false,
      error: err?.message || 'Unable to load blog articles',
    };
  }
}

export async function loadBlogArticleDetail({ slug, destination = null, signal } = {}) {
  try {
    const data = await fetchJson(`/api/v1/blog/articles/${encodeURIComponent(slug)}`, signal);
    return {
      article: data.article,
      relatedArticles: data.relatedArticles || [],
      relatedProducts: data.relatedProducts || [],
      source: 'canonical-public-api',
      isDraftPreview: data.article?.status !== 'PUBLISHED',
    };
  } catch (err) {
    if (err?.name === 'AbortError') throw err;

    if (import.meta.env.DEV) {
      try {
        const preview = await fetchJson(
          `/api/v1/admin/blog/articles/${encodeURIComponent(slug)}/preview`,
          signal,
        );
        if (preview?.article) {
          const listing = await loadBlogListing({ destination, signal });
          const relatedArticles = listing.articles
            .filter((x) => x.slug !== preview.article.slug)
            .sort((a, b) => scoreRelatedArticle(preview.article, b) - scoreRelatedArticle(preview.article, a))
            .slice(0, 3);
          return {
            article: preview.article,
            relatedArticles,
            relatedProducts: preview.relatedProducts || [],
            categories: listing.categories || [],
            source: 'canonical-admin-preview-api',
            isDraftPreview: preview.article.status !== 'PUBLISHED',
          };
        }
      } catch {
        // Fallback to local DEV draft preview package
      }

      const devPkg = await loadDevOnlyDraftPackage(destination);
      if (devPkg) {
        const found = devPkg.articles.find(
          (a) => a.slug === slug && (!destination || a.destinationSlugs.includes(destination)),
        );
        if (found) {
          const sameDest = devPkg.articles.filter(
            (x) =>
              x.slug !== found.slug &&
              (!destination || x.destinationSlugs.includes(destination)),
          );
          const relatedArticles = [...sameDest]
            .sort((a, b) => scoreRelatedArticle(found, b) - scoreRelatedArticle(found, a))
            .slice(0, 3);
          return {
            article: found,
            relatedArticles,
            relatedProducts: [],
            categories: devPkg.categories,
            source: 'local-dev-draft-preview',
            isDraftPreview: true,
          };
        }
      }
    }

    return { article: null, relatedArticles: [], relatedProducts: [], notFound: true };
  }
}

/**
 * Resolves REAL sellable Shared Catalog products from live `/api/v1/catalog/products`
 * matching an article's `relatedServiceCategory` & destination.
 * Never invents product IDs or prices; returns verified Commerce Hub deep link as fallback.
 */
export async function resolveLiveRelatedProducts(article, locale = 'ko', signal) {
  const destId = article?.destinationSlugs?.[0] || 'da-nang';
  const serviceKey = article?.relatedServiceCategory || 'private-tours';
  const meta = getServiceCategoryMeta(serviceKey, destId);
  const destCfg = getBlogDestinationConfig(destId);
  const commerceUrl = destCfg?.itineraryPath
    ? `${destCfg.itineraryPath}?category=${meta.hubCategory}`
    : `/marketplace?destination=${encodeURIComponent(destId)}`;

  try {
    const res = await readCatalog(
      catalogPaths.products({ destination: destId, limit: '30', page: '1' }),
      signal,
    );
    const items = Array.isArray(res?.items) ? res.items : [];
    const liveMatches = items
      .filter(
        (p) =>
          !p.illustrative &&
          ['open', 'inquiry'].includes(p.salesStatus) &&
          meta.catalogCategories.includes(marketCategory(p)),
      )
      .sort((a, b) => (b.salesStatus === 'open' ? 1 : 0) - (a.salesStatus === 'open' ? 1 : 0))
      .slice(0, 2)
      .map((p) => ({
        id: p.id,
        slug: p.slug,
        title: resolveProductTitle(p, locale),
        summary: resolveProductSummary(p, locale),
        coverSrc: resolveProductCoverSrc(p),
        detailUrl: resolveProductDetailUrl(p),
        price: formatCanonicalProductPrice(p, locale),
        salesStatus: p.salesStatus,
      }));

    return {
      serviceMeta: meta,
      commerceUrl,
      products: liveMatches,
    };
  } catch {
    return {
      serviceMeta: meta,
      commerceUrl,
      products: [],
    };
  }
}
