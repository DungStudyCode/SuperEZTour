/**
 * Super EZ Tour — WEB-PQ-GATEWAY · Phu Quoc Commerce Gateway Domain Model
 *
 * Pure, framework-free helpers that derive live Phu Quoc service categories strictly
 * from the canonical Shared Catalog API (`superez_catalog.published_products`) and
 * `@superez/contracts/marketplace`.
 *
 * Integrity rules:
 * - Zero hardcoded product lists or fake service categories.
 * - Zero archived, deleted, unpublished, illustrative, or non-Phu-Quoc products.
 * - Zero fabricated prices, ratings, discounts, availability, or booking counts.
 * - Strictly respects `VITE_MARKETPLACE_ENABLED` feature flag for route targets.
 */

import { marketCategories, marketCategory } from '@superez/contracts/marketplace';
import { getPhuQuocMedia } from '../../data/media/phu-quoc.media.js';
import { getDestinationItineraryPath } from '../../data/destinationRoutes.config.js';
import { marketplacePath } from '../../../../pages/Marketplace/paths.js';

export const PHU_QUOC_DESTINATION_ID = 'phu-quoc';
export const PHU_QUOC_COMMERCE_ROUTE = getDestinationItineraryPath(PHU_QUOC_DESTINATION_ID);

const FORBIDDEN_LIFECYCLE_STATES = new Set(['draft', 'archived', 'deleted', 'unpublished']);

/**
 * Editorial visual & bilingual framing metadata keyed strictly by canonical
 * `@superez/contracts/marketplace` category IDs.
 *
 * NOTE: Entries in this dictionary NEVER cause a category to render on their own.
 * A category renders ONLY if at least one live, published, non-deleted, non-illustrative
 * Phu Quoc product from the canonical Catalog API resolves to that category ID.
 */
