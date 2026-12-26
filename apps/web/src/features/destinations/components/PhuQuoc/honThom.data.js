/**
 * WEB-PQ-HON-THOM-V2 — THE ISLAND OF ADVENTURE (`hon-thom`)
 * 12 Continuous Scroll-Driven Scenes + 3 Signature Experiences
 * (Aquatopia Water Slide · Roaring Timbers Coaster · Eagle's Eye Tower)
 *
 * Factual & Governance Guarantees:
 * - Zero fabricated ticket prices, operating hours, height/age restrictions, or safety scores.
 * - Roaring Timbers (~890m track, up to ~80 km/h) verified from official Sun World Hon Thom info.
 * - Aquatopia 6 official zones & named rides verified; check on-site boards for live participation rules.
 * - Eagle's Eye uses wide-angle editorial panorama (NOT labeled as a 360° real photograph viewer).
 * - Adventure Map explicitly states illustrative journey layout.
 * - Dining & Beach Club never promise complimentary meals/activities unless included in ticket combo.
 * - Canonical services CTA: `/destinations/phu-quoc/itinerary`.
 */

export const HON_THOM_WORLD_ID = 'hon-thom';
export const HON_THOM_SERVICES_ROUTE = '/destinations/phu-quoc/itinerary';
export const HON_THOM_HASH = '#hon-thom';

export const HON_THOM_MEDIA = Object.freeze({
  approach: 'wonder-hon-thom-aerial',
  cableAerial: 'south-cable-aerial-real',
  cableStation: 'south-cable-station-real',
  aquatopiaAerial: 'hon-thom-aquatopia-aerial',
  aquaFunnel: 'hon-thom-aqua-funnel',
  aquaSnake: 'hon-thom-aqua-snake',
  aquaWave: 'hon-thom-aqua-wave',
  aquaLazyRiver: 'hon-thom-aqua-lazy-river',
  aquaKids: 'hon-thom-aqua-kids',
  exoticaGate: 'hon-thom-exotica-gate',
  coasterWide: 'hon-thom-roaring-timbers-wide',
  coasterLow: 'hon-thom-roaring-timbers-low',
  eagleTower: 'hon-thom-eagle-eye-tower',
  eagleView: 'hon-thom-eagle-eye-view',
  baiTraoWide: 'hon-thom-bai-trao-wide',
  kayak: 'ti-act-kayak',
  boat: 'ti-set-sail-canoe',
  santoArch: 'hon-thom-santo-arch',
  santoPool: 'postcard-detail-lagoon-retreat',
  santoRelax: 'postcard-slow-living',
  santoDining: 'culinary-dinner-sea',
  buffet: 'culinary-island-table',
  seafood: 'culinary-seafood-grill',
  vietnamese: 'north-ed-dish-bunquay',
  intlDish: 'south-dish-crab-rice-real',
  fruitDrinks: 'ti-dish-tropical-fruit',
  dessert: 'south-dish-coconut-ice-real',
  familyShore: 'climate-family-lagoon',
  baiSaoShore: 'south-bai-sao-shore-real',
});

/** Signature Journey Navigation — 10 main chapters grouping 12 continuous scenes */
export const HON_THOM_NAV = Object.freeze([
  { id: 'arrival', code: '01', icon: 'cabin', target: 'arrival', ko: '도착', vi: 'Mở đầu' },
  { id: 'park-map', code: '02', icon: 'compass', target: 'park-map', ko: '파크 맵', vi: 'Bản đồ' },
  { id: 'aquatopia', code: '03', icon: 'tube', target: 'aquatopia', ko: '아쿠아토피아', vi: 'Aquatopia' },
  { id: 'exotica', code: '04', icon: 'gate', target: 'exotica', ko: '엑조티카', vi: 'Exotica' },
  { id: 'coaster', code: '05', icon: 'coaster', target: 'coaster', ko: '목사 분노', vi: 'Mộc Xà' },
  { id: 'eagle-eye', code: '06', icon: 'tower', target: 'eagle-eye', ko: '이글스 아이', vi: 'Mắt Đại Bàng' },
  { id: 'bai-trao', code: '07', icon: 'kayak', target: 'bai-trao', ko: '바이짜오', vi: 'Bãi Trào' },
  { id: 'santo', code: '08', icon: 'lounger', target: 'santo', ko: '산토 클럽', vi: 'Santo Club' },
  { id: 'dining', code: '09', icon: 'dining', target: 'dining', ko: '미식', vi: 'Ẩm thực' },
  { id: 'guide', code: '10', icon: 'guide', target: 'guide', ko: '가이드', vi: 'Cẩm nang' },
]);

/** Scene 02 — Adventure Map (8 illustrative landmarks with custom SVG icon keys) */
export const HON_THOM_MAP_STOPS = Object.freeze([
  {
    id: 'station',
    target: 'arrival',
    icon: 'cabin',
    x: 18,
    y: 28,
    mediaKey: 'south-cable-station-real',
    ko: { name: '혼똠 케이블카 역', tag: '도착 관문', desc: '남부 안터이에서 바다 위를 건너 도착하는 모험의 출발점입니다.' },
    vi: { name: 'Ga đến Hòn Thơm', tag: 'Cửa ngõ đảo', desc: 'Điểm dừng cuối tuyến cáp treo vượt biển, mở ra hành trình vui chơi trên đảo.' },
  },
  {
    id: 'aquatopia',
    target: 'aquatopia',
    icon: 'tube',
    x: 34,
    y: 44,
    mediaKey: 'hon-thom-aquatopia-aerial',
    ko: { name: '아쿠아토피아 워터파크', tag: '6개 테마 존', desc: '야자수와 20여 종의 워터 슬라이드가 어우러진 열대 워터파크입니다.' },
    vi: { name: 'Aquatopia Water Park', tag: '6 phân khu chủ đề', desc: 'Công viên nước nhiệt đới với hơn 20 trò chơi trượt nước, hồ tạo sóng và sông lười.' },
  },
  {
    id: 'exotica',
    target: 'exotica',
    icon: 'gate',
    x: 50,
    y: 34,
    mediaKey: 'hon-thom-exotica-gate',
    ko: { name: '엑조티카 빌리지', tag: '어드벤처 존', desc: '열대 숲과 목재 건축이 어우러진 모험 테마 공간입니다.' },
    vi: { name: 'Exotica Village', tag: 'Khu phiêu lưu', desc: 'Không gian rừng nhiệt đới kết hợp kiến trúc gỗ và các trò chơi biểu tượng.' },
  },
  {
    id: 'coaster',
    target: 'coaster',
    icon: 'coaster',
    x: 62,
    y: 26,
    mediaKey: 'hon-thom-roaring-timbers-wide',
    ko: { name: '목사 분노 (로어링 팀버스)', tag: '목재 롤러코스터', desc: '베트남 최초의 목재 롤러코스터로 짙은 숲 위를 질주합니다.' },
    vi: { name: 'Mộc Xà Thịnh Nộ', tag: 'Tàu lượn gỗ', desc: 'Tàu lượn siêu tốc bằng gỗ đầu tiên tại Việt Nam uốn lượn giữa rừng xanh.' },
  },
  {
    id: 'eagle-eye',
    target: 'eagle-eye',
    icon: 'tower',
    x: 74,
    y: 42,
    mediaKey: 'hon-thom-eagle-eye-tower',
    ko: { name: '이글스 아이 전망대', tag: '파노라마 타워', desc: '유리 캐빈이 천천히 회전하며 남부 군도와 섬을 한눈에 조망합니다.' },
    vi: { name: 'Mắt Đại Bàng', tag: 'Đài quan sát', desc: 'Cabin kính nâng cao xoay tròn ngắm trọn Hòn Thơm và biển trời An Thới.' },
  },
  {
    id: 'bai-trao',
    target: 'bai-trao',
    icon: 'kayak',
    x: 66,
    y: 66,
    mediaKey: 'hon-thom-bai-trao-wide',
    ko: { name: '바이짜오 해변', tag: '해양 레저', desc: '맑은 에메랄드 해안에서 카약, 휴식, 물놀이를 즐기는 열대 해변입니다.' },
    vi: { name: 'Bãi Trào', tag: 'Thể thao biển', desc: 'Dải cát trắng nước trong dành cho chèo kayak, tắm biển và thư giãn dưới rặng dừa.' },
  },
  {
    id: 'santo',
    target: 'santo',
    icon: 'lounger',
    x: 42,
    y: 72,
    mediaKey: 'hon-thom-santo-arch',
    ko: { name: '산토 비치 클럽', tag: '해변 라운지', desc: '지중해풍 화이트·블루 건축과 인피니티 풀이 어우러진 휴식 공간입니다.' },
    vi: { name: 'Santo Beach Club', tag: 'Nghỉ dưỡng ven biển', desc: 'Không gian kiến trúc trắng xanh phong cách Địa Trung Hải bên hồ bơi vô cực.' },
  },
  {
    id: 'dining',
    target: 'dining',
    icon: 'dining',
    x: 24,
    y: 62,
    mediaKey: 'culinary-island-table',
    ko: { name: '섬 다이닝 구역', tag: '망고 레스토랑 등', desc: '워터파크와 엑조티카 사이 뷔페 및 캐주얼 다이닝 구역입니다.' },
    vi: { name: 'Khu vực ẩm thực', tag: 'Buffet & café', desc: 'Nhà hàng Mango và các điểm ăn nhẹ nằm thuận tiện giữa các phân khu vui chơi.' },
  },
]);

