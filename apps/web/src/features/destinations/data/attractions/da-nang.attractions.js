/**
 * Super EZ Tour — WEB-UX-13 V3 · Destination Attraction Data Foundation (Da Nang)
 * PA3 — Cinematic Spotlight & Destination Collection + Shared Immersive Quick View
 *
 * Single source of truth shared across:
 *   - Scene 01: Iconic Destinations (6 Featured Spotlights)
 *   - Scene 02: Explore All (Editorial Collection + 6 Category Filters)
 *   - Shared Immersive Quick View (Story, Chapters/Experiences, Gallery, Related)
 *
 * Media Governance (WEB-ASSET-01):
 *   All images are resolved via `da-nang.media.js` from `/assets/destinations/da-nang/`.
 *   Records lacking verified CC/CC0 authentic media are retained cleanly with
 *   `publicationStatus: 'pending_media'` (fail-closed in UI) so adding authentic photos later
 *   requires zero component rewrites. Zero commercial/pricing/booking copy.
 */

import { getDaNangMedia } from '../media/da-nang.media';

export const ATTRACTION_CATEGORIES = Object.freeze([
  {
    id: 'all',
    ko: '전체',
    vi: 'Tất cả',
  },
  {
    id: 'iconic',
    ko: '대표 랜드마크',
    vi: 'Điểm đến biểu tượng',
  },
  {
    id: 'culture-spiritual',
    ko: '문화 · 영성',
    vi: 'Văn hóa & Tâm linh',
  },
  {
    id: 'leisure-play',
    ko: '레저 · 테마파크',
    vi: 'Vui chơi & Giải trí',
  },
  {
    id: 'local-life',
    ko: '로컬 체험',
    vi: 'Trải nghiệm địa phương',
  },
  {
    id: 'nearby',
    ko: '다낭 근교 탐험',
    vi: 'Khám phá lân cận',
  },
]);

