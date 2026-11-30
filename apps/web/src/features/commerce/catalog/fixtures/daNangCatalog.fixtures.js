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
} from '../productSchema.js';

/**
 * Super EZ Tour — Shared Commerce Foundation
 * Module: Illustrative Da Nang Fixture Catalog (Prototype Reference Dataset)
 *
 * COMMERCIAL SAFETY NOTICE:
 * All products, options, and KRW amounts in this file are strictly ILLUSTRATIVE
 * (`dataSource: 'FIXTURE'`, `isIllustrative: true`, `publicationStatus: 'PREVIEW'`).
 * Zero fabricated reviews, ratings, booking counts, supplier partnerships, or
 * artificial discounts are included. Public visibility is always FALSE.
 */

const STANDARD_PACKAGE_INCLUSION_GROUP = {
  id: 'package-arrangement',
  kind: OPTION_GROUP_KINDS.SINGLE_SELECT,
  required: true,
  label: {
    ko: '숙박 포함 여부 선택',
    vi: 'Tùy chọn hạng mục lưu trú',
  },
  options: [
    {
      id: 'tour-pack-only',
      label: {
        ko: '투어팩 (숙박 직접 예약 · 전용차량/일정 포함)',
        vi: 'Gói Land Tour (Tự đặt khách sạn · Gồm xe riêng & lịch trình)',
      },
      priceEffect: {
        type: OPTION_PRICE_EFFECT_TYPES.NONE,
        amount: 0,
      },
    },
    {
      id: 'resort-stay-included',
      label: {
        ko: '해변 리조트 숙박 포함 구성 (예시)',
        vi: 'Bao gồm lưu trú resort ven biển (Minh họa)',
      },
      priceEffect: {
        type: OPTION_PRICE_EFFECT_TYPES.PER_PERSON_DELTA,
        amount: 350000,
      },
    },
  ],
};

