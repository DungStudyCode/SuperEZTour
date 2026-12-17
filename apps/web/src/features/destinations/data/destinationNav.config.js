/**
 * Super EZ Tour — Destination Navigation Registry
 * Architecture: "ONE SHARED HEADER — MULTIPLE DESTINATION IDENTITIES"
 *
 * Supports both:
 * - Route-separated multi-page destinations (`da-nang`: Discovery + Itinerary & Commerce + Blog)
 * - Single-page anchor destinations (`ha-noi`, `default`)
 *
 * Used by DestinationHeader for both Desktop and Mobile views.
 */

export const DESTINATION_NAV_CONFIG = {
  'da-nang': [
    {
      id: 'discover',
      type: 'route',
      to: '/destinations/da-nang',
      matchPaths: ['/destinations/da-nang', '/destinations/danang', '/destinations/vietnam-danang'],
      labelKey: 'destinationNav.daNang.discover',
      labelVi: 'Khám phá',
      labelKo: '다낭 탐방',
    },
    {
      id: 'itinerary',
      type: 'route',
      to: '/destinations/da-nang/itinerary',
      matchPaths: [
        '/destinations/da-nang/itinerary',
        '/destinations/danang/itinerary',
        '/destinations/vietnam-danang/itinerary',
      ],
      labelKey: 'destinationNav.daNang.itinerary',
      labelVi: 'Khám phá dịch vụ',
      labelKo: '여행 상품 둘러보기',
    },
    {
      id: 'journal',
      type: 'route',
      to: '/destinations/da-nang/blog',
      matchPaths: [
        '/destinations/da-nang/blog',
        '/destinations/danang/blog',
        '/destinations/vietnam-danang/blog',
      ],
      labelKey: 'destinationNav.daNang.journal',
      labelVi: 'Blog',
      labelKo: '트래블 저널',
    },
  ],

  'phu-quoc': [
    {
      id: 'discover',
      type: 'route',
      to: '/destinations/phu-quoc',
      matchPaths: ['/destinations/phu-quoc', '/destinations/phuquoc', '/destinations/vietnam-phuquoc'],
      labelKey: 'destinationNav.phuQuoc.discover',
      labelVi: 'Khám phá',
      labelKo: '푸꾸옥 탐방',
    },
    {
      id: 'itinerary',
      type: 'route',
      to: '/destinations/phu-quoc/itinerary',
      matchPaths: [
        '/destinations/phu-quoc/itinerary',
        '/destinations/phuquoc/itinerary',
        '/destinations/vietnam-phuquoc/itinerary',
      ],
      labelKey: 'destinationNav.phuQuoc.itinerary',
      labelVi: 'Khám phá dịch vụ',
      labelKo: '여행 상품 둘러보기',
    },
    {
      id: 'journal',
      type: 'route',
      to: '/destinations/phu-quoc/blog',
      matchPaths: [
        '/destinations/phu-quoc/blog',
        '/destinations/phuquoc/blog',
        '/destinations/vietnam-phuquoc/blog',
      ],
      labelKey: 'destinationNav.phuQuoc.journal',
      labelVi: 'Blog',
      labelKo: '트래블 저널',
    },
  ],

  'ha-noi': [
    {
      id: 'scene-old-quarter',
      sectionId: 'scene-old-quarter',
      labelKey: 'destinationNav.haNoi.oldQuarter',
      labelVi: 'Phố cổ 36 phố',
      labelKo: '36거리 골목',
    },
    {
      id: 'hanoi-heritage',
      sectionId: 'hanoi-heritage',
      labelKey: 'destinationNav.haNoi.heritage',
      labelVi: 'Không gian di sản',
      labelKo: '천년 유산',
    },
    {
      id: 'hanoi-taste',
      sectionId: 'hanoi-taste',
      labelKey: 'destinationNav.haNoi.taste',
      labelVi: 'Mỹ vị Hà Nội',
      labelKo: '미식 큐레이션',
    },
    {
      id: 'attractions',
      sectionId: 'attractions',
      labelKey: 'destinationNav.haNoi.attractions',
      labelVi: 'Điểm tham quan',
      labelKo: '명소',
    },
    {
      id: 'itinerary',
      sectionId: 'itinerary',
      labelKey: 'destinationNav.haNoi.itinerary',
      labelVi: 'Lịch trình',
      labelKo: '추천 여정',
    },
    {
      id: 'trip-builder',
      sectionId: 'trip-builder',
      labelKey: 'destinationNav.haNoi.tripBuilder',
      labelVi: 'Thiết kế tour',
      labelKo: '맞춤 여행 만들기',
      isHighlight: true,
    },
  ],

  default: [
    {
      id: 'discover',
      sectionId: 'discover',
      labelKey: 'destinationNav.default.discover',
      labelVi: 'Khám phá',
      labelKo: '도시 탐방',
    },
    {
      id: 'attractions',
      sectionId: 'attractions',
      labelKey: 'destinationNav.default.attractions',
      labelVi: 'Điểm tham quan',
      labelKo: '주요 명소',
    },
    {
      id: 'itinerary',
      sectionId: 'itinerary',
      labelKey: 'destinationNav.default.itinerary',
      labelVi: 'Lịch trình',
      labelKo: '추천 일정',
    },
    {
      id: 'trip-builder',
      sectionId: 'trip-builder',
      labelKey: 'destinationNav.default.tripBuilder',
      labelVi: 'Thiết kế tour',
      labelKo: '맞춤 여행',
      isHighlight: true,
    },
  ],
};

/**
 * Get navigation items for a destination by id or slug
 * @param {string} destinationId
 * @returns {Array} Navigation items
 */
export function getDestinationNav(destinationId) {
  const normalized = (destinationId || '').toLowerCase().trim();
  if (DESTINATION_NAV_CONFIG[normalized]) {
    return DESTINATION_NAV_CONFIG[normalized];
  }
  if (normalized.includes('danang') || normalized.includes('da-nang')) {
    return DESTINATION_NAV_CONFIG['da-nang'];
  }
  if (normalized.includes('hanoi') || normalized.includes('ha-noi')) {
    return DESTINATION_NAV_CONFIG['ha-noi'];
  }
  if (normalized.includes('phuquoc') || normalized.includes('phu-quoc')) {
    return DESTINATION_NAV_CONFIG['phu-quoc'];
  }
  return DESTINATION_NAV_CONFIG.default;
}

export default DESTINATION_NAV_CONFIG;