export const DA_NANG_ATTRACTIONS_COLLECTION = Object.freeze([
  /* =========================================================================
     01. BÀ NÀ HILLS (SPOTLIGHT 01 · PARENT COMPLEX)
     ========================================================================= */
  {
    id: 'ba-na-hills',
    slug: 'ba-na-hills',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: true,
    featuredOrder: 1,
    displayOrder: 1,
    layoutSpan: 'panorama',
    effectVariant: 'golden-bridge-clouds',
    textAlign: 'top-left',
    publicationStatus: 'published',
    categoryIds: ['iconic', 'leisure-play'],
    coverMediaId: 'attraction-golden-bridge-clouds',
    spotlightTitle: {
      ko: '바나힐 & 골든 브릿지',
      vi: 'Bà Nà Hills & Cầu Vàng',
    },
    galleryMediaIds: [
      'attraction-golden-bridge-clouds',
      'attraction-bana-cable-car',
      'attraction-bana-french-village',
      'attraction-bana-le-jardin',
      'attraction-bana-debay-cellar',
      'attraction-bana-fantasy-park',
      'attraction-bana-moon-castle',
    ],
    name: {
      ko: '바나힐',
      vi: 'Bà Nà Hills',
    },
    location: {
      ko: '호아방 · 쯔엉선 산정',
      vi: 'Hòa Vang · Đỉnh núi Bà Nà',
    },
    regionalTag: {
      ko: '다낭 대표 산정 복합 랜드마크',
      vi: 'Quần thể biểu tượng trên đỉnh núi Đà Nẵng',
    },
    shortDescription: {
      ko: '구름 바다 위에 자리한 골든 브릿지와 유럽풍 성채, 사계절 꽃 정원이 어우러진 다낭 대표 산정 여행지입니다.',
      vi: 'Quần thể kiến trúc trên tầng mây quy tụ Cầu Vàng, Làng Pháp cổ kính, vườn hoa ôn đới và những tòa lâu đài giữa biển sương.',
    },
    story: {
      ko: '다낭 서쪽 깊은 원시림 위로 솟아오른 바나힐은 맑은 산공기와 시시각각 표정을 바꾸는 운해가 어우러진 산정 복합 문화 공간입니다. 골든 브릿지를 품은 채 중세 유럽 양식의 프렌치 빌리지, 르 자르댕 다무르 정원, 드베이 와인 저장고, 판타지 파크, 문 캐슬까지 하나의 산 위에서 다채로운 풍경이 이어집니다.',
      vi: 'Tọa lạc trên dãy núi phía Tây Đà Nẵng với khí hậu mát dịu quanh năm, Bà Nà Hills là quần thể cảnh quan và kiến trúc biểu tượng nơi mây trời giao hòa cùng núi rừng Trường Sơn. Không chỉ nổi tiếng với Cầu Vàng nằm trong khuôn viên, nơi đây còn mở ra chuỗi không gian đa sắc từ Làng Pháp, vườn hoa, hầm rượu cổ đến các tòa lâu đài giữa biển mây.',
    },
    highlights: {
      ko: [
        '구름 위로 뻗은 거대한 두 손의 상징적 건축물, 골든 브릿지',
        '안개 낀 고딕 첨탑과 광장이 이어지는 프렌치 빌리지',
        '산속 천연 암반의 드베이 와인 저장고와 황혼의 문 캐슬',
      ],
      vi: [
        'Cầu Vàng biểu tượng nằm ngay trong hành trình khám phá quần thể Bà Nà',
        'Làng Pháp mái chóp đá cổ điển và vườn hoa Le Jardin D\'Amour rực rỡ',
        'Hầm rượu đá Debay trầm ấm cùng Lâu đài Mặt Trăng huyền ảo lúc hoàng hôn',
      ],
    },
    experiences: {
      ko: [
        { title: '케이블카 여정', detail: '원시림 계곡과 구름층을 가로질러 산정으로 오르는 압도적인 파노라마.' },
        { title: '골든 브릿지', detail: '바나힐 내부에 자리한 상징적 보행교로, 운해 위를 걷는 듯한 감각을 선사.' },
        { title: '프렌치 빌리지', detail: '고딕 성당과 석조 광장, 유럽풍 골목이 산안개와 어우러지는 공간.' },
        { title: '르 자르댕 다무르 정원', detail: '서늘한 고산 기후에서 사계절 피어나는 다채로운 테마 꽃 정원.' },
        { title: '드베이 와인 저장고', detail: '바위산 안쪽 석조 아치 아래 오크통과 따뜻한 조명이 머무는 공간.' },
        { title: '판타지 파크', detail: '산비탈 알파인 코스터와 사계절 실내 엔터테인먼트가 어우러진 활기찬 구역.' },
        { title: '문 캐슬 (달의 성)', detail: '아침 운해와 보랏빛 황혼 속에 우뚝 솟은 신비로운 석조 성채.' },
      ],
      vi: [
        { title: 'Hành trình cáp treo', detail: 'Lướt qua những tán rừng nguyên sinh và biển mây bồng bềnh hướng lên đỉnh núi.' },
        { title: 'Cầu Vàng', detail: 'Công trình biểu tượng nằm trong quần thể Bà Nà, mở tầm nhìn bao trọn núi rừng.' },
        { title: 'Làng Pháp', detail: 'Quảng trường lát đá, nhà thờ Gothic và những dãy mái chóp cổ điển giữa sương mờ.' },
        { title: "Vườn hoa Le Jardin D'Amour", detail: 'Các khu vườn chủ đề ngập sắc hoa ôn đới cùng tác phẩm tạo hình nghệ thuật.' },
        { title: 'Hầm rượu Debay', detail: 'Đường hầm đá cổ sâu trong lòng núi với thùng gỗ sồi và ánh sáng hổ phách trầm ấm.' },
        { title: 'Fantasy Park', detail: 'Đường trượt uốn lượn bên sườn núi và khu vui chơi trong nhà đầy sinh động.' },
        { title: 'Lâu đài Mặt Trăng', detail: 'Khối kiến trúc tháp đá uy nghi nổi bật giữa sương sớm và ánh đèn hoàng hôn.' },
      ],
    },
    relatedAttractionIds: ['golden-bridge', 'mikazuki-water-park', 'nui-than-tai'],
  },

  /* =========================================================================
     02. CẦU VÀNG (CHILD ICON INSIDE BÀ NÀ HILLS — DISTINCT ARCHITECTURAL ENTRY)
     ========================================================================= */
  {
    id: 'golden-bridge',
    slug: 'golden-bridge',
    destinationId: 'da-nang',
    parentAttractionId: 'ba-na-hills',
    parentNote: {
      ko: '바나힐 단지 내 핵심 명소',
      vi: 'Thuộc quần thể Bà Nà Hills',
    },
    featured: false,
    featuredOrder: null,
    displayOrder: 2,
    layoutSpan: 'wide',
    effectVariant: 'golden-bridge-clouds',
    textAlign: 'top-left',
    publicationStatus: 'published',
    categoryIds: ['iconic'],
    coverMediaId: 'attraction-golden-bridge-dawn',
    galleryMediaIds: [
      'attraction-golden-bridge-dawn',
      'attraction-golden-bridge-clouds',
      'attraction-golden-bridge-hands',
    ],
    name: {
      ko: '골든 브릿지 (바나힐 내)',
      vi: 'Cầu Vàng (trong quần thể Bà Nà Hills)',
    },
    location: {
      ko: '바나힐 내부 · 호아방',
      vi: 'Thuộc quần thể Bà Nà Hills · Hòa Vang',
    },
    regionalTag: {
      ko: '바나힐의 핵심 건축 아이콘',
      vi: 'Biểu tượng kiến trúc bên trong Bà Nà Hills',
    },
    shortDescription: {
      ko: '바나힐 단지 안에 자리한 상징적 보행교로, 세월의 질감을 담은 거대한 두 손이 황금빛 곡선 다리를 받들고 있습니다.',
      vi: 'Công trình biểu tượng tọa lạc trong khuôn viên Bà Nà Hills, nơi đôi bàn tay đá rêu phong nâng đỡ dải cầu ánh vàng giữa trời mây.',
    },
    story: {
      ko: '골든 브릿지는 독립된 관광지가 아니라 바나힐 산정 단지 안에 자리한 대표적인 건축 조형물입니다. 산비탈에서 자연스럽게 솟아오른 듯한 이끼 낀 거대한 두 손과 허공을 가르는 황금빛 난간이 어우러져, 새벽 여명과 운해 속에서 가장 인상적인 장면을 만들어 냅니다.',
      vi: 'Nằm trực tiếp trong tuyến tham quan của quần thể Bà Nà Hills (không tách rời như một khu du lịch độc lập), Cầu Vàng là điểm nhấn kiến trúc thu hút mọi ánh nhìn. Đôi bàn tay đá phủ màu phong hóa vươn lên từ triền núi nâng dải cầu cong mềm mại, đặc biệt ấn tượng vào sớm mai khi mây còn vờn quanh chân cầu.',
    },
    highlights: {
      ko: [
        '바나힐 케이블카를 타고 오르는 동선 안에서 만나는 핵심 명소',
        '자연 암석의 풍화 질감을 섬세하게 살린 두 손 조형',
        '이른 아침 운해와 황금빛 햇살이 교차하는 최적의 사진 구도',
      ],
      vi: [
        'Điểm dừng kiến trúc trọng tâm ngay trong lộ trình khám phá Bà Nà Hills',
        'Điêu khắc đôi bàn tay đá mang chất liệu rêu phong giàu tính nghệ thuật',
        'Góc ngắm bình minh và biển mây Trường Sơn rộng mở không góc khuất',
      ],
    },
    experiences: {
      ko: [
        { title: '거대한 두 손 디테일', detail: '이끼와 돌결이 어우러진 웅장한 스케일을 가까이서 감상.' },
        { title: '구름 위 산책로', detail: '금빛 난간을 따라 걸으며 발아래 펼쳐지는 원시림과 운해를 조망.' },
      ],
      vi: [
        { title: 'Cận cảnh đôi bàn tay đá', detail: 'Chiêm ngưỡng tỷ lệ điêu khắc ấn tượng hòa quyện cùng thảm rừng xanh.' },
        { title: 'Dạo bước giữa tầng mây', detail: 'Tận hưởng làn gió núi mát lạnh và tầm nhìn khoáng đạt dọc dải cầu vàng.' },
      ],
    },
    relatedAttractionIds: ['ba-na-hills', 'dragon-bridge', 'linh-ung-son-tra'],
  },

  /* =========================================================================
     03. CHÙA LINH ỨNG SƠN TRÀ (SPOTLIGHT 02)
     ========================================================================= */
  {
    id: 'linh-ung-son-tra',
    slug: 'linh-ung-son-tra',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: true,
    featuredOrder: 2,
    displayOrder: 3,
    layoutSpan: 'tall',
    effectVariant: 'linh-ung-arch',
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['iconic', 'culture-spiritual'],
    coverMediaId: 'attraction-linh-ung-panorama',
    galleryMediaIds: [
      'attraction-linh-ung-panorama',
      'attraction-linh-ung-buddha',
      'attraction-linh-ung-temple',
      'panorama-bay-mountains',
    ],
    name: {
      ko: '손짜 린응사',
      vi: 'Chùa Linh Ứng Sơn Trà',
    },
    location: {
      ko: '손짜 반도 · 바이붓',
      vi: 'Bán đảo Sơn Trà · Bãi Bụt',
    },
    regionalTag: {
      ko: '다낭 동해가 내려다보이는 영적 성지',
      vi: 'Không gian tâm linh hướng biển trên bán đảo Sơn Trà',
    },
    shortDescription: {
      ko: '손짜 반도의 푸른 산세를 등지고 동해를 굽어보는 장엄한 사찰로, 순백의 해수관음상과 고요한 경내가 평온을 전합니다.',
      vi: 'Ngôi chùa uy nghiêm tựa lưng vào núi rừng Sơn Trà và hướng mặt ra Biển Đông, nổi bật với tượng Phật Quan Thế Âm thanh tịnh.',
    },
    story: {
      ko: '손짜 반도의 완만한 해안 능선에 자리한 린응사는 다낭 시민과 여행자 모두에게 마음의 안식을 건네는 상징적인 사찰입니다. 푸른 기와와 용 조각이 어우러진 전통 전각, 바다를 향해 온화하게 서 있는 순백의 관음상, 그리고 경내 너머로 길게 펼쳐진 다낭 해안선이 한 폭의 풍경처럼 어우러집니다.',
      vi: 'Tọa lạc tại Bãi Bụt trên sườn bán đảo Sơn Trà, Chùa Linh Ứng mang vẻ đẹp hài hòa giữa kiến trúc Phật giáo truyền thống và cảnh sắc biển trời rộng mở. Từ sân chùa rợp bóng cây cổ thụ và hàng tượng La Hán đá, tầm nhìn trải dài ra vịnh Đà Nẵng trong xanh và đường bờ biển uốn cong phía xa.',
    },
    highlights: {
      ko: [
        '전통 베트남 사찰 미학이 담긴 청록색 기와와 섬세한 용 기둥',
        '손짜의 원시림과 바다를 한눈에 품는 순백의 해수관음상',
        '다낭 해안선과 도시 스카이라인을 조망하는 고요한 사찰 마당',
      ],
      vi: [
        'Kiến trúc chánh điện mái ngói uốn cong và đôi trụ rồng chạm khắc tinh xảo',
        'Tượng Phật Quan Thế Âm trắng hướng ra biển cả đầy từ bi và trang nghiêm',
        'Không gian sân chùa thanh tịnh mở tầm nhìn rộng ra toàn cảnh vịnh Đà Nẵng',
      ],
    },
    experiences: {
      ko: [
        { title: '전통 사찰 건축', detail: '청록 기와 지붕과 정교한 용 조각 기둥, 고요한 대웅전의 품격.' },
        { title: '해수관음상 참배', detail: '푸른 하늘과 숲 위로 우뚝 선 순백의 불상 아래에서 느끼는 평온.' },
        { title: '고요한 영적 공간', detail: '은은한 향내와 해풍이 스치는 나한상 회랑과 분재 정원 산책.' },
        { title: '손짜 반도 해안 조망', detail: '경내 난간에서 바라보는 미케 해변과 다낭 만의 탁 트인 수평선.' },
      ],
      vi: [
        { title: 'Kiến trúc ngôi chùa', detail: 'Ngắm mái ngói xanh chạm rồng, hàng tượng La Hán đá và sân vườn bonsai.' },
        { title: 'Tượng Phật Quan Âm', detail: 'Chiêm bái tôn tượng trắng uy nghiêm vươn cao giữa nền trời và rừng xanh.' },
        { title: 'Không gian tâm linh', detail: 'Lắng lòng giữa tiếng chuông gió, mùi trầm dịu nhẹ và nhịp điệu an yên.' },
        { title: 'Cảnh quan bán đảo Sơn Trà', detail: 'Phóng tầm mắt từ triền núi xuống mặt biển xanh và đường cong phố biển.' },
      ],
    },
    relatedAttractionIds: ['marble-mountains', 'dragon-bridge', 'da-nang-cathedral'],
  },

  /* =========================================================================
     04. CẦU RỒNG (SPOTLIGHT 03)
     ========================================================================= */
  {
    id: 'dragon-bridge',
    slug: 'dragon-bridge',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: true,
    featuredOrder: 3,
    displayOrder: 4,
    layoutSpan: 'wide',
    effectVariant: 'dragon-svg-trace',
    textAlign: 'top-left',
    publicationStatus: 'published',
    categoryIds: ['iconic'],
    coverMediaId: 'attraction-dragon-bridge-hero',
    galleryMediaIds: [
      'attraction-dragon-bridge-hero',
      'attraction-dragon-bridge-span',
      'city-han-dragon-bridge',
    ],
    name: {
      ko: '용다리 (꺼우롱)',
      vi: 'Cầu Rồng',
    },
    location: {
      ko: '하이쩌우 · 한강 중심부',
      vi: 'Hải Châu – Sơn Trà · Sông Hàn',
    },
    regionalTag: {
      ko: '현대 다낭의 역동적 실루엣',
      vi: 'Biểu tượng kiến trúc hiện đại giữa lòng sông Hàn',
    },
    shortDescription: {
      ko: '동해를 향해 비상하는 황금빛 용의 유려한 곡선으로 한강을 가로지르는 다낭의 대표적인 현대 건축 상징입니다.',
      vi: 'Cây cầu vòm thép tạo hình rồng vàng uốn lượn vươn ra Biển Đông, phản chiếu ánh sáng rực rỡ trên mặt nước sông Hàn.',
    },
    story: {
      ko: '한강을 가로지르는 용다리는 도심과 해변을 잇는 다낭의 대표적 랜드마크입니다. 해가 저물어 하늘이 짙은 남빛과 주홍빛으로 물들면, 강물 위를 유연하게 가로지르는 황금빛 용의 아치가 수면에 그대로 비치며 도시의 저녁을 가장 극적으로 장식합니다.',
      vi: 'Bắc qua dòng sông Hàn nối liền trung tâm thành phố với phía biển, Cầu Rồng mang dáng dấp con rồng vươn mình mạnh mẽ. Khi hoàng hôn buông xuống và ánh đèn lên rực rỡ, những nhịp vòm cong mềm mại in bóng xuống làn nước tạo nên khung cảnh đêm đặc trưng không thể nhầm lẫn của Đà Nẵng.',
    },
    highlights: {
      ko: [
        '강물 위로 역동적인 리듬을 그리는 황금빛 강철 용 아치 곡선',
        '석양과 야경 속 한강 수면에 반사되는 드라마틱한 빛의 풍경',
        '사랑의 부두와 한강 산책로로 자연스럽게 이어지는 수변 동선',
      ],
      vi: [
        'Đường cong vòm thép hình rồng uyển chuyển mang tính biểu tượng đô thị',
        'Khoảnh khắc hoàng hôn và ánh sáng phản chiếu lung linh trên mặt sông Hàn',
        'Kết nối liền mạch với bờ Đông sông Hàn và khu vực Cầu Tình Yêu',
      ],
    },
    experiences: {
      ko: [
        { title: '황혼의 스카이라인', detail: '해 질 녘 하늘빛과 황금빛 다리 조명이 만나는 가장 아름다운 시간.' },
        { title: '한강 양안 산책', detail: '강변 산책로를 걸으며 다양한 각도에서 용의 곡선 실루엣을 감상.' },
      ],
      vi: [
        { title: 'Ngắm cầu lúc hoàng hôn', detail: 'Thời khắc trời chuyển sắc tím cam và thân cầu rực sáng ánh vàng trên sông.' },
        { title: 'Dạo bước đôi bờ sông Hàn', detail: 'Cảm nhận làn gió sông mát rượi và nhịp sống đêm thanh lịch của thành phố.' },
      ],
    },
    relatedAttractionIds: ['love-bridge', 'han-market', 'da-nang-cathedral'],
  },

  /* =========================================================================
     05. NGŨ HÀNH SƠN (SPOTLIGHT 04 — ARCHITECTURE, TEMPLES & SACRED CAVES)
     ========================================================================= */
  {
    id: 'marble-mountains',
    slug: 'marble-mountains',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: true,
    featuredOrder: 4,
    displayOrder: 5,
    layoutSpan: 'standard',
    effectVariant: 'marble-light-rays',
    textAlign: 'top-left',
    publicationStatus: 'published',
    categoryIds: ['iconic', 'culture-spiritual'],
    coverMediaId: 'attraction-marble-pagoda',
    galleryMediaIds: [
      'attraction-marble-pagoda',
      'attraction-marble-sanctuary',
      'cave-huyen-khong-rays',
      'cave-marble-portal',
    ],
    name: {
      ko: '오행산 (응우한선)',
      vi: 'Ngũ Hành Sơn',
    },
    location: {
      ko: '응우한선군 · 투이선',
      vi: 'Quận Ngũ Hành Sơn · Ngọn Thủy Sơn',
    },
    regionalTag: {
      ko: '고대 사찰과 석굴이 공존하는 성산',
      vi: 'Quần thể chùa cổ, tháp đá và hang động tâm linh',
    },
    shortDescription: {
      ko: '석회암 봉우리 사이로 고풍스러운 불교 사찰과 돌계단, 자연광이 쏟아지는 신비로운 동굴 법당이 이어지는 문화 유산입니다.',
      vi: 'Nơi những ngôi chùa mái ngói cổ kính, bậc đá rêu phong và các động thờ đón ánh sáng trời hội tụ giữa quần thể núi đá vôi.',
    },
    story: {
      ko: '자연의 지질미를 넘어, 오행산은 수 세기 동안 불교 건축과 석굴 신앙이 켜켜이 쌓여 온 살아 있는 문화 공간입니다. 가파른 돌계단을 따라 투이선(水山)에 오르면 고즈넉한 기와 지붕의 사찰들이 숲 사이에 모습을 드러내고, 천장이 열린 후옌콩 동굴 내부에서는 한 줄기 빛이 석조 제단 위로 고요히 내려앉습니다.',
      vi: 'Khác với góc nhìn địa chất thuần túy, Ngũ Hành Sơn là điểm hẹn sâu lắng của kiến trúc chùa chiền và không gian hành hương cổ xưa. Dọc theo những bậc đá lên ngọn Thủy Sơn, các mái ngói âm dương ẩn hiện giữa tán cây dẫn lối vào những hang động linh thiêng nơi tia nắng xuyên qua vòm đá rọi sáng không gian tĩnh lặng.',
    },
    highlights: {
      ko: [
        '투이선 산중에 자리한 전통 기와 사찰과 고풍스러운 석조 문루',
        '동굴 천장의 틈으로 자연광이 스며드는 후옌콩 석굴 성지',
        '정상 전망대에서 바라보는 논누옥 해변과 평원의 입체적 조망',
      ],
      vi: [
        'Quần thể đền chùa cổ kính hài hòa cùng vách đá vôi trên ngọn Thủy Sơn',
        'Động Huyền Không đón luồng ánh sáng tự nhiên xuyên qua khe đá kỳ ảo',
        'Các cổng đá, bậc thang cổ và tầm nhìn hướng ra dải bờ biển Non Nước',
      ],
    },
    experiences: {
      ko: [
        { title: '산중 사찰 순례', detail: '숲과 암벽 사이에 안긴 고전 사찰 경내와 석탑 건축을 탐방.' },
        { title: '빛이 스미는 동굴 법당', detail: '암석 틈새로 내려오는 자연광과 고요한 석굴 공간의 울림을 체험.' },
      ],
      vi: [
        { title: 'Khám phá kiến trúc chùa cổ', detail: 'Bước qua những cổng tam quan rêu phong và mái chùa nép mình bên vách núi.' },
        { title: 'Ánh sáng trong lòng hang động', detail: 'Cảm nhận chiều sâu không gian khi ánh nắng chiếu xiên qua vòm đá tự nhiên.' },
      ],
    },
    relatedAttractionIds: ['linh-ung-son-tra', 'cham-museum', 'hoi-an-ancient-town'],
  },

  /* =========================================================================
     06. PHỐ CỔ HỘI AN (SPOTLIGHT 05 — NEARBY DISCOVERY)
     ========================================================================= */
  {
    id: 'hoi-an-ancient-town',
    slug: 'hoi-an-ancient-town',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: true,
    featuredOrder: 5,
    displayOrder: 6,
    layoutSpan: 'panorama',
    effectVariant: 'hoi-an-lanterns',
    textAlign: 'top-left',
    publicationStatus: 'published',
    isCentralExtension: true,
    categoryIds: ['iconic', 'culture-spiritual', 'nearby'],
    coverMediaId: 'heritage-hoi-an-lanterns',
    galleryMediaIds: [
      'heritage-hoi-an-lanterns',
      'attraction-hoi-an-bridge',
      'attraction-hoi-an-street',
    ],
    name: {
      ko: '호이안 올드타운',
      vi: 'Phố cổ Hội An',
    },
    location: {
      ko: '다낭 근교 탐험 · 호이안',
      vi: 'Khám phá lân cận · Hội An',
    },
    regionalTag: {
      ko: '다낭 근교 대표 감성 유산',
      vi: 'Điểm đến di sản lân cận giàu cảm xúc',
    },
    shortDescription: {
      ko: '따뜻한 노란 회벽과 고풍스러운 기와 지붕, 호아이 강 위로 하나둘 밝혀지는 실크 등불이 낭만적인 시간을 선사합니다.',
      vi: 'Di sản đô thị cổ với những dãy nhà tường vàng, Chùa Cầu rêu phong và sắc đèn lồng lung linh soi bóng trên dòng sông Hoài.',
    },
    story: {
      ko: '다낭에서 남쪽으로 가볍게 이어지는 근교 여정의 백미인 호이안 올드타운은 옛 무역항의 고전 건축과 느린 일상이 온전히 숨 쉬는 도시입니다. 낮에는 햇살에 빛나는 노란 목조 고택과 내원교를 거닐고, 해 질 녘이면 골목마다 실크 등불이 차례로 켜지며 호아이 강 수면 위로 따뜻한 빛의 물결이 퍼져 나갑니다.',
      vi: 'Là điểm nhấn không thể thiếu trong hành trình khám phá lân cận từ Đà Nẵng, Phố cổ Hội An lưu giữ vẻ đẹp giao thoa kiến trúc Á – Đông qua từng mái ngói âm dương, tường vôi vàng ấm và khung cửa gỗ cổ. Khi chiều buông, hàng trăm chiếc đèn lồng lụa dần bừng sáng, biến đôi bờ sông Hoài thành không gian lãng mạn giàu cảm xúc.',
    },
    highlights: {
      ko: [
        '다낭 근교에서 만나는 보존된 옛 목조 고택과 노란 회벽 거리',
        '호이안의 상징인 목조 지붕 다리 내원교(쭈어꺼우)',
        '해 질 녘 실크 등불과 소원 배가 어우러지는 호아이 강의 낭만',
      ],
      vi: [
        'Quần thể nhà cổ tường vàng, giàn hoa giấy và mái ngói rêu phong nguyên vẹn',
        'Chùa Cầu — công trình cầu gỗ có mái che mang dấu ấn giao thương lịch sử',
        'Bầu không khí đèn lồng rực rỡ và mặt nước sông Hoài lung linh về đêm',
      ],
    },
    experiences: {
      ko: [
        { title: '고택과 옛 거리 건축', detail: '노란 벽면, 목조 발코니, 붉은 부겐빌레아가 어우러진 골목 산책.' },
        { title: '내원교 (쭈어꺼우)', detail: '강을 가로지르는 목조 지붕 다리의 정교한 목공과 석조 디테일.' },
        { title: '실크 등불의 빛', detail: '저녁 무렵 골목과 처마 아래 하나씩 켜지는 다채로운 수공예 등불.' },
        { title: '호아이 강변 산책', detail: '잔잔한 강물 위로 비치는 등불 그림자와 목선의 평온한 풍경.' },
        { title: '전통 수공예 문화', detail: '등불 제작, 목공, 맞춤 직조 등 오랜 장인의 손길이 이어지는 공방.' },
        { title: '호이안의 밤 분위기', detail: '차량 없는 고요한 야간 거리에서 만끽하는 감성적인 근교의 밤.' },
      ],
      vi: [
        { title: 'Kiến trúc phố cổ', detail: 'Dạo bước qua những dãy nhà ống tường vàng, hiên gỗ và mái ngói phủ rêu.' },
        { title: 'Chùa Cầu', detail: 'Ngắm công trình cầu gỗ có mái che độc đáo bắc qua nhánh sông nhỏ.' },
        { title: 'Đèn lồng lụa', detail: 'Khám phá sắc màu ấm áp của những chiếc đèn lồng thủ công rực sáng mỗi tối.' },
        { title: 'Sông Hoài', detail: 'Lắng ngắm ánh đèn phản chiếu trên mặt nước lặng cùng những con thuyền gỗ.' },
        { title: 'Nghề thủ công', detail: 'Tìm hiểu nét tài hoa của nghệ nhân làm đèn lồng, gốm và mộc truyền thống.' },
        { title: 'Không gian phố cổ về đêm', detail: 'Tận hưởng bầu không khí đi bộ êm dịu, ấm áp và đậm chất hoài niệm.' },
      ],
    },
    relatedAttractionIds: ['my-son-sanctuary', 'bay-mau-coconut-forest', 'cu-lao-cham'],
  },

  /* =========================================================================
     07. MIKAZUKI WATER PARK (SPOTLIGHT 06 — WATER REFRACTION & ONSEN LEISURE)
     ========================================================================= */
  {
    id: 'mikazuki-water-park',
    slug: 'mikazuki-water-park',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: true,
    featuredOrder: 6,
    displayOrder: 7,
    layoutSpan: 'wide',
    effectVariant: 'mikazuki-water-refraction',
    textAlign: 'top-left',
    publicationStatus: 'published',
    categoryIds: ['iconic', 'leisure-play'],
    coverMediaId: 'attraction-mikazuki-waterpark',
    galleryMediaIds: [
      'attraction-mikazuki-waterpark',
      'attraction-mikazuki-onsen',
    ],
    name: {
      ko: '미카즈키 워터파크 365',
      vi: 'Mikazuki Water Park',
    },
    location: {
      ko: '리엔찌에우 · 다낭 만 해안',
      vi: 'Liên Chiểu · Vịnh Đà Nẵng',
    },
    regionalTag: {
      ko: '사계절 온수 워터파크 & 일본식 온센 휴양',
      vi: 'Công viên nước nóng bốn mùa & trải nghiệm Onsen Nhật Bản',
    },
    shortDescription: {
      ko: '투명한 돔 천장 아래 햇살이 반짝이는 사계절 온수 파도풀과 워터 슬라이드, 일본식 온센 스파가 어우러진 다낭의 대표 레저 공간입니다.',
      vi: 'Không gian vui chơi nước nóng trong nhà và ngoài trời đẳng cấp bên vịnh Đà Nẵng, kết hợp hồ tạo sóng, đường trượt nước và thư giãn Onsen chuẩn Nhật.',
    },
    story: {
      ko: '다낭 만 서쪽 해안선에 자리한 미카즈키 워터파크 365는 계절과 날씨에 구애받지 않고 즐길 수 있는 대형 실내·야외 복합 워터 레저 공간입니다. 웅장한 유리 돔 아래 맑은 빛이 수면에 부서지는 사계절 온수 파도풀과 역동적인 슬라이드, 그리고 다낭 만의 수평선을 바라보며 피로를 녹이는 일본식 미네랄 온센이 하루의 여행을 풍성하게 채워 줍니다.',
      vi: 'Tọa lạc bên bờ vịnh Đà Nẵng thoáng đãng, Mikazuki Water Park mang đến làn gió mới cho hành trình nghỉ dưỡng khi kết hợp hoàn hảo giữa công viên nước nóng bốn mùa và văn hóa tắm khoáng Onsen Nhật Bản. Dưới mái vòm kính rộng mở đón ánh sáng tự nhiên, mặt nước trong xanh gợn sóng hòa quyện cùng không gian trượt nước sôi động và khu thư giãn hướng biển đầy tinh tế.',
    },
    highlights: {
      ko: [
        '날씨와 계절에 관계없이 즐기는 사계절 온수 실내 파도풀 & 슬라이드',
        '자연 채광이 투명하게 굴절되는 웅장한 유리 돔 워터 아키텍처',
        '다낭 만 해안 전망과 함께 여독을 푸는 정통 일본식 미네랄 온센',
      ],
      vi: [
        'Không gian công viên nước nóng trong nhà vận hành bốn mùa dưới mái vòm kính',
        'Hồ tạo sóng, dòng sông lười và hệ thống đường trượt nước sôi động cho gia đình',
        'Khu khoáng nóng Onsen chuẩn Nhật hướng tầm nhìn thanh bình ra vịnh Đà Nẵng',
      ],
    },
    experiences: {
      ko: [
        { title: '실내 온수 파도풀', detail: '유리 돔을 통과한 햇살과 경쾌한 물결이 어우러지는 사계절 수변 공간.' },
        { title: '역동적 워터 슬라이드', detail: '곡선형 튜브 슬라이드와 시원한 물보라로 활력을 더하는 어트랙션.' },
        { title: '야외 리버 & 레저 풀', detail: '열대 조경과 해안 바람 사이로 여유롭게 흐르는 야외 워터 존.' },
        { title: '일본식 온센 & 웰니스', detail: '따뜻한 미네랄 온천수와 정갈한 목조 건축이 전하는 깊은 휴식.' },
        { title: '온 가족 사계절 휴양', detail: '아이부터 어른까지 각자의 리듬으로 물놀이와 힐링을 함께 누리는 공간.' },
      ],
      vi: [
        { title: 'Hồ tạo sóng trong nhà bốn mùa', detail: 'Làn nước ấm trong xanh đón ánh nắng tự nhiên xuyên qua mái vòm rộng lớn.' },
        { title: 'Hệ thống đường trượt nước', detail: 'Những cung đường trượt uốn lượn mang lại cảm giác sảng khoái và sôi động.' },
        { title: 'Dòng sông lười & hồ ngoài trời', detail: 'Thả mình trôi nhẹ giữa không gian nhiệt đới đón gió từ vịnh Đà Nẵng.' },
        { title: 'Thư giãn khoáng nóng Onsen', detail: 'Tái tạo năng lượng trong làn nước khoáng ấm áp mang phong vị kiến trúc Nhật Bản.' },
        { title: 'Không gian đa thế hệ', detail: 'Cân bằng hoàn hảo giữa hoạt động giải trí sôi nổi và khoảng lặng nghỉ dưỡng.' },
      ],
    },
    relatedAttractionIds: ['nui-than-tai', 'ba-na-hills', 'vinwonders-nam-hoi-an'],
  },

  /* =========================================================================
     08–18. VERIFIED EXPLORE ALL COLLECTION DESTINATIONS (PUBLISHED)
     ========================================================================= */
  {
    id: 'love-bridge',
    slug: 'love-bridge',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 8,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['iconic'],
    coverMediaId: 'attraction-love-bridge',
    galleryMediaIds: ['attraction-love-bridge', 'attraction-dragon-bridge-span'],
    name: { ko: '사랑의 부두 & 잉어용', vi: 'Cầu Tình Yêu' },
    location: { ko: '선짜 · 한강 동쪽 수변', vi: 'Sơn Trà · Bờ Đông sông Hàn' },
    regionalTag: { ko: '한강 수변 로맨틱 포인트', vi: 'Điểm dạo ngắm sông Hàn thơ mộng' },
    shortDescription: {
      ko: '한강 위로 뻗은 낭만적인 산책 부두와 다낭의 도약을 상징하는 백석 잉어용 동상이 어우러진 수변 명소입니다.',
      vi: 'Cây cầu gỗ hướng ra sông Hàn nổi bật bên tượng Cá Chép Hóa Rồng, nơi lý tưởng để ngắm ánh chiều và nhịp sống đôi bờ.',
    },
    story: {
      ko: '용다리 바로 옆 한강 동쪽 수변에 자리한 사랑의 부두는 붉은 등불 아치와 백석 잉어용 조각상으로 사랑받는 산책 명소입니다. 저녁 바람을 맞으며 강 건너 도심 스카이라인과 용다리의 야경을 가장 가까이서 감상할 수 있습니다.',
      vi: 'Nằm ngay bên bờ Đông sông Hàn kề cận Cầu Rồng, Cầu Tình Yêu và tượng Cá Chép Hóa Rồng tạo nên khoảng dừng chân duyên dáng giữa lòng phố biển. Ánh đèn dịu dọc lan can cùng góc nhìn trực diện ra dòng sông biến nơi đây thành điểm ngắm hoàng hôn được yêu thích.',
    },
    highlights: {
      ko: ['한강 수변을 장식하는 백석 잉어용 조형물', '용다리와 도심 야경을 정면으로 바라보는 산책 부두'],
      vi: ['Tượng Cá Chép Hóa Rồng điêu khắc đá trắng hướng ra mặt sông', 'Góc nhìn rộng mở hướng thẳng về Cầu Rồng và đường chân trời thành phố'],
    },
    experiences: {
      ko: [{ title: '해 질 녘 수변 산책', detail: '강바람을 맞으며 도심의 불빛이 켜지는 순간을 여유롭게 감상.' }],
      vi: [{ title: 'Dạo mát bên bờ Đông', detail: 'Tận hưởng gió sông và ngắm ánh đèn thành phố lên dần sau hoàng hôn.' }],
    },
    relatedAttractionIds: ['dragon-bridge', 'han-market'],
  },
  {
    id: 'da-nang-cathedral',
    slug: 'da-nang-cathedral',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 9,
    layoutSpan: 'tall',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['iconic', 'culture-spiritual'],
    coverMediaId: 'attraction-cathedral-pink',
    galleryMediaIds: ['attraction-cathedral-pink'],
    name: { ko: '다낭 대성당 (핑크 성당)', vi: 'Nhà thờ Chính Tòa Đà Nẵng' },
    location: { ko: '하이쩌우 · 쩐푸 거리', vi: 'Hải Châu · Đường Trần Phú' },
    regionalTag: { ko: '도심 속 파스텔 고딕 건축', vi: 'Dấu ấn kiến trúc Gothic giữa trung tâm' },
    shortDescription: {
      ko: '부드러운 파스텔 핑크 외벽과 뾰족한 고딕 첨탑, 지붕 위 수탉 풍향계로 유명한 다낭 도심의 대표 건축 유산입니다.',
      vi: 'Công trình kiến trúc Gothic nổi bật với sắc hồng pastel thanh nhã, khung cửa kính màu và tháp chuông vươn cao trên phố Trần Phú.',
    },
    story: {
      ko: '다낭 도심 중심부에 자리한 다낭 대성당은 우아한 고딕 아치와 섬세한 스테인드글라스, 그리고 특유의 연분홍 외벽으로 여행자들의 시선을 사로잡습니다. 번화한 쩐푸 거리와 한시장 가까이 있으면서도 성당 마당에 들어서면 고요하고 단아한 분위기가 감돕니다.',
      vi: 'Nổi bật giữa trung tâm quận Hải Châu, Nhà thờ Chính Tòa Đà Nẵng (thường gọi là Nhà thờ Con Gà) gây ấn tượng với những vòm nhọn Gothic thanh thoát và gam màu hồng phấn dịu mắt. Đây là điểm dừng kiến trúc tinh tế nằm ngay gần trục sông Hàn và Chợ Hàn.',
    },
    highlights: {
      ko: ['고딕 양식 첨탑과 스테인드글라스가 어우러진 파스텔 핑크 파사드', '한시장과 한강 산책로를 함께 둘러보기 좋은 도심 입지'],
      vi: ['Mặt tiền sắc hồng pastel hài hòa cùng vòm nhọn và ô kính màu cổ điển', 'Vị trí trung tâm thuận tiện kết hợp dạo phố ven sông Hàn'],
    },
    experiences: {
      ko: [{ title: '고딕 건축 감상', detail: '맑은 햇살 아래 선명하게 빛나는 성당 첨탑과 아치 회랑의 조형미.' }],
      vi: [{ title: 'Chiêm ngưỡng kiến trúc', detail: 'Ngắm đường nét đối xứng tinh tế của tháp chuông và hành lang đá cổ.' }],
    },
    relatedAttractionIds: ['han-market', 'cham-museum', 'dragon-bridge'],
  },
  {
    id: 'cham-museum',
    slug: 'cham-museum',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 10,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['culture-spiritual'],
    coverMediaId: 'attraction-cham-museum',
    galleryMediaIds: ['attraction-cham-museum', 'attraction-my-son-temple'],
    name: { ko: '다낭 참 조각 박물관', vi: 'Bảo tàng Điêu khắc Chăm' },
    location: { ko: '하이쩌우 · 한강 서쪽 수변', vi: 'Hải Châu · Ven sông Hàn' },
    regionalTag: { ko: '고대 참파 예술의 보고', vi: 'Kho tàng nghệ thuật điêu khắc Chămpa cổ' },
    shortDescription: {
      ko: '중부 베트남 고대 참파 왕국의 정교한 사암 조각과 신화 부조를 가까이서 만나는 깊이 있는 문화 예술 공간입니다.',
      vi: 'Không gian trưng bày những kiệt tác điêu khắc sa thạch tinh xảo của văn minh Chămpa trong kiến trúc bảo tàng cổ kính bên sông Hàn.',
    },
    story: {
      ko: '한강 변의 고풍스러운 노란 아치 건물에 자리한 참 조각 박물관은 미선 유적지 등 중부 전역에서 전해진 고대 참파 조각 예술을 차분히 마주할 수 있는 공간입니다. 자연광이 스며드는 전시실에서 사암에 새겨진 우아한 선과 생동감 있는 신화 부조가 깊은 울림을 줍니다.',
      vi: 'Tọa lạc bên bờ Tây sông Hàn, Bảo tàng Điêu khắc Chăm mang đến hành trình khám phá chiều sâu văn hóa miền Trung qua hàng trăm hiện vật sa thạch và đất nung quý giá. Không gian trưng bày thoáng mở ánh sáng tự nhiên giúp từng đường nét chạm khắc cổ hiện lên đầy sống động.',
    },
    highlights: {
      ko: ['고대 참파 왕국의 사암 부조와 조각 걸작 전시', '미선 유적지 방문 전후에 함께 보면 더욱 깊은 역사적 맥락'],
      vi: ['Bộ sưu tập điêu khắc sa thạch Chămpa tinh xảo mang giá trị nghệ thuật sâu sắc', 'Điểm kết nối hoàn hảo về mạch văn hóa cùng Thánh địa Mỹ Sơn'],
    },
    experiences: {
      ko: [{ title: '사암 조각 예술 감상', detail: '고요한 갤러리에서 고대 중부 문명의 미학과 상징을 천천히 음미.' }],
      vi: [{ title: 'Thưởng lãm nghệ thuật cổ', detail: 'Dành thời gian quan sát cận cảnh tạo hình uyển chuyển trên từng khối đá cổ.' }],
    },
    relatedAttractionIds: ['my-son-sanctuary', 'marble-mountains', 'da-nang-cathedral'],
  },
  {
    id: 'nui-than-tai',
    slug: 'nui-than-tai',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 11,
    layoutSpan: 'wide',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['leisure-play'],
    coverMediaId: 'attraction-nui-than-tai',
    galleryMediaIds: ['attraction-nui-than-tai'],
    name: { ko: '누이탄타이 온천 공원', vi: 'Công viên suối khoáng nóng Núi Thần Tài' },
    location: { ko: '호아방 · 바나–누이쭈아 계곡', vi: 'Hòa Vang · Thung lũng Bà Nà – Núi Chúa' },
    regionalTag: { ko: '자연 속 온천 웰니스 & 워터 레저', vi: 'Thư giãn khoáng nóng & giải trí giữa núi rừng' },
    shortDescription: {
      ko: '울창한 산림 계곡 사이로 천연 온천욕과 머드 스파, 가족형 워터파크가 조화를 이루는 힐링 레저 공간입니다.',
      vi: 'Không gian kết hợp suối khoáng nóng tự nhiên, tắm bùn thư giãn và khu vui chơi nước giữa thung lũng rừng xanh mát lành.',
    },
    story: {
      ko: '바나–누이쭈아 자연 보호구역 자락에 안긴 누이탄타이 온천 공원은 도심의 열기에서 벗어나 자연 속에서 온전한 휴식을 누릴 수 있는 곳입니다. 노천 온천탕과 계곡 전망 스파, 온 가족이 함께 즐기는 워터 레저 시설이 푸른 숲과 자연스럽게 어우러집니다.',
      vi: 'Nép mình giữa thung lũng xanh mát thuộc khu vực Bà Nà – Núi Chúa, Công viên suối khoáng nóng Núi Thần Tài mang đến trải nghiệm tái tạo năng lượng trọn vẹn giữa thiên nhiên. Du khách có thể thư thái ngâm mình trong làn khoáng ấm hoặc tận hưởng không gian vui chơi nước trong lành cùng gia đình.',
    },
    highlights: {
      ko: ['푸른 산자락을 바라보며 즐기는 노천 온천과 머드 스파', '휴식과 물놀이를 함께 누리는 다세대 가족 친화 공간'],
      vi: ['Tắm khoáng nóng, tắm bùn và không gian thư giãn hòa cùng thiên nhiên', 'Phù hợp cho hành trình nghỉ dưỡng đa thế hệ cần sự cân bằng'],
    },
    experiences: {
      ko: [{ title: '숲속 노천 온천 휴식', detail: '산바람을 느끼며 따뜻한 천연 미네랄 온천에서 여독을 푸는 시간.' }],
      vi: [{ title: 'Thư giãn suối khoáng giữa rừng', detail: 'Tận hưởng sự tĩnh tại của làn nước khoáng ấm giữa không gian xanh mở.' }],
    },
    relatedAttractionIds: ['ba-na-hills', 'mikazuki-water-park', 'vinwonders-nam-hoi-an'],
  },
  {
    id: 'vinwonders-nam-hoi-an',
    slug: 'vinwonders-nam-hoi-an',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 12,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['leisure-play', 'nearby'],
    coverMediaId: 'attraction-vinwonders-nam-hoi-an',
    galleryMediaIds: ['attraction-vinwonders-nam-hoi-an'],
    name: { ko: '빈원더스 남호이안', vi: 'VinWonders Nam Hội An' },
    location: { ko: '호이안 남부 · 꽝남성', vi: 'Nam Hội An · Quảng Nam' },
    regionalTag: { ko: '문화 유산과 테마파크의 만남', vi: 'Tổ hợp giải trí & không gian văn hóa' },
    shortDescription: {
      ko: '전통 공예 마을과 리버 사파리, 동서양 건축이 어우러진 항구 광장이 한곳에 모인 중부 대표 복합 테마파크입니다.',
      vi: 'Tổ hợp trải nghiệm đa sắc kết hợp bến cảng giao thoa kiến trúc, đảo văn hóa dân gian, du khảo sông nước và khu vui chơi hiện đại.',
    },
    story: {
      ko: '호이안 남부 해안선 인근에 자리한 빈원더스 남호이안은 현대적인 어트랙션에 베트남 전통 문화와 수로 사파리 체험을 결합한 대규모 테마 공간입니다. 강을 따라 배를 타고 동물을 만나는 리버 사파리와 민속 예술 섬이 가족 여행에 색다른 즐거움을 더합니다.',
      vi: 'Tọa lạc tại vùng duyên hải Nam Hội An, VinWonders Nam Hội An tạo dấu ấn riêng nhờ sự kết hợp giữa vui chơi hiện đại và chiều sâu văn hóa truyền thống. Từ Bến cảng giao thoa rực rỡ đến Đảo văn hóa dân gian và trải nghiệm du ngoạn sông nước, nơi đây mang lại trọn ngày khám phá sống động.',
    },
    highlights: {
      ko: ['전통 수공예와 민속 공연을 만나는 문화의 섬', '배를 타고 수로를 따라 이동하는 이색적인 리버 사파리'],
      vi: ['Bến cảng giao thoa tái hiện kiến trúc Đông – Tây giàu sắc màu', 'Không gian văn hóa dân gian kết hợp vui chơi giải trí cho cả gia đình'],
    },
    experiences: {
      ko: [{ title: '문화와 레저의 하루', detail: '전통 예술 감상과 다채로운 테마 구역을 여유롭게 넘나드는 체험.' }],
      vi: [{ title: 'Hành trình đa trải nghiệm', detail: 'Kết hợp khám phá làng nghề truyền thống và không gian giải trí hiện đại.' }],
    },
    relatedAttractionIds: ['hoi-an-ancient-town', 'bay-mau-coconut-forest'],
  },
  {
    id: 'han-market',
    slug: 'han-market',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 13,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['local-life'],
    coverMediaId: 'attraction-han-market',
    galleryMediaIds: ['attraction-han-market'],
    name: { ko: '한시장 (쩌한)', vi: 'Chợ Hàn' },
    location: { ko: '하이쩌우 · 한강 도심 중심부', vi: 'Hải Châu · Trung tâm Đà Nẵng' },
    regionalTag: { ko: '다낭 도심의 생생한 로컬 마켓', vi: 'Nhịp sống thương mại truyền thống trung tâm' },
    shortDescription: {
      ko: '향긋한 베트남 커피와 열대 과일, 다채로운 직물과 전통 아오자이 제작 풍경이 어우러지는 다낭 대표 전통 시장입니다.',
      vi: 'Ngôi chợ lâu đời ngay trung tâm thành phố, hội tụ đặc sản miền Trung, hương cà phê rang và những gian hàng vải lụa đầy màu sắc.',
    },
    story: {
      ko: '한강 변 쩐푸 거리 중심에 자리한 한시장은 다낭의 오랜 상업 역사와 현지 일상을 가장 가까이서 느낄 수 있는 전통 시장입니다. 1층의 활기찬 건어물·커피·열대 과일 가판대부터 2층의 알록달록한 원단과 아오자이 상점까지 다낭 특유의 생동감이 가득합니다.',
      vi: 'Nằm gần bờ Tây sông Hàn, Chợ Hàn là điểm chạm quen thuộc để cảm nhận nhịp sống bản địa chân thực của Đà Nẵng. Từ khu đặc sản địa phương, trái cây nhiệt đới đến tầng lầu rực rỡ vải vóc và nghề may áo dài truyền thống, mỗi lối đi đều tràn đầy sắc màu và thanh âm sinh động.',
    },
    highlights: {
      ko: ['다낭의 커피, 말린 과일, 중부 특산물이 모이는 활기찬 로컬 공간', '원단 선택부터 맞춤 의류 문화를 엿보는 2층 직물 구역'],
      vi: ['Không gian giao thương lâu đời gắn liền với nhịp sống trung tâm Đà Nẵng', 'Nơi khám phá đặc sản bản địa, cà phê và nghề may đo truyền thống'],
    },
    experiences: {
      ko: [{ title: '도심 로컬 시장 산책', detail: '다낭 사람들의 활기찬 아침과 다채로운 색감·향기를 오감으로 체험.' }],
      vi: [{ title: 'Dạo chợ cảm nhận bản sắc', detail: 'Hòa mình vào không khí mộc mạc và nụ cười hiếu khách của tiểu thương địa phương.' }],
    },
    relatedAttractionIds: ['con-market', 'da-nang-cathedral', 'dragon-bridge'],
  },
  {
    id: 'con-market',
    slug: 'con-market',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 14,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['local-life'],
    coverMediaId: 'attraction-con-market',
    galleryMediaIds: ['attraction-con-market'],
    name: { ko: '꼰시장 (쩌꼰)', vi: 'Chợ Cồn' },
    location: { ko: '하이쩌우 · 훙브엉 거리', vi: 'Hải Châu · Đường Hùng Vương' },
    regionalTag: { ko: '현지 식문화가 살아 숨 쉬는 시장', vi: 'Thiên đường đời sống & ẩm thực bản địa' },
    shortDescription: {
      ko: '다낭 현지인들의 일상과 풍성한 중부 길거리 식문화가 가장 생생하게 살아 숨 쉬는 전통 재래시장입니다.',
      vi: 'Ngôi chợ lớn gắn bó với đời sống thường nhật của người dân Đà Nẵng, nổi tiếng bởi sự trù phú và không khí ẩm thực bản địa chân chất.',
    },
    story: {
      ko: '관광객보다 다낭 현지인들의 발걸음이 더 많이 오가는 꼰시장은 도시의 진짜 리듬을 마주할 수 있는 곳입니다. 계절 과일과 신선한 농산물, 김이 모락모락 오르는 중부 전통 간식 가판대가 어우러져 꾸밈없는 로컬 매력을 전합니다.',
      vi: 'Chợ Cồn là bức tranh sống động nhất về đời sống thường ngày của người Đà Nẵng. Bên cạnh các dãy hàng nông sản và đặc sản miền Trung phong phú, khu ẩm thực truyền thống tấp nập buổi chiều mang lại trải nghiệm văn hóa bản địa gần gũi và khó quên.',
    },
    highlights: {
      ko: ['다낭 현지인의 일상을 꾸밈없이 만나는 대형 전통 시장', '다채로운 중부 전통 간식과 식재료가 모이는 미식 문화 공간'],
      vi: ['Không gian giao thương sôi nổi đậm chất đời thường của người dân địa phương', 'Điểm dừng chân lý tưởng để khám phá văn hóa ẩm thực đường phố miền Trung'],
    },
    experiences: {
      ko: [{ title: '로컬 미식 골목 탐방', detail: '현지인들과 나란히 앉아 중부 특유의 소박한 음식 문화를 경험.' }],
      vi: [{ title: 'Khám phá văn hóa chợ địa phương', detail: 'Quan sát nhịp sống rộn ràng và thưởng thức hương vị truyền thống đặc trưng.' }],
    },
    relatedAttractionIds: ['han-market', 'da-nang-cathedral'],
  },
  {
    id: 'bay-mau-coconut-forest',
    slug: 'bay-mau-coconut-forest',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 15,
    layoutSpan: 'wide',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    categoryIds: ['local-life', 'nearby'],
    coverMediaId: 'attraction-bay-mau-coconut',
    galleryMediaIds: ['attraction-bay-mau-coconut'],
    name: { ko: '바이머우 코코넛 숲', vi: 'Rừng dừa Bảy Mẫu' },
    location: { ko: '호이안 깜탄 · 생태 수로', vi: 'Cẩm Thanh · Hội An' },
    regionalTag: { ko: '전통 바구니배 생태 체험', vi: 'Trải nghiệm thuyền thúng giữa rừng dừa nước' },
    shortDescription: {
      ko: '울창한 니파 야자수 수로 사이를 둥근 전통 바구니배로 누비며 중부 강변 마을의 정겨운 생태 문화를 만나는 곳입니다.',
      vi: 'Không gian sông nước xanh mát nơi những chiếc thuyền thúng len lỏi qua rặng dừa nước rợp bóng tại làng sinh thái Cẩm Thanh.',
    },
    story: {
      ko: '호이안 외곽 깜탄 마을에 펼쳐진 바이머우 코코넛 숲은 드넓은 수로와 푸른 야자수 군락이 어우러진 생태 공간입니다. 현지 뱃사공이 노를 젓는 전통 대나무 바구니배에 올라 잔잔한 물길을 따라 들어가면, 야자 잎 사이로 쏟아지는 햇살과 강변 마을 특유의 유쾌한 정취를 만끽할 수 있습니다.',
      vi: 'Tọa lạc tại xã Cẩm Thanh ven hạ lưu sông Thu Bồn, Rừng dừa Bảy Mẫu mang lại cảm giác bình yên hiếm có giữa bạt ngàn rặng dừa nước xanh thẳm. Ngồi trên chiếc thuyền thúng tre truyền thống lướt nhẹ qua từng con rạch nhỏ là trải nghiệm đậm đà bản sắc miền sông nước.',
    },
    highlights: {
      ko: ['전통 대나무 바구니배를 타고 즐기는 푸른 야자수 수로 유람', '호이안 올드타운과 반나절로 자연스럽게 연결되는 생태 체험'],
      vi: ['Trải nghiệm ngồi thuyền thúng len lỏi qua hệ sinh thái dừa nước xanh mát', 'Kết nối thuận tiện trong cùng hành trình khám phá Phố cổ Hội An'],
    },
    experiences: {
      ko: [{ title: '바구니배 생태 유람', detail: '잔잔한 야자수 그늘 아래에서 강변 어촌의 전통과 여유를 만끽.' }],
      vi: [{ title: 'Du ngoạn rạch dừa nước', detail: 'Lắng nghe câu chuyện làng chài và tận hưởng bầu không khí trong lành.' }],
    },
    relatedAttractionIds: ['hoi-an-ancient-town', 'cu-lao-cham', 'vinwonders-nam-hoi-an'],
  },
  {
    id: 'my-son-sanctuary',
    slug: 'my-son-sanctuary',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 16,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    isCentralExtension: true,
    categoryIds: ['culture-spiritual', 'nearby'],
    coverMediaId: 'heritage-my-son-sanctuary',
    galleryMediaIds: ['heritage-my-son-sanctuary', 'attraction-my-son-temple'],
    name: { ko: '미선 유적지', vi: 'Thánh địa Mỹ Sơn' },
    location: { ko: '다낭 근교 탐험 · 주이쑤옌', vi: 'Khám phá lân cận · Duy Xuyên' },
    regionalTag: { ko: '고대 참파 왕국의 성지 유적', vi: 'Quần thể đền tháp Chămpa cổ giữa thung lũng' },
    shortDescription: {
      ko: '울창한 산악 계곡 속에 고요히 서 있는 고대 참파 왕국의 붉은 벽돌 사원군으로, 신비로운 시간의 깊이를 품고 있습니다.',
      vi: 'Quần thể tháp gạch đỏ cổ kính ẩn mình trong thung lũng núi rừng, lưu giữ tinh hoa kiến trúc và tín ngưỡng của vương quốc Chămpa.',
    },
    story: {
      ko: '사방이 푸른 산으로 둘러싸인 아늑한 계곡에 자리한 미선 유적지는 고대 참파 문명의 종교적 중심지였습니다. 이른 아침 산안개 사이로 붉은 벽돌 탑과 정교한 사암 부조가 모습을 드러낼 때면, 천 년의 세월을 건너온 고요한 장엄함이 공간 전체를 채웁니다.',
      vi: 'Ẩn mình giữa thung lũng xanh thẳm bao bọc bởi núi đồi, Thánh địa Mỹ Sơn là chứng tích huy hoàng của kiến trúc gạch nung và nghệ thuật điêu khắc Chămpa xưa. Ánh nắng sớm xuyên qua tán rừng rọi lên từng mảng tường gạch đỏ rêu phong tạo nên vẻ đẹp trầm mặc đầy cuốn hút.',
    },
    highlights: {
      ko: ['푸른 산악 계곡과 대비되는 고대 붉은 벽돌 사원 건축', '다낭 참 조각 박물관과 이어지는 고대 문명의 서사'],
      vi: ['Kiến trúc tháp gạch đỏ độc đáo hòa quyện cùng thiên nhiên thung lũng tĩnh lặng', 'Hành trình khám phá lịch sử sâu sắc kết nối cùng Bảo tàng Điêu khắc Chăm'],
    },
    experiences: {
      ko: [{ title: '아침 햇살 속 유적 산책', detail: '고요한 산새 소리와 함께 고대 사원군의 정교한 벽돌 조각을 감상.' }],
      vi: [{ title: 'Dạo bước giữa di tích cổ', detail: 'Cảm nhận sự tĩnh lặng của núi rừng và nghệ thuật kiến trúc Chămpa tinh tế.' }],
    },
    relatedAttractionIds: ['cham-museum', 'hoi-an-ancient-town', 'bay-mau-coconut-forest'],
  },
  {
    id: 'cu-lao-cham',
    slug: 'cu-lao-cham',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 17,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'published',
    isCentralExtension: true,
    categoryIds: ['nearby'],
    coverMediaId: 'attraction-cu-lao-cham',
    galleryMediaIds: ['attraction-cu-lao-cham'],
    name: { ko: '꾸라오참 섬', vi: 'Cù Lao Chàm' },
    location: { ko: '다낭 근교 탐험 · 호이안 앞바다', vi: 'Khám phá lân cận · Biển đảo Cù Lao Chàm' },
    regionalTag: { ko: '청정 해양 생물권 보호 섬', vi: 'Cụm đảo sinh quyển nguyên sơ ngoài khơi Hội An' },
    shortDescription: {
      ko: '투명한 에메랄드빛 바다와 초록빛 원시 숲, 소박한 어촌 마을이 자연 그대로 보존된 다낭 근교의 보석 같은 섬입니다.',
      vi: 'Cụm đảo xanh nguyên sơ với làn nước trong veo, rạn san hô tự nhiên và nhịp sống làng chài thanh bình vùng biển lân cận Đà Nẵng.',
    },
    story: {
      ko: '호이안 해안 너머로 자리한 꾸라오참은 맑은 수질과 울창한 섬 숲이 조화를 이루는 해양 보호구역입니다. 일회용 플라스틱을 줄이며 자연을 지키는 소박한 어촌의 삶과 투명한 산호초 바다가 도심에서 벗어난 순수한 해방감을 선사합니다.',
      vi: 'Cách bờ biển Hội An một chuyến vượt sóng ngắn, Cù Lao Chàm là khu dự trữ sinh quyển nổi tiếng với thiên nhiên trong lành và nếp sống đảo mộc mạc. Những bãi cát trắng êm ả, làn nước xanh ngọc và làng chài yên bình tạo nên điểm nhấn biển đảo đầy sức sống cho hành trình khám phá lân cận.',
    },
    highlights: {
      ko: ['투명한 바닷물과 건강한 산호초가 어우러진 청정 해양 경관', '자연 보전 의식이 살아 있는 평온한 어촌 마을 풍경'],
      vi: ['Làn nước biển trong vắt và cảnh quan đảo xanh nguyên vẹn', 'Không khí làng chài yên bình tách biệt khỏi nhịp sống đô thị'],
    },
    experiences: {
      ko: [{ title: '청정 바다와 섬 마을 휴식', detail: '맑은 수면 위로 펼쳐지는 산호 바다와 한적한 백사장의 여유.' }],
      vi: [{ title: 'Tận hưởng biển đảo nguyên sơ', detail: 'Thư thái bên những bãi biển thanh vắng và khám phá đời sống cư dân đảo.' }],
    },
    relatedAttractionIds: ['hoi-an-ancient-town', 'bay-mau-coconut-forest', 'my-son-sanctuary'],
  },

  /* =========================================================================
     19–21. PENDING VERIFIED MEDIA (FAIL-CLOSED IN UI PER MEDIA GOVERNANCE)
     Retained in data foundation so adding verified local WebPs publishes them
     automatically with zero UI code changes.
     ========================================================================= */
  {
    id: 'non-nuoc-stone-village',
    slug: 'non-nuoc-stone-village',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 19,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'pending_media',
    categoryIds: ['culture-spiritual'],
    coverMediaId: null,
    galleryMediaIds: [],
    name: { ko: '논누옥 석조 공예 마을', vi: 'Làng đá mỹ nghệ Non Nước' },
    location: { ko: '응우한선 기슭', vi: 'Chân núi Ngũ Hành Sơn' },
    regionalTag: { ko: '전통 석조 장인 마을', vi: 'Làng nghề điêu khắc đá truyền thống' },
    shortDescription: { ko: '오행산 기슭에서 대를 이어온 전통 석조 공예 마을.', vi: 'Làng nghề điêu khắc đá truyền thống lâu đời dưới chân Ngũ Hành Sơn.' },
    story: { ko: '', vi: '' },
    highlights: { ko: [], vi: [] },
    experiences: { ko: [], vi: [] },
    relatedAttractionIds: ['marble-mountains'],
  },
  {
    id: 'son-tra-night-market',
    slug: 'son-tra-night-market',
    destinationId: 'da-nang',
    parentAttractionId: null,
    featured: false,
    featuredOrder: null,
    displayOrder: 21,
    layoutSpan: 'standard',
    effectVariant: null,
    textAlign: 'bottom-left',
    publicationStatus: 'pending_media',
    categoryIds: ['local-life'],
    coverMediaId: null,
    galleryMediaIds: [],
    name: { ko: '선짜 야시장', vi: 'Chợ đêm Sơn Trà' },
    location: { ko: '선짜 · 용다리 동쪽 인근', vi: 'Sơn Trà · Gần bờ Đông Cầu Rồng' },
    regionalTag: { ko: '활기찬 다낭의 야간 로컬 거리', vi: 'Không gian chợ đêm sôi động bên sông Hàn' },
    shortDescription: { ko: '용다리 인근에서 다낭의 활기찬 밤 문화와 로컬 먹거리를 만나는 야시장.', vi: 'Điểm dạo đêm rực rỡ sắc màu với ẩm thực đường phố và quà lưu niệm gần Cầu Rồng.' },
    story: { ko: '', vi: '' },
    highlights: { ko: [], vi: [] },
    experiences: { ko: [], vi: [] },
    relatedAttractionIds: ['dragon-bridge', 'love-bridge'],
  },
]);

