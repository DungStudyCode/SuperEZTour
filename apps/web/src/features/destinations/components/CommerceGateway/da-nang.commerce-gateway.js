/**
 * Super EZ Tour — WEB-UX-15 · Da Nang Discovery-to-Commerce Gateway Config
 *
 * Strictly aligned with verified Shared Catalog categories (`packages/contracts/marketplace.js`)
 * and real rendered sections on `/destinations/da-nang/itinerary` (`DaNangItineraryPage.jsx`).
 *
 * Media governance (WEB-ASSET-01):
 * Reuses existing high-resolution images from `DA_NANG_MEDIA_REGISTRY` with zero duplicated files.
 */
import {
  getDaNangMedia,
  getDaNangMediaSrc,
} from '../../data/media/da-nang.media.js';
import { getDestinationItineraryPath } from '../../data/destinationRoutes.config.js';

function resolveMedia(mediaId, fallbackPosition = '50% 50%') {
  const entry = getDaNangMedia(mediaId);
  return {
    mediaId,
    src: getDaNangMediaSrc(mediaId),
    alt: entry?.alt || { ko: '', vi: '' },
    objectPosition: fallbackPosition,
  };
}

const DA_NANG_COMMERCE_PATH = getDestinationItineraryPath('da-nang');

export const DA_NANG_COMMERCE_GATEWAY_CONFIG = Object.freeze({
  destinationId: 'da-nang',
  primaryRoute: DA_NANG_COMMERCE_PATH,
  eyebrow: {
    vi: 'YOUR JOURNEY, YOUR CHOICE · DỊCH VỤ ĐÀ NẴNG',
    ko: 'YOUR JOURNEY, YOUR CHOICE · 다낭 여행 서비스',
  },
  headlineLines: {
    vi: ['Đà Nẵng đang chờ bạn.', 'Chuyến đi của riêng bạn bắt đầu từ đây.'],
    ko: ['다낭이 당신을 기다립니다.', '당신만의 여행이 여기서 시작됩니다.'],
  },
  lead: {
    vi: 'Chọn từng mảnh ghép dịch vụ đúng nhịp điệu của bạn — từ gói tour riêng tư, khu nghỉ dưỡng ven biển đến trải nghiệm bản địa và tiện ích trọn hành trình.',
    ko: '프라이빗 투어와 해변 리조트, 데이투어와 미식·스파, 공항 필수 케어까지 우리 일행의 리듬에 맞춰 원하는 서비스만 자유롭게 선택해 보세요.',
  },
  primaryCta: {
    vi: 'Khám phá dịch vụ Đà Nẵng',
    ko: '다낭 여행 상품 둘러보기',
  },
  slogan: {
    vi: 'Tour riêng 100% · Không ghép đoàn.',
    ko: '100% 프라이빗 투어 · 단체 합류 없음.',
  },
  cardCtaLabel: {
    vi: 'Khám phá mục này',
    ko: '자세히 보기',
  },
  /**
   * 5 verified service groups mapped 1-to-1 to existing sections on `/destinations/da-nang/itinerary`.
   * Note: "Voucher & Ưu đãi" is intentionally omitted because no separate discount/voucher category
   * exists in Shared Catalog or DaNangItineraryPage (`#vouchers` hosts Travel Lifestyle: Tickets, Dining & Spa).
   */
  serviceGroups: Object.freeze([
    {
      id: 'private-tours',
      index: '01',
      icon: 'private-tours',
      layoutRole: 'hero-wide',
      to: `${DA_NANG_COMMERCE_PATH}#private-packages`,
      anchorId: 'private-packages',
      title: {
        vi: 'Tour riêng',
        ko: '프라이빗 투어',
      },
      subtitle: {
        vi: 'TRỌN GÓI ĐỘC BẢN',
        ko: 'PRIVATE PACKAGES',
      },
      description: {
        vi: 'Hành trình thiết kế riêng theo nhịp điệu gia đình và cặp đôi, xe riêng và hướng dẫn viên đồng hành xuyên suốt.',
        ko: '가족·커플 일행만을 위해 설계하는 단독 일정, 전용 차량과 전담 가이드가 전 일정을 동행합니다.',
      },
      media: resolveMedia('holiday-family-resort', '50% 42%'),
    },
    {
      id: 'accommodation',
      index: '02',
      icon: 'accommodation',
      layoutRole: 'hero-tall',
      to: `${DA_NANG_COMMERCE_PATH}#accommodation`,
      anchorId: 'accommodation',
      title: {
        vi: 'Khách sạn & Resort',
        ko: '호텔 & 리조트',
      },
      subtitle: {
        vi: 'LƯU TRÚ VEN BIỂN',
        ko: 'COASTAL STAYS',
      },
      description: {
        vi: 'Tuyển chọn resort biển 5 sao, biệt thự hồ bơi riêng và khách sạn trung tâm sang trọng tại Đà Nẵng.',
        ko: '미케 비치와 손짜 반도의 5성급 오션 리조트, 프라이빗 풀빌라, 도심 부티크 호텔 셀렉션.',
      },
      media: resolveMedia('holiday-resort-spa', '50% 42%'),
    },
    {
      id: 'daily-tours',
      index: '03',
      icon: 'daily-tours',
      layoutRole: 'trio',
      to: `${DA_NANG_COMMERCE_PATH}#daily-tours`,
      anchorId: 'daily-tours',
      title: {
        vi: 'Tour trong ngày',
        ko: '데이투어 · 체험',
      },
      subtitle: {
        vi: 'EXPERIENCE COLLECTION',
        ko: 'DAY TOURS & GOLF',
      },
      description: {
        vi: 'Linh hoạt kết hợp tour trong ngày Hội An, Bà Nà, golf ven biển, du thuyền sông Hàn và trải nghiệm bản địa.',
        ko: '호이안·바나힐 데이투어, 해안 골프, 선셋 크루즈, 로컬 체험을 원하는 날에 맞춰 조합하세요.',
      },
      media: resolveMedia('heritage-hoi-an-lanterns', '50% 48%'),
    },
    {
      id: 'tickets-lifestyle',
      index: '04',
      icon: 'tickets-lifestyle',
      layoutRole: 'trio',
      to: `${DA_NANG_COMMERCE_PATH}#vouchers`,
      anchorId: 'vouchers',
      title: {
        vi: 'Vé & Trải nghiệm',
        ko: '입장권 · 미식 · 스파',
      },
      subtitle: {
        vi: 'VÉ · ẨM THỰC · SPA',
        ko: 'TRAVEL LIFESTYLE',
      },
      description: {
        vi: 'Vé tham quan các biểu tượng Đà Nẵng, đặt bàn nhà hàng tuyển chọn và liệu trình spa thư giãn riêng tư.',
        ko: '다낭 대표 명소 사전 입장권, 시그니처 다이닝 예약, 프라이빗 스파 & 웰니스 셀렉션.',
      },
      media: resolveMedia('attraction-golden-bridge-clouds', '50% 46%'),
    },
    {
      id: 'essentials',
      index: '05',
      icon: 'essentials',
      layoutRole: 'trio',
      to: `${DA_NANG_COMMERCE_PATH}#essentials`,
      anchorId: 'essentials',
      title: {
        vi: 'Tiện ích du lịch',
        ko: '트래블 에센셜',
      },
      subtitle: {
        vi: 'XE RIÊNG · FAST TRACK · eSIM',
        ko: 'TRANSFER & CARE',
      },
      description: {
        vi: 'Đón tiễn sân bay Fast Track, xe riêng đời mới, eSIM tốc độ cao và hướng dẫn viên song ngữ đồng hành.',
        ko: '공항 패스트트랙, 전용 차량 픽업, 베트남 eSIM, 한국어 가능 전담 가이드까지 빈틈없이 준비합니다.',
      },
      media: resolveMedia('city-han-dragon-bridge', '50% 50%'),
    },
  ]),
});

export const COMMERCE_GATEWAY_CONFIGS = Object.freeze({
  'da-nang': DA_NANG_COMMERCE_GATEWAY_CONFIG,
});

export function getCommerceGatewayConfig(destinationId = 'da-nang') {
  const key = String(destinationId || 'da-nang').toLowerCase().trim();
  return COMMERCE_GATEWAY_CONFIGS[key] || DA_NANG_COMMERCE_GATEWAY_CONFIG;
}

export default DA_NANG_COMMERCE_GATEWAY_CONFIG;
