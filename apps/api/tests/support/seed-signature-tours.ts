import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import pg from 'pg';
import { transaction } from '../../src/database/pool.ts';

interface SignatureTourSeed {
  slug: string;
  destination: string;
  extraDestinations?: string[];
  style: 'luxury' | 'family' | 'outdoor' | 'couple' | 'culture';
  nameKo: string;
  nameVi: string;
  summaryKo: string;
  summaryVi: string;
  days: number;
  priceMode: 'starting' | 'quote-only';
  priceAmount: number | null;
  groupSize: number | null;
  cover: string;
  gallery: string[];
  highlights: [string, string][];
  itinerary: [string, string, string, string][];
  homepageRank?: number;
  displayOrder: number;
}

const ASSETS = {
  tours: '/assets/home/product-collection/private-tours.jpg',
  stay: '/assets/home/product-collection/accommodation.jpg',
  car: '/assets/home/product-collection/private-transport.jpg',
  golf: '/assets/home/product-collection/golf.jpg',
  tickets: '/assets/home/product-collection/attraction-tickets.jpg',
  exp: '/assets/home/product-collection/experiences.jpg',
  dining: '/assets/home/product-collection/dining.jpg',
  cruise: '/assets/home/product-collection/cruises.jpg',
  spa: '/assets/home/product-collection/spa-wellness.jpg',
  guide: '/assets/home/product-collection/local-guides.jpg',
};

