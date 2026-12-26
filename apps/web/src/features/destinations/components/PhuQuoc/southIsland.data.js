/**
 * WEB-PQ — SC05 / AREA 04 — SOUTH ISLAND (`nam-dao`)
 * Concept: FROM SUNLIGHT TO STARLIGHT (VI: Từ nắng biển đến ánh sao · KO: 햇살에서 별빛까지)
 *
 * Factual & Governance guarantees:
 * - Zero fake prices, zero fake restaurants, zero fake reviews, zero booking forms.
 * - Prison historical facts verified (1949–50 French era, 1966–67 expansion ~400ha,
 *   1973–75 closure, July 11 1995 National Monument & Special National Monument).
 *   Zero AI historical images, zero gamification, zero commerce CTA inside Ch04.
 * - Cable car verified: 3-rope over-sea line 7,899.9m (~15 min) connecting An Thoi to Hon Thom.
 *   Hon Thom opens its own dedicated world (`onSwitchWorld('hon-thom')`) without auto-jumping.
 * - Kiss Bridge & Night Shows: no hardcoded fixed showtimes/fireworks schedules; explicitly notes
 *   seasonal schedules/day-off variations; does NOT claim sun always sets dead-center between spans.
 * - Bai Sao uses ZERO starfish photography (starfish belongs to Rach Vem in the North).
 * - Bai Khem distinguishes public beachfront from private resort-only areas.
 * - Dishes distinguish Phu Quoc island specialties vs South Island dining experiences vs street/dessert.
 */

export const SOUTH_ISLAND_WORLD_ID = 'nam-dao';
export const SOUTH_ISLAND_SERVICES_ROUTE = '/destinations/phu-quoc/itinerary';
export const HON_THOM_WORLD_ID = 'hon-thom';

export const SOUTH_CHAPTERS = Object.freeze([
  { id: 'welcome', code: '01', period: 'day', ko: '남부 해안', vi: 'Mở đầu' },
  { id: 'bai-sao', code: '02', period: 'day', ko: '바이사오', vi: 'Bãi Sao' },
  { id: 'bai-khem', code: '03', period: 'day', ko: '바이켐', vi: 'Bãi Khem' },
  { id: 'memory', code: '04', period: 'heritage', ko: '역사 유적', vi: 'Di tích' },
  { id: 'cable-car', code: '05', period: 'day', ko: '케이블카', vi: 'Cáp treo' },
  { id: 'sunset-town', code: '06', period: 'sunset', ko: '선셋 타운', vi: 'Sunset Town' },
  { id: 'kiss-bridge', code: '07', period: 'sunset', ko: '키스 브릿지', vi: 'Cầu Hôn' },
  { id: 'night-show', code: '08', period: 'night', ko: '밤의 축제', vi: 'Về đêm' },
  { id: 'taste', code: '09', period: 'night', ko: '남부 미식', vi: 'Ẩm thực' },
  { id: 'farewell', code: '10', period: 'night', ko: '빛의 여운', vi: 'Khép lại' },
]);

export const SOUTH_MEDIA = Object.freeze({
  opening: 'south-bai-sao-aerial-real',
  baiSaoAerial: 'south-bai-sao-aerial-real',
  baiSaoShore: 'south-bai-sao-shore-real',
  baiKhemBeach: 'postcard-slow-living',
  baiKhemLagoon: 'postcard-detail-lagoon-retreat',
  baiKhemPearl: 'postcard-pearl-nature',
  baiKhemDinner: 'culinary-dinner-sea',
  prisonWire: 'south-prison-wire-real',
  prisonGate: 'south-prison-gate-real',
  cableStation: 'south-cable-station-real',
  cableAnThoi: 'south-cable-an-thoi-real',
  cableAerial: 'south-cable-aerial-real',
  honThomAerial: 'wonder-hon-thom-aerial',
  sunsetTownDay: 'south-sunset-town-day-real',
  sunsetTownHarbor: 'postcard-detail-sunset-town',
  sunsetTownHero: 'wonder-sunset-town',
  kissBridgeGold: 'south-kiss-bridge-gold-real',
  kissBridgeSil: 'south-kiss-bridge-sil-real',
  kissBridgeTwilight: 'south-kiss-bridge-twilight-real',
  kissSeaFireworks: 'south-kiss-sea-fireworks-real',
  kissSeaTheater: 'south-kiss-sea-theater-real',
  campanileNight: 'south-campanile-night-real',
});

