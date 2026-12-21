/**
 * WEB-PQ — THREE ISLANDS V2 · FULL ISLAND HOPPING EXPERIENCE (`cum-ba-dao`)
 * Concept: THE ISLAND HOPPING EXPERIENCE
 *   VI: Ba hòn đảo · Một hành trình
 *   KO: 세 개의 섬, 하나의 여정
 *
 * Strictly unifies the 3 southern An Thoi snorkeling & island-hopping islets:
 *   01. Hòn Móng Tay  (id: 'hon-mong-tay')  → Experience A: The Tropical Escape
 *   02. Hòn Gầm Ghì   (id: 'hon-gam-ghi')   → Experience B: The Coral Garden
 *   03. Hòn Mây Rút   (id: 'hon-may-rut')   → Experience C: The Hidden Paradise (Trong & Ngoài)
 *
 * Zero Hòn Thơm mixing, zero fake prices, zero fake restaurants, zero invented species names,
 * zero duplicate photos across the 3 islands or inside the photography magazine mosaic.
 */

export const THREE_ISLANDS_WORLD_ID = 'cum-ba-dao';
export const THREE_ISLANDS_SERVICES_ROUTE = '/destinations/phu-quoc/itinerary';
export const LEGACY_THREE_ISLAND_IDS = Object.freeze([
  'hon-mong-tay',
  'hon-gam-ghi',
  'hon-may-rut',
]);

export const THREE_ISLANDS_CHAPTERS = Object.freeze([
  { id: 'set-sail', code: '01', islandIdx: -1, ko: '출항', vi: 'Khởi hành' },
  { id: 'overview', code: '02', islandIdx: -1, ko: '세 섬 전경', vi: 'Ba hòn đảo' },
  { id: 'mong-tay', code: '03', islandIdx: 0, ko: '혼몽따이', vi: 'Móng Tay' },
  { id: 'gam-ghi', code: '04', islandIdx: 1, ko: '혼감기', vi: 'Gầm Ghì' },
  { id: 'may-rut', code: '05', islandIdx: 2, ko: '혼메이룻', vi: 'Mây Rút' },
  { id: 'playground', code: '06', islandIdx: -1, ko: '해양 체험', vi: 'Hoạt động biển' },
  { id: 'capture', code: '07', islandIdx: -1, ko: '포토 매거진', vi: 'Bộ ảnh' },
  { id: 'taste', code: '08', islandIdx: -1, ko: '바다의 맛', vi: 'Ẩm thực biển' },
  { id: 'ending', code: '09', islandIdx: -1, ko: '여정 마무리', vi: 'Kết thúc' },
]);

