/**
 * WEB-PQ-05-06 — EXPLORE & TASTE PHU QUOC (Data-Driven 8-Chapter Architecture)
 *
 * Strictly distinguishes:
 *  - 4 main-island regions: Bắc đảo, Trung tâm & Tây đảo, Đông đảo, Nam đảo
 *  - 4 southern tourism islands (An Thới archipelago): Hòn Thơm, Hòn Móng Tay, Hòn Gầm Ghì, Hòn Mây Rút
 *
 * Rules:
 *  - NEVER calls Bãi Sao, Sunset Town, Grand World, or National Park standalone islands.
 *  - Migrates ALL useful SC06 culinary content into the geographically appropriate chapters.
 *  - ZERO hardcoded prices, opening hours, fake restaurants, or unverified species guarantees.
 *  - Real product cards are matched dynamically against LIVE canonical Catalog API items.
 */

export const EXPLORE_TASTE_UI = Object.freeze({
  ko: {
    eyebrow: 'EXPLORE & TASTE PHU QUOC',
    sectionTitle: '섬의 여덟 가지 결, 풍경에서 미식까지',
    sectionLead:
      '북부의 자연과 테마파크, 서쪽의 노을과 야시장, 동쪽 어촌의 소박한 맛, 그리고 남부 군도의 네 개 보석 섬을 하나의 여정으로 만나보세요.',
    mapTitle: '푸꾸옥 여행 권역 지도',
    mapHint: '권역이나 섬을 눌러 바로 이동하세요',
    mainIslandLabel: '푸꾸옥 본섬 (4개 권역)',
    southernIslandsLabel: '남부 관광 섬 (안토이 군도)',
    audienceLabel: '추천 대상',
    tabs: [
      { id: 'attractions', label: '명소' },
      { id: 'experiences', label: '체험' },
      { id: 'flavors', label: '미식' },
      { id: 'services', label: '서비스' },
    ],
    attractionWhatToDo: '여기서 즐길 수 있는 것',
    attractionTip: '여행 팁',
    flavorIngredients: '주요 재료',
    flavorTaste: '특징적인 풍미',
    flavorEnjoy: '즐기는 방법',
    flavorAllergy: '참고 · 유의 재료',
    flavorArea: '만날 수 있는 권역',
    flavorNoFakeNote: '섬 자체에 상설 식당이 없는 해역은 투어 일정 내 선상 또는 인근 거점 식사로 안내됩니다.',
    servicesLiveTag: '실시간 공개 상품 연결',
    servicesFallbackTitle: '이 권역에 맞춘 맞춤 여정을 상담해 보세요',
    servicesFallbackDesc:
      '현재 이 권역에 직접 연결된 공개 상품을 정리 중입니다. 전체 서비스 목록을 확인하거나 1:1 상담으로 일정에 맞는 구성을 제안받으실 수 있습니다.',
    servicesExploreAll: '푸꾸옥 전체 서비스 보기',
    servicesConsult: '1:1 맞춤 상담',
    journeyTitle: '함께 묶기 좋은 추천 동선',
    journeyJumpLabel: '이 권역 보기',
    prevChapter: '이전 권역',
    nextChapter: '다음 권역',
    toGateway: '전체 서비스 게이트웨이로 이동',
    mediaHonestNote: '일부 배경 이미지는 권역 분위기 이해를 돕는 에디토리얼 시각화 또는 기존 푸꾸옥 보유 자산입니다.',
    heritageNoteLabel: '역사 · 추모 공간 안내',
    mapToggleShow: '지도 열기',
    mapToggleHide: '지도 접기',
  },
  vi: {
    eyebrow: 'EXPLORE & TASTE PHU QUOC',
    sectionTitle: 'Khám phá trọn vẹn tám miền Đảo Ngọc',
    sectionLead:
      'Từ rừng nguyên sinh và khu vui chơi Bắc đảo, hoàng hôn chợ đêm Dương Đông, vị ghẹ Hàm Ninh đến bốn hòn đảo xanh ngọc phía Nam — kết hợp cảnh quan, ẩm thực và dịch vụ thực tế trong cùng một trải nghiệm.',
    mapTitle: 'Bản đồ vùng khám phá Phú Quốc',
    mapHint: 'Chạm trực tiếp vào vùng hoặc đảo để chuyển nhanh',
    mainIslandLabel: 'Đảo chính Phú Quốc (4 vùng)',
    southernIslandsLabel: 'Nhóm đảo du lịch phía Nam (An Thới)',
    audienceLabel: 'Phù hợp với',
    tabs: [
      { id: 'attractions', label: 'Điểm tham quan' },
      { id: 'experiences', label: 'Trải nghiệm' },
      { id: 'flavors', label: 'Ẩm thực' },
      { id: 'services', label: 'Dịch vụ' },
    ],
    attractionWhatToDo: 'Có thể làm gì tại đây',
    attractionTip: 'Lưu ý hữu ích',
    flavorIngredients: 'Nguyên liệu chính',
    flavorTaste: 'Hương vị đặc trưng',
    flavorEnjoy: 'Cách thưởng thức',
    flavorAllergy: 'Lưu ý dị ứng / nguyên liệu',
    flavorArea: 'Khu vực thưởng thức',
    flavorNoFakeNote: 'Với các đảo nhỏ không có nhà hàng cố định, bữa ăn thường được sắp xếp trên tàu hoặc tại điểm dừng lân cận trong hành trình tour.',
    servicesLiveTag: 'Kết nối danh mục công khai trực tiếp',
    servicesFallbackTitle: 'Nhận gợi ý hành trình phù hợp cho khu vực này',
    servicesFallbackDesc:
      'Hiện chưa có sản phẩm riêng khớp trực tiếp với khu vực này. Bạn có thể xem toàn bộ dịch vụ Phú Quốc hoặc liên hệ tư vấn hành trình riêng.',
    servicesExploreAll: 'Xem toàn bộ dịch vụ Phú Quốc',
    servicesConsult: 'Tư vấn hành trình riêng',
    journeyTitle: 'Gợi ý kết hợp hành trình',
    journeyJumpLabel: 'Xem khu vực này',
    prevChapter: 'Khu vực trước',
    nextChapter: 'Khu vực tiếp theo',
    toGateway: 'Tiếp tục tới Cổng dịch vụ Phú Quốc',
    mediaHonestNote: 'Một số hình ảnh tái sử dụng kho tư liệu Phú Quốc đã đăng ký hoặc minh họa biên tập thể hiện không khí từng vùng.',
    heritageNoteLabel: 'Không gian lịch sử tưởng niệm',
    mapToggleShow: 'Mở bản đồ',
    mapToggleHide: 'Thu gọn bản đồ',
  },
});

/**
 * 8 Chapters in canonical geographic north → south order.
 * Map coords live in a normalized SVG viewBox (0..320 x 0..480) based on real relative
 * geography of Phu Quoc main island (10.0°–10.4°N) and An Thới islands to the south.
 */