/** Scene 04 — Aquatopia Explorer (4 verified groups × 8 attractions) */
export const AQUA_GROUPS = Object.freeze([
  { id: 'family', accent: '#00b8b5', ko: '가족 모험', vi: 'Gia đình' },
  { id: 'thrill', accent: '#f68a38', ko: '스릴 슬라이드', vi: 'Cảm giác mạnh' },
  { id: 'kids', accent: '#f6c74a', ko: '키즈 파라다이스', vi: 'Trẻ em' },
  { id: 'relax', accent: '#205b43', ko: '휴식 & 파도풀', vi: 'Thư giãn' },
]);

export const AQUA_RIDES = Object.freeze([
  {
    id: 'golden-waves',
    group: 'family',
    mediaKey: 'hon-thom-aquatopia-aerial',
    ko: {
      name: '골든 웨이브 (Giao Chấn Vàng)',
      zone: '바다 생물 구역',
      feel: '리듬감 있는 곡선과 물보라',
      forWho: '가족 · 친구 소그룹',
      format: '다인승 튜브 슬라이드',
      note: '참여 기준 및 운영 여부는 현장 안내판을 확인하세요.',
      desc: '열대 공원 전경을 내려다보며 가족과 함께 튜브를 타고 내려오는 대표적인 가족형 슬라이드입니다.',
    },
    vi: {
      name: 'Giao Chấn Vàng (Golden Waves)',
      zone: 'Khu Sinh Vật Biển',
      feel: 'Đường trượt uốn lượn êm, tung bọt nước',
      forWho: 'Gia đình · Nhóm bạn',
      format: 'Trượt phao nhóm',
      note: 'Vui lòng kiểm tra bảng điều kiện tham gia và vận hành tại cổng trò chơi.',
      desc: 'Một trong những đường trượt gia đình được yêu thích nhờ nhịp uốn mềm mại và góc nhìn rộng mở toàn khu.',
    },
  },
  {
    id: 'tropical-twister',
    group: 'family',
    mediaKey: 'hon-thom-aqua-snake',
    ko: {
      name: '트로피컬 트위스터 (Lốc Xoáy Nhiệt Đới)',
      zone: '바다 생물 · 열대 구역',
      feel: '부드러운 회전과 연속 커브',
      forWho: '가족 · 가벼운 스릴 선호객',
      format: '튜브 슬라이드',
      note: '구명조끼 착용 여부 및 탑승 조건은 현장 기준을 따릅니다.',
      desc: '야자수 사이를 감돌며 경쾌하게 회전하는 코스로 처음 워터파크를 찾은 여행객도 부담 없이 즐길 수 있습니다.',
    },
    vi: {
      name: 'Lốc Xoáy Nhiệt Đới (Tropical Twister)',
      zone: 'Khu Sinh Vật Biển',
      feel: 'Xoay vòng liên tiếp nhẹ nhàng',
      forWho: 'Gia đình · Người thích vui nhẹ',
      format: 'Trượt phao cong',
      note: 'Quy định áo phao và chiều cao áp dụng theo bảng thông tin thực tế tại bãi.',
      desc: 'Hành trình uốn lượn qua tán cây nhiệt đới mang lại cảm giác phấn khích vừa phải cho cả nhóm.',
    },
  },
  {
    id: 'poseidon-revenge',
    group: 'thrill',
    mediaKey: 'hon-thom-aqua-funnel',
    ko: {
      name: '포세이돈의 복수 (Hải Vương Phục Hận)',
      zone: '바다 괴물 구역',
      feel: '거대한 깔때기 급하강과 진자 스윙',
      forWho: '스릴 애호가 · 성인/청소년',
      format: '고속 래프트 슬라이드',
      note: '신체 조건 및 안전 수칙은 반드시 현장 안내를 준수해 주세요.',
      desc: '아쿠아토피아를 상징하는 노란 대형 깔때기형 코스로, 아찔한 낙하와 좌우 스윙이 어우러집니다.',
    },
    vi: {
      name: 'Hải Vương Phục Hận (Poseidon’s Revenge)',
      zone: 'Khu Quái Vật Biển',
      feel: 'Lao dốc tốc độ cao vào phễu khổng lồ',
      forWho: 'Tín đồ cảm giác mạnh',
      format: 'Trượt phễu nhóm',
      note: 'Tuân thủ hướng dẫn an toàn và điều kiện sức khỏe niêm yết trực tiếp tại khu trò chơi.',
      desc: 'Máng trượt phễu vàng biểu tượng của Aquatopia, nổi bật với cú lao dốc mạnh và dao động lên thành phễu.',
    },
  },
  {
    id: 'snake-fight',
    group: 'thrill',
    mediaKey: 'hon-thom-aqua-snake',
    ko: {
      name: '스네이크 파이트 (Cuộc Chiến Mãng Xà)',
      zone: '야생 동물 구역',
      feel: '정글 코스를 가로지르는 급커브 질주',
      forWho: '친구 · 강한 스릴 선호객',
      format: '다중 튜브 레이싱',
      note: '탑승 전 소지품·액세서리를 보관함에 안전하게 맡겨 주세요.',
      desc: '짙은 정글 콘셉트의 터널과 굽은 슬라이드가 연속으로 이어지는 아드레날린 코스입니다.',
    },
    vi: {
      name: 'Cuộc Chiến Mãng Xà (Snake Fight)',
      zone: 'Khu Động Vật Rừng Già',
      feel: 'Đoạn cua gấp liên hoàn qua tán rừng',
      forWho: 'Nhóm bạn · Người ưa mạo hiểm',
      format: 'Máng trượt phao xoắn',
      note: 'Cất gọn kính mắt, trang sức vào tủ gửi đồ trước khi tham gia.',
      desc: 'Tổ hợp đường trượt sắc cam và xanh uốn lượn lấy cảm hứng từ rừng rậm nhiệt đới đầy thử thách.',
    },
  },
  {
    id: 'tiny-sea-snake',
    group: 'kids',
    mediaKey: 'hon-thom-aqua-kids',
    ko: {
      name: '꼬마 바다뱀 (Mãng Xà Nhí)',
      zone: '바다 생물 키즈 존',
      feel: '완만하고 경쾌한 물놀이 미끄럼',
      forWho: '어린이 동반 가족',
      format: '어린이 전용 미니 슬라이드',
      note: '보호자의 상시 동반 및 관찰을 권장합니다.',
      desc: '얕은 수심의 파스텔빛 키즈 풀 안에 마련되어 어린아이들도 웃으며 즐길 수 있는 안전 중심 구역입니다.',
    },
    vi: {
      name: 'Mãng Xà Nhí (Tiny Sea Snake)',
      zone: 'Khu Trẻ Em · Sinh Vật Biển',
      feel: 'Dốc thoai thoải, nước nông vui nhộn',
      forWho: 'Gia đình có trẻ nhỏ',
      format: 'Máng trượt mini',
      note: 'Phụ huynh nên luôn theo sát và đồng hành cùng trẻ trong khu vui chơi.',
      desc: 'Không gian nước nông đầy màu sắc được thiết kế riêng cho các bé thỏa sức té nước và trượt nhẹ nhàng.',
    },
  },
  {
    id: 'kids-splash',
    group: 'kids',
    mediaKey: 'climate-family-lagoon',
    ko: {
      name: '트로피컬 프루츠 스플래시',
      zone: '열대 과일 구역',
      feel: '분수와 물줄기가 가득한 체험 존',
      forWho: '영유아 · 가족 포토타임',
      format: '자유 물놀이 공간',
      note: '미끄럼 방지를 위해 어린이는 아쿠아슈즈 착용이 도움이 됩니다.',
      desc: '알록달록한 열대 과일 조형물과 잔잔한 물놀이가 어우러져 아이들과 기념 사진을 남기기 좋은 구역입니다.',
    },
    vi: {
      name: 'Sân chơi nước Trái Cây Nhiệt Đới',
      zone: 'Khu Trái Cây Nhiệt Đới',
      feel: 'Vòi phun mát lạnh, màu sắc sinh động',
      forWho: 'Trẻ nhỏ · Gia đình chụp ảnh',
      format: 'Không gian tương tác tự do',
      note: 'Nên chuẩn bị giày đi nước êm chân cho bé khi di chuyển giữa các khu.',
      desc: 'Khu chào đón rực rỡ với mô hình trái cây khổng lồ và làn nước dịu nhẹ, dễ chịu cho cả gia đình.',
    },
  },
  {
    id: 'paradise-bay',
    group: 'relax',
    mediaKey: 'hon-thom-aqua-wave',
    ko: {
      name: '파라다이스 베이 파도풀 (Vịnh Thiên Đường)',
      zone: '해적 만 · 중앙 풀',
      feel: '시원하게 밀려오는 리듬 파도',
      forWho: '전 연령 · 휴식과 물놀이 겸용',
      format: '야외 인공 파도풀',
      note: '파도 강도 운영 시간은 현장 안전 안내를 확인하세요.',
      desc: '야자수와 비치 체어로 둘러싸인 넓은 풀에서 시원한 물결에 몸을 맡기며 여유를 즐길 수 있습니다.',
    },
    vi: {
      name: 'Vịnh Thiên Đường (Paradise Bay Wave Pool)',
      zone: 'Khu Kho Báu Hải Tặc',
      feel: 'Sóng nhân tạo nhấp nhô sảng khoái',
      forWho: 'Mọi lứa tuổi',
      format: 'Hồ tạo sóng ngoài trời',
      note: 'Lịch bật sóng được điều phối trực tiếp bởi đội ngũ vận hành và cứu hộ.',
      desc: 'Tâm điểm thư giãn giữa công viên nước với hàng dừa xanh, ghế nằm rợp bóng và làn nước ngọc mát lạnh.',
    },
  },
  {
    id: 'lost-lagoon',
    group: 'relax',
    mediaKey: 'hon-thom-aqua-lazy-river',
    ko: {
      name: '로스트 라군 유수풀 (Dòng Sông Lơ Đãng)',
      zone: '열대 수로',
      feel: '천천히 떠다니는 힐링 리듬',
      forWho: '커플 · 부모님 · 가족',
      format: '튜브 유수풀',
      note: '강한 햇살 시간대에는 자외선 차단제 덧바르기를 권장합니다.',
      desc: '푸른 열대 정원과 바위 경관 사이를 튜브에 몸을 맡겨 흘러가며 스릴 사이에 숨을 고르기 좋습니다.',
    },
    vi: {
      name: 'Dòng Sông Lơ Đãng (Lost Lagoon)',
      zone: 'Dòng suối nhiệt đới',
      feel: 'Trôi nhẹ thư thái giữa bóng cây',
      forWho: 'Cặp đôi · Người lớn tuổi · Gia đình',
      format: 'Sông lười thả phao',
      note: 'Nên thoa lại kem chống nắng vào khung giờ nắng đứng bóng.',
      desc: 'Khoảng nghỉ êm dịu đưa bạn thả trôi dọc những hàng dừa và tiểu cảnh đá mát rượi sau các trò cảm giác mạnh.',
    },
  },
]);

