export const labels = {
  overview: { ko: '상품 개요', vi: 'Tổng quan' },
  packages: { ko: '패키지 · 옵션', vi: 'Gói & tùy chọn' },
  itinerary: { ko: '상세 구성 · 일정', vi: 'Lịch trình & chi tiết' },
  services: { ko: '핵심 서비스', vi: 'Dịch vụ nổi bật' },
  inclusions: { ko: '포함 · 불포함 · 추가 요금', vi: 'Bao gồm, không bao gồm & phụ thu' },
  policies: { ko: '이용 정책 및 FAQ', vi: 'Chính sách & FAQ' },
  reviews: { ko: '고객 후기', vi: 'Đánh giá khách hàng' },
  journal: { ko: '트래블 저널', vi: 'Travel Journal' },
  consultation: { ko: '맞춤 여행 상담', vi: 'Tư vấn hành trình riêng' },
};

export const categorySectionCopy = {
  'private-tours': {
    overview: { ko: '투어 개요', vi: 'Tổng quan tour' },
    packages: { ko: '투어 패키지', vi: 'Gói tour' },
    itinerary: { ko: '일차별 일정', vi: 'Lịch trình chi tiết' },
    services: { ko: '핵심 서비스', vi: 'Khách sạn & Dịch vụ' },
    dateLabel: { ko: '희망 출발일', vi: 'Ngày khởi hành dự kiến' },
  },
  accommodation: {
    overview: { ko: '숙소 개요', vi: 'Tổng quan lưu trú' },
    packages: { ko: '객실 · 스테이 옵션', vi: 'Hạng phòng & gói lưu trú' },
    itinerary: { ko: '객실 · 시설 안내', vi: 'Không gian & tiện nghi' },
    services: { ko: '숙소 핵심 혜택', vi: 'Đặc quyền lưu trú' },
    dateLabel: { ko: '체크인 날짜', vi: 'Ngày nhận phòng' },
    hasCheckout: true,
  },
  'private-transport': {
    overview: { ko: '차량 서비스 개요', vi: 'Tổng quan xe riêng' },
    packages: { ko: '차량 등급 선택', vi: 'Chọn hạng xe' },
    itinerary: { ko: '픽업 · 이동 절차', vi: 'Quy trình đón & di chuyển' },
    services: { ko: '차량 · 기사 기준', vi: 'Tiêu chuẩn xe & tài xế' },
    dateLabel: { ko: '이용 날짜', vi: 'Ngày sử dụng' },
    hasTime: true,
  },
  golf: {
    overview: { ko: '골프 라운드 개요', vi: 'Tổng quan sân & gói golf' },
    packages: { ko: '라운드 구성 선택', vi: 'Chọn gói chơi golf' },
    itinerary: { ko: '라운드 진행 순서', vi: 'Lịch trình tee-time & dịch vụ' },
    services: { ko: '골프장 핵심 서비스', vi: 'Dịch vụ sân golf' },
    dateLabel: { ko: '희망 라운드일', vi: 'Ngày chơi dự kiến' },
    hasTime: true,
  },
  'attraction-tickets': {
    overview: { ko: '입장권 개요', vi: 'Tổng quan vé tham quan' },
    packages: { ko: '티켓 권종 선택', vi: 'Chọn loại vé' },
    itinerary: { ko: '이용 방법 및 동선', vi: 'Hướng dẫn sử dụng & tham quan' },
    services: { ko: '입장권 주요 혜택', vi: 'Quyền lợi vé' },
    dateLabel: { ko: '방문 예정일', vi: 'Ngày tham quan dự kiến' },
  },
  experiences: {
    overview: { ko: '체험 개요', vi: 'Tổng quan trải nghiệm' },
    packages: { ko: '체험 옵션 선택', vi: 'Chọn gói trải nghiệm' },
    itinerary: { ko: '체험 진행 순서', vi: 'Nội dung từng chặng trải nghiệm' },
    services: { ko: '체험 핵심 포인트', vi: 'Điểm nhấn dịch vụ' },
    dateLabel: { ko: '체험 예정일', vi: 'Ngày trải nghiệm' },
    hasTime: true,
  },
  dining: {
    overview: { ko: '다이닝 개요', vi: 'Tổng quan ẩm thực' },
    packages: { ko: '코스 · 메뉴 선택', vi: 'Chọn thực đơn & gói dùng bữa' },
    itinerary: { ko: '메뉴 · 다이닝 구성', vi: 'Thực đơn & trải nghiệm bàn tiệc' },
    services: { ko: '다이닝 케어 서비스', vi: 'Dịch vụ ẩm thực' },
    dateLabel: { ko: '예약 희망일', vi: 'Ngày dùng bữa' },
    hasTime: true,
  },
  cruises: {
    overview: { ko: '크루즈 개요', vi: 'Tổng quan du thuyền' },
    packages: { ko: '크루즈 · 선실 옵션', vi: 'Chọn hạng hải trình & cabin' },
    itinerary: { ko: '항로 · 선상 일정', vi: 'Hải trình & hoạt động trên tàu' },
    services: { ko: '선상 핵심 서비스', vi: 'Dịch vụ trên du thuyền' },
    dateLabel: { ko: '승선 희망일', vi: 'Ngày khởi hành' },
    hasTime: true,
  },
  'spa-wellness': {
    overview: { ko: '스파 · 웰니스 개요', vi: 'Tổng quan Spa & Wellness' },
    packages: { ko: '트리트먼트 코스', vi: 'Chọn liệu trình' },
    itinerary: { ko: '테라피 진행 단계', vi: 'Quy trình trị liệu' },
    services: { ko: '웰니스 케어 기준', vi: 'Tiêu chuẩn chăm sóc' },
    dateLabel: { ko: '방문 희망일', vi: 'Ngày sử dụng dịch vụ' },
    hasTime: true,
  },
  'local-guides': {
    overview: { ko: '가이드 서비스 개요', vi: 'Tổng quan hướng dẫn viên' },
    packages: { ko: '가이드 동행 옵션', vi: 'Chọn gói hướng dẫn viên' },
    itinerary: { ko: '지원 범위 · 진행 방식', vi: 'Phạm vi hỗ trợ & cách vận hành' },
    services: { ko: '전담 가이드 기준', vi: 'Tiêu chuẩn hướng dẫn viên' },
    dateLabel: { ko: '동행 희망일', vi: 'Ngày đồng hành' },
    hasTime: true,
  },
};

