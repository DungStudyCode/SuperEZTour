import { PROPERTY_TYPE_LABELS } from '../product-detail/accommodation/accommodationDataAdapter.js';
import { marketCategory } from '@superez/contracts/marketplace';

/**
 * Pure model helpers for Global Shared Product Card V2.1.
 * Zero React/DOM side effects except the lazy, on-demand per-slug gallery lookup cache.
 */

const secondaryImageCache = new Map();
const secondaryImageInflight = new Map();

export function normalizeCardImageKey(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  try {
    const parsed = new URL(trimmed, 'http://local.invalid');
    return `${parsed.pathname}${parsed.search}`.replace(/\/+$/, '');
  } catch {
    return trimmed.replace(/\/+$/, '');
  }
}

/**
 * Returns the first valid image URL from `mediaList` that is distinct from `coverUrl`.
 * Skips videos, empty strings, and duplicates of the cover image.
 */
export function resolveDistinctSecondaryImageUrl(coverUrl, mediaList, resolveUrl = (u) => u) {
  if (!Array.isArray(mediaList) || mediaList.length === 0) return null;
  const coverResolved = resolveUrl(coverUrl);
  const coverKey = normalizeCardImageKey(coverResolved);

  for (const item of mediaList) {
    if (!item || typeof item !== 'object') continue;
    if (item.kind === 'video') continue;
    const rawUrl = item.url || item.src;
    if (!rawUrl || typeof rawUrl !== 'string') continue;
    const resolved = resolveUrl(rawUrl);
    if (!resolved) continue;
    const key = normalizeCardImageKey(resolved);
    if (!key || (coverKey && key === coverKey)) continue;
    return resolved;
  }
  return null;
}

export function getInlineSecondaryImageUrl(product, resolveUrl) {
  if (!product) return null;
  const coverUrl = product.cover?.url;
  const inlineCandidates = [
    ...(Array.isArray(product.media) ? product.media : []),
    ...(Array.isArray(product.gallery) ? product.gallery : []),
    ...(Array.isArray(product.images) ? product.images : []),
  ];
  return resolveDistinctSecondaryImageUrl(coverUrl, inlineCandidates, resolveUrl);
}

/**
 * Lazy on-demand lookup for a product's 2nd distinct gallery image via the canonical detail endpoint.
 * Never called in bulk on mount; invoked strictly on desktop hover/focus.
 * Results (including `null` when a product has <= 1 distinct image or fetch fails) are cached per slug.
 */
export function fetchSecondaryGalleryImage(slug, coverUrl, resolveUrl) {
  if (!slug || typeof fetch !== 'function') return Promise.resolve(null);
  const cacheKey = `${slug}::${normalizeCardImageKey(resolveUrl(coverUrl))}`;
  if (secondaryImageCache.has(cacheKey)) {
    return Promise.resolve(secondaryImageCache.get(cacheKey));
  }
  if (secondaryImageInflight.has(cacheKey)) {
    return secondaryImageInflight.get(cacheKey);
  }

  const req = fetch(`/api/v1/catalog/products/${encodeURIComponent(slug)}`, {
    headers: { Accept: 'application/json' },
    credentials: 'same-origin',
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      const candidate = data
        ? resolveDistinctSecondaryImageUrl(
            coverUrl || data.cover?.url,
            Array.isArray(data.media) ? data.media : data.gallery,
            resolveUrl
          )
        : null;
      secondaryImageCache.set(cacheKey, candidate);
      return candidate;
    })
    .catch(() => {
      secondaryImageCache.set(cacheKey, null);
      return null;
    })
    .finally(() => {
      secondaryImageInflight.delete(cacheKey);
    });

  secondaryImageInflight.set(cacheKey, req);
  return req;
}

