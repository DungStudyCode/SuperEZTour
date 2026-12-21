/**
 * Super EZ Tour — WEB-UX-17 · Da Nang Commerce Hub Configuration & Canonical Helpers
 *
 * Reusable foundation designed for all 10 destinations (currently activated for `da-nang`).
 * Strictly driven by live canonical PostgreSQL Catalog API DTOs — zero hardcoded prices,
 * zero hardcoded product counts, zero hardcoded FX conversions, zero fake products.
 */
import { marketPrice } from '@superez/contracts/marketplace';
import { getDaNangMediaSrc } from '../../data/media/da-nang.media.js';
import {
  basisLabel,
  formatCatalogDuration,
  formatCatalogPriceAmount,
  mediaUrl,
} from '../../../../pages/Marketplace/marketplaceData.js';
import { productDetailPath } from '../../../../pages/Marketplace/paths.js';
import { approvedPreviewMedia } from '../../../../pages/Marketplace/approvedCatalogPreview.js';
import { isTravelEssentialProduct } from '../DaNang/Commerce/catalogApiAdapter.js';

export const HUB_CATEGORY_KEYS = Object.freeze([
  'private-tours',
  'accommodation',
  'experiences',
  'golf',
  'tickets-vouchers',
  'essentials',
]);

export const HASH_TO_HUB_CATEGORY = Object.freeze({
  'private-packages': 'private-tours',
  services: 'private-tours',
  accommodation: 'accommodation',
  'daily-tours': 'experiences',
  golf: 'golf',
  vouchers: 'tickets-vouchers',
  essentials: 'essentials',
  'pq-cat-private-tours': 'private-tours',
  'pq-cat-accommodation': 'accommodation',
  'pq-cat-experiences': 'experiences',
  'pq-cat-golf': 'golf',
  'pq-cat-attraction-tickets': 'tickets-vouchers',
  'pq-cat-dining': 'tickets-vouchers',
  'pq-cat-spa-wellness': 'tickets-vouchers',
  'pq-cat-private-transport': 'essentials',
  'pq-cat-local-guides': 'essentials',
  'pq-cat-cruises': 'experiences',
});

