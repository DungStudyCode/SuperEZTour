import {
  COLLECTION_LAYOUT_TYPES,
  DATA_SOURCES,
  DURATION_TYPES,
  INTENDED_BOOKING_MODES,
  OPTION_GROUP_KINDS,
  OPTION_PRICE_EFFECT_TYPES,
  PRICING_MODELS,
  PRODUCT_CATEGORIES,
  PUBLICATION_STATUSES,
} from '../catalog/productSchema.js';

/**
 * Super EZ Tour — Shared Commerce Foundation (TEST-ONLY SYNTHETIC FIXTURES)
 *
 * STRICT USAGE RULE:
 * Reserved exclusively for automated tests (`commerceFoundation.test.js`) to
 * verify cross-destination reusability (`ha-noi`, `phu-quoc`) and product-specific
 * pricing isolation. NEVER import this file from runtime application modules.
 */

export const SYNTHETIC_CROSS_DESTINATION_PRODUCTS = Object.freeze([
  // 1. Hanoi synthetic package: solo-friendly 1..10 adult tiers (differs from Da Nang 2..6 / 3..8)
  {
    id: 'syn-hn-heritage-walk-2n3d',
    slug: 'synthetic-hanoi-heritage-journey-2n3d',
    destinationId: 'ha-noi',
    category: PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
    subtype: 'FAMILY',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_QUOTE,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.NIGHTS_DAYS,
      nights: 2,
      days: 3,
      hours: null,
      consultationDurationKey: '3d2n',
      label: { ko: '2박 3일', vi: '3 ngày 2 đêm' },
    },
    title: {
      ko: '[테스트] 하노이 문화유산 단독 패키지',
      vi: '[Thử nghiệm] Gói Di Sản Hà Nội Riêng Tư',
    },
    subtitle: {
      ko: '1인 단독부터 10인 소규모 모임까지 지원하는 테스트 상품',
      vi: 'Sản phẩm kiểm thử hỗ trợ từ 1 đến 10 khách người lớn',
    },
    description: {
      ko: '다낭과 다른 인원 구간(1~10인) 및 정액 아동 규칙을 검증하기 위한 합성 테스트 데이터입니다.',
      vi: 'Dữ liệu tổng hợp kiểm thử khung nhóm 1–10 người lớn và mức giá trẻ em cố định khác với Đà Nẵng.',
    },
    images: [
      {
        src: '/assets/destinations/hanoi/hero/hoan-kiem-hero-b-mobile.webp',
        alt: { ko: '하노이 테스트 이미지', vi: 'Ảnh kiểm thử Hà Nội' },
      },
    ],
    highlights: {
      ko: ['1인 출발부터 10인까지 단계별 요금 검증'],
      vi: ['Kiểm thử bậc giá từ 1 đến 10 khách'],
    },
    included: {
      ko: ['전용 차량 및 일정 안내'],
      vi: ['Xe riêng và hướng dẫn lịch trình'],
    },
    excluded: {
      ko: ['국제선 항공권'],
      vi: ['Vé máy bay quốc tế'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 410000,
      basisGroupSize: 4,
      minAdults: 1,
      maxAdults: 10,
      quoteThresholdAdults: 11,
      adultTiers: [
        { minAdults: 1, maxAdults: 1, unitPrice: 780000 },
        { minAdults: 2, maxAdults: 3, unitPrice: 490000 },
        { minAdults: 4, maxAdults: 6, unitPrice: 410000 },
        { minAdults: 7, maxAdults: 10, unitPrice: 370000 },
      ],
      childPolicy: {
        enabled: true,
        mode: 'FLAT',
        unitPrice: 190000,
      },
      allowedOptionGroupIds: [],
    },
  },

  // 2. Hanoi synthetic airport transfer: PER_VEHICLE up to 2 vehicles, zero adult/child tour rules
  {
    id: 'syn-hn-noibai-sedan-transfer',
    slug: 'synthetic-hanoi-noi-bai-sedan-transfer',
    destinationId: 'ha-noi',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    subtype: 'AIRPORT_TRANSFER',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.FLEXIBLE,
      nights: null,
      days: null,
      hours: null,
      consultationDurationKey: 'custom',
      label: { ko: '노이바이 공항 픽업', vi: 'Đón sân bay Nội Bài' },
    },
    title: {
      ko: '[테스트] 노이바이 공항 전용 세단 픽업',
      vi: '[Thử nghiệm] Xe Sedan Riêng Đón Sân Bay Nội Bài',
    },
    subtitle: {
      ko: '차량 단위 요금 계산 독립성 검증용 테스트 데이터',
      vi: 'Dữ liệu kiểm thử tính độc lập của mô hình giá theo xe',
    },
    description: {
      ko: '투어 인원 규칙과 무관하게 차량 정원 및 대수 기준으로만 계산되는 합성 테스트 데이터입니다.',
      vi: 'Kiểm thử định giá theo sức chứa và số lượng xe hoàn toàn tách biệt khỏi quy tắc tour.',
    },
    images: [
      {
        src: '/assets/destinations/hanoi/hero/hoan-kiem-hero-b-mobile.webp',
        alt: { ko: '하노이 차량 테스트 이미지', vi: 'Ảnh kiểm thử xe Hà Nội' },
      },
    ],
    highlights: {
      ko: ['차량 정원 기반 검증'],
      vi: ['Kiểm thử giới hạn hành khách theo xe'],
    },
    included: {
      ko: ['노이바이 공항 편도 이동'],
      vi: ['Xe đón 1 chiều sân bay Nội Bài'],
    },
    excluded: {
      ko: ['심야 시간 외 구간 추가'],
      vi: ['Phụ phí ngoài lộ trình'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [
      {
        id: 'hn-vehicle-class',
        kind: OPTION_GROUP_KINDS.SINGLE_SELECT,
        required: true,
        label: { ko: '차종 선택', vi: 'Chọn hạng xe' },
        options: [
          {
            id: 'hn-sedan-3pax',
            label: { ko: '세단 (최대 3인)', vi: 'Sedan (Tối đa 3 khách)' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 24000 },
            maxPassengers: 3,
          },
          {
            id: 'hn-minivan-8pax',
            label: { ko: '미니밴 (최대 8인)', vi: 'Minivan (Tối đa 8 khách)' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 44000 },
            maxPassengers: 8,
          },
        ],
      },
    ],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_VEHICLE,
      vehicleOptionGroupId: 'hn-vehicle-class',
      startingPrice: 24000,
      minVehicles: 1,
      maxVehicles: 2,
      allowedOptionGroupIds: ['hn-vehicle-class'],
    },
  },

  // 3. Phu Quoc synthetic voucher: PER_UNIT with optional flat add-on
  {
    id: 'syn-pq-sunset-dining-pass',
    slug: 'synthetic-phu-quoc-sunset-dining-pass',
    destinationId: 'phu-quoc',
    category: PRODUCT_CATEGORIES.VOUCHER,
    subtype: 'DINING',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.INSTANT_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.SINGLE_USE,
      nights: null,
      days: null,
      hours: null,
      consultationDurationKey: 'custom',
      label: { ko: '1회 이용권', vi: 'Vé 1 lần sử dụng' },
    },
    title: {
      ko: '[테스트] 푸꾸옥 선셋 다이닝 바우처',
      vi: '[Thử nghiệm] Voucher Ẩm Thực Hoàng Hôn Phú Quốc',
    },
    subtitle: {
      ko: '매수 단위 계산 검증용 푸꾸옥 합성 데이터',
      vi: 'Dữ liệu tổng hợp Phú Quốc kiểm thử tính giá theo đơn vị',
    },
    description: {
      ko: '성인·아동 인원 구분 없이 순수 구매 수량으로만 계산되는 매수 기반 테스트 바우처입니다.',
      vi: 'Voucher kiểm thử tính thuần theo số lượng đơn vị đặt mua, không áp dụng quy tắc nhóm tuổi.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1583402955903-68dd58b0d463?auto=format&fit=crop&w=800&q=80',
        alt: { ko: '푸꾸옥 테스트 이미지', vi: 'Ảnh kiểm thử Phú Quốc' },
      },
    ],
    highlights: {
      ko: ['수량 기반 계산 검증'],
      vi: ['Kiểm thử định giá theo số lượng'],
    },
    included: {
      ko: ['기본 다이닝 코스 1매'],
      vi: ['1 suất ăn tiêu chuẩn'],
    },
    excluded: {
      ko: ['개별 교통편'],
      vi: ['Phương tiện di chuyển'],
    },
    voucherTerms: {
      ko: ['테스트 전용 바우처입니다.'],
      vi: ['Voucher chỉ dùng cho kiểm thử tự động.'],
    },
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_UNIT,
      unitPrice: 45000,
      startingPrice: 45000,
      minQuantity: 1,
      maxQuantity: 8,
      unitLabel: { ko: '1매 기준', vi: 'Giá / voucher' },
      allowedOptionGroupIds: [],
    },
  },
]);