/** Scene 05 — Exotica Village Highlights */
export const EXOTICA_SPOTS = Object.freeze([
  {
    id: 'jungle-gate',
    mediaKey: 'hon-thom-exotica-gate',
    ko: { tag: 'ENTRANCE', title: '열대 목재와 청동의 관문', desc: '워터파크의 경쾌한 물소리를 지나 짙은 야자수와 목재 기둥으로 이루어진 모험의 마을로 들어섭니다.' },
    vi: { tag: 'CỔNG VÀO', title: 'Khung cổng gỗ & đồng giữa rừng nhiệt đới', desc: 'Bước rời công viên nước sáng màu, không gian chuyển mình sang rừng cây rậm rạp và chất liệu gỗ mộc ấm áp.' },
  },
  {
    id: 'wooden-architecture',
    mediaKey: 'hon-thom-roaring-timbers-wide',
    ko: { tag: 'LANDMARK', title: '정글 위로 솟은 목재 구조물', desc: '거대한 나무 격자 프레임이 하늘을 배경으로 펼쳐지며 엑조티카 빌리지의 시선을 사로잡습니다.' },
    vi: { tag: 'KIẾN TRÚC', title: 'Khung gỗ biểu tượng vươn cao trên sườn đồi', desc: 'Hệ kết cấu gỗ đồ sộ hòa cùng tán rừng tạo nên góc nhìn hùng vĩ ngay từ lối đi bộ trung tâm.' },
  },
  {
    id: 'sky-path',
    mediaKey: 'hon-thom-eagle-eye-tower',
    ko: { tag: 'LOOKOUT', title: '하늘로 이어지는 전망 동선', desc: '롤러코스터의 역동적인 트랙에서 시선을 올리면 고요한 파노라마 전망 타워가 자연스럽게 이어집니다.' },
    vi: { tag: 'ĐÀI NGẮM CẢNH', title: 'Trục nối tới tháp quan sát trên cao', desc: 'Từ cung đường gỗ đầy phấn khích, lối đi dẫn thẳng đến Mắt Đại Bàng để thu trọn biển trời phía Nam.' },
  },
]);

