import type { Category } from '../model';

export interface CategoryContentConfig {
  category: Category;
  labelVi: string;
  labelKo: string;
  nameMax: number;
  summaryMax: number;
  overviewMax: number;
  namePlaceholderVi: string;
  namePlaceholderKo: string;
  summaryHintVi: string;
  summaryHintKo: string;
  overviewPlaceholderVi: string;
  overviewPlaceholderKo: string;
  editorIntegrated: boolean;
}

const DEFAULTS = {
  nameMax: 180,
  summaryMax: 500,
  overviewMax: 40000,
  summaryHintVi: 'Tóm tắt ngắn gọn 1–2 câu hiển thị trên Homepage, Marketplace và phần đầu trang chi tiết.',
  summaryHintKo: '홈페이지, 마켓플레이스 및 상품 상세 상단에 노출되는 1~2문장 핵심 요약입니다.',
  overviewPlaceholderVi: 'Nhập mô tả chi tiết về hành trình, trải nghiệm nổi bật, lưu ý dành cho khách hàng…',
  overviewPlaceholderKo: '상품의 핵심 매력, 추천 일정, 고객 맞춤 안내를 자세히 작성해 주세요…',
};

export const CATEGORY_CONTENT_CONFIG: Record<Category, CategoryContentConfig> = {
  'private-tours': {
    ...DEFAULTS,
    category: 'private-tours',
    labelVi: 'Tour riêng',
    labelKo: '프라이빗 투어',
    namePlaceholderVi: 'Ví dụ: Đà Nẵng · Hội An 4 ngày nghỉ dưỡng & khám phá riêng tư',
    namePlaceholderKo: '예: 다낭 · 호이안 4일 프라이빗 럭셔리 휴양 투어',
    editorIntegrated: true,
  },
  accommodation: {
    ...DEFAULTS,
    category: 'accommodation',
    labelVi: 'Lưu trú',
    labelKo: '숙소',
    namePlaceholderVi: 'Ví dụ: InterContinental Danang Sun Peninsula Resort',
    namePlaceholderKo: '예: 인터컨티넨탈 다낭 선 페닌슐라 리조트',
    editorIntegrated: true,
  },
  'private-transport': {
    ...DEFAULTS,
    category: 'private-transport',
    labelVi: 'Xe riêng',
    labelKo: '전용 차량',
    namePlaceholderVi: 'Ví dụ: Xe Limousine riêng sân bay Đà Nẵng ↔ Hội An',
    namePlaceholderKo: '예: 다낭 공항 ↔ 호이안 프라이빗 리무진 픽업',
    editorIntegrated: false,
  },
  golf: {
    ...DEFAULTS,
    category: 'golf',
    labelVi: 'Golf',
    labelKo: '골프',
    namePlaceholderVi: 'Ví dụ: Ba Na Hills Golf Club — 18 hố tiêu chuẩn quốc tế',
    namePlaceholderKo: '예: 바나힐 골프 클럽 18홀 프라이빗 라운드',
    editorIntegrated: false,
  },
  'attraction-tickets': {
    ...DEFAULTS,
    category: 'attraction-tickets',
    labelVi: 'Vé tham quan',
    labelKo: '관광지 입장권',
    namePlaceholderVi: 'Ví dụ: Vé cáp treo Sun World Ba Na Hills khứ hồi',
    namePlaceholderKo: '예: 선월드 바나힐 왕복 케이블카 입장권',
    editorIntegrated: false,
  },
  experiences: {
    ...DEFAULTS,
    category: 'experiences',
    labelVi: 'Trải nghiệm',
    labelKo: '현지 체험',
    namePlaceholderVi: 'Ví dụ: Lớp học nấu ăn & thả đèn hoa đăng Hội An riêng tư',
    namePlaceholderKo: '예: 호이안 프라이빗 쿠킹 클래스 & 소원등 체험',
    editorIntegrated: false,
  },
  dining: {
    ...DEFAULTS,
    category: 'dining',
    labelVi: 'Ẩm thực',
    labelKo: '미식',
    namePlaceholderVi: 'Ví dụ: Bữa tối Fine Dining ven biển Đà Nẵng',
    namePlaceholderKo: '예: 다낭 오션뷰 파인 다이닝 디너 코스',
    editorIntegrated: false,
  },
  cruises: {
    ...DEFAULTS,
    category: 'cruises',
    labelVi: 'Du thuyền',
    labelKo: '크루즈',
    namePlaceholderVi: 'Ví dụ: Du thuyền 5 sao vịnh Hạ Long 2 ngày 1 đêm',
    namePlaceholderKo: '예: 하롱베이 5성급 럭셔리 크루즈 1박 2일',
    editorIntegrated: false,
  },
  'spa-wellness': {
    ...DEFAULTS,
    category: 'spa-wellness',
    labelVi: 'Spa & Wellness',
    labelKo: '스파 · 웰니스',
    namePlaceholderVi: 'Ví dụ: Liệu trình trị liệu thảo mộc 90 phút',
    namePlaceholderKo: '예: 프리미엄 허브 아로마 스파 90분',
    editorIntegrated: false,
  },
  'local-guides': {
    ...DEFAULTS,
    category: 'local-guides',
    labelVi: 'Hướng dẫn viên',
    labelKo: '현지 가이드',
    namePlaceholderVi: 'Ví dụ: Hướng dẫn viên tiếng Hàn chuyên tuyến Hà Nội',
    namePlaceholderKo: '예: 하노이 전문 한국어 프라이빗 가이드',
    editorIntegrated: false,
  },
};

export function getCategoryContentConfig(category: Category): CategoryContentConfig {
  return CATEGORY_CONTENT_CONFIG[category] ?? CATEGORY_CONTENT_CONFIG['private-tours'];
}