export const DA_NANG_COMMERCE_HUB_CONFIG = Object.freeze({
  destinationId: 'da-nang',
  heroImage: getDaNangMediaSrc('city-arrival-panorama'),
  heroImagePosition: '50% 42%',
  heroTitle: {
    vi: 'Khám phá dịch vụ Đà Nẵng',
    ko: '다낭 여행 상품 둘러보기',
  },
  heroSlogan: {
    vi: 'Tour riêng 100% · Không ghép đoàn.',
    ko: '100% 단독 투어 · 다른 팀과 합류 없이',
  },
  searchPlaceholder: {
    vi: 'Tìm tour riêng, golf, khách sạn, vé tham quan, xe riêng...',
    ko: '프라이빗 투어, 골프, 리조트, 입장권, 전용 차량 검색...',
  },
  quickSearchChips: Object.freeze([
    { id: 'private-tours', category: 'private-tours', vi: 'Tour riêng', ko: '프라이빗 투어' },
    { id: 'golf', category: 'golf', vi: 'Golf Đà Nẵng', ko: '다낭 골프' },
    { id: 'accommodation', category: 'accommodation', vi: 'Resort & Villa', ko: '리조트 · 빌라' },
    { id: 'tickets-vouchers', category: 'tickets-vouchers', vi: 'Vé & Spa', ko: '입장권 · 스파' },
    { id: 'essentials', category: 'essentials', vi: 'Xe riêng · eSIM', ko: '전용차량 · eSIM' },
  ]),
  categories: Object.freeze([
    {
      key: 'private-tours',
      index: '01',
      icon: 'private-tours',
      hash: 'private-packages',
      label: { vi: 'Tour riêng', ko: '프라이빗 투어' },
      shortDesc: {
        vi: 'Hành trình thiết kế riêng 100%, xe riêng & hướng dẫn viên đồng hành.',
        ko: '우리 일행만을 위한 100% 단독 일정과 전담 케어.',
      },
      image: getDaNangMediaSrc('holiday-family-resort'),
      objectPosition: '50% 42%',
    },
    {
      key: 'accommodation',
      index: '02',
      icon: 'accommodation',
      hash: 'accommodation',
      label: { vi: 'Lưu trú', ko: '숙소 · 리조트' },
      shortDesc: {
        vi: 'Khách sạn 5 sao, resort ven biển Mỹ Khê – Non Nước và villa riêng tư.',
        ko: '미케·논느억 해변 5성급 리조트, 부티크 호텔 & 풀빌라.',
      },
      image: getDaNangMediaSrc('holiday-resort-spa'),
      objectPosition: '50% 44%',
    },
    {
      key: 'experiences',
      index: '03',
      icon: 'experiences',
      hash: 'daily-tours',
      label: { vi: 'Tour & Trải nghiệm', ko: '데이투어 · 체험' },
      shortDesc: {
        vi: 'Tour trong ngày Hội An, Bà Nà, du thuyền sông Hàn và trải nghiệm bản địa.',
        ko: '호이안·바나힐 데이투어, 한강 크루즈 및 로컬 체험.',
      },
      image: getDaNangMediaSrc('heritage-hoi-an-lanterns'),
      objectPosition: '50% 48%',
    },
    {
      key: 'golf',
      index: '04',
      icon: 'golf',
      hash: 'golf',
      label: { vi: 'Golf', ko: '골프' },
      shortDesc: {
        vi: 'Các sân golf đẳng cấp Đà Nẵng – Bà Nà Hills với gói chơi linh hoạt.',
        ko: '바나힐 골프 클럽 등 다낭 명문 코스 라운드 패키지.',
      },
      image: getDaNangMediaSrc('holiday-coastal-golf'),
      objectPosition: '50% 50%',
    },
    {
      key: 'tickets-vouchers',
      index: '05',
      icon: 'tickets-vouchers',
      hash: 'vouchers',
      label: { vi: 'Vé & Voucher', ko: '입장권 · 바우처' },
      shortDesc: {
        vi: 'Vé tham quan điểm nổi bật, thực đơn hải sản và liệu trình spa thư giãn.',
        ko: '주요 명소 입장권, 시그니처 다이닝 및 프라이빗 스파.',
      },
      image: getDaNangMediaSrc('attraction-golden-bridge-clouds'),
      objectPosition: '50% 45%',
    },
    {
      key: 'essentials',
      index: '06',
      icon: 'essentials',
      hash: 'essentials',
      label: { vi: 'Tiện ích', ko: '여행 필수템' },
      shortDesc: {
        vi: 'Xe riêng sân bay, Fast Track, eSIM 5G và hướng dẫn viên tiếng Hàn.',
        ko: '공항 전용 차량, 패스트트랙, 베트남 eSIM, 한국어 가이드.',
      },
      image: getDaNangMediaSrc('city-han-dragon-bridge'),
      objectPosition: '50% 50%',
    },
  ]),
});

export function isProductOpen(product) {
  return Boolean(product && !product.illustrative && product.salesStatus === 'open');
}

export function isProductInquiry(product) {
  return Boolean(product && !product.illustrative && product.salesStatus === 'inquiry');
}

export function isProductClosedOrIllustrative(product) {
  if (!product) return true;
  return Boolean(
    product.illustrative === true ||
      product.salesStatus === 'closed' ||
      product.salesStatus === 'paused'
  );
}

export function canAddProductToMyTrip(product) {
  return Boolean(
    product &&
      !product.illustrative &&
      !product.previewHref &&
      ['open', 'inquiry'].includes(product.salesStatus) &&
      Boolean(product.slug && product.id)
  );
}

/**
 * Converts optional rich-text API fields to clean plain prose for customer cards/drawers
 * and removes internal localhost/acceptance-test phrasing per Customer UI standard.
 */
