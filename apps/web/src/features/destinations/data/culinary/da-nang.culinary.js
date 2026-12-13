/**
 * Super EZ Tour — WEB-UX-14 · Screen 06 Culinary Presentation Adapter
 *
 * Strictly recovers and preserves 100% of existing culinary data from
 * `destination.culinary` (`da-nang.config.js` + `locales/destinations/da-nang/vi.json`):
 *   - Same 5 dish IDs, names, categories, slogans, descriptions, highlights, spots, flavorNotes.
 *   - Zero invented dishes, zero erased fields, zero altered culinary facts.
 *   - Resolves verified local WebP imagery from `da-nang.media.js` with fallback to original `dish.image`.
 *   - Provides presentation metadata (overhead feast placement, per-dish palette,
 *     bespoke visual effect variant, radial SVG ingredient leader coordinates, magazine span)
 *     shared across Scene 01, Scene 02, Scene 03 and Shared Culinary Quick View.
 */

import { getDaNangMedia } from '../media/da-nang.media';

export const DISH_PRESENTATION_META = Object.freeze({
  'mi-quang': {
    mediaId: 'culinary-mi-quang',
    galleryMediaIds: ['culinary-mi-quang', 'culinary-mi-quang-detail'],
    effectVariant: 'rising-steam',
    tone: 'light',
    surfaceBg: '#F9F4E8',
    accentColor: '#B53324',
    accentSoft: 'rgba(181, 51, 36, 0.12)',
    layoutSpan: 'panorama',
    overhead: { x: 50, y: 53, scale: 1.08, rot: -2, enterStart: 0.08 },
    anchors: [
      { ax: 44, ay: 34, lx: 16, ly: 18, align: 'left' },
      { ax: 64, ay: 40, lx: 84, ly: 20, align: 'right' },
      { ax: 32, ay: 64, lx: 15, ly: 78, align: 'left' },
      { ax: 66, ay: 68, lx: 84, ly: 79, align: 'right' },
    ],
  },
  'banh-trang-thit-heo': {
    mediaId: 'culinary-banh-trang-thit-heo',
    galleryMediaIds: ['culinary-banh-trang-thit-heo'],
    effectVariant: 'ingredient-assembly',
    tone: 'light',
    surfaceBg: '#F3F6EE',
    accentColor: '#2E6B47',
    accentSoft: 'rgba(46, 107, 71, 0.12)',
    layoutSpan: 'wide',
    overhead: { x: 19, y: 31, scale: 0.86, rot: -6, enterStart: 0.2 },
    anchors: [
      { ax: 36, ay: 42, lx: 15, ly: 20, align: 'left' },
      { ax: 66, ay: 34, lx: 84, ly: 18, align: 'right' },
      { ax: 38, ay: 70, lx: 16, ly: 80, align: 'left' },
      { ax: 68, ay: 66, lx: 84, ly: 78, align: 'right' },
    ],
  },
  'hai-san-tuoi': {
    mediaId: 'culinary-seafood-feast',
    galleryMediaIds: ['culinary-seafood-feast', 'beach-my-khe-morning'],
    effectVariant: 'macro-texture',
    tone: 'dark',
    surfaceBg: '#0A1C33',
    accentColor: '#E2BE74',
    accentSoft: 'rgba(226, 190, 116, 0.16)',
    layoutSpan: 'wide',
    overhead: { x: 81, y: 31, scale: 0.88, rot: 5, enterStart: 0.32 },
    anchors: [
      { ax: 40, ay: 36, lx: 16, ly: 19, align: 'left' },
      { ax: 64, ay: 38, lx: 84, ly: 20, align: 'right' },
      { ax: 36, ay: 68, lx: 15, ly: 79, align: 'left' },
      { ax: 64, ay: 66, lx: 84, ly: 80, align: 'right' },
    ],
  },
  'bun-cha-ca': {
    mediaId: 'culinary-bun-cha-ca',
    galleryMediaIds: ['culinary-bun-cha-ca'],
    effectVariant: 'broth-ripple',
    tone: 'light',
    surfaceBg: '#FAF4E8',
    accentColor: '#B5631E',
    accentSoft: 'rgba(181, 99, 30, 0.13)',
    layoutSpan: 'tall',
    overhead: { x: 21, y: 76, scale: 0.86, rot: 5, enterStart: 0.44 },
    anchors: [
      { ax: 45, ay: 36, lx: 16, ly: 18, align: 'left' },
      { ax: 62, ay: 44, lx: 84, ly: 21, align: 'right' },
      { ax: 36, ay: 66, lx: 15, ly: 78, align: 'left' },
      { ax: 64, ay: 68, lx: 84, ly: 80, align: 'right' },
    ],
  },
  'banh-xeo-nem-lui': {
    mediaId: 'culinary-banh-xeo-nem-lui',
    galleryMediaIds: [
      'culinary-banh-xeo-nem-lui',
      'culinary-banh-xeo-detail',
    ],
    effectVariant: 'crispy-steam-macro',
    sequentialFocus: true,
    tone: 'light',
    surfaceBg: '#FAF3E6',
    accentColor: '#B53324',
    accentSoft: 'rgba(181, 51, 36, 0.12)',
    layoutSpan: 'panorama',
    overhead: { x: 79, y: 76, scale: 0.86, rot: -5, enterStart: 0.56 },
    // Precisely measured on da-nang-culinary-banh-xeo-nem-lui.webp (4:3 cover-projected):
    // 01: Crispy golden Bánh xèo crust | 02: Grilled Nem lụi skewers | 03: Fresh herbs & rice paper | 04: Peanut dipping sauce
    anchors: [
      { ax: 30, ay: 34, lx: 15, ly: 16, align: 'left' },
      { ax: 72, ay: 27, lx: 84, ly: 14, align: 'right' },
      { ax: 42, ay: 82, lx: 16, ly: 84, align: 'left' },
      { ax: 72, ay: 67, lx: 84, ly: 84, align: 'right' },
    ],
  },
});