export const PHU_QUOC_CHAPTERS = Object.freeze([
  // ── 01. BẮC ĐẢO (MAIN ISLAND) ─────────────────────────────────────────
  {
    id: 'bac-dao',
    code: '01',
    group: 'main-island',
    heroMediaId: 'wonder-grand-world',
    cameraMotion: 'pan-right',
    tone: 'forest',
    mapPos: { x: 148, y: 88 },
    productSlugs: [
      'daily-tour-24670ab9-9e12-4f00-bd24-5b2a02186f82',
      'daily-tour-73d621bb-9093-4157-8e3c-3e090f644c31',
      'phu-quoc-family-private-4d3n',
      'vinpearl-resort-spa-phu-quoc',
      'golf-e18b1d4f-1739-49be-8830-ecd08654c72b',
      'golf-148dd7b6-bb77-4090-8af4-0f0ca0495daf',
    ],
    productKeywords: ['vinwonders', 'safari', 'grand world', 'bắc đảo', '북부', 'golf', '골프', 'vinpearl', 'vũng bầu'],
    connectedIds: ['trung-tam-tay', 'hon-thom'],
    copy: {
      ko: {
        name: '북부 권역',
        subtitle: 'Entertainment Meets Nature',
        headline: '열대 원시림과 가족형 엔터테인먼트가 만나는 북부',
        intro:
          '그랜드 월드와 빈원더스, 빈펄 사파리의 활기찬 즐거움부터 간다우 해안과 라크벰 어촌, 푸꾸옥 국립공원 원시림까지 하루 안에 상반된 매력을 경험할 수 있는 권역입니다.',
        audience: '가족 여행객 · 골프 · 자연과 액티비티를 모두 원하는 일행',
        attractions: [
          {
            id: 'grand-world',
            title: '그랜드 월드',
            mediaId: 'wonder-grand-world',
            summary: '운하와 수변 건축, 저녁 조명과 문화 공연이 어우러진 복합 문화 공간입니다.',
            whatToDo: '저녁 블루아워 산책, 수변 포토 스폿 감상, 문화 공연 관람 및 식사.',
            tip: '해가 기울기 시작하는 늦은 오후부터 머무르면 낮과 밤의 분위기를 모두 볼 수 있습니다.',
          },
          {
            id: 'vinwonders',
            title: '빈원더스 푸꾸옥',
            mediaId: 'climate-family-lagoon',
            summary: '어트랙션, 워터존, 실내 테마 공간이 모여 있는 대형 테마파크 권역입니다.',
            whatToDo: '가족 단위 어트랙션 체험, 아쿠아리움 관람, 하루 일정형 테마파크 탐방.',
            tip: '날씨가 더운 정오에는 실내 공간을 중심으로 동선을 잡는 것이 편합니다.',
          },
          {
            id: 'vinpearl-safari',
            title: '빈펄 사파리',
            mediaId: 'wonder-national-park',
            summary: '자연형 서식 환경에서 다양한 동물을 관찰하는 야생동물 보존·관람 공간입니다.',
            whatToDo: '사파리 버스 관찰, 어린이 동반 생태 체험, 도보 구간 산책.',
            tip: '비교적 선선한 오전 시간대에 방문하면 이동이 훨씬 쾌적합니다.',
          },
          {
            id: 'ganh-dau-rach-vem',
            title: '간다우 · 라크벰',
            mediaId: 'postcard-detail-fishing-vessel',
            summary: '푸꾸옥 최북단 해안과 고요한 수상 어촌 풍경을 만날 수 있는 지역입니다.',
            whatToDo: '조용한 해안 조망, 현지 어촌 일상 감상, 소박한 해산물 식사.',
            tip: '바다와 계절에 따라 물빛과 시야가 크게 달라집니다.',
          },
          {
            id: 'national-park',
            title: '푸꾸옥 국립공원',
            mediaId: 'wonder-national-park',
            summary: '섬 본토의 푸른 상록수림을 품은 대표 자연 생태 권역입니다.',
            whatToDo: '숲 능선 감상, 시원한 아침 공기와 열대 식생 관찰.',
            tip: '본섬 내 권역이며 별도의 독립된 섬이 아닙니다.',
          },
        ],
        experiences: [
          { title: '테마파크 & 사파리 가족 코스', detail: '어린이와 부모님 모두 부담 없이 하루를 채우는 대표 북부 조합.' },
          { title: '해안 골프 라운드', detail: '열대 숲과 바닷바람을 따라 즐기는 여유로운 골프 체험.' },
          { title: '어촌과 원시림 드라이브', detail: '전용 차량으로 북부 해안과 숲길을 편안하게 연결.' },
        ],
        flavors: [
          {
            id: 'north-seafood-grill',
            mediaId: 'culinary-seafood-grill',
            name: '성게알 구이 & 숯불 해산물',
            summary: '은은한 숯불 위에서 파기름과 땅콩을 올려 구운 성게알과 오징어, 새우.',
            ingredients: '신선한 성게알, 오징어, 새우, 파기름, 볶은 땅콩',
            taste: '바다의 단맛과 고소한 파기름, 은은한 숯불 불향',
            enjoy: '따뜻할 때 바로 즐기며 라임 소금이나 그린 후추 소스를 가볍게 곁들입니다.',
            allergy: '갑각류 · 땅콩 함유 가능',
            area: '라크벰 · 간다우 해안 및 북부 해산물 식당',
          },
          {
            id: 'north-crab',
            mediaId: 'culinary-island-table',
            name: '북부 어촌 꽃게 요리',
            summary: '현지 어촌에서 막 올라온 신선한 게를 담백하게 쪄내거나 구워 먹는 별미.',
            ingredients: '제철 게, 레몬그라스, 라임, 후추 소금',
            taste: '담백하고 촉촉한 살맛과 개운한 향',
            enjoy: '복잡한 양념 없이 소금·후추·라임에 찍어 원재료의 단맛을 살립니다.',
            allergy: '갑각류',
            area: '라크벰 어촌 해안',
          },
          {
            id: 'north-park-dining',
            mediaId: 'postcard-slow-living',
            name: '테마파크 · 리조트 다이닝',
            summary: '가족 일행이 이동 부담 없이 편하게 이용하는 베트남식·인터내셔널 식사 공간.',
            ingredients: '현지 면·밥 요리, 가벼운 인터내셔널 메뉴',
            taste: '연령대와 취향에 맞춰 고르기 쉬운 균형 잡힌 구성',
            enjoy: '오전 사파리 후 점심 휴식이나 그랜드 월드 저녁 산책 전 식사로 연계합니다.',
            allergy: '메뉴별 상이 (주문 시 확인)',
            area: '그랜드 월드 · 빈원더스 · 북부 리조트',
          },
        ],
        journeyHint: '오전 사파리 → 오후 빈원더스/휴식 → 저녁 그랜드 월드 동선이 자연스럽습니다.',
      },
      vi: {
        name: 'Bắc đảo',
        subtitle: 'Entertainment Meets Nature',
        headline: 'Nơi rừng nguyên sinh gặp gỡ không gian giải trí sôi động',
        intro:
          'Từ Grand World, VinWonders và Vinpearl Safari đến mũi Gành Dầu, làng chài Rạch Vẹm và Vườn quốc gia Phú Quốc — Bắc đảo kết hợp trọn vẹn thiên nhiên hoang sơ với trải nghiệm gia đình hiện đại.',
        audience: 'Gia đình có trẻ nhỏ · Nhóm chơi golf · Khách thích kết hợp vui chơi & thiên nhiên',
        attractions: [
          {
            id: 'grand-world',
            title: 'Grand World',
            mediaId: 'wonder-grand-world',
            summary: 'Tổ hợp dạo phố ven kênh, kiến trúc sắc màu và các chương trình biểu diễn văn hóa buổi tối.',
            whatToDo: 'Dạo bộ giờ xanh, chụp ảnh bên kênh nước, xem show và ăn tối.',
            tip: 'Nên ghé từ cuối chiều để cảm nhận cả ánh sáng ban ngày lẫn ánh đèn về đêm.',
          },
          {
            id: 'vinwonders',
            title: 'VinWonders Phú Quốc',
            mediaId: 'climate-family-lagoon',
            summary: 'Công viên chủ đề quy mô lớn với khu trò chơi cảm giác mạnh, khu nước và không gian gia đình.',
            whatToDo: 'Vui chơi cả ngày theo độ tuổi, tham quan thủy cung và các phân khu chủ đề.',
            tip: 'Nên ưu tiên các khu trong nhà vào khung giờ trưa nắng gắt.',
          },
          {
            id: 'vinpearl-safari',
            title: 'Vinpearl Safari',
            mediaId: 'wonder-national-park',
            summary: 'Khu chăm sóc và bảo tồn động vật mở, lý tưởng cho chuyến đi giáo dục nhẹ nhàng cùng gia đình.',
            whatToDo: 'Trải nghiệm xe bus quan sát động vật, dạo bộ khu vườn và tìm hiểu thiên nhiên.',
            tip: 'Đi vào buổi sáng sớm giúp thời tiết dịu mát và dễ quan sát hơn.',
          },
          {
            id: 'ganh-dau-rach-vem',
            title: 'Gành Dầu · Rạch Vẹm',
            mediaId: 'postcard-detail-fishing-vessel',
            summary: 'Vùng bờ biển và làng chài yên bình phía Bắc, giữ nét mộc mạc đặc trưng của Phú Quốc.',
            whatToDo: 'Ngắm biển yên ả, chụp ảnh bến thuyền gỗ và thưởng thức hải sản địa phương.',
            tip: 'Độ trong của nước biển và bãi cát thay đổi rõ rệt theo mùa gió.',
          },
          {
            id: 'national-park',
            title: 'Vườn quốc gia Phú Quốc',
            mediaId: 'wonder-national-park',
            summary: 'Mảng rừng thường xanh rộng lớn nằm trên đảo chính Phú Quốc.',
            whatToDo: 'Ngắm dãy đồi rừng nhiệt đới, tận hưởng không khí sáng sớm trong lành.',
            tip: 'Là khu sinh thái trên đảo chính, không phải một hòn đảo tách biệt.',
          },
        ],
        experiences: [
          { title: 'Vui chơi gia đình & Safari', detail: 'Lịch trình nhẹ nhàng phù hợp cả trẻ em lẫn người lớn tuổi.' },
          { title: 'Golf giữa rừng nhiệt đới', detail: 'Trải nghiệm vòng golf bên gió biển tại các sân phía Bắc đảo.' },
          { title: 'Khám phá làng chài & biển Bắc', detail: 'Di chuyển bằng xe riêng linh hoạt dọc cung đường rừng xanh.' },
        ],
        flavors: [
          {
            id: 'north-seafood-grill',
            mediaId: 'culinary-seafood-grill',
            name: 'Nhum biển nướng mỡ hành & Hải sản than hồng',
            summary: 'Nhum biển nướng mỡ hành đậu phộng cùng mực tươi và tôm nướng giữ vị ngọt tự nhiên.',
            ingredients: 'Nhum biển, mực tươi, tôm, mỡ hành, đậu phộng rang',
            taste: 'Béo bùi nhẹ, ngọt thịt hải sản và thơm khói than hồng',
            enjoy: 'Thưởng thức nóng cùng muối tiêu chanh hoặc nước mắm tiêu xanh Phú Quốc.',
            allergy: 'Hải sản có vỏ · Có thể chứa đậu phộng',
            area: 'Rạch Vẹm · Gành Dầu và quán hải sản Bắc đảo',
          },
          {
            id: 'north-crab',
            mediaId: 'culinary-island-table',
            name: 'Ghẹ tươi & cá nướng làng chài',
            summary: 'Hải sản đánh bắt trong ngày chế biến đơn giản bằng cách hấp hoặc nướng mọi.',
            ingredients: 'Ghẹ tươi, cá biển, sả, chanh, muối tiêu',
            taste: 'Ngọt thanh tự nhiên, không ngấy gia vị',
            enjoy: 'Chấm muối tiêu chanh ngay khi vừa lên bàn.',
            allergy: 'Hải sản giáp xác',
            area: 'Vùng làng chài phía Bắc',
          },
          {
            id: 'north-park-dining',
            mediaId: 'postcard-slow-living',
            name: 'Ẩm thực tại khu vui chơi & resort',
            summary: 'Các lựa chọn ăn uống tiện lợi cho gia đình ngay trong Grand World, VinWonders và resort.',
            ingredients: 'Món Việt Nam & thực đơn quốc tế linh hoạt',
            taste: 'Dễ chọn cho nhiều thế hệ trong cùng đoàn riêng',
            enjoy: 'Kết hợp nghỉ trưa mát mẻ giữa lịch trình Safari và Grand World.',
            allergy: 'Tùy món (nên kiểm tra trước khi gọi)',
            area: 'Grand World · VinWonders · Khu nghỉ dưỡng Bắc đảo',
          },
        ],
        journeyHint: 'Sáng Safari → Trưa nghỉ mát/VinWonders → Chiều tối dạo phố Grand World.',
      },
    },
  },

  // ── 02. TRUNG TÂM & TÂY ĐẢO (MAIN ISLAND) ─────────────────────────────
  {
    id: 'trung-tam-tay',
    code: '02',
    group: 'main-island',
    heroMediaId: 'postcard-detail-long-beach-sunset',
    cameraMotion: 'zoom-slow',
    tone: 'sunset',
    mapPos: { x: 112, y: 205 },
    productSlugs: [
      'pullman-phu-quoc-beach-resort',
      'intercontinental-phu-quoc-long-beach',
      'super-ez-tour-phu-quoc-private-premium-4d3n',
      'sig-tour-honeymoon-phuquoc-sunset',
    ],
    productKeywords: ['long beach', 'pullman', 'intercontinental', 'cao cấp', '프리미엄', 'honeymoon', '허니문'],
    connectedIds: ['dong-dao', 'nam-dao'],
    copy: {
      ko: {
        name: '중부 · 서부 해안',
        subtitle: 'The Rhythm of Pearl Island',
        headline: '현지인의 일상과 황금빛 노을, 섬 대표 미식이 모이는 중심지',
        intro:
          '즈엉동 타운과 딘꺼우, 야시장의 활기, 그리고 롱비치(바이쯔엉)와 옹랑의 차분한 일몰이 자연스럽게 이어지며 푸꾸옥의 대표 향토 음식들을 가장 다채롭게 만날 수 있는 권역입니다.',
        audience: '미식 여행 · 커플 · 공항 접근성과 휴양을 함께 중시하는 여행객',
        attractions: [
          {
            id: 'duong-dong',
            title: '즈엉동 & 딘꺼우',
            mediaId: 'postcard-detail-wooden-boat',
            summary: '푸꾸옥 생활의 중심지이자 바다와 어선이 어우러진 딘꺼우 해안 명소입니다.',
            whatToDo: '해안 산책, 일몰 감상, 섬의 일상 풍경과 전통 문화 살펴보기.',
            tip: '서쪽 바다로 지는 석양 시간대에 방문하면 가장 인상적입니다.',
          },
          {
            id: 'night-market',
            title: '푸꾸옥 야시장',
            mediaId: 'culinary-seafood-grill',
            summary: '해 질 녘 활기가 살아나는 현지 미식·특산품 거리입니다.',
            whatToDo: '로컬 해산물 구경, 후추·피시소스 등 특산품 쇼핑, 가벼운 길거리 간식 체험.',
            tip: '사람이 많은 저녁 피크 시간보다 이른 저녁에 둘러보기 좋습니다.',
          },
          {
            id: 'long-beach',
            title: '바이쯔엉 (롱비치)',
            mediaId: 'postcard-detail-long-beach-sunset',
            summary: '서쪽 해안을 따라 길게 펼쳐진 대표적인 일몰 해변이자 럭셔리 리조트 벨트입니다.',
            whatToDo: '호박빛 석양 감상, 리조트 스파 및 해변 휴식.',
            tip: '푸꾸옥 국제공항에서 이동이 편리한 중심 거점입니다.',
          },
          {
            id: 'ong-lang',
            title: '옹랑 해변',
            mediaId: 'living-beach-panorama',
            summary: '즈엉동 북쪽의 한적하고 평온한 분위기가 매력적인 서해안 휴양 지역입니다.',
            whatToDo: '조용한 해변 산책, 느린 오후 티타임과 선셋 감상.',
            tip: '화려한 도심보다 고요한 휴양을 선호하는 분께 잘 어울립니다.',
          },
        ],
        experiences: [
          { title: '야시장 & 로컬 푸드 탐방', detail: '분꾸어이부터 고이 까 쯩까지 섬 대표 요리를 한 번에 경험.' },
          { title: '서해안 선셋 & 스파 휴식', detail: '황금빛 노을 감상 후 리조트 아로마 스파로 하루 마무리.' },
          { title: '전용 차량 · 공항 픽업 연계', detail: '도착 직후부터 쾌적하게 체크인하고 섬 전역 이동.' },
        ],
        flavors: [
          {
            id: 'herring-salad',
            mediaId: 'culinary-herring-salad',
            name: '고이 까 쯩 (청어 샐러드)',
            summary: '갓 잡은 신선한 청어에 코코넛 채와 향긋한 허브를 곁들여 라이스페이퍼에 감싸 먹는 푸꾸옥 대표 별미.',
            ingredients: '신선한 청어, 채 썬 생코코넛, 로컬 허브, 라이스페이퍼, 땅콩 라임 소스',
            taste: '담백하고 탱글한 생선회, 고소한 코코넛, 상큼한 허브 향의 조화',
            enjoy: '라이스페이퍼에 채소와 청어를 올리고 특제 땅콩 소스에 푹 찍어 드세요.',
            allergy: '생선(날것) · 땅콩',
            area: '즈엉동 · 바이쯔엉 현지 식당',
          },
          {
            id: 'island-essence',
            mediaId: 'culinary-essence',
            name: '전통 피시소스 & 그린 후추',
            summary: '목재 발효 통에서 숙성된 맑은 호박빛 피시소스와 향긋한 푸꾸옥 생후추 — 모든 요리의 중심이 되는 섬의 본질.',
            ingredients: '멸치 발효 피시소스, 신선한 푸꾸옥 그린 후추',
            taste: '깊은 감칠맛과 톡 쏘면서도 산뜻한 열대 후추 향',
            enjoy: '해산물 찍어 먹기 소스로 즐기거나 현지 특산품으로 선물 준비.',
            allergy: '어류(멸치 발효)',
            area: '즈엉동 전통 양조장 · 야시장 특산품 상점',
          },
          {
            id: 'bun-quay',
            mediaId: 'culinary-island-table',
            name: '분꾸어이 · 분껜 · 바인케오',
            summary: '즉석에서 다진 해산물 반죽을 익혀 먹는 분꾸어이, 진한 생선 육수의 분껜, 가볍게 즐기는 디저트 바인케오.',
            ingredients: '쌀국수, 다진 새우/오징어(분꾸어이), 코코넛 생선 육수(분껜), 밀가루·팥·코코넛(바인케오)',
            taste: '직접 제조하는 새콤매콤한 소스와 담백한 현지 면 요리의 매력',
            enjoy: '취향에 따라 고추·라임·설탕으로 소스를 직접 조합해 곁들입니다.',
            allergy: '갑각류 · 어류 · 글루텐(바인케오)',
            area: '즈엉동 도심 · 야시장 인근',
          },
        ],
        journeyHint: '오후 옹랑/바이쯔엉 일몰 → 저녁 즈엉동 야시장 미식 & 특산품 쇼핑.',
      },
      vi: {
        name: 'Trung tâm và Tây đảo',
        subtitle: 'The Rhythm of Pearl Island',
        headline: 'Nhịp sống địa phương, hoàng hôn bờ Tây và tinh hoa ẩm thực Đảo Ngọc',
        intro:
          'Từ thị trấn Dương Đông, Dinh Cậu và chợ đêm nhộn nhịp đến dải hoàng hôn vàng dịu tại Bãi Trường và Ông Lang — đây là trung tâm văn hóa ẩm thực dễ tiếp cận nhất của Phú Quốc.',
        audience: 'Tín đồ ẩm thực · Cặp đôi · Khách ưu tiên gần sân bay và resort biển',
        attractions: [
          {
            id: 'duong-dong',
            title: 'Dương Đông & Dinh Cậu',
            mediaId: 'postcard-detail-wooden-boat',
            summary: 'Trung tâm sinh hoạt sôi động của đảo cùng biểu tượng văn hóa ven biển Dinh Cậu đón nắng chiều.',
            whatToDo: 'Dạo bờ biển ngắm sóng, đón hoàng hôn và tìm hiểu nhịp sống người dân bản địa.',
            tip: 'Thời điểm chiều muộn mang lại ánh sáng đẹp và bầu không khí dịu nhẹ nhất.',
          },
          {
            id: 'night-market',
            title: 'Chợ đêm Phú Quốc',
            mediaId: 'culinary-seafood-grill',
            summary: 'Điểm hẹn buổi tối với hải sản, món ăn vặt và quầy đặc sản hồ tiêu, nước mắm.',
            whatToDo: 'Thưởng thức món địa phương, mua sắm đặc sản mang về và cảm nhận không khí đêm.',
            tip: 'Nên đi sớm đầu giờ tối để di chuyển thoải mái hơn.',
          },
          {
            id: 'long-beach',
            title: 'Bãi Trường (Long Beach)',
            mediaId: 'postcard-detail-long-beach-sunset',
            summary: 'Dải bãi biển dài hướng Tây nổi tiếng với hoàng hôn rực rỡ và các khu nghỉ dưỡng cao cấp.',
            whatToDo: 'Ngắm mặt trời lặn xuống vịnh Thái Lan, tận hưởng spa và nghỉ dưỡng biển.',
            tip: 'Thuận tiện kết nối sân bay Phú Quốc và đi cả Bắc lẫn Nam đảo.',
          },
          {
            id: 'ong-lang',
            title: 'Bãi biển Ông Lang',
            mediaId: 'living-beach-panorama',
            summary: 'Không gian biển Tây yên bình hơn Dương Đông, hợp với nhịp nghỉ dưỡng chậm rãi.',
            whatToDo: 'Thư giãn dưới hàng cây ven biển, dạo cát êm và ngắm hoàng hôn vắng người.',
            tip: 'Rất phù hợp cho cặp đôi hoặc khách thích tránh sự đông đúc.',
          },
        ],
        experiences: [
          { title: 'Food tour đặc sản Dương Đông', detail: 'Khám phá trọn vẹn bún quậy, bún kèn, gỏi cá trích và bánh khéo.' },
          { title: 'Hoàng hôn & Spa nghỉ dưỡng', detail: 'Đón nắng vàng bờ Tây rồi thư giãn liệu trình spa trong resort.' },
          { title: 'Đón tiễn sân bay & xe riêng', detail: 'Chủ động lịch trình tham quan từ ngay khi đặt chân tới đảo.' },
        ],
        flavors: [
          {
            id: 'herring-salad',
            mediaId: 'culinary-herring-salad',
            name: 'Gỏi cá trích Phú Quốc',
            summary: 'Món cuốn đặc trưng chuyển thể từ tinh hoa SC06: cá trích tươi thái mỏng, dừa nạo sợi, rau thơm và nước chấm đậu phộng.',
            ingredients: 'Cá trích tươi, dừa nạo sợi, rau thơm bản địa, bánh tráng, nước chấm đậu phộng chanh',
            taste: 'Thanh mát, bùi nhẹ của dừa và đậm đà nước chấm đậu phộng',
            enjoy: 'Cuốn cùng rau sống, bánh tráng và chấm ngập trong chén nước chấm chua ngọt.',
            allergy: 'Cá tươi (sống) · Đậu phộng',
            area: 'Dương Đông · Bãi Trường',
          },
          {
            id: 'island-essence',
            mediaId: 'culinary-essence',
            name: 'Nước mắm truyền thống & Hồ tiêu xanh',
            summary: 'Hai nguyên liệu linh hồn chuyển thể từ SC06: nước mắm hổ phách ủ thùng gỗ và vị cay thơm của hồ tiêu xanh Phú Quốc.',
            ingredients: 'Nước mắm cá cơm ủ thùng gỗ, hồ tiêu xanh tươi',
            taste: 'Vị đằm sâu hậu ngọt và hương cay nồng thanh tao',
            enjoy: 'Làm gia vị chấm hải sản hoặc mua đặc sản chính gốc tại các cơ sở uy tín.',
            allergy: 'Thủy sản (cá cơm lên men)',
            area: 'Dương Đông & khu vực chợ đêm / làng nghề',
          },
          {
            id: 'bun-quay',
            mediaId: 'culinary-island-table',
            name: 'Bún quậy · Bún kèn · Bánh khéo',
            summary: 'Bộ ba đặc sản địa phương quen thuộc: bún quậy hải sản tươi, bún kèn nước dùng đậm vị và bánh khéo ngọt thanh.',
            ingredients: 'Bún tươi, chả tôm mực (bún quậy), nước cốt dừa & cá (bún kèn), bột mì & nhân đậu/dừa (bánh khéo)',
            taste: 'Tự pha chén nước chấm chua cay vừa miệng cùng hương vị dân dã miền đảo',
            enjoy: 'Thưởng thức nóng tại quán địa phương và ghé tiệm bánh khéo chọn quà.',
            allergy: 'Hải sản giáp xác · Cá · Gluten (bánh khéo)',
            area: 'Trung tâm Dương Đông · Chợ đêm Phú Quốc',
          },
        ],
        journeyHint: 'Chiều ngắm hoàng hôn Bãi Trường / Ông Lang → Tối food tour & chợ đêm Dương Đông.',
      },
    },
  },

  // ── 03. ĐÔNG ĐẢO (MAIN ISLAND) ────────────────────────────────────────
  {
    id: 'dong-dao',
    code: '03',
    group: 'main-island',
    heroMediaId: 'postcard-island-rhythm',
    cameraMotion: 'pan-left',
    tone: 'ocean',
    mapPos: { x: 202, y: 208 },
    productSlugs: [
      'super-ez-tour-phu-quoc-private-premium-4d3n',
      'sig-tour-family-phuquoc-resort',
    ],
    productKeywords: ['đông đảo', 'hàm ninh', 'văn hóa', 'cultural', 'cao cấp', '가족'],
    connectedIds: ['trung-tam-tay', 'nam-dao'],
    copy: {
      ko: {
        name: '동부 권역',
        subtitle: 'Authentic Island Life',
        headline: '바다와 산, 어부의 시간이 고요히 흐르는 진짜 섬의 풍경',
        intro:
          '함닌 어촌 마을과 수오이짠 계곡 등 푸꾸옥의 소박한 생활 문화와 자연의 결이 살아 있는 동부 해안입니다. 화려한 리조트와는 다른 담백한 매력을 만날 수 있습니다.',
        audience: '현지 문화 탐색 · 사진 여행 · 소박한 미식을 좋아하는 여행객',
        attractions: [
          {
            id: 'ham-ninh',
            title: '함닌 어촌 마을',
            mediaId: 'postcard-island-rhythm',
            summary: '오랜 시간 어업과 함께해 온 푸꾸옥 동부 해안의 대표적인 전통 어촌입니다.',
            whatToDo: '바다와 나무다리 풍경 감상, 어부의 일상 살펴보기, 신선한 해산물 식사.',
            tip: '이른 아침 동쪽 하늘에서 떠오르는 맑은 빛이 가장 아름답습니다.',
          },
          {
            id: 'suoi-tranh',
            title: '수오이짠 계곡',
            mediaId: 'wonder-national-park',
            summary: '열대 숲 그늘 아래 물줄기가 이어지는 동부 자연 휴식 공간입니다.',
            whatToDo: '가벼운 숲길 산책, 사진 촬영, 자연 속 휴식.',
            tip: '수량은 건기와 우기에 따라 크게 달라집니다.',
          },
        ],
        experiences: [
          { title: '전통 어촌 문화 탐색', detail: '현지 가이드와 함께 어촌의 생활사와 어업 문화를 차분히 살펴봅니다.' },
          { title: '동부 해안 사진 산책', detail: '잔잔한 동쪽 바다와 산능선이 어우러지는 아침 풍경 기록.' },
          { title: '로컬 해산물 미식 여정', detail: '함닌에서 갓 잡은 신선한 게와 해산물을 담백하게 맛보기.' },
        ],
        flavors: [
          {
            id: 'ham-ninh-crab',
            mediaId: 'culinary-island-table',
            name: '함닌 꽃게',
            summary: '푸꾸옥 동부를 대표하는 명물: 갓 잡은 함닌 게를 담백하게 쪄내어 살 본연의 단맛을 그대로 즐깁니다.',
            ingredients: '함닌 제철 게, 레몬그라스, 라임, 후추 소금',
            taste: '탱글하고 달큰한 살맛과 깔끔한 바다 향',
            enjoy: '푸꾸옥 후추·소금·라임 즙 소스에 가볍게 찍어 드세요.',
            allergy: '갑각류',
            area: '함닌 어촌 마을 해안',
          },
          {
            id: 'east-local-table',
            mediaId: 'culinary-essence',
            name: '어촌식 한 상 & 피시소스 양념',
            summary: 'SC06의 정취를 이어받아 어항에서 올라온 신선한 생선과 전통 양념으로 차리는 담백한 식사.',
            ingredients: '계절 해산물, 그린 후추, 전통 피시소스, 열대 허브',
            taste: '과한 양념 없이 재료의 신선함이 살아 있는 소박한 풍미',
            enjoy: '중부 즈엉동에서 출발하는 문화·미식 일일 코스와 묶으면 편리합니다.',
            allergy: '어류 · 갑각류',
            area: '동부 해안 · 함닌 권역',
          },
        ],
        journeyHint: '이른 아침 함닌 어촌 & 꽃게 → 오후 중부 즈엉동 또는 남부 해변 연계.',
      },
      vi: {
        name: 'Đông đảo',
        subtitle: 'Authentic Island Life',
        headline: 'Nét bình dị của làng chài ven núi và nhịp sống ngư dân bản địa',
        intro:
          'Dọc bờ Đông Phú Quốc là làng chài Hàm Ninh mộc mạc và không gian suối rừng Suối Tranh — nơi lưu giữ vẻ đẹp chân thật, giàu chiều sâu văn hóa của miền đảo.',
        audience: 'Khách yêu văn hóa bản địa · Nhiếp ảnh · Thích hải sản mộc mạc',
        attractions: [
          {
            id: 'ham-ninh',
            title: 'Làng chài Hàm Ninh',
            mediaId: 'postcard-island-rhythm',
            summary: 'Làng chài truyền thống ven bờ Đông nép mình giữa biển hiền hòa và dãy núi xanh.',
            whatToDo: 'Tham quan bến thuyền, chụp ảnh khung cảnh bình minh và thưởng thức ghẹ tươi.',
            tip: 'Buổi sáng sớm có ánh nắng dịu và nhịp sinh hoạt ngư dân chân thực nhất.',
          },
          {
            id: 'suoi-tranh',
            title: 'Suối Tranh',
            mediaId: 'wonder-national-park',
            summary: 'Điểm dã ngoại thiên nhiên rợp bóng cây xanh phía Đông đảo chính Phú Quốc.',
            whatToDo: 'Dạo bộ đường rừng nhẹ nhàng, thư giãn nghe tiếng nước chảy và chụp ảnh.',
            tip: 'Lưu lượng nước thay đổi rõ rệt giữa mùa mưa và mùa khô.',
          },
        ],
        experiences: [
          { title: 'Khám phá đời sống ngư dân', detail: 'Tìm hiểu nét văn hóa biển lâu đời cùng hướng dẫn viên địa phương.' },
          { title: 'Chụp ảnh biển sớm bờ Đông', detail: 'Bắt trọn chiều sâu giữa biển lặng, thuyền gỗ và nền núi xanh.' },
          { title: 'Trải nghiệm ẩm thực làng chài', detail: 'Dùng bữa hải sản tươi ngay sát bờ biển thoáng đãng.' },
        ],
        flavors: [
          {
            id: 'ham-ninh-crab',
            mediaId: 'culinary-island-table',
            name: 'Ghẹ Hàm Ninh',
            summary: 'Đặc sản trứ danh bờ Đông Phú Quốc: ghẹ chắc thịt hấp sả giữ trọn vị ngọt tự nhiên.',
            ingredients: 'Ghẹ Hàm Ninh, sả, chanh tươi, muối tiêu Phú Quốc',
            taste: 'Thịt ngọt thanh, săn chắc và thơm nhẹ mùi biển',
            enjoy: 'Chấm muối tiêu chanh xanh để tôn lên vị ngọt nguyên bản.',
            allergy: 'Hải sản giáp xác',
            area: 'Làng chài Hàm Ninh',
          },
          {
            id: 'east-local-table',
            mediaId: 'culinary-essence',
            name: 'Bàn tiệc đảo ngọc mộc mạc',
            summary: 'Kế thừa tinh thần ẩm thực SC06: hải sản tươi trong ngày kết hợp nước mắm và tiêu xanh bản địa.',
            ingredients: 'Hải sản tươi theo mùa, nước mắm hổ phách, hồ tiêu xanh, rau thơm',
            taste: 'Thanh đạm, đậm đà hậu vị biển phương Nam',
            enjoy: 'Kết hợp gọn trong lịch trình văn hóa – ẩm thực nửa ngày cùng xe riêng.',
            allergy: 'Cá · Hải sản có vỏ',
            area: 'Bờ Đông Phú Quốc',
          },
        ],
        journeyHint: 'Sáng sớm Hàm Ninh & ghẹ tươi → Ghé Suối Tranh → Về trung tâm Dương Đông hoặc xuôi Nam đảo.',
      },
    },
  },

  // ── 04. NAM ĐẢO (MAIN ISLAND) ─────────────────────────────────────────
  {
    id: 'nam-dao',
    code: '04',
    group: 'main-island',
    heroMediaId: 'wonder-sunset-town',
    cameraMotion: 'tilt-golden',
    tone: 'sunset',
    mapPos: { x: 162, y: 312 },
    productSlugs: [
      'daily-tour-f00d3ed2-e269-4206-8175-38495711e021',
      'phu-quoc-south-island-private-3d2n',
      'jw-marriott-phu-quoc-emerald-bay',
      'premier-village-phu-quoc',
      'sig-tour-honeymoon-phuquoc-sunset',
    ],
    productKeywords: ['nam đảo', 'bãi sao', 'sunset town', '사오', '선셋타운', 'jw marriott', 'premier village', '허니문', 'honeymoon'],
    connectedIds: ['hon-thom', 'trung-tam-tay'],
    copy: {
      ko: {
        name: '남부 권역',
        subtitle: 'Romance, Heritage & Golden Moments',
        headline: '백사장의 낮, 황혼의 키스 브릿지, 그리고 역사의 울림이 공존하는 남부',
        intro:
          '바이사오와 바이켐의 에메랄드 해변, 선셋 타운과 키스 브릿지의 로맨틱한 노을, 그리고 숙연한 역사를 기억하는 푸꾸옥 수용소 유적까지 — 빛의 변화와 함께 깊은 울림을 전하는 권역입니다.',
        audience: '커플 · 허니문 · 건축·공연·럭셔리 리조트 여행객',
        attractions: [
          {
            id: 'bai-sao',
            title: '바이사오 해변',
            mediaId: 'postcard-pearl-nature',
            summary: '고운 백사장과 맑은 옥빛 파도가 펼쳐지는 남부의 대표 자연 해변입니다.',
            whatToDo: '해수욕, 해변 산책, 낮 시간대 사진 촬영.',
            tip: '푸꾸옥 본섬 남동쪽에 위치한 해변 권역입니다.',
          },
          {
            id: 'bai-khem',
            title: '바이켐 해변',
            mediaId: 'postcard-slow-living',
            summary: '잔잔한 만과 열대 리조트가 어우러진 여유로운 휴양 해안입니다.',
            whatToDo: '리조트 스테이, 조용한 아침 해변 산책, 휴식.',
            tip: '허니문이나 커플 숙박 거점으로 인기가 높습니다.',
          },
          {
            id: 'sunset-town',
            title: '선셋 타운 & 키스 브릿지',
            mediaId: 'wonder-sunset-town',
            summary: '지중해풍 언덕 건축과 두 교각이 마주 선 키스 브릿지가 황금빛 석양을 머금는 공간입니다.',
            whatToDo: '건축 산책, 일몰 감상, 저녁 예술 공연 관람, 해안 만찬.',
            tip: '공연 시간과 운영 여부는 시즌에 따라 변동되므로 예약 전 확인하세요.',
          },
          {
            id: 'phu-quoc-prison',
            title: '푸꾸옥 수용소 역사 유적',
            mediaId: 'postcard-detail-sunset-town',
            summary: '베트남 근현대사의 아픔을 기억하고 추모하는 뜻깊은 역사 교육 공간입니다.',
            whatToDo: '전시관 관람, 차분하고 경건한 태도로 역사 학습.',
            tip: '오락·과장된 연출 없이 경건하고 조용한 관람 예절을 지켜주세요.',
            isHeritage: true,
          },
        ],
        experiences: [
          { title: '바이사오 & 선셋 타운 하루 여정', detail: '낮의 투명한 바다에서 황금빛 석양과 공연으로 이어지는 흐름.' },
          { title: '허니문 & 럭셔리 리조트', detail: '바이켐 해안 리조트와 프라이빗 해변 디너로 완성하는 둘만의 시간.' },
          { title: '역사 유적 경건한 관람', detail: '유적지 특성을 존중하는 조용하고 의미 있는 문화 학습 시간.' },
        ],
        flavors: [
          {
            id: 'dinner-by-sea',
            mediaId: 'culinary-dinner-sea',
            name: '석양 곁의 바닷가 만찬',
            summary: 'SC06의 피날레 감성을 그대로 이어온 로맨틱한 해변 디너 — 파도 소리와 따뜻한 촛불 아래 즐기는 해산물 코스.',
            ingredients: '계절 해산물, 로컬 허브, 전통 양념',
            taste: '바다의 신선함과 은은한 노을의 여운이 어우러지는 저녁 식사',
            enjoy: '선셋 타운 산책이나 리조트 일몰 직후 여유롭게 예약하여 즐깁니다.',
            allergy: '갑각류 · 어류 (사전 요청으로 조율 가능)',
            area: '바이켐 · 선셋 타운 해안',
          },
          {
            id: 'south-seafood',
            mediaId: 'culinary-seafood-grill',
            name: '남부 해안 해산물 다이닝',
            summary: '바이사오와 안토이 해안 주변에서 즐기는 신선한 해산물 그릴 및 연안 요리.',
            ingredients: '오징어, 새우, 조개류, 파기름, 그린 후추',
            taste: '담백하고 향긋한 남부 바다의 풍미',
            enjoy: '낮 해수욕 후 또는 남부 섬 투어 전후로 자연스럽게 연계합니다.',
            allergy: '해산물 · 땅콩 가능',
            area: '바이사오 · 안토이 연안',
          },
        ],
        journeyHint: '오전 바이사오 / 역사 유적 → 오후 바이켐 휴식 → 저녁 선셋 타운 & 키스 브릿지 만찬.',
      },
      vi: {
        name: 'Nam đảo',
        subtitle: 'Romance, Heritage & Golden Moments',
        headline: 'Biển ngọc ban ngày, hoàng hôn Cầu Hôn và chiều sâu lịch sử phương Nam',
        intro:
          'Từ dải cát trắng Bãi Sao, Bãi Khem, nét kiến trúc lãng mạn của Sunset Town & Cầu Hôn đến không gian tưởng niệm trang nghiêm tại Nhà tù Phú Quốc — Nam đảo là giao điểm đầy cảm xúc của ánh sáng và ký ức.',
        audience: 'Cặp đôi · Honeymoon · Khách yêu kiến trúc, nghệ thuật và nghỉ dưỡng sang trọng',
        attractions: [
          {
            id: 'bai-sao',
            title: 'Bãi Sao',
            mediaId: 'postcard-pearl-nature',
            summary: 'Một trong những bãi biển cát trắng mịn và nước xanh ngọc nổi tiếng trên đảo chính Phú Quốc.',
            whatToDo: 'Tắm biển, dạo cát trắng và chụp ảnh dưới nắng trong.',
            tip: 'Nằm ở phía Đông Nam đảo chính, không phải một hòn đảo tách rời.',
          },
          {
            id: 'bai-khem',
            title: 'Bãi Khem',
            mediaId: 'postcard-slow-living',
            summary: 'Khoảng vịnh yên tĩnh quy tụ nhiều khu nghỉ dưỡng nhiệt đới riêng tư.',
            whatToDo: 'Nghỉ dưỡng dài ngày, dạo biển sáng sớm và thư giãn tại spa.',
            tip: 'Rất được ưa chuộng cho kỳ nghỉ honeymoon và gia đình tìm sự yên tĩnh.',
          },
          {
            id: 'sunset-town',
            title: 'Sunset Town & Cầu Hôn',
            mediaId: 'wonder-sunset-town',
            summary: 'Không gian kiến trúc ven biển đón hoàng hôn vàng cùng hai nhịp Cầu Hôn hướng ra vịnh.',
            whatToDo: 'Khám phá kiến trúc, ngắm hoàng hôn, xem biểu diễn nghệ thuật và ăn tối ven biển.',
            tip: 'Lịch biểu diễn thay đổi theo mùa; nên kiểm tra trước khi đặt vé.',
          },
          {
            id: 'phu-quoc-prison',
            title: 'Nhà tù Phú Quốc (Di tích lịch sử)',
            mediaId: 'postcard-detail-sunset-town',
            summary: 'Di tích lịch sử lưu giữ ký ức chiến tranh và tinh thần kiên trung, mang tính giáo dục và tưởng niệm sâu sắc.',
            whatToDo: 'Tham quan khu trưng bày và tìm hiểu lịch sử bằng thái độ trang nghiêm.',
            tip: 'Không áp dụng hiệu ứng giải trí; vui lòng giữ trang phục lịch sự và thái độ tôn trọng.',
            isHeritage: true,
          },
        ],
        experiences: [
          { title: 'Bãi Sao & Sunset Town trọn vẹn', detail: 'Chuyển mượt từ sắc biển xanh ban ngày sang nắng chiều vàng và ánh đêm.' },
          { title: 'Honeymoon & nghỉ dưỡng ven vịnh', detail: 'Kết hợp resort Bãi Khem với bữa tối riêng tư đón hoàng hôn.' },
          { title: 'Tham quan di tích lịch sử', detail: 'Không gian lắng đọng, tách biệt hoàn toàn khỏi nhịp giải trí ồn ào.' },
        ],
        flavors: [
          {
            id: 'dinner-by-sea',
            mediaId: 'culinary-dinner-sea',
            name: 'Bữa tối ngắm hoàng hôn bên biển',
            summary: 'Chuyển thể từ khoảnh khắc kết SC06: bàn tiệc ấm cúng dưới ánh nến và tiếng sóng dịu êm tại bờ Nam đảo.',
            ingredients: 'Hải sản chọn lọc theo mùa, thảo mộc nhiệt đới, gia vị bản địa',
            taste: 'Thanh tao, trọn vẹn trải nghiệm ẩm thực dành cho cặp đôi',
            enjoy: 'Kết hợp sau khi dạo Sunset Town và ngắm hoàng hôn tại Cầu Hôn.',
            allergy: 'Hải sản (có thể trao đổi trước khi đặt)',
            area: 'Bãi Khem · Sunset Town',
          },
          {
            id: 'south-seafood',
            mediaId: 'culinary-seafood-grill',
            name: 'Hải sản ven biển Nam đảo',
            summary: 'Các món nướng than hồng, hấp và chế biến tại chỗ tươi ngon khu vực Bãi Sao – An Thới.',
            ingredients: 'Mực tươi, tôm, nghêu sò, mỡ hành, tiêu xanh',
            taste: 'Đậm vị biển, thơm nhẹ khói bếp và hậu ngọt tự nhiên',
            enjoy: 'Phù hợp dùng bữa trưa sau khi tắm biển hoặc trước khi lên cáp treo.',
            allergy: 'Hải sản có vỏ · Có thể chứa đậu phộng',
            area: 'Bãi Sao · Khu vực An Thới',
          },
        ],
        journeyHint: 'Sáng Bãi Sao / Nhà tù Phú Quốc → Chiều nghỉ Bãi Khem → Tối Sunset Town & bữa tối hoàng hôn.',
      },
    },
  },

  // ── 05. HÒN THƠM (SOUTHERN ISLAND) ────────────────────────────────────
  {
    id: 'hon-thom',
    code: '05',
    group: 'southern-island',
    heroMediaId: 'wonder-hon-thom-aerial',
    cameraMotion: 'cable-glide',
    tone: 'ocean',
    mapPos: { x: 168, y: 368 },
    productSlugs: [
      'daily-tour-509fc3e2-bfb3-4a95-87b1-709ff80582f4',
      'tour-tour-rieng-phu-quoc-4n3d-bac-dao-nam-dao-hon-57ca09e68d15919b127fdc63',
      'phu-quoc-south-island-private-3d2n',
    ],
    productKeywords: ['hòn thơm', 'hon thom', '혼똔', 'cáp treo', '케이블카', '4 đảo', '4섬'],
    connectedIds: ['nam-dao', 'cum-ba-dao'],
    copy: {
      ko: {
        name: '혼똔 섬',
        subtitle: 'Journey Above the Ocean',
        headline: '바다 위를 가르는 해상 케이블카와 섬 워터파크의 하이라이트',
        intro:
          '안토이 군도의 에메랄드빛 바다 위를 가로지르는 해상 케이블카로 닿는 남부 대표 관광 섬입니다. 하늘 위 조망과 아쿠아토피아 워터파크, 가족형 레저와 뷔페를 하루에 즐길 수 있습니다.',
        audience: '가족 · 친구 그룹 · 남부 섬 투어와 액티비티를 동시에 원하는 여행객',
        attractions: [
          {
            id: 'cable-car',
            title: '해상 케이블카',
            mediaId: 'wonder-hon-thom-aerial',
            summary: '바다와 어항, 초록빛 군도 위를 부드럽게 건너는 압도적인 해상 조망 구간입니다.',
            whatToDo: '파노라마 해상 뷰 감상 및 사진 촬영.',
            tip: '맑은 날 오전~이른 오후에 에메랄드빛 수면 색감이 가장 또렷합니다.',
          },
          {
            id: 'aquatopia',
            title: '아쿠아토피아 워터파크',
            mediaId: 'climate-family-lagoon',
            summary: '열대 테마 구역과 다양한 물놀이 시설을 갖춘 대표 워터파크입니다.',
            whatToDo: '어린이·성인 물놀이, 슬라이드 체험, 가족 휴식.',
            tip: '방수 팩과 여벌 옷을 준비하면 하루 종일 편합니다.',
          },
          {
            id: 'exotica',
            title: '엑조티카 빌리지 & 해변',
            mediaId: 'living-beach-panorama',
            summary: '테마 어트랙션과 여유로운 섬 해변이 함께 어우러진 휴식 공간입니다.',
            whatToDo: '어트랙션 관람, 해변 그늘 휴식 및 산책.',
            tip: '기상 및 정비 일정에 따라 일부 시설 운영이 달라질 수 있습니다.',
          },
        ],
        experiences: [
          { title: '하늘에서 내려다보는 남부 군도', detail: '안토이 바다 위를 가로지르는 연속 시야의 해상 케이블카 여정.' },
          { title: '워터파크 & 가족 하루 코스', detail: '이동과 식사, 물놀이를 한 번에 묶어 부담 없는 일정.' },
          { title: '4섬 호핑 투어 연계', detail: '혼몽따이·감기·메이룻과 연결해 남부 바다를 입체적으로 탐험.' },
        ],
        flavors: [
          {
            id: 'hon-thom-buffet',
            mediaId: 'culinary-island-table',
            name: '섬 내 뷔페 · 베트남 · 인터내셔널 다이닝',
            summary: '혼똔 단지 안에서 가족 모두 취향대로 즐기는 뷔페 및 식음 옵션.',
            ingredients: '베트남 요리, 해산물·그릴 코너, 인터내셔널 메뉴 및 디저트',
            taste: '세대와 식성에 상관없이 가볍고 든든하게 즐기는 균형 잡힌 구성',
            enjoy: '케이블카 왕복 + 뷔페 콤보 상품으로 묶어 이용하면 동선이 깔끔합니다.',
            allergy: '메뉴별 알레르기 표기를 현장 안내에 따라 확인하세요.',
            area: '혼똔 단지 내 식사 구역',
          },
        ],
        journeyHint: '오전 해상 케이블카 → 워터파크 & 뷔페 → 늦은 오후 선셋 타운 복귀.',
      },
      vi: {
        name: 'Hòn Thơm',
        subtitle: 'Journey Above the Ocean',
        headline: 'Hành trình vượt biển bằng cáp treo và thế giới vui chơi trên đảo ngọc',
        intro:
          'Thuộc nhóm đảo du lịch phía Nam, Hòn Thơm mở ra góc nhìn ngoạn mục trên tuyến cáp treo vượt biển qua quần đảo An Thới, nối liền công viên nước Aquatopia, Exotica Village và các bãi biển thư giãn.',
        audience: 'Gia đình · Nhóm bạn · Khách kết hợp vui chơi công viên nước & tour đảo',
        attractions: [
          {
            id: 'cable-car',
            title: 'Cáp treo vượt biển',
            mediaId: 'wonder-hon-thom-aerial',
            summary: 'Tuyến cáp treo ngắm toàn cảnh làng chài An Thới và vùng biển xanh ngọc nối tiếp nhau phía dưới.',
            whatToDo: 'Ngắm cảnh quần đảo từ trên cao và lưu giữ hình ảnh toàn cảnh.',
            tip: 'Trời nắng đẹp từ sáng đến đầu giờ chiều cho màu nước trong và rõ nét nhất.',
          },
          {
            id: 'aquatopia',
            title: 'Aquatopia Water Park',
            mediaId: 'climate-family-lagoon',
            summary: 'Công viên nước chủ đề nhiệt đới với nhiều khu vui chơi phù hợp cả trẻ em và người lớn.',
            whatToDo: 'Vui chơi dưới nước, trải nghiệm đường trượt và thư giãn bên hồ bơi.',
            tip: 'Nên mang theo đồ bơi, túi chống nước và quần áo thay đổi.',
          },
          {
            id: 'exotica',
            title: 'Exotica Village & Bãi biển',
            mediaId: 'living-beach-panorama',
            summary: 'Khu trò chơi chủ đề xen kẽ khoảng không biển xanh và bóng dừa dịu mát.',
            whatToDo: 'Khám phá khu chủ đề, tản bộ và nghỉ ngơi bên bãi biển.',
            tip: 'Tình trạng mở cửa từng trò chơi có thể thay đổi theo bảo trì và thời tiết.',
          },
        ],
        experiences: [
          { title: 'Ngắm quần đảo từ cabin vượt biển', detail: 'Chuyển động nhẹ nhàng trên mặt biển mở ra toàn cảnh Nam Phú Quốc.' },
          { title: 'Công viên nước trọn ngày cho gia đình', detail: 'Dễ kết hợp vé vui chơi, buffet và đưa đón cùng lịch trình riêng.' },
          { title: 'Kết nối tour nhiều đảo phía Nam', detail: 'Dễ ghép cùng Hòn Móng Tay, Gầm Ghì và Mây Rút.' },
        ],
        flavors: [
          {
            id: 'hon-thom-buffet',
            mediaId: 'culinary-island-table',
            name: 'Buffet · Ẩm thực Việt Nam & Quốc tế',
            summary: 'Lựa chọn ăn uống thuận tiện ngay trong tổ hợp vui chơi Hòn Thơm, phù hợp cho gia đình và nhóm đông.',
            ingredients: 'Món Việt Nam truyền thống, quầy hải sản/nướng và món quốc tế',
            taste: 'Đa dạng, dễ chọn theo khẩu vị từng thành viên trong đoàn',
            enjoy: 'Nên chọn combo cáp treo kèm buffet khi có sẵn trong danh mục.',
            allergy: 'Tùy món tại quầy (nên hỏi nhân viên trước khi dùng)',
            area: 'Khu ẩm thực trong tổ hợp Hòn Thơm',
          },
        ],
        journeyHint: 'Sáng đi cáp treo ra Hòn Thơm → Trưa buffet & Aquatopia → Chiều về Sunset Town.',
      },
    },
  },

  // ── 06. CỤM 3 ĐẢO AN THỚI (UNIFIED: MÓNG TAY · GẦM GHÌ · MÂY RÚT) ───────
  {
    id: 'cum-ba-dao',
    code: '06',
    group: 'southern-island',
    heroMediaId: 'living-island-panorama',
    cameraMotion: 'approach-shore',
    tone: 'lagoon',
    mapPos: { x: 179, y: 513 },
    productSlugs: [
      'daily-tour-509fc3e2-bfb3-4a95-87b1-709ff80582f4',
      'sig-tour-luxury-phuquoc-island',
      'sig-tour-family-phuquoc-resort',
    ],
    productKeywords: ['4 đảo', '3 đảo', '4섬', '3섬', 'móng tay', 'gầm ghì', 'mây rút', '호핑', '스노클링'],
    connectedIds: ['hon-thom', 'nam-dao'],
    copy: {
      ko: {
        name: '안토이 3섬',
        subtitle: 'Three Islands · One Journey',
        headline: '혼몽따이 · 혼감기 · 혼메이룻을 하나의 항해로',
        intro:
          '안토이 군도 남부의 세 보석 섬(혼몽따이, 혼감기, 혼메이룻 쫑·응오아이)을 한 화면의 연속 여정으로 통합했습니다. 투명한 바다 수영, 산호 스노클링, 해변 휴식을 차례로 만나보세요.',
        audience: '섬 호핑 · 스노클링 · 커플 · 가족 · 사진 여행객',
        attractions: [
          {
            id: 'mong-tay-shore',
            title: '혼몽따이 섬',
            mediaId: 'living-beach-panorama',
            summary: '부드러운 백사장과 에메랄드빛 얕은 물결이 어우러진 휴식과 촬영의 명소입니다.',
            whatToDo: '해수욕, 사진 촬영, 잔잔한 수면 위 휴식.',
            tip: '안토이 군도 남부 위치 기준으로 안내합니다.',
          },
          {
            id: 'gam-ghi-reef',
            title: '혼감기 섬',
            mediaId: 'climate-coral-reef',
            summary: '얕고 투명한 산호초 해역으로 스노클링 투어의 핵심 포인트입니다.',
            whatToDo: '가이드 동행 스노클링, 자연 해양 생태 관찰.',
            tip: '산호를 밟거나 만지지 않는 책임 있는 관람이 필수입니다.',
          },
          {
            id: 'may-rut-trong',
            title: '혼메이룻 (쫑 · 응오아이)',
            mediaId: 'living-island-panorama',
            summary: '해변 휴식과 점심 식사가 가능한 혼메이룻 쫑과 조용한 혼메이룻 응오아이로 구분됩니다.',
            whatToDo: '수영, 휴식, 사진 촬영, 투어 포함 해산물 식사.',
            tip: '운영사에 따라 정박 섬(쫑/응오아이)이 달라집니다.',
          },
        ],
        experiences: [
          { title: '스피드보트 3섬 호핑', detail: '혼몽따이·혼감기·혼메이룻을 하루 동선으로 연결합니다.' },
          { title: '산호 스노클링 & 보호 수칙', detail: '혼감기 해역에서 안전 장비와 함께 책임 있는 해양 관찰을 실천합니다.' },
          { title: '해변 휴식 & 선상·섬 식사', detail: '일정 지원 시 혼메이룻 쫑 등 지정 거점에서 해산물 점심을 즐깁니다.' },
        ],
        flavors: [
          {
            id: 'three-islands-dining',
            mediaId: 'culinary-seafood-grill',
            name: '투어 연계 해산물 식사 (혼감기 상설 식당 없음)',
            summary: '혼감기 섬에는 상설 식당이 없으며, 식사는 투어 선박 또는 혼메이룻 쫑 등 지정 거점에서 제공됩니다.',
            ingredients: '제철 해산물 및 현지 반찬 (상품별 상이)',
            taste: '물놀이 후 가볍고 든든하게 즐기는 섬 식사',
            enjoy: '실제 포함 여부는 선택하시는 서비스 상세 안내를 확인하세요.',
            allergy: '해산물 · 갑각류',
            area: '투어 선박 또는 혼메이룻 쫑 등 지정 거점',
          },
        ],
        journeyHint: '안토이 출항 → 혼몽따이 수영 → 혼감기 스노클링 → 혼메이룻 휴식·식사.',
      },
      vi: {
        name: 'Cụm 3 đảo',
        subtitle: 'Three Islands · One Journey',
        headline: 'Hòn Móng Tay · Hòn Gầm Ghì · Hòn Mây Rút trong một hành trình',
        intro:
          'Ba hòn đảo nổi bật phía Nam quần đảo An Thới được gộp thành một trải nghiệm khám phá liên mạch: tắm biển Hòn Móng Tay, lặn ngắm san hô Hòn Gầm Ghì và nghỉ ngơi tại Hòn Mây Rút (Trong & Ngoài).',
        audience: 'Khách yêu biển đảo · Snorkeling · Cặp đôi · Gia đình',
        attractions: [
          {
            id: 'mong-tay-shore',
            title: 'Hòn Móng Tay',
            mediaId: 'living-beach-panorama',
            summary: 'Khoảng biển xanh ngọc yên ả và bãi cát ngắn tự nhiên lý tưởng để tắm biển và chụp ảnh.',
            whatToDo: 'Tắm biển, chụp ảnh và thư giãn trên bờ cát.',
            tip: 'Thời gian cập đảo phụ thuộc thời tiết biển trong ngày.',
          },
          {
            id: 'gam-ghi-reef',
            title: 'Hòn Gầm Ghì',
            mediaId: 'climate-coral-reef',
            summary: 'Vùng nước nông đón sáng với rạn san hô tự nhiên — điểm lặn ngắm san hô quen thuộc.',
            whatToDo: 'Snorkeling cùng áo phao, kính lặn và giữ khoảng cách bảo vệ rạn.',
            tip: 'Tuyệt đối không giẫm, chạm hay bẻ san hô.',
          },
          {
            id: 'may-rut-trong',
            title: 'Hòn Mây Rút (Trong & Ngoài)',
            mediaId: 'living-island-panorama',
            summary: 'Phân biệt rõ Hòn Mây Rút Trong (nghỉ trưa tiện nghi hơn) và Hòn Mây Rút Ngoài (mộc mạc, yên tĩnh).',
            whatToDo: 'Tắm biển, nghỉ ngơi dưới bóng dừa, chụp ảnh và ăn trưa theo tour.',
            tip: 'Khả năng cập đảo ngoài phụ thuộc sóng và thủy triều.',
          },
        ],
        experiences: [
          { title: 'Cano khám phá cụm 3 đảo', detail: 'Kết nối liền mạch Móng Tay, Gầm Ghì và Mây Rút trong một chuyến đi.' },
          { title: 'Lặn ngắm san hô có trách nhiệm', detail: 'Trang bị an toàn tại Hòn Gầm Ghì và tuân thủ nguyên tắc bảo tồn.' },
          { title: 'Tắm biển, nghỉ ngơi & ẩm thực biển', detail: 'Tùy gói tour thực tế, bữa trưa hải sản bố trí tại Hòn Mây Rút Trong hoặc điểm dừng chỉ định.' },
        ],
        flavors: [
          {
            id: 'three-islands-dining',
            mediaId: 'culinary-seafood-grill',
            name: 'Bữa trưa hải sản theo hành trình (Hòn Gầm Ghì không có nhà hàng cố định)',
            summary: 'Hòn Gầm Ghì không có nhà hàng cố định hay đặc sản riêng trên đảo; bữa ăn được sắp xếp trên tàu hoặc tại Hòn Mây Rút Trong.',
            ingredients: 'Hải sản tươi theo ngày và món ăn kèm đơn giản',
            taste: 'Tươi ngọt, phù hợp sau khi tắm biển và lặn ngắm san hô',
            enjoy: 'Kiểm tra rõ gói dịch vụ trước khi đi để xác nhận điểm dùng bữa thực tế.',
            allergy: 'Hải sản có vỏ · Có thể chứa đậu phộng',
            area: 'Trên tàu hoặc Hòn Mây Rút Trong',
          },
        ],
        journeyHint: 'Cảng An Thới → Hòn Móng Tay → Hòn Gầm Ghì → Hòn Mây Rút.',
      },
    },
  },
]);

