/**
 * WEB-PQ — SC05 / THREE ISLANDS UNIFICATION (`cum-ba-dao`)
 * Concept: THREE ISLANDS — ONE JOURNEY
 *   VI: Ba hòn đảo · Một hành trình
 *   KO: 세 개의 섬, 하나의 여정
 *
 * Unifies the 3 southern An Thoi snorkeling & island-hopping islets:
 *   01. Hòn Móng Tay  (id: 'hon-mong-tay')
 *   02. Hòn Gầm Ghì   (id: 'hon-gam-ghi')
 *   03. Hòn Mây Rút   (id: 'hon-may-rut' — Trong & Ngoài)
 *
 * Leaves Hòn Thơm (`hon-thom`, cable car island) and all 4 main-island regions untouched.
 * Zero fake prices, zero fake restaurants, zero duplicated images across the 3 islands.
 */

export const THREE_ISLANDS_WORLD_ID = 'cum-ba-dao';
export const THREE_ISLANDS_SERVICES_ROUTE = '/destinations/phu-quoc/itinerary';
export const LEGACY_THREE_ISLAND_IDS = Object.freeze([
  'hon-mong-tay',
  'hon-gam-ghi',
  'hon-may-rut',
]);

export const THREE_ISLANDS_COPY = Object.freeze({
  ko: {
    eyebrow: 'AN THOI ARCHIPELAGO · CLUSTER 06',
    title: '세 개의 섬, 하나의 여정',
    subtitle: '혼몽따이 · 혼감기 · 혼메이룻 — 배 한 척으로 이어지는 남부 에메랄드빛 항해',
    backMap: '지도로 돌아가기',
    servicesCta: '푸꾸옥 서비스',
    resetEqual: '3섬 함께 보기',
    scrollCue: '스크롤하여 각 섬을 차례로 펼쳐 보거나, 원하는 섬을 직접 선택하세요',
    labels: {
      highlights: '핵심 풍경',
      activities: '추천 활동',
      gallery: '세부 풍경',
      tip: '여행자 안내',
      dining: '식사 · 휴식 안내',
    },
    ending: {
      eyebrow: 'ONE JOURNEY COMPLETE',
      title: '하나의 항해로 만나는 안토이 남부 세 섬',
      body: '투명한 혼몽따이 해변, 산호초를 품은 혼감기, 느린 여유가 머무는 혼메이룻까지 — 지도로 돌아가 다른 권역을 둘러보거나 어울리는 서비스를 확인해 보세요.',
      returnBtn: '지도로 돌아가기',
      servicesBtn: 'Khám phá dịch vụ →'.replace('Khám phá dịch vụ →', '서비스 둘러보기'),
    },
    colophon: '사진 안내: Wikimedia Commons (CC0), NOAA Public Domain 및 Super EZ Tour 에디토리얼 시각화 조합.',
  },
  vi: {
    eyebrow: 'QUẦN ĐẢO AN THỚI · KHU VỰC 06',
    title: 'Ba hòn đảo · Một hành trình',
    subtitle: 'Hòn Móng Tay · Hòn Gầm Ghì · Hòn Mây Rút — nối liền trong cùng một chuyến cano giữa biển ngọc phía Nam',
    backMap: 'Quay lại bản đồ',
    servicesCta: 'Dịch vụ Phú Quốc',
    resetEqual: 'Xem cả 3 đảo',
    scrollCue: 'Cuộn trang để lần lượt mở rộng từng đảo, hoặc chạm trực tiếp vào hòn đảo bạn muốn xem',
    labels: {
      highlights: 'Điểm khám phá',
      activities: 'Hoạt động trải nghiệm',
      gallery: 'Ảnh chi tiết',
      tip: 'Lưu ý hữu ích',
      dining: 'Ăn uống & nghỉ ngơi',
    },
    ending: {
      eyebrow: 'KẾT THÚC HÀNH TRÌNH BA ĐẢO',
      title: 'Trọn vẹn một nhịp sóng qua ba hòn đảo An Thới',
      body: 'Từ bãi cát trong trẻo Hòn Móng Tay, rạn san hô Hòn Gầm Ghì đến khoảng nghỉ êm dịu Hòn Mây Rút — quay lại bản đồ để khám phá tiếp hoặc xem gợi ý dịch vụ phù hợp.',
      returnBtn: 'Trở về bản đồ',
      servicesBtn: 'Khám phá dịch vụ',
    },
    colophon: 'Nguồn hình ảnh: kết hợp tư liệu mở Wikimedia Commons (CC0), NOAA Public Domain và hình ảnh biên tập Super EZ Tour.',
  },
});