export const PHU_QUOC_CATEGORY_EDITORIAL = Object.freeze({
  'private-tours': {
    mediaId: 'postcard-pearl-nature',
    objectPosition: '50% 50%',
    kicker: { ko: 'PRIVATE JOURNEY', vi: 'HÀNH TRÌNH RIÊNG TƯ' },
    description: {
      ko: '우리 일행만을 위한 전용 차량과 맞춤 일정으로 푸꾸옥의 남부와 북부를 여유롭게 여행합니다.',
      vi: 'Hành trình thiết kế riêng theo nhịp điệu của bạn với xe riêng và trải nghiệm trọn vẹn Đảo Ngọc.',
    },
  },
  accommodation: {
    mediaId: 'postcard-slow-living',
    objectPosition: '50% 48%',
    kicker: { ko: 'ISLAND STAYS', vi: 'NGHỈ DƯỠNG BIỂN ĐẢO' },
    description: {
      ko: '바이켐과 해안선을 따라 자리한 열대 리조트와 프라이빗 풀빌라에서 온전한 쉼을 누려보세요.',
      vi: 'Tuyển chọn resort biển nhiệt đới và biệt thự riêng tư nép mình bên bờ cát trắng Phú Quốc.',
    },
  },
  'daily-tours': {
    mediaId: 'wonder-hon-thom-aerial',
    objectPosition: '50% 46%',
    kicker: { ko: 'ISLAND DAY TOURS', vi: 'KHÁM PHÁ TRONG NGÀY' },
    description: {
      ko: '혼똔 해상 케이블카, 남부 섬 투어, 산호 스노클링까지 하루를 알차게 채우는 섬 체험입니다.',
      vi: 'Linh hoạt chọn hành trình cáp treo Hòn Thơm, khám phá các đảo nhỏ và lặn ngắm san hô trong ngày.',
    },
  },
  honeymoon: {
    mediaId: 'postcard-golden-moments',
    objectPosition: '50% 45%',
    kicker: { ko: 'ROMANTIC ESCAPE', vi: 'KỲ NGHỈ LÃNG MẠN' },
    description: {
      ko: '황금빛 석양이 물드는 바다 곁에서 두 사람만의 속도로 이어지는 프라이빗 허니문 여정입니다.',
      vi: 'Khoảnh khắc riêng tư bên bờ biển hoàng hôn, được tinh chỉnh nhẹ nhàng cho hai người.',
    },
  },
  golf: {
    mediaId: 'wonder-national-park',
    objectPosition: '50% 48%',
    kicker: { ko: 'COASTAL GOLF', vi: 'GOLF VEN BIỂN' },
    description: {
      ko: '열대 숲과 해안 바람이 어우러진 푸꾸옥 시그니처 코스에서 여유로운 라운드를 즐겨보세요.',
      vi: 'Trải nghiệm vòng golf giữa rừng nhiệt đới và gió biển trong lành tại các sân tiêu chuẩn trên đảo.',
    },
  },
  'attraction-tickets': {
    mediaId: 'wonder-sunset-town',
    objectPosition: '50% 48%',
    kicker: { ko: 'ISLAND PASSES', vi: 'VÉ THAM QUAN' },
    description: {
      ko: '푸꾸옥 대표 명소와 테마파크 입장권을 번거로움 없이 미리 준비해 두실 수 있습니다.',
      vi: 'Chuẩn bị trước vé tham quan các biểu tượng nổi bật của Phú Quốc gọn gàng và thuận tiện.',
    },
  },
  cruises: {
    mediaId: 'underwater-surface-horizon',
    objectPosition: '50% 52%',
    kicker: { ko: 'OCEAN VOYAGE', vi: 'DU THUYỀN ĐẢO NGỌC' },
    description: {
      ko: '잔잔한 에메랄드빛 해역을 따라 푸꾸옥의 바다와 노을을 가장 가까이에서 만나는 해상 여정입니다.',
      vi: 'Hành trình trên mặt biển xanh ngọc, đón gió khơi và ngắm hoàng hôn từ góc nhìn trọn vẹn nhất.',
    },
  },
  'private-transport': {
    mediaId: 'living-island-panorama',
    objectPosition: '50% 50%',
    kicker: { ko: 'PRIVATE TRANSFER', vi: 'DI CHUYỂN RIÊNG TƯ' },
    description: {
      ko: '공항 픽업부터 섬 전역 이동까지 쾌적한 전용 차량으로 편안하고 안전하게 모십니다.',
      vi: 'Đón tiễn sân bay và di chuyển khắp đảo bằng xe riêng đời mới, chủ động theo lịch trình của bạn.',
    },
  },
  'spa-wellness': {
    mediaId: 'living-beach-panorama',
    objectPosition: '50% 52%',
    kicker: { ko: 'ISLAND WELLNESS', vi: 'SPA & THƯ GIÃN' },
    description: {
      ko: '바다 소리와 열대 아로마 속에서 여행의 피로를 부드럽게 풀어주는 휴식 프로그램입니다.',
      vi: 'Liệu trình thư giãn giữa không gian biển dịu êm, tái tạo năng lượng trong suốt kỳ nghỉ.',
    },
  },
  'local-guides': {
    mediaId: 'postcard-island-rhythm',
    objectPosition: '50% 52%',
    kicker: { ko: 'LOCAL INSIGHT', vi: 'HƯỚNG DẪN VIÊN BẢN ĐỊA' },
    description: {
      ko: '섬의 문화와 미식을 깊이 아는 전담 가이드가 여행의 모든 순간을 세심하게 동행합니다.',
      vi: 'Đồng hành cùng hướng dẫn viên am hiểu văn hóa, ẩm thực và nhịp sống bản địa Phú Quốc.',
    },
  },
});

