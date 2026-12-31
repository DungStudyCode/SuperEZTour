/**
 * Super EZ Tour — WEB-HOME-DESTINATION-01
 * Curated Editorial Showcase Data for the 10 Canonical Vietnam Destinations
 *
 * - Keeps `vietnamDestinations.js` untouched for unrelated consumers (MegaMenu, Search, QuoteModal)
 * - Supplies Korean-first KO/VI editorial copy, 30 unique SVG-icon experiences (3 per destination),
 *   10 distinct ambient effect identifiers, and dual collapsed/expanded focal points.
 */

export const DESTINATION_SHOWCASE_MAP = Object.freeze({
  'ha-noi': {
    number: '01',
    subtitleEn: 'THE TIMELESS CAPITAL',
    effectId: 'hanoi-sunbeams',
    themeTint: 'rgba(196, 162, 92, 0.24)',
    image: '/assets/home/hero/ha-noi.webp',
    srcSet: '/assets/home/hero/ha-noi-768w.webp 768w, /assets/home/hero/ha-noi-1280w.webp 1280w, /assets/home/hero/ha-noi.webp 1920w',
    focalCollapsed: '62% 46%',
    focalExpanded: '58% 44%',
    mediaCredit: 'Super EZ Tour Canonical Library · /assets/home/hero/ha-noi.webp',
    descVi:
      'Chạm vào nhịp sống bình dị giữa những con phố nhuốm màu thời gian và miền ký ức bên hồ.',
    descKo:
      '세월이 스민 골목과 고요한 호숫가, 천년 고도 하노이만의 우아한 일상을 마주합니다.',
    experiences: [
      { icon: 'landmark', labelVi: 'Phố cổ', labelKo: '구시가지' },
      { icon: 'waves', labelVi: 'Hồ Hoàn Kiếm', labelKo: '호안끼엠 호수' },
      { icon: 'utensils', labelVi: 'Ẩm thực Hà Thành', labelKo: '하노이 미식' },
    ],
  },
  'sa-pa': {
    number: '02',
    subtitleEn: 'ABOVE THE CLOUDS',
    effectId: 'sapa-clouds',
    themeTint: 'rgba(145, 186, 152, 0.22)',
    image: '/assets/home/hero/sa-pa.webp',
    srcSet: null,
    focalCollapsed: '59% 56%',
    focalExpanded: '52% 52%',
    mediaCredit: 'Super EZ Tour Canonical Library · /assets/home/hero/sa-pa.webp',
    descVi:
      'Bước giữa những tầng mây, nơi ruộng bậc thang ôm lấy núi rừng Tây Bắc.',
    descKo:
      '구름이 머무는 므엉호아 계곡, 끝없이 이어지는 다랑논 위에서 만나는 북부의 장관.',
    experiences: [
      { icon: 'mountain', labelVi: 'Fansipan', labelKo: '판시판' },
      { icon: 'layers', labelVi: 'Ruộng bậc thang', labelKo: '계단식 논' },
      { icon: 'home', labelVi: 'Bản làng vùng cao', labelKo: '고산 마을' },
    ],
  },
  'ha-long': {
    number: '03',
    subtitleEn: 'THE EMERALD WONDER',
    effectId: 'halong-emerald',
    themeTint: 'rgba(42, 168, 162, 0.24)',
    image: '/assets/home/hero/ha-long.webp',
    srcSet: null,
    focalCollapsed: '62% 56%',
    focalExpanded: '56% 52%',
    mediaCredit: 'Super EZ Tour Canonical Library · /assets/home/hero/ha-long.webp',
    descVi:
      'Lạc giữa miền di sản, nơi những đảo đá vôi vươn mình trên mặt biển xanh ngọc.',
    descKo:
      '에메랄드빛 바다 위로 솟아오른 기암괴석 사이, 유네스코 세계자연유산을 여유롭게 항해합니다.',
    experiences: [
      { icon: 'ship', labelVi: 'Du thuyền', labelKo: '크루즈' },
      { icon: 'anchor', labelVi: 'Chèo kayak', labelKo: '카약' },
      { icon: 'compass', labelVi: 'Khám phá hang động', labelKo: '동굴 탐험' },
    ],
  },
  'ninh-binh': {
    number: '04',
    subtitleEn: 'THE HIDDEN VALLEY',
    effectId: 'ninhbinh-mist',
    themeTint: 'rgba(72, 142, 108, 0.24)',
    image: '/assets/home/hero/ninh-binh.webp',
    srcSet: null,
    focalCollapsed: '64% 58%',
    focalExpanded: '54% 52%',
    mediaCredit: 'Super EZ Tour Canonical Library · /assets/home/hero/ninh-binh.webp',
    descVi:
      'Theo dòng nước xanh len giữa núi non, tìm về một miền yên bình của đất cố đô.',
    descKo:
      '석회암 봉우리 사이 잔잔한 강물을 따라, 고요한 천년 고도의 비경으로 스며듭니다.',
    experiences: [
      { icon: 'waves', labelVi: 'Tràng An', labelKo: '짱안' },
      { icon: 'trees', labelVi: 'Tam Cốc', labelKo: '땀꼭' },
      { icon: 'eye', labelVi: 'Hang Múa', labelKo: '항무아' },
    ],
  },
  'da-nang': {
    number: '05',
    subtitleEn: 'BETWEEN MOUNTAINS AND SEA',
    effectId: 'danang-golden-bridge',
    themeTint: 'rgba(231, 152, 74, 0.26)',
    image: '/assets/home/destinations/da-nang-golden-bridge.webp',
    srcSet: '/assets/home/destinations/da-nang-golden-bridge-768w.webp 768w, /assets/home/destinations/da-nang-golden-bridge.webp 864w',
    focalCollapsed: '52% 48%',
    focalExpanded: '50% 48%',
    mediaCredit: 'WEB-HOME-DESTINATION-01 · /assets/home/destinations/da-nang-golden-bridge.webp',
    descVi:
      'Nơi núi rừng gặp biển cả, mở ra hành trình nghỉ dưỡng và khám phá đầy sắc màu.',
    descKo:
      '구름 위 황금 다리와 푸른 바다가 어우러져 휴양과 다채로운 여정이 완성되는 도시.',
    experiences: [
      { icon: 'cloudSun', labelVi: 'Bà Nà Hills', labelKo: '바나힐' },
      { icon: 'umbrella', labelVi: 'Biển Mỹ Khê', labelKo: '미케 비치' },
      { icon: 'mountain', labelVi: 'Bán đảo Sơn Trà', labelKo: '선짜 반도' },
    ],
  },
  hue: {
    number: '06',
    subtitleEn: 'THE IMPERIAL HERITAGE',
    effectId: 'hue-imperial',
    themeTint: 'rgba(208, 162, 76, 0.25)',
    image: '/assets/home/hero/hue.webp',
    srcSet: null,
    focalCollapsed: '62% 52%',
    focalExpanded: '56% 48%',
    mediaCredit: 'Super EZ Tour Canonical Library · /assets/home/hero/hue.webp',
    descVi:
      'Đi qua những mái ngói rêu phong, lắng nghe câu chuyện của một miền cố đô.',
    descKo:
      '고즈넉한 황성의 기와와 잔잔한 향강, 응우옌 왕조의 깊은 숨결을 따라 걷습니다.',
    experiences: [
      { icon: 'crown', labelVi: 'Đại Nội', labelKo: '후에 황성' },
      { icon: 'waves', labelVi: 'Sông Hương', labelKo: '향강' },
      { icon: 'utensils', labelVi: 'Ẩm thực cung đình', labelKo: '궁중 미식' },
    ],
  },
  'nha-trang': {
    number: '07',
    subtitleEn: 'THE COASTAL ESCAPE',
    effectId: 'nhatrang-coastal',
    themeTint: 'rgba(56, 178, 212, 0.24)',
    image: '/assets/home/hero/nha-trang.webp',
    srcSet: null,
    focalCollapsed: '46% 56%',
    focalExpanded: '52% 54%',
    mediaCredit: 'Super EZ Tour Canonical Library · /assets/home/hero/nha-trang.webp',
    descVi:
      'Đón nắng trên những bờ cát trắng, hòa mình vào nhịp sống rực rỡ của thành phố biển.',
    descKo:
      '눈부신 백사장과 투명한 바다, 따사로운 햇살 아래 빛나는 휴양의 순간을 담습니다.',
    experiences: [
      { icon: 'sun', labelVi: 'Biển đảo', labelKo: '섬 호핑' },
      { icon: 'fish', labelVi: 'Lặn biển', labelKo: '스노클링' },
      { icon: 'palmtree', labelVi: 'Nghỉ dưỡng', labelKo: '리조트 휴양' },
    ],
  },
  'da-lat': {
    number: '08',
    subtitleEn: 'THE CITY OF MIST',
    effectId: 'dalat-pine-mist',
    themeTint: 'rgba(130, 168, 138, 0.22)',
    image: '/assets/home/destinations/da-lat-misty-pines.webp',
    srcSet: '/assets/home/destinations/da-lat-misty-pines-768w.webp 768w, /assets/home/destinations/da-lat-misty-pines-1280w.webp 1280w, /assets/home/destinations/da-lat-misty-pines.webp 1344w',
    focalCollapsed: '52% 48%',
    focalExpanded: '50% 48%',
    mediaCredit: 'WEB-HOME-DESTINATION-01 · /assets/home/destinations/da-lat-misty-pines.webp',
    descVi:
      'Thức giấc giữa rừng thông và sương sớm, tận hưởng những ngày thật chậm trên cao nguyên.',
    descKo:
      '새벽 안개 낀 소나무 숲과 잔잔한 호수, 고원의 서늘한 바람 속에 머무는 느린 하루.',
    experiences: [
      { icon: 'cloud', labelVi: 'Săn mây', labelKo: '운해 감상' },
      { icon: 'trees', labelVi: 'Rừng thông', labelKo: '소나무 숲' },
      { icon: 'coffee', labelVi: 'Cà phê cao nguyên', labelKo: '고원 커피' },
    ],
  },
  'ho-chi-minh': {
    number: '09',
    subtitleEn: 'THE CITY OF LIGHTS',
    effectId: 'saigon-lights',
    themeTint: 'rgba(94, 132, 198, 0.24)',
    image: '/assets/home/destinations/ho-chi-minh-twilight.webp',
    srcSet: '/assets/home/destinations/ho-chi-minh-twilight-768w.webp 768w, /assets/home/destinations/ho-chi-minh-twilight-1280w.webp 1280w, /assets/home/destinations/ho-chi-minh-twilight.webp 1344w',
    focalCollapsed: '69% 46%',
    focalExpanded: '55% 48%',
    mediaCredit: 'WEB-HOME-DESTINATION-01 · /assets/home/destinations/ho-chi-minh-twilight.webp',
    descVi:
      'Khám phá thành phố không ngừng chuyển động, nơi những dấu ấn xưa gặp nhịp sống hiện đại.',
    descKo:
      '역사적 흔적과 세련된 야경이 공존하며, 밤이 깊을수록 생동감이 번지는 사이공의 빛.',
    experiences: [
      { icon: 'building', labelVi: 'Kiến trúc đô thị', labelKo: '도시 건축' },
      { icon: 'utensils', labelVi: 'Ẩm thực đường phố', labelKo: '로컬 미식' },
      { icon: 'sparkles', labelVi: 'Sài Gòn về đêm', labelKo: '사이공 야경' },
    ],
  },
  'phu-quoc': {
    number: '10',
    subtitleEn: 'THE PEARL ISLAND',
    effectId: 'phuquoc-sunset',
    themeTint: 'rgba(238, 168, 92, 0.26)',
    image: '/assets/destinations/phu-quoc/phu-quoc-west-long-beach.webp',
    srcSet: '/assets/destinations/phu-quoc/phu-quoc-west-long-beach-768w.webp 768w, /assets/destinations/phu-quoc/phu-quoc-west-long-beach-1280w.webp 1280w, /assets/destinations/phu-quoc/phu-quoc-west-long-beach.webp 1344w',
    focalCollapsed: '38% 58%',
    focalExpanded: '48% 52%',
    mediaCredit: 'Super EZ Tour Canonical Library · /assets/destinations/phu-quoc/phu-quoc-west-long-beach.webp',
    descVi:
      'Để từng con sóng đưa bạn đến những ngày nghỉ dưỡng ngập tràn nắng và sắc màu hoàng hôn.',
    descKo:
      '황금빛 석양과 잔잔한 파도, 야자수 그늘 아래 온전한 쉼이 피어나는 베트남의 보석 섬.',
    experiences: [
      { icon: 'compass', labelVi: 'Hòn Thơm', labelKo: '혼똔 섬' },
      { icon: 'ship', labelVi: 'Khám phá biển đảo', labelKo: '섬 투어' },
      { icon: 'sunset', labelVi: 'Hoàng hôn Đảo Ngọc', labelKo: '선셋 비치' },
    ],
  },
});

export const PUBLISHED_DESTINATION_IDS = new Set(['ha-noi', 'da-nang', 'phu-quoc']);

export function getShowcaseMeta(destId) {
  return DESTINATION_SHOWCASE_MAP[destId] || null;
}

export function isDestinationPublished(dest) {
  if (!dest) return false;
  return dest.experienceStatus === 'published' || PUBLISHED_DESTINATION_IDS.has(dest.id);
}