export function localized(value, locale) {
  return value?.[locale] || '';
}

export function selectedPackage(product, selection) {
  const packages = product.privateTour?.packages ?? [];
  return packages.find(item => item.id === selection.packageId) ?? packages[0];
}

export function contentOf(product, kind) {
  return (product.content ?? []).filter(item => item.kind === kind);
}

export function articleHref(href) {
  if (typeof href !== 'string' || /[\s\\]/.test(href)) return null;
  if (/^\/(?!\/)[^?]+/.test(href)) return href;
  try {
    const url = new URL(href);
    return url.protocol === 'https:' &&
      ['blog.naver.com', 'm.blog.naver.com'].includes(url.hostname) &&
      !url.username && !url.password && !url.port &&
      (/^\/[^/]+\/\d+\/?$/.test(url.pathname) ||
       (url.pathname === '/PostView.naver' && url.searchParams.has('blogId') &&
        /^\d+$/.test(url.searchParams.get('logNo') ?? ''))) ? url.href : null;
  } catch {
    return null;
  }
}

export function publishedJournal(product) {
  const allowPreviewSample = import.meta.env.DEV && product?.illustrative === true;
  const articles = (product.journalArticles ?? []).flatMap(article => {
    const href = articleHref(article.href);
    const matches = article.productIds?.includes(product.id) ||
      article.destinationIds?.some(id => product.destinationIds?.includes(id));
    const localizedFields = [article.title, article.category, article.summary];
    const editorialAllowed = allowPreviewSample || !article.isSampleEditorial;
    return href && matches && article.publicationStatus === 'PUBLISHED' &&
      editorialAllowed && article.image?.url &&
      localizedFields.every(field => field?.ko && field?.vi) ? [{ ...article, href }] : [];
  });
  const featured = articles.find(article => article.isFeatured) ?? articles[0];
  return featured ? [featured, ...articles.filter(article => article.id !== featured.id)].slice(0, 3) : [];
}