// 19 additional Private Tours + existing `shop03-demo-private-tours` (Family #1) = 20 Private Tours (4 per style across all 10 destinations)
const SIGNATURE_TOUR_SEEDS: SignatureTourSeed[] = [
  // ==================== LUXURY (4) ====================
  {
    slug: 'sig-tour-luxury-danang-poolvilla',
    destination: 'da-nang',
    style: 'luxury',
    nameKo: '다낭 · 호이안 5성급 풀빌라 프라이빗 휴양',
    nameVi: 'Đà Nẵng · Hội An Nghỉ Dưỡng Pool Villa 5 Sao',
    summaryKo: '미케비치 오션프론트 풀빌라와 전용 리무진으로 완성하는 럭셔리 4일.',
    summaryVi: 'Hành trình 4 ngày nghỉ dưỡng Pool Villa hướng biển cùng xe riêng và ẩm thực tinh tuyển.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 890000,
    groupSize: 2,
    cover: ASSETS.stay,
    gallery: [ASSETS.stay, ASSETS.tours, ASSETS.car, ASSETS.dining, ASSETS.spa],
    highlights: [
      ['오션프론트 5성급 풀빌라 단독 투숙', 'Lưu trú Pool Villa 5 sao hướng biển'],
      ['전용 리무진 & 한국어 전담 가이드', 'Xe Limousine riêng & HDV tiếng Hàn'],
      ['호이안 리버사이드 프라이빗 디너', 'Bữa tối riêng tư ven sông Hội An'],
    ],
    itinerary: [
      ['1일차 · 공항 VIP 픽업 & 리조트 체크인', 'Ngày 1 · Đón sân bay VIP & nhận phòng Pool Villa', '다낭 공항 전용 리무진 미팅 후 선짜 반도 해안 드라이브 및 오션뷰 웰컴 디너를 즐깁니다.', 'Đón xe riêng tại sân bay Đà Nẵng, ngắm cảnh bán đảo Sơn Trà và dùng bữa tối chào mừng hướng biển.'],
      ['2일차 · 바나힐 프라이빗 투어 & 아로마 스파', 'Ngày 2 · Bà Nà Hills riêng tư & liệu trình Spa', '혼잡을 피한 골든 브릿지 우선 동선 관람 후 오후 90분 시그니처 아로마 테라피로 휴식합니다.', 'Tham quan Cầu Vàng khung giờ thoáng đãng và thư giãn liệu trình Spa 90 phút buổi chiều.'],
      ['3일차 · 호이안 올드타운 & 리버사이드 디너', 'Ngày 3 · Phố cổ Hội An & ẩm thực ven sông', '호이안 고도 프라이빗 산책, 투본강 소원배 체험 및 프라이빗 룸 다이닝을 제공합니다.', 'Dạo phố cổ Hội An, thả hoa đăng sông Thu Bồn và thưởng thức bữa tối không gian riêng.'],
    ],
    homepageRank: 0,
    displayOrder: 10,
  },
  {
    slug: 'sig-tour-luxury-phuquoc-island',
    destination: 'phu-quoc',
    style: 'luxury',
    nameKo: '푸꾸옥 에메랄드 아일랜드 럭셔리 생츄어리',
    nameVi: 'Phú Quốc Đảo Ngọc Nghỉ Dưỡng Thượng Lưu',
    summaryKo: '푸꾸옥 남부 프라이빗 비치 리조트와 선셋 요트가 어우러진 4일.',
    summaryVi: '4 ngày tách biệt tại resort biển riêng Nam đảo Phú Quốc kết hợp du thuyền hoàng hôn.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 960000,
    groupSize: 2,
    cover: ASSETS.spa,
    gallery: [ASSETS.spa, ASSETS.stay, ASSETS.cruise, ASSETS.dining, ASSETS.car],
    highlights: [
      ['프라이빗 비치 5성급 리조트', 'Resort 5 sao bãi biển riêng tư'],
      ['단독 선셋 요트 & 샴페인 크루즈', 'Du thuyền riêng ngắm hoàng hôn'],
      ['전용 SUV 전 일정 동행', 'Xe SUV riêng đưa đón trọn tuyến'],
    ],
    itinerary: [
      ['1일차 · 푸꾸옥 공항 픽업 & 비치 체크인', 'Ngày 1 · Đón sân bay Phú Quốc & nghỉ dưỡng biển', '전용 차량으로 남부 리조트 이동 후 프라이빗 비치에서 선셋 칵테일을 즐깁니다.', 'Xe riêng đón về resort Nam đảo, thư giãn bãi biển riêng và đón hoàng hôn.'],
      ['2일차 · 단독 요트 호핑 & 스노클링', 'Ngày 2 · Du thuyền riêng khám phá đảo nhỏ', '우리 일행만을 위한 요트로 산호초 스노클링과 선상 씨푸드 런치를 즐깁니다.', 'Hải trình du thuyền riêng lặn ngắm san hô và dùng bữa trưa hải sản trên tàu.'],
      ['3일차 · 웰니스 스파 & 파인 다이닝', 'Ngày 3 · Spa trị liệu & Fine Dining ven biển', '오전 자유 휴양 후 럭셔리 스파 트리트먼트와 셰프 테이스팅 디너로 마무리합니다.', 'Thư giãn tự do, trải nghiệm Spa cao cấp và tiệc tối Fine Dining riêng tư.'],
    ],
    displayOrder: 11,
  },
  {
    slug: 'sig-tour-luxury-halong-yacht',
    destination: 'ha-long',
    extraDestinations: ['ha-noi'],
    style: 'luxury',
    nameKo: '하롱베이 6성급 스위트 크루즈 & 하노이 프라이빗',
    nameVi: 'Du Thuyền 6 Sao Vịnh Hạ Long & Hà Nội Riêng Tư',
    summaryKo: '하노이 고도와 하롱베이 오션 발코니 스위트 선박을 결합한 3일.',
    summaryVi: '3 ngày kết hợp tinh hoa Hà Nội và cabin ban công hạng sang trên vịnh Hạ Long.',
    days: 3,
    priceMode: 'starting',
    priceAmount: 1050000,
    groupSize: 2,
    cover: ASSETS.cruise,
    gallery: [ASSETS.cruise, ASSETS.stay, ASSETS.dining, ASSETS.car, ASSETS.tours],
    highlights: [
      ['오션 발코니 스위트 1박 2일', 'Cabin ban công riêng 2N1Đ'],
      ['하노이 ↔ 하롱베이 전용 리무진', 'Xe Limousine riêng Hà Nội – Hạ Long'],
      ['선상 파인 다이닝 & 선셋 파티', 'Fine Dining & tiệc hoàng hôn trên vịnh'],
    ],
    itinerary: [
      ['1일차 · 하노이 출발 & 스위트 크루즈 승선', 'Ngày 1 · Khởi hành Hà Nội & lên du thuyền 6 sao', '전용 리무진으로 하롱베이 이동 후 웰컴 런치와 란하베이 카약을 즐깁니다.', 'Xe Limousine riêng đưa tới cảng, dùng bữa trưa chào mừng và chèo kayak vịnh Lan Hạ.'],
      ['2일차 · 선상 조식 · 동굴 탐험 & 하노이 귀환', 'Ngày 2 · Bình minh trên vịnh & trở về Hà Nội', '일출 태극권, 석회암 동굴 투어 후 하노이 5성급 호텔 체크인 및 시그니처 디너.', 'Đón bình minh trên vịnh, thăm hang động và trở về Hà Nội nghỉ dưỡng khách sạn 5 sao.'],
      ['3일차 · 하노이 올드쿼터 프라이빗 산책', 'Ngày 3 · Khám phá Hà Nội cổ kính & tiễn sân bay', '전담 가이드와 호안끼엠 · 오페라 하우스 감상 후 공항 샌딩.', 'Dạo hồ Hoàn Kiếm, Nhà hát Lớn cùng HDV riêng và xe tiễn sân bay.'],
    ],
    displayOrder: 12,
  },
  {
    slug: 'sig-tour-luxury-nhatrang-bay',
    destination: 'nha-trang',
    style: 'luxury',
    nameKo: '나트랑 닌반베이 절벽 풀빌라 익스클루시브',
    nameVi: 'Nha Trang Vịnh Ninh Vân Biệt Thự Riêng Biệt',
    summaryKo: '전용 스피드보트로 입장하는 프라이빗 만 절벽 빌라 4일 휴양.',
    summaryVi: '4 ngày ẩn mình tại biệt thự vách đá vịnh Ninh Vân với cano riêng và quản gia.',
    days: 4,
    priceMode: 'quote-only',
    priceAmount: null,
    groupSize: null,
    cover: ASSETS.stay,
    gallery: [ASSETS.stay, ASSETS.spa, ASSETS.cruise, ASSETS.dining, ASSETS.tours],
    highlights: [
      ['전용 스피드보트 리조트 트랜스퍼', 'Cano riêng đưa đón vào vịnh'],
      ['버틀러 전담 케어 & 커스텀 일정', 'Quản gia riêng & lịch trình linh hoạt'],
      ['맞춤 시즌별 1:1 별도 견적', 'Báo giá riêng theo mùa & hạng biệt thự'],
    ],
    itinerary: [
      ['1일차 · 깜란 공항 픽업 & 스피드보트 체크인', 'Ngày 1 · Đón sân bay Cam Ranh & cano vào vịnh', '전용 차량과 스피드보트로 닌반베이 빌라 도착 및 휴식.', 'Xe riêng và cano đưa Quý khách vào biệt thự vịnh Ninh Vân.'],
      ['2일차 · 프라이빗 요트 & 산호섬 투어', 'Ngày 2 · Du thuyền riêng khám phá vịnh biển', '단독 요트 출항, 스노클링 및 선상 바비큐 런치.', 'Trải nghiệm du thuyền riêng, lặn biển và tiệc trưa trên vịnh.'],
      ['3일차 · 웰니스 스파 & 비치 캔들라이트 디너', 'Ngày 3 · Trị liệu Spa & tiệc tối ánh nến ven biển', '천연 머드 · 아로마 스파 후 해변 프라이빗 디너.', 'Thư giãn liệu trình Spa và bữa tối lãng mạn sát biển.'],
    ],
    displayOrder: 13,
  },

  // ==================== FAMILY (3 new + shop03-demo-private-tours = 4) ====================
  {
    slug: 'sig-tour-family-danang-banahills',
    destination: 'da-nang',
    style: 'family',
    nameKo: '다낭 바나힐 · 호이안 3대 가족 맞춤 프라이빗',
    nameVi: 'Đà Nẵng Bà Nà Hills & Hội An Cho Gia Đình Đa Thế Hệ',
    summaryKo: '부모님과 아이 모두 편안한 여유 동선, 전용 차량 4일 가족 투어.',
    summaryVi: 'Hành trình 4 ngày nhịp độ êm ái phù hợp ông bà và trẻ nhỏ với xe riêng xuyên suốt.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 620000,
    groupSize: 4,
    cover: ASSETS.tours,
    gallery: [ASSETS.tours, ASSETS.stay, ASSETS.car, ASSETS.tickets, ASSETS.dining],
    highlights: [
      ['어르신 · 아이 맞춤 여유 일정', 'Nhịp độ nhẹ nhàng cho mọi lứa tuổi'],
      ['바나힐 케이블카 & 골든 브릿지', 'Cáp treo Bà Nà & Cầu Vàng'],
      ['전용 대형 밴 & 한국어 가이드', 'Xe rộng rãi & HDV tiếng Hàn'],
    ],
    itinerary: [
      ['1일차 · 공항 픽업 & 미케비치 리조트 휴식', 'Ngày 1 · Đón sân bay & nghỉ ngơi biển Mỹ Khê', '긴 이동 없이 리조트 체크인 후 가족 해산물 디너를 즐깁니다.', 'Nhận phòng resort ven biển và dùng bữa tối hải sản ấm cúng cho cả nhà.'],
      ['2일차 · 바나힐 골든 브릿지 & 판타지 파크', 'Ngày 2 · Cầu Vàng Bà Nà & khu vui chơi gia đình', '전용 차량으로 편안하게 이동해 골든 브릿지와 실내 테마파크를 관람합니다.', 'Khám phá Cầu Vàng, làng Pháp và không gian giải trí phù hợp trẻ nhỏ.'],
      ['3일차 · 호이안 바구니배 & 등불 야경', 'Ngày 3 · Thuyền thúng Hội An & phố cổ đèn lồng', '코코넛 숲 바구니배 체험과 호이안 야경 산책으로 추억을 남깁니다.', 'Trải nghiệm rừng dừa Bảy Mẫu và dạo phố cổ Hội An buổi tối.'],
    ],
    displayOrder: 20,
  },
  {
    slug: 'sig-tour-family-phuquoc-resort',
    destination: 'phu-quoc',
    style: 'family',
    nameKo: '푸꾸옥 키즈 프렌들리 리조트 & 아일랜드 가족 투어',
    nameVi: 'Phú Quốc Nghỉ Dưỡng Gia Đình & Khám Phá Đảo',
    summaryKo: '혼똔 해상 케이블카, 사파리, 해변 리조트를 담은 4일 가족 패키지.',
    summaryVi: '4 ngày trọn vẹn tại Phú Quốc với cáp treo Hòn Thơm, Safari và resort biển thân thiện trẻ em.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 690000,
    groupSize: 4,
    cover: ASSETS.tickets,
    gallery: [ASSETS.tickets, ASSETS.stay, ASSETS.cruise, ASSETS.car, ASSETS.dining],
    highlights: [
      ['혼똔 섬 해상 케이블카 포함', 'Gồm vé cáp treo vượt biển Hòn Thơm'],
      ['가족 전용 9인승 밴 배정', 'Xe 9 chỗ riêng biệt cho gia đình'],
      ['패밀리 커넥팅룸 · 빌라 옵션', 'Tùy chọn phòng thông nhau / Villa'],
    ],
    itinerary: [
      ['1일차 · 푸꾸옥 도착 & 패밀리 리조트 체크인', 'Ngày 1 · Đến Phú Quốc & nhận phòng resort gia đình', '공항 전용 픽업 후 리조트 풀장과 비치에서 자유 휴식.', 'Đón sân bay riêng, nhận phòng và vui chơi tự do tại hồ bơi resort.'],
      ['2일차 · 사파리 월드 & 그랜드월드 야경', 'Ngày 2 · Safari Phú Quốc & đêm Grand World', '아이들이 좋아하는 사파리 투어와 저녁 분수 쇼를 관람합니다.', 'Tham quan vườn thú bán hoang dã và thưởng thức show diễn buổi tối.'],
      ['3일차 · 혼똔 케이블카 & 워터파크', 'Ngày 3 · Cáp treo Hòn Thơm & công viên nước', '세계 최장 해상 케이블카 탑승 및 남부 해변 가족 디너.', 'Trải nghiệm cáp treo vượt biển và dùng bữa tối gia đình ven biển.'],
    ],
    displayOrder: 21,
  },
  {
    slug: 'sig-tour-family-nhatrang-beach',
    destination: 'nha-trang',
    style: 'family',
    nameKo: '나트랑 산호섬 & 온천 스파 가족 힐링 투어',
    nameVi: 'Nha Trang Vịnh San Hô & Tắm Bùn Khoáng Gia Đình',
    summaryKo: '잔잔한 나트랑 바다, 천연 머드 온천, 시내 맛집을 즐기는 4일.',
    summaryVi: '4 ngày thư thái tại Nha Trang kết hợp du thuyền vịnh biển và tắm bùn khoáng thiên nhiên.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 580000,
    groupSize: 4,
    cover: ASSETS.car,
    gallery: [ASSETS.car, ASSETS.stay, ASSETS.spa, ASSETS.dining, ASSETS.tours],
    highlights: [
      ['천연 미네랄 머드 온천 체험', 'Trải nghiệm tắm bùn khoáng thiên nhiên'],
      ['포나가르 사원 & 시티 프라이빗', 'Tháp Bà Ponagar & city tour riêng'],
      ['전 일정 전용 차량 · 한국어 케어', 'Xe riêng & hỗ trợ tiếng Hàn suốt tuyến'],
    ],
    itinerary: [
      ['1일차 · 깜란 공항 픽업 & 해변 리조트 체크인', 'Ngày 1 · Đón sân bay Cam Ranh & nhận phòng biển', '전용 차량으로 리조트 이동 후 휴식 및 해산물 디너.', 'Xe riêng đón về resort nghỉ ngơi và dùng bữa tối hải sản.'],
      ['2일차 · 프라이빗 아일랜드 호핑 & 스노클링', 'Ngày 2 · Du thuyền riêng khám phá đảo vịnh Nha Trang', '안전한 수심의 산호 포인트 스노클링과 섬 내 휴식.', 'Lặn ngắm san hô an toàn cho cả nhà và nghỉ trưa trên đảo.'],
      ['3일차 · 천연 머드 온천 & 포나가르 사원', 'Ngày 3 · Tắm bùn khoáng & tham quan Tháp Bà', '가족 전용 머드 온천 욕조 체험 후 시내 로컬 미식 투어.', 'Thư giãn bùn khoáng khu riêng và thưởng thức ẩm thực Nha Trang.'],
    ],
    displayOrder: 22,
  },

  // ==================== GOLF TOURS (4 — Multi-day Private Tours, distinct from `golf` category) ====================
  {
    slug: 'sig-tour-golf-danang-championship',
    destination: 'da-nang',
    style: 'outdoor',
    nameKo: '다낭 명문 3색 골프 & 5성급 리조트 프라이빗 투어',
    nameVi: 'Hành Trình Golf 3 Sân Đẳng Cấp & Nghỉ Dưỡng Đà Nẵng',
    summaryKo: '다낭 대표 챔피언십 코스 3회 라운드와 5성급 숙소 · VIP 밴 4일.',
    summaryVi: 'Tour golf nhiều ngày gồm 3 vòng sân tiêu chuẩn quốc tế, resort 5 sao và xe VIP riêng.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 1120000,
    groupSize: 4,
    cover: ASSETS.golf,
    gallery: [ASSETS.golf, ASSETS.stay, ASSETS.car, ASSETS.dining, ASSETS.spa],
    highlights: [
      ['챔피언십 18홀 3회 티오프 확보', '3 vòng golf 18 hố tại sân danh tiếng'],
      ['골프백 적재 전용 VIP 리무진', 'Xe VIP riêng rộng khoang gậy golf'],
      ['라운드 후 90분 회복 스파 포함', 'Gồm Spa phục hồi sau vòng golf'],
    ],
    itinerary: [
      ['1일차 · 공항 픽업 & 1차 18홀 라운드', 'Ngày 1 · Đón sân bay & vòng golf 18 hố đầu tiên', '도착 후 바로 티오프 가능한 동선과 저녁 씨푸드 만찬을 구성합니다.', 'Xe riêng đón sân bay, chơi vòng golf mở màn và dùng tiệc tối hải sản.'],
      ['2일차 · 오션 링크스 18홀 & 아로마 마사지', 'Ngày 2 · Vòng golf ven biển & Spa phục hồi', '오전 링크스 코스 라운드 후 오후 전신 아로마 스파로 피로를 풉니다.', 'Tee-time buổi sáng tại sân ven biển và trị liệu Spa buổi chiều.'],
      ['3일차 · 산악 명문 코스 18홀 & 호이안 디너', 'Ngày 3 · Vòng golf thứ 3 & tiệc tối Hội An', '바나힐 인근 산악 코스 라운드 후 호이안 프라이빗 다이닝.', 'Chinh phục sân golf thứ 3 và dùng bữa tối riêng tư tại Hội An.'],
    ],
    homepageRank: 2,
    displayOrder: 30,
  },
  {
    slug: 'sig-tour-golf-hanoi-halong',
    destination: 'ha-noi',
    extraDestinations: ['ha-long'],
    style: 'outdoor',
    nameKo: '하노이 · 하롱베이 시닉 링크스 3색 골프 투어',
    nameVi: 'Hành Trình Golf Hà Nội & Vịnh Hạ Long 4 Ngày',
    summaryKo: '북부 명문 골프장 3곳 라운드와 하롱베이 절경 숙박을 묶은 4일.',
    summaryVi: 'Tour golf 4 ngày kết hợp 3 sân golf hàng đầu miền Bắc và đêm nghỉ hướng vịnh Hạ Long.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 1080000,
    groupSize: 4,
    cover: ASSETS.golf,
    gallery: [ASSETS.golf, ASSETS.cruise, ASSETS.car, ASSETS.stay, ASSETS.dining],
    highlights: [
      ['하노이 · 하롱베이 3색 18홀', '3 vòng 18 hố Hà Nội & Hạ Long'],
      ['전용 리무진 & 한국어 코디네이터', 'Xe Limousine & điều phối tiếng Hàn'],
      ['그린피 · 캐디피 · 카트 일괄 구성', 'Trọn gói Green fee, Caddie & Buggy'],
    ],
    itinerary: [
      ['1일차 · 하노이 공항 픽업 & 1차 라운드', 'Ngày 1 · Đón sân bay Nội Bài & vòng golf 1', '노이바이 공항 미팅 후 하노이 근교 명문 코스 18홀 라운드.', 'Đón xe riêng và trải nghiệm vòng golf 18 hố gần Hà Nội.'],
      ['2일차 · 하롱베이 오션뷰 코스 18홀', 'Ngày 2 · Sân golf hướng vịnh Hạ Long', '하롱베이 절경을 내려다보는 시그니처 코스 라운드 및 해산물 디너.', 'Chơi golf ngắm toàn cảnh vịnh Hạ Long và tiệc hải sản buổi tối.'],
      ['3일차 · 하노이 복귀 라운드 & 로컬 다이닝', 'Ngày 3 · Vòng golf thứ 3 & ẩm thực Hà Nội', '오전 18홀 라운드 후 하노이 시내 5성급 호텔 휴식 및 만찬.', 'Hoàn tất vòng golf thứ 3 và thưởng thức ẩm thực Hà Nội.'],
    ],
    displayOrder: 31,
  },
  {
    slug: 'sig-tour-golf-nhatrang-dalat',
    destination: 'nha-trang',
    extraDestinations: ['da-lat'],
    style: 'outdoor',
    nameKo: '나트랑 해안 & 달랏 고원 4색 프리미엄 골프 투어',
    nameVi: 'Tour Golf Liên Tuyến Biển Nha Trang & Cao Nguyên Đà Lạt',
    summaryKo: '해안 링크스와 시원한 달랏 고원 코스를 함께 즐기는 5일 골프 여정.',
    summaryVi: '5 ngày trải nghiệm tương phản độc đáo giữa sân golf ven biển Nha Trang và cao nguyên Đà Lạt.',
    days: 5,
    priceMode: 'starting',
    priceAmount: 1190000,
    groupSize: 4,
    cover: ASSETS.golf,
    gallery: [ASSETS.golf, ASSETS.stay, ASSETS.tours, ASSETS.car, ASSETS.dining],
    highlights: [
      ['해안 + 고원 2개 도시 명문 코스', 'Kết hợp sân biển & sân cao nguyên'],
      ['도시 간 전용 리무진 직행 이동', 'Xe Limousine riêng nối tuyến 2 thành phố'],
      ['5성급 리조트 & 조식 포함', 'Resort 5 sao kèm bữa sáng'],
    ],
    itinerary: [
      ['1일차 · 나트랑 도착 & 해안 코스 18홀', 'Ngày 1 · Đến Nha Trang & vòng golf ven biển', '깜란 공항 픽업 후 오션뷰 코스 18홀 라운드.', 'Xe riêng đón sân bay Cam Ranh và chơi vòng golf sát biển.'],
      ['2일차 · 달랏 고원 이동 & 소나무 숲 코스', 'Ngày 2 · Lên Đà Lạt & vòng golf giữa rừng thông', '전용 리무진으로 달랏 이동, 시원한 고원 기후 속 18홀 라운드.', 'Di chuyển lên Đà Lạt, trải nghiệm sân golf khí hậu mát lành.'],
      ['3일차 · 달랏 시그니처 라운드 & 와인 디너', 'Ngày 3 · Vòng golf Đà Lạt & tiệc tối cao nguyên', '오전 라운드 후 달랏 스페셜티 카페 및 프라이빗 디너.', 'Chơi golf buổi sáng và dùng bữa tối ấm cúng tại Đà Lạt.'],
    ],
    displayOrder: 32,
  },
  {
    slug: 'sig-tour-golf-saigon-phuquoc',
    destination: 'ho-chi-minh',
    extraDestinations: ['phu-quoc'],
    style: 'outdoor',
    nameKo: '호찌민 · 푸꾸옥 VIP 골프 & 비즈니스 프라이빗',
    nameVi: 'Hành Trình Golf VIP Hồ Chí Minh & Phú Quốc',
    summaryKo: '호찌민 명문 클럽과 푸꾸옥 아일랜드 코스를 잇는 VIP 4일.',
    summaryVi: '4 ngày golf VIP kết hợp sân danh tiếng TP.HCM và sân đảo ngọc Phú Quốc.',
    days: 4,
    priceMode: 'quote-only',
    priceAmount: null,
    groupSize: null,
    cover: ASSETS.golf,
    gallery: [ASSETS.golf, ASSETS.car, ASSETS.stay, ASSETS.dining, ASSETS.spa],
    highlights: [
      ['VIP 골프 클럽 티오프 우선 조율', 'Ưu tiên sắp xếp tee-time giờ đẹp'],
      ['비즈니스 · 접대 맞춤 프라이빗 룸', 'Hỗ trợ phòng riêng tiếp khách'],
      ['항공 · 인원별 1:1 별도 견적', 'Báo giá riêng theo lịch bay & số khách'],
    ],
    itinerary: [
      ['1일차 · 호찌민 명문 클럽 18홀 & 디너', 'Ngày 1 · Sân golf TP.HCM & tiệc tối riêng', '호찌민 도착 후 VIP 라운드 및 프라이빗 레스토랑 만찬.', 'Chơi golf tại TP.HCM và dùng tiệc tối phòng riêng.'],
      ['2일차 · 푸꾸옥 이동 & 아일랜드 코스 라운드', 'Ngày 2 · Bay Phú Quốc & vòng golf đảo ngọc', '푸꾸옥 도착 후 숲과 바다가 어우러진 18홀 라운드.', 'Di chuyển tới Phú Quốc và chinh phục sân golf ven biển.'],
      ['3일차 · 푸꾸옥 2차 라운드 & 선셋 휴양', 'Ngày 3 · Vòng golf thứ 3 & nghỉ dưỡng hoàng hôn', '오전 라운드 후 리조트 스파와 선셋 만찬.', 'Chơi golf buổi sáng và thư giãn Spa đón hoàng hôn.'],
    ],
    displayOrder: 33,
  },

  // ==================== HONEYMOON (4 — style `couple`) ====================
  {
    slug: 'sig-tour-honeymoon-dalat-pine',
    destination: 'da-lat',
    style: 'couple',
    nameKo: '달랏 안개 낀 소나무 숲 & 부티크 빌라 허니문',
    nameVi: 'Đà Lạt Rừng Thông Sương Mờ & Villa Lãng Mạn Cho Cặp Đôi',
    summaryKo: '사계절 봄의 도시 달랏에서 둘만을 위해 설계된 3일 로맨틱 여정.',
    summaryVi: '3 ngày lãng mạn riêng tư giữa rừng thông, hồ sương mờ và villa boutique tại Đà Lạt.',
    days: 3,
    priceMode: 'starting',
    priceAmount: 740000,
    groupSize: 2,
    cover: ASSETS.stay,
    gallery: [ASSETS.stay, ASSETS.spa, ASSETS.dining, ASSETS.exp, ASSETS.car],
    highlights: [
      ['프렌치 부티크 빌라 2박', '2 đêm tại Villa Boutique phong cách Pháp'],
      ['커플 전용 아로마 스파 & 와인 디너', 'Spa cặp đôi & tiệc tối rượu vang'],
      ['스냅 촬영 포인트 프라이빗 드라이브', 'Xe riêng dạo các điểm chụp ảnh thơ mộng'],
    ],
    itinerary: [
      ['1일차 · 달랏 도착 & 부티크 빌라 체크인', 'Ngày 1 · Đến Đà Lạt & nhận phòng Villa', '전용 차량 픽업 후 호수 전망 카페와 로맨틱 웰컴 디너.', 'Xe riêng đón sân bay Liên Khương, thưởng cà phê ngắm hồ và tiệc tối lãng mạn.'],
      ['2일차 · 소나무 숲 드라이브 & 커플 스파', 'Ngày 2 · Dạo rừng thông & liệu trình Spa cặp đôi', '랑비앙 전망, 꽃 정원 산책 후 오후 커플 프라이빗 스파.', 'Tham quan cảnh sắc cao nguyên và thư giãn Spa dành riêng cho hai người.'],
      ['3일차 · 고원 스페셜티 커피 & 공항 샌딩', 'Ngày 3 · Cà phê đặc sản & tiễn sân bay', '여유로운 조식 후 농장 커피 테이스팅 및 공항 이동.', 'Thưởng thức cà phê cao nguyên và xe riêng tiễn ra sân bay.'],
    ],
    homepageRank: 3,
    displayOrder: 40,
  },
  {
    slug: 'sig-tour-honeymoon-phuquoc-sunset',
    destination: 'phu-quoc',
    style: 'couple',
    nameKo: '푸꾸옥 선셋 비치 & 프라이빗 요트 로맨틱 허니문',
    nameVi: 'Phú Quốc Hoàng Hôn Biển Ngọc & Du Thuyền Riêng Cho Hai Người',
    summaryKo: '노을 지는 에메랄드 바다와 풀빌라에서 보내는 4일 커플 휴양.',
    summaryVi: '4 ngày ngọt ngào tại Pool Villa hướng hoàng hôn và du thuyền riêng trên biển Phú Quốc.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 880000,
    groupSize: 2,
    cover: ASSETS.cruise,
    gallery: [ASSETS.cruise, ASSETS.stay, ASSETS.spa, ASSETS.dining, ASSETS.tours],
    highlights: [
      ['선셋 오션 풀빌라 허니문 셋업', 'Trang trí tuần trăng mật tại Pool Villa'],
      ['커플 단독 선셋 샴페인 크루즈', 'Du thuyền champagne hoàng hôn riêng'],
      ['비치 캔들라이트 디너 1회 포함', 'Gồm 1 bữa tối ánh nến trên bãi biển'],
    ],
    itinerary: [
      ['1일차 · 푸꾸옥 도착 & 허니문 빌라 체크인', 'Ngày 1 · Đến Phú Quốc & nhận phòng Pool Villa', '전용 차량 픽업 후 플라워 데코가 준비된 풀빌라에서 휴식.', 'Đón xe riêng và nhận biệt thự trang trí hoa chào mừng cặp đôi.'],
      ['2일차 · 프라이빗 요트 & 비치 캔들 디너', 'Ngày 2 · Du thuyền riêng & tiệc tối bãi biển', '오후 단독 요트 선셋 항해 후 해변 캔들라이트 코스 디너.', 'Ngắm hoàng hôn trên du thuyền riêng và dùng bữa tối ánh nến ven biển.'],
      ['3일차 · 커플 웰니스 스파 & 자유 휴양', 'Ngày 3 · Spa cặp đôi & nghỉ dưỡng tự do', '플로팅 조식과 120분 커플 웰니스 스파로 완벽한 휴식.', 'Bữa sáng nổi tại hồ bơi riêng và liệu trình Spa 120 phút.'],
    ],
    displayOrder: 41,
  },
  {
    slug: 'sig-tour-honeymoon-danang-hoian',
    destination: 'da-nang',
    style: 'couple',
    nameKo: '다낭 · 호이안 등불 야경 로맨틱 커플 투어',
    nameVi: 'Đà Nẵng · Hội An Đêm Hoa Đăng Lãng Mạn',
    summaryKo: '오션뷰 리조트와 호이안 올드타운의 낭만을 담은 4일 커플 여행.',
    summaryVi: '4 ngày lãng mạn kết hợp resort biển Đà Nẵng và đêm hoa đăng phố cổ Hội An.',
    days: 4,
    priceMode: 'starting',
    priceAmount: 790000,
    groupSize: 2,
    cover: ASSETS.dining,
    gallery: [ASSETS.dining, ASSETS.stay, ASSETS.exp, ASSETS.spa, ASSETS.tours],
    highlights: [
      ['미케비치 오션 스위트 숙박', 'Nghỉ dưỡng Ocean Suite biển Mỹ Khê'],
      ['호이안 투본강 프라이빗 나룻배', 'Thuyền riêng thả hoa đăng sông Thu Bồn'],
      ['루프탑 · 리버사이드 커플 다이닝', 'Ẩm thực lãng mạn ven sông & rooftop'],
    ],
    itinerary: [
      ['1일차 · 공항 픽업 & 오션뷰 체크인', 'Ngày 1 · Đón sân bay & nhận phòng hướng biển', '전용 차량 픽업 후 선짜 반도 드라이브와 오션뷰 디너.', 'Xe riêng đón về resort và ngắm hoàng hôn bán đảo Sơn Trà.'],
      ['2일차 · 호이안 감성 투어 & 등불 야경', 'Ngày 2 · Phố cổ Hội An & đêm đèn lồng', '오후 호이안 골목 산책, 소원배 체험 및 커플 다이닝.', 'Dạo phố cổ Hội An, thả đèn hoa đăng và dùng bữa tối riêng tư.'],
      ['3일차 · 커플 아로마 스파 & 비치 휴양', 'Ngày 3 · Spa cặp đôi & thư giãn biển', '여유로운 조식 후 아로마 테라피와 자유 해변 휴식.', 'Thư giãn liệu trình Spa cặp đôi và tận hưởng biển Mỹ Khê.'],
    ],
    displayOrder: 42,
  },
  {
    slug: 'sig-tour-honeymoon-sapa-clouds',
    destination: 'sa-pa',
    style: 'couple',
    nameKo: '사파 구름 위의 마운틴 리트리트 허니문',
    nameVi: 'Sa Pa Khu Nghỉ Dưỡng Trên Mây Dành Cho Cặp Đôi',
    summaryKo: '계곡 구름을 내려다보는 사파 5성급 마운틴 리조트 3일 커플 여행.',
    summaryVi: '3 ngày bình yên bên nhau tại khu nghỉ dưỡng trên mây nhìn xuống thung lũng Mường Hoa.',
    days: 3,
    priceMode: 'starting',
    priceAmount: 760000,
    groupSize: 2,
    cover: ASSETS.tours,
    gallery: [ASSETS.tours, ASSETS.stay, ASSETS.spa, ASSETS.car, ASSETS.dining],
    highlights: [
      ['마운틴뷰 럭셔리 리조트 2박', '2 đêm resort 5 sao hướng thung lũng mây'],
      ['판시판 케이블카 프라이빗 동행', 'Chinh phục Fansipan riêng tư'],
      ['전통 약초 허브 배스 & 벽난로 디너', 'Tắm lá thuốc bản địa & bữa tối ấm cúng'],
    ],
    itinerary: [
      ['1일차 · 전용 리무진 사파 이동 & 체크인', 'Ngày 1 · Xe Limousine riêng lên Sa Pa', '하노이 출발 전용 리무진으로 사파 도착 후 구름 전망 애프터눈 티.', 'Di chuyển bằng xe Limousine riêng lên Sa Pa và thưởng trà ngắm mây.'],
      ['2일차 · 판시판 정상 & 계곡 파노라마', 'Ngày 2 · Đỉnh Fansipan & thung lũng Mường Hoa', '케이블카로 판시판 전망 감상 후 커플 허브 스파 및 디너.', 'Khám phá đỉnh Fansipan và thư giãn tắm lá thuốc bản địa.'],
      ['3일차 · 깟깟 마을 산책 & 복귀', 'Ngày 3 · Dạo bản vùng cao & trở về', '아침 안개 산책 후 전용 차량으로 편안하게 복귀.', 'Tản bộ buổi sáng trong sương và xe riêng đưa về Hà Nội.'],
    ],
    displayOrder: 43,
  },

  // ==================== DISCOVERY (4 — style `culture`) ====================
  {
    slug: 'sig-tour-discovery-hanoi-ninhbinh',
    destination: 'ha-noi',
    extraDestinations: ['ninh-binh'],
    style: 'culture',
    nameKo: '하노이 천년 고도 · 닌빈 짱안 프라이빗 디스커버리',
    nameVi: 'Khám Phá Di Sản Hà Nội & Tràng An Ninh Bình Riêng Tư',
    summaryKo: '하노이 36거리 역사와 닌빈 짱안 유네스코 수로를 잇는 3일 문화 여정.',
    summaryVi: '3 ngày khám phá chiều sâu văn hóa Hà Nội và di sản sông nước Tràng An bằng xe riêng.',
    days: 3,
    priceMode: 'starting',
    priceAmount: 520000,
    groupSize: 2,
    cover: ASSETS.exp,
    gallery: [ASSETS.exp, ASSETS.tours, ASSETS.dining, ASSETS.guide, ASSETS.car],
    highlights: [
      ['짱안 유네스코 프라이빗 나룻배', 'Thuyền riêng khám phá Tràng An'],
      ['하노이 문묘 · 올드쿼터 스토리텔링', 'Văn Miếu & 36 phố phường cùng HDV'],
      ['정통 북부 로컬 미식 큐레이션', 'Trải nghiệm ẩm thực đặc sản miền Bắc'],
    ],
    itinerary: [
      ['1일차 · 하노이 고도 역사 · 미식 산책', 'Ngày 1 · Di sản & ẩm thực phố cổ Hà Nội', '전담 가이드와 문묘, 호안끼엠, 구시가지 에그커피 살롱을 탐방합니다.', 'Tham quan Văn Miếu, hồ Hoàn Kiếm và thưởng thức cà phê trứng Hà Nội.'],
      ['2일차 · 닌빈 짱안 나룻배 & 항무아 전망', 'Ngày 2 · Du ngoạn Tràng An & Hang Múa', '전용 차량으로 닌빈 이동, 짱안 석회암 동굴 보트와 항무아 파노라마 감상.', 'Đi thuyền riêng xuyên hang động Tràng An và ngắm toàn cảnh từ Hang Múa.'],
      ['3일차 · 로컬 공예 공방 & 공항 샌딩', 'Ngày 3 · Làng nghề thủ công & tiễn sân bay', '하노이 근교 전통 공예 체험 후 항공편에 맞춰 전용 샌딩.', 'Trải nghiệm làng nghề truyền thống và xe riêng tiễn sân bay.'],
    ],
    displayOrder: 50,
  },
  {
    slug: 'sig-tour-discovery-hue-imperial',
    destination: 'hue',
    style: 'culture',
    nameKo: '후에 응우옌 황성 · 향강 로열 헤리티지 투어',
    nameVi: 'Huế Kinh Thành Triều Nguyễn & Dòng Sông Hương Di Sản',
    summaryKo: '유네스코 세계유산 후에 황성과 황제릉, 궁중 미식을 깊이 만나는 3일.',
    summaryVi: '3 ngày khám phá Đại Nội Huế, lăng tẩm hoàng gia và tinh hoa ẩm thực cung đình.',
    days: 3,
    priceMode: 'starting',
    priceAmount: 490000,
    groupSize: 2,
    cover: ASSETS.tickets,
    gallery: [ASSETS.tickets, ASSETS.exp, ASSETS.dining, ASSETS.guide, ASSETS.car],
    highlights: [
      ['후에 황성 · 카이딘릉 도슨트 투어', 'Thuyết minh chuyên sâu Đại Nội & Lăng tẩm'],
      ['향강 프라이빗 보트 로열 티타임', 'Thưởng trà trên thuyền sông Hương'],
      ['후에 전통 궁중 정찬 체험', 'Thưởng thức ẩm thực cung đình Huế'],
    ],
    itinerary: [
      ['1일차 · 후에 도착 & 향강 선셋 보트', 'Ngày 1 · Đến Huế & thuyền hoàng hôn sông Hương', '전용 차량 픽업 후 천무사(티엔무 사원)와 향강 노을 유람.', 'Tham quan chùa Thiên Mụ và ngắm hoàng hôn trên sông Hương.'],
      ['2일차 · 응우옌 황성 & 황제릉 깊이 보기', 'Ngày 2 · Đại Nội Huế & Lăng Khải Định', '역사 전문 가이드 동행 황성 투어와 궁중 정찬 디너.', 'Khám phá Đại Nội, Lăng Khải Định cùng chuyên gia và tiệc cung đình.'],
      ['3일차 · 전통 향 마을 & 로컬 시장 산책', 'Ngày 3 · Làng hương Thủy Xuân & nét xưa cố đô', '후에 공예 마을 체험 후 공항 또는 다낭 전용 이동.', 'Trải nghiệm làng hương truyền thống và xe riêng đưa đi sân bay/Đà Nẵng.'],
    ],
    displayOrder: 51,
  },
  {
    slug: 'sig-tour-discovery-sapa-highland',
    destination: 'sa-pa',
    style: 'culture',
    nameKo: '사파 므엉호아 계곡 · 소수민족 로컬 디스커버리',
    nameVi: 'Sa Pa Thung Lũng Mường Hoa & Văn Hóa Bản Địa',
    summaryKo: '계단식 논 트레킹과 몽족 · 자오족 마을 문화를 만나는 3일 단독 여정.',
    summaryVi: '3 ngày khám phá ruộng bậc thang Mường Hoa và đời sống văn hóa vùng cao Tây Bắc.',
    days: 3,
    priceMode: 'starting',
    priceAmount: 560000,
    groupSize: 2,
    cover: ASSETS.guide,
    gallery: [ASSETS.guide, ASSETS.tours, ASSETS.exp, ASSETS.car, ASSETS.dining],
    highlights: [
      ['므엉호아 계곡 프라이빗 라이트 트레킹', 'Trekking nhẹ nhàng thung lũng Mường Hoa'],
      ['소수민족 전통 직조 · 염색 체험', 'Trải nghiệm dệt thổ cẩm truyền thống'],
      ['로컬 전담 가이드 & 전용 차량', 'HDV bản địa & xe riêng xuyên suốt'],
    ],
    itinerary: [
      ['1일차 · 사파 도착 & 깟깟 마을 탐방', 'Ngày 1 · Đến Sa Pa & khám phá bản Cát Cát', '전용 차량으로 사파 도착 후 계곡 전망 숙소 체크인 및 마을 산책.', 'Đến Sa Pa, nhận phòng view thung lũng và dạo bước bản Cát Cát.'],
      ['2일차 · 라오차이 · 따반 계단식 논 투어', 'Ngày 2 · Ruộng bậc thang Lao Chải – Tả Van', '현지 가이드와 함께하는 계단식 논 산책과 로컬 가정식 런치.', 'Đi bộ xuyên thung lũng ruộng bậc thang và thưởng thức ẩm thực bản địa.'],
      ['3일차 · 판시판 전망 & 하노이 복귀', 'Ngày 3 · Ngắm mây Fansipan & trở về', '오전 케이블카 전망 감상 후 전용 차량으로 복귀.', 'Chiêm ngưỡng đỉnh Fansipan và xe riêng đưa về Hà Nội.'],
    ],
    displayOrder: 52,
  },
  {
    slug: 'sig-tour-discovery-saigon-mekong',
    destination: 'ho-chi-minh',
    style: 'culture',
    nameKo: '호찌민 아카이브 시티 · 메콩 델타 프라이빗 투어',
    nameVi: 'Hồ Chí Minh Kiến Trúc Di Sản & Sông Nước Mê Kông',
    summaryKo: '사이공 프렌치 아키텍처와 메콩 델타 수로를 전용 보트로 탐방하는 3일.',
    summaryVi: '3 ngày khám phá kiến trúc Sài Gòn cổ điển và miệt vườn sông nước Mê Kông bằng cano riêng.',
    days: 3,
    priceMode: 'starting',
    priceAmount: 510000,
    groupSize: 2,
    cover: ASSETS.tours,
    gallery: [ASSETS.tours, ASSETS.cruise, ASSETS.dining, ASSETS.exp, ASSETS.car],
    highlights: [
      ['메콩 델타 프라이빗 스피드보트', 'Cano cao tốc riêng khám phá Mê Kông'],
      ['사이공 프렌치 아키텍처 도슨트', 'Tour kiến trúc Pháp cổ tại trung tâm'],
      ['사이공강 야경 디너 크루즈 옵션', 'Tùy chọn du thuyền ăn tối sông Sài Gòn'],
    ],
    itinerary: [
      ['1일차 · 사이공 근대 건축 & 로컬 미식', 'Ngày 1 · Di sản kiến trúc & ẩm thực Sài Gòn', '중앙우체국, 노트르담 성당, 로컬 스페셜티 커피와 디너 투어.', 'Tham quan Bưu điện Trung tâm, Nhà thờ Đức Bà và ẩm thực đặc sắc.'],
      ['2일차 · 메콩 델타 프라이빗 보트 탐험', 'Ngày 2 · Cano riêng khám phá miền tây Mê Kông', '전용 스피드보트로 야자수 수로 탐험, 과수원 시식 및 로컬 런치.', 'Xuôi dòng Mê Kông bằng cano riêng, thăm miệt vườn và dùng bữa trưa bản địa.'],
      ['3일차 · 아트 갤러리 · 마켓 산책 & 샌딩', 'Ngày 3 · Không gian nghệ thuật & tiễn sân bay', '호찌민 감성 카페와 로컬 공예 숍 방문 후 공항 샌딩.', 'Khám phá không gian sáng tạo Sài Gòn và xe riêng tiễn sân bay.'],
    ],
    displayOrder: 53,
  },
];