export const THREE_ISLANDS_DATA = Object.freeze([
  {
    id: 'hon-mong-tay',
    code: '01',
    accent: '#4CC2B9',
    targetProgress: 0.25, // Midpoint of 15–35% window
    heroMediaKey: 'living-beach-panorama',
    heroPosition: '50% 56%',
    galleryKeys: ['living-beach-panorama', 'north-rach-vem-shore-real', 'postcard-detail-wooden-boat'],
    activities: ['canoe', 'swim', 'photo'],
    ko: {
      name: '혼몽따이 섬',
      en: 'Hòn Móng Tay',
      tag: '옥빛 백사장 · 포토 스팟',
      shortLine: '투명한 에메랄드빛 만과 고운 모래 해변',
      intro:
        '안토이 군도 남부에 자리한 혼몽따이는 맑은 물빛과 부드러운 백사장이 맞닿아 수영과 사진 촬영을 즐기기 좋은 첫 번째 정거장입니다.',
      highlights: [
        '얕고 투명한 옥빛 연안에서의 해수욕',
        '하늘과 바다가 맞닿는 자연 해변 촬영 구도',
        '스피드보트로 닿는 탁 트인 군도 전경',
      ],
      activityLabels: ['카노 섬 투어', '해수욕', '사진 촬영'],
      diningNote: '상설 대형 식당 없이 투어 일정 내 인근 정박 섬이나 선상 식사로 이어집니다.',
      tip: '건기(11~4월) 오전 시간대 파도가 잔잔해 물빛이 가장 맑습니다. 북부 동명 지명과 다른 남부 군도 위치입니다.',
    },
    vi: {
      name: 'Hòn Móng Tay',
      en: 'Island 01 · Turquoise Lagoon',
      tag: 'Cát trắng · Biển xanh ngọc',
      shortLine: 'Vịnh nước trong vắt và bãi cát ngắn nguyên sơ',
      intro:
        'Nằm ở phía Đông cụm đảo nhỏ An Thới, Hòn Móng Tay mở đầu hành trình bằng bãi cát trắng mịn, mặt nước nông trong veo và không gian thoáng đãng lý tưởng để tắm biển và chụp ảnh.',
      highlights: [
        'Làn nước xanh ngọc êm dịu phù hợp tắm biển',
        'Góc chụp rộng hướng ra quần đảo và bầu trời mở',
        'Cập đảo nhanh gọn trong tuyến cano phía Nam',
      ],
      activityLabels: ['Cano khám phá đảo', 'Tắm biển', 'Chụp ảnh'],
      diningNote: 'Đảo giữ nét tự nhiên, không có nhà hàng lớn cố định; bữa ăn thường sắp xếp tại điểm dừng tiếp theo trong hành trình.',
      tip: 'Buổi sáng mùa khô (tháng 11–4) biển êm và màu nước trong nhất. Lưu ý đây là Hòn Móng Tay phía Nam quần đảo An Thới.',
    },
  },
  {
    id: 'hon-gam-ghi',
    code: '02',
    accent: '#0FA3B1',
    targetProgress: 0.45, // Midpoint of 35–55% window
    heroMediaKey: 'underwater-coral-kingdom',
    heroPosition: '50% 54%',
    galleryKeys: ['underwater-coral-kingdom', 'climate-coral-reef', 'underwater-coral-macro'],
    activities: ['canoe', 'snorkel', 'photo'],
    ko: {
      name: '혼감기 섬',
      en: 'Hòn Gầm Ghì',
      tag: '자연 산호 해역 · 스노클링',
      shortLine: '햇빛이 스며드는 수중 산호초 포인트',
      intro:
        '안토이 군도 중앙 남단의 혼감기 해역은 투명한 햇살 아래 자연 산호초를 관찰하는 대표 스노클링 지점입니다. 산호를 밟거나 만지지 않는 책임 있는 관람이 필수입니다.',
      highlights: [
        '햇빛이 얕은 수면 아래로 닿는 산호초 해역',
        '가이드 안전 브리핑과 함께하는 스노클링',
        '산호 보호 수칙을 지키는 친환경 해양 관찰',
      ],
      activityLabels: ['카노 섬 투어', '스노클링', '수중 사진'],
      diningNote: '혼감기에는 상설 식당이나 별도 향토 음식이 없습니다. 식사는 투어 선박 또는 인근 섬(혼메이룻 등)에서 진행됩니다.',
      tip: '구명조끼를 착용하고 산호 위를 밟지 마세요. 실제 수중 시야는 당일 파도와 날씨에 따라 달라집니다.',
    },
    vi: {
      name: 'Hòn Gầm Ghì',
      en: 'Island 02 · Coral Sanctuary',
      tag: 'Rạn san hô · Snorkeling',
      shortLine: 'Điểm hẹn lặn ngắm san hô dưới làn nước đón sáng',
      intro:
        'Nằm ở trung tâm phía Nam cụm ba đảo, vùng nước quanh Hòn Gầm Ghì là điểm lặn ngắm san hô quen thuộc. Trải nghiệm luôn gắn liền với nguyên tắc bảo tồn: tuyệt đối không giẫm, chạm hay bẻ san hô.',
      highlights: [
        'Vùng rạn san hô nông đón ánh nắng tự nhiên',
        'Snorkeling an toàn kèm áo phao và kính lặn',
        'Thực hành du lịch biển có trách nhiệm, bảo vệ rạn',
      ],
      activityLabels: ['Cano khám phá đảo', 'Lặn ngắm san hô', 'Chụp ảnh'],
      diningNote: 'Hòn Gầm Ghì không có nhà hàng cố định hay đặc sản riêng trên đảo; bữa ăn được bố trí trên tàu hoặc tại đảo dừng kế tiếp.',
      tip: 'Ưu tiên kem chống nắng thân thiện san hô và giữ khoảng cách an toàn khi nổi trên mặt nước. Tầm nhìn thực tế phụ thuộc thời tiết.',
    },
  },
  {
    id: 'hon-may-rut',
    code: '03',
    accent: '#E7AD68',
    targetProgress: 0.65, // Midpoint of 55–75% window
    heroMediaKey: 'living-island-panorama',
    heroPosition: '50% 48%',
    galleryKeys: ['living-island-panorama', 'culinary-dinner-sea', 'culinary-seafood-grill'],
    activities: ['canoe', 'swim', 'rest', 'seafood', 'photo'],
    ko: {
      name: '혼메이룻 섬',
      en: 'Hòn Mây Rút (Trong & Ngoài)',
      tag: '여유로운 휴식 · 해산물 식사',
      shortLine: '두 개의 섬으로 나뉜 느린 바다의 쉼터',
      intro:
        '안쪽의 혼메이룻 쫑(Trong)과 바깥쪽 혼메이룻 응오아이(Ngoài)로 구성된 마지막 정거장입니다. 물놀이 후 그늘에서 쉬거나 투어 포함 해산물 식사를 나누며 하루를 차분히 마무리합니다.',
      highlights: [
        '혼메이룻 쫑: 해변 휴식과 점심 식사가 가능한 넓은 모래밭',
        '혼메이룻 응오아이: 더 한적하고 자연스러운 바위·해안 풍경',
        '수영, 사진 촬영 및 여유로운 그늘 휴식',
      ],
      activityLabels: ['카노 섬 투어', '해수욕', '휴식', '해산물 식사', '사진 촬영'],
      diningNote: '실제 투어 서비스 지원 시 혼메이룻 쫑 등 지정 거점에서 신선한 해산물 점심 식사를 즐깁니다. (구성은 상품별 상이)',
      tip: '예약 전 정박 섬(쫑/응오아이)과 점심 식사 포함 여부를 확인하면 한층 여유로운 하루가 됩니다.',
    },
    vi: {
      name: 'Hòn Mây Rút',
      en: 'Island 03 · Trong & Ngoài',
      tag: 'Nghỉ ngơi · Ẩm thực biển',
      shortLine: 'Khoảng nghỉ êm dịu gồm hai đảo Trong & Ngoài',
      intro:
        'Gồm Hòn Mây Rút Trong (nhộn nhịp hơn, thuận tiện nghỉ trưa) và Hòn Mây Rút Ngoài (nhỏ và yên ả hơn), đây là điểm dừng lý tưởng để thư giãn dưới bóng dừa và dùng bữa hải sản sau buổi sáng khám phá biển.',
      highlights: [
        'Hòn Mây Rút Trong: bãi cát thoai thoải, không gian nghỉ & ăn trưa',
        'Hòn Mây Rút Ngoài: nét mộc mạc, yên tĩnh ngắm gió biển khơi',
        'Tắm biển, chụp ảnh và nghỉ ngơi chậm rãi cuối hành trình',
      ],
      activityLabels: ['Cano khám phá đảo', 'Tắm biển', 'Nghỉ ngơi', 'Ẩm thực biển', 'Chụp ảnh'],
      diningNote: 'Tùy gói dịch vụ thực tế, du khách có thể thưởng thức bữa trưa hải sản tươi tại Hòn Mây Rút Trong hoặc điểm dừng chỉ định.',
      tip: 'Khả năng cập đảo ngoài (Ngoài) phụ thuộc sóng biển và thủy triều; hãy kiểm tra rõ thực đơn và điểm dừng khi chọn dịch vụ.',
    },
  },
]);

