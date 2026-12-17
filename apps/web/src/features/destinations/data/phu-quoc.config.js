/**
 * Super EZ Tour — WEB-PQ-01 · Phu Quoc Signature Island Journey Configuration
 *
 * Scope: SC01 — Arrival in Paradise + Destination identity & official 7-Screen Roadmap.
 * Korean-first with complete Vietnamese localization.
 * Palette: Ocean Teal #087F8C · Lagoon Blue #65C9C3 · Pearl Sand #F5EFE1 ·
 *          Tropical Green #28513D · Sunset Gold #E7AD68 · Deep Navy #102238.
 */

import { getPhuQuocMedia } from './media/phu-quoc.media.js';

export const PHU_QUOC_PALETTE = Object.freeze({
  oceanTeal: '#087F8C',
  lagoonBlue: '#65C9C3',
  pearlSand: '#F5EFE1',
  tropicalGreen: '#28513D',
  sunsetGold: '#E7AD68',
  deepNavy: '#102238',
});

export const PHU_QUOC_DISCOVERY_ROADMAP = Object.freeze([
  { id: 'hero', code: 'SC01', titleEn: 'The Living Island', status: 'active' },
  { id: 'pearl-island', code: 'SC02', titleEn: 'The Pearl Island', status: 'active' },
  { id: 'season', code: 'SC03', titleEn: 'Your Perfect Season', status: 'active' },
  { id: 'island-wonders', code: 'SC04', titleEn: 'Island Wonders', status: 'planned' },
  { id: 'island-taste', code: 'SC05', titleEn: 'Taste of the Island', status: 'planned' },
  { id: 'commerce-gateway', code: 'GW', titleEn: 'Commerce Gateway', status: 'planned' },
  { id: 'final-cta', code: 'SC06', titleEn: 'Shared Signature Brand Ending', status: 'active' },
]);

const BASE_LIVING_ISLAND_MEDIA = Object.freeze({
  beachPanorama: getPhuQuocMedia('living-beach-panorama'),
  islandPanorama: getPhuQuocMedia('living-island-panorama'),
  islandRidgeMask: getPhuQuocMedia('living-island-ridge-mask'),
  distantIslands: getPhuQuocMedia('living-distant-islands'),
  palmLeft: getPhuQuocMedia('living-palm-left'),
  palmRight: getPhuQuocMedia('living-palm-right'),
  palmCanopy: getPhuQuocMedia('living-palm-canopy'),
});

const BASE_POSTCARD_MEDIA = Object.freeze({
  pearlNature: getPhuQuocMedia('postcard-pearl-nature'),
  islandRhythm: getPhuQuocMedia('postcard-island-rhythm'),
  slowLiving: getPhuQuocMedia('postcard-slow-living'),
  goldenMoments: getPhuQuocMedia('postcard-golden-moments'),
});