export const DA_NANG_ATTRACTIONS_UI = Object.freeze({
  ko: {
    sectionAria: '다낭 대표 명소 탐색기',
    dockNavAria: '명소 탐색기 빠른 이동',
    dockLabels: ['대표 명소', '전체 명소'],
    skipLabel: '건너뛰기',
    skipAria: '명소 섹션을 건너뛰고 미식 여정으로 이동',
    spotlightEyebrow: 'ICONIC DESTINATIONS',
    spotlightExploreBtn: '명소 자세히 보기',
    spotlightHint: '스크롤하거나 아래 썸네일을 선택해 여섯 곳의 대표 명소를 감상하세요',
    collectionEyebrow: 'EXPLORE ALL',
    collectionTitle: '다낭과 그 너머를 만나다',
    collectionSubtitle:
      '다낭 도심의 상징적인 랜드마크부터 고요한 사찰, 활기찬 로컬 시장, 그리고 호이안·미선·꾸라오참 등 다낭 근교의 매력적인 여정까지 한눈에 탐색해 보세요.',
    showMoreBtn: '더 많은 명소 보기',
    showLessBtn: '접기',
    quickViewClose: '닫기',
    quickViewPrev: '이전 명소',
    quickViewNext: '다음 명소',
    quickViewStoryTitle: '이야기',
    quickViewHighlightsTitle: '핵심 매력',
    quickViewExperiencesTitle: '주요 볼거리 & 체험',
    quickViewGalleryTitle: '공간 화보',
    quickViewRelatedTitle: '함께 둘러보면 좋은 곳',
    quickViewLightboxOpen: '전체 화면 확대',
    quickViewZoomIn: '확대 (2×)',
    quickViewZoomOut: '원래 크기',
    photoCreditPrefix: '사진',
    countSuffix: '곳',
  },
  vi: {
    sectionAria: 'Khám phá điểm đến biểu tượng Đà Nẵng',
    dockNavAria: 'Điều hướng nhanh điểm đến biểu tượng',
    dockLabels: ['Điểm nổi bật', 'Tất cả địa điểm'],
    skipLabel: 'Bỏ qua',
    skipAria: 'Bỏ qua phần Điểm đến và chuyển sang Ẩm thực',
    spotlightEyebrow: 'ICONIC DESTINATIONS',
    spotlightExploreBtn: 'Khám phá địa điểm',
    spotlightHint: 'Cuộn hoặc chọn trực tiếp 6 điểm đến tiêu biểu phía dưới',
    collectionEyebrow: 'EXPLORE ALL',
    collectionTitle: 'Khám phá Đà Nẵng và những miền đất lân cận',
    collectionSubtitle:
      'Từ những công trình biểu tượng giữa mây trời, không gian tâm linh thanh tịnh, nhịp sống bản địa đến Hội An, Mỹ Sơn, Cù Lao Chàm và những điểm đến lân cận giàu bản sắc.',
    showMoreBtn: 'Xem thêm địa điểm',
    showLessBtn: 'Thu gọn',
    quickViewClose: 'Đóng',
    quickViewPrev: 'Địa điểm trước',
    quickViewNext: 'Địa điểm tiếp theo',
    quickViewStoryTitle: 'Câu chuyện địa danh',
    quickViewHighlightsTitle: 'Những nét đặc trưng',
    quickViewExperiencesTitle: 'Điểm nhấn & trải nghiệm đáng khám phá',
    quickViewGalleryTitle: 'Bộ ảnh địa danh',
    quickViewRelatedTitle: 'Địa danh liên quan',
    quickViewLightboxOpen: 'Xem toàn màn hình',
    quickViewZoomIn: 'Phóng to (2×)',
    quickViewZoomOut: 'Thu về chuẩn',
    photoCreditPrefix: 'Ảnh',
    countSuffix: 'địa điểm',
  },
});

export function getPublishedAttractions(items = DA_NANG_ATTRACTIONS_COLLECTION) {
  return items
    .filter((item) => item.publicationStatus === 'published' && item.coverMediaId)
    .sort((a, b) => a.displayOrder - b.displayOrder);
}

export function getFeaturedSpotlightAttractions(items = DA_NANG_ATTRACTIONS_COLLECTION) {
  return getPublishedAttractions(items)
    .filter((item) => item.featured)
    .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99));
}

export function resolveAttractionMedia(mediaId) {
  if (!mediaId) return null;
  try {
    return getDaNangMedia(mediaId);
  } catch {
    return null;
  }
}

export default DA_NANG_ATTRACTIONS_COLLECTION;