/** Chapter 02 — Bai Sao (4 verified themes, zero starfish!) */
export const BAI_SAO_THEMES = Object.freeze([
  {
    id: 'white-sand',
    icon: 'sun',
    x: 28,
    y: 54,
    mediaKey: 'south-bai-sao-shore-real',
    ko: {
      badge: '01 · 백사장 휴식',
      title: '고운 백사장에서의 휴식',
      short: '백사장 휴식',
      bestTime: '08:00 – 10:30',
      bestFor: '커플 · 가족 · 휴양',
      season: '11~4월 건기 추천',
      desc: '반달 모양으로 부드럽게 이어진 하얀 모래밭에서 파도 소리를 들으며 느긋한 오후를 보내기 좋습니다.',
      highlights: [
        '발에 닿는 감촉이 부드러운 고운 모래 곡선 해안',
        '야자수 그늘과 해변 의자 구역에서 즐기는 여유로운 휴식',
        '오전 시간대 한적하게 산책하며 바다 풍경 감상 가능',
      ],
      tip: '건기(11~4월) 낮에는 모래가 눈부시게 빛나므로 선글라스와 모자를 챙겨 주세요.',
    },
    vi: {
      badge: '01 · CÁT TRẮNG',
      title: 'Thư giãn trên dải cát trắng',
      short: 'Cát trắng',
      bestTime: '08:00 – 10:30',
      bestFor: 'Cặp đôi · Gia đình',
      season: 'Tháng 11 – 4',
      desc: 'Đường bờ biển cong mềm mại với cát trắng mịn là nơi lý tưởng để tản bộ, đọc sách và nghỉ ngơi dưới nắng biển.',
      highlights: [
        'Dải cát mịn uốn hình lưỡi liềm ôm trọn mặt vịnh thoáng rộng',
        'Có khu vực bóng râm hàng dừa và ghế nghỉ dọc bờ biển',
        'Buổi sáng dịu nắng, không gian yên tĩnh thích hợp đi dạo chân trần',
      ],
      tip: 'Mùa khô (tháng 11–4) nắng sáng mạnh, nên chuẩn bị mũ rộng vành và kính râm.',
    },
  },
  {
    id: 'crystal-water',
    icon: 'waves',
    x: 52,
    y: 44,
    mediaKey: 'south-bai-sao-aerial-real',
    ko: {
      badge: '02 · 옥빛 바다',
      title: '투명한 옥빛 수심',
      short: '옥빛 바다',
      bestTime: '09:00 – 14:30',
      bestFor: '가족 · 물놀이 입문자',
      season: '바람 잔잔한 날',
      desc: '수심이 얕고 완만한 편이라 아이와 함께하는 가족이나 가볍게 물놀이를 즐기는 여행객에게 편안합니다.',
      highlights: [
        '해안에서 멀지 않은 구간까지 완만하게 이어지는 얕은 수심',
        '맑은 날에는 수면 아래 모래 결이 보일 만큼 높은 투명도',
        '수영 구역과 보트 통행 구역이 부표로 구분되어 있음',
      ],
      tip: '파도 세기는 계절 바람에 따라 달라지므로 입수 전 안전 깃발을 확인하세요.',
    },
    vi: {
      badge: '02 · NƯỚC XANH NGỌC',
      title: 'Mặt nước nông trong xanh',
      short: 'Nước xanh ngọc',
      bestTime: '09:00 – 14:30',
      bestFor: 'Gia đình · Tắm biển',
      season: 'Ngày gió nhẹ',
      desc: 'Độ dốc đáy cát thoải và nước tương đối lặng giúp gia đình lẫn cặp đôi dễ dàng tận hưởng làn nước mát lành.',
      highlights: [
        'Độ sâu tăng chậm, dễ chịu cho trẻ nhỏ và người thích tắm nhẹ nhàng',
        'Những ngày trời quang, sắc nước chuyển xanh ngọc trong suốt',
        'Vùng bơi an toàn được ngăn riêng với luồng ca-nô bằng phao nổi',
      ],
      tip: 'Độ êm của sóng thay đổi theo hướng gió mùa; hãy quan sát cờ cảnh báo trước khi xuống nước.',
    },
  },
  {
    id: 'activities',
    icon: 'sail',
    x: 56,
    y: 58,
    mediaKey: 'postcard-detail-wooden-boat',
    ko: {
      badge: '03 · 해양 활동',
      title: '가볍게 즐기는 해양 액티비티',
      short: '해양 활동',
      bestTime: '09:30 – 16:00',
      bestFor: '친구 · 활동파 커플',
      season: '파고 낮은 건기',
      desc: '현지 기상과 운영 여건에 맞춰 패들보드(SUP), 카약 등 가벼운 수상 레저를 즐길 수 있습니다.',
      highlights: [
        '잔잔한 만을 따라 천천히 노 젓는 SUP·카약 체험',
        '구명조끼와 기본 안내를 받은 뒤 지정 수역 내에서 이용',
        '파도가 높은 날에는 안전을 위해 현장 운영이 중단될 수 있음',
      ],
      tip: '안전 장비를 착용하고 지정된 수영 구역과 보트 이동 구역을 구분해 이용해 주세요.',
    },
    vi: {
      badge: '03 · HOẠT ĐỘNG BIỂN',
      title: 'Hoạt động biển nhẹ nhàng',
      short: 'Hoạt động biển',
      bestTime: '09:30 – 16:00',
      bestFor: 'Nhóm bạn · Cặp đôi',
      season: 'Biển êm mùa khô',
      desc: 'Tùy điều kiện thời tiết và đơn vị vận hành tại bãi, du khách có thể trải nghiệm chèo SUP hoặc kayak ven bờ.',
      highlights: [
        'Chèo SUP hoặc kayak thư thả dọc mặt vịnh êm sóng ven bờ',
        'Mặc áo phao và nghe hướng dẫn trước khi rời bãi cát',
        'Hoạt động có thể tạm dừng nếu gió mạnh hoặc sóng lớn',
      ],
      tip: 'Luôn mặc áo phao và giữ khoảng cách an toàn khỏi luồng di chuyển của ca-nô.',
    },
  },
  {
    id: 'picture-perfect',
    icon: 'camera',
    x: 42,
    y: 72,
    mediaKey: 'climate-family-lagoon',
    ko: {
      badge: '04 · 포토 스팟',
      title: '빛이 고운 사진 명소',
      short: '포토 스팟',
      bestTime: '09:00 – 11:00',
      bestFor: '사진 · 커플 스냅',
      season: '맑은 오전 하늘',
      desc: '오전 9~11시 사이의 부드러운 햇살 아래에서는 하얀 모래와 청록빛 바다의 색 대비가 가장 또렷하게 담깁니다.',
      highlights: [
        '부드러운 사광이 모래 결 과 바다의 청록색 층위를 또렷하게 표현',
        '기울어진 야자수와 먼 산능선이 어우러진 자연스러운 구도',
        '한낮의 강한 역광을 피하고 오전 시간대에 촬영 추천',
      ],
      tip: '해안 그네나 야자수 그늘은 대기 줄이 생길 수 있어 이른 방문을 권합니다.',
    },
    vi: {
      badge: '04 · GÓC CHỤP ĐẸP',
      title: 'Góc chụp ánh sáng trong trẻo',
      short: 'Góc chụp đẹp',
      bestTime: '09:00 – 11:00',
      bestFor: 'Chụp ảnh · Cặp đôi',
      season: 'Sáng trời trong',
      desc: 'Khoảng 9:00–11:00 sáng mang lại góc nắng đẹp nhất để giữ trọn độ trong của nước và màu cát tự nhiên.',
      highlights: [
        'Ánh nắng xiên nhẹ giúp nổi bật dải màu cát trắng – xanh ngọc',
        'Hàng dừa nghiêng và triền núi xanh tạo chiều sâu tự nhiên cho khung hình',
        'Nên tránh nắng đứng bóng giữa trưa để giữ da và bầu trời dịu mắt',
      ],
      tip: 'Đi sớm giúp dễ có khung hình thoáng đãng, tránh đông đúc giữa trưa.',
    },
  },
]);

