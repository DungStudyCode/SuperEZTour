/**
 * Shared multi-destination Blog configuration for Signature Travel Journal.
 * Preserves Da Nang's approved 8-category experience untouched while enabling
 * destination-specific branding, category labels/order, service CTAs, and
 * media fallbacks (e.g. Phu Quoc's 6-category Travel Magazine).
 */

export const BLOG_DESTINATION_CONFIGS = Object.freeze({
  'da-nang': Object.freeze({
    id: 'da-nang',
    itineraryPath: '/destinations/da-nang/itinerary',
    fallbackMediaId: 'journal-coast',
    heading: {
      vi: 'Đà Nẵng qua từng câu chuyện',
      ko: '이야기로 만나는 다낭',
    },
    sub: {
      vi: 'Hiểu thêm về điểm đến. Tận hưởng trọn vẹn chuyến đi.',
      ko: '여행지를 더 깊이 이해하고, 나만의 여행을 온전히 즐겨 보세요.',
    },
    serviceLabels: Object.freeze({
      'private-tours': { vi: 'Tour riêng Đà Nẵng', ko: '다낭 단독 투어', mediaId: 'journal-ba-na' },
      accommodation: { vi: 'Khách sạn & Resort', ko: '호텔·리조트', mediaId: 'journal-resort' },
      'tours-experiences': { vi: 'Tour & Trải nghiệm', ko: '투어·체험', mediaId: 'journal-hoi-an' },
      golf: { vi: 'Golf Đà Nẵng', ko: '다낭 골프', mediaId: 'journal-golf' },
      'tickets-vouchers': { vi: 'Vé & Voucher', ko: '티켓·바우처', mediaId: 'journal-food' },
      essentials: { vi: 'Tiện ích du lịch', ko: '여행 편의 서비스', mediaId: 'journal-transport' },
    }),
    categories: null, // Uses canonical API category list untouched
  }),
  'phu-quoc': Object.freeze({
    id: 'phu-quoc',
    itineraryPath: '/destinations/phu-quoc/itinerary',
    fallbackMediaId: 'living-island-panorama',
    heading: {
      vi: 'Câu chuyện đảo ngọc',
      ko: '푸꾸옥 여행 이야기',
    },
    sub: {
      vi: 'Cẩm nang du lịch, biển đảo và ẩm thực bản địa dành cho hành trình trọn vẹn tại Phú Quốc.',
      ko: '푸꾸옥의 바다, 명소, 미식 그리고 휴양을 깊이 있게 담은 트래블 매거진.',
    },
    serviceLabels: Object.freeze({
      'private-tours': {
        vi: 'Tour riêng Phú Quốc',
        ko: '푸꾸옥 단독 투어',
        mediaId: 'south-kiss-bridge-gold-real',
      },
      accommodation: {
        vi: 'Resort & Nghỉ dưỡng Phú Quốc',
        ko: '푸꾸옥 리조트 · 숙소',
        mediaId: 'postcard-slow-living',
      },
      'tours-experiences': {
        vi: 'Daily Tour & Biển đảo',
        ko: '푸꾸옥 데이투어 · 해양 체험',
        mediaId: 'ti-set-sail-canoe',
      },
      golf: {
        vi: 'Golf Phú Quốc',
        ko: '푸꾸옥 골프',
        mediaId: '/api/v1/catalog/media/e1e0d0ae0d75b4f70f8773950a091ab01c8dcd1572a7a0cea54fda46f6c22e9e',
      },
      'tickets-vouchers': {
        vi: 'Vé cáp treo & Vui chơi',
        ko: '케이블카 · 테마파크 입장권',
        mediaId: 'south-cable-aerial-real',
      },
      essentials: {
        vi: 'Xe riêng & Tiện ích Phú Quốc',
        ko: '공항 차량 · 여행 편의 지원',
        mediaId: 'west-harbor',
      },
    }),
    // Exact 6 categories specified for Phu Quoc Travel Magazine (WEB-PQ-BLOG-01 §03)
    categories: Object.freeze([
      { id: 'guide', name: { vi: 'Cẩm nang du lịch', ko: '여행 가이드' }, coverMediaId: 'living-island-panorama' },
      { id: 'places', name: { vi: 'Khám phá địa điểm', ko: '지역 탐방' }, coverMediaId: 'south-sunset-town-day-real' },
      { id: 'islands', name: { vi: 'Biển đảo & Trải nghiệm', ko: '섬 & 해양 체험' }, coverMediaId: 'ti-set-sail-canoe' },
      { id: 'entertainment', name: { vi: 'Vui chơi & Giải trí', ko: '테마파크 & 엔터테인먼트' }, coverMediaId: 'south-cable-aerial-real' },
      { id: 'food', name: { vi: 'Văn hóa & Ẩm thực', ko: '문화 & 미식' }, coverMediaId: 'culinary-island-table' },
      { id: 'stay', name: { vi: 'Nghỉ dưỡng & Cảm hứng', ko: '리조트 & 영감' }, coverMediaId: 'postcard-slow-living' },
    ]),
  }),
});

export function getBlogDestinationConfig(destinationId) {
  if (!destinationId) return null;
  return BLOG_DESTINATION_CONFIGS[destinationId] || null;
}

/**
 * Resolves destination-scoped category display list without mutating shared DB categories.
 * If the destination defines an explicit taxonomy (e.g. Phu Quoc 6 categories),
 * projects article counts cleanly from the live article list.
 */
export function resolveDisplayCategories(destinationId, apiCategories = [], articles = []) {
  const cfg = getBlogDestinationConfig(destinationId);
  if (!cfg?.categories) return apiCategories;

  return cfg.categories.map((cat, idx) => ({
    id: cat.id,
    sortOrder: idx + 1,
    coverMediaId: cat.coverMediaId,
    name: cat.name,
    articleCount: articles.filter((a) => a.categoryId === cat.id).length,
  }));
}