export function resolveCardObjectPosition(product) {
  const custom = product?.cover?.objectPosition;
  if (typeof custom === 'string' && custom.trim()) return custom.trim();
  const cat = marketCategory(product);
  if (cat === 'accommodation') return '50% 50%';
  if (cat === 'golf') return '50% 34%';
  if (cat === 'dining' || cat === 'spa-wellness') return '50% 50%';
  return '50% 42%';
}

export function resolveCardDuration(product, locale, formatCatalogDuration) {
  if (!product) return null;
  const cat = marketCategory(product);
  if (cat === 'honeymoon' && product.durationMinutes && product.durationNights != null) {
    const days = Math.max(1, Math.round(product.durationMinutes / 1440));
    return locale === 'ko'
      ? `${product.durationNights}박 ${days}일`
      : `${days} ngày ${product.durationNights} đêm`;
  }
  if (product.durationLabel?.[locale]) return product.durationLabel[locale];
  // Never fabricate duration for accommodation or tickets without explicit durationMinutes
  if (cat === 'accommodation' && !Number(product.durationMinutes)) return null;
  if (cat === 'golf' && product.serviceFormat === 'flexible' && !Number(product.durationMinutes)) {
    return null;
  }
  if (typeof formatCatalogDuration === 'function') {
    return formatCatalogDuration(product, locale);
  }
  return null;
}

function stayTypeLabel(product, locale) {
  const property = product.accommodation?.property ?? product.property ?? product.accommodation?.profile;
  const type = property?.type || property?.propertyType;
  return PROPERTY_TYPE_LABELS[type]?.[locale] ?? null;
}

/**
 * Returns up to 3 compact, product-specific real highlights `{ iconKey, text }`.
 * Never forces the Private Tour template onto unrelated categories and omits empty fields.
 */
export function resolveAdaptiveHighlights(
  product,
  locale,
  { serviceModes = {}, formats = {}, durationText = null, unitText = '' } = {}
) {
  if (!product) return [];
  const isKo = locale === 'ko';
  const cat = marketCategory(product);
  const items = [];
  const seen = new Set();

  const push = (iconKey, text) => {
    const clean = typeof text === 'string' ? text.trim() : '';
    if (!clean) return;
    const norm = clean.toLowerCase();
    if (seen.has(norm)) return;
    seen.add(norm);
    items.push({ iconKey, text: clean });
  };

  const guestRangeText =
    Number.isInteger(product.minGuests) &&
    Number.isInteger(product.maxGuests) &&
    product.minGuests > 0 &&
    product.maxGuests >= product.minGuests
      ? product.minGuests === product.maxGuests
        ? isKo
          ? `${product.minGuests}명 기준`
          : `Nhóm ${product.minGuests} khách`
        : isKo
          ? `${product.minGuests}~${product.maxGuests}명`
          : `Đoàn ${product.minGuests}–${product.maxGuests} khách`
      : null;

  const serviceModeText =
    product.serviceMode && serviceModes[product.serviceMode]
      ? serviceModes[product.serviceMode][isKo ? 0 : 1]
      : null;

  const formatText =
    product.serviceFormat && formats[product.serviceFormat]
      ? formats[product.serviceFormat][isKo ? 0 : 1]
      : null;

  if (cat === 'private-tours') {
    push('shield', serviceModeText || (isKo ? '100% 프라이빗 투어' : 'Tour riêng 100%'));
    if (guestRangeText) push('users', guestRangeText);
    else if (formatText && formatText !== durationText) push('compass', formatText);
  } else if (cat === 'honeymoon') {
    push('heart', isKo ? '커플 2인 전용 패키지' : 'Gói riêng cho 2 người');
    if (serviceModeText) push('shield', serviceModeText);
  } else if (cat === 'daily-tours') {
    if (formatText) push('compass', formatText);
    if (serviceModeText) push('car', serviceModeText);
    if (guestRangeText) push('users', guestRangeText);
  } else if (cat === 'accommodation') {
    const stayType = stayTypeLabel(product, locale);
    if (stayType) push('bed', stayType);
    if (guestRangeText) push('users', guestRangeText);
    if (unitText) push('tag', unitText);
  } else if (cat === 'golf') {
    if (Array.isArray(product.packageTiers) && product.packageTiers.length > 0) {
      push(
        'flag',
        isKo
          ? `${product.packageTiers.length}개 라운드 패키지 옵션`
          : `${product.packageTiers.length} lựa chọn gói golf`
      );
    } else if (product.holes) {
      push('flag', isKo ? `${product.holes}홀 코스` : `Sân ${product.holes} hố`);
    } else {
      push('flag', isKo ? '골프 라운드 서비스' : 'Dịch vụ vòng golf');
    }
    if (unitText) push('tag', unitText);
  } else if (cat === 'cruises') {
    if (guestRangeText) push('users', guestRangeText);
    if (formatText) push('compass', formatText);
  } else if (cat === 'private-transport') {
    if (guestRangeText) push('users', guestRangeText);
    push('car', formatText || (isKo ? '전용 차량 서비스' : 'Xe riêng đưa đón'));
  } else if (cat === 'local-guides') {
    push('users', isKo ? '전담 현지 가이드' : 'Hướng dẫn viên riêng');
  }

  // Fill remaining slots with real authored highlights from the product record
  if (items.length < 2 && Array.isArray(product.highlights?.[locale])) {
    for (const h of product.highlights[locale]) {
      push('sparkle', h);
      if (items.length >= 2) break;
    }
  }

  if (items.length < 2 && Array.isArray(product.content)) {
    for (const entry of product.content) {
      if (entry?.kind === 'highlight') {
        push('sparkle', entry.body?.[locale]);
        if (items.length >= 2) break;
      }
    }
  }

  // Last resort: concise summary line so card body has authentic context
  if (items.length === 0 && product.summary?.[locale]) {
    push('sparkle', product.summary[locale]);
  }

  return items.slice(0, 2);
}