export const DA_NANG_FIXTURE_PRODUCTS = Object.freeze([
  // ===========================================================================
  // SECTION 04 — PRIVATE PACKAGES (Asymmetric Bento)
  // ===========================================================================
  {
    id: 'dn-pkg-pool-villa-4n5d',
    slug: 'da-nang-private-pool-villa-4n5d',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
    subtype: 'LUXURY_RESORT',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_QUOTE,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.NIGHTS_DAYS,
      nights: 4,
      days: 5,
      hours: null,
      consultationDurationKey: '5d4n',
      label: { ko: '4박 5일', vi: '5 ngày 4 đêm' },
    },
    title: {
      ko: '다낭 프라이빗 휴양 맞춤 패키지',
      vi: 'Gói Nghỉ Dưỡng Đà Nẵng Riêng Tư',
    },
    subtitle: {
      ko: '미케비치 휴양과 호이안 야경을 여유롭게 즐기는 단독 일정',
      vi: 'Hành trình riêng kết hợp nghỉ dưỡng biển Mỹ Khê và phố cổ Hội An',
    },
    description: {
      ko: '우리 일행만을 위한 전용 차량과 한국어 소통 가이드가 동행하며, 희망하시는 리조트 등급과 일정 속도에 맞춰 설계하는 예시 패키지입니다.',
      vi: 'Gói hành trình minh họa với xe riêng cho đoàn và hướng dẫn viên tiếng Hàn, linh hoạt điều chỉnh nhịp độ tham quan và hạng lưu trú.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80',
        alt: {
          ko: '다낭 프라이빗 풀빌라 휴양 예시 이미지',
          vi: 'Không gian nghỉ dưỡng biệt thự hồ bơi tại Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '타인 합승 없는 우리 일행 단독 전용 차량 이동',
        '미케비치 해변 휴식 및 호이안 올드타운 저녁 산책',
        '출발 시간 및 식사 구성을 일행 취향에 맞게 조율',
      ],
      vi: [
        'Di chuyển bằng xe riêng biệt không ghép đoàn',
        'Nghỉ ngơi biển Mỹ Khê và dạo phố cổ Hội An buổi tối',
        'Linh hoạt điều chỉnh giờ xuất phát và thực đơn theo đoàn',
      ],
    },
    included: {
      ko: ['일정 내 전용 차량 및 기사', '한국어 소통 현지 가이드', '일정표 내 기본 입장권'],
      vi: ['Xe riêng và tài xế theo lịch trình', 'Hướng dẫn viên tiếng Hàn', 'Vé tham quan cơ bản theo lịch'],
    },
    excluded: {
      ko: ['국제선 왕복 항공권', '개인 경비 및 여행자 보험'],
      vi: ['Vé máy bay khứ hồi quốc tế', 'Chi phí cá nhân và bảo hiểm du lịch'],
    },
    voucherTerms: null,
    notices: {
      ko: ['본 요금은 구성 이해를 돕기 위한 예시 금액이며 실제 견적은 출발일 및 숙소 선택에 따라 산정됩니다.'],
      vi: ['Mức giá hiển thị chỉ mang tính minh họa thiết kế; báo giá thực tế phụ thuộc ngày khởi hành và hạng phòng.'],
    },
    optionGroups: [STANDARD_PACKAGE_INCLUSION_GROUP],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 540000,
      basisGroupSize: 4,
      minAdults: 2,
      maxAdults: 6,
      quoteThresholdAdults: 7,
      adultTiers: [
        { minAdults: 2, maxAdults: 2, unitPrice: 660000 },
        { minAdults: 3, maxAdults: 3, unitPrice: 590000 },
        { minAdults: 4, maxAdults: 4, unitPrice: 540000 },
        { minAdults: 5, maxAdults: 6, unitPrice: 510000 },
      ],
      childPolicy: {
        enabled: true,
        mode: 'HEIGHT_BANDS',
        bands: [
          {
            id: 'under-100cm',
            label: { ko: '신장 100cm 미만 유아', vi: 'Trẻ dưới 100cm' },
            minHeightCm: 0,
            maxHeightCm: 99,
            pricingRule: 'FIXED',
            unitPrice: 0,
          },
          {
            id: '100-to-139cm',
            label: { ko: '신장 100cm ~ 139cm 아동', vi: 'Trẻ từ 100cm đến 139cm' },
            minHeightCm: 100,
            maxHeightCm: 139,
            pricingRule: 'FIXED',
            unitPrice: 320000,
          },
          {
            id: '140cm-and-above',
            label: { ko: '신장 140cm 이상 (성인 기준 적용)', vi: 'Từ 140cm trở lên (Áp dụng mức người lớn)' },
            minHeightCm: 140,
            maxHeightCm: 220,
            pricingRule: 'ADULT_UNIT_PRICE',
            unitPrice: null,
          },
        ],
      },
      allowedOptionGroupIds: ['package-arrangement'],
    },
  },
  {
    id: 'dn-pkg-family-3gen-3n4d',
    slug: 'da-nang-private-family-journey-3n4d',
    destinationId: 'da-nang',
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
      nights: 3,
      days: 4,
      hours: null,
      consultationDurationKey: '4d3n',
      label: { ko: '3박 4일', vi: '4 ngày 3 đêm' },
    },
    title: {
      ko: '다낭 프라이빗 가족 여행 패키지',
      vi: 'Gói Du Lịch Gia Đình Đà Nẵng Riêng Tư',
    },
    subtitle: {
      ko: '아이부터 어르신까지 편안한 동선으로 구성한 가족 전용 여정',
      vi: 'Lịch trình nhẹ nhàng phù hợp cho gia đình nhiều thế hệ',
    },
    description: {
      ko: '무리한 이동을 줄이고 가족 구성원의 연령대에 맞춰 휴식과 주요 명소 관람을 조화롭게 배치한 예시 가족 여행 상품입니다.',
      vi: 'Hành trình minh họa tối ưu quãng đường di chuyển, cân bằng giữa nghỉ ngơi và tham quan cho cả người lớn tuổi lẫn trẻ nhỏ.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1200&q=80',
        alt: {
          ko: '다낭 프라이빗 가족 여행 예시 이미지',
          vi: 'Chuyến du lịch gia đình riêng tư tại Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '유모차 및 수하물 수납을 고려한 넉넉한 전용 차량 배정',
        '바나힐 케이블카 및 호이안 평지 중심 여유로운 산책 코스',
        '가족 식사 취향을 반영한 현지 식단 사전 조율',
      ],
      vi: [
        'Xe riêng rộng rãi thuận tiện cho hành lý và xe đẩy trẻ em',
        'Tham quan Bà Nà Hills và dạo bộ nhẹ nhàng tại phố cổ Hội An',
        'Điều chỉnh thực đơn phù hợp khẩu vị gia đình nhiều thế hệ',
      ],
    },
    included: {
      ko: ['전용 대형 SUV 또는 밴 차량', '한국어 소통 가이드', '일정 내 주요 관광지 입장권'],
      vi: ['Xe SUV hoặc Van riêng theo đoàn', 'Hướng dẫn viên tiếng Hàn', 'Vé tham quan chính trong lịch trình'],
    },
    excluded: {
      ko: ['항공권 및 숙박비 (별도 추가 가능)', '개인 선택 경비'],
      vi: ['Vé máy bay và khách sạn (Có thể yêu cầu thêm)', 'Chi phí cá nhân ngoài chương trình'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [STANDARD_PACKAGE_INCLUSION_GROUP],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 460000,
      basisGroupSize: 4,
      minAdults: 3,
      maxAdults: 8,
      quoteThresholdAdults: 9,
      adultTiers: [
        { minAdults: 3, maxAdults: 3, unitPrice: 510000 },
        { minAdults: 4, maxAdults: 5, unitPrice: 460000 },
        { minAdults: 6, maxAdults: 8, unitPrice: 430000 },
      ],
      childPolicy: {
        enabled: true,
        mode: 'FLAT',
        unitPrice: 250000,
      },
      allowedOptionGroupIds: ['package-arrangement'],
    },
  },
  {
    id: 'dn-pkg-golf-leisure-3n4d',
    slug: 'da-nang-private-golf-leisure-3n4d',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
    subtype: 'GOLF',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_QUOTE,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.NIGHTS_DAYS,
      nights: 3,
      days: 4,
      hours: null,
      consultationDurationKey: '4d3n',
      label: { ko: '3박 4일 · 18홀 라운딩 맞춤', vi: '4 ngày 3 đêm · Thiết kế vòng Golf 18 hố' },
    },
    title: {
      ko: '다낭 프라이빗 골프 & 휴양 투어',
      vi: 'Tour Golf & Nghỉ Dưỡng Đà Nẵng Riêng Tư',
    },
    subtitle: {
      ko: '희망 골프장 티타임과 전용 차량 이동을 결합한 맞춤 골프 일정',
      vi: 'Kết hợp đặt giờ chơi sân golf miền Trung và xe riêng đưa đón',
    },
    description: {
      ko: '주중·주말 라운딩 횟수, 희망 티타임, 골프백 수납 전용 차량 및 숙소 등급을 반영하여 개별 맞춤 견적으로 안내해 드리는 상품입니다.',
      vi: 'Lịch trình thiết kế riêng theo số vòng chơi ngày thường/cuối tuần, khung giờ tee-time mong muốn và xe riêng chở gậy golf.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1587174486073-ae5e5cff23aa?auto=format&fit=crop&w=1200&q=80',
        alt: {
          ko: '다낭 해안 골프 코스 전경 예시 이미지',
          vi: 'Khung cảnh sân golf ven biển miền Trung',
        },
      },
    ],
    highlights: {
      ko: [
        '희망 일자 및 시간대별 골프장 티타임 가능 여부 확인',
        '공항 · 숙소 · 골프장 간 골프백 수납 전용 차량 의전',
        '라운딩 외 시간 마사지 및 저녁 식사 일정 자유 조율',
      ],
      vi: [
        'Kiểm tra và thu xếp khung giờ tee-time theo ngày yêu cầu',
        'Xe riêng rộng rãi đưa đón sân bay, khách sạn và sân golf',
        'Tùy chỉnh lịch spa và ẩm thực sau giờ thi đấu',
      ],
    },
    included: {
      ko: ['전용 차량 픽업 및 샌딩', '맞춤 라운딩 일정 설계 상담'],
      vi: ['Xe riêng đưa đón theo lịch golf', 'Tư vấn thiết kế lịch trình vòng chơi riêng'],
    },
    excluded: {
      ko: ['주중·주말 그린피, 카트비 및 캐디피 (견적 시 별도 안내)', '항공권 및 개인 경비'],
      vi: ['Phí sân cỏ, xe điện và caddie theo ngày chơi (Báo giá chi tiết riêng)', 'Vé máy bay và chi phí cá nhân'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.QUOTE_ONLY,
      startingPrice: null,
    },
  },
  {
    id: 'dn-pkg-honeymoon-couples-4n5d',
    slug: 'da-nang-private-honeymoon-couples-4n5d',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
    subtype: 'HONEYMOON',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_QUOTE,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.NIGHTS_DAYS,
      nights: 4,
      days: 5,
      hours: null,
      consultationDurationKey: '5d4n',
      label: { ko: '4박 5일 · 2인 단독', vi: '5 ngày 4 đêm · Dành riêng 2 khách' },
    },
    title: {
      ko: '다낭 허니문 & 커플 프라이빗 여정',
      vi: 'Hành Trình Trăng Mật & Cặp Đôi Đà Nẵng',
    },
    subtitle: {
      ko: '오직 두 사람만을 위한 프라이빗 휴식과 감성 여행 코스',
      vi: 'Không gian nghỉ dưỡng lãng mạn và lịch trình riêng cho hai người',
    },
    description: {
      ko: '커플 및 신혼부부를 위해 여유로운 오전 휴식, 커플 스파, 호이안 야경 산책을 중심으로 구성한 2인 전용 예시 패키지입니다.',
      vi: 'Gói minh họa dành riêng cho cặp đôi với nhịp độ thư thả, kết hợp spa thư giãn và dạo phố đèn lồng Hội An.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1510414842594-a61c69b5ae57?auto=format&fit=crop&w=1200&q=80',
        alt: {
          ko: '다낭 커플 해변 휴양 예시 이미지',
          vi: 'Kỳ nghỉ lãng mạn bên bờ biển Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '2인 단독 전용 승용/SUV 차량 이동',
        '호이안 올드타운 저녁 산책 및 소원배 체험 포함',
        '여유로운 늦은 오전 출발 일정 조율 가능',
      ],
      vi: [
        'Di chuyển bằng xe riêng dành cho 2 khách',
        'Dạo phố cổ Hội An buổi tối và trải nghiệm thuyền hoa đăng',
        'Linh hoạt khởi hành muộn buổi sáng để nghỉ ngơi trọn vẹn',
      ],
    },
    included: {
      ko: ['2인 전용 차량 및 기사', '한국어 소통 가이드', '일정 내 기본 입장권 및 스파 1회'],
      vi: ['Xe riêng và tài xế cho 2 khách', 'Hướng dẫn viên tiếng Hàn', 'Vé tham quan theo lịch và 1 buổi spa'],
    },
    excluded: {
      ko: ['국제선 항공권', '숙박비 (투어팩 기준 시 별도)'],
      vi: ['Vé máy bay quốc tế', 'Chi phí khách sạn (Nếu chọn gói Land Tour)'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [STANDARD_PACKAGE_INCLUSION_GROUP],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 680000,
      basisGroupSize: 2,
      minAdults: 2,
      maxAdults: 2,
      quoteThresholdAdults: 3,
      adultTiers: [{ minAdults: 2, maxAdults: 2, unitPrice: 680000 }],
      childPolicy: { enabled: false },
      allowedOptionGroupIds: ['package-arrangement'],
    },
  },

  // ===========================================================================
  // SECTION 06 — PRIVATE DAILY TOURS (Horizontal Experience Collection)
  // ===========================================================================
  {
    id: 'dn-day-bana-hills-private',
    slug: 'da-nang-ba-na-hills-private-day-tour',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.DAILY_TOUR,
    subtype: 'FULL_DAY',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.HOURS,
      nights: null,
      days: null,
      hours: 8,
      consultationDurationKey: 'custom',
      label: { ko: '약 8시간 · 종일 단독투어', vi: 'Khoảng 8 giờ · Tour riêng cả ngày' },
    },
    title: {
      ko: '바나힐 골든브릿지 프라이빗 데이투어',
      vi: 'Tour Riêng Bà Nà Hills & Cầu Vàng Trong Ngày',
    },
    subtitle: {
      ko: '숙소 픽업부터 복귀까지 우리 일행만 이동하는 바나힐 종일 코스',
      vi: 'Đón trả tận khách sạn bằng xe riêng khám phá Bà Nà Hills trọn ngày',
    },
    description: {
      ko: '전용 차량으로 다낭 숙소에서 출발하여 바나힐 케이블카, 골든브릿지, 프랑스 마을을 원하는 속도로 둘러보는 예시 데이투어입니다.',
      vi: 'Tour trong ngày minh họa khởi hành từ khách sạn Đà Nẵng bằng xe riêng, tham quan Cầu Vàng và Làng Pháp theo nhịp độ riêng.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '바나힐 골든브릿지 전경',
          vi: 'Toàn cảnh Cầu Vàng Bà Nà Hills',
        },
      },
    ],
    highlights: {
      ko: [
        '다낭 시내 숙소 단독 픽업 및 샌딩',
        '골든브릿지 및 프랑스 마을 여유로운 자유 관람 시간 보장',
        '희망 시 현지 가이드 동행 옵션 추가 가능',
      ],
      vi: [
        'Xe riêng đón và trả tận khách sạn tại Đà Nẵng',
        'Thời gian tham quan Cầu Vàng và Làng Pháp thoải mái',
        'Tùy chọn thêm hướng dẫn viên đồng hành theo yêu cầu',
      ],
    },
    included: {
      ko: ['왕복 전용 차량 및 기사 (유류비/통행료 포함)', '바나힐 왕복 케이블카 입장권 (예시 기준)'],
      vi: ['Xe riêng khứ hồi và tài xế (Gồm xăng, phí cầu đường)', 'Vé cáp treo Bà Nà Hills khứ hồi (Minh họa)'],
    },
    excluded: {
      ko: ['개인 식음료 및 유료 게임 시설', '가이드 동행 미선택 시 현장 가이드'],
      vi: ['Chi phí ăn uống cá nhân và trò chơi tính phí riêng', 'Hướng dẫn viên nếu chỉ chọn gói xe & vé'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [
      {
        id: 'guide-companion',
        kind: OPTION_GROUP_KINDS.SINGLE_SELECT,
        required: true,
        label: { ko: '가이드 동행 옵션', vi: 'Tùy chọn hướng dẫn viên' },
        options: [
          {
            id: 'driver-and-ticket',
            label: { ko: '전용 차량 + 입장권 구성', vi: 'Xe riêng + Vé cáp treo' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.NONE, amount: 0 },
          },
          {
            id: 'with-korean-guide',
            label: { ko: '한국어 소통 가이드 동행 추가', vi: 'Thêm hướng dẫn viên tiếng Hàn đồng hành' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.FLAT_DELTA, amount: 80000 },
          },
        ],
      },
    ],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 79000,
      basisGroupSize: 4,
      minAdults: 2,
      maxAdults: 6,
      quoteThresholdAdults: 7,
      adultTiers: [
        { minAdults: 2, maxAdults: 2, unitPrice: 95000 },
        { minAdults: 3, maxAdults: 3, unitPrice: 85000 },
        { minAdults: 4, maxAdults: 4, unitPrice: 79000 },
        { minAdults: 5, maxAdults: 6, unitPrice: 75000 },
      ],
      childPolicy: { enabled: false },
      allowedOptionGroupIds: ['guide-companion'],
    },
  },
  {
    id: 'dn-day-hoian-evening-halfday',
    slug: 'da-nang-hoi-an-evening-private-tour',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.DAILY_TOUR,
    subtype: 'HALF_DAY',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.HOURS,
      nights: null,
      days: null,
      hours: 6,
      consultationDurationKey: 'custom',
      label: { ko: '약 6시간 · 오후/야경 반나절', vi: 'Khoảng 6 giờ · Nửa ngày chiều tối' },
    },
    title: {
      ko: '호이안 감성 올드타운 반나절 투어',
      vi: 'Tour Riêng Nửa Ngày Phố Cổ Hội An Đêm Đèn Lồng',
    },
    subtitle: {
      ko: '낮의 더위를 피해 오후 늦게 출발하는 호이안 야경 코스',
      vi: 'Khởi hành buổi chiều mát mẻ ngắm trọn phố cổ Hội An lên đèn',
    },
    description: {
      ko: '오후 시간대에 여유롭게 출발하여 코코넛 배 체험과 등불이 켜진 호이안 구시가지를 산책하는 반나절 단독 투어 예시입니다.',
      vi: 'Hành trình nửa ngày minh họa kết hợp rừng dừa Bảy Mẫu và dạo phố cổ Hội An rực rỡ hoa đăng.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '호이안 올드타운 등불 거리',
          vi: 'Phố đèn lồng Hội An về đêm',
        },
      },
    ],
    highlights: {
      ko: [
        '오전 리조트 휴식 후 오후 출발로 쾌적한 동선',
        '투본강 소원배 탑승 및 올드타운 야경 산책',
        '다낭 숙소까지 야간 안전 전용 차량 복귀',
      ],
      vi: [
        'Buổi sáng nghỉ ngơi tại resort, chiều xuất phát mát mẻ',
        'Đi thuyền thả hoa đăng trên sông Hoài và dạo phố cổ',
        'Xe riêng đưa về tận khách sạn Đà Nẵng buổi tối',
      ],
    },
    included: {
      ko: ['왕복 전용 차량', '호이안 올드타운 입장권 및 소원배 (예시)'],
      vi: ['Xe riêng đưa đón khứ hồi', 'Vé tham quan phố cổ Hội An và thuyền hoa đăng (Minh họa)'],
    },
    excluded: {
      ko: ['저녁 식사 비용 (희망 식당 자유 선택)', '개인 쇼핑 및 음료'],
      vi: ['Bữa tối (Tự chọn nhà hàng theo sở thích)', 'Chi phí mua sắm và đồ uống cá nhân'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 59000,
      basisGroupSize: 4,
      minAdults: 2,
      maxAdults: 6,
      quoteThresholdAdults: 7,
      adultTiers: [
        { minAdults: 2, maxAdults: 2, unitPrice: 74000 },
        { minAdults: 3, maxAdults: 3, unitPrice: 65000 },
        { minAdults: 4, maxAdults: 4, unitPrice: 59000 },
        { minAdults: 5, maxAdults: 6, unitPrice: 55000 },
      ],
      childPolicy: { enabled: false },
      allowedOptionGroupIds: [],
    },
  },
  {
    id: 'dn-day-hue-imperial-heritage',
    slug: 'da-nang-hue-imperial-heritage-day-tour',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.DAILY_TOUR,
    subtype: 'FULL_DAY',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.HOURS,
      nights: null,
      days: null,
      hours: 10,
      consultationDurationKey: 'custom',
      label: { ko: '약 10시간 · 종일 단독투어', vi: 'Khoảng 10 giờ · Tour riêng cả ngày' },
    },
    title: {
      ko: '후에 왕궁 & 역사 유산 프라이빗 투어',
      vi: 'Tour Riêng Cố Đô Huế Trong Ngày Từ Đà Nẵng',
    },
    subtitle: {
      ko: '다낭에서 전용 차량으로 편안하게 다녀오는 응우옌 왕조 고도 탐방',
      vi: 'Khám phá Đại Nội và lăng tẩm triều Nguyễn bằng xe riêng từ Đà Nẵng',
    },
    description: {
      ko: '하이반 터널/고개를 지나 후에 황성, 티엔무 사원, 카이딘 황제릉을 우리 일행만의 속도로 둘러보는 종일 역사 문화 투어 예시입니다.',
      vi: 'Hành trình cả ngày minh họa đưa đoàn từ Đà Nẵng tham quan Đại Nội Huế, chùa Thiên Mụ và lăng Khải Định.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '후에 황성 건축물 전경',
          vi: 'Kiến trúc Đại Nội Cố đô Huế',
        },
      },
    ],
    highlights: {
      ko: [
        '장거리 이동 피로를 줄이는 단독 전용 차량 왕복',
        '후에 황성 및 주요 황제릉 핵심 유적 관람',
        '랑코만 전망 포인트 경유 조율 가능',
      ],
      vi: [
        'Xe riêng êm ái giảm mệt mỏi suốt chặng Đà Nẵng – Huế',
        'Tham quan Đại Nội Huế và các lăng tẩm tiêu biểu',
        'Có thể dừng ngắm cảnh vịnh Lăng Cô trên cung đường đi',
      ],
    },
    included: {
      ko: ['다낭-후에 왕복 전용 차량', '한국어 소통 가이드', '주요 유적지 입장권 (예시)'],
      vi: ['Xe riêng khứ hồi Đà Nẵng – Huế', 'Hướng dẫn viên tiếng Hàn', 'Vé tham quan di tích chính (Minh họa)'],
    },
    excluded: {
      ko: ['현지 중식 및 개인 음료', '전동카트 선택 이용료'],
      vi: ['Bữa trưa và đồ uống cá nhân', 'Vé xe điện nội khu nếu sử dụng'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 99000,
      basisGroupSize: 4,
      minAdults: 2,
      maxAdults: 6,
      quoteThresholdAdults: 7,
      adultTiers: [
        { minAdults: 2, maxAdults: 2, unitPrice: 129000 },
        { minAdults: 3, maxAdults: 3, unitPrice: 109000 },
        { minAdults: 4, maxAdults: 4, unitPrice: 99000 },
        { minAdults: 5, maxAdults: 6, unitPrice: 92000 },
      ],
      childPolicy: { enabled: false },
      allowedOptionGroupIds: [],
    },
  },
  {
    id: 'dn-day-morning-arrival-tour',
    slug: 'da-nang-morning-arrival-private-tour',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.DAILY_TOUR,
    subtype: 'MORNING',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.HOURS,
      nights: null,
      days: null,
      hours: 5,
      consultationDurationKey: 'custom',
      label: { ko: '약 5시간 · 모닝투어', vi: 'Khoảng 5 giờ · Tour đón sáng sớm' },
    },
    title: {
      ko: '다낭 공항 픽업 모닝 시티투어',
      vi: 'Tour Sáng Đón Sân Bay & Khám Phá Đà Nẵng',
    },
    subtitle: {
      ko: '오전 도착 항공편 이용객을 위한 공항 픽업 + 체크인 전 알찬 일정',
      vi: 'Đón thẳng từ sân bay buổi sáng kết hợp tham quan trước giờ nhận phòng',
    },
    description: {
      ko: '오전 일찍 다낭 공항에 도착한 뒤 호텔 체크인 시간까지 짐 걱정 없이 전용 차량으로 아침 식사, 손짜 반도 관람 후 숙소에 체크인하는 예시 코스입니다.',
      vi: 'Giải pháp tiện lợi cho chuyến bay hạ cánh buổi sáng: xe riêng đón sân bay, giữ hành lý trên xe, ăn sáng, thăm Sơn Trà rồi đưa về nhận phòng resort.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '다낭 손짜 반도 해안 전망',
          vi: 'Tầm nhìn bờ biển từ bán đảo Sơn Trà Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '다낭 국제공항 입국장 단독 차량 픽업 및 수하물 보관',
        '손짜 반도 영흥사 및 미케비치 해안 드라이브',
        '오후 체크인 시간에 맞춰 예약 숙소까지 바로 샌딩',
      ],
      vi: [
        'Đón riêng tại ga đến sân bay Đà Nẵng, giữ hành lý an toàn trên xe',
        'Tham quan chùa Linh Ứng Sơn Trà và cung đường biển Mỹ Khê',
        'Đưa đoàn về thẳng khách sạn đúng khung giờ check-in chiều',
      ],
    },
    included: {
      ko: ['공항 픽업 및 5시간 전용 차량 이용'],
      vi: ['Xe riêng đón sân bay và phục vụ 5 giờ theo lộ trình'],
    },
    excluded: {
      ko: ['식음료 및 마사지 비용', '유료 입장지 선택 시 입장료'],
      vi: ['Chi phí ăn sáng, cà phê, spa', 'Vé tham quan nếu phát sinh điểm thu phí'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 49000,
      basisGroupSize: 4,
      minAdults: 2,
      maxAdults: 6,
      quoteThresholdAdults: 7,
      adultTiers: [
        { minAdults: 2, maxAdults: 2, unitPrice: 65000 },
        { minAdults: 3, maxAdults: 3, unitPrice: 55000 },
        { minAdults: 4, maxAdults: 4, unitPrice: 49000 },
        { minAdults: 5, maxAdults: 6, unitPrice: 45000 },
      ],
      childPolicy: { enabled: false },
      allowedOptionGroupIds: [],
    },
  },
  {
    id: 'dn-day-checkout-healing-tour',
    slug: 'da-nang-last-day-checkout-healing-tour',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.DAILY_TOUR,
    subtype: 'CHECKOUT',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.HOURS,
      nights: null,
      days: null,
      hours: 6,
      consultationDurationKey: 'custom',
      label: { ko: '약 6시간 · 체크아웃 투어', vi: 'Khoảng 6 giờ · Tour ngày trả phòng' },
    },
    title: {
      ko: '마지막날 스파 & 공항 샌딩 체크아웃 투어',
      vi: 'Tour Ngày Cuối Trả Phòng, Thư Giãn Spa & Tiễn Sân Bay',
    },
    subtitle: {
      ko: '체크아웃 후 밤 비행기 출발 전까지 편안하게 즐기는 마무리 일정',
      vi: 'Tận hưởng trọn vẹn buổi chiều tối trước chuyến bay đêm mà không lo hành lý',
    },
    description: {
      ko: '정오 호텔 체크아웃 후 전용 차량에 짐을 싣고 시내 명소, 카페, 스파 휴식을 마친 뒤 야간 항공편 시간에 맞춰 공항까지 안전하게 이동하는 예시 상품입니다.',
      vi: 'Sau khi trả phòng trưa, xe riêng giữ hành lý đưa đoàn đi dạo phố, mua quà, thư giãn spa trước khi tiễn ra sân bay cho chuyến bay đêm.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '다낭 스파 휴식 공간 예시 이미지',
          vi: 'Không gian thư giãn spa trước giờ ra sân bay',
        },
      },
    ],
    highlights: {
      ko: [
        '숙소 체크아웃 픽업부터 야간 다낭 공항 샌딩까지 원스톱 이동',
        '출국 전 피로를 풀어주는 마사지/스파 일정 포함 구성 (예시)',
        '기념품 마트 또는 시내 카페 자유 방문 동선 지원',
      ],
      vi: [
        'Đón từ lúc trả phòng khách sạn đến thẳng sân bay Đà Nẵng buổi đêm',
        'Kết hợp liệu trình spa thư giãn trước chuyến bay (Minh họa)',
        'Linh hoạt ghé siêu thị mua quà hoặc quán cà phê theo ý muốn',
      ],
    },
    included: {
      ko: ['전용 차량 6시간 및 공항 샌딩', '스파 60분 기본 코스 1회 (예시)'],
      vi: ['Xe riêng phục vụ 6 giờ và tiễn sân bay', '1 gói spa thư giãn 60 phút (Minh họa)'],
    },
    excluded: {
      ko: ['석식 및 개인 쇼핑 비용', '스파 매너 팁 및 시간 연장 비용'],
      vi: ['Bữa tối và chi phí mua sắm cá nhân', 'Phụ phí nâng cấp thời lượng spa'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.TIERED_PER_PERSON,
      startingPrice: 69000,
      basisGroupSize: 4,
      minAdults: 2,
      maxAdults: 6,
      quoteThresholdAdults: 7,
      adultTiers: [
        { minAdults: 2, maxAdults: 2, unitPrice: 84000 },
        { minAdults: 3, maxAdults: 3, unitPrice: 75000 },
        { minAdults: 4, maxAdults: 4, unitPrice: 69000 },
        { minAdults: 5, maxAdults: 6, unitPrice: 65000 },
      ],
      childPolicy: { enabled: false },
      allowedOptionGroupIds: [],
    },
  },

  // ===========================================================================
  // SECTION 08 — RESTAURANT & SPA VOUCHERS (Local Lifestyle Split)
  // ===========================================================================
  {
    id: 'dn-vch-seafood-dining',
    slug: 'da-nang-coastal-seafood-dining-voucher',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.VOUCHER,
    subtype: 'DINING',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.SINGLE_USE,
      nights: null,
      days: null,
      hours: null,
      consultationDurationKey: 'custom',
      label: { ko: '사전 예약형 다이닝 바우처', vi: 'Voucher ẩm thực đặt chỗ trước' },
    },
    title: {
      ko: '현지 해산물 레스토랑 세트 바우처',
      vi: 'Voucher Thực Đơn Hải Sản Biển Đà Nẵng',
    },
    subtitle: {
      ko: '정찰제 세트 구성으로 편안하게 즐기는 미케비치 씨푸드 다이닝',
      vi: 'Thưởng thức hải sản biển Mỹ Khê với thực đơn niêm yết rõ ràng',
    },
    description: {
      ko: '현장 시세 흥정 부담 없이 사전 구성된 해산물 세트 메뉴와 좌석 예약을 함께 요청할 수 있는 예시 다이닝 바우처입니다.',
      vi: 'Voucher ẩm thực minh họa giúp đặt bàn trước với thực đơn hải sản chọn sẵn minh bạch chi phí.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '해산물 다이닝 테이블 예시 이미지',
          vi: 'Bàn tiệc hải sản tại Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '인원수에 맞춘 해산물 코스 메뉴 구성',
        '희망 식사 시간대 사전 좌석 배정 요청 지원',
      ],
      vi: [
        'Thực đơn hải sản theo định lượng số khách rõ ràng',
        'Hỗ trợ giữ bàn trước theo khung giờ ăn tối mong muốn',
      ],
    },
    included: {
      ko: ['선택한 인원수 기준 기본 세트 메뉴 (예시)'],
      vi: ['Thực đơn set tiêu chuẩn theo số khách đăng ký (Minh họa)'],
    },
    excluded: {
      ko: ['주류 및 추가 단품 주문 비용', '식당 왕복 차량 이동'],
      vi: ['Đồ uống có cồn và món gọi thêm ngoài set', 'Xe đưa đón đến nhà hàng'],
    },
    voucherTerms: {
      ko: [
        '이용 희망일 및 시간대를 상담 시 먼저 확인한 뒤 예약이 진행됩니다.',
        '본 바우처 구성과 금액은 시제품 설계를 위한 예시 데이터입니다.',
      ],
      vi: [
        'Cần kiểm tra tình trạng chỗ trống theo ngày và giờ dùng bữa khi tư vấn.',
        'Nội dung và mức giá voucher hiện là dữ liệu minh họa thiết kế.',
      ],
    },
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_PERSON,
      unitPrice: 35000,
      startingPrice: 35000,
      minGuests: 2,
      maxGuests: 12,
      childPolicy: { enabled: false },
      allowedOptionGroupIds: [],
    },
  },
  {
    id: 'dn-vch-wellness-spa',
    slug: 'da-nang-wellness-aroma-spa-voucher',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.VOUCHER,
    subtype: 'WELLNESS',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.INSTANT_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.HOURS,
      nights: null,
      days: null,
      hours: 2,
      consultationDurationKey: 'custom',
      label: { ko: '60분 / 90분 테라피 선택', vi: 'Liệu trình 60 phút / 90 phút' },
    },
    title: {
      ko: '프리미엄 스파 & 아로마 마사지 바우처',
      vi: 'Voucher Spa & Trị Liệu Tinh Dầu Thư Giãn',
    },
    subtitle: {
      ko: '여행의 피로를 차분하게 풀어주는 프라이빗 룸 웰니스 케어',
      vi: 'Phục hồi năng lượng trong không gian trị liệu yên tĩnh tại Đà Nẵng',
    },
    description: {
      ko: '아로마 오일 또는 핫스톤 테라피 시간을 선택하여 사전 예약 문의를 진행할 수 있는 예시 웰니스 바우처입니다.',
      vi: 'Voucher spa minh họa cho phép chọn thời lượng massage tinh dầu hoặc đá nóng theo nhu cầu nghỉ dưỡng.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '아로마 스파 룸 예시 이미지',
          vi: 'Phòng trị liệu spa thư giãn tại Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '60분 또는 90분 아로마 테라피 프로그램 선택 가능',
        '커플 및 가족 단위 프라이빗 룸 배정 우선 조율',
      ],
      vi: [
        'Tùy chọn gói trị liệu 60 phút hoặc 90 phút',
        'Ưu tiên sắp xếp phòng riêng cho cặp đôi và gia đình',
      ],
    },
    included: {
      ko: ['선택 시간 스파 프로그램 1인 이용권 (예시)', '웰컴 티 서비스'],
      vi: ['1 suất trị liệu spa theo thời lượng đã chọn (Minh họa)', 'Trà thảo mộc chào đón'],
    },
    excluded: {
      ko: ['현장 테라피스트 매너 팁', '왕복 이동 차량'],
      vi: ['Tiền tip cho kỹ thuật viên (nếu có)', 'Phương tiện di chuyển hai chiều'],
    },
    voucherTerms: {
      ko: [
        '희망 시간대 잔여 룸 확인 후 이용 안내가 제공됩니다.',
        '본 바우처 구성과 금액은 시제품 설계를 위한 예시 데이터입니다.',
      ],
      vi: [
        'Thời gian sử dụng được xác nhận sau khi kiểm tra phòng trống thực tế.',
        'Thông tin và giá voucher hiện là dữ liệu minh họa thiết kế.',
      ],
    },
    notices: null,
    optionGroups: [
      {
        id: 'spa-duration-plan',
        kind: OPTION_GROUP_KINDS.SINGLE_SELECT,
        required: true,
        label: { ko: '테라피 시간 선택', vi: 'Chọn thời lượng liệu trình' },
        options: [
          {
            id: 'aroma-60min',
            label: { ko: '아로마 릴랙싱 60분', vi: 'Massage tinh dầu 60 phút' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 29000 },
          },
          {
            id: 'aroma-90min',
            label: { ko: '아로마 & 핫스톤 90분', vi: 'Massage tinh dầu & đá nóng 90 phút' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 39000 },
          },
        ],
      },
    ],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_UNIT,
      unitOptionGroupId: 'spa-duration-plan',
      startingPrice: 29000,
      minQuantity: 1,
      maxQuantity: 10,
      unitLabel: { ko: '1매 기준', vi: 'Giá / voucher' },
      allowedOptionGroupIds: ['spa-duration-plan'],
    },
  },

  // ===========================================================================
  // SECTION 10 — TRAVEL ESSENTIALS (Compact Service Hub)
  // ===========================================================================
  {
    id: 'dn-ess-airport-transfer',
    slug: 'da-nang-private-airport-transfer',
    destinationId: 'da-nang',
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
      label: { ko: '항공편 시간 맞춤 배차', vi: 'Đón trả theo giờ hạ/cất cánh' },
    },
    title: {
      ko: '다낭 공항 프라이빗 픽업 & 샌딩',
      vi: 'Xe Riêng Đón & Tiễn Sân Bay Đà Nẵng',
    },
    subtitle: {
      ko: '다낭 국제공항과 시내·해변 숙소 간 단독 차량 이동 서비스',
      vi: 'Di chuyển riêng tư giữa sân bay quốc tế Đà Nẵng và khách sạn',
    },
    description: {
      ko: '인원수와 수하물 규모에 맞는 전용 차량을 선택하여 공항 입국장 피켓 미팅부터 숙소까지 편안하게 이동하는 예시 서비스입니다.',
      vi: 'Dịch vụ xe riêng minh họa đón tại sảnh đến bằng bảng tên và đưa thẳng về khách sạn theo quy mô hành lý của đoàn.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '다낭 공항 전용 픽업 차량 예시 이미지',
          vi: 'Xe riêng đón tiễn sân bay Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '인원당 요금이 아닌 차량 1대 기준 합리적인 정찰 예시 요금',
        '항공편명 기준 도착 시간 확인 및 입국장 피켓 영접',
      ],
      vi: [
        'Tính giá minh họa trọn gói theo chuyến xe, không tính lẻ từng người',
        'Theo dõi giờ hạ cánh theo mã chuyến bay và đón bảng tên tại sảnh',
      ],
    },
    included: {
      ko: ['선택 차종 전용 차량 1대 및 기사', '공항 주차비 및 시내 구간 통행료'],
      vi: ['1 xe riêng theo hạng xe lựa chọn và tài xế', 'Phí sân bay và cầu đường nội đô Đà Nẵng'],
    },
    excluded: {
      ko: ['호이안·랑코 등 외곽 지역 이동 시 구간 추가금 (상담 안내)'],
      vi: ['Phụ phí quãng đường xa đi Hội An hoặc Lăng Cô (Báo khi tư vấn)'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [
      {
        id: 'transfer-vehicle-type',
        kind: OPTION_GROUP_KINDS.SINGLE_SELECT,
        required: true,
        label: { ko: '차량 종류 선택', vi: 'Chọn loại xe riêng' },
        options: [
          {
            id: 'suv-7-seat',
            label: { ko: '7인승 SUV (권장 최대 4인 + 캐리어)', vi: 'SUV 7 chỗ (Tối đa 4 khách + hành lý)' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 19000 },
            maxPassengers: 4,
          },
          {
            id: 'van-16-seat',
            label: { ko: '16인승 미니밴 (권장 최대 10인 + 캐리어)', vi: 'Xe Van 16 chỗ (Tối đa 10 khách + hành lý)' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 32000 },
            maxPassengers: 10,
          },
          {
            id: 'vip-limousine-9',
            label: { ko: '9인승 리무진 밴 (권장 최대 6인 + 캐리어)', vi: 'Limousine 9 chỗ (Tối đa 6 khách + hành lý)' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 42000 },
            maxPassengers: 6,
          },
        ],
      },
      {
        id: 'transfer-direction',
        kind: OPTION_GROUP_KINDS.SINGLE_SELECT,
        required: true,
        label: { ko: '이용 구간 선택', vi: 'Chọn chiều di chuyển' },
        options: [
          {
            id: 'one-way',
            label: { ko: '편도 (공항 픽업 또는 샌딩 1회)', vi: '1 chiều (Đón hoặc tiễn sân bay)' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.MULTIPLIER, amount: 1 },
          },
          {
            id: 'round-trip',
            label: { ko: '왕복 (공항 픽업 + 귀국 샌딩)', vi: 'Khứ hồi (Đón sân bay + Tiễn sân bay)' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.MULTIPLIER, amount: 2 },
          },
        ],
      },
    ],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_VEHICLE,
      vehicleOptionGroupId: 'transfer-vehicle-type',
      startingPrice: 19000,
      minVehicles: 1,
      maxVehicles: 1,
      allowedOptionGroupIds: ['transfer-vehicle-type', 'transfer-direction'],
    },
  },
  {
    id: 'dn-ess-vietnam-esim',
    slug: 'vietnam-travel-data-esim',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    subtype: 'ESIM',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.INSTANT_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.FLEXIBLE,
      nights: null,
      days: null,
      hours: null,
      consultationDurationKey: 'custom',
      label: { ko: '사용 일수별 데이터 플랜', vi: 'Gói dữ liệu theo số ngày' },
    },
    title: {
      ko: '베트남 여행 데이터 eSIM',
      vi: 'eSIM Dữ Liệu Du Lịch Việt Nam',
    },
    subtitle: {
      ko: '실물 유심 교체 없이 여행 기간에 맞춰 사용하는 모바일 데이터',
      vi: 'Kết nối Internet di động theo ngày đi không cần tháo lắp SIM vật lý',
    },
    description: {
      ko: '출발 일정에 맞춰 데이터 사용 일수를 선택할 수 있는 예시 eSIM 상품입니다. 단말기 eSIM 지원 여부를 사전에 확인해 주세요.',
      vi: 'Sản phẩm eSIM minh họa theo số ngày lưu trú tại Việt Nam. Quý khách vui lòng kiểm tra thiết bị hỗ trợ eSIM trước khi đăng ký.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '스마트폰 모바일 데이터 eSIM 예시 이미지',
          vi: 'Kết nối eSIM dữ liệu trên điện thoại di động',
        },
      },
    ],
    highlights: {
      ko: [
        '여행 일정(4일/5일/7일)에 맞춘 일일 데이터 플랜 구성',
        '투어 및 픽업 상담 시 함께 신청 가능',
      ],
      vi: [
        'Các gói ngày linh hoạt (4 ngày / 5 ngày / 7 ngày)',
        'Thuận tiện đăng ký kèm khi tư vấn xe đón sân bay hoặc tour riêng',
      ],
    },
    included: {
      ko: ['선택한 사용 일수 기준 베트남 데이터 eSIM 1매 (예시)'],
      vi: ['1 mã eSIM dữ liệu tại Việt Nam theo gói ngày đã chọn (Minh họa)'],
    },
    excluded: {
      ko: ['음성 통화 및 문자 발신 기능 (데이터 전용 기준)'],
      vi: ['Cuộc gọi thoại và tin nhắn SMS truyền thống (Gói chuyên dữ liệu)'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [
      {
        id: 'esim-day-plan',
        kind: OPTION_GROUP_KINDS.SINGLE_SELECT,
        required: true,
        label: { ko: '사용 기간 선택', vi: 'Chọn thời hạn sử dụng' },
        options: [
          {
            id: 'esim-4days',
            label: { ko: '4일 데이터 플랜', vi: 'Gói dữ liệu 4 ngày' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 4900 },
          },
          {
            id: 'esim-5days',
            label: { ko: '5일 데이터 플랜', vi: 'Gói dữ liệu 5 ngày' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 5900 },
          },
          {
            id: 'esim-7days',
            label: { ko: '7일 데이터 플랜', vi: 'Gói dữ liệu 7 ngày' },
            priceEffect: { type: OPTION_PRICE_EFFECT_TYPES.REPLACE_UNIT_PRICE, amount: 7900 },
          },
        ],
      },
    ],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_UNIT,
      unitOptionGroupId: 'esim-day-plan',
      startingPrice: 4900,
      minQuantity: 1,
      maxQuantity: 15,
      unitLabel: { ko: '1매 기준', vi: 'Giá / eSIM' },
      allowedOptionGroupIds: ['esim-day-plan'],
    },
  },
  {
    id: 'dn-ess-airport-fast-track',
    slug: 'da-nang-airport-fast-track-assistance',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    subtype: 'FAST_TRACK',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.REQUEST_BOOKING,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.SINGLE_USE,
      nights: null,
      days: null,
      hours: null,
      consultationDurationKey: 'custom',
      label: { ko: '다낭 공항 입출국 안내 지원', vi: 'Hỗ trợ thủ tục tại sân bay Đà Nẵng' },
    },
    title: {
      ko: '다낭 공항 패스트트랙 안내 서비스',
      vi: 'Dịch Vụ Hỗ Trợ Fast Track Sân Bay Đà Nẵng',
    },
    subtitle: {
      ko: '어르신 및 유아 동반 가족을 위한 공항 입국·출국 동선 안내',
      vi: 'Hỗ trợ đón và hướng dẫn lối làm thủ tục thuận tiện tại sân bay',
    },
    description: {
      ko: '다낭 국제공항 도착 시 전담 직원이 미팅하여 입국 심사 라인 이동을 돕는 예시 편의 서비스입니다. 현장 공항 운영 상황에 따라 대기 시간은 달라질 수 있습니다.',
      vi: 'Dịch vụ minh họa hỗ trợ đón tại nhà ga quốc tế Đà Nẵng và hướng dẫn làm thủ tục thuận tiện. Thời gian thực tế phụ thuộc điều kiện vận hành tại sân bay.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '공항 입국 이동 안내 예시 이미지',
          vi: 'Hỗ trợ di chuyển tại sân bay',
        },
      },
    ],
    highlights: {
      ko: [
        '공항 도착 게이트 인근 스태프 피켓 미팅 지원',
        '공항 전용 픽업 차량 서비스와 연계 신청 가능',
      ],
      vi: [
        'Nhân viên đón bảng tên ngay khu vực ga đến quốc tế',
        'Dễ dàng kết hợp đồng bộ cùng xe riêng đón sân bay',
      ],
    },
    included: {
      ko: ['다낭 공항 입국 패스트트랙 안내 1인 1회 (예시)'],
      vi: ['Hỗ trợ thủ tục Fast Track 1 lượt / 1 khách (Minh họa)'],
    },
    excluded: {
      ko: ['베트남 비자 발급 비용 (무비자 외 대상자)', '수하물 우선 수취 서비스'],
      vi: ['Lệ phí thị thực Việt Nam (nếu thuộc diện cần visa)', 'Dịch vụ trả hành lý ký gửi ưu tiên'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_PERSON,
      unitPrice: 25000,
      startingPrice: 25000,
      minGuests: 1,
      maxGuests: 15,
      childPolicy: { enabled: false },
      allowedOptionGroupIds: [],
    },
  },
  {
    id: 'dn-ess-attraction-tickets',
    slug: 'da-nang-major-attraction-ticket-pass',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    subtype: 'TICKET',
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
      label: { ko: '지정일 명소 입장권', vi: 'Vé tham quan theo ngày đăng ký' },
    },
    title: {
      ko: '다낭 · 호이안 주요 관광지 입장권',
      vi: 'Vé Tham Quan Các Điểm Nổi Bật Đà Nẵng · Hội An',
    },
    subtitle: {
      ko: '자유여행 일정에 필요한 핵심 테마파크 및 공연 티켓 사전 문의',
      vi: 'Đặt trước vé cáp treo và chương trình biểu diễn cho lịch tự túc',
    },
    description: {
      ko: '개별 이동하시는 자유여행객을 위해 주요 관광지 입장권 구성을 사전 확인하고 안내해 드리는 예시 티켓 항목입니다.',
      vi: 'Sản phẩm vé tham quan minh họa dành cho du khách tự túc muốn chuẩn bị trước vé vào cửa các điểm nổi tiếng.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '다낭 주요 관광지 전경 예시 이미지',
          vi: 'Điểm tham quan nổi tiếng tại Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '희망 방문일 기준 성인/아동 입장권 권종 확인',
        '단독 차량 대절 서비스와 함께 묶음 상담 가능',
      ],
      vi: [
        'Tư vấn đúng loại vé người lớn / trẻ em theo ngày tham quan',
        'Có thể kết hợp thuê xe riêng đưa đón hai chiều',
      ],
    },
    included: {
      ko: ['선택 관광지 기본 입장권 1매 (예시)'],
      vi: ['1 vé vào cổng tiêu chuẩn theo điểm chọn (Minh họa)'],
    },
    excluded: {
      ko: ['왕복 교통편 및 현장 식사권 (별도 추가 가능)'],
      vi: ['Xe đưa đón và vé buffet ăn trưa (Có thể chọn thêm khi tư vấn)'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.PER_UNIT,
      unitPrice: 32000,
      startingPrice: 32000,
      minQuantity: 1,
      maxQuantity: 20,
      unitLabel: { ko: '1매 기준', vi: 'Giá / vé' },
      allowedOptionGroupIds: [],
    },
  },
  {
    id: 'dn-ess-korean-local-guide',
    slug: 'da-nang-korean-speaking-local-guide',
    destinationId: 'da-nang',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    subtype: 'LOCAL_GUIDE',
    publicationStatus: PUBLICATION_STATUSES.PREVIEW,
    dataSource: DATA_SOURCES.FIXTURE,
    isIllustrative: true,
    commercialVerification: null,
    intendedBookingMode: INTENDED_BOOKING_MODES.CONSULTATION,
    detailRoute: null,
    duration: {
      type: DURATION_TYPES.FLEXIBLE,
      nights: null,
      days: null,
      hours: null,
      consultationDurationKey: 'custom',
      label: { ko: '일정별 전담 동행 맞춤', vi: 'Đồng hành theo lịch trình riêng' },
    },
    title: {
      ko: '한국어 소통 현지 가이드 전담 배정',
      vi: 'Hướng Dẫn Viên Địa Phương Tiếng Hàn Đồng Hành',
    },
    subtitle: {
      ko: '가족 여행, 부모님 효도 여행, 소규모 비즈니스 통역 및 동행 케어',
      vi: 'Hỗ trợ thuyết minh, giao tiếp và chăm sóc đoàn riêng suốt hành trình',
    },
    description: {
      ko: '여행 일수, 방문 지역(다낭·호이안·후에) 및 인원 구성에 맞춰 한국어 소통이 원활한 현지 전담 가이드 배정 가능 여부와 견적을 안내해 드립니다.',
      vi: 'Dịch vụ tư vấn sắp xếp hướng dẫn viên nói tiếng Hàn theo số ngày, tuyến điểm tham quan và quy mô đoàn riêng.',
    },
    images: [
      {
        src: 'https://images.unsplash.com/photo-1539635278303-d4002c07eae3?auto=format&fit=crop&w=1000&q=80',
        alt: {
          ko: '현지 가이드 투어 동행 예시 이미지',
          vi: 'Hướng dẫn viên đồng hành cùng du khách tại Đà Nẵng',
        },
      },
    ],
    highlights: {
      ko: [
        '우리 가족·일행만을 위한 1:1 전담 일정 케어',
        '식당 주문, 현장 소통 및 돌발 상황 지원',
      ],
      vi: [
        'Đồng hành 1:1 riêng biệt cho gia đình hoặc nhóm khách',
        'Hỗ trợ gọi món, giao tiếp bản địa và xử lý tình huống phát sinh',
      ],
    },
    included: {
      ko: ['합의된 일정 시간 내 전담 가이드 동행'],
      vi: ['Hướng dẫn viên tiếng Hàn phục vụ theo khung giờ thống nhất'],
    },
    excluded: {
      ko: ['차량 렌탈 비용 (별도 신청 가능)', '일정 외 심야 연장 비용'],
      vi: ['Chi phí thuê xe riêng (Có thể đặt kèm)', 'Phụ phí ngoài giờ ban đêm'],
    },
    voucherTerms: null,
    notices: null,
    optionGroups: [],
    pricingConfig: {
      currency: 'KRW',
      model: PRICING_MODELS.QUOTE_ONLY,
      startingPrice: null,
    },
  },
]);