const COPY_BY_LANG = Object.freeze({
  ko: {
    name: 'Phu Quoc',
    nameVi: 'Phú Quốc',
    nameKr: '푸꾸옥',
    region: '남부 베트남 · 에메랄드 아일랜드',
    livingIsland: {
      eyebrow: 'THE PEARL ISLAND',
      displayTitle: 'PHU QUOC',
      localizedSubtitle: '살아 숨 쉬는 진주 섬, 푸꾸옥',
      greeting: '바다와 숲이 숨 쉬는 낙원, 푸꾸옥에 오신 것을 환영합니다',
      lead: '야자수 그늘 너머로 투명한 옥빛 파도가 밀려오고, 고운 백사장과 푸른 섬들이 끝없이 이어지는 베트남 남쪽의 진주 섬. 자연의 호흡 속에서 시작되는 당신만의 프라이빗 여정입니다.',
      scrollInvite: '스크롤하여 야자수 너머 바다로 걸어 들어가세요',
      nextCue: '네 장의 섬 엽서로 이어집니다',
      ctaServices: '푸꾸옥 여행 상품 둘러보기',
      ctaConsult: '1:1 맞춤 상담',
      whispers: [
        { id: 'canopy', text: '바람에 흔들리는 열대 야자수 아래' },
        { id: 'shore', text: '발끝에 닿는 옥빛 파도와 고운 진주빛 백사장' },
        { id: 'horizon', text: '수평선 너머로 펼쳐지는 남부 군도의 빛' },
      ],
    },
    postcards: {
      eyebrow: 'SIGNATURE ISLAND POSTCARDS · CHAPTER 02',
      heading: '진주 섬, 네 장의 엽서로 만나다',
      subheading: '자연과 바다, 어촌의 호흡과 황금빛 노을까지 — 푸꾸옥이 지닌 네 가지 고유의 결.',
      collectionEyebrow: 'THE PEARL ISLAND COLLECTION',
      collectionHeading: '네 순간이 모여 완성되는 푸꾸옥의 얼굴',
      collectionLead: '원시의 바다에서 황금빛 석양까지, 섬의 모든 시간이 하나의 풍경으로 이어집니다.',
      nextCue: '계절의 이야기로 이어집니다',
      clickHint: '엽서를 클릭하거나 스크롤해 각 순간을 살펴보세요',
      cards: [
        {
          id: 'pearl-nature',
          code: '01',
          mediaKey: 'pearlNature',
          stampTitle: 'THE PEARL ISLAND',
          title: '천혜의 진주 섬 자연',
          subtitle: 'The Pearl Island',
          coords: '10°03′N · 104°02′E',
          moodToken: 'ocean',
          excerpt: '맑은 옥빛 바다가 고운 진주빛 백사장을 감싸고, 짙푸른 열대 숲이 섬의 등줄기를 부드럽게 품어 안습니다.',
          essence: '원시의 에메랄드 해안과 푸른 숲이 빚어낸 순수한 섬의 원형.',
        },
        {
          id: 'island-rhythm',
          code: '02',
          mediaKey: 'islandRhythm',
          stampTitle: 'ISLAND RHYTHM',
          title: '어촌의 평온한 리듬',
          subtitle: 'Island Rhythm',
          coords: '10°01′N · 104°00′E',
          moodToken: 'lagoon',
          excerpt: '잔잔한 만 위로 색색의 목선이 나란히 떠 있는 아침, 바다와 함께 숨 쉬는 섬사람들의 고요한 하루가 시작됩니다.',
          essence: '파도의 속도에 맞춰 흐르는 진솔하고 따뜻한 어촌의 시간.',
        },
        {
          id: 'slow-living',
          code: '03',
          mediaKey: 'slowLiving',
          stampTitle: 'SLOW ISLAND LIVING',
          title: '느린 섬의 휴양 미학',
          subtitle: 'Slow Island Living',
          coords: '10°02′N · 104°01′E',
          moodToken: 'tropical',
          excerpt: '바람에 흔들리는 야자수 그늘과 바다로 이어지는 고요한 수면 위에서, 서두를 이유 없는 온전한 쉼이 피어납니다.',
          essence: '자연과 건축이 경계 없이 스며드는 프라이빗 트로피컬 리트릿.',
        },
        {
          id: 'golden-moments',
          code: '04',
          mediaKey: 'goldenMoments',
          stampTitle: 'GOLDEN MOMENTS',
          title: '황금빛 노을의 순간',
          subtitle: 'Golden Moments',
          coords: '10°00′N · 104°00′E',
          moodToken: 'sunset',
          excerpt: '해가 서쪽 수평선으로 천천히 기울면, 바다와 하늘이 따뜻한 금빛으로 물들며 섬의 하루가 시처럼 저물어 갑니다.',
          essence: '태국만 수평선 너머로 번지는 푸꾸옥만의 황금빛 여운.',
        },
      ],
    },
  },
  vi: {
    name: 'Phú Quốc',
    nameVi: 'Phú Quốc',
    nameKr: '푸꾸옥',
    region: 'Miền Nam · Đảo Ngọc Thiên Đường',
    livingIsland: {
      eyebrow: 'THE PEARL ISLAND',
      displayTitle: 'PHU QUOC',
      localizedSubtitle: 'Đảo Ngọc Phú Quốc — Miền thiên nhiên sống động',
      greeting: 'Chào mừng đến với Phú Quốc — Nơi biển trời và thiên nhiên hòa nhịp',
      lead: 'Bước qua tán dừa đón gió biển, chạm vào làn nước xanh ngọc trong vắt và dải cát trắng mịn trải dài trước những hòn đảo hoang sơ. Hành trình riêng tư của bạn bắt đầu giữa lòng Đảo Ngọc.',
      scrollInvite: 'Cuộn xuống để bước qua tán dừa ra biển xanh',
      nextCue: 'Tiếp nối bốn tấm bưu thiếp Đảo Ngọc',
      ctaServices: 'Khám phá dịch vụ Phú Quốc',
      ctaConsult: 'Tư vấn hành trình riêng',
      whispers: [
        { id: 'canopy', text: 'Dưới tán dừa nhiệt đới rì rào gió biển' },
        { id: 'shore', text: 'Sóng xanh ngọc khẽ vỗ lên dải cát trắng mịn' },
        { id: 'horizon', text: 'Mở ra những hòn đảo xanh nơi đường chân trời' },
      ],
    },
    postcards: {
      eyebrow: 'SIGNATURE ISLAND POSTCARDS · PHÂN CẢNH 02',
      heading: 'Đảo Ngọc qua bốn tấm bưu thiếp ký ức',
      subheading: 'Từ thiên nhiên nguyên sơ, nhịp sống làng chài đến nghệ thuật nghỉ dưỡng và ánh hoàng hôn vàng dịu.',
      collectionEyebrow: 'BỘ SƯU TẬP ĐẢO NGỌC',
      collectionHeading: 'Bốn sắc thái hòa quyện nên linh hồn Phú Quốc',
      collectionLead: 'Mỗi tấm bưu thiếp lưu giữ một nhịp thở riêng — cùng nhau khắc họa vẻ đẹp an yên của hòn đảo phương Nam.',
      nextCue: 'Tiếp nối hành trình khám phá mùa đẹp nhất',
      clickHint: 'Cuộn hoặc chạm vào từng bưu thiếp để khám phá',
      cards: [
        {
          id: 'pearl-nature',
          code: '01',
          mediaKey: 'pearlNature',
          stampTitle: 'THE PEARL ISLAND',
          title: 'Thiên nhiên đảo ngọc',
          subtitle: 'The Pearl Island',
          coords: '10°03′N · 104°02′E',
          moodToken: 'ocean',
          excerpt: 'Dải cát trắng mịn ôm lấy làn nước xanh ngọc trong veo, nơi rừng nguyên sinh xanh thẫm tựa mình bên sóng biển hiền hòa.',
          essence: 'Vẻ đẹp thuần khiết giữa rừng xanh và vịnh biển trong vắt.',
        },
        {
          id: 'island-rhythm',
          code: '02',
          mediaKey: 'islandRhythm',
          stampTitle: 'ISLAND RHYTHM',
          title: 'Nhịp sống làng chài',
          subtitle: 'Island Rhythm',
          coords: '10°01′N · 104°00′E',
          moodToken: 'lagoon',
          excerpt: 'Sớm mai trên vịnh biển tĩnh lặng, những con thuyền gỗ sắc màu khẽ chao nghiêng theo con nước, giữ trọn nhịp sống chân mộc của miền đảo.',
          essence: 'Nhịp thở bình dị và ấm áp gắn bó bao đời với biển khơi.',
        },
        {
          id: 'slow-living',
          code: '03',
          mediaKey: 'slowLiving',
          stampTitle: 'SLOW ISLAND LIVING',
          title: 'Nghệ thuật nghỉ dưỡng',
          subtitle: 'Slow Island Living',
          coords: '10°02′N · 104°01′E',
          moodToken: 'tropical',
          excerpt: 'Giữa tán dừa nghiêng bóng và khoảng không hướng ra đại dương, thời gian chậm lại để từng khoảnh khắc thư thái trở nên trọn vẹn.',
          essence: 'Sự riêng tư tinh tế hòa quyện cùng thiên nhiên nhiệt đới.',
        },
        {
          id: 'golden-moments',
          code: '04',
          mediaKey: 'goldenMoments',
          stampTitle: 'GOLDEN MOMENTS',
          title: 'Những khoảnh khắc hoàng hôn',
          subtitle: 'Golden Moments',
          coords: '10°00′N · 104°00′E',
          moodToken: 'sunset',
          excerpt: 'Khi mặt trời nghiêng về phía đường chân trời vịnh Thái Lan, mặt biển ánh lên sắc vàng dịu ngọt như một bức họa lặng yên.',
          essence: 'Dư vị vàng óng đọng lại trên sóng nước mỗi buổi chiều tà.',
        },
      ],
    },
  },
});

export function getLocalizedPhuQuocConfig(language = 'ko') {
  const locale = language === 'vi' ? 'vi' : 'ko';
  const copy = COPY_BY_LANG[locale];

  return {
    id: 'phu-quoc',
    slug: 'phu-quoc',
    locale,
    name: copy.name,
    nameVi: copy.nameVi,
    nameKr: copy.nameKr,
    region: copy.region,
    palette: PHU_QUOC_PALETTE,
    roadmap: PHU_QUOC_DISCOVERY_ROADMAP,
    livingIsland: {
      ...copy.livingIsland,
      media: BASE_LIVING_ISLAND_MEDIA,
    },
    postcards: {
      ...copy.postcards,
      cards: copy.postcards.cards.map((card) => ({
        ...card,
        media: BASE_POSTCARD_MEDIA[card.mediaKey],
      })),
    },
  };
}

export default getLocalizedPhuQuocConfig;