export function sanitizeCustomerText(raw, fallback = '') {
  if (!raw || typeof raw !== 'string') return fallback;
  const plain = raw
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<\/p>\s*<p[^>]*>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();

  if (!plain) return fallback;

  // Strip sentences that leak internal acceptance/localhost/demo phrasing
  const cleanedSentences = plain
    .split(/(?<=[.!?])\s+/)
    .filter(
      (s) =>
        !/localhost|nghiệm thu|chương trình mẫu để|acceptance|test fixture|demo only/i.test(s)
    )
    .join(' ')
    .trim();

  return cleanedSentences || fallback;
}

export function classifyHubCategory(product) {
  if (!product) return 'experiences';
  if (product.categoryId === 'private-tours') return 'private-tours';
  if (product.categoryId === 'accommodation') return 'accommodation';
  if (product.categoryId === 'golf') return 'golf';
  if (isTravelEssentialProduct(product)) return 'essentials';
  if (['attraction-tickets', 'dining', 'spa-wellness'].includes(product.categoryId)) {
    return 'tickets-vouchers';
  }
  return 'experiences';
}

export function resolveProductCoverSrc(product) {
  if (!product) return '';
  if (product.previewHref) {
    return approvedPreviewMedia(product.cover?.url) || mediaUrl(product.cover?.url) || '';
  }
  return mediaUrl(product.cover?.url) || mediaUrl(product.media?.[0]?.url) || '';
}

export function resolveProductDetailUrl(product) {
  if (!product) return '/marketplace';
  return product.previewHref || productDetailPath(product.slug);
}

export function resolveProductTitle(product, locale) {
  if (!product) return '';
  return locale === 'ko'
    ? product.name?.ko || product.name?.vi || ''
    : product.name?.vi || product.name?.ko || '';
}

export function resolveProductSummary(product, locale) {
  if (!product) return '';
  return locale === 'ko'
    ? product.summary?.ko || product.summary?.vi || ''
    : product.summary?.vi || product.summary?.ko || '';
}

export function resolveProductHighlights(product, locale, limit = 4) {
  if (!Array.isArray(product?.content)) return [];
  return product.content
    .filter((b) => b?.kind === 'highlight')
    .map((b) => (locale === 'ko' ? b.body?.ko || b.body?.vi : b.body?.vi || b.body?.ko))
    .filter(Boolean)
    .slice(0, limit);
}

/**
 * Formats canonical API price strictly without hardcoded currency conversion or fake prices.
 */
export function formatCanonicalProductPrice(product, locale) {
  if (!product) {
    return { kind: 'quote', primary: locale === 'ko' ? '맞춤 견적 문의' : 'Liên hệ báo giá', basis: '', condition: '' };
  }

  if (isProductClosedOrIllustrative(product)) {
    return {
      kind: 'closed',
      primary: locale === 'ko' ? '예시 · 판매 준비 중' : 'Minh họa · Chưa mở bán',
      basis: '',
      condition: '',
    };
  }

  const price = marketPrice(product);
  const amountText = price ? formatCatalogPriceAmount(price, locale,product.id) : null;

  if (!price || !amountText) {
    return {
      kind: 'inquiry',
      primary: locale === 'ko' ? '맞춤 견적 상담' : 'Liên hệ tư vấn',
      basis: '',
      condition: '',
    };
  }

  const prefix = price.mode === 'starting' ? (locale === 'ko' ? '최저 ' : 'Từ ') : '';
  const unitOnly = price.unit ? basisLabel({ unit: price.unit }, locale) : '';

  let condition = '';
  if (price.groupSize) {
    const grp =
      price.groupSizeTo && price.groupSizeTo > price.groupSize
        ? `${price.groupSize}–${price.groupSizeTo}`
        : `${price.groupSize}`;
    condition =
      locale === 'ko'
        ? `${grp}인 기준 적용`
        : `Áp dụng nhóm ${grp} khách`;
  }

  return {
    kind: 'priced',
    primary: `${prefix}${amountText}`,
    basis: unitOnly ? `/ ${unitOnly}` : '',
    condition,
    currency: price.currency,
  };
}