/**
 * Splits experience / category tags into max 2 visible pills plus expandable extras.
 */
export function resolveCardTags(product, locale, categoryName, travelStyleLabels = {}) {
  const tags = [];
  const seen = new Set();

  const pushUnique = (label) => {
    const clean = typeof label === 'string' ? label.trim() : '';
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    tags.push(clean);
  };

  if (Array.isArray(product?.styles)) {
    for (const id of product.styles) {
      const label = travelStyleLabels[id]?.[locale];
      if (label) pushUnique(label);
    }
  }

  // Add category pill when it adds distinct context (avoid duplicate)
  if (categoryName) {
    if (tags.length === 0 || (tags.length === 1 && categoryName.length <= 24)) {
      pushUnique(categoryName);
    }
  }

  return {
    allTags: tags,
    visibleTags: tags.slice(0, 2),
    extraTags: tags.slice(2),
    extraCount: Math.max(0, tags.length - 2),
  };
}

/**
 * Picks a sensible semantic icon key from highlight text when authored as freeform string.
 */
export function inferHighlightIconKey(item, index = 0) {
  if (item?.iconKey && item.iconKey !== 'sparkle') return item.iconKey;
  const lower = String(item?.text ?? '').toLowerCase();
  if (/golf|골프|hố|홀|round|라운드/.test(lower)) return 'flag';
  if (/villa|resort|khách sạn|호텔|리조트|빌라|phòng|객실/.test(lower)) return 'bed';
  if (/cặp đôi|2 người|커플|허니문|honeymoon/.test(lower)) return 'heart';
  if (/riêng tư|độc lập|không ghép|단독|프라이빗|private|100%/.test(lower)) return 'shield';
  if (/xe riêng|limousine|tài xế|차량|기사|픽업|hdv|hướng dẫn|가이드/.test(lower)) return 'car';
  if (/khách|nhóm|인원|명|đoàn/.test(lower)) return 'users';
  return index === 0 ? 'shield' : 'sparkle';
}