export const THREE_ISLANDS_COPY = Object.freeze({
  ko: {
    eyebrow: 'AN THOI ARCHIPELAGO · CLUSTER 06',
    title: '세 개의 섬, 하나의 여정',
    subtitle: '혼몽따이 · 혼감기 · 혼메이룻 — 배 한 척으로 이어지는 남부 에메랄드빛 항해',
    backMap: '지도로 돌아가기',
    servicesCta: '푸꾸옥 서비스',
    resetEqual: '3섬 함께 보기',
    scrollCue: '스크롤하여 각 섬을 차례로 펼쳐 보거나, 원하는 섬을 직접 선택하세요',
    routeHint: '개념 항해 경로 · 실제 운항 순서는 기상 및 상품별 상이',
    dragCanoeHint: '카노를 드래그해 여정 이동',
    ch01: {
      eyebrow: 'CHAPTER 01 · LET’S SET SAIL',
      title: '남부 에메랄드 바다로 출항합니다',
      displayTitle: 'THREE ISLANDS',
      lead: '하얀 물보라를 남기며 안토이 군도의 세 작은 섬을 향해 나아가는 하루의 항해.',
      scrollHint: '스크롤을 내려 항해를 시작하세요',
    },
    ch02: {
      eyebrow: 'CHAPTER 02 · THREE ISLANDS',
      title: '한눈에 만나는 세 개의 섬',
      lead: '스크롤하거나 각 섬을 선택해 특징과 추천 체험을 살펴보세요. 지도로 돌아가지 않아도 자유롭게 오갈 수 있습니다.',
    },
    ch03: {
      eyebrow: 'CHAPTER 03 · EXPERIENCE A · THE TROPICAL ESCAPE',
      name: '혼몽따이 섬',
      tagline: '투명한 에메랄드빛 만과 고운 백사장이 맞이하는 첫 번째 정거장',
      intro: '안토이 군도 남부에 자리한 혼몽따이는 얕고 맑은 옥빛 연안과 휘어진 야자수가 어우러진 원시적 해변입니다. 바다에서 해안으로 다가서는 시선으로 섬의 결을 천천히 담아 보세요.',
      meta: [
        { k: '추천 대상', v: '커플 · 친구 · 해변 사진 선호 여행자' },
        { k: '주요 활동', v: '해수욕 · 사진 촬영 · 휴식' },
        { k: '방문 팁', v: '건기(11~4월) 오전이 가장 맑고 잔잔함 (북부 동명 지명과 구별)' },
        { k: '환경 안내', v: '일회용 플라스틱 반입 자제 · 쓰레기 되가져가기' },
      ],
    },
    ch04: {
      eyebrow: 'CHAPTER 04 · EXPERIENCE B · THE CORAL GARDEN',
      name: '혼감기 섬',
      tagline: '수면 위와 아래, 두 세계가 맞닿는 자연 산호초 스노클링 포인트',
      intro: '혼감기는 햇살이 깊게 스며드는 맑은 해역 아래 자연 산호초가 펼쳐지는 대표 스노클링 지점입니다. 가운데 수면 경계선을 위아래로 움직여 섬의 바깥과 수중 생태를 동시에 관찰해 보세요.',
      aboveLabel: '수면 위 · 섬 해안',
      belowLabel: '수면 아래 · 산호 생태',
      dragHint: '경계선을 마우스나 손가락으로 끌어 위·아래를 비교하세요',
      meta: [
        { k: '식사 안내', v: '상설 식당 없음 · 식사는 선박 또는 인근 섬에서 진행' },
        { k: '안전 수칙', v: '구명조끼 필수 · 산호 밟기·만지기 절대 금지' },
        { k: '추천 준비', v: '산호 친화 선크림 · 개인 수건 · 방수팩' },
        { k: '안내 사항', v: '수중 시야는 당일 파도와 날씨에 따라 달라짐' },
      ],
    },
    ch05: {
      eyebrow: 'CHAPTER 05 · EXPERIENCE C · THE HIDDEN PARADISE',
      name: '혼메이룻 섬',
      tagline: '쫑(Trong)과 응오아이(Ngoài), 두 얼굴의 고요한 바다 쉼터',
      intro: '안쪽 혼메이룻 쫑은 넓은 백사장과 휴식·점심 공간이 어우러지며, 바깥쪽 응오아이는 화강암 바위와 원시 숲이 맞닿은 한적한 절경입니다. 낮은 수면에서 하늘로 떠오르며 섬의 전체 윤곽을 만나 보세요.',
      meta: [
        { k: '쫑 vs 응오아이', v: '쫑: 해변 휴식·식사 거점 / 응오아이: 한적한 바위·자연 해안' },
        { k: '추천 대상', v: '가족 · 느린 휴식을 원하는 여행자' },
        { k: '방문 팁', v: '응오아이 접안 여부는 당일 파도와 조수에 따라 변동' },
        { k: '환경 안내', v: '해안 바위·식물 보호 및 천연 해변 정숙 유지' },
      ],
    },
    ch06: {
      eyebrow: 'CHAPTER 06 · OCEAN PLAYGROUND',
      title: '바다 위에서 즐기는 섬 체험',
      lead: '실제 섬 투어에서 자주 만나는 활동만 엄선했습니다. 실제 포함 여부는 선택하시는 상품 상세에서 확인하세요.',
      labels: { islands: '추천 섬', forWho: '추천 대상', prep: '준비물', note: '유의 사항' },
    },
    ch07: {
      eyebrow: 'CHAPTER 07 · CAPTURE THE PARADISE',
      title: '빛과 물빛으로 기록한 세 섬 매거진',
      lead: '사진을 클릭하면 큰 화면으로 감상할 수 있습니다. (좌우 화살표 · 터치 · ESC 지원)',
    },
    ch08: {
      eyebrow: 'CHAPTER 08 · A TASTE OF THE SEA',
      title: '해변과 항해 사이에 머무는 바다의 맛',
      lead: '혼감기에는 상설 식당이 없으며, 해산물 식사는 상품 구성에 따라 혼메이룻 쫑 또는 지정 정박 거점에서 제공됩니다. 아래는 참고용 미식 소개이며 실제 투어 메뉴·가격표가 아닙니다.',
      labels: { ingredients: '주요 재료', flavor: '풍미', method: '조리 방식', enjoy: '즐기는 법', where: '안내' },
    },
    labels: {
      highlights: '핵심 풍경',
      activities: '추천 활동',
      gallery: '세부 풍경',
      tip: '여행자 안내',
      dining: '식사 · 휴식 안내',
    },
    ending: {
      eyebrow: 'CHAPTER 09 · ONE JOURNEY TO REMEMBER',
      title: '하나의 항해로 완성되는 안토이 남부 세 섬',
      body: '투명한 혼몽따이 해변, 산호초를 품은 혼감기, 느린 여유가 머무는 혼메이룻까지 — 지도로 돌아가 다른 권역을 둘러보거나 공개 중인 푸꾸옥 서비스를 확인해 보세요.',
      returnBtn: '푸꾸옥 지도로 돌아가기',
      servicesBtn: '서비스 둘러보기',
      note: '실제 해양 체험 상품과 상세 일정·요금은 공식 카탈로그에서 확인하실 수 있습니다.',
    },
    colophon: '이미지 안내: Wikimedia Commons (CC0 / CC BY-SA), NOAA Public Domain 및 Super EZ Tour 에디토리얼 시각화(aiArtwork)가 명확히 구분되어 포함됩니다.',
  },
  vi: {
    eyebrow: 'QUẦN ĐẢO AN THỚI · KHU VỰC 06',
    title: 'Ba hòn đảo · Một hành trình',
    subtitle: 'Hòn Móng Tay · Hòn Gầm Ghì · Hòn Mây Rút — nối liền trong cùng một chuyến cano giữa biển ngọc phía Nam',
    backMap: 'Quay lại bản đồ',
    servicesCta: 'Dịch vụ Phú Quốc',
    resetEqual: 'Xem cả 3 đảo',
    scrollCue: 'Cuộn trang để lần lượt mở rộng từng đảo, hoặc chạm trực tiếp vào hòn đảo bạn muốn xem',
    routeHint: 'Đường hành trình minh họa · thứ tự cập đảo thực tế tùy thời tiết và gói dịch vụ',
    dragCanoeHint: 'Kéo cano để tua hành trình',
    ch01: {
      eyebrow: 'CHƯƠNG 01 · KHỞI HÀNH RA BIỂN',
      title: 'Bắt đầu hành trình giữa biển ngọc phía Nam',
      displayTitle: 'THREE ISLANDS',
      lead: 'Chiếc cano trắng rời vịnh An Thới, kéo dài vệt bọt sóng tiến về ba hòn đảo nhỏ xanh trong.',
      scrollHint: 'Cuộn xuống để cùng ra khơi',
    },
    ch02: {
      eyebrow: 'CHƯƠNG 02 · TOÀN CẢNH BA ĐẢO',
      title: 'Ba hòn đảo · Một nhịp sóng nối liền',
      lead: 'Cuộn trang hoặc chọn từng đảo để khám phá nét riêng ngay trên cùng một màn hình mà không cần quay lại bản đồ.',
    },
    ch03: {
      eyebrow: 'CHƯƠNG 03 · EXPERIENCE A · THE TROPICAL ESCAPE',
      name: 'Hòn Móng Tay',
      tagline: 'Điểm dừng mở đầu với vịnh nước xanh ngọc và bãi cát trắng cong mịn',
      intro: 'Nằm ở phía Đông cụm ba đảo An Thới, Hòn Móng Tay gây ấn tượng bằng mặt nước nông trong veo, cát trắng mịn và hàng dừa nghiêng tự nhiên. Hãy hạ góc máy từ mặt biển vào bờ để khám phá từng khoảnh khắc đặc trưng.',
      meta: [
        { k: 'Phù hợp với', v: 'Cặp đôi · nhóm bạn · khách thích chụp ảnh biển' },
        { k: 'Hoạt động chính', v: 'Tắm biển · chụp ảnh · thư giãn' },
        { k: 'Kinh nghiệm', v: 'Sáng mùa khô (tháng 11–4) nước trong nhất; khác địa danh trùng tên phía Bắc' },
        { k: 'Bảo vệ môi trường', v: 'Hạn chế nhựa dùng một lần · mang rác rời khỏi đảo' },
      ],
    },
    ch04: {
      eyebrow: 'CHƯƠNG 04 · EXPERIENCE B · THE CORAL GARDEN',
      name: 'Hòn Gầm Ghì',
      tagline: 'Ranh giới giữa bầu trời xanh và rạn san hô tự nhiên đón nắng',
      intro: 'Vùng nước quanh Hòn Gầm Ghì là điểm snorkeling quen thuộc phía Nam quần đảo An Thới. Di chuột hoặc kéo đường mặt nước để so sánh cảnh quan phía trên và hệ sinh thái rạn san hô bên dưới.',
      aboveLabel: 'Trên mặt nước · Đảo đá',
      belowLabel: 'Dưới mặt nước · Rạn san hô',
      dragHint: 'Kéo đường phân cách lên/xuống để khám phá hai thế giới',
      meta: [
        { k: 'Ăn uống', v: 'Không có nhà hàng cố định trên đảo · ăn tại tàu hoặc đảo dừng khác' },
        { k: 'An toàn & bảo tồn', v: 'Luôn mặc áo phao · tuyệt đối không giẫm, chạm hay bẻ san hô' },
        { k: 'Nên chuẩn bị', v: 'Kem chống nắng thân thiện san hô · khăn khô · túi chống nước' },
        { k: 'Lưu ý thực tế', v: 'Tầm nhìn dưới nước thay đổi tùy sóng, dòng chảy và thời tiết' },
      ],
    },
    ch05: {
      eyebrow: 'CHƯƠNG 05 · EXPERIENCE C · THE HIDDEN PARADISE',
      name: 'Hòn Mây Rút',
      tagline: 'Hai hòn đảo Trong & Ngoài — khoảng nghỉ chậm rãi cuối hành trình',
      intro: 'Gồm Hòn Mây Rút Trong (bãi cát thoải, không gian nghỉ ngơi & ăn trưa) và Hòn Mây Rút Ngoài (mộc mạc, nhiều ghềnh đá và rừng xanh). Góc nhìn nâng dần từ mặt nước lên cao hé lộ toàn vẹn vẻ đẹp của cụm đôi này.',
      meta: [
        { k: 'Trong vs Ngoài', v: 'Trong: bãi nghỉ & ăn trưa / Ngoài: ghềnh đá yên tĩnh, nguyên sơ' },
        { k: 'Phù hợp với', v: 'Gia đình · khách thích nhịp nghỉ chậm rãi' },
        { k: 'Kinh nghiệm', v: 'Khả năng cập đảo Ngoài phụ thuộc con sóng và thủy triều từng ngày' },
        { k: 'Bảo vệ môi trường', v: 'Giữ nguyên trạng ghềnh đá, thảm thực vật và không xả rác biển' },
      ],
    },
    ch06: {
      eyebrow: 'CHƯƠNG 06 · OCEAN PLAYGROUND',
      title: 'Thế giới trải nghiệm biển đảo',
      lead: 'Tổng hợp các hoạt động phổ biến tại cụm ba đảo. Việc hoạt động nào được bao gồm sẽ hiển thị rõ trong từng sản phẩm thuộc danh mục chính thức.',
      labels: { islands: 'Đảo gợi ý', forWho: 'Phù hợp với', prep: 'Chuẩn bị', note: 'Lưu ý' },
    },
    ch07: {
      eyebrow: 'CHƯƠNG 07 · CAPTURE THE PARADISE',
      title: 'Bộ sưu tập ảnh biển đảo Nam Phú Quốc',
      lead: 'Nhấn vào từng khung hình để mở lightbox chất lượng cao (hỗ trợ phím mũi tên, vuốt và ESC).',
    },
    ch08: {
      eyebrow: 'CHƯƠNG 08 · A TASTE OF THE SEA',
      title: 'Hương vị biển giữa khoảng dừng hành trình',
      lead: 'Hòn Gầm Ghì không có nhà hàng cố định. Bữa ăn hải sản (nếu có trong gói dịch vụ) thường phục vụ tại Hòn Mây Rút Trong hoặc điểm dừng chỉ định.',
      labels: { ingredients: 'Nguyên liệu', flavor: 'Hương vị', method: 'Cách chế biến', enjoy: 'Thưởng thức', where: 'Phục vụ' },
    },
    labels: {
      highlights: 'Điểm khám phá',
      activities: 'Hoạt động trải nghiệm',
      gallery: 'Ảnh chi tiết',
      tip: 'Lưu ý hữu ích',
      dining: 'Ăn uống & nghỉ ngơi',
    },
    ending: {
      eyebrow: 'CHƯƠNG 09 · MỘT HÀNH TRÌNH ĐÁNG NHỚ',
      title: 'Trọn vẹn một nhịp sóng qua ba hòn đảo An Thới',
      body: 'Từ bãi cát trong trẻo Hòn Móng Tay, rạn san hô Hòn Gầm Ghì đến khoảng nghỉ êm dịu Hòn Mây Rút — trở về bản đồ để khám phá tiếp hoặc xem các dịch vụ Phú Quốc đang mở công khai.',
      returnBtn: 'Trở về bản đồ Phú Quốc',
      servicesBtn: 'Khám phá dịch vụ',
      note: 'Các dịch vụ biển đảo thực tế, lịch trình và giá chi tiết được cập nhật trực tiếp tại danh mục chính thức.',
    },
    colophon: 'Nguồn hình ảnh: kết hợp tư liệu mở Wikimedia Commons (CC0 / CC BY-SA), NOAA Public Domain và ảnh minh họa biên tập Super EZ Tour (gắn nhãn rõ trong registry).',
  },
});