/** Chapter 03 — Bai Khem (4 Luxury Editorial themes; clearly distinguishes public vs resort-only!) */
export const BAI_KHEM_THEMES = Object.freeze([
  {
    id: 'beach',
    mediaKey: 'postcard-slow-living',
    ko: {
      badge: '01 · THE BEACH',
      title: '숲이 감싸 안은 반원형 해안',
      desc: '바이사오보다 한층 차분하고 프라이빗한 분위기가 매력입니다. 고요한 파도와 고운 모래가 느린 하루의 리듬을 만듭니다.',
      access: '공용 해변 구간과 리조트 전용 구역이 나뉘어 있습니다.',
    },
    vi: {
      badge: '01 · BỜ BIỂN',
      title: 'Đường cong yên bình giữa hai dải rừng xanh',
      desc: 'Trầm lắng và riêng tư hơn Bãi Sao, Bãi Khem giữ trọn cảm giác thư thái nhẹ nhàng của một vịnh biển nghỉ dưỡng.',
      access: 'Khu bãi biển công cộng tách biệt rõ với khu vực dành riêng cho khách lưu trú resort.',
    },
  },
  {
    id: 'architecture',
    mediaKey: 'postcard-detail-lagoon-retreat',
    ko: {
      badge: '02 · ARCHITECTURE',
      title: '자연과 조화를 이루는 휴양 건축',
      desc: '열대 수목과 곡선 수영장, 밝은 석재 파사드가 어우러져 이국적인 휴양 풍경을 이룹니다.',
      access: '리조트 내부 시설(예: JW 메리어트 등)은 투숙객 또는 사전 예약 이용객 전용입니다.',
    },
    vi: {
      badge: '02 · KIẾN TRÚC',
      title: 'Không gian nghỉ dưỡng giao hòa thiên nhiên',
      desc: 'Những mái vòm sáng màu, hồ bơi uốn cong và vườn nhiệt đới tạo nên diện mạo sang trọng nhưng không ồn ào.',
      access: 'Khu nội khu resort (như JW Marriott Phu Quoc) giới hạn cho khách lưu trú hoặc đặt dịch vụ trước.',
    },
  },
  {
    id: 'romantic',
    mediaKey: 'culinary-dinner-sea',
    ko: {
      badge: '03 · ROMANTIC ESCAPE',
      title: '둘만을 위한 해변의 저녁 시간',
      desc: '황혼 무렵 잔잔한 바다 바람 속에서 즐기는 조용한 디너는 허니문과 기념일 여행객에게 가장 사랑받는 순간입니다.',
      access: '프라이빗 다이닝은 사전 문의 및 예약이 필요합니다.',
    },
    vi: {
      badge: '03 · CẶP ĐÔI',
      title: 'Khoảnh khắc riêng tư bên bàn tiệc ven biển',
      desc: 'Dịp trăng mật hoặc kỷ niệm trở nên trọn vẹn hơn với bữa tối nhẹ nhàng dưới ánh đèn dịu sát mặt sóng.',
      access: 'Không gian bàn tiệc riêng cần liên hệ đặt trước với khu nghỉ dưỡng.',
    },
  },
  {
    id: 'family',
    mediaKey: 'postcard-pearl-nature',
    ko: {
      badge: '04 · FAMILY RETREAT',
      title: '세대가 함께 머무는 여유로운 휴식',
      desc: '완만한 백사장과 한적한 주변 환경 덕분에 부모님과 어린이가 모두 무리 없이 쉬어 갈 수 있습니다.',
      access: '이동이 편한 해안 산책로와 휴게 공간을 중심으로 일정을 구성하세요.',
    },
    vi: {
      badge: '04 · GIA ĐÌNH',
      title: 'Nhịp nghỉ dưỡng êm dịu cho cả gia đình',
      desc: 'Môi trường sạch sẽ, ít xô bồ và sóng hiền giúp người lớn tuổi lẫn trẻ nhỏ dễ dàng tận hưởng trọn ngày.',
      access: 'Nên ưu tiên di chuyển gọn và nghỉ ngơi xen kẽ trong khung giờ nắng gắt.',
    },
  },
]);

/** Chapter 04 — Memory of the Island (Factual, solemn, zero gamification, zero sales CTA!) */
export const PRISON_TIMELINE = Object.freeze([
  {
    year: '1949–1950',
    mediaKey: 'south-prison-gate-real',
    ko: {
      title: '초기 시설 건립 (까이즈아 수용소)',
      body: '프랑스 식민 시기(1949~1950년 무렵) 독립운동가들을 구금하기 위해 세워진 시설이 역사의 출발점입니다.',
    },
    vi: {
      title: 'Giai đoạn đầu — Nhà lao Cây Dừa',
      body: 'Được thực dân Pháp xây dựng khoảng năm 1949–1950 để giam giữ các chiến sĩ yêu nước và tù chính trị.',
    },
  },
  {
    year: '1966–1967',
    mediaKey: 'south-prison-wire-real',
    ko: {
      title: '대규모 확장과 시련의 기억',
      body: '약 400ha 규모로 확장되며 남부 최대 포로수용소가 되었고, 32,000~40,000명 이상의 포로들이 이곳에 구금되었습니다.',
    },
    vi: {
      title: 'Mở rộng trại giam tù binh (1966–1967)',
      body: 'Mở rộng lên khoảng 400 ha — trở thành trại giam tù binh lớn nhất miền Nam thời bấy giờ, từng giam giữ hơn 32.000 đến 40.000 tù binh.',
    },
  },
  {
    year: '1973–1995',
    mediaKey: 'south-prison-wire-real',
    ko: {
      title: '폐쇄와 국가 특별 유적 지정',
      body: '1973년 파리 협정 이후 해체되었으며, 1995년 7월 11일 국가 역사 유적(이후 국가 특별 유적)으로 지정되어 추모와 교육의 공간으로 보존되고 있습니다.',
    },
    vi: {
      title: 'Giải thể & công nhận di tích đặc biệt',
      body: 'Chấm dứt hoạt động sau Hiệp định Paris (1973) và năm 1975; ngày 11/7/1995 được công nhận là Di tích lịch sử cấp Quốc gia (sau này là Di tích quốc gia đặc biệt).',
    },
  },
]);

