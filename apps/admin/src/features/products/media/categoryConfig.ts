import type { Category } from '../model';
import type { CategoryMediaConfig } from './types';

/**
 * Unified Media Manager configuration covering all 10 Super EZ Tour product categories.
 * - `private-tours` and `accommodation` are integrated directly into existing ProductEditor.
 * - Remaining 8 categories share the exact same contract & component when their editors are enabled.
 */
export const CATEGORY_MEDIA_CONFIG: Record<Category, CategoryMediaConfig> = {
  'private-tours': {
    category: 'private-tours',
    labelVi: 'Tour riêng',
    labelKo: '프라이빗 투어',
    coverScopeVi: 'Ảnh bìa hiển thị trên Homepage, Marketplace, trang điểm đến và danh sách sản phẩm.',
    coverScopeKo: '홈페이지, 마켓플레이스, 여행지 페이지 및 상품 목록에 대표 이미지로 표시됩니다.',
    maxImages: 30,
    maxVideos: 10,
    supportsVideo: true,
    editorIntegrated: true,
  },
  accommodation: {
    category: 'accommodation',
    labelVi: 'Lưu trú',
    labelKo: '숙소',
    coverScopeVi: 'Ảnh bìa tổng quan khách sạn/resort trên Homepage, Marketplace và danh sách lưu trú.',
    coverScopeKo: '홈페이지, 마켓플레이스 및 숙소 목록에 표시되는 대표 이미지입니다.',
    maxImages: 30,
    maxVideos: 10,
    supportsVideo: true,
    editorIntegrated: true,
    childMediaNoteVi: 'Bộ sưu tập này dành cho tổng quan cơ sở lưu trú và tách biệt hoàn toàn với thư viện ảnh từng hạng phòng (Room Type).',
    childMediaNoteKo: '이 갤러리는 숙소 대표 미디어 전용이며 객실 유형별(Room Type) 이미지와 분리되어 관리됩니다.',
  },
  'private-transport': {
    category: 'private-transport',
    labelVi: 'Xe riêng',
    labelKo: '전용 차량',
    coverScopeVi: 'Ảnh bìa dòng xe hiển thị trên Marketplace và danh sách phương tiện riêng.',
    coverScopeKo: '마켓플레이스 및 전용 차량 목록에 표시되는 대표 이미지입니다.',
    maxImages: 20,
    maxVideos: 5,
    supportsVideo: true,
    editorIntegrated: false,
  },
  golf: {
    category: 'golf',
    labelVi: 'Golf',
    labelKo: '골프',
    coverScopeVi: 'Ảnh bìa sân golf hiển thị trên Homepage, Marketplace và danh sách Golf.',
    coverScopeKo: '홈페이지, 마켓플레이스 및 골프 목록에 표시되는 대표 이미지입니다.',
    maxImages: 24,
    maxVideos: 5,
    supportsVideo: true,
    editorIntegrated: false,
  },
  'attraction-tickets': {
    category: 'attraction-tickets',
    labelVi: 'Vé tham quan',
    labelKo: '관광지 입장권',
    coverScopeVi: 'Ảnh bìa điểm tham quan hiển thị trên Marketplace và danh sách vé.',
    coverScopeKo: '마켓플레이스 및 입장권 목록에 표시되는 대표 이미지입니다.',
    maxImages: 20,
    maxVideos: 5,
    supportsVideo: true,
    editorIntegrated: false,
  },
  cruises: {
    category: 'cruises',
    labelVi: 'Du thuyền',
    labelKo: '크루즈',
    coverScopeVi: 'Ảnh bìa du thuyền hiển thị trên Homepage, Marketplace và trang điểm đến.',
    coverScopeKo: '홈페이지, 마켓플레이스 및 여행지 페이지에 표시되는 크루즈 대표 이미지입니다.',
    maxImages: 30,
    maxVideos: 10,
    supportsVideo: true,
    editorIntegrated: false,
  },
  'spa-wellness': {
    category: 'spa-wellness',
    labelVi: 'Spa & Wellness',
    labelKo: '스파 · 웰니스',
    coverScopeVi: 'Ảnh bìa spa & wellness hiển thị trên Marketplace và danh sách dịch vụ.',
    coverScopeKo: '마켓플레이스 및 스파 목록에 표시되는 대표 이미지입니다.',
    maxImages: 20,
    maxVideos: 5,
    supportsVideo: true,
    editorIntegrated: false,
  },
  'local-guides': {
    category: 'local-guides',
    labelVi: 'Hướng dẫn viên',
    labelKo: '현지 가이드',
    coverScopeVi: 'Ảnh đại diện dịch vụ hướng dẫn viên hiển thị trên Marketplace.',
    coverScopeKo: '마켓플레이스에 표시되는 현지 가이드 대표 이미지입니다.',
    maxImages: 15,
    maxVideos: 5,
    supportsVideo: true,
    editorIntegrated: false,
  },
};

export function getCategoryMediaConfig(category: Category): CategoryMediaConfig {
  return CATEGORY_MEDIA_CONFIG[category] ?? CATEGORY_MEDIA_CONFIG['private-tours'];
}