export const THREE_ISLANDS_DATA = Object.freeze([
  {
    id: 'hon-mong-tay',
    code: '01',
    accent: '#00B8AD',
    targetProgress: 0.25,
    heroMediaKey: 'ti-mongtay-aerial',
    heroPosition: '50% 52%',
    galleryKeys: ['ti-mongtay-aerial', 'ti-mongtay-shore', 'ti-mongtay-cove'],
    activities: ['canoe', 'swim', 'photo'],
    ko: {
      name: '혼몽따이 섬',
      en: 'Hòn Móng Tay',
      tag: '옥빛 백사장 · 포토 스팟',
      shortLine: '투명한 에메랄드빛 만과 고운 모래 해변',
      intro: '안토이 군도 남부에 자리한 혼몽따이는 맑은 물빛과 부드러운 백사장이 맞닿아 수영과 사진 촬영을 즐기기 좋은 첫 번째 정거장입니다.',
      highlights: ['얕고 투명한 옥빛 연안에서의 해수욕', '하늘과 바다가 맞닿는 자연 해변 촬영 구도', '스피드보트로 닿는 탁 트인 군도 전경'],
      activityLabels: ['카노 섬 투어', '해수욕', '사진 촬영'],
      diningNote: '상설 대형 식당 없이 투어 일정 내 인근 정박 섬이나 선상 식사로 이어집니다.',
      tip: '건기(11~4월) 오전 시간대 파도가 잔잔해 물빛이 가장 맑습니다. 북부 동명 지명과 다른 남부 군도 위치입니다.',
    },
    vi: {
      name: 'Hòn Móng Tay',
      en: 'Island 01 · Turquoise Lagoon',
      tag: 'Cát trắng · Biển xanh ngọc',
      shortLine: 'Vịnh nước trong vắt và bãi cát ngắn nguyên sơ',
      intro: 'Nằm ở phía Đông cụm đảo nhỏ An Thới, Hòn Móng Tay mở đầu hành trình bằng bãi cát trắng mịn, mặt nước nông trong veo và không gian thoáng đãng lý tưởng để tắm biển và chụp ảnh.',
      highlights: ['Làn nước xanh ngọc êm dịu phù hợp tắm biển', 'Góc chụp rộng hướng ra quần đảo và bầu trời mở', 'Cập đảo nhanh gọn trong tuyến cano phía Nam'],
      activityLabels: ['Cano khám phá đảo', 'Tắm biển', 'Chụp ảnh'],
      diningNote: 'Đảo giữ nét tự nhiên, không có nhà hàng lớn cố định; bữa ăn thường sắp xếp tại điểm dừng tiếp theo trong hành trình.',
      tip: 'Buổi sáng mùa khô (tháng 11–4) biển êm và màu nước trong nhất. Lưu ý đây là Hòn Móng Tay phía Nam quần đảo An Thới.',
    },
  },
  {
    id: 'hon-gam-ghi',
    code: '02',
    accent: '#45CAE0',
    targetProgress: 0.45,
    heroMediaKey: 'underwater-coral-kingdom',
    heroPosition: '50% 54%',
    galleryKeys: ['ti-gamghi-above', 'underwater-coral-kingdom', 'ti-gamghi-snorkel'],
    activities: ['canoe', 'snorkel', 'photo'],
    ko: {
      name: '혼감기 섬',
      en: 'Hòn Gầm Ghì',
      tag: '자연 산호 해역 · 스노클링',
      shortLine: '햇빛이 스며드는 수중 산호초 포인트',
      intro: '안토이 군도 중앙 남단의 혼감기 해역은 투명한 햇살 아래 자연 산호초를 관찰하는 대표 스노클링 지점입니다. 산호를 밟거나 만지지 않는 책임 있는 관람이 필수입니다.',
      highlights: ['햇빛이 얕은 수면 아래로 닿는 산호초 해역', '가이드 안전 브리핑과 함께하는 스노클링', '산호 보호 수칙을 지키는 친환경 해양 관찰'],
      activityLabels: ['카노 섬 투어', '스노클링', '수중 사진'],
      diningNote: '혼감기에는 상설 식당이나 별도 향토 음식이 없습니다. 식사는 투어 선박 또는 인근 섬(혼메이룻 등)에서 진행됩니다.',
      tip: '구명조끼를 착용하고 산호 위를 밟지 마세요. 실제 수중 시야는 당일 파도와 날씨에 따라 달라집니다.',
    },
    vi: {
      name: 'Hòn Gầm Ghì',
      en: 'Island 02 · Coral Sanctuary',
      tag: 'Rạn san hô · Snorkeling',
      shortLine: 'Điểm hẹn lặn ngắm san hô dưới làn nước đón sáng',
      intro: 'Nằm ở trung tâm phía Nam cụm ba đảo, vùng nước quanh Hòn Gầm Ghì là điểm lặn ngắm san hô quen thuộc. Trải nghiệm luôn gắn liền với nguyên tắc bảo tồn: tuyệt đối không giẫm, chạm hay bẻ san hô.',
      highlights: ['Vùng rạn san hô nông đón ánh nắng tự nhiên', 'Snorkeling an toàn kèm áo phao và kính lặn', 'Thực hành du lịch biển có trách nhiệm, bảo vệ rạn'],
      activityLabels: ['Cano khám phá đảo', 'Lặn ngắm san hô', 'Chụp ảnh'],
      diningNote: 'Hòn Gầm Ghì không có nhà hàng cố định hay đặc sản riêng trên đảo; bữa ăn được bố trí trên tàu hoặc tại đảo dừng kế tiếp.',
      tip: 'Ưu tiên kem chống nắng thân thiện san hô và giữ khoảng cách an toàn khi nổi trên mặt nước. Tầm nhìn thực tế phụ thuộc thời tiết.',
    },
  },
  {
    id: 'hon-may-rut',
    code: '03',
    accent: '#F58156',
    targetProgress: 0.65,
    heroMediaKey: 'ti-mayrut-trong',
    heroPosition: '50% 52%',
    galleryKeys: ['ti-mayrut-trong', 'ti-mayrut-ngoai', 'west-ong-lang'],
    activities: ['canoe', 'swim', 'rest', 'seafood', 'photo'],
    ko: {
      name: '혼메이룻 섬',
      en: 'Hòn Mây Rút (Trong & Ngoài)',
      tag: '여유로운 휴식 · 해산물 식사',
      shortLine: '두 개의 섬으로 나뉜 느린 바다의 쉼터',
      intro: '안쪽의 혼메이룻 쫑(Trong)과 바깥쪽 혼메이룻 응오아이(Ngoài)로 구성된 마지막 정거장입니다. 물놀이 후 그늘에서 쉬거나 투어 포함 해산물 식사를 나누며 하루를 차분히 마무리합니다.',
      highlights: ['혼메이룻 쫑: 해변 휴식과 점심 식사가 가능한 넓은 모래밭', '혼메이룻 응오아이: 더 한적하고 자연스러운 바위·해안 풍경', '수영, 사진 촬영 및 여유로운 그늘 휴식'],
      activityLabels: ['카노 섬 투어', '해수욕', '휴식', '해산물 식사', '사진 촬영'],
      diningNote: '실제 투어 서비스 지원 시 혼메이룻 쫑 등 지정 거점에서 신선한 해산물 점심 식사를 즐깁니다. (구성은 상품별 상이)',
      tip: '예약 전 정박 섬(쫑/응오아이)과 점심 식사 포함 여부를 확인하면 한층 여유로운 하루가 됩니다.',
    },
    vi: {
      name: 'Hòn Mây Rút',
      en: 'Island 03 · Trong & Ngoài',
      tag: 'Nghỉ ngơi · Ẩm thực biển',
      shortLine: 'Khoảng nghỉ êm dịu gồm hai đảo Trong & Ngoài',
      intro: 'Gồm Hòn Mây Rút Trong (nhộn nhịp hơn, thuận tiện nghỉ trưa) và Hòn Mây Rút Ngoài (nhỏ và yên ả hơn), đây là điểm dừng lý tưởng để thư giãn dưới bóng dừa và dùng bữa hải sản sau buổi sáng khám phá biển.',
      highlights: ['Hòn Mây Rút Trong: bãi cát thoai thoải, không gian nghỉ & ăn trưa', 'Hòn Mây Rút Ngoài: nét mộc mạc, yên tĩnh ngắm gió biển khơi', 'Tắm biển, chụp ảnh và nghỉ ngơi chậm rãi cuối hành trình'],
      activityLabels: ['Cano khám phá đảo', 'Tắm biển', 'Nghỉ ngơi', 'Ẩm thực biển', 'Chụp ảnh'],
      diningNote: 'Tùy gói dịch vụ thực tế, du khách có thể thưởng thức bữa trưa hải sản tươi tại Hòn Mây Rút Trong hoặc điểm dừng chỉ định.',
      tip: 'Khả năng cập đảo ngoài (Ngoài) phụ thuộc sóng biển và thủy triều; hãy kiểm tra rõ thực đơn và điểm dừng khi chọn dịch vụ.',
    },
  },
]);

