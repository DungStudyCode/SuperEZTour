import { marketCategories } from '@superez/contracts/marketplace';
const categories = [
  {
    id: 'private-tours',
    order: 10,
    name: { ko: '프라이빗 투어', vi: 'Tour riêng' },
    description: { ko: '우리 일행을 위한 맞춤 일정', vi: 'Hành trình thiết kế riêng cho bạn' },
    navigation: { kind: 'anchor', href: '#signature-journeys' },
  },
  {
    id: 'accommodation',
    order: 20,
    name: { ko: '숙소', vi: 'Lưu trú' },
    description: { ko: '베트남 곳곳의 호텔과 리조트', vi: 'Khách sạn và resort khắp Việt Nam' },
    navigation: { kind: 'route', href: '/destinations/da-nang/itinerary#accommodation' },
  },
  {
    id: 'private-transport',
    order: 30,
    name: { ko: '전용 차량', vi: 'Xe riêng' },
    description: { ko: '공항 픽업과 편안한 이동', vi: 'Đưa đón và di chuyển riêng' },
  },
  {
    id: 'golf',
    order: 40,
    name: { ko: '골프', vi: 'Golf' },
    description: { ko: '여행지에서 즐기는 라운드', vi: 'Những vòng golf trong chuyến đi' },
  },
  {
    id: 'attraction-tickets',
    order: 50,
    name: { ko: '관광지 입장권', vi: 'Vé tham quan' },
    description: { ko: '가 보고 싶었던 베트남 명소', vi: 'Những điểm tham quan nổi bật' },
  },
  {
    id: 'daily-tours',
    order: 60,
    name: { ko: '데이투어', vi: 'Daily Tour' },
    description: { ko: '여행 테마로 찾는 현지 체험', vi: 'Cảm hứng trải nghiệm theo chủ đề' },
    navigation: { kind: 'anchor', href: '#signature-journeys' },
  },
  {
    id: 'cruises',
    order: 80,
    name: { ko: '크루즈', vi: 'Du thuyền' },
    description: { ko: '물길을 따라 느긋하게', vi: 'Thong thả ngắm cảnh trên mặt nước' },
  },
  {
    id: 'spa-wellness',
    order: 90,
    name: { ko: '스파 · 웰니스', vi: 'Spa & Wellness' },
    description: { ko: '여행 중 온전히 쉬어 가는 시간', vi: 'Một khoảng nghỉ để thư giãn' },
  },
  {
    id: 'local-guides',
    order: 100,
    name: { ko: '현지 가이드', vi: 'Hướng dẫn viên' },
    description: { ko: '현지인의 시선으로 만나는 베트남', vi: 'Khám phá Việt Nam qua góc nhìn địa phương' },
  },
];

// Homepage visual order & AI-generated illustrative category cover mapping (Homepage-only; shared marketCategories taxonomy unchanged)
const HOMEPAGE_CATEGORY_ORDER = Object.freeze({
  'private-tours': 10,
  'daily-tours': 20,
  accommodation: 30,
  golf: 40,
  'attraction-tickets': 50,
  'private-transport': 60,
  honeymoon: 70,
  cruises: 80,
  'spa-wellness': 90,
  'local-guides': 100,
});

const HOMEPAGE_SERVICE_COVERS = Object.freeze({
  'private-tours': '/assets/home/product-collection/home-service-private-tour.webp',
  'daily-tours': '/assets/home/product-collection/home-service-daily-tour.webp',
  accommodation: '/assets/home/product-collection/home-service-accommodation.webp',
  golf: '/assets/home/product-collection/home-service-golf.webp',
  'attraction-tickets': '/assets/home/product-collection/home-service-ticket-voucher.webp',
  'private-transport': '/assets/home/product-collection/home-service-utilities.webp',
  honeymoon: '/assets/home/product-collection/home-service-honeymoon.webp',
  cruises: '/assets/home/product-collection/home-service-cruises.webp',
  'spa-wellness': '/assets/home/product-collection/home-service-spa.webp',
  'local-guides': '/assets/home/product-collection/home-service-local-guides.webp',
});

export const productCategories = marketCategories.map(({ id, name, order }) => {
  const asset = id;
  const original = categories.find((c) => c.id === asset);
  const description =
    id === 'honeymoon'
      ? { ko: '둘만의 특별한 신혼여행', vi: 'Kỳ trăng mật dành cho hai người' }
      : id === 'daily-tours'
        ? { ko: '하루 동안 즐기는 현지 여행', vi: 'Khám phá điểm đến trong ngày' }
        : original.description;
  const homepageOrder = HOMEPAGE_CATEGORY_ORDER[id] ?? order + 100;
  const coverImage =
    HOMEPAGE_SERVICE_COVERS[id] ??
    (id === 'honeymoon'
      ? '/assets/home/hero/phu-quoc.webp'
      : '/assets/home/product-collection/' + asset + '.jpg');

  return {
    id,
    name,
    order: homepageOrder,
    description,
    visible: true,
    saleStatus: 'not-open',
    navigation: original?.navigation ?? null,
    image: coverImage,
    isIllustrativeCover: Boolean(HOMEPAGE_SERVICE_COVERS[id]),
  };
});
