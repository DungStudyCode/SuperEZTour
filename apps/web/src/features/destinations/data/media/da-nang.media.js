/**
 * Super EZ Tour — WEB-ASSET-01 · Da Nang Centralized Image Registry
 *
 * Single source of truth for all static images belonging to Destination Da Nang.
 * Physical storage: ONE flat directory `/assets/destinations/da-nang/` (zero subfolders).
 * Naming standard: `da-nang-{category}-{subject}-{variant}.webp`.
 *
 * Reusable across Homepage, Destination Discovery, Destination Film, Climate Explorer,
 * Nature Explorer, Culinary, Travel Journal, Itinerary, and future Da Nang modules.
 */

import {
  createDestinationMediaRegistry,
  getDestinationMedia,
  getDestinationMediaCredit,
  getDestinationMediaSrc,
  listDestinationMediaByCategory,
} from './destinationMediaRegistry.js';

export const DA_NANG_MEDIA_BASE_PATH = '/assets/destinations/da-nang/';

/** Shared cross-destination Home Hero asset (owned by Home HeroBanner) */
export const DA_NANG_HOME_HERO_SRC = '/assets/home/hero/da-nang.webp';

export const DA_NANG_MEDIA_REGISTRY = createDestinationMediaRegistry({
  destinationId: 'da-nang',
  basePath: DA_NANG_MEDIA_BASE_PATH,
  entries: {
    /* =========================================================================
       CITY, HERITAGE, LIFESTYLE & HOLIDAY (Destination Film & Climate Explorer)
       ========================================================================= */
    'city-arrival-panorama': {
      filename: 'da-nang-city-arrival-panorama.webp',
      width: 1344,
      height: 756,
      variants: {
        768: 'da-nang-city-arrival-panorama-768w.webp',
        1280: 'da-nang-city-arrival-panorama-1280w.webp',
      },
      category: 'city',
      defaultPosition: '50% 42%',
      alt: {
        ko: '아침 햇살 아래 길게 펼쳐진 다낭 미케 비치 해안선과 손짜 반도 항공 파노라마',
        vi: 'Toàn cảnh bờ biển Mỹ Khê, sông Hàn và bán đảo Sơn Trà Đà Nẵng trong ánh nắng sớm',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'beach-my-khe-morning': {
      filename: 'da-nang-beach-my-khe-morning.webp',
      category: 'beach',
      defaultPosition: '50% 48%',
      alt: {
        ko: '맑은 아침 햇살의 다낭 미케 비치와 손짜 반도 풍경',
        vi: 'Bãi biển Mỹ Khê trong xanh và bán đảo Sơn Trà trong nắng sáng',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'city-han-dragon-bridge': {
      filename: 'da-nang-city-han-dragon-bridge.webp',
      category: 'city',
      defaultPosition: '50% 50%',
      alt: {
        ko: '황혼 무렵 한강과 황금빛 용다리가 어우러진 다낭 도심 스카이라인',
        vi: 'Sông Hàn và Cầu Rồng rực sáng giữa đường chân trời hiện đại của Đà Nẵng',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'heritage-hoi-an-lanterns': {
      filename: 'da-nang-heritage-hoi-an-lanterns.webp',
      category: 'heritage',
      defaultPosition: '50% 46%',
      alt: {
        ko: '노란 고택과 실크 등불이 강변을 수놓은 호이안 올드타운 풍경',
        vi: 'Phố cổ Hội An với mái nhà vàng cổ kính và đèn lồng lụa bên sông Hoài',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'lifestyle-coastal-coffee': {
      filename: 'da-nang-lifestyle-coastal-coffee.webp',
      category: 'lifestyle',
      defaultPosition: '50% 18%',
      alt: {
        ko: '햇살 가득한 다낭 해변 테라스에서 여유롭게 즐기는 베트남 커피와 아침 시간',
        vi: 'Góc hiên gỗ ven biển Đà Nẵng ngập nắng sáng với cà phê phin và nụ cười hiếu khách',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'holiday-family-resort': {
      filename: 'da-nang-holiday-family-resort.webp',
      category: 'holiday',
      defaultPosition: '50% 54%',
      alt: {
        ko: '다낭 해변 리조트 잔디에서 함께 웃으며 휴식을 즐기는 다세대 가족',
        vi: 'Gia đình nhiều thế hệ tận hưởng kỳ nghỉ thanh bình bên thảm cỏ khu nghỉ dưỡng ven biển Đà Nẵng',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'holiday-couple-sunset': {
      filename: 'da-nang-holiday-couple-sunset.webp',
      category: 'holiday',
      defaultPosition: '50% 34%',
      alt: {
        ko: '황혼의 다낭 해변 산책로를 나란히 걷는 커플의 로맨틱한 모습',
        vi: 'Cặp đôi dạo bước thư thái trên bờ biển Đà Nẵng trong ánh hoàng hôn ấm áp',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'holiday-coastal-golf': {
      filename: 'da-nang-holiday-coastal-golf.webp',
      category: 'holiday',
      defaultPosition: '50% 52%',
      alt: {
        ko: '에메랄드빛 동해와 산맥이 펼쳐진 다낭 해안 골프 코스 페어웨이',
        vi: 'Sân golf ven biển Đà Nẵng mở tầm nhìn ra Biển Đông và dãy núi phía xa',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'holiday-resort-spa': {
      filename: 'da-nang-holiday-resort-spa.webp',
      category: 'holiday',
      defaultPosition: '50% 42%',
      alt: {
        ko: '바다와 맞닿은 다낭 럭셔리 리조트 인피니티 풀과 오픈 에어 스파 파빌리온',
        vi: 'Hồ bơi vô cực hướng biển và không gian spa ngoài trời tại khu nghỉ dưỡng Đà Nẵng',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'heritage-my-son-sanctuary': {
      filename: 'da-nang-heritage-my-son-sanctuary.webp',
      category: 'heritage',
      defaultPosition: '50% 50%',
      alt: {
        ko: '푸른 산악 계곡과 아침 햇살 속에 서 있는 미선 유적지 붉은 벽돌 사원',
        vi: 'Quần thể tháp gạch đỏ Thánh địa Mỹ Sơn ẩn mình giữa thung lũng núi rừng trong nắng sớm',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },
    'heritage-hue-citadel': {
      filename: 'da-nang-heritage-hue-citadel.webp',
      category: 'heritage',
      defaultPosition: '50% 50%',
      alt: {
        ko: '연꽃 해자에 비친 후에 황성 오문의 고풍스러운 아침 풍경',
        vi: 'Ngọ Môn Đại Nội Huế soi bóng xuống hào sen tĩnh lặng trong buổi sớm mai',
      },
      credit: {
        source: 'Super EZ Tour Editorial Archive',
        license: 'Project Owned',
      },
    },

    /* =========================================================================
       NATURE — SCENE 01 OPENING PANORAMA
       ========================================================================= */
    'panorama-bay-mountains': {
      filename: 'da-nang-panorama-bay-mountains.webp',
      width: 1600,
      height: 1067,
      variants: {
        768: 'da-nang-panorama-bay-mountains-768w.webp',
        1280: 'da-nang-panorama-bay-mountains-1280w.webp',
      },
      category: 'panorama',
      defaultPosition: '50% 54%',
      alt: {
        ko: '손짜 반도의 푸른 원시림 너머로 펼쳐진 다낭 만, 해안선과 쯔엉선 산맥 전경',
        vi: 'Toàn cảnh vịnh Đà Nẵng, đường bờ biển, bán đảo Sơn Trà và dãy núi Trường Sơn từ trên cao',
      },
      credit: {
        photographer: 'lumoplank',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ba_Na_Hills_and_Da_Nang_-_DaNang10237.jpg',
      },
    },

    /* =========================================================================
       NATURE — 6 APPROVED EDITORIAL COVER ARTWORKS (WEB-UX-12 Scene 02)
       ========================================================================= */
    'beach-my-khe-cover': {
      filename: 'da-nang-beach-my-khe-cover.webp',
      category: 'beach',
      aiArtwork: true,
      defaultPosition: { desktop: '58% 52%', tablet: '64% 52%', mobile: '68% 50%' },
      alt: {
        ko: '다낭 동해의 푸른 파도와 백사장을 담은 자연 아트워크 커버',
        vi: 'Tranh minh họa nghệ thuật sóng biển xanh và bờ cát trắng Đà Nẵng',
      },
      credit: {
        source: 'Super EZ Tour Nature Editorial Artwork (WEB-UX-12)',
        license: 'Project Owned',
        isEditorialArtwork: true,
      },
    },
    'forest-son-tra-cover': {
      filename: 'da-nang-forest-son-tra-cover.webp',
      category: 'forest',
      aiArtwork: true,
      defaultPosition: { desktop: '64% 44%', tablet: '72% 40%', mobile: '78% 38%' },
      alt: {
        ko: '손짜 반도 열대 원시림과 붉은정강이두크원숭이를 담은 자연 아트워크 커버',
        vi: 'Tranh minh họa nghệ thuật rừng nhiệt đới Sơn Trà và voọc chà vá chân nâu',
      },
      credit: {
        source: 'Super EZ Tour Nature Editorial Artwork (WEB-UX-12)',
        license: 'Project Owned',
        isEditorialArtwork: true,
      },
    },
    'mountain-hai-van-cover': {
      filename: 'da-nang-mountain-hai-van-cover.webp',
      category: 'mountain',
      aiArtwork: true,
      defaultPosition: { desktop: '56% 50%', tablet: '64% 50%', mobile: '68% 50%' },
      alt: {
        ko: '하이반 고개 능선과 운해를 담은 자연 아트워크 커버',
        vi: 'Tranh minh họa nghệ thuật đỉnh núi và biển mây đèo Hải Vân',
      },
      credit: {
        source: 'Super EZ Tour Nature Editorial Artwork (WEB-UX-12)',
        license: 'Project Owned',
        isEditorialArtwork: true,
      },
    },
    'cave-marble-mountains-cover': {
      filename: 'da-nang-cave-marble-mountains-cover.webp',
      category: 'cave',
      aiArtwork: true,
      defaultPosition: { desktop: '60% 48%', tablet: '66% 48%', mobile: '70% 46%' },
      alt: {
        ko: '오행산 석회암 동굴을 가르는 빛줄기를 담은 자연 아트워크 커버',
        vi: 'Tranh minh họa nghệ thuật ánh sáng xuyên qua hang đá Ngũ Hành Sơn',
      },
      credit: {
        source: 'Super EZ Tour Nature Editorial Artwork (WEB-UX-12)',
        license: 'Project Owned',
        isEditorialArtwork: true,
      },
    },
    'river-han-cover': {
      filename: 'da-nang-river-han-cover.webp',
      category: 'river',
      aiArtwork: true,
      defaultPosition: { desktop: '56% 54%', tablet: '62% 54%', mobile: '64% 52%' },
      alt: {
        ko: '자연과 도시를 잇는 다낭 강줄기를 담은 자연 아트워크 커버',
        vi: 'Tranh minh họa nghệ thuật dòng sông Đà Nẵng giữa thiên nhiên và thành phố',
      },
      credit: {
        source: 'Super EZ Tour Nature Editorial Artwork (WEB-UX-12)',
        license: 'Project Owned',
        isEditorialArtwork: true,
      },
    },
    'waterfall-forest-cover': {
      filename: 'da-nang-waterfall-forest-cover.webp',
      category: 'waterfall',
      aiArtwork: true,
      defaultPosition: { desktop: '58% 50%', tablet: '64% 50%', mobile: '70% 48%' },
      alt: {
        ko: '푸른 숲속을 흐르는 원시 계곡과 폭포를 담은 자연 아트워크 커버',
        vi: 'Tranh minh họa nghệ thuật thác nước và hồ suối giữa rừng xanh Đà Nẵng',
      },
      credit: {
        source: 'Super EZ Tour Nature Editorial Artwork (WEB-UX-12)',
        license: 'Project Owned',
        isEditorialArtwork: true,
      },
    },

    /* =========================================================================
       NATURE — 12 APPROVED AI-RECONSTRUCTED INTERACTION BACKDROPS (WEB-UX-12)
       ========================================================================= */
    'beach-my-khe-dawn': {
      filename: 'da-nang-beach-my-khe-dawn.webp',
      category: 'beach',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 50%', tablet: '50% 50%', mobile: '50% 50%' },
      alt: {
        ko: '여명이 물드는 미케 비치 해안선과 손짜 반도 (일출 재구성)',
        vi: 'Ánh bình minh trên bãi biển Mỹ Khê hướng bán đảo Sơn Trà (tái dựng từ góc máy ban ngày)',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:My_Khe_Beach_5.jpg',
        isAiReconstructed: true,
        referenceId: '9',
        reconstructionNote: 'AI dawn reconstruction from daytime My Khe Beach reference angle',
      },
    },
    'beach-my-khe-day': {
      filename: 'da-nang-beach-my-khe-day.webp',
      category: 'beach',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 50%', tablet: '50% 50%', mobile: '50% 50%' },
      alt: {
        ko: '손짜 반도를 향해 완만하게 펼쳐진 미케 비치의 백사장과 청록빛 파도',
        vi: 'Bãi cát trắng Mỹ Khê và làn sóng xanh ngọc trải dài về phía bán đảo Sơn Trà',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:My_Khe_Beach_5.jpg',
        isAiReconstructed: true,
        referenceId: '9',
        reconstructionNote: 'AI reconstruction from daytime My Khe Beach reference frame',
      },
    },
    'forest-son-tra-canopy': {
      filename: 'da-nang-forest-son-tra-canopy.webp',
      category: 'forest',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 48%', tablet: '50% 48%', mobile: '50% 48%' },
      alt: {
        ko: '손짜 반도 다층 열대 수관 배경 (생태계 인터랙션)',
        vi: 'Toàn cảnh tán rừng nhiệt đới nhiều tầng bán đảo Sơn Trà',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Son_Tra_Mountain_5.jpg',
        isAiReconstructed: true,
        referenceId: '10',
        reconstructionNote: 'AI reconstruction from Son Tra Mountain canopy reference frame',
      },
    },
    'mountain-hai-van-base': {
      filename: 'da-nang-mountain-hai-van-base.webp',
      category: 'mountain',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 52%', tablet: '50% 52%', mobile: '48% 52%' },
      alt: {
        ko: '다낭 만과 맞닿은 하이반 해안 기슭과 산줄기',
        vi: 'Cảnh quan ven biển và chân núi đèo Hải Vân nhìn từ vịnh Đà Nẵng',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hai_Van_Peninsula_4.jpg',
        isAiReconstructed: true,
        referenceId: '185544',
        reconstructionNote: 'AI reconstruction from Hai Van coastal foothills reference frame',
      },
    },
    'mountain-hai-van-road': {
      filename: 'da-nang-mountain-hai-van-road.webp',
      category: 'mountain',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 54%', tablet: '38% 54%', mobile: '34% 54%' },
      alt: {
        ko: '동해를 내려다보며 굽이치는 하이반 산허리 도로',
        vi: 'Cung đường sườn núi đèo Hải Vân uốn lượn hướng ra Biển Đông',
      },
      credit: {
        photographer: 'David McKelvey',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_H%E1%BA%A3i_V%C3%A2n_Pass,_Vietnam_(7090608927).jpg',
        isAiReconstructed: true,
        referenceId: '185517',
        reconstructionNote: 'AI reconstruction from Hai Van Pass mountain road reference frame',
      },
    },
    'mountain-hai-van-ridge': {
      filename: 'da-nang-mountain-hai-van-ridge.webp',
      category: 'mountain',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 48%', tablet: '56% 48%', mobile: '58% 48%' },
      alt: {
        ko: '하이반 높은 산능선에서 바라본 다낭 만 파노라마',
        vi: 'Toàn cảnh vịnh Đà Nẵng nhìn từ sườn núi cao đèo Hải Vân',
      },
      credit: {
        photographer: 'Steffen Schmitz',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:%C4%90%C3%A0_N%E1%BA%B5ng,_H%E1%BA%A3i_V%C3%A2n_Pass,_2020-01_CN-01.jpg',
        isAiReconstructed: true,
        referenceId: '185533',
        reconstructionNote: 'AI reconstruction from Hai Van Pass upper slope reference frame',
      },
    },
    'mountain-hai-van-cloud': {
      filename: 'da-nang-mountain-hai-van-cloud.webp',
      width: 1818,
      height: 865,
      variants: {
        768: 'da-nang-mountain-hai-van-cloud-768w.webp',
        1280: 'da-nang-mountain-hai-van-cloud-1280w.webp',
      },
      category: 'mountain',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 50%', tablet: '53% 50%', mobile: '53% 50%' },
      alt: {
        ko: '하이반 고개 정상 능선을 감싸는 장엄한 운해',
        vi: 'Đỉnh núi và biển mây vắt ngang sống núi đèo Hải Vân',
      },
      credit: {
        photographer: 'Vyacheslav Argenberg',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hai_Van_Pass_in_dense_fog,_Vietnam.jpg',
        isAiReconstructed: true,
        referenceId: '185526',
        reconstructionNote: 'AI reconstruction from Hai Van Pass cloud sea reference frame',
      },
    },
    'river-cu-de-twilight': {
      filename: 'da-nang-river-cu-de-twilight.webp',
      category: 'river',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 54%', tablet: '50% 54%', mobile: '48% 54%' },
      alt: {
        ko: '노을빛과 쯔엉선 산자락을 비추는 다낭 북서부 꾸데강',
        vi: 'Sông Cu Đê phía Tây Bắc Đà Nẵng phẳng lặng soi bóng ráng chiều',
      },
      credit: {
        photographer: 'Christopher Crouzet',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cu_%C4%90%C3%AA_River,_Da_Nang.jpg',
        isAiReconstructed: true,
        referenceId: '185645',
        reconstructionNote: 'AI reconstruction from Cu De River twilight reference frame',
      },
    },
    'river-han-banks': {
      filename: 'da-nang-river-han-banks.webp',
      category: 'river',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 50%', tablet: '50% 50%', mobile: '48% 50%' },
      alt: {
        ko: '도심을 가르며 흐르는 다낭 한강 수변 풍경',
        vi: 'Đôi bờ sông Hàn rộng mở giao hòa giữa thiên nhiên và trung tâm Đà Nẵng',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Han_River_in_Da_Nang_4.jpg',
        isAiReconstructed: true,
        referenceId: '185653',
        reconstructionNote: 'AI reconstruction from Han River promenade reference frame',
      },
    },
    'river-han-son-tra': {
      filename: 'da-nang-river-han-son-tra.webp',
      category: 'river',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 50%', tablet: '58% 50%', mobile: '60% 50%' },
      alt: {
        ko: '손짜 반도 산세를 배경으로 펼쳐진 한강 수면',
        vi: 'Mặt nước sông Hàn hướng về bán đảo Sơn Trà xanh thẳm',
      },
      credit: {
        photographer: 'Gary Todd',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Han_River,_Da_Nang,_Vietnam_(15428173695).jpg',
        isAiReconstructed: true,
        referenceId: '185659',
        reconstructionNote: 'AI reconstruction from Han River toward Son Tra reference frame',
      },
    },
    'river-han-mouth': {
      filename: 'da-nang-river-han-mouth.webp',
      category: 'river',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 50%', tablet: '72% 50%', mobile: '78% 50%' },
      alt: {
        ko: '한강이 다낭 만 바다로 합류하는 투언프억 하구 풍경',
        vi: 'Cửa sông Hàn rộng mở hòa mình vào vịnh Đà Nẵng gần cầu Thuận Phước',
      },
      credit: {
        photographer: 'Alexkom000',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024-12-08_Thuan_Phuoc_Bridge_in_Da_Nang.jpg',
        isAiReconstructed: true,
        referenceId: '185707',
        reconstructionNote: 'AI reconstruction from Han River estuary reference frame',
      },
    },
    'waterfall-suoi-mo-stream': {
      filename: 'da-nang-waterfall-suoi-mo-stream.webp',
      category: 'waterfall',
      aiReconstructed: true,
      defaultPosition: { desktop: '50% 50%', tablet: '50% 50%', mobile: '50% 50%' },
      alt: {
        ko: '호아방 바나 산기슭의 화강암 계단을 흐르는 수오이머 계곡',
        vi: 'Dòng suối Mơ chảy qua ghềnh đá xanh ngọc dưới chân núi Bà Nà, Hòa Vang',
      },
      credit: {
        photographer: 'Thevu69',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Suoi_Mo-Dream_Creek.jpg',
        isAiReconstructed: true,
        referenceId: '185730',
        reconstructionNote: 'AI reconstruction from Suoi Mo stream reference frame',
      },
    },

    /* =========================================================================
       NATURE — 28 DOCUMENTARY, GALLERY & EXHIBITION PLATES (Wikimedia Verified)
       ========================================================================= */
    'beach-my-khe-shoreline': {
      filename: 'da-nang-beach-my-khe-shoreline.webp',
      category: 'beach',
      defaultPosition: '55% 54%',
      alt: {
        ko: '끝없이 열린 미케 비치 백사장과 맑은 동해 파도',
        vi: 'Bãi cát trắng mịn Mỹ Khê mở rộng về phía bán đảo Sơn Trà',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:My_Khe_Beach_5.jpg',
      },
    },
    'beach-east-coast-palms': {
      filename: 'da-nang-beach-east-coast-palms.webp',
      category: 'beach',
      defaultPosition: '50% 48%',
      alt: {
        ko: '푸른 야자수와 나란히 이어진 다낭 동해안 백사장',
        vi: 'Hàng dừa xanh rì chạy dọc đường biển phía Đông Đà Nẵng',
      },
      credit: {
        photographer: 'Jpatokal',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:My_Khe_Beach_Danang_Coastline.jpg',
      },
    },
    'beach-my-khe-aerial': {
      filename: 'da-nang-beach-my-khe-aerial.webp',
      category: 'beach',
      defaultPosition: '50% 48%',
      alt: {
        ko: '손짜 산중턱에서 내려다본 초승달 모양 다낭 해안선',
        vi: 'Đường cong lưỡi liềm bãi biển Mỹ Khê nhìn từ sườn núi Sơn Trà',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:My_Khe_Beach_seen_from_the_Son_Tra_Mountain.jpg',
      },
    },
    'beach-non-nuoc-waves': {
      filename: 'da-nang-beach-non-nuoc-waves.webp',
      category: 'beach',
      defaultPosition: '50% 58%',
      alt: {
        ko: '논누옥 해변의 하얀 파도와 전통 대나무 바구니 배',
        vi: 'Sóng bạc đầu và thuyền thúng mộc mạc trên bãi biển Non Nước',
      },
      credit: {
        photographer: 'Vyacheslav Argenberg',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Non_nuoc_Basket_boats.jpg',
      },
    },
    'forest-son-tra-mist': {
      filename: 'da-nang-forest-son-tra-mist.webp',
      category: 'forest',
      defaultPosition: '50% 48%',
      alt: {
        ko: '바다 안개를 품은 손짜 반도 다층 열대 수관',
        vi: 'Tán rừng nguyên sinh Sơn Trà nhiều tầng ôm lấy vịnh biển trong sương sớm',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Son_Tra_Mountain_3.jpg',
      },
    },
    'wildlife-douc-family': {
      filename: 'da-nang-wildlife-douc-family.webp',
      category: 'wildlife',
      defaultPosition: '52% 32%',
      alt: {
        ko: '손짜 원시림 나뭇가지 위의 붉은정강이두크원숭이 모자',
        vi: 'Mẹ con voọc chà vá chân nâu giữa tán rừng nguyên sinh Sơn Trà',
      },
      credit: {
        photographer: 'Charles J. Sharp',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Red-shanked_douc_langur_(Pygathrix_nemaeus)_female_and_juvenile_Son_Tra.jpg',
      },
    },
    'wildlife-douc-portrait': {
      filename: 'da-nang-wildlife-douc-portrait.webp',
      category: 'wildlife',
      defaultPosition: '50% 35%',
      alt: {
        ko: '손짜 반도 붉은정강이두크원숭이 근접 초상',
        vi: 'Chân dung cận cảnh voọc chà vá chân nâu tại bán đảo Sơn Trà',
      },
      credit: {
        photographer: 'Charles J. Sharp',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Red-shanked_douc_langur_(Pygathrix_nemaeus)_head_Son_Tra.jpg',
      },
    },
    'wildlife-yuhina-bird': {
      filename: 'da-nang-wildlife-yuhina-bird.webp',
      category: 'wildlife',
      defaultPosition: '52% 44%',
      alt: {
        ko: '손짜 반도 나뭇가지 위의 인도차이나관머리새',
        vi: 'Chim khướu mào cổ hung đậu trên cành lộc non tại Sơn Trà',
      },
      credit: {
        photographer: 'Charles J. Sharp',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Indochinese_yuhina_(Staphida_torqueola)_Son_Tra.jpg',
      },
    },
    'wildlife-punchinello-butterfly': {
      filename: 'da-nang-wildlife-punchinello-butterfly.webp',
      category: 'wildlife',
      defaultPosition: '50% 50%',
      alt: {
        ko: '손짜 숲 잎사귀 위에 내려앉은 펀치넬로 나비',
        vi: 'Bướm rừng Punchinello với hoa văn cánh tinh xảo tại Sơn Trà',
      },
      credit: {
        photographer: 'Charles J. Sharp',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Punchinello_(Zemeros_flegyas_allica)_Son_Tra.jpg',
      },
    },
    'flora-ba-na-bellflower': {
      filename: 'da-nang-flora-ba-na-bellflower.webp',
      category: 'flora',
      defaultPosition: '48% 50%',
      alt: {
        ko: '바나–누이쭈아 고산림에 자생하는 붉은 다오쭈옹 꽃',
        vi: 'Hoa Đào Chuông đỏ thắm nở giữa núi rừng Bà Nà – Núi Chúa',
      },
      credit: {
        photographer: 'VŨ HÙNG',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:%C4%90%C3%80O_CHU%C3%94NG_B%C3%80_N%C3%80_-_panoramio.jpg',
      },
    },
    'mountain-hai-van-coast': {
      filename: 'da-nang-mountain-hai-van-coast.webp',
      category: 'mountain',
      defaultPosition: '50% 56%',
      alt: {
        ko: '다낭 만 위로 겹겹이 솟은 하이반 반도 산줄기',
        vi: 'Những chóp núi đèo Hải Vân xếp lớp nhìn từ vịnh Đà Nẵng',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hai_Van_Peninsula_4.jpg',
      },
    },
    'mountain-hai-van-pass': {
      filename: 'da-nang-mountain-hai-van-pass.webp',
      category: 'mountain',
      defaultPosition: '50% 52%',
      alt: {
        ko: '초록 산비탈을 감싸 도는 하이반 해안 곡선도로',
        vi: 'Cung đường chữ S đèo Hải Vân uốn lượn ôm sát triền núi xanh',
      },
      credit: {
        photographer: 'David McKelvey',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_H%E1%BA%A3i_V%C3%A2n_Pass,_Vietnam_(7090608927).jpg',
      },
    },
    'mountain-hai-van-panorama': {
      filename: 'da-nang-mountain-hai-van-panorama.webp',
      category: 'mountain',
      defaultPosition: '50% 46%',
      alt: {
        ko: '하이반 능선 위에서 내려다본 다낭 만과 산맥 파노라마',
        vi: 'Toàn cảnh vịnh Đà Nẵng và núi biển thu gọn từ sườn đèo Hải Vân',
      },
      credit: {
        photographer: 'Steffen Schmitz',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:%C4%90%C3%A0_N%E1%BA%B5ng,_H%E1%BA%A3i_V%C3%A2n_Pass,_2020-01_CN-01.jpg',
      },
    },
    'mountain-hai-van-fog': {
      filename: 'da-nang-mountain-hai-van-fog.webp',
      category: 'mountain',
      defaultPosition: '50% 48%',
      alt: {
        ko: '짙은 안개와 운해가 능선을 넘는 하이반 고개 정상',
        vi: 'Mây sương dày đặc vắt ngang đỉnh đèo Hải Vân',
      },
      credit: {
        photographer: 'Vyacheslav Argenberg',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hai_Van_Pass_in_dense_fog,_Vietnam.jpg',
      },
    },
    'cave-marble-portal': {
      filename: 'da-nang-cave-marble-portal.webp',
      category: 'cave',
      defaultPosition: '50% 48%',
      alt: {
        ko: '열대 나무뿌리가 감싼 오행산 석회암 동굴 입구 아치',
        vi: 'Vòm hang lộ thiên phủ rễ cây cổ thụ tại Ngũ Hành Sơn',
      },
      credit: {
        photographer: 'Raita Futo',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cave_in_The_Marble_Mountains_(45485987762).jpg',
      },
    },
    'cave-huyen-khong-rays': {
      filename: 'da-nang-cave-huyen-khong-rays.webp',
      category: 'cave',
      defaultPosition: '50% 44%',
      alt: {
        ko: '후옌콩 동굴 천장 개구부로 쏟아지는 한낮의 빛기둥',
        vi: 'Cột nắng tự nhiên rọi thẳng xuống lòng Động Huyền Không',
      },
      credit: {
        photographer: 'Vyacheslav Argenberg',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sunlight_Huyen_Khong_Cave.jpg',
      },
    },
    'cave-marble-peaks': {
      filename: 'da-nang-cave-marble-peaks.webp',
      category: 'cave',
      defaultPosition: '50% 50%',
      alt: {
        ko: '해안 평야 위에 우뚝 선 오행산 다섯 석회암 봉우리',
        vi: 'Quần thể năm ngọn núi đá vôi Ngũ Hành Sơn giữa đồng bằng ven biển',
      },
      credit: {
        photographer: 'Kuroczynski',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Da_Nang_Marble_Mountains_2020_IMG_4008.jpg',
      },
    },
    'cave-huyen-khong-wall': {
      filename: 'da-nang-cave-huyen-khong-wall.webp',
      category: 'cave',
      defaultPosition: '50% 46%',
      alt: {
        ko: '세월이 조각한 후옌콩 동굴 내부 석회암 지층과 암벽',
        vi: 'Vách đá vôi và cấu trúc địa chất sâu bên trong Động Huyền Không',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Huyen_Khong_Cave_2.jpg',
      },
    },
    'cave-marble-veins': {
      filename: 'da-nang-cave-marble-veins.webp',
      category: 'cave',
      defaultPosition: '50% 45%',
      alt: {
        ko: '오행산 석회암 암벽의 결 및 열대 나무뿌리 세부',
        vi: 'Đường vân đá Ngũ Hành Sơn và rễ cây cổ bám dọc vách hang',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Huyen_Khong_Cave_1.jpg',
      },
    },
    'cave-huyen-khong-shaft': {
      filename: 'da-nang-cave-huyen-khong-shaft.webp',
      category: 'cave',
      defaultPosition: '50% 45%',
      alt: {
        ko: '어둠 속 바위 바닥까지 내려앉는 후옌콩 동굴 자연 광선',
        vi: 'Tia nắng ban trưa cắt qua vòm đá Động Huyền Không',
      },
      credit: {
        photographer: 'Vyacheslav Argenberg',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sunlight_Huyen_Khong_Cave.jpg',
      },
    },
    'river-cu-de-sunset': {
      filename: 'da-nang-river-cu-de-sunset.webp',
      category: 'river',
      defaultPosition: '50% 56%',
      alt: {
        ko: '황혼과 산능선을 거울처럼 비추는 꾸데강 수면',
        vi: 'Mặt nước sông Cu Đê phẳng lặng soi bóng ráng chiều Tây Bắc',
      },
      credit: {
        photographer: 'Christopher Crouzet',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cu_%C4%90%C3%AA_River,_Da_Nang.jpg',
      },
    },
    'river-han-promenade': {
      filename: 'da-nang-river-han-promenade.webp',
      category: 'river',
      defaultPosition: '50% 54%',
      alt: {
        ko: '도시의 일상과 강바람이 어우러지는 다낭 한강 양안',
        vi: 'Đôi bờ sông Hàn thanh lịch giữa lòng thành phố Đà Nẵng',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Han_River_in_Da_Nang_4.jpg',
      },
    },
    'river-han-vista': {
      filename: 'da-nang-river-han-vista.webp',
      category: 'river',
      defaultPosition: '50% 48%',
      alt: {
        ko: '손짜 반도를 배경으로 펼쳐지는 한강의 개방감 있는 전망',
        vi: 'Bức tranh sông Hàn nối liền dãy núi Sơn Trà xanh thẳm phía xa',
      },
      credit: {
        photographer: 'Gary Todd',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Han_River,_Da_Nang,_Vietnam_(15428173695).jpg',
      },
    },
    'river-thuan-phuoc-estuary': {
      filename: 'da-nang-river-thuan-phuoc-estuary.webp',
      category: 'river',
      defaultPosition: '50% 52%',
      alt: {
        ko: '한강이 다낭 만으로 열리는 투언프억 하구 풍경',
        vi: 'Cửa sông Hàn tại khu vực cầu Thuận Phước hòa mình vào vịnh Đà Nẵng',
      },
      credit: {
        photographer: 'Alexkom000',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024-12-08_Thuan_Phuoc_Bridge_in_Da_Nang.jpg',
      },
    },
    'waterfall-suoi-mo-pool': {
      filename: 'da-nang-waterfall-suoi-mo-pool.webp',
      category: 'waterfall',
      defaultPosition: '50% 52%',
      alt: {
        ko: '호아방 바나 산기슭 수오이머 계곡의 비취빛 천연 소',
        vi: 'Hồ nước xanh ngọc Suối Mơ dưới chân núi Bà Nà, Hòa Vang',
      },
      credit: {
        photographer: 'Thevu69',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Suoi_Mo-Dream_Creek.jpg',
      },
    },
    'waterfall-do-quyen-cascade': {
      filename: 'da-nang-waterfall-do-quyen-cascade.webp',
      category: 'waterfall',
      defaultPosition: '50% 42%',
      alt: {
        ko: '북부 경계 산맥 절벽을 따라 쏟아지는 도꾸옌 폭포',
        vi: 'Thác Đỗ Quyên tung bọt trắng xóa giữa rừng già dãy Bạch Mã giáp ranh',
      },
      credit: {
        photographer: 'Lê Thy',
        license: 'Public domain',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Thacdoquyen.jpg',
      },
    },
    'waterfall-bach-ma-valley': {
      filename: 'da-nang-waterfall-bach-ma-valley.webp',
      category: 'waterfall',
      defaultPosition: '50% 56%',
      alt: {
        ko: '젖은 바위와 원시 식생이 어우러진 북부 상류 숲 계곡',
        vi: 'Thung lũng rừng thượng nguồn với đá phủ rêu và thảm thực vật nguyên sơ',
      },
      credit: {
        photographer: 'Duncan Wright',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bach_Ma_NP2.jpg',
      },
    },
    'waterfall-suoi-mo-closeup': {
      filename: 'da-nang-waterfall-suoi-mo-closeup.webp',
      category: 'waterfall',
      defaultPosition: '50% 50%',
      alt: {
        ko: '바위 틈을 흐르는 비취빛 수오이머 계곡 근접 풍경',
        vi: 'Cận cảnh làn nước ngọc bích Suối Mơ chảy qua bậc đá tự nhiên',
      },
      credit: {
        photographer: 'Thevu69',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Suoi_Mo-Dream_Creek.jpg',
      },
    },

    /* =========================================================================
       ATTRACTIONS — SCREEN 05 · SCENE 01 ABOVE THE CLOUDS (BA NA HILLS · WEB-UX-13)
       ========================================================================= */
    'attraction-bana-cable-car': {
      filename: 'da-nang-attraction-bana-cable-car.webp',
      category: 'attraction',
      defaultPosition: '50% 42%',
      alt: {
        ko: '해 질 녘 다낭 불빛과 산악 능선 위를 오르는 바나힐 케이블카 캐빈',
        vi: 'Cabin cáp treo Bà Nà Hills lướt qua dãy núi và ánh đèn Đà Nẵng lúc hoàng hôn',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cable_Car_at_Sun_World_Ba_Na_Hills_in_the_sunset.jpg',
      },
    },
    'attraction-golden-bridge-clouds': {
      filename: 'da-nang-attraction-golden-bridge-clouds.webp',
      width: 1600,
      height: 1067,
      variants: {
        768: 'da-nang-attraction-golden-bridge-clouds-768w.webp',
        1280: 'da-nang-attraction-golden-bridge-clouds-1280w.webp',
      },
      category: 'attraction',
      defaultPosition: '52% 48%',
      alt: {
        ko: '광활한 운해와 숲 위로 두 거대한 돌손이 황금빛 다리를 받들고 있는 바나힐 골든 브릿지',
        vi: 'Cầu Vàng Bà Nà Hills với đôi bàn tay đá khổng lồ nâng dải cầu uốn lượn giữa biển mây và rừng núi',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Golden_Bridge_above_the_clouds_Ba_Na_Hills_Da_Nang_Vietnam.jpg',
      },
    },
    'attraction-golden-bridge-dawn': {
      filename: 'da-nang-attraction-golden-bridge-dawn.webp',
      category: 'attraction',
      defaultPosition: '52% 48%',
      alt: {
        ko: '여명빛 하늘과 안개 낀 산능선을 배경으로 고요히 펼쳐진 골든 브릿지 전경',
        vi: 'Cầu Vàng Bà Nà Hills trong ráng bình minh ấm áp giữa không gian núi rừng bồng bềnh sương',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Da_Nang_Golden_Bridge,_Sun_World_Ba_Na_Hills.jpg',
      },
    },
    'attraction-golden-bridge-hands': {
      filename: 'da-nang-attraction-golden-bridge-hands.webp',
      category: 'attraction',
      defaultPosition: '54% 46%',
      alt: {
        ko: '이끼와 세월의 질감을 품은 채 골든 브릿지를 떠받치는 거대한 두 손 근접 풍경',
        vi: 'Cận cảnh đôi bàn tay đá rêu phong nâng đỡ dải Cầu Vàng giữa trời mây Bà Nà',
      },
      credit: {
        photographer: '. Ray in Manila',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Golden_Bridge,_Ba_Na_Hills,_Vietnam.jpg',
      },
    },
    'attraction-bana-french-village': {
      filename: 'da-nang-attraction-bana-french-village.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '산안개에 감싸인 바나힐 프렌치 빌리지 고딕 첨탑과 유럽식 광장 전경',
        vi: 'Toàn cảnh Làng Pháp Bà Nà Hills với những tòa tháp đá cổ điển và quảng trường giữa sương mờ',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ba_Na_Hills_French_Village_castle_aerial_view_fog_Da_Nang_Vietnam.jpg',
      },
    },
    'attraction-bana-french-square': {
      filename: 'da-nang-attraction-bana-french-square.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '생드니 대성당과 분수 광장이 어우러진 바나힐 프렌치 빌리지 중심부',
        vi: 'Quảng trường trung tâm Làng Pháp với nhà thờ đá Gothic và đài phun nước rực rỡ',
      },
      credit: {
        photographer: 'Supanut Arunoprayote',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ba_Na_Hills_(I).jpg',
      },
    },
    'attraction-bana-french-spires': {
      filename: 'da-nang-attraction-bana-french-spires.webp',
      category: 'attraction',
      defaultPosition: '52% 40%',
      alt: {
        ko: '석조 아치 너머로 바라본 바나힐 프렌치 빌리지 고딕 성당 첨탑',
        vi: 'Góc nhìn qua khung cửa đá hướng về tháp nhọn nhà thờ Làng Pháp Bà Nà Hills',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ba_Na_Hills_French_Village.jpg',
      },
    },
    'attraction-bana-le-jardin': {
      filename: 'da-nang-attraction-bana-le-jardin.webp',
      category: 'attraction',
      defaultPosition: '50% 54%',
      alt: {
        ko: '유럽식 성곽과 열주 앞에 화사하게 만개한 바나힐 르 자르댕 다무르 튤립 정원',
        vi: 'Vườn hoa Le Jardin D\'Amour Bà Nà Hills rực rỡ sắc tulip trước kiến trúc lâu đài cổ điển',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Vuon-tulip-ba-na-1.jpg',
      },
    },
    'attraction-bana-le-jardin-sculpture': {
      filename: 'da-nang-attraction-bana-le-jardin-sculpture.webp',
      category: 'attraction',
      defaultPosition: '50% 34%',
      alt: {
        ko: '푸른 하늘 아래 꽃으로 장식된 바나힐 르 자르댕 다무르 발레리나 조형물',
        vi: 'Tác phẩm nghệ thuật vũ công kết hoa tươi giữa vườn Le Jardin D\'Amour Bà Nà Hills',
      },
      credit: {
        photographer: '. Ray in Manila',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:The_Ballerina,_Le_Jardin_D%E2%80%99Amour,_Ba_Na_Hills,_Vietnam.jpg',
      },
    },
    'attraction-bana-debay-cellar': {
      filename: 'da-nang-attraction-bana-debay-cellar.webp',
      category: 'attraction',
      defaultPosition: '50% 52%',
      alt: {
        ko: '오래된 석조 벽면과 오크 와인 배럴이 따뜻한 조명을 받는 바나힐 드베이 와인 저장고',
        vi: 'Những thùng gỗ sồi ủ rượu bên tường đá cổ trong không gian ánh sáng ấm của Hầm rượu Debay',
      },
      credit: {
        photographer: 'Phương Huy',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:KDL_B%C3%A0_N%C3%A0,_th3n2021,_H%E1%BA%A7m_r%C6%B0%E1%BB%A3u_vang_Depay_(2).jpg',
      },
    },
    'attraction-bana-debay-vault': {
      filename: 'da-nang-attraction-bana-debay-vault.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '철제 저장고 격자와 오크통이 늘어선 드베이 와인 셀러 내부 공간',
        vi: 'Góc lưu giữ rượu cổ với khung sắt rèn thủ công và thùng gỗ sồi trong Hầm rượu Debay',
      },
      credit: {
        photographer: 'Phương Huy',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:KDL_B%C3%A0_N%C3%A0,_th3n2021,_H%E1%BA%A7m_r%C6%B0%E1%BB%A3u_vang_Depay_(5).jpg',
      },
    },
    'attraction-bana-fantasy-park': {
      filename: 'da-nang-attraction-bana-fantasy-park.webp',
      category: 'attraction',
      defaultPosition: '56% 52%',
      alt: {
        ko: '황금빛 노을 속 산 정상 알파인 코스터 트랙과 판타지 파크 구역 전경',
        vi: 'Khu vui chơi Fantasy Park cùng đường trượt tốc độ uốn lượn trên đỉnh núi Bà Nà trong nắng hoàng hôn',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sun_World_Ba_Na_Hills_aerial_overview_sunset_Da_Nang_Vietnam.jpg',
      },
    },
    'attraction-bana-moon-castle': {
      filename: 'da-nang-attraction-bana-moon-castle.webp',
      category: 'attraction',
      defaultPosition: '54% 48%',
      alt: {
        ko: '보랏빛 황혼 아래 황금빛 조명으로 빛나는 바나힐 문 캐슬(달의 성) 전경',
        vi: 'Lâu đài Mặt Trăng rực sáng ánh vàng giữa hoàng hôn tím trên đỉnh Bà Nà Hills',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lunar_Castle_Moon_Kingdom_aerial_view_dusk_Ba_Na_Hills_Da_Nang_Vietnam.jpg',
      },
    },
    'attraction-bana-moon-mist': {
      filename: 'da-nang-attraction-bana-moon-mist.webp',
      category: 'attraction',
      defaultPosition: '48% 48%',
      alt: {
        ko: '아침 햇살과 구름 바다 위로 솟아오른 바나힐 달의 성 실루엣',
        vi: 'Lâu đài Mặt Trăng ẩn hiện giữa biển mây sớm và ánh nắng vàng trên đỉnh núi Bà Nà',
      },
      credit: {
        photographer: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Fantasy_Park_castle_Ba_Na_Hills_golden_morning_mist_close_up_Da_Nang_Vietnam.jpg',
      },
    },

    /* =========================================================================
       ATTRACTIONS — WEB-UX-13 V3 · DA NANG & CENTRAL VIETNAM COLLECTION
       ========================================================================= */
    'attraction-linh-ung-panorama': {
      filename: 'da-nang-attraction-linh-ung-panorama.webp',
      category: 'attraction',
      defaultPosition: '50% 42%',
      alt: {
        ko: '손짜 반도 산자락을 배경으로 청록색 기와 지붕이 장엄하게 선 다낭 린응사 대웅전',
        vi: 'Chùa Linh Ứng Sơn Trà với mái ngói xanh uốn lượn uy nghiêm trước nền núi rừng bán đảo Sơn Trà',
      },
      credit: {
        photographer: 'Alexkom000',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024-12-07_Linh_Ung_Pagoda_3.jpg',
      },
    },
    'attraction-linh-ung-temple': {
      filename: 'da-nang-attraction-linh-ung-temple.webp',
      category: 'attraction',
      defaultPosition: '50% 44%',
      alt: {
        ko: '용 조각 기둥과 청동 향로가 자리한 손짜 린응사 본당 정면',
        vi: 'Chính điện Chùa Linh Ứng Sơn Trà với đôi trụ rồng chạm khắc tinh xảo và đỉnh trầm cổ kính',
      },
      credit: {
        photographer: 'Alexkom000',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024-12-07_Linh_Ung_Pagoda_4.jpg',
      },
    },
    'attraction-linh-ung-buddha': {
      filename: 'da-nang-attraction-linh-ung-buddha.webp',
      category: 'attraction',
      defaultPosition: '50% 24%',
      alt: {
        ko: '손짜 반도 푸른 숲 위로 바다를 내려다보며 서 있는 순백의 해수관음상',
        vi: 'Tượng Phật Quan Thế Âm trắng uy nghiêm vươn cao giữa rừng xanh bán đảo Sơn Trà',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Lady_Buddha_Da_Nang.jpg',
      },
    },
    'attraction-dragon-bridge-hero': {
      filename: 'da-nang-attraction-dragon-bridge-hero.webp',
      category: 'attraction',
      defaultPosition: '46% 52%',
      alt: {
        ko: '붉게 물든 석양 아래 한강을 가로지르며 황금빛으로 빛나는 다낭 용다리 전경',
        vi: 'Cầu Rồng uốn lượn ánh vàng bắc qua sông Hàn trong ráng hoàng hôn rực rỡ tại Đà Nẵng',
      },
      credit: {
        photographer: 'Quangpraha',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Da_Nang,_Vietnam.jpg',
      },
    },
    'attraction-dragon-bridge-span': {
      filename: 'da-nang-attraction-dragon-bridge-span.webp',
      category: 'attraction',
      defaultPosition: '50% 50%',
      alt: {
        ko: '한강 위로 우아한 곡선 아치를 그리는 다낭 용다리 주경간',
        vi: 'Nhịp vòm cong đặc trưng của Cầu Rồng phản chiếu xuống mặt nước sông Hàn Đà Nẵng',
      },
      credit: {
        photographer: 'P. Hughes',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Da_Nang_-_Dragon_Bridge.jpg',
      },
    },
    'attraction-marble-pagoda': {
      filename: 'da-nang-attraction-marble-pagoda.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '오행산 투이선 석회암 봉우리 품에 안긴 고즈넉한 불교 사찰 전각',
        vi: 'Quần thể chùa cổ mái ngói âm dương nép mình giữa vách đá vôi xanh thẳm trên ngọn Thủy Sơn, Ngũ Hành Sơn',
      },
      credit: {
        photographer: 'Chainwit.',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Buddhist_temple_complex_on_the_Thuy_Son,_Da_Nang_Marble_Mountains_(2024)_-_img_01.jpg',
      },
    },
    'attraction-marble-sanctuary': {
      filename: 'da-nang-attraction-marble-sanctuary.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '오행산 산중 사원의 고풍스러운 기와 지붕과 돌계단 경내',
        vi: 'Kiến trúc đền chùa cổ kính và lối đá dẫn vào không gian tâm linh tại Ngũ Hành Sơn',
      },
      credit: {
        photographer: 'Chainwit.',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Buddhist_temple_complex_on_the_Thuy_Son,_Da_Nang_Marble_Mountains_(2024)_-_img_02.jpg',
      },
    },
    'attraction-hoi-an-bridge': {
      filename: 'da-nang-attraction-hoi-an-bridge.webp',
      category: 'attraction',
      defaultPosition: '50% 50%',
      alt: {
        ko: '호이안 올드타운의 상징인 목조 지붕 다리 내원교(쭈어꺼우)',
        vi: 'Chùa Cầu cổ kính với mái ngói âm dương soi bóng giữa trung tâm Phố cổ Hội An',
      },
      credit: {
        photographer: 'Steffen Schmitz',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:H%E1%BB%99i_An,_Ch%C3%B9a_C%E1%BA%A7u,_2020-01_CN-01.jpg',
      },
    },
    'attraction-hoi-an-street': {
      filename: 'da-nang-attraction-hoi-an-street.webp',
      category: 'attraction',
      defaultPosition: '50% 50%',
      alt: {
        ko: '노란 회벽과 실크 등불이 이어지는 호이안 올드타운의 고풍스러운 거리',
        vi: 'Những dãy nhà tường vàng và dây đèn lụa dọc con phố cổ bình yên tại Hội An',
      },
      credit: {
        photographer: 'lumoplank',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hoi_An_-_HoiAn1441.jpg',
      },
    },
    'attraction-hue-palace': {
      filename: 'da-nang-attraction-hue-palace.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '황금 기와와 붉은 목조 기둥이 어우러진 후에 황성 궁궐 건축',
        vi: 'Kiến trúc cung đình mái ngói lưu ly uy nghiêm bên trong Hoàng thành Cố đô Huế',
      },
      credit: {
        photographer: 'CEphoto, Uwe Aranas',
        license: 'CC BY-SA 3.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hue_Vietnam_Citadel-of-Hu%E1%BA%BF-06.jpg',
      },
    },
    'attraction-love-bridge': {
      filename: 'da-nang-attraction-love-bridge.webp',
      category: 'attraction',
      defaultPosition: '50% 44%',
      alt: {
        ko: '한강 수변 사랑의 부두 곁에 우뚝 선 다낭의 상징 잉어용 동상',
        vi: 'Tượng Cá Chép Hóa Rồng bên Cầu Tình Yêu hướng ra dòng sông Hàn thơ mộng',
      },
      credit: {
        photographer: 'Supanut Arunoprayote',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Dragon_Carp,_Da_Nang_05.19.jpg',
      },
    },
    'attraction-cathedral-pink': {
      filename: 'da-nang-attraction-cathedral-pink.webp',
      category: 'attraction',
      defaultPosition: '50% 34%',
      alt: {
        ko: '파스텔 핑크빛 고딕 첨탑이 돋보이는 다낭 대성당(수탉 성당)',
        vi: 'Nhà thờ Chính Tòa Đà Nẵng nổi bật với kiến trúc Gothic sắc hồng thanh lịch giữa trung tâm thành phố',
      },
      credit: {
        photographer: 'Suicasmo',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Da_Nang_Cathedral_20190919.jpg',
      },
    },
    'attraction-cham-museum': {
      filename: 'da-nang-attraction-cham-museum.webp',
      category: 'attraction',
      defaultPosition: '50% 42%',
      alt: {
        ko: '다낭 참 조각 박물관에 소장된 고대 참파 왕국의 사암 부조 조각 예술품',
        vi: 'Tác phẩm điêu khắc sa thạch tinh xảo của vương quốc Chămpa trưng bày tại Bảo tàng Điêu khắc Chăm Đà Nẵng',
      },
      credit: {
        photographer: 'Ms Sarah Welch',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:0040323_Durga_Mahisasuramardini,_Cham_Hindu_goddess_artwork,_Museum_of_Cham_Sculpture,_Da_Nang_Vietnam.jpg',
      },
    },
    'attraction-nui-than-tai': {
      filename: 'da-nang-attraction-nui-than-tai.webp',
      category: 'attraction',
      defaultPosition: '50% 50%',
      alt: {
        ko: '푸른 산림 계곡 사이에 조성된 다낭 누이탄타이 온천 공원 전경',
        vi: 'Không gian xanh mát giữa thung lũng núi rừng tại Công viên suối khoáng nóng Núi Thần Tài',
      },
      credit: {
        photographer: 'Linhvvn',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:CVKSN_N%C3%BAi_Th%E1%BA%A7n_T%C3%A0i.jpg',
      },
    },
    'attraction-vinwonders-nam-hoi-an': {
      filename: 'da-nang-attraction-vinwonders-nam-hoi-an.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '동서양 건축 테마와 수로 경관이 어우러진 빈원더스 남호이안 교차 항구 전경',
        vi: 'Không gian giao thoa kiến trúc và bến cảng văn hóa rực rỡ tại VinWonders Nam Hội An',
      },
      credit: {
        photographer: 'Martin Lewison',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Vinpearl_Nam_Hoi_An_(49357445853).jpg',
      },
    },
    'attraction-han-market': {
      filename: 'da-nang-attraction-han-market.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '다낭 도심의 활기찬 일상을 담고 있는 전통 재래시장 한시장 외관',
        vi: 'Chợ Hàn nhộn nhịp mang đậm nhịp sống thương mại truyền thống giữa trung tâm Đà Nẵng',
      },
      credit: {
        photographer: 'Daderot',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Han_Market_-_Da_Nang,_Vietnam_-_DSC02375.JPG',
      },
    },
    'attraction-con-market': {
      filename: 'da-nang-attraction-con-market.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '다낭 현지인들의 식문화와 생생한 일상이 살아 숨 쉬는 꼰시장 전경',
        vi: 'Không khí giao thương sôi động và đời sống bản địa chân thực tại Chợ Cồn Đà Nẵng',
      },
      credit: {
        photographer: 'Christophe95',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Con_Market_1.jpg',
      },
    },
    'attraction-bay-mau-coconut': {
      filename: 'da-nang-attraction-bay-mau-coconut.webp',
      category: 'attraction',
      defaultPosition: '50% 54%',
      alt: {
        ko: '울창한 니파 야자수 수로 사이를 미끄러지듯 나아가는 바이머우 코코넛 숲 바구니배',
        vi: 'Thuyền thúng nhẹ lướt giữa những rặng dừa nước xanh mướt tại Rừng dừa Bảy Mẫu',
      },
      credit: {
        photographer: 'Chester Ho',
        license: 'CC0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Basket_Boat_and_the_Bamboo_forest_(Unsplash).jpg',
      },
    },
    'attraction-my-son-temple': {
      filename: 'da-nang-attraction-my-son-temple.webp',
      category: 'attraction',
      defaultPosition: '50% 48%',
      alt: {
        ko: '푸른 산악 계곡 속에 고대 참파 문명의 흔적을 간직한 미선 유적지 붉은 벽돌 사원',
        vi: 'Tháp gạch đỏ cổ kính mang dấu ấn nghệ thuật Chămpa giữa thung lũng Thánh địa Mỹ Sơn',
      },
      credit: {
        photographer: 'Chainwit.',
        license: 'CC BY 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:2024_-_M%E1%BB%B9_S%C6%A1n_Sanctuary_Temple_E7_-_img_01.jpg',
      },
    },
    'attraction-cu-lao-cham': {
      filename: 'da-nang-attraction-cu-lao-cham.webp',
      category: 'attraction',
      defaultPosition: '50% 52%',
      alt: {
        ko: '맑은 에메랄드빛 바다와 초록 섬 능선이 펼쳐진 꾸라오참 해양 보호구역',
        vi: 'Làn nước xanh ngọc trong vắt và triền đảo nguyên sơ tại Khu dự trữ sinh quyển Cù Lao Chàm',
      },
      credit: {
        photographer: 'Kok Leng Yeo',
        license: 'CC BY 2.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Cu_Lao_Cham_Marine_Park,_Vietnam.jpg',
      },
    },
    'attraction-lang-co-bay': {
      filename: 'da-nang-attraction-lang-co-bay.webp',
      category: 'attraction',
      defaultPosition: '50% 52%',
      alt: {
        ko: '하이반 고개 너머 잔잔한 석호와 백사장이 곡선을 이루는 랑꼬 만 파노라마',
        vi: 'Vịnh Lăng Cô yên bình với dải cát trắng mịn uốn quanh đầm Lập An dưới chân đèo Hải Vân',
      },
      credit: {
        photographer: 'Steffen Schmitz',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:L%C4%83ng_C%C3%B4,_H%E1%BA%A3i_V%C3%A2n_Pass,_2020-01_CN-01.jpg',
      },
    },
    'attraction-mikazuki-waterpark': {
      filename: 'da-nang-attraction-mikazuki-waterpark.webp',
      category: 'attraction',
      defaultPosition: '50% 58%',
      aiArtwork: true,
      alt: {
        ko: '유리 돔 천장 아래 투명한 에메랄드빛 파도풀과 워터 슬라이드가 어우러진 미카즈키 워터파크 365',
        vi: 'Không gian hồ tạo sóng trong xanh và đường trượt nước dưới mái vòm kính tại Mikazuki Water Park Đà Nẵng',
      },
      credit: {
        photographer: 'Super EZ Tour Editorial (AI-assisted visualization)',
        license: 'Project Editorial Asset',
      },
    },
    'attraction-mikazuki-onsen': {
      filename: 'da-nang-attraction-mikazuki-onsen.webp',
      category: 'attraction',
      defaultPosition: '50% 52%',
      aiArtwork: true,
      alt: {
        ko: '다낭 만 수평선을 바라보며 온천욕을 즐기는 미카즈키 일본식 노천 미네랄 온센 테라스',
        vi: 'Hồ khoáng nóng Onsen phong cách Nhật Bản nhìn ra vịnh Đà Nẵng trong nắng chiều tại Mikazuki',
      },
      credit: {
        photographer: 'Super EZ Tour Editorial (AI-assisted visualization)',
        license: 'Project Editorial Asset',
      },
    },
    'culinary-mi-quang': {
      filename: 'da-nang-culinary-mi-quang.webp',
      category: 'culinary',
      defaultPosition: '50% 52%',
      alt: {
        ko: '참깨 라이스페이퍼와 신선한 허브, 고소한 땅콩 고명이 어우러진 다낭 정통 미꽝 국수',
        vi: 'Tô Mì Quảng Đà Nẵng đậm đà ăn kèm bánh tráng nướng giòn, đậu phộng rang và rau sống Trà Quế',
      },
      credit: {
        photographer: 'Christopher Crouzet',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:M%C3%AC_Qu%E1%BA%A3ng%2C_Da_Nang%2C_Vietnam.jpg',
      },
    },
    'culinary-mi-quang-detail': {
      filename: 'da-nang-culinary-mi-quang-detail.webp',
      category: 'culinary',
      defaultPosition: '50% 50%',
      alt: {
        ko: '새우와 땅콩, 진한 특제 육수가 담긴 다낭 미꽝 근접 화보',
        vi: 'Cận cảnh tô Mì Quảng truyền thống Đà Nẵng với tôm thịt, đậu phộng và bánh tráng',
      },
      credit: {
        photographer: 'Jpatokal',
        license: 'CC BY-SA 4.0',
        sourceUrl: 'https://commons.wikimedia.org/wiki/File:Mi_Quang_1A_Danang.jpg',
      },
    },
    'culinary-banh-trang-thit-heo': {
      filename: 'da-nang-culinary-banh-trang-thit-heo.webp',
      category: 'culinary',
      defaultPosition: '50% 50%',
      aiArtwork: true,
      alt: {
        ko: '양끝 껍질 수육과 다이록 라이스페이퍼, 신선한 허브, 맘넴 소스가 어우러진 다낭 전통 쌈 요리',
        vi: 'Bánh tráng cuốn thịt heo hai đầu da Đại Lộc ăn kèm rau sống Trà Quế và mắm nêm đậm đà',
      },
      credit: {
        photographer: 'Super EZ Tour Editorial (AI-assisted visualization)',
        license: 'Project Editorial Asset',
      },
    },
    'culinary-seafood-feast': {
      filename: 'da-nang-culinary-seafood-feast.webp',
      category: 'culinary',
      defaultPosition: '50% 50%',
      alt: {
        ko: '동해 앞바다에서 당일 조업한 신선한 해산물 만찬',
        vi: 'Đại tiệc hải sản tươi sống đánh bắt trong ngày bên bờ biển Mỹ Khê Đà Nẵng',
      },
      credit: {
        photographer: 'Unsplash Editorial Collection (recovered existing asset)',
        license: 'Unsplash License',
        sourceUrl: 'https://images.unsplash.com/photo-1565680018434-b513d5e5fd47',
      },
    },
    'culinary-bun-cha-ca': {
      filename: 'da-nang-culinary-bun-cha-ca.webp',
      category: 'culinary',
      defaultPosition: '50% 50%',
      aiArtwork: true,
      alt: {
        ko: '단호박과 토마토 육수에 황금빛 수제 삼치 어묵을 올린 다낭 정통 분짜까',
        vi: 'Tô Bún Chả Cá Đà Nẵng với nước dùng bí đỏ cà chua thanh ngọt và chả cá thu chiên vàng',
      },
      credit: {
        photographer: 'Super EZ Tour Editorial (AI-assisted visualization)',
        license: 'Project Editorial Asset',
      },
    },
    'culinary-banh-xeo-nem-lui': {
      filename: 'da-nang-culinary-banh-xeo-nem-lui.webp',
      category: 'culinary',
      defaultPosition: '50% 50%',
      aiArtwork: true,
      alt: {
        ko: '바삭한 황금빛 반쎄오와 레몬그라스 숯불 넴루이, 신선한 허브·라이스페이퍼, 특제 땅콩 소스가 어우러진 중부 베트남 미식',
        vi: 'Bánh xèo miền Trung vàng giòn, nem lụi nướng thơm lừng cùng rau sống, bánh tráng và chén nước chấm đậm đà',
      },
      credit: {
        photographer: 'Super EZ Tour Editorial (AI-assisted visualization)',
        license: 'Project Editorial Asset',
      },
    },
    'culinary-banh-xeo-detail': {
      filename: 'da-nang-culinary-banh-xeo-detail.webp',
      category: 'culinary',
      defaultPosition: '50% 50%',
      aiArtwork: true,
      alt: {
        ko: '황금빛 바삭한 반쎄오 껍질과 숯불에 구워낸 넴루이 근접 화보',
        vi: 'Cận cảnh lớp vỏ bánh xèo miền Trung giòn rụm và nem lụi nướng thơm nồng trên đĩa gốm thủ công',
      },
      credit: {
        photographer: 'Super EZ Tour Editorial (AI-assisted visualization)',
        license: 'Project Editorial Asset',
      },
    },
    /* =========================================================================
       SIGNATURE TRAVEL JOURNAL (WEB-UX-26 — AI Illustration Demo Set)
       Marked `aiArtwork: true`; requires PO media approval / real-photo replacement before production publish.
       ========================================================================= */
    'journal-coast': {
      filename: 'da-nang-journal-coast-ai.webp',
      category: 'journal',
      defaultPosition: '50% 44%',
      aiArtwork: true,
      alt: {
        ko: '다낭 해안선과 미케 비치 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa bờ biển Đà Nẵng và Mỹ Khê (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
    'journal-ba-na': {
      filename: 'da-nang-journal-ba-na-ai.webp',
      category: 'journal',
      defaultPosition: '50% 46%',
      aiArtwork: true,
      alt: {
        ko: '바나힐과 골든브릿지 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa Bà Nà Hills và Cầu Vàng (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
    'journal-food': {
      filename: 'da-nang-journal-food-ai.webp',
      category: 'journal',
      defaultPosition: '50% 50%',
      aiArtwork: true,
      alt: {
        ko: '다낭 미식 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa ẩm thực Đà Nẵng (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
    'journal-resort': {
      filename: 'da-nang-journal-resort-ai.webp',
      category: 'journal',
      defaultPosition: '50% 50%',
      aiArtwork: true,
      alt: {
        ko: '다낭 리조트 휴양 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa khu nghỉ dưỡng ven biển Đà Nẵng (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
    'journal-golf': {
      filename: 'da-nang-journal-golf-ai.webp',
      category: 'journal',
      defaultPosition: '50% 48%',
      aiArtwork: true,
      alt: {
        ko: '다낭 골프 코스 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa sân golf Đà Nẵng (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
    'journal-hoi-an': {
      filename: 'da-nang-journal-hoi-an-ai.webp',
      category: 'journal',
      defaultPosition: '50% 46%',
      aiArtwork: true,
      alt: {
        ko: '호이안 올드타운 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa phố cổ Hội An (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
    'journal-culture': {
      filename: 'da-nang-journal-culture-ai.webp',
      category: 'journal',
      defaultPosition: '50% 48%',
      aiArtwork: true,
      alt: {
        ko: '다낭 문화와 유산 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa văn hóa và di sản Đà Nẵng (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
    'journal-transport': {
      filename: 'da-nang-journal-transport-ai.webp',
      category: 'journal',
      defaultPosition: '50% 50%',
      aiArtwork: true,
      alt: {
        ko: '다낭 이동과 여행 팁 일러스트 (AI 예시 이미지)',
        vi: 'Minh họa di chuyển và kinh nghiệm du lịch Đà Nẵng (Ảnh minh họa AI)',
      },
      credit: {
        photographer: 'AI Illustration · WEB-UX-26 Demo Reference (Not documentary photo)',
        license: 'Internal Draft Preview Only',
      },
    },
  },
});

export function getDaNangMedia(id, overrides) {
  return getDestinationMedia(DA_NANG_MEDIA_REGISTRY, id, overrides);
}

export function getDaNangMediaSrc(id) {
  return getDestinationMediaSrc(DA_NANG_MEDIA_REGISTRY, id);
}

export function getDaNangMediaCredit(id) {
  return getDestinationMediaCredit(DA_NANG_MEDIA_REGISTRY, id);
}

export function listDaNangMediaByCategory(category) {
  return listDestinationMediaByCategory(DA_NANG_MEDIA_REGISTRY, category);
}

export default DA_NANG_MEDIA_REGISTRY;