/* CH03 — Hòn Móng Tay (Experience A: The Tropical Escape, 4 distinct spots) */
export const MONG_TAY_SPOTS = Object.freeze([
  {
    id: 'mt-aerial',
    x: 48,
    y: 34,
    mediaKey: 'ti-mongtay-aerial',
    ko: { label: '전경', title: '초승달빛 모래와 에메랄드 연안', desc: '작은 섬 주변 얕은 바닥이 햇살을 반사해 한낮에도 투명한 옥빛 수색을 보여 줍니다.' },
    vi: { label: 'Toàn cảnh', title: 'Dải cát trắng cong ôm trọn vịnh nông', desc: 'Lớp cát trắng mịn bên dưới phản chiếu nắng nhiệt đới, tạo nên sắc nước xanh ngọc trong veo khi nhìn từ trên cao.' },
  },
  {
    id: 'mt-shore',
    x: 34,
    y: 66,
    mediaKey: 'ti-mongtay-shore',
    ko: { label: '해변', title: '부드러운 파도가 머무는 수영 구역', desc: '경사가 완만해 가볍게 물에 들어가 더위를 식히기 좋으며, 오전 시간대가 특히 평온합니다.' },
    vi: { label: 'Bãi tắm', title: 'Làn nước êm dịu lý tưởng để tắm biển', desc: 'Bờ cát thoải nhẹ giúp khách dễ dàng xuống nước thư giãn; buổi sáng nắng dịu là thời điểm biển lặng nhất.' },
  },
  {
    id: 'mt-cove',
    x: 72,
    y: 52,
    mediaKey: 'ti-mongtay-cove',
    ko: { label: '포토 스팟', title: '야자 잎 프레임 속 자연 해안 구도', desc: '기울어진 야자수 그늘 아래에서 수평선과 작은 섬들을 함께 담으면 과장 없는 여행 기록이 됩니다.' },
    vi: { label: 'Góc chụp', title: 'Khung hình tự nhiên qua tán dừa nghiêng', desc: 'Đứng dưới bóng dừa nhìn ra mặt vịnh yên ả và đường chân trời, ánh sáng tự nhiên giúp bức ảnh trong trẻo.' },
  },
  {
    id: 'mt-lagoon',
    x: 56,
    y: 78,
    mediaKey: 'living-beach-panorama',
    ko: { label: '휴식', title: '다음 섬을 기다리는 가벼운 쉼표', desc: '상설 리조트나 대형 식당 없이 자연 풍경 그대로를 감상하며 카노 항해의 첫 리듬을 즐깁니다.' },
    vi: { label: 'Thư giãn', title: 'Khoảng dừng mộc mạc trước chặng lặn', desc: 'Không gian giữ nét tự nhiên không có resort lớn, đủ để hít thở gió biển và chuẩn bị cho chặng ngắm san hô tiếp theo.' },
  },
]);