export const CULINARY_UI_COPY = Object.freeze({
  ko: {
    sectionAria: '다낭 미식 여정 — 오감을 깨우는 식탁',
    dockNavAria: '미식 여정 빠른 이동',
    dockLabels: ['미식의 식탁', '시그니처 맛', '미식 매거진'],
    skipLabel: '건너뛰기',
    skipAria: '미식 섹션을 건너뛰고 다음 영역으로 이동',
    feastEyebrow: 'THE TASTE OF DA NANG',
    feastHint: '스크롤하여 다낭 미식의 식탁을 펼치고 대표 요리를 만나보세요',
    feastPlateCta: '요리 살펴보기',
    flavorsEyebrow: 'SIGNATURE FLAVORS',
    flavorsExploreBtn: '요리 자세히 보기',
    flavorProfileLabel: '테이스팅 노트',
    recommendedSpotLabel: '미식 공간 & 추천',
    ingredientsLabel: '핵심 재료 · 하이라이트',
    magazineEyebrow: 'DISCOVER EVERY FLAVOR',
    magazineTitle: '다낭의 모든 미식을 만나다',
    quickViewClose: '닫기',
    quickViewPrev: '이전 요리',
    quickViewNext: '다음 요리',
    quickViewStoryTitle: '요리 이야기',
    quickViewGalleryTitle: '미식 화보',
    quickViewLightboxOpen: '전체 화면 보기',
    quickViewZoomIn: '확대 (2×)',
    quickViewZoomOut: '원래 크기',
    countSuffix: '가지 요리',
  },
  vi: {
    sectionAria: 'Hành trình Ẩm thực Đà Nẵng — The Taste of Da Nang',
    dockNavAria: 'Điều hướng nhanh hành trình ẩm thực',
    dockLabels: ['Bàn tiệc', 'Hương vị', 'Tạp chí ẩm thực'],
    skipLabel: 'Bỏ qua',
    skipAria: 'Bỏ qua phần Ẩm thực và chuyển sang phần tiếp theo',
    feastEyebrow: 'THE TASTE OF DA NANG',
    feastHint: 'Cuộn để mở ra bàn tiệc Đà Nẵng và khám phá từng hương vị tinh hoa',
    feastPlateCta: 'Khám phá món',
    flavorsEyebrow: 'SIGNATURE FLAVORS',
    flavorsExploreBtn: 'Chi tiết món ăn',
    flavorProfileLabel: 'Nốt hương vị',
    recommendedSpotLabel: 'Địa chỉ & không gian thưởng thức',
    ingredientsLabel: 'Nguyên liệu & tinh hoa',
    magazineEyebrow: 'DISCOVER EVERY FLAVOR',
    magazineTitle: 'Khám phá trọn vẹn vị giác Đà Nẵng',
    quickViewClose: 'Đóng',
    quickViewPrev: 'Món trước',
    quickViewNext: 'Món tiếp theo',
    quickViewStoryTitle: 'Câu chuyện món ăn',
    quickViewGalleryTitle: 'Bộ ảnh ẩm thực',
    quickViewLightboxOpen: 'Xem toàn màn hình',
    quickViewZoomIn: 'Phóng to (2×)',
    quickViewZoomOut: 'Thu về chuẩn',
    countSuffix: 'món đặc sắc',
  },
});