/** Scene 06 — Roaring Timbers Roller Coaster Track Stages (verified ~890m / ~80 km/h) */
export const COASTER_STAGES = Object.freeze([
  { id: 'track', at: 0.08, ko: { label: '출발 트랙', title: '목재 레일 앞의 첫 긴장감', desc: '미국산 수입 목재로 설계된 베트남 최초의 목재 롤러코스터가 총연장 약 890m의 여정을 시작합니다.' }, vi: { label: 'Khởi hành', title: 'Đứng trước đường ray gỗ biểu tượng', desc: 'Tàu lượn siêu tốc bằng gỗ đầu tiên tại Việt Nam trải dài khoảng 890 m giữa không gian đảo xanh.' } },
  { id: 'climb', at: 0.25, ko: { label: '상승 구간', title: '나무 꼭대기를 넘어 하늘로', desc: '일정한 리듬으로 오르막을 오를수록 발아래 열대 숲과 바다가 점점 멀어집니다.' }, vi: { label: 'Leo dốc', title: 'Từng nhịp vươn qua ngọn cây', desc: 'Đoàn tàu từ từ lên cao, mở rộng tầm nhìn ra rừng nhiệt đới và mặt biển trải dài.' } },
  { id: 'peak', at: 0.40, ko: { label: '정상', title: '잠시 멈추는 고요한 시선', desc: '정상에 닿는 순간 앞쪽으로 굽은 하강 구간과 푸른 수평선이 동시에 펼쳐집니다.' }, vi: { label: 'Đỉnh cao', title: 'Khoảnh khắc lặng trước cú lao', desc: 'Từ điểm cao nhất, toàn cảnh công viên hiện ra gọn gàng ngay phía trước đường dốc.' } },
  { id: 'drop', at: 0.56, ko: { label: '급하강', title: '최대 시속 약 80km의 질주', desc: '가속 곡선을 따라 내려오며 바람을 가르는 시원한 속도감을 경험합니다.' }, vi: { label: 'Lao dốc', title: 'Tốc độ tối đa khoảng 80 km/h', desc: 'Đoạn dốc thả tốc độ tạo cảm giác phấn khích đặc trưng của kết cấu tàu lượn gỗ.' } },
  { id: 'turn', at: 0.72, ko: { label: '뱅킹 커브', title: '숲 사이를 휘감는 곡선', desc: '연속 커브를 부드럽게 기울어 통과하며 목재 프레임의 생동감이 고스란히 전해집니다.' }, vi: { label: 'Cua nghiêng', title: 'Uốn mình giữa tán lá rừng', desc: 'Những khúc cua nghiêng liên hoàn đưa cảnh sắc hai bên thay đổi nhanh đầy sống động.' } },
  { id: 'story', at: 0.90, ko: { label: '완주', title: '여운과 함께 다시 만나는 실사', desc: '감속 구간을 지나 안정적으로 돌아옵니다. 탑승 조건과 운영 여부는 현장 안내를 확인하세요.' }, vi: { label: 'Về ga', title: 'Hạ tốc an toàn & lưu giữ cảm xúc', desc: 'Đoàn tàu hãm tốc về ga. Vui lòng kiểm tra quy định tham gia và an toàn tại quầy vận hành.' } },
]);

/** Scene 07 — Eagle's Eye Tower Stops (wide editorial panorama — honest, NOT labeled 360°) */
export const EAGLE_STOPS = Object.freeze([
  { id: 'ground', at: 0.06, ko: { label: '지상', title: '하늘을 향한 유리 캐빈 탑승' }, vi: { label: 'Mặt đất', title: 'Bắt đầu từ chân tháp kính' } },
  { id: 'trees', at: 0.34, ko: { label: '수관 위', title: '야자수와 놀이공원이 발아래로' }, vi: { label: 'Trên tán cây', title: 'Tán rừng và đường ray lùi dần' } },
  { id: 'island', at: 0.62, ko: { label: '섬 전경', title: '혼똠 전체의 윤곽이 선명한 고도' }, vi: { label: 'Toàn đảo', title: 'Ôm trọn công viên nước & bãi biển' } },
  { id: 'horizon', at: 0.88, ko: { label: '파노라마', title: '안터이 군도와 끝없는 남쪽 수평선' }, vi: { label: 'Toàn cảnh', title: 'Kéo thả ngang để khám phá vùng trời' } },
]);

/** Scene 08 — Bai Trao Beach Activities (explicitly notes optional paid fees) */
export const BAI_TRAO_ACTIVITIES = Object.freeze([
  {
    id: 'shore',
    icon: 'palm',
    at: 0.14,
    mediaKey: 'hon-thom-bai-trao-wide',
    ko: { label: '해변 휴식', title: '야자수 그늘 아래의 평온함', desc: '하얀 모래와 잔잔한 청록빛 바다가 만나는 바이짜오는 스릴 놀이 뒤 천천히 숨을 고르기 좋은 해변입니다.', note: '기상 및 계절에 따라 물빛과 파도가 달라질 수 있습니다.' },
    vi: { label: 'Thư giãn', title: 'Bóng dừa mát dịu bên làn nước trong', desc: 'Sau giờ vui chơi sôi động, Bãi Trào mang đến khoảng nghỉ nhẹ nhàng với bờ cát mịn và gió biển êm.', note: 'Độ trong và nhịp sóng thay đổi tùy mùa gió và thời tiết.' },
  },
  {
    id: 'kayak',
    icon: 'kayak',
    at: 0.42,
    mediaKey: 'ti-act-kayak',
    ko: { label: '카약 체험', title: '투명한 만 위를 미끄러지듯', desc: '바람이 잔잔한 날 해안 가까이를 따라 카약이나 패들보드로 여유롭게 바다를 둘러볼 수 있습니다.', note: '일부 해양 스포츠는 기본 입장권과 별도 이용 요금이 발생할 수 있습니다.' },
    vi: { label: 'Chèo kayak', title: 'Lướt nhẹ trên mặt vịnh xanh ngọc', desc: 'Những ngày sóng êm, du khách có thể thong thả chèo kayak hoặc ván đứng sát đường bờ biển.', note: 'Một số dịch vụ thể thao biển có thể tính phí riêng ngoài vé vào cổng.' },
  },
  {
    id: 'water-sports',
    icon: 'boat',
    at: 0.68,
    mediaKey: 'ti-set-sail-canoe',
    ko: { label: '해양 액티비티', title: '시원한 물보라를 가르는 활력', desc: '현장 운영 여건에 맞춰 제트스키 등 역동적인 수상 활동을 선택할 수 있습니다.', note: '구명조끼 착용 및 안전 구역 안내를 꼭 준수해 주세요.' },
    vi: { label: 'Thể thao biển', title: 'Năng lượng tươi mới trên mặt sóng', desc: 'Tùy điều kiện vận hành thực tế tại bãi, bạn có thể hỏi thêm về các hoạt động như mô tô nước.', note: 'Luôn mặc áo phao và kiểm tra phí dịch vụ riêng trước khi tham gia.' },
  },
  {
    id: 'beach-club-edge',
    icon: 'lounger',
    at: 0.90,
    mediaKey: 'hon-thom-santo-arch',
    ko: { label: '산토 연결', title: '지중해풍 비치 클럽으로 이어지는 산책', desc: '해변 끝자락에서 새하얀 아치 문과 인피니티 풀이 반겨 주는 산토 비치 클럽으로 자연스럽게 이어집니다.', note: '음료·좌석 이용 조건은 현장 정책을 따릅니다.' },
    vi: { label: 'Tới Santo', title: 'Lối nối sang không gian nghỉ dưỡng ven biển', desc: 'Cuối dải cát là khung cửa vòm trắng dẫn vào Santo Beach Club yên ả và ngập tràn nắng gió.', note: 'Điều kiện sử dụng ghế nghỉ và đồ uống theo chính sách thực tế tại câu lạc bộ.' },
  },
]);