/* CH04 — Hòn Gầm Ghì (Experience B: The Coral Garden, 5 honest discovery topics) */
export const GAM_GHI_DISCOVERY = Object.freeze([
  {
    id: 'gg-coral',
    mediaKey: 'underwater-coral-kingdom',
    ko: { label: '산호초', title: '햇빛이 빚어내는 자연 산호 해역', desc: '얕은 수면 아래로 빛이 닿아 산호 지형의 입체적인 결이 드러납니다. 특정 학명이나 좌표는 별도 현장 조사 전에는 단정하지 않습니다.' },
    vi: { label: 'San hô', title: 'Cấu trúc rạn san hô đón ánh sáng tự nhiên', desc: 'Vùng nước nông giúp tia nắng chiếu xuyên xuống các tầng rạn đa dạng. Chúng tôi không gán tên loài hay tọa độ rạn khi chưa có khảo sát thực địa.' },
  },
  {
    id: 'gg-fish',
    mediaKey: 'climate-coral-reef',
    ko: { label: '열대 어류', title: '물결을 따라 흐르는 수중 생태 리듬', desc: '산호 주변의 작은 열대 어류들이 빛과 조류를 따라 무리 지어 움직이며 생동감 있는 수중 풍경을 만듭니다.' },
    vi: { label: 'Cá nhiệt đới', title: 'Nhịp sống sinh động quanh các tầng rạn', desc: 'Các đàn cá rạn nhỏ lướt nhẹ theo dòng nước và tia nắng; hãy giữ khoảng cách quan sát tĩnh lặng để không làm xáo trộn môi trường sống.' },
  },
  {
    id: 'gg-macro',
    mediaKey: 'underwater-coral-macro',
    ko: { label: '해양 생태계', title: '작은 변화에도 민감한 바다의 정원', desc: '산호는 오랜 시간에 걸쳐 자라는 살아 있는 생태계입니다. 발길 한 번, 손길 한 번에도 손상될 수 있어 세심한 배려가 필요합니다.' },
    vi: { label: 'Hệ sinh thái', title: 'Vẻ đẹp mong manh cần nhiều năm hình thành', desc: 'Rạn san hô là nơi trú ngụ sống động nhưng rất nhạy cảm với tác động vật lý và nhiệt độ nước. Tôn trọng rạn giúp giữ vẻ đẹp cho những chuyến đi sau.' },
  },
  {
    id: 'gg-snorkel',
    mediaKey: 'ti-gamghi-snorkel',
    ko: { label: '스노클링', title: '안전한 부력 유지로 즐기는 관찰', desc: '구명조끼를 착용하고 수평으로 떠서 위에서 내려다보는 자세가 가장 안전하며 바닥 산호를 보호하는 기본 에티켓입니다.' },
    vi: { label: 'Snorkeling', title: 'Quan sát an toàn ở tư thế nổi ngang', desc: 'Luôn mặc áo phao và giữ cơ thể nổi ngang trên mặt nước để vừa an toàn cho người bơi vừa tránh vô tình chạm vào cấu trúc san hô phía dưới.' },
  },
  {
    id: 'gg-protect',
    mediaKey: 'underwater-coral-degraded',
    ko: { label: '해양 보호', title: '건강한 바다를 남기는 여행자의 약속', desc: '산호를 밟거나 꺾지 않고, 산호 친화 선크림과 쓰레기 되가져가기를 실천하는 것만으로 큰 차이가 시작됩니다.' },
    vi: { label: 'Bảo vệ biển', title: 'Giữ màu xanh bền vững cho biển đảo', desc: 'Không giẫm đạp, không chạm hay mang san hô rời biển; ưu tiên kem chống nắng an toàn cho rạn (hình ảnh mang tính minh họa giáo dục bảo tồn).' },
  },
]);

/* CH05 — Hòn Mây Rút (Experience C: The Hidden Paradise, 4 distinct spots) */
export const MAY_RUT_SPOTS = Object.freeze([
  {
    id: 'mr-trong',
    mediaKey: 'ti-mayrut-trong',
    ko: { label: '혼메이룻 쫑', title: '야자수 그늘과 여유로운 해변 쉼터', desc: '넓고 완만한 백사장이 펼쳐진 안쪽 섬(Trong)은 수영 뒤 휴식과 식사가 주로 이루어지는 편안한 정거장입니다.' },
    vi: { label: 'Hòn Mây Rút Trong', title: 'Khoảng nghỉ êm dưới bóng dừa ven vịnh', desc: 'Đảo Trong có bãi cát rộng và mặt nước êm, là nơi thuận tiện nghỉ trưa, ngồi hóng gió và dùng bữa hải sản tùy theo chương trình.' },
  },
  {
    id: 'mr-ngoai',
    mediaKey: 'ti-mayrut-ngoai',
    ko: { label: '혼메이룻 응오아이', title: '바위 해안과 원시 숲이 만나는 고요함', desc: '더 작고 한적한 바깥쪽 섬(Ngoài)은 매끈한 화강암 바위와 짙은 녹음, 맑은 파도가 어우러진 원시적 풍경을 간직합니다.' },
    vi: { label: 'Hòn Mây Rút Ngoài', title: 'Nét mộc mạc của ghềnh đá và rừng xanh', desc: 'Nhỏ và yên tĩnh hơn đảo Trong, đảo Ngoài nổi bật với bãi đá tự nhiên và màu biển sâu — khả năng ghé đảo tùy điều kiện sóng thực tế.' },
  },
  {
    id: 'mr-aerial',
    mediaKey: 'living-island-panorama',
    ko: { label: '항공 전경', title: '남부 수평선을 품은 두 섬의 윤곽', desc: '수면 가까이에서 서서히 시선을 높이면 녹색 숲과 주변 청록빛 해역이 한 폭의 파노라마로 펼쳐집니다.' },
    vi: { label: 'Góc nhìn trên cao', title: 'Mở rộng toàn cảnh biển xanh bao quanh', desc: 'Khi góc máy nâng dần khỏi mặt nước, đường cong bờ biển, rừng xanh và làn nước trong veo hiện ra trọn vẹn giữa quần đảo.' },
  },
  {
    id: 'mr-retreat',
    mediaKey: 'west-ong-lang',
    ko: { label: '느린 오후', title: '서두르지 않고 머무는 섬의 시간', desc: '하루의 마지막 섬에서는 일정을 채우기보다 파도 소리와 햇빛을 천천히 즐기는 여유가 가장 오래 기억에 남습니다.' },
    vi: { label: 'Nhịp chậm buổi chiều', title: 'Lắng nghe sóng trước khi quay về đất liền', desc: 'Khoảnh khắc nghỉ ngơi nhẹ nhàng trên đảo cuối giúp hành trình cân bằng giữa khám phá sôi nổi và thư giãn đích thực.' },
  },
]);