export function resolveCulinaryMedia(mediaId, fallbackSrc, fallbackAlt) {
  if (mediaId) {
    try {
      const entry = getDaNangMedia(mediaId);
      if (entry?.src) return entry;
    } catch {
      // Fall back safely to existing dish.image if registry entry is absent
    }
  }
  return {
    id: mediaId || 'fallback',
    src: fallbackSrc || '',
    defaultFocal: '50% 50%',
    alt: { ko: fallbackAlt || '', vi: fallbackAlt || '' },
    attribution: null,
  };
}

/**
 * Enriches existing `destination.culinary.items` without mutating or dropping any original fields.
 */
export function buildCulinaryDishes(culinaryData, isKorean) {
  const rawItems = Array.isArray(culinaryData?.items) ? culinaryData.items : [];
  return rawItems.map((item, idx) => {
    const meta = DISH_PRESENTATION_META[item.id] || {
      mediaId: null,
      galleryMediaIds: [],
      effectVariant: 'rising-steam',
      tone: 'light',
      surfaceBg: '#F7F5EF',
      accentColor: '#B53324',
      accentSoft: 'rgba(181, 51, 36, 0.12)',
      layoutSpan: 'standard',
      overhead: { x: 50, y: 50, scale: 0.9, rot: 0, enterStart: 0.2 + idx * 0.1 },
      anchors: [],
    };

    const displayName = isKorean
      ? item.nameKr || item.name
      : item.name || item.nameKr;
    const secondaryName = isKorean
      ? item.name !== item.nameKr
        ? item.name
        : ''
      : item.nameKr && item.nameKr !== item.name
        ? item.nameKr
        : '';

    const coverMedia = resolveCulinaryMedia(
      meta.mediaId,
      item.image,
      displayName
    );
    const gallery = [];
    const seen = new Set();
    for (const gid of meta.galleryMediaIds || []) {
      const m = resolveCulinaryMedia(gid, null, displayName);
      if (m?.src && !seen.has(m.src)) {
        seen.add(m.src);
        gallery.push(m);
      }
    }
    if (!gallery.length && coverMedia?.src) {
      gallery.push(coverMedia);
    }

    const flavorPills = (item.flavorNotes || '')
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean);

    return {
      ...item,
      index: idx,
      displayName,
      secondaryName,
      coverMedia,
      gallery,
      flavorPills,
      meta,
    };
  });
}