export const PHU_QUOC_GATEWAY_COPY = Object.freeze({
  ko: {
    eyebrow: 'YOUR ISLAND, YOUR JOURNEY',
    headlineLines: ['당신의 섬,', '당신만의 푸꾸옥 여정'],
    lead: '바다와 숲, 미식과 석양이 이어진 진주 섬에서 이제 우리 일행의 리듬에 맞는 여행 서비스를 자유롭게 선택해 보세요.',
    primaryCta: '여행 상품 둘러보기',
    secondaryMarketplaceCta: '전체 마켓플레이스에서 필터링',
    cardAction: '살펴보기',
    slogan: '100% 단독 투어 · 다른 팀과 합류 없이',
    loadingText: '푸꾸옥의 여행 서비스를 불러오고 있습니다…',
    unavailableTitle: '지금 바로 푸꾸옥 여행 서비스를 확인해 보세요',
    unavailableDesc: '실시간 상품 목록을 잠시 불러오지 못했습니다. 아래 버튼으로 다시 시도하거나 서비스 페이지로 바로 이동하실 수 있습니다.',
    emptyTitle: '나만의 푸꾸옥 일정을 함께 설계해 보세요',
    emptyDesc: '현재 공개된 푸꾸옥 서비스 목록을 정리하고 있습니다. 서비스 페이지에서 최신 구성을 확인하실 수 있습니다.',
    retryLabel: '다시 불러오기',
    mosaicAria: '푸꾸옥 여행 서비스 카테고리',
  },
  vi: {
    eyebrow: 'YOUR ISLAND, YOUR JOURNEY',
    headlineLines: ['Hòn đảo của bạn,', 'Hành trình của riêng bạn'],
    lead: 'Sau thiên nhiên, đại dương và ẩm thực Đảo Ngọc, hãy chọn từng mảnh ghép dịch vụ phù hợp nhất với nhịp điệu kỳ nghỉ của bạn.',
    primaryCta: 'Khám phá dịch vụ',
    secondaryMarketplaceCta: 'Lọc theo nhu cầu trên Marketplace',
    cardAction: 'Khám phá',
    slogan: 'Tour riêng 100% · Không ghép đoàn.',
    loadingText: 'Đang tải danh mục dịch vụ Phú Quốc…',
    unavailableTitle: 'Khám phá trọn vẹn dịch vụ dành riêng cho Phú Quốc',
    unavailableDesc: 'Danh mục trực tuyến tạm thời chưa phản hồi. Bạn có thể thử tải lại hoặc truy cập trực tiếp trang Khám phá dịch vụ bên dưới.',
    emptyTitle: 'Bắt đầu hành trình Phú Quốc theo cách của bạn',
    emptyDesc: 'Các nhóm dịch vụ Phú Quốc đang được cập nhật. Bạn có thể xem chi tiết mới nhất tại trang Khám phá dịch vụ.',
    retryLabel: 'Tải lại danh mục',
    mosaicAria: 'Danh mục dịch vụ Phú Quốc',
  },
});

/**
 * Returns the canonical Marketplace category query key (matches `marketplaceData.js:categoryKey`).
 */
export function resolveCategoryQueryKey(categoryId) {
  return categoryId === 'private-tours' ? 'tours' : categoryId;
}

/**
 * Resolves the real destination URL for a service category while respecting `marketplaceEnabled`.
 * - Marketplace ON: `/marketplace?destination=phu-quoc&category=<key>`
 * - Marketplace OFF: `/destinations/phu-quoc/itinerary#pq-cat-<categoryId>`
 */
export function resolvePhuQuocCategoryHref(categoryId, isMarketplaceEnabled) {
  if (isMarketplaceEnabled) {
    const key = resolveCategoryQueryKey(categoryId);
    return `${marketplacePath}?destination=${PHU_QUOC_DESTINATION_ID}&category=${encodeURIComponent(key)}`;
  }
  return `${PHU_QUOC_COMMERCE_ROUTE}#pq-cat-${encodeURIComponent(categoryId)}`;
}

/**
 * Resolves the verified primary CTA destination for Phu Quoc Commerce Gateway.
 * Always targets `/destinations/phu-quoc/itinerary` (canonical Destination Services route
 * that remains live in both Marketplace-enabled and Marketplace-disabled builds).
 */
export function resolvePhuQuocPrimaryCtaHref() {
  return PHU_QUOC_COMMERCE_ROUTE;
}

/**
 * Resolves the secondary Marketplace directory URL only when Marketplace is enabled.
 */
export function resolvePhuQuocMarketplaceHref(isMarketplaceEnabled) {
  return isMarketplaceEnabled
    ? `${marketplacePath}?destination=${PHU_QUOC_DESTINATION_ID}`
    : null;
}

/**
 * Defensive product eligibility gate enforcing publication, soft-delete,
 * non-illustrative, and Phu Quoc destination association rules on client side
 * (mirroring PostgreSQL `superez_catalog.published_products` & RLS `deleted_at IS NULL`).
 */