/**
 * Pure smoothstep interpolation for the shared GSAP ScrollTrigger timeline:
 *   00–15%: Equal 33.33% / 33.33% / 33.33%
 *   15–35%: Island 01 expands to 60% (others 20% / 20%)
 *   35–55%: Island 02 expands to 60% (others 20% / 20%)
 *   55–75%: Island 03 expands to 60% (others 20% / 20%)
 *   75–90%: Returns smoothly to Equal 33.33% / 33.33% / 33.33%
 *   90–100%: Ending CTA strip reveals cleanly
 */
const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
const smooth = (t) => {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
};
const lerp = (a, b, t) => a + (b - a) * t;

const EQUAL = [100 / 3, 100 / 3, 100 / 3];
const FOCUS = [
  [60, 20, 20],
  [20, 60, 20],
  [20, 20, 60],
];

export function computeThreeIslandsLayout(rawProgress) {
  const p = clamp01(rawProgress);
  let weights = EQUAL;
  let activeIdx = -1;
  let ctaOpacity = 0;

  if (p < 0.15) {
    weights = EQUAL;
    activeIdx = -1;
  } else if (p < 0.21) {
    const t = smooth((p - 0.15) / 0.06);
    weights = EQUAL.map((v, i) => lerp(v, FOCUS[0][i], t));
    activeIdx = t > 0.35 ? 0 : -1;
  } else if (p < 0.35) {
    weights = FOCUS[0];
    activeIdx = 0;
  } else if (p < 0.41) {
    const t = smooth((p - 0.35) / 0.06);
    weights = FOCUS[0].map((v, i) => lerp(v, FOCUS[1][i], t));
    activeIdx = t < 0.5 ? 0 : 1;
  } else if (p < 0.55) {
    weights = FOCUS[1];
    activeIdx = 1;
  } else if (p < 0.61) {
    const t = smooth((p - 0.55) / 0.06);
    weights = FOCUS[1].map((v, i) => lerp(v, FOCUS[2][i], t));
    activeIdx = t < 0.5 ? 1 : 2;
  } else if (p < 0.75) {
    weights = FOCUS[2];
    activeIdx = 2;
  } else if (p < 0.84) {
    const t = smooth((p - 0.75) / 0.09);
    weights = FOCUS[2].map((v, i) => lerp(v, EQUAL[i], t));
    activeIdx = t < 0.5 ? 2 : -1;
  } else {
    weights = EQUAL;
    activeIdx = -1;
    ctaOpacity = smooth((p - 0.88) / 0.08);
  }

  return {
    weights: weights.map((w) => Number(w.toFixed(3))),
    activeIdx,
    ctaOpacity: Number(ctaOpacity.toFixed(3)),
  };
}