/** Scene 09 — Santo Beach Club 4 Themes (coastal Vietnam Mediterranean style, NOT Santorini Greece!) */
export const SANTO_THEMES = Object.freeze([
  { id: 'architecture', mediaKey: 'hon-thom-santo-arch', ko: { badge: '01 · ARCHITECTURE', title: '햇살을 머금은 화이트 아치', desc: '부드러운 곡선의 흰색 아치와 푸른 바다의 대비가 이국적인 열대 해안 풍경을 완성합니다.' }, vi: { badge: '01 · KIẾN TRÚC', title: 'Cửa vòm trắng ngập nắng miền biển', desc: 'Những đường cong vôi trắng kết hợp đá sáng màu tạo khung hình thoáng đãng hướng thẳng ra đại dương.' } },
  { id: 'pool', mediaKey: 'postcard-detail-lagoon-retreat', ko: { badge: '02 · POOL & SEA', title: '바다로 이어지는 시원한 수면', desc: '야자수 너머 수평선과 나란히 펼쳐진 풀사이드에서 여유로운 오후를 즐겨 보세요.' }, vi: { badge: '02 · HỒ BƠI & BIỂN', title: 'Mặt nước nối liền đường chân trời', desc: 'Không gian hồ bơi ven bờ cho phép vừa đắm mình thư giãn vừa ngắm trọn vịnh biển phía Nam.' } },
  { id: 'food-drinks', mediaKey: 'culinary-dinner-sea', ko: { badge: '03 · FOOD & DRINKS', title: '바람과 함께하는 가벼운 다이닝', desc: '시원한 열대 음료와 해안 스타일 메뉴를 즐기며 여행의 템포를 한층 늦출 수 있습니다.' }, vi: { badge: '03 · ẨM THỰC & ĐỒ UỐNG', title: 'Thức uống nhiệt đới & bữa nhẹ ven biển', desc: 'Phục vụ các lựa chọn món nhẹ và đồ uống giải khát với chi phí riêng tùy thực đơn tại chỗ.' } },
  { id: 'relaxation', mediaKey: 'postcard-slow-living', ko: { badge: '04 · RELAXATION', title: '커플과 친구 모두를 위한 휴식', desc: '모험의 열기를 가라앉히며 잔잔한 음악과 바다 소리에 집중하는 오후의 쉼표입니다.' }, vi: { badge: '04 · THƯ GIÃN', title: 'Khoảng lặng êm ái cho cặp đôi & nhóm bạn', desc: 'Điểm dừng lý tưởng để nghỉ ngơi giữa hành trình vui chơi và chờ ánh nắng chiều dịu dần.' } },
]);

/** Scene 10 — Island Dining (6 grounded categories — zero invented menus or included claims) */
export const HON_THOM_DINING = Object.freeze([
  {
    id: 'buffet',
    mediaKey: 'culinary-island-table',
    ko: { name: '망고 레스토랑 뷔페', tag: 'BUFFET', flavor: '아시안 · 유러피안 다채로운 구성', serve: '대형 실내 뷔페 (콤보 티켓 확인 권장)', family: '가족 및 단체 식사에 편리', krTip: '한식에 가까운 담백한 구이와 샐러드, 열대 과일이 고루 준비됩니다.', desc: '아쿠아토피아와 엑조티카 사이에 위치해 놀이 동선 중 점심 식사로 들르기 가장 편리합니다.' },
    vi: { name: 'Buffet Mango Restaurant', tag: 'BUFFET', flavor: 'Đa dạng món Á – Âu & tráng miệng', serve: 'Buffet tự chọn (kiểm tra combo vé)', family: 'Thuận tiện cho gia đình & nhóm đông', krTip: 'Có nhiều món nướng, salad và trái cây tươi hợp khẩu vị khách Hàn Quốc.', desc: 'Nằm giữa Aquatopia và Exotica Village, phù hợp nghỉ chân nạp năng lượng vào buổi trưa.' },
  },
  {
    id: 'seafood',
    mediaKey: 'culinary-seafood-grill',
    ko: { name: '섬 해산물 요리', tag: 'SEAFOOD', flavor: '신선한 숯불 해산물 풍미', serve: '뷔페 코너 또는 해변 레스토랑 별도 주문', family: '온 가족 공유 메뉴로 인기', krTip: '향신료를 덜 넣은 그릴 구이류를 고르면 더욱 편안합니다.', desc: '푸꾸옥 바다의 감성을 살린 새우, 오징어 등 해산물 요리를 다양한 방식으로 만날 수 있습니다.' },
    vi: { name: 'Hải sản tươi miền đảo', tag: 'HẢI SẢN', flavor: 'Vị ngọt tự nhiên từ hải sản nướng & hấp', serve: 'Tại khu buffet hoặc gọi món riêng', family: 'Dễ chia sẻ cho cả gia đình', krTip: 'Nên ưu tiên các món nướng than giữ vị nguyên bản, ít gia vị nồng.', desc: 'Mang trọn hương vị biển đảo phía Nam qua các cách chế biến gọn nhẹ và dễ thưởng thức.' },
  },
  {
    id: 'vietnamese',
    mediaKey: 'north-ed-dish-bunquay',
    ko: { name: '베트남 현지 식사', tag: 'VIETNAMESE', flavor: '깔끔한 육수와 신선한 허브', serve: '캐주얼 다이닝 · 뷔페', family: '따뜻한 국물 선호 시 추천', krTip: '고수는 별도로 빼거나 덜어 달라고 요청하면 부담이 적습니다.', desc: '섬 안의 푸드 코트와 뷔페에서 가볍게 즐기는 베트남 대표 일상 메뉴입니다.' },
    vi: { name: 'Ẩm thực Việt Nam', tag: 'MÓN VIỆT', flavor: 'Thanh nhẹ, hài hòa rau thơm & nước dùng', serve: 'Khu ẩm thực & buffet', family: 'Hợp khẩu vị nhiều thế hệ', krTip: 'Có thể để riêng rau thơm nếu khách không quen mùi ngò.', desc: 'Những món quen thuộc giúp du khách dễ ăn và nạp lại năng lượng nhanh giữa các trò chơi.' },
  },
  {
    id: 'international',
    mediaKey: 'south-dish-crab-rice-real',
    ko: { name: '인터내셔널 & 볶음밥', tag: 'GLOBAL', flavor: '익숙하고 든든한 한 그릇', serve: '캐주얼 아울렛 · 뷔페', family: '아이와 함께 먹기 무난함', krTip: '매운맛 부담 없이 남녀노소 고루 선택하기 좋은 구성입니다.', desc: '볶음밥, 파스타, 간편 스낵 등 누구나 부담 없이 즐기기 좋은 메뉴군입니다.' },
    vi: { name: 'Món quốc tế & cơm chiên', tag: 'QUỐC TẾ', flavor: 'Dễ ăn, chắc bụng cho ngày dài', serve: 'Quầy ăn nhanh & khu buffet', family: 'Rất thân thiện với trẻ nhỏ', krTip: 'Ít cay, quen thuộc và tiện phục vụ nhanh giữa các phân khu.', desc: 'Lựa chọn an toàn bên cạnh các món bản địa khi đi cùng gia đình có bé nhỏ.' },
  },
  {
    id: 'drinks',
    mediaKey: 'ti-dish-tropical-fruit',
    ko: { name: '열대 과일 & 음료', tag: 'DRINKS', flavor: '시원한 코코넛과 제철 과일', serve: '비치 클럽 · 카페 별도 구매', family: '수분 보충에 필수', krTip: '야외 활동이 많으니 얼음 음료와 생수를 수시로 챙기세요.', desc: '무더운 섬 오후를 산뜻하게 식혀 주는 코코넛 워터, 주스, 과일 플래터입니다.' },
    vi: { name: 'Đồ uống & trái cây nhiệt đới', tag: 'GIẢI KHÁT', flavor: 'Ngọt mát tự nhiên từ dừa & trái cây', serve: 'Quầy café & beach club (tính phí riêng)', family: 'Giúp bù nước hiệu quả', krTip: 'Nên bổ sung nước mát thường xuyên khi vui chơi ngoài trời.', desc: 'Khoảnh khắc giải nhiệt dễ chịu bên hồ bơi hoặc dưới bóng dừa ven Bãi Trào.' },
  },
  {
    id: 'dessert',
    mediaKey: 'south-dish-coconut-ice-real',
    ko: { name: '아이스크림 & 디저트', tag: 'DESSERT', flavor: '부드럽고 고소한 달콤함', serve: '뷔페 디저트 · 스낵 부스', family: '물놀이 후 인기 간식', krTip: '시원한 코코넛 계열 디저트로 오후의 열기를 가라앉혀 보세요.', desc: '달콤한 과일과 아이스크림으로 혼똠의 하루를 산뜻하게 마무리하는 코너입니다.' },
    vi: { name: 'Kem dừa & tráng miệng', tag: 'TRÁNG MIỆNG', flavor: 'Béo dịu, mát lạnh sau giờ nắng', serve: 'Quầy tráng miệng & điểm ăn nhẹ', family: 'Rất được trẻ nhỏ yêu thích', krTip: 'Thích hợp thưởng thức vào đầu giờ chiều trước khi ra bãi biển.', desc: 'Điểm nhấn ngọt ngào khép lại bữa trưa trên đảo phiêu lưu Hòn Thơm.' },
  },
]);