export const DA_NANG_FIXTURE_COLLECTIONS = Object.freeze([
  {
    id: 'dn-col-private-packages',
    destinationId: 'da-nang',
    slotKey: 'privatePackages',
    category: PRODUCT_CATEGORIES.PRIVATE_PACKAGE,
    layoutType: COLLECTION_LAYOUT_TYPES.ASYMMETRIC_BENTO,
    title: {
      ko: '당신만의 특별한 다낭',
      vi: 'Kỳ nghỉ Đà Nẵng dành riêng cho bạn',
    },
    subtitle: {
      ko: '일행의 여행 목적에 맞춰 엄선한 100% 단독 맞춤 패키지 컬렉션',
      vi: 'Bộ sưu tập gói hành trình riêng 100% thiết kế theo phong cách của đoàn',
    },
    productIds: [
      'dn-pkg-pool-villa-4n5d',
      'dn-pkg-family-3gen-3n4d',
      'dn-pkg-golf-leisure-3n4d',
      'dn-pkg-honeymoon-couples-4n5d',
    ],
    presentation: {
      eyebrow: '01 / PRIVATE COLLECTION',
      featuredProductId: 'dn-pkg-pool-villa-4n5d',
      secondaryProductIds: ['dn-pkg-family-3gen-3n4d', 'dn-pkg-golf-leisure-3n4d'],
    },
  },
  {
    id: 'dn-col-daily-tours',
    destinationId: 'da-nang',
    slotKey: 'dailyTours',
    category: PRODUCT_CATEGORIES.DAILY_TOUR,
    layoutType: COLLECTION_LAYOUT_TYPES.HORIZONTAL_CAROUSEL,
    title: {
      ko: '다낭에서의 특별한 하루',
      vi: 'Một ngày trọn vẹn tại Đà Nẵng',
    },
    subtitle: {
      ko: '원하는 날짜와 시간대에 단독 차량으로 떠나는 프라이빗 데이투어',
      vi: 'Linh hoạt chọn tour riêng theo khung giờ sáng, nửa ngày hoặc cả ngày',
    },
    productIds: [
      'dn-day-bana-hills-private',
      'dn-day-hoian-evening-halfday',
      'dn-day-hue-imperial-heritage',
      'dn-day-morning-arrival-tour',
      'dn-day-checkout-healing-tour',
    ],
    presentation: {
      eyebrow: '02 / EXPLORE MORE',
      featuredProductId: 'dn-day-bana-hills-private',
      secondaryProductIds: [],
      filterSubtypes: ['FULL_DAY', 'HALF_DAY', 'MORNING', 'CHECKOUT'],
    },
  },
  {
    id: 'dn-col-vouchers',
    destinationId: 'da-nang',
    slotKey: 'vouchers',
    category: PRODUCT_CATEGORIES.VOUCHER,
    layoutType: COLLECTION_LAYOUT_TYPES.LIFESTYLE_SPLIT,
    title: {
      ko: '다낭의 맛과 휴식',
      vi: 'Hương vị & Thư giãn tại Đà Nẵng',
    },
    subtitle: {
      ko: '사전 예약으로 여유롭게 즐기는 씨푸드 다이닝과 프리미엄 웰니스 스파',
      vi: 'Đặt trước trải nghiệm ẩm thực hải sản và liệu trình spa thư thái',
    },
    productIds: ['dn-vch-seafood-dining', 'dn-vch-wellness-spa'],
    presentation: {
      eyebrow: '03 / TASTE & RELAX',
      featuredProductId: 'dn-vch-seafood-dining',
      secondaryProductIds: ['dn-vch-wellness-spa'],
    },
  },
  {
    id: 'dn-col-essentials',
    destinationId: 'da-nang',
    slotKey: 'essentials',
    category: PRODUCT_CATEGORIES.TRAVEL_ESSENTIAL,
    layoutType: COLLECTION_LAYOUT_TYPES.COMPACT_SERVICE_HUB,
    title: {
      ko: '여행 준비, 한 번에 끝내세요.',
      vi: 'Chuẩn bị mọi dịch vụ thiết yếu tại một nơi.',
    },
    subtitle: {
      ko: '공항 픽업부터 데이터 eSIM, 패스트트랙, 현지 가이드까지 간편하게 신청하세요.',
      vi: 'Từ xe đón sân bay, eSIM, Fast Track đến hướng dẫn viên tiếng Hàn.',
    },
    productIds: [
      'dn-ess-airport-transfer',
      'dn-ess-vietnam-esim',
      'dn-ess-airport-fast-track',
      'dn-ess-attraction-tickets',
      'dn-ess-korean-local-guide',
    ],
    presentation: {
      eyebrow: '04 / TRAVEL ESSENTIALS',
      featuredProductId: 'dn-ess-airport-transfer',
      secondaryProductIds: [],
    },
  },
]);