export function isEligiblePhuQuocGatewayProduct(product) {
  if (!product || typeof product !== 'object') return false;
  if (product.illustrative === true || product.isIllustrative === true) return false;
  if (product.deletedAt || product.deleted_at) return false;

  if (product.publication && String(product.publication).toLowerCase() !== 'published') {
    return false;
  }
  if (product.status && FORBIDDEN_LIFECYCLE_STATES.has(String(product.status).toLowerCase())) {
    return false;
  }
  if (product.salesStatus && FORBIDDEN_LIFECYCLE_STATES.has(String(product.salesStatus).toLowerCase())) {
    return false;
  }

  if (Array.isArray(product.destinationIds) && !product.destinationIds.includes(PHU_QUOC_DESTINATION_ID)) {
    return false;
  }

  const resolvedCatId = marketCategory(product);
  return marketCategories.some((cat) => cat.id === resolvedCatId);
}

/**
 * Assigns asymmetric editorial layout roles so the mosaic remains balanced across
 * any real live category count (1..10) without inventing placeholder cards.
 */
export function assignEditorialLayoutRole(index, totalCount) {
  if (totalCount === 1) return 'solo';
  if (totalCount === 2) return index === 0 ? 'hero-wide' : 'hero-tall';
  if (totalCount === 3) {
    if (index === 0) return 'hero-wide';
    if (index === 1) return 'hero-tall';
    return 'feature-full';
  }
  if (totalCount === 4) {
    if (index === 0) return 'hero-wide';
    if (index === 1) return 'hero-tall';
    if (index === 2) return 'hero-tall';
    return 'hero-wide';
  }
  // 5+ categories: Row 1 asymmetric hero pair (7 + 5), subsequent rows rhythmically grouped
  if (index === 0) return 'hero-wide';
  if (index === 1) return 'hero-tall';
  const remaining = totalCount - 2;
  const tailIdx = index - 2;
  if (remaining % 3 === 1 && tailIdx === remaining - 1) return 'feature-full';
  if (remaining % 3 === 2 && tailIdx >= remaining - 2) {
    return tailIdx === remaining - 2 ? 'half-left' : 'half-right';
  }
  return 'trio';
}

// PQ04-10: Intentional Phu Quoc service priority order (Private -> Daily -> Tickets -> Stay -> Golf -> Honeymoon)
export const DEFAULT_PQ_CATEGORY_ORDER = Object.freeze([
  'private-tours',
  'daily-tours',
  'attraction-tickets',
  'accommodation',
  'golf',
  'honeymoon',
]);

/**
 * Derives the live ordered list of Phu Quoc service categories from canonical API items.
 * Never fabricates missing categories, counts, prices, or ratings.
 */
export function buildPhuQuocGatewayCategories(rawItems, { isMarketplaceEnabled = false } = {}) {
  const items = Array.isArray(rawItems) ? rawItems.filter(isEligiblePhuQuocGatewayProduct) : [];
  const presentIds = new Set();
  for (const item of items) {
    const id = marketCategory(item);
    if (id) presentIds.add(id);
  }

  const rank = (id) => {
    const idx = DEFAULT_PQ_CATEGORY_ORDER.indexOf(id);
    return idx === -1 ? 999 : idx;
  };
  const activeCanonical = marketCategories
    .filter((cat) => presentIds.has(cat.id))
    .sort((a, b) => rank(a.id) - rank(b.id));
  const total = activeCanonical.length;

  return activeCanonical.map((cat, index) => {
    const editorial = PHU_QUOC_CATEGORY_EDITORIAL[cat.id] || PHU_QUOC_CATEGORY_EDITORIAL['private-tours'];
    const mediaEntry = getPhuQuocMedia(editorial.mediaId);
    return {
      id: cat.id,
      index: String(index + 1).padStart(2, '0'),
      name: cat.name,
      kicker: editorial.kicker,
      description: editorial.description,
      layoutRole: assignEditorialLayoutRole(index, total),
      to: resolvePhuQuocCategoryHref(cat.id, isMarketplaceEnabled),
      media: mediaEntry,
      objectPosition: editorial.objectPosition || mediaEntry?.defaultPosition || '50% 50%',
    };
  });
}
