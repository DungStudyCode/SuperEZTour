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
    editorIntegrated: true,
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
    editorIntegrated: true,
  },
  experiences: {
    ...DEFAULTS,
    category: 'experiences',
    labelVi: 'Trải nghiệm',
    labelKo: '현지 체험',
    namePlaceholderVi: 'Ví dụ: Lớp học nấu ăn & thả đèn hoa đăng Hội An riêng tư',
    namePlaceholderKo: '예: 호이안 프라이빗 쿠킹 클래스 & 소원등 체험',
    editorIntegrated: true,
  },
  dining: {
    ...DEFAULTS,
    category: 'dining',
    labelVi: 'Ẩm thực',
    labelKo: '미식',
    namePlaceholderVi: 'Ví dụ: Bữa tối Fine Dining ven biển Đà Nẵng',
    namePlaceholderKo: '예: 다낭 오션뷰 파인 다이닝 디너 코스',
    editorIntegrated: true,
  },
  cruises: {
    ...DEFAULTS,
    category: 'cruises',
    labelVi: 'Du thuyền',
    labelKo: '크루즈',
    namePlaceholderVi: 'Ví dụ: Du thuyền 5 sao vịnh Hạ Long 2 ngày 1 đêm',
    namePlaceholderKo: '예: 하롱베이 5성급 럭셔리 크루즈 1박 2일',
    editorIntegrated: true,
  },
  'spa-wellness': {
    ...DEFAULTS,
    category: 'spa-wellness',
    labelVi: 'Spa & Wellness',
    labelKo: '스파 · 웰니스',
    namePlaceholderVi: 'Ví dụ: Liệu trình trị liệu thảo mộc 90 phút',
    namePlaceholderKo: '예: 프리미엄 허브 아로마 스파 90분',
    editorIntegrated: true,
  },
  'local-guides': {
    ...DEFAULTS,
    category: 'local-guides',
    labelVi: 'Hướng dẫn viên',
    labelKo: '현지 가이드',
    namePlaceholderVi: 'Ví dụ: Hướng dẫn viên tiếng Hàn chuyên tuyến Hà Nội',
    namePlaceholderKo: '예: 하노이 전문 한국어 프라이빗 가이드',
    editorIntegrated: true,
  },
};

export function getCategoryContentConfig(category: Category): CategoryContentConfig {
  return CATEGORY_CONTENT_CONFIG[category] ?? CATEGORY_CONTENT_CONFIG['private-tours'];
}

// Optional bilingual headings. Values are always supplied by the editor.
export const serviceHeadings:Record<string,readonly (readonly [string,string])[]>={
  'attraction-tickets':[['Địa điểm sử dụng','이용 장소'],['Loại vé','입장권 종류'],['Đối tượng sử dụng','이용 대상'],['Điều kiện sử dụng','이용 조건'],['Thời hạn','유효 기간'],['Khung giờ','이용 시간'],['Đổi và hủy vé','변경 및 취소']],
  cruises:[['Loại du thuyền','선박 유형'],['Sức chứa','승선 정원'],['Hành trình','운항 코스'],['Cảng khởi hành','출항 항구'],['Thời lượng','소요 시간'],['Giờ khởi hành','출항 시간'],['Cabin và gói dịch vụ','객실 및 패키지'],['Tiện ích','편의 시설']],
  'private-transport':[['Loại xe','차량 종류'],['Số chỗ','좌석 수'],['Hành lý','수하물'],['Tuyến đường','운행 경로'],['Điểm đón và trả','승하차 장소'],['Thời gian thuê','대여 시간'],['Dịch vụ và phụ thu','서비스 및 추가 요금']],
  'spa-wellness':[['Loại dịch vụ','서비스 유형'],['Liệu trình','관리 프로그램'],['Thời lượng','소요 시간'],['Gói dịch vụ','패키지'],['Địa điểm','장소'],['Giờ hoạt động','영업시간'],['Điều kiện sử dụng','이용 조건']],
  'local-guides':[['Ngôn ngữ','안내 언어'],['Khu vực phục vụ','서비스 지역'],['Chuyên môn','전문 분야'],['Thời lượng phục vụ','서비스 시간'],['Dịch vụ đi kèm','부가 서비스'],['Điều kiện sử dụng','이용 조건']],
  dining:[['Nhà hàng và địa điểm','식당 및 위치'],['Loại ẩm thực','요리 종류'],['Thực đơn','메뉴'],['Voucher và gói dịch vụ','바우처 및 패키지'],['Số người áp dụng','이용 인원'],['Khung giờ','이용 시간'],['Điều kiện sử dụng','이용 조건']],
  experiences:[['Loại trải nghiệm','체험 유형'],['Địa điểm','장소'],['Thời lượng','소요 시간'],['Đối tượng','참여 대상'],['Điều kiện tham gia','참여 조건'],['Nội dung hoạt động','체험 내용'],['Lưu ý','유의 사항']],
};