export const SYNTHETIC_CROSS_DESTINATION_COLLECTIONS = Object.freeze([
  {
    id: 'syn-hn-col-packages',
    destinationId: 'ha-noi',
    slotKey: 'privatePackages',
    category: PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
    layoutType: COLLECTION_LAYOUT_TYPES.ASYMMETRIC_BENTO,
    title: { ko: '하노이 테스트 패키지', vi: 'Gói kiểm thử Hà Nội' },
    subtitle: { ko: '합성 컬렉션 검증', vi: 'Kiểm thử bộ sưu tập tổng hợp' },
    productIds: ['syn-hn-heritage-walk-2n3d'],
    presentation: {
      featuredProductId: 'syn-hn-heritage-walk-2n3d',
      secondaryProductIds: [],
    },
  },
  {
    id: 'syn-hn-col-essentials',
    destinationId: 'ha-noi',
    slotKey: 'essentials',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    layoutType: COLLECTION_LAYOUT_TYPES.COMPACT_SERVICE_HUB,
    title: { ko: '하노이 테스트 필수 서비스', vi: 'Dịch vụ thiết yếu kiểm thử Hà Nội' },
    subtitle: { ko: '차량 단위 서비스 검증', vi: 'Kiểm thử dịch vụ theo xe' },
    productIds: ['syn-hn-noibai-sedan-transfer'],
    presentation: {
      featuredProductId: 'syn-hn-noibai-sedan-transfer',
      secondaryProductIds: [],
    },
  },
  {
    id: 'syn-pq-col-vouchers',
    destinationId: 'phu-quoc',
    slotKey: 'vouchers',
    category: PRODUCT_CATEGORIES.VOUCHER,
    layoutType: COLLECTION_LAYOUT_TYPES.LIFESTYLE_SPLIT,
    title: { ko: '푸꾸옥 테스트 바우처', vi: 'Voucher kiểm thử Phú Quốc' },
    subtitle: { ko: '푸꾸옥 컬렉션 격리 검증', vi: 'Kiểm thử cô lập điểm đến Phú Quốc' },
    productIds: ['syn-pq-sunset-dining-pass'],
    presentation: {
      featuredProductId: 'syn-pq-sunset-dining-pass',
      secondaryProductIds: [],
    },
  },
]);