/* CH06 — Ocean Playground (7 verified sea activities — zero false tour guarantees!) */
export const OCEAN_ACTIVITIES = Object.freeze([
  {
    id: 'act-canoe',
    mediaKey: 'ti-set-sail-canoe',
    ko: {
      name: '카노 섬 호핑',
      summary: '스피드보트로 안토이 남부 세 섬을 가볍게 오가며 탁 트인 바다 바람과 군도 파노라마를 만나는 핵심 이동 체험입니다.',
      islands: '혼몽따이 · 혼감기 · 혼메이룻',
      forWho: '남부 군도를 효율적으로 둘러보고 싶은 모든 여행자',
      prep: '바람막이 · 모자 · 멀미 예방 대비 · 방수팩',
      note: '실제 탑승 정박지 및 포함 여부는 예약 상품별로 상이합니다.',
    },
    vi: {
      name: 'Cano khám phá đảo',
      summary: 'Di chuyển nhanh qua cụm ba đảo bằng cano, tận hưởng gió biển thoáng đãng và toàn cảnh quần đảo An Thới.',
      islands: 'Hòn Móng Tay · Hòn Gầm Ghì · Hòn Mây Rút',
      forWho: 'Mọi du khách muốn khám phá nhiều điểm trong ngày',
      prep: 'Áo khoác mỏng · mũ · túi chống nước điện thoại',
      note: 'Lộ trình dừng đảo và loại phương tiện phụ thuộc từng gói dịch vụ thực tế.',
    },
  },
  {
    id: 'act-snorkel',
    mediaKey: 'ti-gamghi-snorkel',
    ko: {
      name: '스노클링',
      summary: '마스크와 구명조끼를 착용하고 얕은 바다 위를 떠다니며 햇빛 아래 산호초와 어류를 관찰하는 대표 해양 활동입니다.',
      islands: '주로 혼감기 해역',
      forWho: '수영이 서툰 초보자(구명조끼 착용) ~ 가족·친구',
      prep: '산호 친화 선크림 · 수영복 · 여벌 옷',
      note: '산호 밟기·만지기 금지. 당일 파도에 따라 시야가 달라집니다.',
    },
    vi: {
      name: 'Lặn ngắm san hô (Snorkeling)',
      summary: 'Nổi nhẹ trên mặt nước cùng kính lặn và áo phao để ngắm rạn san hô tự nhiên dưới ánh nắng xuyên nước.',
      islands: 'Chủ yếu vùng biển Hòn Gầm Ghì',
      forWho: 'Người mới bắt đầu (có áo phao), cặp đôi, nhóm bạn',
      prep: 'Kem chống nắng thân thiện san hô · đồ bơi · khăn khô',
      note: 'Không giẫm hoặc chạm san hô; tầm nhìn thay đổi theo con sóng.',
    },
  },
  {
    id: 'act-reef',
    mediaKey: 'underwater-coral-macro',
    ko: {
      name: '해양 생태계 관찰',
      summary: '단순한 물놀이를 넘어 얕은 산호 지형과 작은 어류들이 어우러진 살아 있는 바다 정원의 구조를 가까이 이해합니다.',
      islands: '혼감기 주변 산호 해역',
      forWho: '자연 생태와 책임 여행에 관심 있는 가족·여행자',
      prep: '호기심과 보호 의식 · 방수 카메라(선택)',
      note: '해양 생물을 채집하거나 먹이를 주는 행동은 삼가 주세요.',
    },
    vi: {
      name: 'Khám phá hệ sinh thái biển',
      summary: 'Quan sát sự gắn kết giữa ánh sáng, rạn san hô và các loài cá nhỏ để hiểu vì sao biển đảo cần được bảo vệ bền vững.',
      islands: 'Khu vực nước nông quanh Hòn Gầm Ghì',
      forWho: 'Gia đình có trẻ lớn và du khách yêu thiên nhiên',
      prep: 'Giữ khoảng cách an toàn · camera chống nước (tùy chọn)',
      note: 'Tuyệt đối không bắt sinh vật biển hay xả rác xuống nước.',
    },
  },
  {
    id: 'act-swim',
    mediaKey: 'climate-family-lagoon',
    ko: {
      name: '에메랄드 해수욕',
      summary: '잔잔하고 얕은 백사장 연안에서 온몸으로 따뜻한 남부 바다의 온기와 투명함을 느끼는 시간입니다.',
      islands: '혼몽따이 · 혼메이룻 쫑',
      forWho: '어린 자녀를 동반한 가족부터 휴양 여행자까지',
      prep: '수영복 · 래시가드 · 큰 타월 · 갈아입을 옷',
      note: '안전 구역 안에서 활동하고, 아이들은 항상 보호자와 함께하세요.',
    },
    vi: {
      name: 'Tắm biển nước trong',
      summary: 'Đắm mình trong làn nước xanh ngọc ấm áp tại các bãi cát thoải, sóng nhẹ và thoáng rộng.',
      islands: 'Hòn Móng Tay · Hòn Mây Rút Trong',
      forWho: 'Gia đình, cặp đôi và mọi nhóm khách',
      prep: 'Đồ bơi · áo chống nắng biển · khăn tắm & đồ thay',
      note: 'Bơi trong phạm vi an toàn, luôn giám sát trẻ nhỏ gần mép nước.',
    },
  },
  {
    id: 'act-kayak',
    mediaKey: 'ti-act-kayak',
    ko: {
      name: 'SUP · 투명 카약',
      summary: '투명한 바닥 아래로 모래결이 비치는 맑은 연안 위를 천천히 노 저어 나아가며 고요한 바다 풍경을 담습니다.',
      islands: '기상 양호 시 일부 정박 해변(현장 별도 확인)',
      forWho: '감성 사진 촬영과 가벼운 액티비티를 원하는 여행자',
      prep: '방수 파우치 · 햇빛 가리개 모자 · 가벼운 복장',
      note: '투명 카약/SUP 이용 가능 여부 및 추가 비용은 현장·상품별 상이합니다.',
    },
    vi: {
      name: 'Chèo SUP / kayak',
      summary: 'Lướt chậm trên mặt vịnh phẳng lặng nhìn thấu đáy cát trắng, kết hợp ngắm cảnh và chụp ảnh từ góc nhìn độc đáo.',
      islands: 'Tùy điểm dừng có bãi lặng sóng (xác nhận thực tế)',
      forWho: 'Cặp đôi, nhóm bạn thích chụp ảnh & trải nghiệm nhẹ',
      prep: 'Túi chống nước · mũ rộng vành · trang phục gọn nhẹ',
      note: 'Tùy gói dịch vụ và điều kiện thời tiết; có thể phát sinh phụ phí riêng.',
    },
  },
  {
    id: 'act-drone',
    mediaKey: 'south-bai-sao-aerial-real',
    ko: {
      name: '항공 촬영 · 풍경 기록',
      summary: '맑은 날 위에서 내려다보는 군도의 색감과 해안선은 남부 섬 여행만의 특별한 시각적 기억을 남겨 줍니다.',
      islands: '허가된 해안 구역(풍속·규정 준수 시)',
      forWho: '커플 · 가족 기념 영상 및 사진 애호가',
      prep: '여유 배터리 · 렌즈 천 · 비행 규정 사전 확인',
      note: '드론 촬영 서비스는 기상과 현지 항공 규정에 따라 제한되며 별도 확인이 필요합니다.',
    },
    vi: {
      name: 'Chụp ảnh góc nhìn flycam',
      summary: 'Khung hình từ trên cao tôn trọn sắc xanh nhiều lớp của làn nước và đường bờ cát trắng đặc trưng vùng đảo Nam.',
      islands: 'Chỉ tại khu vực được phép, khi thời tiết thuận lợi',
      forWho: 'Cặp đôi, gia đình muốn lưu dấu hành trình đặc biệt',
      prep: 'Kiểm tra quy định bay & điều kiện gió trước chuyến đi',
      note: 'Không tự cam kết dịch vụ flycam tại khu vực chưa xác minh điều kiện hoạt động.',
    },
  },
  {
    id: 'act-relax',
    mediaKey: 'ti-mayrut-trong',
    ko: {
      name: '해변 휴식 & 여유',
      summary: '야자수 그늘 아래 기대어 바람을 맞고 잔잔한 파도 소리에 귀를 기울이며 속도를 늦추는 시간입니다.',
      islands: '혼메이룻 쫑 · 혼몽따이',
      forWho: '느긋한 힐링을 원하는 모든 여행자',
      prep: '선글라스 · 가벼운 린넨 의류 · 읽을거리(선택)',
      note: '자연 햇빛이 강하므로 수분 섭취와 그늘 휴식을 적절히 챙기세요.',
    },
    vi: {
      name: 'Thư giãn trên bãi biển',
      summary: 'Nghỉ dưới bóng dừa mát rượi, lắng nghe tiếng sóng và tận hưởng nhịp sống chậm giữa không gian biển mở.',
      islands: 'Hòn Mây Rút Trong · Hòn Móng Tay',
      forWho: 'Khách yêu thích nghỉ dưỡng nhẹ nhàng, chậm rãi',
      prep: 'Kính râm · trang phục thoáng nhẹ · nước uống cá nhân',
      note: 'Nắng nhiệt đới khá gắt vào buổi trưa — nên xen kẽ nghỉ trong bóng râm.',
    },
  },
]);