/**
 * Resolve real published catalog products matching a chapter strictly from live API items.
 * Zero fake products, zero hardcoded prices, zero unpublished/deleted/illustrative items!
 */
export function matchChapterProducts(chapter, liveItems) {
  if (!chapter || !Array.isArray(liveItems) || liveItems.length === 0) return [];
  const eligible = liveItems.filter(
    (p) =>
      p &&
      typeof p === 'object' &&
      p.illustrative !== true &&
      p.isIllustrative !== true &&
      !p.deletedAt &&
      !p.deleted_at
  );

  const bySlug = new Map(eligible.map((item) => [item.slug, item]));
  const picked = [];
  const seen = new Set();

  // Priority 1: Explicit verified slug matches
  for (const slug of chapter.productSlugs || []) {
    const match = bySlug.get(slug);
    if (match && !seen.has(match.id)) {
      seen.add(match.id);
      picked.push(match);
    }
  }

  // Priority 2: Honest keyword matching for newly published future products
  if (picked.length < 4 && Array.isArray(chapter.productKeywords)) {
    for (const item of eligible) {
      if (seen.has(item.id)) continue;
      const hay = `${item.title?.vi || ''} ${item.title?.ko || ''} ${item.name?.vi || ''} ${item.name?.ko || ''} ${item.slug || ''}`.toLowerCase();
      if (chapter.productKeywords.some((kw) => hay.includes(kw.toLowerCase()))) {
        seen.add(item.id);
        picked.push(item);
      }
      if (picked.length >= 4) break;
    }
  }

  return picked.slice(0, 4);
}
