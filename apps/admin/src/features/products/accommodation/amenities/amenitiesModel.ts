import type {MealPlanKind} from '../pricing/pricingModel';

export type AmenityCategoryId='leisure'|'dining'|'family'|'transport'|'general'|'accessibility';
export type AmenityCondition='free'|'paid'|'by-plan'|'on-request';
export type AmenityIconKey=
  |'waves'|'sparkles'|'dumbbell'|'umbrella'|'utensils'|'coffee'|'wine'
  |'baby'|'users'|'plane'|'car'|'bike'|'wifi'|'clock'|'concierge'|'luggage'
  |'accessibility'|'elevator'|'shield';

export interface PropertyAmenity {
  id:string;
  category:AmenityCategoryId;
  icon:AmenityIconKey;
  nameVi:string;
  nameKo:string;
  noteVi:string;
  noteKo:string;
  condition:AmenityCondition;
  selected:boolean;
  featured:boolean;
  isCustom?:boolean;
}

export const AMENITY_CATEGORIES:[AmenityCategoryId,string,string][]=[
  ['leisure','Nghỉ dưỡng','휴양 · 레저'],
  ['dining','Ẩm thực','다이닝'],
  ['family','Gia đình','가족'],
  ['transport','Di chuyển','교통 · 이동'],
  ['general','Dịch vụ chung','일반 서비스'],
  ['accessibility','Khả năng tiếp cận','접근성'],
];

export const AMENITY_CONDITIONS:[AmenityCondition,string,string][]=[
  ['free','Miễn phí','무료'],
  ['paid','Có tính phí','유료'],
  ['by-plan','Theo gói giá','요금제별 상이'],
  ['on-request','Theo yêu cầu','요청 시 제공'],
];

export function resolveRatePlanBenefits(mealPlan:MealPlanKind):{
  includedVi:string[];
  includedKo:string[];
  excludedVi:string[];
  excludedKo:string[];
}{
  switch(mealPlan){
    case 'room-only':
      return {
        includedVi:['Lưu trú theo hạng phòng','Tiện ích miễn phí của cơ sở lưu trú','Wi-Fi & nước suối hàng ngày'],
        includedKo:['객실 숙박','숙소 무료 공용 시설 이용','Wi-Fi 및 생수 매일 제공'],
        excludedVi:['Bữa sáng & các bữa ăn','Đưa đón sân bay','Dịch vụ Spa & minibar'],
        excludedKo:['조식 및 식사','공항 픽업·샌딩','스파 및 미니바'],
      };
    case 'bed-breakfast':
      return {
        includedVi:['Lưu trú theo hạng phòng','Buffet sáng hàng ngày theo tiêu chuẩn phòng','Tiện ích miễn phí của cơ sở lưu trú'],
        includedKo:['객실 숙박','객실 기준 인원 조식 뷔페 매일 포함','숙소 무료 공용 시설 이용'],
        excludedVi:['Bữa trưa, bữa tối','Dịch vụ Spa & minibar','Đưa đón sân bay (nếu không kèm ưu đãi)'],
        excludedKo:['중식·석식','스파 및 미니바','공항 픽업 (별도 특전 제외 시)'],
      };
    case 'half-board':
      return {
        includedVi:['Lưu trú theo hạng phòng','Bữa sáng buffet & 1 bữa chính (trưa hoặc tối)','Tiện ích miễn phí của cơ sở lưu trú'],
        includedKo:['객실 숙박','조식 뷔페 및 1회 정식(중식 또는 석식) 포함','숙소 무료 공용 시설 이용'],
        excludedVi:['Đồ uống có cồn ngoài thực đơn','Dịch vụ Spa & giặt ủi','Phụ thu lễ Tết'],
        excludedKo:['메뉴 외 주류','스파 및 세탁 서비스','공휴일 추가 요금'],
      };
    case 'full-board':
      return {
        includedVi:['Lưu trú theo hạng phòng','Trọn gói 3 bữa (Sáng · Trưa · Tối)','Tiện ích miễn phí & trà chiều theo gói'],
        includedKo:['객실 숙박','3식 전체 포함(조식·중식·석식)','무료 시설 및 패키지 애프터눈 티'],
        excludedVi:['Đồ uống cao cấp ngoài gói','Trị liệu Spa cá nhân','Phụ thu người thêm / giường phụ'],
        excludedKo:['패키지 외 프리미엄 주류','개별 스파 트리트먼트','인원 추가·엑스트라 베드 요금'],
      };
    default:
      return {
        includedVi:['Lưu trú theo hạng phòng','Quyền lợi riêng theo mô tả gói giá'],
        includedKo:['객실 숙박','요금제 설명에 따른 맞춤 혜택'],
        excludedVi:['Chi phí cá nhân ngoài gói giá'],
        excludedKo:['요금제 외 개인 경비'],
      };
  }
}