export function formatProductGuestMeta(product, locale) {
  const min = product?.minGuests;
  const max = product?.maxGuests;
  if (Number.isInteger(min) && Number.isInteger(max)) {
    return min === max
      ? locale === 'ko'
        ? `${min}명`
        : `${min} khách`
      : locale === 'ko'
        ? `${min}~${max}명`
        : `${min}–${max} khách`;
  }
  if (Number.isInteger(min)) return locale === 'ko' ? `최소 ${min}명` : `Từ ${min} khách`;
  if (Number.isInteger(max)) return locale === 'ko' ? `최대 ${max}명` : `Tối đa ${max} khách`;
  return null;
}

export function formatProductDurationMeta(product, locale) {
  return formatCatalogDuration(product, locale);
}

/**
 * Partitions live canonical Da Nang products into clean PA4 overview buckets
 * while strictly separating Open / Inquiry items from Illustrative / Closed demos.
 */
export function partitionDaNangCatalog(rawItems = []) {
  const items = Array.isArray(rawItems) ? rawItems : [];

  const privateTours = items.filter((p) => p.categoryId === 'private-tours');
  const flagshipPrivateTour =
    privateTours.find((p) => p.slug === 'tour-rieng-da-nang-hoi-an-ba-na-hills-5n4d' && (isProductOpen(p) || isProductInquiry(p))) ||
    privateTours.find(isProductOpen) ||
    privateTours.find(isProductInquiry) ||
    null;

  const complementaryPrivateTours = privateTours
    .filter((p) => p.id !== flagshipPrivateTour?.id && !isProductClosedOrIllustrative(p))
    .slice(0, 2);

  const golfItems = items.filter((p) => p.categoryId === 'golf');
  const flagshipGolf =
    golfItems.find((p) => p.slug === 'ba-na-hills-golf-club' && (isProductOpen(p) || isProductInquiry(p))) ||
    golfItems.find(isProductOpen) ||
    golfItems.find(isProductInquiry) ||
    null;

  const ticketsAndVouchers = items.filter((p) =>
    ['attraction-tickets', 'dining', 'spa-wellness'].includes(p.categoryId)
  );
  const activeTicketsAndVouchers = ticketsAndVouchers.filter((p) => !isProductClosedOrIllustrative(p));

  const essentials = items.filter((p) => isTravelEssentialProduct(p));
  const activeEssentials = essentials.filter((p) => !isProductClosedOrIllustrative(p));

  const accommodation = items.filter((p) => p.categoryId === 'accommodation');
  const experiencesAndCruises = items.filter(
    (p) => ['daily-tours', 'experiences', 'cruises'].includes(p.categoryId) && !isTravelEssentialProduct(p)
  );

  return {
    all: items,
    flagshipPrivateTour,
    complementaryPrivateTours,
    privateTours,
    flagshipGolf,
    golfItems,
    activeTicketsAndVouchers,
    ticketsAndVouchers,
    activeEssentials,
    essentials,
    accommodation,
    experiencesAndCruises,
  };
}

export function filterProductsByCategory(items = [], categoryKey) {
  if (!categoryKey || categoryKey === 'overview') return items;
  return items.filter((item) => classifyHubCategory(item) === categoryKey);
}

export function searchCatalogProducts(items = [], query = '') {
  const q = String(query || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
  if (!q) return [];

  return items.filter((item) => {
    const corpus = [
      item.slug,
      item.categoryId,
      item.name?.vi,
      item.name?.ko,
      item.summary?.vi,
      item.summary?.ko,
      ...(item.styles || []),
    ]
      .filter(Boolean)
      .join(' ')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
    return corpus.includes(q);
  });
}

export default DA_NANG_COMMERCE_HUB_CONFIG;