export function verifiedReviews(product) {
  return (product.reviews ?? []).filter(review => review.verified === true &&
    review.publicationStatus === 'PUBLISHED' && review.body?.ko && review.body?.vi);
}

const PREVIEW_GALLERY_POOL = [
  '/assets/home/product-collection/private-tours.jpg',
  '/assets/home/product-collection/accommodation.jpg',
  '/assets/home/product-collection/private-transport.jpg',
  '/assets/home/product-collection/dining.jpg',
  '/assets/home/product-collection/experiences.jpg',
  '/assets/home/product-collection/cruises.jpg',
  '/assets/home/product-collection/spa-wellness.jpg',
  '/assets/home/product-collection/golf.jpg',
];

const CATEGORY_PREVIEW_PACKAGES = {
  'private-tours': [
    { id: 'pkg-full', kind: 'full', badge: 'FULL PACKAGE', name: { ko: '풀 패키지 (숙소 + 차량 + 가이드)', vi: 'Full Package (Khách sạn + Xe riêng + HDV)' }, summary: { ko: '5성급 리조트 숙박, 전용 차량, 한국어 가이드와 시그니처 식사를 한 번에 구성합니다.', vi: 'Trọn gói resort 5 sao, xe riêng, hướng dẫn viên tiếng Hàn và ẩm thực tuyển chọn.' }, tiers: [{ id: 'tier-5star', name: { ko: '5성급 오션 리조트', vi: 'Resort 5 sao hướng biển' } }, { id: 'tier-poolvilla', name: { ko: '프라이빗 풀빌라', vi: 'Pool Villa riêng tư' } }] },
    { id: 'pkg-land', kind: 'land', badge: 'LAND TOUR', name: { ko: '랜드 투어 (전용 차량 + 가이드)', vi: 'Land Tour (Xe riêng + HDV)' }, summary: { ko: '숙소를 직접 예약하신 고객님을 위한 100% 프라이빗 차량 · 가이드 · 일정 구성입니다.', vi: 'Dành cho khách đã tự đặt khách sạn — trọn gói xe riêng, HDV và trải nghiệm theo lịch trình.' }, tiers: [] },
  ],
  accommodation: [
    { id: 'pkg-suite', kind: 'full', badge: 'OCEAN SUITE', name: { ko: '오션뷰 스위트 (조식 · 공항 픽업)', vi: 'Ocean Suite (Gồm bữa sáng & đón sân bay)' }, summary: { ko: '전용 발코니 오션뷰 객실, 2인 조식 뷔페 및 전용 차량 편도 픽업이 포함됩니다.', vi: 'Phòng suite ban công hướng biển, buffet sáng và xe riêng đón sân bay.' }, tiers: [{ id: 'tier-king', name: { ko: '킹 베드', vi: 'Giường King' } }, { id: 'tier-twin', name: { ko: '트윈 베드', vi: '2 giường đơn' } }] },
    { id: 'pkg-villa', kind: 'land', badge: 'POOL VILLA', name: { ko: '프라이빗 풀빌라 (전용 수영장)', vi: 'Private Pool Villa (Hồ bơi riêng)' }, summary: { ko: '가족 · 커플을 위한 독립형 풀빌라와 버틀러 케어 혜택을 제공합니다.', vi: 'Biệt thự hồ bơi riêng biệt cho gia đình/cặp đôi kèm đặc quyền quản gia.' }, tiers: [{ id: 'tier-2br', name: { ko: '2베드룸 빌라', vi: 'Villa 2 phòng ngủ' } }, { id: 'tier-3br', name: { ko: '3베드룸 빌라', vi: 'Villa 3 phòng ngủ' } }] },
  ],
  'private-transport': [
    { id: 'pkg-suv', kind: 'full', badge: 'EXECUTIVE SUV', name: { ko: '프라이빗 SUV (최대 4인)', vi: 'SUV riêng cao cấp (Tối đa 4 khách)' }, summary: { ko: '신형 7인승 SUV, 전담 기사, 생수 · Wi-Fi 및 공항 미팅 피켓 서비스 포함.', vi: 'Xe SUV đời mới, tài xế riêng, nước suối & đón bảng tên tại sân bay.' }, tiers: [{ id: 'tier-oneway', name: { ko: '편도 이동', vi: 'Đưa đón 1 chiều' } }, { id: 'tier-fullday', name: { ko: '종일 대절 (10시간)', vi: 'Thuê trọn ngày (10 giờ)' } }] },
    { id: 'pkg-limo', kind: 'land', badge: 'VIP LIMOUSINE', name: { ko: 'VIP 리무진 밴 (최대 9인)', vi: 'Limousine VIP (Tối đa 9 khách)' }, summary: { ko: '가족 · 골프 일행을 위한 마사지 시트 장착 프리미엄 리무진 차량.', vi: 'Xe Limousine ghế thương gia rộng rãi cho gia đình hoặc nhóm golf.' }, tiers: [{ id: 'tier-oneway', name: { ko: '편도 이동', vi: 'Đưa đón 1 chiều' } }, { id: 'tier-fullday', name: { ko: '종일 대절 (10시간)', vi: 'Thuê trọn ngày (10 giờ)' } }] },
  ],
  golf: [
    { id: 'pkg-18', kind: 'full', badge: '18 HOLES', name: { ko: '18홀 라운드 (그린피 + 캐디 + 카트)', vi: 'Gói 18 hố (Green fee + Caddie + Buggy)' }, summary: { ko: '명문 코스 18홀 그린피, 전담 캐디 및 2인 1카트 기본 포함 구성.', vi: 'Bao gồm phí sân 18 hố tiêu chuẩn, caddie riêng và xe điện buggy.' }, tiers: [{ id: 'tier-am', name: { ko: '오전 티오프', vi: 'Tee-time buổi sáng' } }, { id: 'tier-pm', name: { ko: '오후 티오프', vi: 'Tee-time buổi chiều' } }] },
    { id: 'pkg-vip-golf', kind: 'land', badge: 'VIP TRANSFER', name: { ko: '18홀 + 전용 리무진 왕복 송영', vi: '18 hố + Xe riêng đưa đón 2 chiều' }, summary: { ko: '호텔 로비 ↔ 골프장 전용 차량 왕복 이동과 클럽하우스 예약 대행 포함.', vi: 'Trọn gói xe riêng đón trả tận khách sạn và hỗ trợ đặt lịch clubhouse.' }, tiers: [{ id: 'tier-am', name: { ko: '오전 티오프', vi: 'Tee-time buổi sáng' } }, { id: 'tier-pm', name: { ko: '오후 티오프', vi: 'Tee-time buổi chiều' } }] },
  ],
  'attraction-tickets': [
    { id: 'pkg-std', kind: 'full', badge: 'STANDARD', name: { ko: '일반 입장권 (QR 바우처)', vi: 'Vé tiêu chuẩn (Voucher điện tử)' }, summary: { ko: '매표소 대기 시간을 줄인 사전 확정 모바일 입장 바우처.', vi: 'Xác nhận trước mã vé tiện lợi, rút ngắn thời gian chờ tại quầy.' }, tiers: [] },
    { id: 'pkg-vip', kind: 'land', badge: 'PRIORITY PASS', name: { ko: '우선 입장 + 전용 이동 옵션', vi: 'Vé ưu tiên + Tùy chọn xe đưa đón' }, summary: { ko: '우선 입장 혜택과 호텔 픽업 차량을 함께 구성하는 프리미엄 패스.', vi: 'Đặc quyền lối đi ưu tiên kết hợp xe riêng đón trả tận nơi.' }, tiers: [] },
  ],
  experiences: [
    { id: 'pkg-half', kind: 'full', badge: 'HALF DAY', name: { ko: '반일 프라이빗 체험 (3~4시간)', vi: 'Trải nghiệm nửa ngày riêng tư (3–4 giờ)' }, summary: { ko: '현지 장인 · 호스트와 함께하는 소규모 단독 문화 체험.', vi: 'Trải nghiệm văn hóa riêng tư cùng nghệ nhân bản địa.' }, tiers: [] },
    { id: 'pkg-full-exp', kind: 'land', badge: 'FULL EXPERIENCE', name: { ko: '체험 + 로컬 다이닝 패키지', vi: 'Trải nghiệm + Ẩm thực địa phương' }, summary: { ko: '체험 종료 후 엄선된 로컬 레스토랑 식사 및 전용 차량 이동 포함.', vi: 'Kết hợp bữa ăn đặc sản tuyển chọn và xe riêng đưa đón sau hoạt động.' }, tiers: [] },
  ],
  dining: [
    { id: 'pkg-set', kind: 'full', badge: 'SIGNATURE SET', name: { ko: '시그니처 코스 메뉴', vi: 'Thực đơn Signature tuyển chọn' }, summary: { ko: '셰프 추천 5코스 로컬 다이닝 및 웰컴 드링크 제공.', vi: 'Set menu 5 món đặc trưng của bếp trưởng kèm đồ uống chào mừng.' }, tiers: [{ id: 'tier-lunch', name: { ko: '런치 코스', vi: 'Bữa trưa' } }, { id: 'tier-dinner', name: { ko: '디너 코스', vi: 'Bữa tối' } }] },
    { id: 'pkg-private-room', kind: 'land', badge: 'PRIVATE ROOM', name: { ko: '프라이빗 룸 다이닝 코스', vi: 'Tiệc phòng riêng (Private Room)' }, summary: { ko: '가족 · 비즈니스 모임을 위한 독립 룸 좌석 우선 배정.', vi: 'Ưu tiên bố trí phòng riêng yên tĩnh cho gia đình hoặc tiếp khách.' }, tiers: [{ id: 'tier-lunch', name: { ko: '런치 코스', vi: 'Bữa trưa' } }, { id: 'tier-dinner', name: { ko: '디너 코스', vi: 'Bữa tối' } }] },
  ],
  cruises: [
    { id: 'pkg-day', kind: 'full', badge: 'DAY CRUISE', name: { ko: '럭셔리 데이 크루즈 (선상 중식)', vi: 'Du thuyền trong ngày (Gồm bữa trưa)' }, summary: { ko: '하롱베이 핵심 비경 항해, 씨푸드 런치 및 카약 · 동굴 투어 포함.', vi: 'Hải trình vịnh di sản, bữa trưa hải sản trên tàu cùng chèo kayak/thăm hang.' }, tiers: [{ id: 'tier-deck', name: { ko: '메인 데크 라운지', vi: 'Sảnh Main Deck' } }, { id: 'tier-vip-deck', name: { ko: 'VIP 선데크', vi: 'VIP Sundeck' } }] },
    { id: 'pkg-overnight', kind: 'land', badge: 'OVERNIGHT SUITE', name: { ko: '1박 2일 오션 발코니 스위트', vi: 'Du thuyền 2N1Đ Cabin ban công biển' }, summary: { ko: '전용 발코니 선실 숙박, 선셋 파티, 파인 다이닝 석식 · 조식 포함.', vi: 'Nghỉ đêm cabin ban công riêng, tiệc hoàng hôn và trọn gói bữa tối/sáng trên vịnh.' }, tiers: [{ id: 'tier-junior', name: { ko: '주니어 스위트', vi: 'Junior Suite' } }, { id: 'tier-royal', name: { ko: '로열 스위트', vi: 'Royal Suite' } }] },
  ],
  'spa-wellness': [
    { id: 'pkg-90', kind: 'full', badge: '90 MIN', name: { ko: '90분 시그니처 아로마 테라피', vi: 'Liệu trình Aroma Signature 90 phút' }, summary: { ko: '천연 에센셜 오일 전신 마사지, 허브 족욕 및 웰니스 티 서비스.', vi: 'Ngâm chân thảo dược, massage tinh dầu thiên nhiên toàn thân và trà thảo mộc.' }, tiers: [{ id: 'tier-private', name: { ko: '프라이빗 커플룸', vi: 'Phòng riêng cặp đôi' } }, { id: 'tier-solo', name: { ko: '1인 프라이빗룸', vi: 'Phòng riêng 1 khách' } }] },
    { id: 'pkg-120', kind: 'land', badge: '120 MIN VIP', name: { ko: '120분 풀 웰니스 & 핫스톤 코스', vi: 'Liệu trình Wellness & Đá nóng 120 phút' }, summary: { ko: '바디 스크럽 + 핫스톤 테라피 + 페이셜 케어 풀 패키지.', vi: 'Tẩy tế bào chết, trị liệu đá nóng và chăm sóc thư giãn chuyên sâu.' }, tiers: [{ id: 'tier-private', name: { ko: '프라이빗 커플룸', vi: 'Phòng riêng cặp đôi' } }, { id: 'tier-solo', name: { ko: '1인 프라이빗룸', vi: 'Phòng riêng 1 khách' } }] },
  ],
  'local-guides': [
    { id: 'pkg-half-guide', kind: 'full', badge: 'HALF DAY', name: { ko: '반일 한국어 전담 가이드 (4시간)', vi: 'Hướng dẫn viên tiếng Hàn nửa ngày (4 giờ)' }, summary: { ko: '핵심 명소 통역 · 로컬 맛집 추천 · 사진 촬영 케어 지원.', vi: 'Đồng hành thuyết minh, gợi ý ẩm thực bản địa và hỗ trợ giao tiếp.' }, tiers: [] },
    { id: 'pkg-full-guide', kind: 'land', badge: 'FULL DAY', name: { ko: '종일 한국어 전담 가이드 (8시간)', vi: 'Hướng dẫn viên tiếng Hàn trọn ngày (8 giờ)' }, summary: { ko: '우리 일행 일정에 맞춰 하루 종일 밀착 동행하는 전담 로컬 가이드.', vi: 'Đồng hành trọn ngày linh hoạt theo lịch trình riêng của đoàn.' }, tiers: [] },
  ],
};