/** Chapter 05 — Above the Ocean: Cable Car Phases (7,899.9m verified!) */
export const CABLE_STOPS = Object.freeze([
  {
    id: 'station',
    at: 0.08,
    mediaKey: 'south-cable-station-real',
    ko: { label: '안터이 역', title: '지중해·로마 양식의 출발역', desc: '안터이 역에서 시작되는 3선 해상 케이블카는 붉은 벽돌과 아치형 회랑으로 남부의 상징적인 관문을 이룹니다.' },
    vi: { label: 'Ga An Thới', title: 'Khởi hành từ nhà ga kiến trúc La Mã', desc: 'Ga xuất phát gây ấn tượng với những vòm cuốn cổ điển và cột đá vững chãi trước khi đưa cabin vút lên mặt biển.' },
  },
  {
    id: 'an-thoi-bay',
    at: 0.30,
    mediaKey: 'south-cable-an-thoi-real',
    ko: { label: '안터이 항구', title: '어선 위를 가로지르는 첫 비상', desc: '발아래로 수백 척의 목조 어선과 해안 마을이 멀어지며 360도 해상 전망이 열립니다.' },
    vi: { label: 'Vịnh An Thới', title: 'Lướt qua những đoàn thuyền cá đầy màu sắc', desc: 'Vừa rời ga, tầm mắt mở rộng xuống vịnh tàu cá An Thới tấp nập và dải bờ đá xanh mướt.' },
  },
  {
    id: 'archipelago',
    at: 0.54,
    mediaKey: 'south-cable-aerial-real',
    ko: { label: '안터이 군도', title: '총연장 7,899.9m의 바다 위 여정', desc: '혼드아와 혼조이 섬을 지나 혼똔까지 약 15분. 기네스 인증 최장 3선 케이블카로 청록빛 군도를 한눈에 담습니다.' },
    vi: { label: 'Quần đảo An Thới', title: '7.899,9 m vượt biển giữa mây và đảo', desc: 'Tuyến cáp treo 3 dây dài nhất thế giới (~15 phút) băng qua Hòn Dừa và Hòn Rỏi, mở trọn sắc nước xanh ngọc phía dưới.' },
  },
  {
    id: 'hon-thom',
    at: 0.78,
    mediaKey: 'wonder-hon-thom-aerial',
    ko: { label: '혼똔 연결', title: '남쪽 섬 세계로 이어지는 관문', desc: '케이블카 종착지인 혼똔은 지도 내 독립 탐험 권역으로 준비되어 있습니다. 원하실 때 바로 이동해 보세요.' },
    vi: { label: 'Tới Hòn Thơm', title: 'Điểm nối sang thế giới đảo Hòn Thơm', desc: 'Điểm dừng cuối tuyến là đảo Hòn Thơm — đã có khu vực khám phá riêng trên bản đồ để bạn chuyển tiếp bất cứ lúc nào.' },
  },
]);

/** Chapter 06 — Sunset Town (5 real landmarks!) */
export const SUNSET_TOWN_SPOTS = Object.freeze([
  {
    id: 'panorama',
    x: 18,
    y: 44,
    mediaKey: 'south-sunset-town-day-real',
    ko: { name: '해안 파노라마', tag: '지중해풍 언덕', desc: '아말피 해안을 떠올리게 하는 다채로운 파스텔 톤 건물들이 바다를 향해 계단식으로 펼쳐집니다.', tip: '오후 늦은 시간 해안 산책로에서 전체 곡선을 담아 보세요.' },
    vi: { name: 'Toàn cảnh bờ biển', tag: 'Kiến trúc Địa Trung Hải', desc: 'Những dãy nhà nhiều sắc màu xếp tầng trên triền đồi hướng thẳng ra mặt biển xanh thẳm.', tip: 'Góc nhìn rộng từ bờ biển vào cuối chiều lên màu rất hài hòa.' },
  },
  {
    id: 'campanile',
    x: 82,
    y: 34,
    mediaKey: 'south-campanile-night-real',
    ko: { name: '캄파닐레 시계탑', tag: '랜드마크', desc: '붉은 벽돌과 청록빛 지붕이 어우러진 시계탑은 낮과 밤 모두 선셋 타운의 중심 좌표를 잡아 줍니다.', tip: '점등 직후 푸른 하늘과 따뜻한 시계탑 조명의 대비가 선명합니다.' },
    vi: { name: 'Tháp đồng hồ Campanile', tag: 'Biểu tượng kiến trúc', desc: 'Tòa tháp gạch đỏ mái ngọc nổi bật giữa đường chân trời Sunset Town từ lúc nắng chiều tới đêm khuya.', tip: 'Khoảnh khắc ngay khi lên đèn tạo độ tương phản màu sắc đẹp nhất.' },
  },
  {
    id: 'harbor',
    x: 44,
    y: 66,
    mediaKey: 'postcard-detail-sunset-town',
    ko: { name: '해안 광장과 골목', tag: '도보 산책', desc: '돌계단과 아치 회랑 사이로 바다 전망 카페와 아담한 광장이 이어져 천천히 걷기 좋습니다.', tip: '경사진 구간이 많아 편한 샌들이나 운동화를 권합니다.' },
    vi: { name: 'Quảng trường & phố bậc thang', tag: 'Dạo bộ & cà phê', desc: 'Các con dốc nhỏ, vòm đá và bậc thang nối liền không gian quán cà phê hướng biển thoáng đãng.', tip: 'Địa hình dốc nhiều nên ưu tiên giày êm chân để thoải mái dạo bộ.' },
  },
  {
    id: 'gallery',
    x: 62,
    y: 52,
    mediaKey: 'wonder-sunset-town',
    ko: { name: '선 시그니처 & 해안 거리', tag: '문화·건축', desc: '화려한 모자이크와 벽화, 조각 작품이 어우러진 거리 자체가 하나의 야외 미술관처럼 느껴집니다.', tip: '건축 디테일을 보며 천천히 걸으면 짧은 시간에도 풍부한 사진을 남길 수 있습니다.' },
    vi: { name: 'Sun Signature & phố nghệ thuật', tag: 'Không gian trưng bày', desc: 'Bức tường phù điêu, màu sơn rực rỡ và quảng trường tạo nên hành trình thị giác như một bảo tàng mở.', tip: 'Ánh sáng chéo buổi chiều làm nổi rõ chiều sâu kiến trúc.' },
  },
  {
    id: 'vui-fest',
    x: 32,
    y: 58,
    mediaKey: 'south-kiss-bridge-twilight-real',
    ko: { name: 'VUI-Fest 해변 야시장', tag: '저녁 산책', desc: '바닷바람이 부는 해안선을 따라 간식과 기념품, 거리 공연이 어우러지는 활기찬 야간 명소입니다.', tip: '공연과 운영 시간은 시즌에 따라 변동되므로 방문 전 현지 일정을 확인하세요.' },
    vi: { name: 'Chợ đêm VUI-Fest Bazaar', tag: 'Phố đêm ven biển', desc: 'Không gian ẩm thực đường phố, quà lưu niệm và tiết mục đường phố sôi động ngay sát bờ biển Nam đảo.', tip: 'Giờ mở cửa và lịch diễn thay đổi theo mùa — nên kiểm tra lại trước khi ghé.' },
  },
]);

/** Chapter 07 — Kiss Bridge Sun Dial Stages */
export const SUN_DIAL_STAGES = Object.freeze([
  { id: 'daylight', at: 0.08, ko: '낮빛', vi: 'Ban ngày' },
  { id: 'golden', at: 0.30, ko: '골든 아워', vi: 'Giờ vàng' },
  { id: 'moment', at: 0.54, ko: '노을의 절정', vi: 'Hoàng hôn' },
  { id: 'blue', at: 0.78, ko: '블루 아워', vi: 'Chạng vạng' },
]);

