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
  { id: 'into-the-blue', code: 'SC04', titleEn: 'Into the Blue', status: 'active' },
  { id: 'island-wonders', code: 'SC05', titleEn: 'Explore & Taste Phu Quoc', status: 'active' },
  { id: 'commerce-gateway', code: 'GW', titleEn: 'Commerce Gateway', status: 'planned' },
  { id: 'final-cta', code: 'SC07', titleEn: 'Shared Signature Brand Ending', status: 'active' },
]);

const BASE_LIVING_ISLAND_MEDIA = Object.freeze({
  beachPanorama: getPhuQuocMedia('living-beach-panorama'),
  islandPanorama: getPhuQuocMedia('living-island-panorama'),
  islandCutout: getPhuQuocMedia('living-island-cutout'),
  islandRidgeMask: getPhuQuocMedia('living-island-ridge-mask'),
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

const BASE_POSTCARD_SUPPORTING_MEDIA = Object.freeze({
  'climate-family-lagoon': getPhuQuocMedia('climate-family-lagoon'),
  'wonder-hon-thom-aerial': getPhuQuocMedia('wonder-hon-thom-aerial'),
  'wonder-national-park': getPhuQuocMedia('wonder-national-park'),
  'postcard-detail-wooden-boat': getPhuQuocMedia('postcard-detail-wooden-boat'),
  'postcard-detail-fishing-vessel': getPhuQuocMedia('postcard-detail-fishing-vessel'),
  'culinary-essence': getPhuQuocMedia('culinary-essence'),
  'postcard-detail-lagoon-retreat': getPhuQuocMedia('postcard-detail-lagoon-retreat'),
  'living-beach-panorama': getPhuQuocMedia('living-beach-panorama'),
  'culinary-dinner-sea': getPhuQuocMedia('culinary-dinner-sea'),
  'postcard-detail-sunset-town': getPhuQuocMedia('postcard-detail-sunset-town'),
  'postcard-detail-long-beach-sunset': getPhuQuocMedia('postcard-detail-long-beach-sunset'),
  'wonder-sunset-town': getPhuQuocMedia('wonder-sunset-town'),
});

const BASE_INTO_THE_BLUE_MEDIA = Object.freeze({
  surfaceHorizon: getPhuQuocMedia('underwater-surface-horizon'),
  underwaterSunlight: getPhuQuocMedia('underwater-sunlight'),
  coralKingdom: getPhuQuocMedia('underwater-coral-kingdom'),
  coralDegraded: getPhuQuocMedia('underwater-coral-degraded'),
  coralMacro: getPhuQuocMedia('underwater-coral-macro'),
  coralDocumentary: getPhuQuocMedia('climate-coral-reef'),
  fishRight: getPhuQuocMedia('underwater-fish-right'),
  fishLeft: getPhuQuocMedia('underwater-fish-left'),
  coralForeground: getPhuQuocMedia('underwater-coral-foreground'),
  archipelago: getPhuQuocMedia('wonder-hon-thom-aerial'),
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
      scrollInviteMobile: '스크롤하여 탐험하기',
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
      eyebrow: 'SIGNATURE ISLAND POSTCARDS',
      heading: '진주 섬, 네 장의 엽서로 만나다',
      subheading: '자연과 바다, 어촌의 호흡과 황금빛 노을까지 — 푸꾸옥이 지닌 네 가지 고유의 결.',
      collectionEyebrow: 'THE PEARL ISLAND COLLECTION',
      collectionHeading: '네 순간이 모여 완성되는 푸꾸옥의 얼굴',
      collectionLead: '원시의 바다에서 황금빛 석양까지, 섬의 모든 시간이 하나의 풍경으로 이어집니다.',
      nextCue: '계절의 이야기로 이어집니다',
      clickHint: '엽서를 눌러 이야기를 열어보거나, 여정 표시로 이동해 보세요',
      exploreCta: '이야기 열어보기',
      detailUi: {
        backToPostcards: '엽서로 돌아가기',
        closeAria: '엽서 상세 닫기',
        prevLabel: '이전 엽서',
        nextLabel: '다음 엽서',
        storyEyebrow: 'ISLAND EDITORIAL STORY',
        galleryHeading: '섬의 시선으로 담은 풍경',
        highlightsHeading: '추천 경험 및 주요 포인트',
        relatedHeading: '여정 이어가기',
        photoDocumentaryTag: '현장 기록 사진',
        photoEditorialTag: '에디토리얼 비주얼',
        openHintSr: '엽서 상세 이야기 열기',
      },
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
          detail: {
            editorialTitle: 'THE UNTOUCHED PARADISE',
            themeAccent: '#087F8C',
            lead: '고운 백사장과 투명한 옥빛 바다, 그리고 짙푸른 열대 우림과 남부 군도의 섬들이 어우러져 푸꾸옥 본연의 순수한 자연을 완성합니다.',
            paragraphs: [
              '섬 남동쪽의 바이사오와 바이켐 해변은 부드러운 하얀 모래와 잔잔한 에메랄드빛 만으로 여행자의 발걸음을 멈추게 합니다. 바람이 잔잔한 아침이면 수면 아래 모래 결이 그대로 비칠 만큼 맑은 바다가 펼쳐집니다.',
              '해안을 벗어나면 안토이 군도의 작은 섬들이 수평선 너머로 점점이 이어지고, 섬 북동부에는 울창한 푸꾸옥 국립공원의 상록 열대림이 바다와 숲의 경계를 부드럽게 잇습니다.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'climate-family-lagoon',
                title: '바이켐 해변 · Bai Khem',
                caption: '초승달처럼 부드럽게 휘어진 백사장과 투명한 얕은 라군 바다가 어우러진 남부 해안.',
              },
              {
                mediaKey: 'wonder-hon-thom-aerial',
                title: '안토이 군도 · An Thoi Archipelago',
                caption: '맑은 산호빛 해역 위에 크고 작은 섬들이 이어지는 푸꾸옥 남단의 해상 파노라마.',
              },
              {
                mediaKey: 'wonder-national-park',
                title: '푸꾸옥 국립공원 · Phu Quoc National Park',
                caption: '아침 햇살이 깊은 열대 숲 능선 사이로 부드럽게 스며드는 섬의 푸른 허파.',
              },
            ],
            highlights: [
              {
                id: 'bai-sao',
                title: '바이사오 해변',
                description: '파우더처럼 고운 백사장과 맑은 옥빛 파도가 어우러진 대표적인 자연 해변 산책.',
              },
              {
                id: 'bai-khem',
                title: '바이켐 만',
                description: '잔잔한 물결과 야자수 그늘 아래에서 여유롭게 바다 빛을 감상하는 고요한 만.',
              },
              {
                id: 'an-thoi',
                title: '안토이 군도 해상 여정',
                description: '투명한 남부 군도의 섬들을 따라 프라이빗 보트로 만나는 원시 해안 풍경.',
              },
              {
                id: 'national-park',
                title: '푸꾸옥 국립공원 숲길',
                description: '바다와는 또 다른 결의 열대 상록수림 속에서 섬의 생태와 고요를 느끼는 시간.',
              },
            ],
            relatedLink: {
              href: '#island-wonders',
              label: '섬의 다섯 명소 탐험 이어가기',
            },
          },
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
          detail: {
            editorialTitle: 'THE RHYTHM OF THE ISLAND',
            themeAccent: '#0B6E7D',
            lead: '바다와 맞닿은 소박한 일상, 물결 위에 떠 있는 전통 목선, 그리고 대를 이어 전해지는 섬의 전통 어업과 발효 문화가 푸꾸옥의 진솔한 온기를 전합니다.',
            paragraphs: [
              '이른 아침 동쪽 해안의 함닌 어촌과 북쪽 락벰 해안 마을에는 잔잔한 파도 소리와 함께 어민들의 차분한 하루가 열립니다. 나무 부두와 색색의 전통 어선은 섬의 오랜 해양 생활 문화를 고스란히 보여 줍니다.',
              '바다에서 거둔 신선한 멸치를 커다란 목재 통에 천천히 숙성시키는 전통 피시소스 제조 문화 역시 푸꾸옥 어촌의 삶과 깊게 맞닿아 있는 소중한 지역 유산입니다.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'postcard-detail-wooden-boat',
                title: '해안의 전통 목선 · Coastal Wooden Boat',
                caption: '부드러운 해안 빛 아래 잔잔한 바다 위에 고요히 머무는 푸꾸옥의 소박한 목조 어선.',
              },
              {
                mediaKey: 'postcard-detail-fishing-vessel',
                title: '남부 해역의 어선 · Offshore Fishing Culture',
                caption: '푸른 선체로 바다를 누비며 섬의 아침을 열어가는 전통 어업의 풍경.',
              },
              {
                mediaKey: 'culinary-essence',
                title: '전통 피시소스 발효 문화 · Traditional Fish Sauce',
                caption: '목재 발효 통에서 시간과 바닷바람으로 깊어지는 푸꾸옥 고유의 호박빛 풍미.',
              },
            ],
            highlights: [
              {
                id: 'ham-ninh',
                title: '함닌 어촌 마을',
                description: '잔잔한 동쪽 바다와 나무 부두 너머로 평온한 어촌의 아침 풍경을 마주하는 공간.',
              },
              {
                id: 'rach-vem',
                title: '락벰 해안 어촌',
                description: '맑고 얕은 북부 해안선을 따라 수상 가옥과 고요한 바다 일상이 이어지는 마을.',
              },
              {
                id: 'boat-culture',
                title: '전통 목선과 어항 풍경',
                description: '만 위로 늘어선 목선과 그물을 손질하는 섬사람들의 담백한 삶의 리듬.',
              },
              {
                id: 'fish-sauce',
                title: '전통 피시소스 제조 문화',
                description: '전통 목재 통 숙성 방식을 가까이에서 살펴보며 이해하는 푸꾸옥의 해안 유산.',
              },
            ],
            relatedLink: {
              href: '#island-taste',
              label: '바다에서 식탁까지, 섬의 미식 보기',
            },
          },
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
          detail: {
            editorialTitle: 'THE ART OF SLOW LIVING',
            themeAccent: '#28513D',
            lead: '바쁜 일정 대신 햇살과 바닷바람의 속도에 몸을 맡기고, 자연과 어우러진 프라이빗 공간에서 깊이 있는 휴식을 누리는 푸꾸옥만의 휴양 방식입니다.',
            paragraphs: [
              '야자수 정원과 백사장이 자연스럽게 맞닿은 해변 리조트에서는 창을 여는 순간부터 푸른 수평선이 일상의 배경이 됩니다. 인피니티 풀 가장자리에 머물며 바다와 하늘의 빛 변화를 천천히 바라보는 것만으로도 하루가 충만해집니다.',
              '자연 소재로 꾸며진 트로피컬 스파와 웰니스 세션, 그리고 일행만을 위한 고요한 해변 시간은 외부의 소음에서 벗어나 온전한 회복에 집중할 수 있도록 도와줍니다.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'postcard-detail-lagoon-retreat',
                title: '라군 풀과 열대 리트릿 · Tropical Lagoon Retreat',
                caption: '야자수와 맑은 수면이 어우러져 자연 속 여유로운 체류를 완성하는 남부 해안 공간.',
              },
              {
                mediaKey: 'living-beach-panorama',
                title: '프라이빗 해변 산책 · Private Shore Escape',
                caption: '한적한 백사장과 부드러운 파도 소리가 온전한 쉼의 여백을 열어 줍니다.',
              },
              {
                mediaKey: 'culinary-dinner-sea',
                title: '바다 곁의 고요한 저녁 · Coastal Evening Serenity',
                caption: '잔잔한 저녁 바람 속에서 천천히 음미하는 프라이빗 해변 다이닝과 휴식.',
              },
            ],
            highlights: [
              {
                id: 'beachfront-retreats',
                title: '비치프론트 열대 리트릿',
                description: '바다와 야자수 정원이 맞닿은 개방감 있는 공간에서 누리는 프라이빗 스테이.',
              },
              {
                id: 'infinity-pools',
                title: '수평선으로 이어지는 인피니티 풀',
                description: '탁 트인 바다 전망 앞에서 햇살과 바람을 온전히 느끼는 느긋한 오후.',
              },
              {
                id: 'spa-wellness',
                title: '트로피컬 스파 & 웰니스',
                description: '천연 아로마와 부드러운 리듬으로 여행의 피로를 푸는 고요한 힐링 시간.',
              },
              {
                id: 'private-island',
                title: '프라이빗 아일랜드 경험',
                description: '번잡함을 벗어나 우리 일행만의 속도로 바다와 해변을 즐기는 맞춤 휴양.',
              },
            ],
            relatedLink: {
              href: '#season',
              label: '휴양에 가장 좋은 푸꾸옥의 계절 보기',
            },
          },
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
          detail: {
            editorialTitle: 'GOLDEN ISLAND MOMENTS',
            themeAccent: '#C9853B',
            lead: '서쪽 바다를 향해 열린 푸꾸옥의 해안선은 해 질 녘마다 하늘과 파도를 따뜻한 금빛과 호박빛으로 물들이며 가장 낭만적인 장면을 선사합니다.',
            paragraphs: [
              '서해안을 따라 길게 뻗은 바이쯔엉 해변에서는 수평선 끝까지 시야를 가리는 것 없이 해가 바다로 천천히 내려앉는 순간을 감상할 수 있습니다. 얕은 파도 위로 부서지는 금빛 잔광은 섬의 오후를 잊지 못할 기억으로 바꿉니다.',
              '남쪽 언덕에 자리한 선셋 타운과 우아한 두 곡선이 바다 위로 마주 보는 키스 브릿지에서는 지중해풍 해안 건축과 노을빛이 어우러져 한 폭의 영화 같은 저녁 풍경이 완성됩니다.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'postcard-detail-sunset-town',
                title: '선셋 타운 · Sunset Town',
                caption: '바다를 향해 열린 언덕 위 따뜻한 색감의 해안 건축과 여유로운 골목 풍경.',
              },
              {
                mediaKey: 'postcard-detail-long-beach-sunset',
                title: '바이쯔엉 해변 일몰 · Bai Truong Golden Hour',
                caption: '태국만 서쪽 수평선 위로 잔잔하게 번지는 깊고 따뜻한 저녁 하늘의 색채.',
              },
              {
                mediaKey: 'wonder-sunset-town',
                title: '키스 브릿지와 골든 아워 · Kiss Bridge at Dusk',
                caption: '늦은 오후의 부드러운 금빛이 해안 언덕과 다리 곡선 위로 내려앉는 순간.',
              },
            ],
            highlights: [
              {
                id: 'sunset-town',
                title: '선셋 타운 해안 산책',
                description: '늦은 오후 햇살이 따뜻한 파사드 위로 스며드는 해안 언덕 마을 거닐기.',
              },
              {
                id: 'kiss-bridge',
                title: '키스 브릿지 일몰 조망',
                description: '바다 위 두 아치 사이로 해가 기울어지는 상징적인 실루엣 감상.',
              },
              {
                id: 'bai-truong',
                title: '바이쯔엉 롱비치 골든아워',
                description: '넓게 펼쳐진 서쪽 해변에서 파도 소리와 함께 맞이하는 고요한 석양.',
              },
              {
                id: 'sunset-shore',
                title: '선셋 비치 타임',
                description: '수평선 빛이 금빛에서 남빛으로 바뀌는 순간을 천천히 머물며 즐기는 저녁.',
              },
            ],
            relatedLink: {
              href: '#commerce-gateway',
              label: '푸꾸옥 프라이빗 여행 상품 둘러보기',
            },
          },
        },
      ],
    },
    intoTheBlue: {
      surfaceTitle: 'INTO THE BLUE',
      surfaceSubtitle: '에메랄드빛 물결 아래, 또 다른 세상이 당신을 기다립니다.',
      surfaceCue: '스크롤하여 바다 아래로 천천히 내려가 보세요',
      beneathEyebrow: 'BENEATH THE SURFACE',
      beneathCaption: '수면을 통과하는 순간, 햇살이 수많은 빛줄기가 되어 고요한 바다를 채웁니다.',
      displayTitle: 'INTO THE BLUE',
      displaySubtitle: '깊어질수록 또렷해지는 푸른 고요',
      coralEyebrow: 'CORAL KINGDOM',
      coralHeading: '햇살이 길러낸 자연의 산호 정원',
      coralLead: '맑은 남부 해역 아래로 경산호와 연산호가 어우러진 생태계가 펼쳐집니다.',
      livingEyebrow: 'THE LIVING OCEAN',
      livingHeading: '산호초 위를 흐르는 살아 있는 바다',
      livingLead: '빛의 결을 따라 크고 작은 열대어 무리가 자유롭게 방향을 바꾸며 유영합니다.',
      finaleEyebrow: 'DISCOVER YOUR OCEAN',
      finaleHeading: '진주 섬 바다 아래의 경이로운 세계에 닿다.',
      finaleLead: '산호 정원과 투명한 물결, 그리고 영감을 깨우는 푸꾸옥의 해양 경험을 만나보세요.',
      ctaPrimary: '바다 경험 둘러보기',
      ctaPrimaryHref: '/marketplace?destination=phu-quoc',
      ctaSecondary: '1:1 맞춤 상담',
      nextCue: '진주 섬의 또 다른 명소 계속 탐험하기',
      visualNote: '해양 공간 이해를 돕기 위한 에디토리얼 비주얼 연출이며, 실제 수중 시야와 체험 여부는 당일 해상 기상에 따라 달라집니다.',
      discoveryLabels: {
        closeAria: '탐색 안내 닫기',
        backLabel: '바다로 돌아가기',
        consultCta: '1:1 맞춤 상담',
        openHint: '세부 정보 열기',
      },
      interactiveUi: {
        backToOcean: '전체 바다로 돌아가기',
        closeAria: '인터랙티브 탐색 닫기',
      },
      coralExploration: {
        eyebrow: 'CORAL KINGDOM',
        title: '가까이서 만나는 산호 생태계',
        tabsAria: '산호 관찰 주제 선택',
        tabs: [
          {
            id: 'hard-coral',
            label: '경산호 구조',
            mediaKey: 'coralMacro',
            photoTag: '에디토리얼 매크로 시각화',
            title: '빛을 머금고 자라는 가지·뇌산호 군락',
            description:
              '맑고 따뜻한 얕은 바다에서는 단단한 석회질 골격을 이루는 경산호가 겹겹의 입체 지형을 만듭니다. 작은 틈새 하나하나가 어린 물고기의 소중한 쉼터가 됩니다.',
            points: [
              '수면의 햇살이 고르게 닿는 수심에서 서서히 성장',
              '단단한 골격 구조가 파도의 힘을 부드럽게 완화',
            ],
            note: '생태 이해를 돕기 위한 에디토리얼 매크로 연출이며 실제 시야는 기상에 따라 달라집니다.',
          },
          {
            id: 'soft-coral',
            label: '연산호와 서식처',
            mediaKey: 'coralDocumentary',
            photoTag: '자료 사진 · NOAA Archive (Public Domain)',
            title: '물결을 따라 숨 쉬는 다층 서식 공간',
            description:
              '경산호 사이에는 부드러운 부채산호와 다양한 부착 생물이 어우러져 조류에 따라 잔잔히 흔들립니다. 서로 다른 종이 하나의 살아 있는 생태망을 이룹니다.',
            points: [
              '물살과 빛의 방향에 따라 달라지는 자연스러운 질감과 색감',
              '갑각류와 작은 열대어들이 공존하는 섬세한 생태 균형',
            ],
            note: '자료 사진(Public Domain · NOAA Archive)이며 푸꾸옥 현장 조사 사진은 아닙니다.',
          },
          {
            id: 'reef-balance',
            label: '햇살과 균형',
            mediaKey: 'coralKingdom',
            photoTag: '실시간 수중 시야',
            title: '투명한 수면과 산호초의 공생',
            description:
              '바닷물이 맑을수록 햇살이 산호 군락 깊숙이 스며들어 생태계 전반의 생동감이 유지됩니다. 조용히 거리감을 두고 바라볼 때 가장 건강한 풍경을 만날 수 있습니다.',
            points: [
              '손으로 만지거나 밟지 않고 눈으로만 천천히 감상하기',
              '수질에 부담을 주지 않는 책임 있는 해양 여행 실천',
            ],
            note: '배경 시야는 에디토리얼 연출입니다.',
          },
        ],
      },
      marineObservation: {
        eyebrow: 'MARINE LIFE',
        title: '살아 있는 열대어 무리 관찰',
        groupsAria: '관찰할 열대어 무리 선택',
        groups: [
          {
            id: 'all',
            label: '전체 무리',
            description: '수층마다 다른 속도로 흐르는 어류들의 자연스러운 유영과 거리 유지를 감상해 보세요. 화면을 스치거나 터치하면 근처 물고기들이 부드럽게 방향을 틉니다.',
          },
          {
            id: 'butterflyfish',
            label: '나비고기',
            description: '밝은 노란 줄무늬를 띤 나비고기들은 주로 산호초 능선 가까이를 쌍이나 소규모로 천천히 오갑니다.',
          },
          {
            id: 'chromis',
            label: '옥빛 담셀피시',
            description: '맑은 상층 물빛을 닮은 작은 무리가 빛줄기를 따라 조화롭게 간격을 맞추며 유영합니다.',
          },
          {
            id: 'anthias',
            label: '안티아스 & 블루탱',
            description: '선명한 주황빛 안티아스와 블루탱이 중층 수류를 가로지르며 생동감 있는 리듬을 더합니다.',
          },
        ],
        disclaimer: '자연 생태 환경 특성상 실제 투어에서 특정 어종의 출현을 보장하지 않습니다.',
      },
      oceanExploration: {
        eyebrow: 'OCEAN EXPLORATION',
        title: '자유롭게 둘러보는 바닷속 시야',
        dragHint: '드래그 · 터치 · 방향키로 시선 이동',
        stylesAria: '해양 체험 방식 선택',
        resetLabel: '시야 초기화',
        ctaLabel: '푸꾸옥 바다 상품 보기',
        consultLabel: '1:1 맞춤 상담',
        styles: [
          {
            id: 'snorkeling',
            label: '스노클링',
            title: '햇살이 닿는 수면 위의 가벼운 탐색',
            description: '맑은 남부 군도의 얕은 수면 위에서 호흡하며 산호 정원과 물결의 반짝임을 편안하게 바라보는 경험입니다.',
          },
          {
            id: 'scuba',
            label: '스쿠버 다이빙',
            title: '고요한 중층 수역에서의 입체적 관찰',
            description: '전문 안내와 함께 한층 깊은 시야로 내려가 산호 지형과 유영하는 열대어 무리를 차분히 마주하는 경험입니다.',
          },
        ],
      },
      conservationComparison: {
        eyebrow: 'OCEAN CONSERVATION',
        title: '건강한 산호초와 쇠퇴한 산호초 비교',
        healthyLabel: '건강한 산호초',
        degradedLabel: '쇠퇴 · 백화된 산호초',
        healthyAlt: '햇살 아래 다채로운 색감을 유지한 건강한 산호초 군락 (교육용 시각화)',
        degradedAlt: '스트레스와 백화로 색이 바래고 생기가 줄어든 산호초 군락 (교육용 시각화)',
        sliderAria: '건강한 산호초와 쇠퇴한 산호초 비교 슬라이더',
        rules: [
          '산호 위에 올라서거나 밟지 않기',
          '해양 생물을 만지거나 놀라게 하지 않기',
          '해변과 바다에 쓰레기를 버리지 않기',
          '산호 친화적인 책임 있는 해양 여행 실천하기',
        ],
        simulationNote:
          '※ 이 비교 화면은 해양 보존 이해를 돕기 위한 교육용 일러스트레이션 시뮬레이션이며, 푸꾸옥의 실제 현장 조사 데이터가 아닙니다.',
      },
      milestones: [
        { id: 'surface', label: 'Surface', localLabel: '해수면', progress: 0.04 },
        { id: 'beneath', label: 'Beneath the Surface', localLabel: '수면 아래', progress: 0.34 },
        { id: 'coral', label: 'Coral Kingdom', localLabel: '산호 정원', progress: 0.56 },
        { id: 'living', label: 'Living Ocean', localLabel: '살아 있는 바다', progress: 0.78 },
      ],
      discoveryTopics: [
        {
          id: 'coral-kingdom',
          eyebrow: 'CORAL KINGDOM',
          markerLabel: '산호 정원',
          title: '푸꾸옥 바다를 지탱하는 산호 생태계',
          mediaKey: 'coralDocumentary',
          description:
            '따뜻한 남부 해역의 얕고 맑은 물결은 다양한 경산호와 연산호가 자리 잡기 좋은 환경을 이룹니다. 산호 군락은 작은 어류와 해양 생물에게 안전한 서식처를 제공하고, 바닷속 수질을 맑게 유지하는 중요한 역할을 합니다.',
          highlights: [
            '햇빛이 닿는 얕은 수심에서 형성되는 자연 산호 지형',
            '어류와 무척추생물이 함께 살아가는 입체적 서식 공간',
            '조류와 빛에 따라 시시각각 달라지는 물빛과 색감',
          ],
          note: '자료 사진(Public Domain · NOAA Archive)이며, 실제 수중 시야와 산호 상태는 해역 및 계절에 따라 다릅니다.',
        },
        {
          id: 'marine-life',
          eyebrow: 'MARINE LIFE',
          markerLabel: '해양 생물',
          title: '산호초 주변을 오가는 열대어 무리',
          mediaKey: 'underwaterSunlight',
          description:
            '맑은 날 산호초 능선 위로는 나비고기, 담셀피시, 안티아스 같은 열대어들이 빛줄기를 따라 조용히 흐릅니다. 천천히 호흡하며 바라볼수록 바다 본연의 질서와 생동감이 또렷하게 다가옵니다.',
          highlights: [
            '개체별·무리별로 다른 속도와 깊이로 움직이는 자연 유영',
            '먹이를 찾고 은신처 주변을 지키는 산호초 생태 행동',
            '억지로 다가가지 않을 때 더 평온하게 관찰되는 순간',
          ],
          note: '자연 생태 환경 특성상 특정 생물의 출현이나 목격 여부는 사전에 보장되지 않습니다.',
        },
        {
          id: 'ocean-experiences',
          eyebrow: 'OCEAN EXPERIENCES',
          markerLabel: '해양 경험',
          title: '푸꾸옥의 바다를 만나는 스노클링 & 다이빙',
          mediaKey: 'archipelago',
          description:
            '잔잔한 남부 군도 해역에서는 가볍게 물 위에 떠서 즐기는 스노클링부터 차분하게 수중 공간을 탐험하는 스쿠버 다이빙까지, 여행 스타일과 숙련도에 맞춘 바다 경험을 선택할 수 있습니다.',
          highlights: [
            '스노클링: 햇살이 드는 얕은 수면 위에서 즐기는 가벼운 탐색',
            '스쿠버 다이빙: 전문 안내와 함께 만나는 다층 산호 지형',
            '프라이빗 상담을 통해 기상과 일정에 맞춘 코스 조율',
          ],
          ctaLabel: '푸꾸옥 상품 둘러보기',
          ctaRoute: '/marketplace?destination=phu-quoc',
          consultAction: true,
        },
        {
          id: 'ocean-conservation',
          eyebrow: 'OCEAN CONSERVATION',
          markerLabel: '바다 보호',
          title: '오래도록 빛나는 바다를 위한 약속',
          mediaKey: 'coralKingdom',
          description:
            '산호는 아주 천천히 자라는 살아 있는 생물입니다. 작은 부주의 하나가 오랜 시간에 걸쳐 형성된 군락에 큰 상처를 남길 수 있기에, 책임 있는 여행 태도가 무엇보다 중요합니다.',
          highlights: [
            '산호 위에 서거나 손으로 만지지 않고 충분한 거리를 유지하기',
            '먹이 주기나 쫓아다니기 등으로 해양 생물을 놀라게 하지 않기',
            '해양 생태계에 부담이 적은 선케어와 일회용품 줄이기 실천',
          ],
          note: '배경 비주얼은 해양 보호 메시지를 담은 에디토리얼 연출입니다.',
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
      scrollInviteMobile: 'Cuộn để khám phá',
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
      eyebrow: 'SIGNATURE ISLAND POSTCARDS',
      heading: 'Đảo Ngọc qua bốn tấm bưu thiếp ký ức',
      subheading: 'Từ thiên nhiên nguyên sơ, nhịp sống làng chài đến nghệ thuật nghỉ dưỡng và ánh hoàng hôn vàng dịu.',
      collectionEyebrow: 'BỘ SƯU TẬP ĐẢO NGỌC',
      collectionHeading: 'Bốn sắc thái hòa quyện nên linh hồn Phú Quốc',
      collectionLead: 'Mỗi tấm bưu thiếp lưu giữ một nhịp thở riêng — cùng nhau khắc họa vẻ đẹp an yên của hòn đảo phương Nam.',
      nextCue: 'Tiếp nối hành trình khám phá mùa đẹp nhất',
      clickHint: 'Chạm vào bưu thiếp để mở câu chuyện hoặc chọn mốc hành trình',
      exploreCta: 'Khám phá câu chuyện',
      detailUi: {
        backToPostcards: 'Quay lại bộ bưu thiếp',
        closeAria: 'Đóng chi tiết bưu thiếp',
        prevLabel: 'Bưu thiếp trước',
        nextLabel: 'Bưu thiếp tiếp theo',
        storyEyebrow: 'CÂU CHUYỆN ĐẢO NGỌC',
        galleryHeading: 'Góc nhìn chân thực từ Đảo Ngọc',
        highlightsHeading: 'Trải nghiệm và điểm dừng gợi ý',
        relatedHeading: 'Tiếp nối hành trình',
        photoDocumentaryTag: 'Ảnh tư liệu thực tế',
        photoEditorialTag: 'Ảnh minh họa biên tập',
        openHintSr: 'Mở câu chuyện chi tiết của bưu thiếp',
      },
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
          detail: {
            editorialTitle: 'THE UNTOUCHED PARADISE',
            themeAccent: '#087F8C',
            lead: 'Khám phá vẻ đẹp nguyên sơ của Phú Quốc, từ những bãi biển cát trắng mịn, làn nước xanh ngọc trong veo đến thảm rừng nhiệt đới và các hòn đảo ngoài khơi.',
            paragraphs: [
              'Ở bờ Nam đảo, Bãi Sao và Bãi Khem uốn cong mềm mại theo những vịnh nước nông hiền hòa, nơi dải cát trắng mịn đón ánh nắng trong trẻo và làn sóng xanh ngọc dịu êm suốt những ngày nắng đẹp.',
              'Xa hơn ngoài khơi, quần đảo An Thới mở ra những hòn đảo xanh nối tiếp nhau giữa mặt biển trong vắt, trong khi sâu về phía Bắc và Đông đảo là cánh rừng thường xanh rộng lớn của Vườn quốc gia Phú Quốc giữ nhịp thở nguyên sơ cho toàn đảo.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'climate-family-lagoon',
                title: 'Bãi Khem · Bờ cát trắng Nam đảo',
                caption: 'Đường cong cát trắng mịn ôm trọn vùng nước ngọc nông và hàng dừa xanh mát.',
              },
              {
                mediaKey: 'wonder-hon-thom-aerial',
                title: 'Quần đảo An Thới · Biển đảo ngoài khơi',
                caption: 'Những hòn đảo xanh nối tiếp nhau trên làn nước trong vắt phía Nam Phú Quốc.',
              },
              {
                mediaKey: 'wonder-national-park',
                title: 'Vườn quốc gia Phú Quốc · Rừng nguyên sinh',
                caption: 'Thảm rừng nhiệt đới xanh thẫm đón tia nắng sớm dịu nhẹ dọc triền đồi.',
              },
            ],
            highlights: [
              {
                id: 'bai-sao',
                title: 'Bãi Sao',
                description: 'Tản bộ trên dải cát trắng mịn và đắm mình trong làn nước xanh ngọc trong trẻo.',
              },
              {
                id: 'bai-khem',
                title: 'Bãi Khem',
                description: 'Khoảng vịnh yên tĩnh với sóng êm và không gian biển trong xanh dễ chịu.',
              },
              {
                id: 'an-thoi',
                title: 'Quần đảo An Thới',
                description: 'Du ngoạn riêng tư giữa các hòn đảo ngoài khơi và vùng nước xanh ngọc phía Nam.',
              },
              {
                id: 'national-park',
                title: 'Vườn quốc gia Phú Quốc',
                description: 'Lắng nghe nhịp rừng nhiệt đới nguyên sinh tách biệt hẳn với sự náo nhiệt thường nhật.',
              },
            ],
            relatedLink: {
              href: '#island-wonders',
              label: 'Tiếp nối hành trình Kỳ quan Đảo Ngọc',
            },
          },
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
          detail: {
            editorialTitle: 'THE RHYTHM OF THE ISLAND',
            themeAccent: '#0B6E7D',
            lead: 'Khám phá nhịp sống bình dị của người dân Phú Quốc, văn hóa miền biển, những chiếc thuyền đánh cá truyền thống và các nghề thủ công gắn bó với đại dương.',
            paragraphs: [
              'Từ sớm mai trên bờ biển phía Đông tại Hàm Ninh đến vùng nước nông yên ả ở Rạch Vẹm, nhịp sống của người dân miền biển vẫn giữ trọn vẻ chân mộc qua từng con thuyền gỗ neo đậu trên mặt vịnh lặng gió.',
              'Gắn liền với biển khơi là nghề làm nước mắm truyền thống ủ chượp trong những thùng gỗ lớn — một nét văn hóa bản địa bền bỉ tạo nên hương vị đặc trưng riêng của Đảo Ngọc.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'postcard-detail-wooden-boat',
                title: 'Thuyền gỗ miền biển · Văn hóa làng chài',
                caption: 'Con thuyền gỗ mộc mạc neo mình trên mặt biển dịu êm trong ánh sáng tự nhiên ven đảo.',
              },
              {
                mediaKey: 'postcard-detail-fishing-vessel',
                title: 'Thuyền đánh cá Phú Quốc · Nhịp ra khơi',
                caption: 'Những con tàu gỗ sơn xanh mang theo hơi thở sinh kế quen thuộc của ngư dân địa phương.',
              },
              {
                mediaKey: 'culinary-essence',
                title: 'Nghề làm nước mắm truyền thống · Tinh hoa bản địa',
                caption: 'Sắc nước mắm hổ phách được ủ chượp chậm rãi trong thùng gỗ theo nếp xưa của đảo.',
              },
            ],
            highlights: [
              {
                id: 'ham-ninh',
                title: 'Làng chài Hàm Ninh',
                description: 'Cảm nhận không gian biển sáng trong và nhịp sinh hoạt mộc mạc ven bờ Đông đảo.',
              },
              {
                id: 'rach-vem',
                title: 'Làng chài Rạch Vẹm',
                description: 'Ghé thăm xóm chài yên bình bên làn nước nông trong vắt ở phía Bắc Phú Quốc.',
              },
              {
                id: 'fishing-culture',
                title: 'Văn hóa thuyền gỗ miền biển',
                description: 'Quan sát những bến thuyền sắc màu và nhịp sống gắn bó bền chặt với con nước.',
              },
              {
                id: 'fish-sauce',
                title: 'Nghề làm nước mắm truyền thống',
                description: 'Tìm hiểu quy trình ủ chượp thùng gỗ lâu đời làm nên danh tiếng ẩm thực của đảo.',
              },
            ],
            relatedLink: {
              href: '#island-taste',
              label: 'Khám phá hành trình Hương vị Đảo Ngọc',
            },
          },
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
          detail: {
            editorialTitle: 'THE ART OF SLOW LIVING',
            themeAccent: '#28513D',
            lead: 'Khám phá cách tận hưởng kỳ nghỉ thư thái, riêng tư và gần gũi thiên nhiên tại Phú Quốc — nơi mọi nhịp điệu đều dịu lại theo tiếng sóng biển.',
            paragraphs: [
              'Không gian nghỉ dưỡng ven biển tại Phú Quốc được kiến tạo để ánh nắng, gió biển và vườn dừa xanh trở thành một phần tự nhiên của từng buổi sáng. Từ những khu nghỉ dưỡng hướng biển đến các góc hồ bơi vô cực mở rộng tầm mắt ra đại dương, mọi chi tiết đều hướng đến sự an tĩnh.',
              'Kết hợp giữa trị liệu spa và chăm sóc thân tâm giữa thiên nhiên nhiệt đới cùng những khoảng thời gian riêng tư trên bờ cát vắng, kỳ nghỉ trở thành hành trình tái tạo năng lượng đúng nghĩa.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'postcard-detail-lagoon-retreat',
                title: 'Không gian nghỉ dưỡng ven biển · Tropical Retreats',
                caption: 'Hồ bơi xanh trong và khu vườn dừa rợp bóng mang lại cảm giác khoáng đạt và thư thái.',
              },
              {
                mediaKey: 'living-beach-panorama',
                title: 'Bờ biển riêng tư · Private Island Calm',
                caption: 'Dải cát trắng yên vắng dưới bóng dừa nhiệt đới để bạn thong thả đón gió biển.',
              },
              {
                mediaKey: 'culinary-dinner-sea',
                title: 'Buổi tối an yên bên biển · Slow Coastal Evening',
                caption: 'Trải nghiệm thư giãn dịu nhẹ bên làn sóng êm khi ánh nắng cuối ngày dần buông xuống.',
              },
            ],
            highlights: [
              {
                id: 'beachfront-resorts',
                title: 'Nghỉ dưỡng ven biển',
                description: 'Không gian lưu trú rộng mở gần sát bờ cát, hòa mình trọn vẹn vào nắng gió đại dương.',
              },
              {
                id: 'infinity-pools',
                title: 'Hồ bơi vô cực hướng biển',
                description: 'Thả mình trên mặt nước phẳng lặng nhìn ra chân trời xanh ngọc không vướng bận.',
              },
              {
                id: 'spa-wellness',
                title: 'Spa & chăm sóc thân tâm',
                description: 'Những liệu trình thư giãn nhẹ nhàng giữa không gian xanh mát, phục hồi năng lượng.',
              },
              {
                id: 'private-island',
                title: 'Trải nghiệm đảo riêng tư',
                description: 'Tận hưởng kỳ nghỉ theo đúng nhịp điệu riêng của gia đình hoặc cặp đôi, không vội vã.',
              },
            ],
            relatedLink: {
              href: '#season',
              label: 'Tìm mùa nghỉ dưỡng lý tưởng tại Phú Quốc',
            },
          },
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
          detail: {
            editorialTitle: 'GOLDEN ISLAND MOMENTS',
            themeAccent: '#C9853B',
            lead: 'Khám phá vẻ đẹp lãng mạn của Phú Quốc khi mặt trời dần lặn xuống đại dương — thời khắc ánh sáng vàng dịu phủ lên từng con sóng và bờ cát.',
            paragraphs: [
              'Nhờ bờ biển phía Tây hướng thẳng ra vịnh Thái Lan, Bãi Trường và những cung bờ biển ven đảo luôn là điểm hẹn lý tưởng để ngắm ánh mặt trời từ từ hạ xuống đường chân trời và phản chiếu sắc vàng hổ phách trên mặt nước.',
              'Tại Sunset Town và Cầu Hôn, những dãy kiến trúc ven đồi đón nắng chiều cùng đường cong thanh thoát vươn mình ra biển tạo nên khung cảnh hoàng hôn lãng mạn đặc trưng của Nam đảo.',
            ],
            supportingPhotos: [
              {
                mediaKey: 'postcard-detail-sunset-town',
                title: 'Sunset Town · Kiến trúc ven biển đón nắng',
                caption: 'Những con phố và mái nhà ven đồi hướng trọn tầm nhìn ra vịnh biển xanh phương Nam.',
              },
              {
                mediaKey: 'postcard-detail-long-beach-sunset',
                title: 'Bãi Trường · Hoàng hôn trên vịnh Thái Lan',
                caption: 'Bầu trời cuối chiều chuyển sắc cam vàng tự nhiên trải dài khắp mặt biển rộng mở.',
              },
              {
                mediaKey: 'wonder-sunset-town',
                title: 'Cầu Hôn trong ánh chiều vàng · Coastal Golden Hour',
                caption: 'Nắng cuối chiều dịu nhẹ ôm lấy đường cong Cầu Hôn và dãy kiến trúc ven biển.',
              },
            ],
            highlights: [
              {
                id: 'sunset-town',
                title: 'Sunset Town',
                description: 'Dạo bước giữa những dãy phố ven biển rực rỡ sắc nắng ấm áp mỗi buổi chiều muộn.',
              },
              {
                id: 'kiss-bridge',
                title: 'Cầu Hôn · Kiss Bridge',
                description: 'Chiêm ngưỡng hai nhịp cầu hướng về nhau giữa khung cảnh mặt trời chạm đường chân trời.',
              },
              {
                id: 'bai-truong',
                title: 'Bãi Trường · Long Beach',
                description: 'Ngắm sắc hoàng hôn tự nhiên trải rộng trên bãi biển dài hướng Tây đầy thơ mộng.',
              },
              {
                id: 'sunset-beach',
                title: 'Trải nghiệm biển chiều vàng',
                description: 'Lưu giữ khoảnh khắc bình yên khi mặt biển phản chiếu ánh hoàng hôn rực rỡ rồi dịu dần.',
              },
            ],
            relatedLink: {
              href: '#commerce-gateway',
              label: 'Khám phá dịch vụ riêng tư tại Phú Quốc',
            },
          },
        },
      ],
    },
    intoTheBlue: {
      surfaceTitle: 'INTO THE BLUE',
      surfaceSubtitle: 'Bên dưới làn nước xanh ngọc, một thế giới khác đang chờ bạn khám phá.',
      surfaceCue: 'Cuộn xuống để lặn qua mặt biển',
      beneathEyebrow: 'BENEATH THE SURFACE',
      beneathCaption: 'Khoảnh khắc xuyên qua ranh giới mặt nước, ánh nắng vỡ thành muôn tia sáng dịu dàng giữa lòng biển.',
      displayTitle: 'INTO THE BLUE',
      displaySubtitle: 'Lặn sâu vào sắc xanh tĩnh tại của Đảo Ngọc',
      coralEyebrow: 'CORAL KINGDOM',
      coralHeading: 'Vương quốc san hô ngập tràn ánh sáng tự nhiên',
      coralLead: 'Nơi làn nước ấm phương Nam nuôi dưỡng những rạn san hô cứng và san hô mềm đa sắc.',
      livingEyebrow: 'THE LIVING OCEAN',
      livingHeading: 'Nhịp sống đại dương trôi qua trước mắt',
      livingLead: 'Từng đàn cá nhiệt đới nối tiếp nhau chuyển hướng nhẹ nhàng theo dòng nước và ánh sáng.',
      finaleEyebrow: 'DISCOVER YOUR OCEAN',
      finaleHeading: 'Chạm vào thế giới kỳ diệu dưới lòng Đảo Ngọc.',
      finaleLead: 'Khám phá những rạn san hô, làn nước trong xanh và những trải nghiệm đại dương đầy cảm hứng tại Phú Quốc.',
      ctaPrimary: 'Khám phá trải nghiệm biển',
      ctaPrimaryHref: '/marketplace?destination=phu-quoc',
      ctaSecondary: 'Tư vấn hành trình riêng',
      nextCue: 'Tiếp tục khám phá những kỳ quan Đảo Ngọc',
      visualNote: 'Hình ảnh mang tính minh họa nghệ thuật về không gian đại dương; tầm nhìn dưới nước và hoạt động biển thực tế luôn phụ thuộc thời tiết trong ngày.',
      discoveryLabels: {
        closeAria: 'Đóng phần khám phá',
        backLabel: 'Quay lại đại dương',
        consultCta: 'Tư vấn hành trình riêng',
        openHint: 'Xem chi tiết',
      },
      interactiveUi: {
        backToOcean: 'Quay lại toàn cảnh',
        closeAria: 'Đóng chế độ khám phá',
      },
      coralExploration: {
        eyebrow: 'CORAL KINGDOM',
        title: 'Quan sát cấu trúc rạn san hô',
        tabsAria: 'Chọn nhóm nội dung san hô',
        tabs: [
          {
            id: 'hard-coral',
            label: 'San hô cứng',
            mediaKey: 'coralMacro',
            photoTag: 'Hình ảnh cận cảnh biên tập',
            title: 'Cấu trúc san hô sừng và san hô não đón nắng',
            description:
              'Ở vùng nước nông ấm áp và nhiều ánh sáng, các quần thể san hô cứng tạo nên cấu trúc tầng vững chắc — nơi trú ngụ an toàn cho cá nhỏ và sinh vật rạn.',
            points: [
              'Sinh trưởng chậm rãi tại nơi có ánh nắng xuyên qua làn nước trong',
              'Tạo nên không gian sống đa tầng và giảm nhẹ lực sóng ven đảo',
            ],
            note: 'Hình ảnh minh họa cận cảnh giúp dễ hình dung cấu trúc san hô; tầm nhìn thực tế thay đổi theo thời tiết.',
          },
          {
            id: 'soft-coral',
            label: 'San hô mềm & trú ngụ',
            mediaKey: 'coralDocumentary',
            photoTag: 'Ảnh tư liệu · NOAA Archive (Public Domain)',
            title: 'Nhịp thở mềm mại theo dòng chảy đại dương',
            description:
              'Xen giữa rạn đá là các nhánh san hô mềm và quạt biển khẽ đung đưa theo dòng nước. Cả rạn san hô là một mạng lưới cộng sinh đầy tinh tế.',
            points: [
              'Màu sắc và độ rung thay đổi tự nhiên theo hướng sáng và dòng chảy',
              'Nuôi dưỡng hệ sinh vật rạn đa dạng từ giáp xác nhỏ đến cá rạn',
            ],
            note: 'Ảnh tư liệu công cộng (NOAA Archive · Public Domain), không phải ảnh khảo sát riêng tại Phú Quốc.',
          },
          {
            id: 'reef-balance',
            label: 'Ánh sáng & cân bằng',
            mediaKey: 'coralKingdom',
            photoTag: 'Góc nhìn đại dương trực tiếp',
            title: 'Giữ gìn làn nước trong để rạn san hô khỏe mạnh',
            description:
              'Ánh sáng mặt trời xuyên qua mặt nước trong trẻo là nguồn năng lượng tự nhiên nâng đỡ cả rạn. Quan sát ở khoảng cách an toàn giúp bảo toàn vẻ đẹp lâu dài.',
            points: [
              'Không chạm tay, bẻ nhánh hay giẫm lên cấu trúc san hô',
              'Lựa chọn trải nghiệm du lịch biển có trách nhiệm với môi trường',
            ],
            note: 'Khung cảnh nền mang tính minh họa nghệ thuật về không gian đại dương.',
          },
        ],
      },
      marineObservation: {
        eyebrow: 'MARINE LIFE',
        title: 'Theo dõi nhịp bơi tự nhiên quanh rạn',
        groupsAria: 'Chọn nhóm cá để quan sát',
        groups: [
          {
            id: 'all',
            label: 'Toàn cảnh đàn cá',
            description: 'Rê chuột hoặc chạm nhẹ vào mặt nước để cảm nhận phản hồi gợn sóng và cách đàn cá uyển chuyển chuyển hướng rồi tự nhiên hợp đàn trở lại.',
          },
          {
            id: 'butterflyfish',
            label: 'Cá bướm vàng',
            description: 'Nhóm cá bướm vằn vàng thường bơi chậm rãi theo cặp hoặc nhóm nhỏ dọc phía trên rìa rạn san hô ngập nắng.',
          },
          {
            id: 'chromis',
            label: 'Cá thia xanh ngọc',
            description: 'Sắc xanh ngọc hòa vào ánh sáng tầng mặt, giữ khoảng cách đều đặn khi lướt qua những tia nắng xuyên nước.',
          },
          {
            id: 'anthias',
            label: 'Cá anthias & cá xanh',
            description: 'Sắc cam rực và xanh dương nổi bật ở tầng trung, thay đổi độ cao nhịp nhàng theo dòng chảy đại dương.',
          },
        ],
        disclaimer: 'Vì là môi trường tự nhiên, không cam kết loài cá cụ thể sẽ xuất hiện trong tour thực tế.',
      },
      oceanExploration: {
        eyebrow: 'OCEAN EXPLORATION',
        title: 'Chủ động khám phá góc nhìn đại dương',
        dragHint: 'Kéo chuột · Chạm trượt · Phím mũi tên để nhìn quanh',
        stylesAria: 'Chọn hình thức trải nghiệm biển',
        resetLabel: 'Về góc chính',
        ctaLabel: 'Xem dịch vụ biển Phú Quốc',
        consultLabel: 'Tư vấn hành trình riêng',
        styles: [
          {
            id: 'snorkeling',
            label: 'Snorkeling',
            title: 'Nhẹ nhàng ngắm rạn san hô từ mặt nước trong xanh',
            description: 'Thư thả thả mình trên vùng nước nông đón nắng, quan sát ánh sáng khúc xạ và cấu trúc rạn ngay dưới mặt biển.',
          },
          {
            id: 'scuba',
            label: 'Scuba Diving',
            title: 'Lắng nghe sự tĩnh tại sâu hơn giữa lòng biển',
            description: 'Khám phá không gian rạn đa tầng cùng hướng dẫn phù hợp, cảm nhận rõ chiều sâu của ánh sáng và nhịp bơi đàn cá.',
          },
        ],
      },
      conservationComparison: {
        eyebrow: 'OCEAN CONSERVATION',
        title: 'So sánh hệ sinh thái san hô khỏe mạnh & suy thoái',
        healthyLabel: 'San hô khỏe mạnh',
        degradedLabel: 'San hô suy thoái / tẩy trắng',
        healthyAlt: 'Minh họa rạn san hô khỏe mạnh ngập tràn ánh sáng tự nhiên',
        degradedAlt: 'Minh họa rạn san hô bị tẩy trắng và suy giảm sức sống',
        sliderAria: 'Thanh trượt so sánh rạn san hô khỏe mạnh và suy thoái',
        rules: [
          'Không giẫm lên rạn san hô',
          'Không chạm tay hoặc làm phiền sinh vật biển',
          'Không xả rác xuống biển và bờ cát',
          'Thực hành du lịch biển có trách nhiệm',
        ],
        simulationNote:
          '※ Hình ảnh so sánh là mô phỏng minh họa phục vụ giáo dục bảo tồn biển, không phải dữ liệu khảo sát thực tế tại Phú Quốc.',
      },
      milestones: [
        { id: 'surface', label: 'Surface', localLabel: 'Mặt biển', progress: 0.04 },
        { id: 'beneath', label: 'Beneath the Surface', localLabel: 'Dưới mặt nước', progress: 0.34 },
        { id: 'coral', label: 'Coral Kingdom', localLabel: 'Rạn san hô', progress: 0.56 },
        { id: 'living', label: 'Living Ocean', localLabel: 'Đại dương sống', progress: 0.78 },
      ],
      discoveryTopics: [
        {
          id: 'coral-kingdom',
          eyebrow: 'CORAL KINGDOM',
          markerLabel: 'Rạn san hô',
          title: 'Hệ sinh thái san hô dưới vùng biển Phú Quốc',
          mediaKey: 'coralDocumentary',
          description:
            'Làn nước ấm áp và ánh nắng nhiệt đới tạo nên môi trường tự nhiên cho các cấu trúc san hô cứng và san hô mềm phát triển. Đây là nơi cư trú, tìm kiếm thức ăn của nhiều sinh vật biển và giữ vai trò quan trọng trong việc cân bằng hệ sinh thái ven đảo.',
          highlights: [
            'Hình thành tự nhiên ở vùng nước nông có ánh sáng xuyên qua',
            'Là nơi trú ngụ đa tầng cho cá nhỏ và sinh vật rạn',
            'Mỗi dạng san hô cứng và mềm mang màu sắc, chuyển động riêng',
          ],
          note: 'Ảnh tư liệu (Public Domain · NOAA Archive); tầm nhìn và hiện trạng rạn san hô thực tế thay đổi theo khu vực và mùa biển.',
        },
        {
          id: 'marine-life',
          eyebrow: 'MARINE LIFE',
          markerLabel: 'Sinh vật biển',
          title: 'Cá nhiệt đới và nhịp bơi tự nhiên quanh rạn',
          mediaKey: 'underwaterSunlight',
          description:
            'Trong những ngày nước trong, các nhóm cá bướm, cá thia xanh và cá nhiệt đới bơi theo từng tầng nước phía trên rạn san hô. Giữ khoảng cách yên tĩnh giúp bạn cảm nhận trọn vẹn vẻ đẹp tự nhiên vốn có của đại dương.',
          highlights: [
            'Đàn cá di chuyển đồng bộ ở tầng nước sâu và theo cặp quanh rạn',
            'Tốc độ, hướng bơi và độ cao thay đổi uyển chuyển theo dòng chảy',
            'Quan sát từ xa giúp bảo toàn hành vi tự nhiên của sinh vật biển',
          ],
          note: 'Hệ sinh thái biển mang tính tự nhiên, không cam kết chắc chắn việc bắt gặp một loài sinh vật cụ thể.',
        },
        {
          id: 'ocean-experiences',
          eyebrow: 'OCEAN EXPERIENCES',
          markerLabel: 'Trải nghiệm biển',
          title: 'Snorkeling & Scuba Diving tại Phú Quốc',
          mediaKey: 'archipelago',
          description:
            'Từ snorkeling nhẹ nhàng trên mặt nước trong xanh đến scuba diving tĩnh lặng dưới tầng nước sâu hơn, hành trình biển tại Phú Quốc có thể được điều chỉnh linh hoạt theo sở thích và điều kiện thời tiết.',
          highlights: [
            'Snorkeling: trải nghiệm nhẹ nhàng ngắm san hô từ vùng nước nông',
            'Scuba Diving: khám phá không gian rạn đa tầng cùng hướng dẫn phù hợp',
            'Linh hoạt sắp xếp theo lịch trình riêng và tư vấn trực tiếp',
          ],
          ctaLabel: 'Xem trải nghiệm tại Phú Quốc',
          ctaRoute: '/marketplace?destination=phu-quoc',
          consultAction: true,
        },
        {
          id: 'ocean-conservation',
          eyebrow: 'OCEAN CONSERVATION',
          markerLabel: 'Bảo vệ biển',
          title: 'Du lịch có trách nhiệm để giữ gìn đại dương',
          mediaKey: 'coralKingdom',
          description:
            'San hô phát triển rất chậm và cực kỳ nhạy cảm với tác động vật lý. Chỉ cần mỗi du khách cùng chung tay tôn trọng môi trường biển, vẻ đẹp xanh ngọc của Đảo Ngọc sẽ còn mãi với thời gian.',
          highlights: [
            'Tuyệt đối không chạm tay, bẻ nhánh hoặc giẫm chân lên san hô',
            'Không đuổi theo, chạm vào hoặc cho sinh vật biển ăn tự phát',
            'Hạn chế rác nhựa và ưu tiên sản phẩm thân thiện với rạn san hô',
          ],
          note: 'Hình ảnh nền mang tính minh họa nghệ thuật phục vụ thông điệp bảo vệ đại dương.',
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
        detail: card.detail
          ? {
              ...card.detail,
              supportingPhotos: (card.detail.supportingPhotos || []).map((photo) => ({
                ...photo,
                media: BASE_POSTCARD_SUPPORTING_MEDIA[photo.mediaKey],
              })),
            }
          : null,
      })),
    },
    intoTheBlue: {
      ...copy.intoTheBlue,
      media: BASE_INTO_THE_BLUE_MEDIA,
    },
  };
}

export default getLocalizedPhuQuocConfig;