/* CH07 — Capture the Paradise (9 strictly unique magazine mosaic photographs!) */
export const PARADISE_GALLERY = Object.freeze([
  { id: 'gal-01', mediaKey: 'ti-mongtay-aerial', span: 'hero', ko: { cap: '옥빛 원형 라군', loc: '혼몽따이 콘셉트 전경' }, vi: { cap: 'Vịnh ngọc tròn nhìn từ trên cao', loc: 'Góc nhìn Hòn Móng Tay' } },
  { id: 'gal-02', mediaKey: 'ti-gal-couple', span: 'wide', objectPosition: '50% 18%', ko: { cap: '나란히 바라보는 수평선', loc: '커플 순간' }, vi: { cap: 'Cùng lặng ngắm đường chân trời', loc: 'Khoảnh khắc cặp đôi' } },
  { id: 'gal-03', mediaKey: 'ti-gal-friends', span: 'std', ko: { cap: '바다 바람 위의 웃음', loc: '카노 여행' }, vi: { cap: 'Rạng rỡ gió biển trên mũi cano', loc: 'Nhóm bạn & cano' } },
  { id: 'gal-04', mediaKey: 'underwater-sunlight', span: 'std', ko: { cap: '수면 아래 스며드는 햇빛', loc: '수중 무드' }, vi: { cap: 'Tia nắng xuyên qua làn nước trong', loc: 'Dưới mặt biển' } },
  { id: 'gal-05', mediaKey: 'ti-mayrut-ngoai', span: 'wide', ko: { cap: '거친 화강암과 깊은 청록', loc: '혼메이룻 응오아이 무드' }, vi: { cap: 'Ghềnh đá mộc giữa biển xanh thẳm', loc: 'Góc nhìn Hòn Mây Rút Ngoài' } },
  { id: 'gal-06', mediaKey: 'west-long-beach', span: 'std', ko: { cap: '황금빛 오후의 물결', loc: '푸꾸옥 서부 해안 무드' }, vi: { cap: 'Sóng nhẹ dưới nắng chiều vàng', loc: 'Hoàng hôn đảo ngọc' } },
  { id: 'gal-07', mediaKey: 'east-boats-morning-real', span: 'std', ko: { cap: '어선 앞 이른 아침의 바다', loc: '푸꾸옥 실사 기록' }, vi: { cap: 'Nhịp sống sớm bên thuyền cá', loc: 'Ảnh thực địa Phú Quốc' } },
  { id: 'gal-08', mediaKey: 'south-bai-sao-shore-real', span: 'wide', ko: { cap: '고운 모래 위의 맑은 잔물결', loc: '푸꾸옥 해안 실사' }, vi: { cap: 'Mép nước trong sát bãi cát mịn', loc: 'Ảnh thực địa Phú Quốc' } },
  { id: 'gal-09', mediaKey: 'postcard-detail-wooden-boat', span: 'wide', objectPosition: '50% 88%', ko: { cap: '돌아오는 길의 조용한 여운', loc: '해상 마무리' }, vi: { cap: 'Con thuyền nhỏ giữa biển chiều', loc: 'Khép lại ngày trên đảo' } },
]);