/** Scene 11 — Before You Go: 10 verified practical travel guide groups */
export const HON_THOM_GUIDE = Object.freeze([
  { id: 'transfer', icon: 'cabin', mediaKey: 'south-cable-aerial-real', ko: { title: '혼똠 이동 방법', body: '안터이 역에서 해상 케이블카를 타고 이동합니다. 기상 상황에 따라 운행 시간이 변동될 수 있으니 출발 전 최신 공지를 확인하세요.', tip: '성수기에는 오전 시간대가 한결 여유롭습니다.' }, vi: { title: 'Di chuyển đến Hòn Thơm', body: 'Từ ga An Thới, du khách đi cáp treo vượt biển để sang đảo. Thời gian vận hành có thể thay đổi theo thời tiết, hãy kiểm tra thông báo trước giờ đi.', tip: 'Khung giờ sáng thường thoáng hơn và nắng đẹp dịu.' } },
  { id: 'swimwear', icon: 'tube', mediaKey: 'hon-thom-aquatopia-aerial', ko: { title: '수영복 및 복장 준비', body: '아쿠아토피아 이용 시 금속 장식이 없는 수영복과 편한 샌들, 갈아입을 여벌 옷을 준비해 주세요.', tip: '햇빛 차단을 위한 래시가드 착용이 편리합니다.' }, vi: { title: 'Chuẩn bị đồ bơi và trang phục', body: 'Nên mặc đồ bơi gọn nhẹ không gắn khóa kim loại cứng khi trượt máng nước và mang theo quần áo khô để thay sau khi tắm biển.', tip: 'Áo bơi chống nắng (rashguard) rất hữu ích cho cả người lớn và trẻ em.' } },
  { id: 'essentials', icon: 'palm', mediaKey: 'hon-thom-bai-trao-wide', ko: { title: '챙겨 가면 좋은 준비물', body: '자외선 차단제, 선글라스, 모자, 방수 팩, 개인 수건 등을 준비하면 하루 종일 쾌적합니다.', tip: '슬라이드 탑승 전 느슨한 물품은 모두 분리해 보관하세요.' }, vi: { title: 'Vật dụng cần mang theo', body: 'Kem chống nắng, kính râm, mũ rộng vành, túi chống nước cho điện thoại và khăn cá nhân giúp hành trình trọn vẹn hơn.', tip: 'Tháo rời phụ kiện lỏng trước khi tham gia các trò tốc độ cao.' } },
  { id: 'lockers', icon: 'gate', mediaKey: 'hon-thom-aqua-wave', ko: { title: '물품 보관함 및 탈의실', body: '워터파크 내부에 탈의실·샤워 공간과 유료 물품 보관함이 마련되어 있습니다. 위치와 이용료는 현장에서 확인하세요.', tip: '귀중품은 호텔 금고에 두고 최소한의 소지품만 챙기는 것이 좋습니다.' }, vi: { title: 'Tủ gửi đồ và khu vực thay đồ', body: 'Bên trong Aquatopia có khu thay đồ, tắm tráng và tủ khóa gửi đồ. Hãy kiểm tra vị trí và mức phí dịch vụ trực tiếp tại quầy.', tip: 'Nên để lại trang sức giá trị cao tại khách sạn.' } },
  { id: 'kids', icon: 'guide', mediaKey: 'hon-thom-aqua-kids', ko: { title: '어린이와 함께 즐길 때', body: '키즈 존과 얕은 파도풀, 유수풀을 중심으로 동선을 짜고 중간에 충분한 휴식 시간을 넣어 주세요.', tip: '아이용 구명조끼 및 보호자 동반 규정을 꼭 확인하세요.' }, vi: { title: 'Vui chơi cùng trẻ nhỏ', body: 'Ưu tiên khu nước nông trẻ em, sông lười và hồ sóng êm; xen kẽ thời gian nghỉ dưới bóng mát để bé không quá mệt.', tip: 'Luôn theo sát trẻ và tuân thủ quy định áo phao tại khu bơi.' } },
  { id: 'seniors', icon: 'tower', mediaKey: 'hon-thom-eagle-eye-tower', ko: { title: '부모님·시니어 동반 여행', body: '격렬한 슬라이드 대신 이글스 아이 전망대, 유수풀, 바이짜오 해변 산책, 산토 비치 클럽 휴식을 추천합니다.', tip: '더운 한낮에는 실내 뷔페나 그늘 좌석에서 여유롭게 쉬어 가세요.' }, vi: { title: 'Trải nghiệm cho người lớn tuổi', body: 'Có thể ưu tiên Mắt Đại Bàng, dạo mát Bãi Trào, ngồi nghỉ tại Santo Beach Club và ngắm cảnh biển thư thái.', tip: 'Tránh di chuyển nhiều dưới nắng gắt giữa trưa.' } },
  { id: 'dining-tip', icon: 'dining', mediaKey: 'culinary-island-table', ko: { title: '섬 내 식사 이용 팁', body: '점심 피크 시간(12시 전후)을 조금 피하면 뷔페와 카페를 훨씬 쾌적하게 이용할 수 있습니다.', tip: '구매한 티켓에 식사가 포함되어 있는지 사전에 확인하세요.' }, vi: { title: 'Ăn uống trên đảo', body: 'Nên dùng bữa sớm hoặc muộn hơn khung cao điểm buổi trưa để không gian thoải mái hơn.', tip: 'Kiểm tra kỹ loại vé của bạn đã bao gồm buffet hay chưa.' } },
  { id: 'extras', icon: 'compass', mediaKey: 'ti-act-kayak', ko: { title: '별도 비용이 발생할 수 있는 서비스', body: '물품 보관함, 수건 대여, 일부 해양 스포츠, 산토 비치 클럽 메뉴 및 추가 식음료는 별도 비용이 들 수 있습니다.', tip: '이용 전 현장 안내판에서 포함 여부를 확인하세요.' }, vi: { title: 'Dịch vụ có thể phát sinh chi phí', body: 'Tủ gửi đồ, thuê khăn, một số trò thể thao biển, đồ ăn/uống ngoài combo có thể tính phí riêng.', tip: 'Hỏi rõ nhân viên tại quầy trước khi sử dụng dịch vụ bổ sung.' } },
  { id: 'weather', icon: 'kayak', mediaKey: 'hon-thom-aqua-lazy-river', ko: { title: '날씨 및 야외 운영 유의사항', body: '강풍·번개·폭우 등 기상 악화 시 안전을 위해 케이블카, 롤러코스터, 수상 레저가 일시 중단될 수 있습니다.', tip: '우기(5~10월)에는 가벼운 방수 재킷을 준비하면 좋습니다.' }, vi: { title: 'Thời tiết & hoạt động ngoài trời', body: 'Gió mạnh, mưa dông hoặc sét có thể khiến cáp treo, tàu lượn hoặc hoạt động biển tạm dừng để đảm bảo an toàn.', tip: 'Mùa mưa nên mang theo áo mưa gọn nhẹ và túi chống ẩm.' } },
  { id: 'return-cable', icon: 'cabin', mediaKey: 'south-cable-an-thoi-real', ko: { title: '복귀 케이블카 시간 확인', body: '케이블카 운행 시간표는 계절과 정비 일정에 따라 달라집니다. 입장 시 당일 마지막 탑승 시간을 꼭 확인해 주세요.', tip: '마감 직전에는 대기 줄이 길어질 수 있어 여유 있게 역으로 이동하세요.' }, vi: { title: 'Theo dõi chuyến cáp treo trở về', body: 'Lịch vận hành cáp treo thay đổi theo mùa và kế hoạch bảo trì; hãy kiểm tra giờ chuyến cuối ngay khi đến đảo.', tip: 'Quay về ga sớm hơn để tránh xếp hàng đông vào cuối ngày.' } },
]);