/** Chapter 08 — Night Spectacular Phases */
export const NIGHT_SCENES = Object.freeze([
  {
    id: 'city-lights',
    mediaKey: 'south-kiss-bridge-twilight-real',
    ko: { kicker: 'PHASE 01 · CITY LIGHTS', title: '빛으로 물드는 지중해의 밤', body: '분홍빛 노을이 잦아들면 언덕의 창문과 해안선 조명이 하나둘 켜지며 선셋 타운이 보석처럼 빛납니다.' },
    vi: { kicker: 'PHASE 01 · PHỐ LÊN ĐÈN', title: 'Thị trấn Hoàng Hôn chuyển mình trong ánh sáng', body: 'Khi sắc hồng tím nhạt dần trên mặt biển, hàng nghìn ánh đèn vàng ôm trọn triền đồi và bờ vịnh.' },
  },
  {
    id: 'kiss-of-sea',
    mediaKey: 'south-kiss-sea-theater-real',
    ko: { kicker: 'PHASE 02 · THE SHOW', title: '키스 오브 더 씨 수상 멀티미디어 공연', body: '반원형 야외 해상 무대에서 물과 불, 레이저, 음악이 어우러집니다. (※ 정기 휴연일 및 시즌별 운영 일정은 사전 확인이 필요합니다.)' },
    vi: { kicker: 'PHASE 02 · BIỂU DIỄN', title: 'Sân khấu đa phương tiện Kiss of the Sea', body: 'Khán đài hướng biển kết hợp nước, lửa, ánh sáng laser và âm nhạc. (※ Lịch nghỉ định kỳ và giờ diễn thay đổi theo mùa, cần kiểm tra trước khi đặt.)' },
  },
  {
    id: 'fireworks',
    mediaKey: 'south-kiss-sea-fireworks-real',
    ko: { kicker: 'PHASE 03 · FIREWORKS', title: '밤하늘과 바다 위에 번지는 불꽃의 여운', body: '밤하늘의 불꽃과 수면 반사가 천천히 피어오르며 남부의 밤을 수놓습니다.' },
    vi: { kicker: 'PHASE 03 · PHÁO HOA', title: 'Ánh sáng pháo hoa phản chiếu xuống mặt vịnh', body: 'Từng chùm pháo hoa bay lên, nở sáng và phản chiếu êm ái trên mặt nước.' },
  },
  {
    id: 'night-market',
    mediaKey: 'west-night-market-seafood-real',
    ko: { kicker: 'PHASE 04 · NIGHT MARKET', title: '해변을 따라 이어지는 야시장의 활기', body: '공연의 여운을 안고 내려온 해안 거리에서는 따뜻한 간식과 현지 길거리 음식이 밤의 여행을 마무리합니다.' },
    vi: { kicker: 'PHASE 04 · CHỢ ĐÊM', title: 'Không khí ấm áp dọc phố đêm ven biển', body: 'Sau chương trình nghệ thuật, phố đêm bên biển là nơi thong thả dạo bước và thưởng thức món nóng.' },
  },
]);

/** Chapter 09 — Taste of the South (8 UNIQUE dishes grouped cleanly into 4 categories!) */
export const SOUTH_DISH_GROUPS = Object.freeze([
  { id: 'all', ko: '전체', vi: 'Tất cả' },
  { id: 'local', ko: '현지 대표', vi: 'Hương vị địa phương' },
  { id: 'seafood', ko: '해산물', vi: 'Hải sản' },
  { id: 'street', ko: '거리 음식', vi: 'Đường phố' },
  { id: 'dessert', ko: '디저트', vi: 'Món ngọt' },
]);