/**
 * DEV-only preview showcase enrichment for illustrative products across all 10 categories.
 * Tree-shaken out of production builds via `import.meta.env.DEV`.
 */
export function enrichPrivateTourPreview(product) {
  if (!import.meta.env.DEV || !product?.illustrative) {
    return product;
  }

  const coverUrl = product.cover?.url || '/assets/home/product-collection/private-tours.jpg';
  const extraUrls = PREVIEW_GALLERY_POOL.filter(u => u !== coverUrl).slice(0, 4);
  const hasRealMedia = product.categoryId === 'private-tours'
    ? Boolean(product.media?.length || /^\/api\/v1\/catalog\/media\//.test(coverUrl))
    : (product.media?.length ?? 0) >= 5;
  const previewMedia = hasRealMedia ? (product.media ?? []) : [
    { id: 'prev-m1', kind: 'image', url: coverUrl, alt: product.cover?.alt || { ko: product.name?.ko || '대표 이미지', vi: product.name?.vi || 'Ảnh đại diện' } },
    ...extraUrls.map((url, idx) => ({
      id: `prev-m${idx + 2}`,
      kind: 'image',
      url,
      alt: { ko: `${product.name?.ko || '상품'} 상세 뷰 ${idx + 2}`, vi: `${product.name?.vi || 'Dịch vụ'} góc nhìn ${idx + 2}` },
    })),
  ];

  const baseServices = {
    accommodation: {
      ko: '엄선된 5성급 리조트 · 호텔 기준 파트너 네트워크 연계',
      vi: 'Liên kết hệ thống khách sạn & resort 5 sao tuyển chọn',
    },
    transport: {
      ko: '우리 일행 전용 고급 SUV / 리무진 차량 & 전담 기사 매칭',
      vi: 'Xe SUV / Limousine riêng cùng tài xế chuyên trách theo lịch trình',
    },
    dining: {
      ko: '현지 시그니처 다이닝 및 취향 · 알레르기 사전 반영 케어',
      vi: 'Ẩm thực bản địa tuyển chọn, điều chỉnh theo khẩu vị và lưu ý riêng',
    },
    guide: {
      ko: '한국어 가능 로컬 전담 플래너 · 가이드 1:1 밀착 지원',
      vi: 'Chuyên viên & hướng dẫn viên bản địa thông thạo tiếng Hàn hỗ trợ 1:1',
    },
  };

  const apiSections = contentOf(product, 'section');
  const baseItinerary = apiSections.length >= 2
    ? apiSections.map((sec, idx) => ({
        id: sec.id || `sec-${idx + 1}`,
        day: idx + 1,
        title: sec.heading || { ko: `구성 ${idx + 1}`, vi: `Hạng mục ${idx + 1}` },
        image: idx === 0 ? { url: coverUrl, alt: product.cover?.alt || { ko: product.name?.ko, vi: product.name?.vi } } : undefined,
        activities: [{ id: `${sec.id}-b`, text: sec.body }],
      }))
    : [
        {
          id: 'step-1',
          day: 1,
          title: { ko: '전용 픽업 · 체크인 및 맞춤 브리핑', vi: 'Đón riêng, làm thủ tục & trao đổi lịch trình' },
          image: { url: coverUrl, alt: { ko: product.name?.ko || '메인 이미지', vi: product.name?.vi || 'Ảnh chính' } },
          activities: [
            { id: 's1-a1', text: { ko: '지정된 장소(공항 · 호텔 로비)에서 전담 팀 미팅 및 프라이빗 이동', vi: 'Đội ngũ chuyên trách đón đúng giờ tại sân bay hoặc sảnh khách sạn' } },
            { id: 's1-a2', text: { ko: '우리 일행의 컨디션과 선호도에 맞춘 유연한 일정 속도 조율', vi: 'Điều chỉnh nhịp độ linh hoạt theo sở thích và thể lực của đoàn' } },
          ],
        },
        {
          id: 'step-2',
          day: 2,
          title: { ko: '시그니처 메인 프로그램 및 프리미엄 케어', vi: 'Trải nghiệm trọng tâm & chăm sóc đặc quyền' },
          image: { url: extraUrls[0], alt: { ko: '메인 프로그램', vi: 'Trải nghiệm trọng tâm' } },
          activities: [
            { id: 's2-a1', text: { ko: '혼잡 시간대를 피한 프라이빗 우선 동선으로 핵심 경험 진행', vi: 'Triển khai trải nghiệm cốt lõi theo khung giờ tối ưu, riêng tư' } },
            { id: 's2-a2', text: { ko: '현장 요청 사항 실시간 대응 및 전담 플래너 케어', vi: 'Hỗ trợ điều phối trực tiếp mọi yêu cầu phát sinh trong quá trình sử dụng' } },
          ],
        },
        {
          id: 'step-3',
          day: 3,
          title: { ko: '여유로운 마무리 및 전용 차량 샌딩', vi: 'Kết thúc thư thái & tiễn đoàn bằng xe riêng' },
          activities: [
            { id: 's3-a1', text: { ko: '일정 마무리 후 희망 장소(호텔 · 공항 · 레스토랑)까지 안전 샌딩', vi: 'Xe riêng đưa về khách sạn, nhà hàng hoặc sân bay theo lịch trình tiếp theo' } },
          ],
        },
      ];

  const catPkgs = CATEGORY_PREVIEW_PACKAGES[product.categoryId] || CATEGORY_PREVIEW_PACKAGES['private-tours'];
  const previewPrivateTour = product.privateTour ?? {
    kind: product.categoryId === 'private-tours' ? 'multi-day' : 'daily',
    packages: catPkgs.map(pkg => ({
      id: pkg.id,
      kind: pkg.kind,
      badge: pkg.badge,
      name: pkg.name,
      summary: pkg.summary,
      accommodationTiers: pkg.tiers || [],
      services: baseServices,
      itinerary: baseItinerary,
      surcharge: [
        { id: `${pkg.id}-sur-1`, body: { ko: '베트남 공휴일 · 성수기 기간 별도 추가 요금 발생 (사전 안내)', vi: 'Phụ thu mùa cao điểm / Lễ Tết theo từng giai đoạn (thông báo trước khi xác nhận)' } },
        { id: `${pkg.id}-sur-2`, body: { ko: '야간 시간대(22:00~06:00) 및 시내 외곽 구간 이동 시 별도 수당 적용', vi: 'Phụ thu khung giờ đêm muộn (22:00–06:00) hoặc khu vực ngoài trung tâm nếu có' } },
      ],
    })),
    services: baseServices,
    itinerary: baseItinerary,
  };

  const previewJournal = (product.journalArticles?.length ?? 0) > 0 ? product.journalArticles : [
    {
      id: 'prev-j1',
      isFeatured: true,
      isSampleEditorial: true,
      publicationStatus: 'PUBLISHED',
      productIds: [product.id],
      destinationIds: product.destinationIds,
      href: '/destinations/da-nang',
      category: { ko: '에디토리얼 가이드', vi: 'Cẩm nang biên tập' },
      title: { ko: '베트남 프라이빗 여행, 이동 피로 없이 완벽한 동선을 설계하는 법', vi: 'Bí quyết thiết kế hành trình riêng tư tại Việt Nam tinh gọn và trọn vẹn' },
      summary: { ko: '숙소 · 전용 차량 · 현지 미식을 한 번에 조율해 여행의 품격을 높이는 핵심 팁을 소개합니다.', vi: 'Cách kết hợp lưu trú, xe riêng và ẩm thực địa phương mượt mà để tối ưu trải nghiệm.' },
      image: { url: coverUrl, alt: { ko: '여행 저널 대표 이미지', vi: 'Ảnh nổi bật Travel Journal' } },
    },
    {
      id: 'prev-j2',
      isFeatured: false,
      isSampleEditorial: true,
      publicationStatus: 'PUBLISHED',
      productIds: [product.id],
      destinationIds: product.destinationIds,
      href: '/destinations/da-nang',
      category: { ko: '리조트 큐레이션', vi: 'Tuyển chọn lưu trú' },
      title: { ko: '다낭 · 호이안 5성급 리조트, 여행 스타일별 선택 기준', vi: 'Chọn khu nghỉ dưỡng 5 sao tại Đà Nẵng & Hội An theo phong cách riêng' },
      summary: { ko: '가족 휴양과 커플 프라이빗 스테이 중 목적에 맞는 숙소를 비교합니다.', vi: 'So sánh trực quan cho gia đình nghỉ dưỡng và cặp đôi tìm không gian riêng tư.' },
      image: { url: '/assets/home/product-collection/accommodation.jpg', alt: { ko: '5성급 리조트', vi: 'Resort 5 sao' } },
    },
    {
      id: 'prev-j3',
      isFeatured: false,
      isSampleEditorial: true,
      publicationStatus: 'PUBLISHED',
      productIds: [product.id],
      destinationIds: product.destinationIds,
      href: '/destinations/ha-noi',
      category: { ko: '로컬 미식', vi: 'Ẩm thực bản địa' },
      title: { ko: '현지 전문가가 엄선한 베트남 시그니처 다이닝 가이드', vi: 'Gợi ý những điểm hẹn ẩm thực tinh tuyển cho hành trình Việt Nam' },
      summary: { ko: '프라이빗 룸 예약이 가능한 레스토랑과 현지 대표 미식 포인트를 모았습니다.', vi: 'Tổng hợp nhà hàng không gian riêng tư và hương vị bản địa đặc sắc.' },
      image: { url: '/assets/home/product-collection/dining.jpg', alt: { ko: '베트남 미식', vi: 'Ẩm thực Việt Nam' } },
    },
  ];

  return {
    ...product,
    media: previewMedia,
    privateTour: previewPrivateTour,
    journalArticles: previewJournal,
  };
}