export const HON_THOM_COPY = Object.freeze({
  ko: {
    backToMap: '푸꾸옥 지도로 돌아가기',
    parkMapBtn: '파크 맵',
    servicesCta: '여행 상품 둘러보기',
    s01: {
      eyebrow: 'HON THOM · PHU QUOC SOUTH',
      display: 'HON THOM',
      tagline: 'THE ISLAND OF ADVENTURE',
      title: '모험의 섬, 혼똠',
      lead: '케이블카에서 내려 에메랄드 바다와 워터파크, 숲속 목재 롤러코스터, 지중해풍 해변 라운지까지 하루가 온전히 모험이 되는 섬입니다.',
      cue: '스크롤하여 섬으로 내려가기',
      annotations: [
        { x: 28, y: 42, label: '아쿠아토피아 워터파크' },
        { x: 54, y: 34, label: '엑조티카 & 목재 롤러코스터' },
        { x: 70, y: 58, label: '바이짜오 & 산토 비치 클럽' },
      ],
    },
    s02: {
      eyebrow: 'CHOOSE YOUR ADVENTURE',
      title: '혼똠 탐험 지도',
      lead: '원하는 구역을 눌러 바로 이동하거나 아래로 스크롤해 전체 여정을 따라가세요. (※ 이해를 돕기 위한 안내용 개념도입니다.)',
      hint: '아이콘에 마우스를 올리거나 터치해 미리 보고, 눌러서 해당 분경으로 이동하세요.',
      goBtn: '이 구역으로 이동',
    },
    s03: {
      eyebrow: 'SIGNATURE EXPERIENCE 01 · AQUATOPIA',
      display: 'AQUATOPIA',
      title: '물결을 가르는 워터 월드',
      lead: '6개 테마 구역과 20여 종의 현대식 워터 슬라이드가 야자수 숲과 바다 사이에 펼쳐집니다.',
      phases: ['파크 진입', '타워 상승', '슬라이드 질주', '워터 스플래시', '파노라마'],
    },
    s04: {
      eyebrow: 'AQUATOPIA EXPLORER',
      title: '테마별 물놀이 어트랙션',
      lead: '스크롤하면 4개 테마 그룹이 차례로 열립니다. 아래 썸네일을 눌러 원하는 놀이기구를 직접 살펴보세요.',
      labels: { zone: '구역', feel: '특징', forWho: '추천 대상', format: '이용 형태', note: '안내' },
    },
    s05: {
      eyebrow: 'EXOTICA VILLAGE',
      title: '열대 숲과 목재 모험의 문',
      lead: '시원한 워터파크를 지나 짙은 야자수와 목재·청동 건축이 어우러진 모험 마을로 걸어 들어갑니다.',
    },
    s06: {
      eyebrow: 'SIGNATURE EXPERIENCE 02 · ROARING TIMBERS',
      title: '목사 분노 · 목재 롤러코스터',
      lead: '총연장 약 890m, 최고 시속 약 80km의 베트남 최초 목재 롤러코스터를 스크롤로 느껴 보세요.',
      skipMotion: '강한 움직임 건너뛰기',
      dragHint: '레일 위 열차를 드래그하거나 구간을 눌러 이동',
      note: '※ 화면은 실제 사진과 일러스트 트랙으로 재구성한 인터랙티브 연출이며 실제 POV 영상이 아닙니다.',
    },
    s07: {
      eyebrow: 'SIGNATURE EXPERIENCE 03 · EAGLE’S EYE',
      title: '이글스 아이 · 하늘 위의 시선',
      lead: '유리 캐빈을 따라 천천히 상승하며 혼똠과 안터이 군도의 수평선을 넓게 감상합니다.',
      panHint: '파노라마 위에서 좌우로 드래그해 주변 경관을 둘러보세요',
      resetBtn: '시선 초기화',
    },
    s08: {
      eyebrow: 'BAI TRAO · THE TROPICAL PLAYGROUND',
      title: '바이짜오 · 에메랄드빛 해변 여정',
      lead: '스크롤을 따라 고요한 모래사장에서 카약, 해양 액티비티, 비치 클럽 입구까지 수평으로 이동합니다.',
    },
    s09: {
      eyebrow: 'SANTO BEACH CLUB',
      title: '산토 비치 클럽 · 느린 오후의 예술',
      lead: '지중해풍 화이트 아치 너머로 펼쳐지는 해변 풀과 열대 휴식 공간입니다.',
    },
    s10: {
      eyebrow: 'ISLAND DINING',
      title: '섬에서 만나는 여섯 가지 식탁',
      lead: '망고 레스토랑 뷔페부터 해산물, 베트남 식사, 시원한 열대 음료와 디저트까지 확인해 보세요.',
      labels: { flavor: '풍미', serve: '이용 방식', family: '가족 팁', krTip: '한국인 팁' },
    },
    s11: {
      eyebrow: 'BEFORE YOU GO',
      title: '혼똠 방문 전 필수 가이드',
      lead: '복장, 물품 보관, 아이·부모님 동반 팁과 복귀 케이블카 확인 사항까지 한눈에 정리했습니다.',
    },
    s12: {
      eyebrow: 'YOUR NEXT ADVENTURE',
      title: '오늘의 모험을 실제 여정으로',
      lead: '케이블카부터 워터파크, 해변 휴식까지 혼똠의 하루를 내 일정에 맞게 설계해 보세요.',
      primaryCta: '여행 상품 둘러보기',
      secondaryCta: '푸꾸옥 지도로 돌아가기',
      visitedLabel: '오늘 둘러본 혼똠 구역',
    },
  },
  vi: {
    backToMap: 'Quay lại bản đồ Phú Quốc',
    parkMapBtn: 'Bản đồ đảo',
    servicesCta: 'Khám phá dịch vụ',
    s01: {
      eyebrow: 'HÒN THƠM · NAM PHÚ QUỐC',
      display: 'HÒN THƠM',
      tagline: 'THE ISLAND OF ADVENTURE',
      title: 'Hòn đảo phiêu lưu',
      lead: 'Vừa rời tuyến cáp treo vượt biển, một thế giới trọn vẹn từ công viên nước, tàu lượn gỗ giữa rừng đến bãi biển xanh ngọc và beach club đang mở ra.',
      cue: 'Cuộn xuống để tiếp cận hòn đảo',
      annotations: [
        { x: 28, y: 42, label: 'Aquatopia Water Park' },
        { x: 54, y: 34, label: 'Exotica & Tàu lượn gỗ' },
        { x: 70, y: 58, label: 'Bãi Trào & Santo Beach Club' },
      ],
    },
    s02: {
      eyebrow: 'CHOOSE YOUR ADVENTURE',
      title: 'Bản đồ khám phá Hòn Thơm',
      lead: 'Chọn trực tiếp bất kỳ khu vực nào để di chuyển ngay, hoặc cuộn xuống để khám phá trọn hành trình. (※ Sơ đồ hành trình minh họa.)',
      hint: 'Di chuột hoặc chạm vào từng biểu tượng để xem trước và nhấn để tới phân cảnh.',
      goBtn: 'Tới khu vực này',
    },
    s03: {
      eyebrow: 'TRẢI NGHIỆM 01 · AQUATOPIA',
      display: 'AQUATOPIA',
      title: 'Bước vào thế giới nước nhiệt đới',
      lead: '6 phân khu chủ đề cùng hơn 20 trò chơi trượt nước hiện đại nằm trọn giữa rặng dừa và đại dương.',
      phases: ['Tiến vào', 'Lên đỉnh tháp', 'Lướt máng nước', 'Tung bọt nước', 'Toàn cảnh'],
    },
    s04: {
      eyebrow: 'AQUATOPIA EXPLORER',
      title: 'Khám phá trò chơi theo nhóm',
      lead: 'Cuộn để chuyển qua 4 nhóm trải nghiệm; chạm thumbnail bên dưới để xem chi tiết từng trò chơi thực tế.',
      labels: { zone: 'Phân khu', feel: 'Cảm giác', forWho: 'Phù hợp', format: 'Hình thức', note: 'Lưu ý' },
    },
    s05: {
      eyebrow: 'EXOTICA VILLAGE',
      title: 'Bước qua cánh cổng phiêu lưu',
      lead: 'Rời làn nước mát, khung cảnh chuyển sang rừng nhiệt đới rậm rạp với kiến trúc gỗ mộc và đồng cổ điển.',
    },
    s06: {
      eyebrow: 'TRẢI NGHIỆM 02 · MỘC XÀ THỊNH NỘ',
      title: 'Tàu lượn gỗ Mộc Xà Thịnh Nộ',
      lead: 'Cảm nhận nhịp leo dốc, thả tốc độ khoảng 80 km/h và những khúc cua gỗ dài gần 890 m bằng thao tác cuộn.',
      skipMotion: 'Bỏ qua chuyển động mạnh',
      dragHint: 'Kéo đoàn tàu trên đường ray hoặc nhấn mốc để nhảy đoạn',
      note: '※ Hiệu ứng kết hợp ảnh thực tế và đường ray minh họa theo cuộn, không phải video POV thực địa.',
    },
    s07: {
      eyebrow: 'TRẢI NGHIỆM 03 · MẮT ĐẠI BÀNG',
      title: 'Nâng tầm nhìn trên toàn đảo',
      lead: 'Cabin kính từ từ nâng cao vượt tán cây, mở rộng đường chân trời và quần đảo xanh biếc phía Nam.',
      panHint: 'Kéo ngang trên ảnh để quan sát rộng hơn cảnh quan biển đảo',
      resetBtn: 'Đưa về giữa',
    },
    s08: {
      eyebrow: 'BÃI TRÀO · THE TROPICAL PLAYGROUND',
      title: 'Hành trình ngang dọc Bãi Trào',
      lead: 'Cuộn để lướt dọc dải cát trắng từ khu nghỉ ngơi, chèo kayak, thể thao biển đến lối vào Santo Beach Club.',
    },
    s09: {
      eyebrow: 'SANTO BEACH CLUB',
      title: 'Nghệ thuật thư giãn bên bờ biển',
      lead: 'Khung cửa vòm trắng ngập nắng mở ra hồ bơi ven biển và không gian lounge mang cảm hứng Địa Trung Hải.',
    },
    s10: {
      eyebrow: 'ẨM THỰC TRÊN ĐẢO',
      title: 'Sáu lựa chọn ăn uống tại Hòn Thơm',
      lead: 'Từ buffet Mango Restaurant giữa hai phân khu đến hải sản, món Việt, đồ uống mát lạnh và tráng miệng.',
      labels: { flavor: 'Hương vị', serve: 'Phục vụ', family: 'Gia đình', krTip: 'Gợi ý khách Hàn' },
    },
    s11: {
      eyebrow: 'BEFORE YOU GO',
      title: 'Cẩm nang vui chơi Hòn Thơm',
      lead: 'Tổng hợp 10 nhóm lưu ý thực tế về trang phục, tủ đồ, gia đình, chi phí phát sinh và giờ cáp treo trở về.',
    },
    s12: {
      eyebrow: 'YOUR NEXT ADVENTURE',
      title: 'Biến hành trình thành chuyến đi thực tế',
      lead: 'Kết nối vé cáp treo, công viên nước, trải nghiệm biển đảo hay tour riêng theo nhịp của bạn.',
      primaryCta: 'Khám phá dịch vụ',
      secondaryCta: 'Trở về bản đồ Phú Quốc',
      visitedLabel: 'Các khu vực bạn vừa khám phá',
    },
  },
});
