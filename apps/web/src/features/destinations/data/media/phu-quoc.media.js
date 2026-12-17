/**
 * Super EZ Tour — WEB-ASSET-01 / WEB-PQ-01 V2 · Centralized Phu Quoc Media Registry
 *
 * Single source of truth for all Phu Quoc static assets stored in ONE flat folder:
 *   `/assets/destinations/phu-quoc/phu-quoc-{category}-{subject}-{variant}.webp`
 *
 * Governance:
 * - Zero screen-based subfolders.
 * - Zero duplicate physical assets.
 * - AI editorial concept layers (`living-*`) are explicitly flagged (`aiArtwork: true`) and never
 *   presented as documentary field photography.
 * - Documentary field photographs (`postcard-*`) carry full author + CC BY-SA 4.0 attribution.
 */

import {
  createDestinationMediaRegistry,
  getDestinationMedia,
  getDestinationMediaCredit,
  getDestinationMediaSrc,
  listDestinationMediaByCategory,
} from './destinationMediaRegistry.js';

export const PHU_QUOC_MEDIA_BASE_PATH = '/assets/destinations/phu-quoc/';

const AI_LIVING_ISLAND_CREDIT = Object.freeze({
  author: 'Super EZ Tour Editorial Art (AI)',
  license: 'Editorial AI Visual',
  isAiReconstructed: true,
  note: 'Cohesive multi-layer editorial visual for SC01 PA5 The Living Island — not documentary photography.',
});