/* CH08 — A Taste of the Sea (6 distinct coastal food/drink stories — ZERO prices, ZERO fake tour menus!) */
export const SEA_DISHES = Object.freeze([
  {
    id: 'sea-grill',
    mediaKey: 'culinary-seafood-grill',
    ko: { name: '해산물 숯불구이', ingredients: '제철 조개·새우·오징어(당일 어획 상이)', flavor: '은은한 불향과 바다 본연의 감칠맛', method: '해변 숯불에서 빠르게 구워 육즙을 살림', enjoy: '소금후추라임이나 허브 소스에 가볍게 찍기', where: '혼메이룻 쫑 등 식사 지원 거점(상품별 상이)' },
    vi: { name: 'Hải sản nướng than', ingredients: 'Sò, tôm, mực tươi theo mùa đánh bắt', flavor: 'Ngọt thịt tự nhiên, thơm dịu mùi khói bếp than', method: 'Nướng nhanh trên than hồng giữ nguyên độ mọng nước', enjoy: 'Chấm muối tiêu chanh hoặc nước mắm ớt pha nhẹ', where: 'Thường phục vụ tại Hòn Mây Rút Trong hoặc điểm dừng chỉ định (tùy gói)' },
  },
  {
    id: 'sea-squid',
    mediaKey: 'east-dish-grilled-squid-real',
    ko: { name: '통오징어 구이', ingredients: '싱싱한 통오징어, 마늘·고추 양념(선택)', flavor: '쫄깃한 식감과 깔끔한 바다 단맛', method: '껍질째 구워 겉은 노릇하고 속은 촉촉하게', enjoy: '라임 즙을 살짝 둘러 따뜻할 때 바로 시식', where: '식사 포함 일정 또는 푸꾸옥 해안 식당 참고' },
    vi: { name: 'Mực nướng', ingredients: 'Mực tươi nguyên con, sả ớt hoặc sa tế nhẹ', flavor: 'Giòn ngọt tự nhiên, dậy hương thơm biển', method: 'Nướng lửa vừa cho đến khi cạnh mực hơi xém vàng', enjoy: 'Ăn nóng cùng muối ớt xanh hoặc nước chấm chua ngọt', where: 'Món tham khảo trong bữa trưa đảo hoặc quán hải sản Phú Quốc' },
  },
  {
    id: 'sea-prawns',
    mediaKey: 'east-dish-pepper-prawns-real',
    ko: { name: '후추 새우 요리', ingredients: '바다 새우, 푸꾸옥 통후추, 마늘·파', flavor: '탱글한 새우살에 알싸한 푸꾸옥 후추 향', method: '센 불에 짧게 볶거나 구워 향을 가둠', enjoy: '뜨거운 밥이나 시원한 음료와 함께 즐기기', where: '식사 포함 일정 또는 해안 식당 참고' },
    vi: { name: 'Tôm biển rim tiêu', ingredients: 'Tôm tươi, tiêu Phú Quốc, tỏi hành thơm', flavor: 'Thịt tôm chắc ngọt hòa vị cay ấm nhẹ đặc trưng', method: 'Xào lửa lớn cùng tiêu đập dập giữ trọn độ giòn', enjoy: 'Dùng kèm cơm trắng hoặc rau sống mát giòn', where: 'Gợi ý ẩm thực biển đảo (không phải thực đơn cố định)' },
  },
  {
    id: 'sea-scallop',
    mediaKey: 'north-ed-dish-scallop',
    ko: { name: '파기름 가리비 · 조개구이', ingredients: '제철 조개·키조개 관자, 쪽파 기름, 볶은 땅콩', flavor: '고소한 땅콩과 짭조름하고 부드러운 조갯살', method: '껍질째 올려 파기름과 땅콩을 얹어 구움', enjoy: '식기 전에 숟가락으로 국물까지 함께 떠먹기', where: '식사 거점 또는 섬 해안가 참고 메뉴' },
    vi: { name: 'Sò nướng mỡ hành', ingredients: 'Sò/cồi biển mai tươi, mỡ hành, đậu phộng rang', flavor: 'Béo thơm bùi đậu phộng quyện vị ngọt mọng của sò', method: 'Nướng trực tiếp trên vỏ cùng mỡ hành xanh nóng hổi', enjoy: 'Thưởng thức khi còn ấm với chút muối tiêu chanh', where: 'Món hải sản phổ biến vùng biển Phú Quốc (không cam kết trên mọi đảo)' },
  },
  {
    id: 'sea-fruit',
    mediaKey: 'ti-dish-tropical-fruit',
    ko: { name: '코코넛 & 열대 과일 플래터', ingredients: '시원한 생코코넛, 망고, 파인애플, 용과, 수박', flavor: '달콤하고 청량해 물놀이 뒤 갈증 해소에 제격', method: '얼음 위에 신선하게 썰어 바로 제공', enjoy: '해수욕 후 그늘에서 천천히 즐기는 오후 간식', where: '혼메이룻 쫑 등 휴식 거점(별도 구매 또는 포함 상이)' },
    vi: { name: 'Trái cây nhiệt đới & dừa tươi', ingredients: 'Dừa xiêm ướp lạnh, xoài chín, dứa, thanh long, dưa hấu', flavor: 'Thanh mát dịu ngọt, giải nhiệt tức thì sau khi tắm biển', method: 'Gọt tươi và ướp lạnh ngay trước giờ nghỉ', enjoy: 'Uống nước dừa dưới bóng dừa và nhâm nhi đĩa trái cây mát', where: 'Phù hợp giờ nghỉ tại Hòn Mây Rút Trong (tùy gói/tự chọn)' },
  },
  {
    id: 'sea-table',
    mediaKey: 'culinary-dinner-sea',
    ko: { name: '해변 다이닝 무드', ingredients: '섬 여행과 어우러지는 여유로운 해안 상차림', flavor: '음식보다 바다 바람과 햇살이 완성하는 한 끼', method: '과장 없는 소박한 해안가 테이블 세팅', enjoy: '물놀이 후 젖은 머리로 나누는 느긋한 대화', where: '혼감기에는 식당 없음 · 식사는 지정 정박 섬에서 진행' },
    vi: { name: 'Bữa ăn giữa khung cảnh ven biển', ingredients: 'Bữa cơm biển đảo giản dị bên hàng dừa và sóng êm', flavor: 'Hòa quyện vị tươi của hải sản cùng gió trời mát lành', method: 'Bày biện tự nhiên, không cầu kỳ hướng ra mặt vịnh', enjoy: 'Dành thời gian nghỉ ngơi sau chặng lặn buổi sáng', where: 'Nhắc lại: Hòn Gầm Ghì không có nhà hàng cố định' },
  },
]);

/**
 * Pure smoothstep interpolation for the CH02 shared 3-island gallery timeline:
 *   00–15%: Equal 33.33% / 33.33% / 33.33%
 *   15–35%: Island 01 expands to 60% (others 20% / 20%)
 *   35–55%: Island 02 expands to 60% (others 20% / 20%)
 *   55–75%: Island 03 expands to 60% (others 20% / 20%)
 *   75–90%: Returns smoothly to Equal 33.33% / 33.33% / 33.33%
 *   90–100%: Ending CTA strip reveals cleanly
 */
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const lerp = (a, b, t) => a + (b - a) * t;

const EQUAL = [100 / 3, 100 / 3, 100 / 3];
const FOCUS = [
  [60, 20, 20],
  [20, 60, 20],
  [20, 20, 60],
];

export function computeThreeIslandsLayout(rawProgress) {
  const p = clamp01(rawProgress);
  let weights = EQUAL;
  let activeIdx = -1;
  let ctaOpacity = 0;

  if (p < 0.15) {
    weights = EQUAL;
    activeIdx = -1;
  } else if (p < 0.21) {
    const t = smooth((p - 0.15) / 0.06);
    weights = EQUAL.map((v, i) => lerp(v, FOCUS[0][i], t));
    activeIdx = t > 0.35 ? 0 : -1;
  } else if (p < 0.35) {
    weights = FOCUS[0];
    activeIdx = 0;
  } else if (p < 0.41) {
    const t = smooth((p - 0.35) / 0.06);
    weights = FOCUS[0].map((v, i) => lerp(v, FOCUS[1][i], t));
    activeIdx = t < 0.5 ? 0 : 1;
  } else if (p < 0.55) {
    weights = FOCUS[1];
    activeIdx = 1;
  } else if (p < 0.61) {
    const t = smooth((p - 0.55) / 0.06);
    weights = FOCUS[1].map((v, i) => lerp(v, FOCUS[2][i], t));
    activeIdx = t < 0.5 ? 1 : 2;
  } else if (p < 0.75) {
    weights = FOCUS[2];
    activeIdx = 2;
  } else if (p < 0.84) {
    const t = smooth((p - 0.75) / 0.09);
    weights = FOCUS[2].map((v, i) => lerp(v, EQUAL[i], t));
    activeIdx = t < 0.5 ? 2 : -1;
  } else {
    weights = EQUAL;
    activeIdx = -1;
    ctaOpacity = smooth((p - 0.88) / 0.08);
  }

  return {
    weights: weights.map((w) => Number(w.toFixed(3))),
    activeIdx,
    ctaOpacity: Number(ctaOpacity.toFixed(3)),
  };
}