export const SOUTH_DISHES = Object.freeze([
  {
    id: 'bun-quay',
    group: 'local',
    mediaKey: 'north-ed-dish-bunquay',
    ko: { origin: '푸꾸옥 대표 특산', name: '분꿔이', viName: 'Bún quậy', ingredients: '생면, 다진 새우·오징어 완자, 쪽파, 자가 제조 소스', flavor: '맑고 시원한 감칠맛과 깔끔한 바다 향', method: '주문 즉시 면을 뽑아 끓는 육수에 익혀 냄', enjoy: '소금·설탕·라임·고추를 직접 섞은 소스에 찍어 드세요.', krNote: '맑은 국물과 조절 가능한 맵기 덕분에 한국인 여행객에게 부담이 적습니다.', allergy: '갑각류 · 연체류' },
    vi: { origin: 'Đặc sản Phú Quốc', name: 'Bún quậy', viName: 'Bún quậy Phú Quốc', ingredients: 'Bún tươi ép nóng, chả tôm mực quết tay, hành lá, nước chấm tự pha', flavor: 'Thanh ngọt tự nhiên, thơm mùi hải sản tươi', method: 'Ép bún tại chỗ rồi chan nước dùng sôi lên chả tôm mực', enjoy: 'Tự pha chén muối tắc đường ớt theo khẩu vị riêng.', krNote: 'Nước dùng trong và độ cay tự chỉnh, rất hợp vị khách Hàn.', allergy: 'Giáp xác · Mực' },
  },
  {
    id: 'bun-ken',
    group: 'local',
    mediaKey: 'west-dish-bun-ken',
    ko: { origin: '푸꾸옥 전통 아침', name: '분껜', viName: 'Bún kèn', ingredients: '다진 바다생선, 코코넛 밀크, 카레 향신료, 채 썬 파파야', flavor: '부드럽고 고소한 코코넛 풍미와 은은한 향신료', method: '생선을 볶아 코코넛 밀크 육수로 진하게 끓여 냄', enjoy: '아삭한 허브와 그린 파파야를 곁들여 가볍게 비벼 드세요.', krNote: '생선 향이 부드럽게 감싸져 이국적인 아침 식사로 좋습니다.', allergy: '어류 · 피시소스' },
    vi: { origin: 'Đặc sản Phú Quốc', name: 'Bún kèn', viName: 'Bún kèn', ingredients: 'Cá biển xay nhuyễn, nước cốt dừa, gia vị cà ri nhẹ, đu đủ bào', flavor: 'Béo dịu thanh thoát, cân bằng cùng rau sống giòn mát', method: 'Xào thơm cá biển rồi nấu cùng nước cốt dừa vàng óng', enjoy: 'Ăn kèm giá, rau thơm, đu đủ xanh bào và chút nước mắm.', krNote: 'Vị béo nhẹ không gắt, dễ trải nghiệm vào buổi sáng.', allergy: 'Cá · Nước mắm' },
  },
  {
    id: 'grilled-fish',
    group: 'seafood',
    mediaKey: 'culinary-seafood-grill',
    ko: { origin: '남부 해안 해산물', name: '생선·해산물 숯불 구이', viName: 'Cá sòng & hải sản nướng', ingredients: '제철 바다생선, 레몬그라스, 마늘, 후추 소금', flavor: '노릇한 불향과 담백하고 촉촉한 흰살', method: '양념을 과하지 않게 발라 숯불 위에서 천천히 구움', enjoy: '라이스페이퍼에 허브와 함께 싸서 소금 소스에 곁들이세요.', krNote: '한국식 생선구이와 익숙한 결이라 가족 단위 식사로 무난합니다.', allergy: '어류 · 갑각류' },
    vi: { origin: 'Trải nghiệm tại Nam đảo', name: 'Cá sòng & hải sản nướng', viName: 'Cá sòng nướng', ingredients: 'Cá biển theo mùa, sả ớt, muối tiêu chanh Phú Quốc', flavor: 'Da xém thơm khói than, thịt cá ngọt và chắc', method: 'Nướng chậm trên bếp than hồng để giữ độ ẩm thịt cá', enjoy: 'Cuốn rau sống cùng bánh tráng và chấm muối tiêu chanh.', krNote: 'Món nướng giữ vị tự nhiên, rất quen thuộc với khách Hàn.', allergy: 'Cá · Hải sản' },
  },
  {
    id: 'coi-bien-mai',
    group: 'seafood',
    mediaKey: 'north-ed-dish-scallop',
    ko: { origin: '푸꾸옥 해산물 별미', name: '조개관자 파기름 구이', viName: 'Còi biên mai nướng', ingredients: '신선한 키조개 관자, 쪽파 기름, 구운 땅콩', flavor: '쫄깃하고 달큰한 관자 식감과 고소한 파 향', method: '파기름을 올려 숯불에 빠르게 구워 탱글함을 유지', enjoy: '따뜻할 때 후추 소금을 살짝 더해 즐겨 보세요.', krNote: '감칠맛이 깔끔해 맥주나 저녁 식사 곁들임으로 인기가 높습니다.', allergy: '조개류 · 땅콩' },
    vi: { origin: 'Hải sản địa phương', name: 'Còi biên mai nướng', viName: 'Còi biên mai nướng', ingredients: 'Còi biên mai / điệp tươi, mỡ hành, đậu phộng rang', flavor: 'Giòn sần sật, ngọt thịt hòa quyện mùi mỡ hành béo thơm', method: 'Nướng trên lửa than vừa đủ để còi không bị dai', enjoy: 'Ăn nóng cùng chút muối tiêu chanh ớt.', krNote: 'Vị thanh dễ ăn, hợp khẩu vị thực khách Hàn.', allergy: 'Nhuyễn thể · Đậu phộng' },
  },
  {
    id: 'grilled-squid',
    group: 'street',
    mediaKey: 'north-dish-squid-real',
    ko: { origin: '해안 야시장 인기 메뉴', name: '통오징어 숯불 구이', viName: 'Mực trứng nướng', ingredients: '신선한 통오징어, 마늘·고추 살짝, 라임', flavor: '탱글한 식감과 달짝지근한 숯불 향', method: '주문 즉시 숯불에 구워 겉은 노릇하고 속은 촉촉함', enjoy: '한입 크기로 잘라 라임 후추 소금과 함께 드세요.', krNote: '누구나 호불호 없이 즐기는 대표적인 해변 야시장 메뉴입니다.', allergy: '연체류(오징어)' },
    vi: { origin: 'Món đường phố ven biển', name: 'Mực trứng nướng', viName: 'Mực trứng nướng', ingredients: 'Mực tươi theo mùa, tỏi ớt nhẹ, chanh', flavor: 'Giòn ngọt tự nhiên, thơm dịu khói than', method: 'Nướng nhanh lửa hồng ngay khi khách gọi', enjoy: 'Thưởng thức nóng cùng rau răm và muối tiêu chanh.', krNote: 'Dễ ăn, phổ biến cho cả người lớn và trẻ em.', allergy: 'Mực' },
  },
  {
    id: 'crab-rice',
    group: 'seafood',
    mediaKey: 'south-dish-crab-rice-real',
    ko: { origin: '푸꾸옥 전역 인기 식사', name: '게살 볶음밥', viName: 'Cơm ghẹ', ingredients: '발라낸 게살, 달걀, 고슬고슬한 밥, 파, 오이', flavor: '고슬하고 담백한 감칠맛과 부드러운 게살의 조화', method: '센 불에 달걀과 밥을 먼저 볶고 게살을 더해 향을 살림', enjoy: '간장 고추나 피시소스 한 방울을 곁들여 드세요.', krNote: '매운 음식이 부담스러운 아이와 부모님께 특히 잘 맞습니다.', allergy: '갑각류 · 달걀' },
    vi: { origin: 'Món ăn phổ biến toàn đảo', name: 'Cơm ghẹ', viName: 'Cơm ghẹ Phú Quốc', ingredients: 'Thịt ghẹ gỡ tươi, cơm tơi, trứng gà, hành lá, dưa leo', flavor: 'Hạt cơm tơi vàng nhẹ, quyện vị ngọt thanh của thịt ghẹ', method: 'Đảo đều trên lửa lớn để hạt cơm ráo mà không khô', enjoy: 'Dùng nóng kèm dưa leo và chút nước tương ớt nhẹ.', krNote: 'Rất phù hợp cho gia đình có trẻ nhỏ và người lớn tuổi.', allergy: 'Giáp xác · Trứng' },
  },
  {
    id: 'banh-kheo',
    group: 'dessert',
    mediaKey: 'north-ed-dish-banhkheo',
    ko: { origin: '푸꾸옥 전통 간식', name: '반케오', viName: 'Bánh khéo', ingredients: '밀가루 반죽, 녹두·타로·코코넛 소', flavor: '담백하고 부드러운 단맛, 차와 잘 어울리는 식감', method: '작은 꽃·조개 모양으로 정성스레 빚어 노릇하게 구움', enjoy: '베트남 차나 아이스 커피와 함께 간식으로 즐겨 보세요.', krNote: '과하게 달지 않아 선물용 전통 디저트로도 인기가 많습니다.', allergy: '글루텐 · 견과류(일부 소)' },
    vi: { origin: 'Món bánh truyền thống đảo', name: 'Bánh khéo', viName: 'Bánh khéo', ingredients: 'Bột mì, nhân đậu xanh, khoai môn hoặc dừa nạo', flavor: 'Ngọt dịu thanh nhẹ, vỏ mềm thơm', method: 'Tạo hình khéo léo bằng tay rồi nướng chín vàng', enjoy: 'Thưởng thức kèm trà nóng hoặc cà phê sữa đá.', krNote: 'Vị ngọt vừa phải, hợp dùng nhẹ buổi chiều.', allergy: 'Gluten · Đậu/dừa' },
  },
  {
    id: 'coconut-ice',
    group: 'dessert',
    mediaKey: 'south-dish-coconut-ice-real',
    ko: { origin: '야시장 디저트', name: '코코넛 아이스크림', viName: 'Kem dừa', ingredients: '코코넛 크림 아이스크림, 찰밥, 볶은 땅콩', flavor: '시원하고 진한 코코넛 향과 고소한 견과류 식감', method: '차갑게 굳힌 코코넛 셔벗 위에 찰밥과 땅콩을 올림', enjoy: '더운 낮이나 야시장 산책 뒤 달콤한 마무리에 잘 어울립니다.', krNote: '한국인 여행객이 가장 즐겨 찾는 열대 길거리 디저트입니다.', allergy: '땅콩 · 유제품(일부)' },
    vi: { origin: 'Món tráng miệng phố đêm', name: 'Kem dừa', viName: 'Kem dừa Phú Quốc', ingredients: 'Kem dừa mát lạnh, xôi nếp dẻo, đậu phộng rang', flavor: 'Thơm béo nước cốt dừa, mát lạnh cân bằng vị mặn biển', method: 'Dùng lạnh kèm xôi và hạt rang giòn ngay khi phục vụ', enjoy: 'Lựa chọn giải nhiệt hoàn hảo khi dạo phố đêm Nam đảo.', krNote: 'Món tráng miệng rất được khách Hàn yêu thích.', allergy: 'Đậu phộng' },
  },
]);