export const PHU_QUOC_MEDIA_REGISTRY = createDestinationMediaRegistry({
  destinationId: 'phu-quoc',
  basePath: PHU_QUOC_MEDIA_BASE_PATH,
  entries: {
    'living-beach-panorama': {
      filename: 'phu-quoc-living-beach-panorama.webp',
      variants: {
        768: 'phu-quoc-living-beach-panorama-768w.webp',
        1280: 'phu-quoc-living-beach-panorama-1280w.webp',
      },
      width: 1344,
      height: 756,
      category: 'living',
      alt: {
        ko: '맑은 햇살 아래 에메랄드빛 파도와 고운 백사장, 야자수가 펼쳐진 푸꾸옥 해변 파노라마',
        vi: 'Toàn cảnh bãi biển nhiệt đới Phú Quốc dưới nắng trong với làn nước xanh ngọc, cát trắng mịn và hàng dừa',
      },
      defaultPosition: '50% 52%',
      credit: AI_LIVING_ISLAND_CREDIT,
      aiArtwork: true,
    },
    'living-island-panorama': {
      filename: 'phu-quoc-living-island-panorama.webp',
      variants: {
        768: 'phu-quoc-living-island-panorama-768w.webp',
        1280: 'phu-quoc-living-island-panorama-1280w.webp',
      },
      width: 1344,
      height: 756,
      category: 'living',
      alt: {
        ko: '짙푸른 열대 능선과 쌍둥이 백사장 만, 투명한 옥빛 산호 바다가 어우러진 푸꾸옥 진주 섬 전경',
        vi: 'Panorama đảo ngọc Phú Quốc từ trên cao với dãy núi rừng xanh thẫm, vịnh cát trắng và vùng biển san hô xanh ngọc',
      },
      defaultPosition: '50% 48%',
      credit: AI_LIVING_ISLAND_CREDIT,
      aiArtwork: true,
    },
    'living-island-ridge-mask': {
      filename: 'phu-quoc-living-island-ridge-mask.webp',
      width: 1344,
      height: 756,
      category: 'living',
      alt: {
        ko: '푸꾸옥 진주 섬 열대 산등성이 깊이 마스크 레이어',
        vi: 'Lớp mặt nạ chiều sâu dãy núi xanh đảo ngọc Phú Quốc cho hiệu ứng chữ ẩn sau cảnh quan',
      },
      defaultPosition: '50% 48%',
      credit: AI_LIVING_ISLAND_CREDIT,
      aiArtwork: true,
    },
    'living-distant-islands': {
      filename: 'phu-quoc-living-distant-islands.webp',
      width: 1344,
      height: 167,
      category: 'living',
      alt: {
        ko: '수평선 너머 맑은 해무 사이로 모습을 드러내는 푸꾸옥 먼 섬들의 실루엣',
        vi: 'Các hòn đảo xa mờ sương nắng nơi đường chân trời vịnh biển Phú Quốc',
      },
      defaultPosition: '50% 50%',
      credit: AI_LIVING_ISLAND_CREDIT,
      aiArtwork: true,
    },
    'living-palm-left': {
      filename: 'phu-quoc-living-palm-left.webp',
      width: 550,
      height: 619,
      category: 'living',
      alt: {
        ko: '햇살을 머금고 바람에 흔들리는 왼쪽 전경 야자수 잎 레이어',
        vi: 'Tán lá dừa nhiệt đới tiền cảnh bên trái đung đưa trong nắng biển Phú Quốc',
      },
      defaultPosition: '0% 100%',
      credit: AI_LIVING_ISLAND_CREDIT,
      aiArtwork: true,
    },
    'living-palm-right': {
      filename: 'phu-quoc-living-palm-right.webp',
      width: 509,
      height: 619,
      category: 'living',
      alt: {
        ko: '바닷바람을 따라 부드럽게 열리는 오른쪽 전경 야자수 잎 레이어',
        vi: 'Tán lá dừa nhiệt đới tiền cảnh bên phải mở ra hướng biển Phú Quốc',
      },
      defaultPosition: '100% 100%',
      credit: AI_LIVING_ISLAND_CREDIT,
      aiArtwork: true,
    },
    'living-palm-canopy': {
      filename: 'phu-quoc-living-palm-canopy.webp',
      width: 1280,
      height: 384,
      category: 'living',
      alt: {
        ko: '푸른 하늘과 해변 위로 드리운 상단 열대 야자수 잎 아치 레이어',
        vi: 'Vòm lá dừa nhiệt đới phía trên lọc nắng tự nhiên mở ra bờ biển Phú Quốc',
      },
      defaultPosition: '50% 0%',
      credit: AI_LIVING_ISLAND_CREDIT,
      aiArtwork: true,
    },
    'postcard-pearl-nature': {
      filename: 'phu-quoc-postcard-pearl-nature.webp',
      variants: {
        768: 'phu-quoc-postcard-pearl-nature-768w.webp',
        1280: 'phu-quoc-postcard-pearl-nature-1280w.webp',
      },
      width: 1440,
      height: 810,
      category: 'postcard',
      alt: {
        ko: '투명한 옥빛 파도와 고운 백사장, 푸른 열대 산등성이가 어우러진 푸꾸옥 바이사오 자연 전경',
        vi: 'Làn nước xanh ngọc, bờ cát trắng mịn và dãy đồi rừng xanh tại Bãi Sao, đảo ngọc Phú Quốc',
      },
      defaultPosition: '50% 50%',
      credit: {
        author: 'Trantuonglam',
        license: 'CC BY-SA 4.0',
        source: 'Wikimedia Commons · Bai-sao-phu-quoc-tuonglamphotos.jpg',
        isAiReconstructed: false,
      },
      aiArtwork: false,
    },
    'postcard-island-rhythm': {
      filename: 'phu-quoc-postcard-island-rhythm.webp',
      variants: {
        768: 'phu-quoc-postcard-island-rhythm-768w.webp',
        1280: 'phu-quoc-postcard-island-rhythm-1280w.webp',
      },
      width: 1440,
      height: 810,
      category: 'postcard',
      alt: {
        ko: '맑은 에메랄드빛 만 위에 전통 어선들이 평화롭게 정박해 있는 푸꾸옥 안토이 어항 풍경',
        vi: 'Những con thuyền gỗ sắc màu neo đậu bình yên trên làn nước xanh ngọc tại cảng cá An Thới, Phú Quốc',
      },
      defaultPosition: '50% 52%',
      credit: {
        author: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        source: 'Wikimedia Commons · An Thoi fishing harbour Sunset Town Sun World Phu Quoc Vietnam.jpg',
        isAiReconstructed: false,
      },
      aiArtwork: false,
    },
    'postcard-slow-living': {
      filename: 'phu-quoc-postcard-slow-living.webp',
      variants: {
        768: 'phu-quoc-postcard-slow-living-768w.webp',
        1280: 'phu-quoc-postcard-slow-living-1280w.webp',
      },
      width: 1440,
      height: 810,
      category: 'postcard',
      alt: {
        ko: '야자수 정원과 프라이빗 해변, 잔잔한 라군 바다가 맞닿은 푸꾸옥 바이켐 열대 휴양 공간',
        vi: 'Không gian nghỉ dưỡng ven biển nhiệt đới giữa vườn dừa xanh và làn nước ngọc tại Bãi Kem, Phú Quốc',
      },
      defaultPosition: '50% 50%',
      credit: {
        author: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        source: 'Wikimedia Commons · Jw-marriott-phu-quoc-bai-kem.jpg',
        isAiReconstructed: false,
      },
      aiArtwork: false,
    },
    'postcard-golden-moments': {
      filename: 'phu-quoc-postcard-golden-moments.webp',
      variants: {
        768: 'phu-quoc-postcard-golden-moments-768w.webp',
        1280: 'phu-quoc-postcard-golden-moments-1280w.webp',
      },
      width: 1440,
      height: 810,
      category: 'postcard',
      alt: {
        ko: '황금빛 석양이 바다 위 돛단배와 잔잔한 물결 위로 부드럽게 번지는 푸꾸옥의 일몰 순간',
        vi: 'Ánh hoàng hôn vàng dịu trải dài trên mặt biển và cánh buồm yên ả tại vùng biển Phú Quốc',
      },
      defaultPosition: '50% 45%',
      credit: {
        author: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        source: 'Wikimedia Commons · Kiss Bridge at sunset Phu Quoc Island Vietnam.jpg',
        isAiReconstructed: false,
      },
      aiArtwork: false,
    },
    'climate-coral-reef': {
      filename: 'phu-quoc-climate-coral-reef.webp',
      variants: {
        768: 'phu-quoc-climate-coral-reef-768w.webp',
      },
      width: 1280,
      height: 720,
      category: 'climate',
      alt: {
        ko: '투명한 열대 바다 아래 형형색색 산호초와 열대어가 어우러진 스노클링 풍경',
        vi: 'Rạn san hô rực rỡ cùng đàn cá nhiệt đới dưới làn nước trong vắt cho trải nghiệm lặn ngắm san hô',
      },
      defaultPosition: '50% 46%',
      credit: {
        author: 'U.S. Fish and Wildlife Service / NOAA Archive',
        license: 'Public Domain',
        source: 'Wikimedia Commons · Colorful underwater landscape of a coral reef.jpg',
        isAiReconstructed: false,
      },
      aiArtwork: false,
    },
    'climate-family-lagoon': {
      filename: 'phu-quoc-climate-family-lagoon.webp',
      variants: {
        768: 'phu-quoc-climate-family-lagoon-768w.webp',
      },
      width: 1280,
      height: 720,
      category: 'climate',
      alt: {
        ko: '고운 백사장과 야자수 그늘, 투명한 얕은 라군 바다가 펼쳐진 푸꾸옥 바이켐 가족 해변',
        vi: 'Bờ cát trắng mịn, bóng dừa xanh và làn nước nông trong xanh tại Bãi Kem Phú Quốc dành cho gia đình',
      },
      defaultPosition: '50% 50%',
      credit: {
        author: 'Vivu Vietnam',
        license: 'CC BY-SA 4.0',
        source: 'Wikimedia Commons · Kem Beach aerial view Phu Quoc Island Vietnam.jpg',
        isAiReconstructed: false,
      },
      aiArtwork: false,
    },
  },
});

export function getPhuQuocMedia(id, overrides = null) {
  return getDestinationMedia(PHU_QUOC_MEDIA_REGISTRY, id, overrides);
}

export function getPhuQuocMediaSrc(id) {
  return getDestinationMediaSrc(PHU_QUOC_MEDIA_REGISTRY, id);
}

export function getPhuQuocMediaCredit(id) {
  return getDestinationMediaCredit(PHU_QUOC_MEDIA_REGISTRY, id);
}

export function listPhuQuocMediaByCategory(category) {
  return listDestinationMediaByCategory(PHU_QUOC_MEDIA_REGISTRY, category);
}

export default PHU_QUOC_MEDIA_REGISTRY;