function deterministicId(key: string) {
  const hash = createHash('sha256').update('superez/signature-tours/v1/' + key).digest('hex');
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-5${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

const root = resolve(import.meta.dirname, '../../../../.local/postgres');
const cluster = resolve(root, 'dev-data');
const [, marker, , port] = (await readFile(resolve(cluster, 'postmaster.pid'), 'utf8')).split(/\r?\n/);
assert.equal(resolve(marker).toLowerCase(), cluster.toLowerCase());
assert.equal(port, '55431');

const dsn = process.env.INTEGRATION_MIGRATION_URL ?? '';
const parsed = URL.parse(dsn);
assert.ok(parsed && parsed.hostname === '127.0.0.1' && parsed.port === '55431' && parsed.pathname === '/superez_lead_dev',
  'Expected local development superez_lead_dev DSN');

const pool = new pg.Pool({ connectionString: parsed.href });

try {
  const summary = await transaction(pool, async (db) => {
    let upserted = 0;

    // Ensure existing `shop03-demo-private-tours` is Homepage Featured #2 (position 1) and has 5 gallery images
    const existingTourRes = await db.query(
      "SELECT id FROM superez_catalog.products WHERE slug = 'shop03-demo-private-tours' AND illustrative"
    );
    const existingTourId = existingTourRes.rows[0]?.id as string | undefined;
    if (existingTourId) {
      await db.query(
        "INSERT INTO superez_catalog.product_placements (product_id, placement, position) VALUES ($1, 'homepage', 1) ON CONFLICT (product_id, placement) DO UPDATE SET position = 1",
        [existingTourId]
      );
    }

    const seededIds: string[] = existingTourId ? [existingTourId] : [];

    for (const seed of SIGNATURE_TOUR_SEEDS) {
      const productId = deterministicId(seed.slug);
      const durationMinutes = seed.days * 24 * 60;
      const priceUnit = seed.priceMode === 'quote-only' ? null : 'person';

      const seeded = await db.query(
        `INSERT INTO superez_catalog.products
          (id, category_id, slug, primary_destination_id, name_ko, name_vi, summary_ko, summary_vi,
           overview_ko, overview_vi, cover_url, cover_alt_ko, cover_alt_vi, service_format, duration_minutes,
           price_mode, price_amount, price_unit, price_group_size, publication, sales_status, illustrative,
           first_published_at, display_order)
         VALUES ($1, 'private-tours', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'multi-day', $13,
           $14, $15, $16, $17, 'published', 'closed', true, '2026-12-02T00:00:00Z', $18)
         ON CONFLICT (id) DO UPDATE SET
           primary_destination_id = EXCLUDED.primary_destination_id,
           name_ko = EXCLUDED.name_ko, name_vi = EXCLUDED.name_vi,
           summary_ko = EXCLUDED.summary_ko, summary_vi = EXCLUDED.summary_vi,
           overview_ko = EXCLUDED.overview_ko, overview_vi = EXCLUDED.overview_vi,
           cover_url = EXCLUDED.cover_url, cover_alt_ko = EXCLUDED.cover_alt_ko, cover_alt_vi = EXCLUDED.cover_alt_vi,
           duration_minutes = EXCLUDED.duration_minutes,
           price_mode = EXCLUDED.price_mode, price_amount = EXCLUDED.price_amount,
           price_unit = EXCLUDED.price_unit, price_group_size = EXCLUDED.price_group_size,
           display_order = EXCLUDED.display_order
         WHERE superez_catalog.products.illustrative`,
        [
          productId, seed.slug, seed.destination, seed.nameKo, seed.nameVi, seed.summaryKo, seed.summaryVi,
          `${seed.summaryKo} 본 상품은 화면 검증용 예시 투어이며 실시간 예약 및 결제가 진행되지 않습니다.`,
          `${seed.summaryVi} Đây là tour mẫu phục vụ duyệt giao diện, chưa mở bán hoặc thu phí trực tuyến.`,
          seed.cover, `${seed.nameKo} 대표 이미지`, `Ảnh đại diện ${seed.nameVi}`,
          durationMinutes, seed.priceMode, seed.priceAmount, priceUnit, seed.groupSize, seed.displayOrder,
        ]
      );
      if (!seeded.rowCount) continue;
      seededIds.push(productId);
      upserted += 1;

      // Additional destinations
      for (const extraDest of seed.extraDestinations ?? []) {
        await db.query(
          'INSERT INTO superez_catalog.product_destinations (product_id, destination_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [productId, extraDest]
        );
      }

      // Style
      await db.query(
        'INSERT INTO superez_catalog.product_styles (product_id, style) VALUES ($1, $2) ON CONFLICT DO NOTHING',
        [productId, seed.style]
      );

      // 5 Gallery media items
      for (const [pos, url] of seed.gallery.slice(0, 5).entries()) {
        await db.query(
          `INSERT INTO superez_catalog.product_media (id, product_id, kind, url, alt_ko, alt_vi, position)
           VALUES ($1, $2, 'image', $3, $4, $5, $6)
           ON CONFLICT (id) DO UPDATE SET url = EXCLUDED.url, position = EXCLUDED.position`,
          [deterministicId(`${seed.slug}/media/${pos}`), productId, url, `${seed.nameKo} 이미지 ${pos + 1}`, `${seed.nameVi} ảnh ${pos + 1}`, pos]
        );
      }

      // Highlights, Included, Excluded, Itinerary Sections, Policies, FAQs
      const contentRows: [string, number, string | null, string | null, string, string][] = [
        ...seed.highlights.map(([ko, vi], idx): [string, number, string | null, string | null, string, string] => ['highlight', idx, null, null, ko, vi]),
        ['included', 0, null, null, '전 일정 100% 우리 일행 단독 차량 및 전담 기사', 'Xe riêng 100% cùng tài xế chuyên trách trọn hành trình'],
        ['included', 1, null, null, '한국어 가능 로컬 전담 가이드 동행 및 일정 케어', 'Hướng dẫn viên bản địa thông thạo tiếng Hàn đồng hành'],
        ['included', 2, null, null, '일정표상 엄선된 식사 · 입장권 · 생수 제공 (예시 구성)', 'Các bữa ăn, vé tham quan và nước uống theo chương trình minh họa'],
        ['excluded', 0, null, null, '국제선 왕복 항공권 및 개인 여행자 보험', 'Vé máy bay khứ hồi quốc tế và bảo hiểm du lịch cá nhân'],
        ['excluded', 1, null, null, '개인 경비, 매너 팁 및 실시간 온라인 결제', 'Chi phí cá nhân, tiền tip và thanh toán trực tuyến'],
        ...seed.itinerary.map(([hKo, hVi, bKo, bVi], idx): [string, number, string | null, string | null, string, string] => ['section', idx, hKo, hVi, bKo, bVi]),
        ['policy', 0, '취소 및 변경 안내 (예시)', 'Chính sách hủy & đổi lịch (Minh họa)', '본 상품은 검토용 예시 데이터입니다. 실제 취소 · 환불 규정은 상품 출시 시 확정 공지됩니다.', 'Đây là dữ liệu mẫu kiểm thử. Điều kiện hủy/đổi chính thức sẽ được công bố khi mở bán.'],
        ['policy', 1, '성수기 및 추가 요금 안내', 'Lưu ý mùa cao điểm & phụ thu', '베트남 공휴일 및 야간 항공편 픽업 시 별도 추가 요금이 발생할 수 있으며 상담 시 사전 안내합니다.', 'Các dịp lễ Tết hoặc đón đêm muộn có thể phát sinh phụ thu và được thông báo trước khi chốt.'],
        ['faq', 0, '다른 일행과 합류하는 조인 투어인가요?', 'Tour có ghép đoàn với khách lạ không?', '아니요. 슈퍼 이지 투어의 모든 프라이빗 투어는 100% 우리 일행 단독으로만 진행됩니다.', 'Không. Mọi tour riêng của Super EZ Tour đều vận hành 100% riêng tư cho đoàn của Quý khách.'],
        ['faq', 1, '일정이나 숙소 등급을 변경할 수 있나요?', 'Có thể điều chỉnh lịch trình hoặc hạng khách sạn không?', '출발일과 인원에 맞춰 숙소 등급, 식사, 동선을 자유롭게 1:1 맞춤 조정할 수 있습니다.', 'Quý khách có thể tùy chỉnh hạng phòng, bữa ăn và nhịp độ lịch trình khi trao đổi 1:1.'],
      ];

      for (const [kind, pos, hKo, hVi, bKo, bVi] of contentRows) {
        await db.query(
          `INSERT INTO superez_catalog.product_content (id, product_id, kind, heading_ko, heading_vi, body_ko, body_vi, position)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO UPDATE SET heading_ko = EXCLUDED.heading_ko, heading_vi = EXCLUDED.heading_vi, body_ko = EXCLUDED.body_ko, body_vi = EXCLUDED.body_vi`,
          [deterministicId(`${seed.slug}/content/${kind}/${pos}`), productId, kind, hKo, hVi, bKo, bVi, pos]
        );
      }

      // Placements (Homepage featured for top 4, Marketplace for all 20)
      if (seed.homepageRank !== undefined) {
        await db.query(
          `INSERT INTO superez_catalog.product_placements (product_id, placement, position)
           VALUES ($1, 'homepage', $2) ON CONFLICT (product_id, placement) DO UPDATE SET position = EXCLUDED.position`,
          [productId, seed.homepageRank]
        );
      }
      await db.query(
        `INSERT INTO superez_catalog.product_placements (product_id, placement, position)
         VALUES ($1, 'marketplace', $2) ON CONFLICT (product_id, placement) DO UPDATE SET position = EXCLUDED.position`,
        [productId, seed.displayOrder]
      );
    }

    // Cross-link 3 related private tours for each seeded tour
    for (let i = 0; i < seededIds.length; i++) {
      const sourceId = seededIds[i];
      for (let offset = 1; offset <= 3; offset++) {
        const targetId = seededIds[(i + offset) % seededIds.length];
        if (targetId === sourceId) continue;
        await db.query(
          `INSERT INTO superez_catalog.related_products (product_id, related_id, position)
           VALUES ($1, $2, $3) ON CONFLICT (product_id, related_id) DO NOTHING`,
          [sourceId, targetId, offset + 2]
        );
      }
    }

    const { rows: counts } = await db.query(`
      SELECT s.style, count(*)::int AS total
      FROM superez_catalog.products p
      JOIN superez_catalog.product_styles s ON s.product_id = p.id
      WHERE p.category_id = 'private-tours' AND p.publication = 'published'
      GROUP BY s.style ORDER BY s.style
    `);
    return { upserted, publishedPrivateToursByStyle: counts };
  });

  console.log(JSON.stringify(summary, null, 2));
} finally {
  await pool.end();
}