export const SOUTH_COPY = Object.freeze({
  ko: {
    worldName: '남부 권역',
    concept: '햇살에서 별빛까지',
    backMap: '지도로 돌아가기',
    servicesCta: '푸꾸옥 여행 상품',
    ch01: {
      eyebrow: 'CHAPTER 01 · WELCOME TO THE SOUTH',
      display: 'SOUTH ISLAND',
      title: '햇살의 바다에서 별빛의 도시까지',
      lead: '투명한 옥빛 해변과 조용한 휴양지, 숙연한 역사의 기록, 바다 위 케이블카와 황혼의 키스 브릿지 — 하루의 빛이 모두 모이는 푸꾸옥 남부입니다.',
      cue: '스크롤하여 하늘에서 해변으로 내려가 보세요',
    },
    ch02: {
      eyebrow: 'CHAPTER 02 · BAI SAO',
      title: '바이사오 · 하얀 곡선의 바다',
      lead: '아이콘을 눌러 백사장 휴식, 얕은 옥빛 수심, 가벼운 해양 활동과 사진 명소를 살펴보세요. (※ 별가사리는 북부 락벰의 대표 풍경입니다.)',
    },
    ch03: {
      eyebrow: 'CHAPTER 03 · BAI KHEM',
      title: '느림의 미학, 바이켐',
      lead: '고요한 만을 따라 자리한 휴양 해안. 공용 해변과 리조트 투숙객 전용 구역을 구분해 차분하게 소개합니다.',
    },
    ch04: {
      eyebrow: 'CHAPTER 04 · MEMORY OF THE ISLAND',
      title: '기억해야 할 역사, 푸꾸옥 수용소 유적',
      lead: '화려한 남부 여정 속에서 잠시 걸음을 멈추고 역사를 기리는 엄숙한 추모와 성찰의 공간입니다. 검증된 기록과 실제 현장 사진으로 차분히 전합니다.',
      etiquetteTitle: '경건한 관람 안내',
      etiquette: [
        '단정하고 차분한 복장으로 방문해 주세요.',
        '큰 소리의 대화나 장난스러운 포즈를 삼가 주세요.',
        '원본 유물과 전시 시설을 임의로 만지지 마세요.',
        '입장료는 무료이며, 오전 07:30~11:30 / 오후 13:30~16:30 경 운영됩니다 (현지 사정 확인 권장).',
      ],
    },
    ch05: {
      eyebrow: 'CHAPTER 05 · ABOVE THE OCEAN',
      title: '안터이 역 & 혼똔 해상 케이블카',
      lead: '스크롤하거나 아래 케이블카 바를 직접 끌어 바다 위 7,899.9m의 비행을 조절해 보세요.',
      honThomBtn: '혼똔 전용 권역 열기',
      continueBtn: '남부 여정 계속하기',
    },
    ch06: {
      eyebrow: 'CHAPTER 06 · SUNSET TOWN',
      title: '바다 위의 지중해, 선셋 타운',
      lead: '스크롤하거나 다섯 곳의 명소를 눌러 건축과 거리, 저녁 야시장의 이야기를 만나 보세요.',
    },
    ch07: {
      eyebrow: 'CHAPTER 07 · A MOMENT BEFORE SUNSET',
      title: '키스 브릿지 — 노을을 조율하는 순간',
      lead: '같은 카메라 구도를 고정한 채 낮빛에서 골든 아워, 블루 아워로 흐르는 하늘을 직접 조율해 보세요. (※ 태양의 위치는 계절에 따라 두 교각 사이에서 조금씩 달라집니다.)',
      dialHint: '해를 클릭하거나 드래그하여 시간대를 바꿔 보세요',
    },
    ch08: {
      eyebrow: 'CHAPTER 08 · WHEN THE ISLAND LIGHTS UP',
      title: '불빛과 불꽃이 깨어나는 남부의 밤',
      lead: '여정을 따라 내려가는 동안 항구의 불빛과 밤하늘의 불꽃이 천천히 피어오릅니다. (※ 공연과 불꽃놀이는 시즌·정기 휴연일에 따라 변동될 수 있습니다.)',
    },
    ch09: {
      eyebrow: 'CHAPTER 09 · TASTE OF THE SOUTH',
      title: '남부에서 즐기는 여덟 가지 맛',
      lead: '푸꾸옥 대표 특산, 남부 해안 해산물, 야시장 거리 음식과 디저트를 구분해 정직하게 담았습니다.',
      labels: { ingredients: '주요 재료', flavor: '맛과 식감', method: '조리 방식', enjoy: '즐기는 법', krNote: '한국인 팁', allergy: '알레르기 참고' },
    },
    ch10: {
      eyebrow: 'CHAPTER 10 · THE NIGHT TO REMEMBER',
      title: '별빛의 여운을 안고\n푸꾸옥의 다른 해안으로',
      lead: '낮의 투명한 바다에서 밤의 불꽃까지 함께한 남부 여정이 오래도록 기억되길 바랍니다.',
      returnBtn: '푸꾸옥 탐험 계속하기',
      servicesBtn: '어울리는 서비스 둘러보기',
      colophonTitle: '미디어 출처 안내',
      colophon: '남부 핵심 현장 사진(바이사오·수용소·케이블카·선셋 타운·키스 브릿지·키스 오브 더 씨·음식): Wikimedia Commons (CC0 · CC BY · CC BY-SA 4.0).',
    },
  },
  vi: {
    worldName: 'Nam đảo',
    concept: 'Từ nắng biển đến ánh sao',
    backMap: 'Quay lại bản đồ',
    servicesCta: 'Dịch vụ Phú Quốc',
    ch01: {
      eyebrow: 'CHƯƠNG 01 · MỞ ĐẦU NAM ĐẢO',
      display: 'SOUTH ISLAND',
      title: 'Từ nắng biển trong trẻo đến thành phố ánh sao',
      lead: 'Dải cát trắng Bãi Sao, nét nghỉ dưỡng dịu êm Bãi Khem, ký ức lịch sử trang nghiêm, cáp treo vượt biển và khoảnh khắc lên đèn tại Thị trấn Hoàng Hôn.',
      cue: 'Cuộn nhẹ để lướt từ trên cao xuống bờ biển',
    },
    ch02: {
      eyebrow: 'CHƯƠNG 02 · BÃI SAO',
      title: 'Bãi Sao · Dải cát trắng uốn cong',
      lead: 'Chạm từng biểu tượng để khám phá bãi cát trắng, làn nước nông xanh ngọc, hoạt động biển nhẹ và góc chụp ảnh đẹp. (※ Trải nghiệm sao biển thuộc Rạch Vẹm ở Bắc đảo.)',
    },
    ch03: {
      eyebrow: 'CHƯƠNG 03 · BÃI KHEM',
      title: 'Nghệ thuật sống chậm tại Bãi Khem',
      lead: 'Vịnh biển yên tĩnh cho kỳ nghỉ riêng tư, phân biệt rõ bãi biển công cộng và không gian nội khu dành cho khách lưu trú resort.',
    },
    ch04: {
      eyebrow: 'CHƯƠNG 04 · KÝ ỨC LỊCH SỬ',
      title: 'Khu di tích lịch sử Nhà tù Phú Quốc',
      lead: 'Khoảng lắng trang nghiêm giữa hành trình Nam đảo — nơi lưu giữ ký ức lịch sử và sự tưởng niệm qua tư liệu cùng hình ảnh thực địa.',
      etiquetteTitle: 'Quy tắc tham quan trang nghiêm',
      etiquette: [
        'Mặc trang phục lịch sự, kín đáo và gọn gàng.',
        'Giữ trật tự, nói khẽ, không cười đùa hay tạo dáng phản cảm.',
        'Không chạm vào hiện vật gốc hoặc xả rác trong khuôn viên.',
        'Mở cửa miễn phí tham khảo 07:30–11:30 & 13:30–16:30 (nên kiểm tra giờ thực tế trước khi đi).',
      ],
    },
    ch05: {
      eyebrow: 'CHƯƠNG 05 · GA AN THỚI & CÁP TREO',
      title: 'Bay trên đại dương · 7.899,9 m tới Hòn Thơm',
      lead: 'Cuộn trang hoặc kéo trực tiếp biểu tượng cabin trên dây cáp bên dưới để điều khiển hành trình vượt quần đảo An Thới.',
      honThomBtn: 'Mở thế giới riêng Hòn Thơm',
      continueBtn: 'Tiếp tục hành trình Nam đảo',
    },
    ch06: {
      eyebrow: 'CHƯƠNG 06 · THỊ TRẤN HOÀNG HÔN',
      title: 'Sắc màu Địa Trung Hải bên bờ biển Nam',
      lead: 'Cuộn hoặc nhấn vào 5 điểm nhấn thực tế để khám phá kiến trúc, tháp đồng hồ và phố đêm ven biển.',
    },
    ch07: {
      eyebrow: 'CHƯƠNG 07 · CẦU HÔN (KISS BRIDGE)',
      title: 'Chủ động điều khiển ánh hoàng hôn',
      lead: 'Góc máy được giữ cố định hoàn toàn khi ánh sáng chuyển từ ban ngày sang giờ vàng và chạng vạng. (※ Vị trí mặt trời thay đổi theo mùa trong năm.)',
      dialHint: 'Nhấn hoặc kéo mặt trời dọc quỹ đạo để chuyển thời điểm ánh sáng',
    },
    ch08: {
      eyebrow: 'CHƯƠNG 08 · NAM ĐẢO VỀ ĐÊM',
      title: 'Khi ánh đèn và pháo hoa thắp sáng bờ vịnh',
      lead: 'Ánh đèn và chùm pháo hoa dần bừng sáng theo nhịp khám phá bờ vịnh. (※ Lịch diễn show và pháo hoa thay đổi theo mùa/ngày nghỉ định kỳ.)',
    },
    ch09: {
      eyebrow: 'CHƯƠNG 09 · ẨM THỰC NAM ĐẢO',
      title: 'Tám hương vị gắn với hành trình phía Nam',
      lead: 'Phân biệt rõ đặc sản toàn đảo Phú Quốc, hải sản trải nghiệm tại Nam đảo, món đường phố và tráng miệng.',
      labels: { ingredients: 'Nguyên liệu', flavor: 'Hương vị', method: 'Chế biến', enjoy: 'Thưởng thức', krNote: 'Gợi ý khách Hàn', allergy: 'Lưu ý dị ứng' },
    },
    ch10: {
      eyebrow: 'CHƯƠNG 10 · KHÉP LẠI HÀNH TRÌNH',
      title: 'Giữ lại ánh sao bờ Nam\ntrước khi trở về bản đồ Đảo Ngọc',
      lead: 'Từ làn nước xanh ngọc ban ngày đến ánh sáng đêm Sunset Town — mời bạn tiếp tục khám phá những miền cảnh quan khác của Phú Quốc.',
      returnBtn: 'Tiếp tục khám phá Phú Quốc',
      servicesBtn: 'Khám phá dịch vụ',
      colophonTitle: 'Nguồn hình ảnh',
      colophon: 'Ảnh thực địa Nam đảo (Bãi Sao, Nhà tù Phú Quốc, Cáp treo Hòn Thơm, Sunset Town, Cầu Hôn, Kiss of the Sea, ẩm thực): Wikimedia Commons (CC0 · CC BY · CC BY-SA 4.0).',
    },
  },
});
