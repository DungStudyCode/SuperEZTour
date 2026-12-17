/**
 * Super EZ Tour — WEB-PQ-03 · Screen 03 Signature Tropical Climate (Phu Quoc)
 * Verified Multi-Year Meteorological Normals for Phu Quoc Island (12 Months)
 *
 * Primary Official Sources:
 * - World Meteorological Organization (WMO) Station 48917 — Phu Quoc (10.22°N, 103.97°E, 3m),
 *   Climatological Standard Normals 1991–2020 (Tokyo Climate Center / JMA WMO Normals release):
 *   monthly mean temperature (°C) and monthly mean total precipitation (mm).
 * - Vietnam National Technical Regulation QCVN 02:2022/BXD (Natural Physical & Climatic Data,
 *   Phu Quoc Meteorological Station): monthly mean daily maximum/minimum temperatures (°C)
 *   and mean monthly rainy days (>= 0.1 mm).
 *
 * Governance & Meteorological Integrity:
 * - Strictly distinguishes 30-year climatological averages from short-term daily forecasts.
 * - Never promises guaranteed safe sea or diving conditions solely from calendar month.
 * - Zero Da Nang figures copied; zero fabricated statistics.
 */

import { getPhuQuocMediaSrc } from '../media/phu-quoc.media';

export const PHU_QUOC_CLIMATE_DATA = Object.freeze({
  destinationId: 'phu-quoc',
  sectionId: 'season-explorer',
  nextSectionId: 'final-cta',
  theme: 'phu-quoc',
  layoutMode: 'tropical-3-scene',
  refreshPriority: -4,
  timezone: 'Asia/Ho_Chi_Minh',

  chartConfig: Object.freeze({
    minTemp: 22,
    maxTemp: 33,
    maxRain: 600,
    tempHighLabel: '32°',
    tempLowLabel: '22°',
    rainMaxLabel: '600',
  }),

  source: Object.freeze({
    organization: 'WMO Station 48917 (Phu Quoc) · QCVN 02:2022/BXD',
    dataset: 'Climatological Standard Normals (1991–2020) · Phu Quoc Island (10.22°N, 103.97°E)',
    period: '1991–2020',
    units: Object.freeze({
      temperature: '°C',
      rainfall: 'mm',
      rainyDaysDefinition: '≥ 0.1 mm',
    }),
    ko: {
      citation:
        '출처: 세계기상기구(WMO 48917 푸꾸옥 관측소) 1991–2020 기후 평년값 및 베트남 국가기후기준 QCVN 02:2022/BXD (실시간 일기예보가 아닌 30년 장기 평균 통계)',
      shortCitation: 'WMO 48917 (1991–2020) · QCVN 02:2022',
      disclaimer:
        '기후 평년값은 다년간의 월별 평균 통계이며 실시간 기상 예보가 아닙니다. 파고·해류·스노클링 및 보트 운항 안전 여부는 월이 아니라 당일 기상 특보와 현지 항만 통제 기준에 따라 결정됩니다.',
    },
    vi: {
      citation:
        'Nguồn: Tổ chức Khí tượng Thế giới (WMO trạm 48917 Phú Quốc) chuẩn khí hậu 1991–2020 và Quy chuẩn quốc gia QCVN 02:2022/BXD (số liệu trung bình nhiều năm, không phải dự báo thời tiết theo ngày)',
      shortCitation: 'WMO 48917 (1991–2020) · QCVN 02:2022',
      disclaimer:
        'Đây là chuẩn khí hậu trung bình 30 năm, không phải dự báo thời tiết từng ngày. Không thể cam kết biển êm hay điều kiện lặn an toàn chỉ dựa vào tháng; mọi lịch trình biển đảo luôn phụ thuộc dự báo gió sóng theo ngày và hướng dẫn cảng vụ địa phương.',
    },
  }),

  media: Object.freeze({
    openingPanorama: getPhuQuocMediaSrc('living-beach-panorama'),
    explorerPanorama: getPhuQuocMediaSrc('living-beach-panorama'),
    seasonCards: Object.freeze({
      islandSea: Object.freeze({
        src: getPhuQuocMediaSrc('postcard-pearl-nature'),
        position: '50% 48%',
      }),
      snorkeling: Object.freeze({
        src: getPhuQuocMediaSrc('climate-coral-reef'),
        position: '50% 46%',
      }),
      family: Object.freeze({
        src: getPhuQuocMediaSrc('climate-family-lagoon'),
        position: '50% 50%',
      }),
      honeymoon: Object.freeze({
        src: getPhuQuocMediaSrc('postcard-golden-moments'),
        position: '50% 44%',
      }),
      resort: Object.freeze({
        src: getPhuQuocMediaSrc('postcard-slow-living'),
        position: '50% 50%',
      }),
      nature: Object.freeze({
        src: getPhuQuocMediaSrc('living-island-panorama'),
        position: '50% 48%',
      }),
    }),
    tipsBySeason: Object.freeze({
      dry: Object.freeze({
        src: getPhuQuocMediaSrc('postcard-pearl-nature'),
        position: '50% 48%',
      }),
      warmDry: Object.freeze({
        src: getPhuQuocMediaSrc('climate-family-lagoon'),
        position: '50% 50%',
      }),
      monsoonEarly: Object.freeze({
        src: getPhuQuocMediaSrc('postcard-slow-living'),
        position: '50% 50%',
      }),
      monsoonPeak: Object.freeze({
        src: getPhuQuocMediaSrc('postcard-golden-moments'),
        position: '50% 45%',
      }),
    }),
  }),

  copy: Object.freeze({
    ko: {
      ariaLabel: '푸꾸옥 시그니처 열대 기후 익스플로러',
      navAria: '푸꾸옥 기후 3개 장면 빠른 이동',
      skipLabel: '건너뛰기',
      skipAria: '푸꾸옥 기후 섹션을 건너뛰고 다음 영역으로 이동',
      navLabels: ['변화하는 섬', '나만의 계절', '섬 여행 가이드'],

      opening: {
        kicker: 'YOUR PERFECT SEASON · CHAPTER 03',
        heading: '푸꾸옥, 햇살과 바람이\n머무는 열두 달',
        description:
          '건기의 투명한 옥빛 바다부터 우기의 싱그러운 열대 스콜까지. 1991–2020 WMO 푸꾸옥 관측소 평년값으로 당신의 여정에 가장 어울리는 달을 찾아보세요.',
        scrollHint: 'WMO 48917 (1991–2020) 푸꾸옥 장기 기후 평년값 기준',
        alt: '햇살과 바람에 따라 빛깔이 변하는 푸꾸옥 열대 해변 파노라마',
      },

      explorer: {
        kicker: 'THE CHANGING ISLAND · 12-MONTH CLIMATE',
        heading: '한 해 열두 달, 푸꾸옥의 빛과 바다',
        avgTempLabel: '평균 기온',
        rangeLabel: '최저 · 최고',
        rainfallLabel: '월평균 강수량',
        rainDaysLabel: '월평균 강수일수',
        rainDaysSub: '≥ 0.1 mm 기준',
        rainNormalSub: 'WMO 30년 평년',
        sightseeingLabel: '섬 탐방 여건',
        swimmingLabel: '해상 · 스노클링 참고',
        activitiesLabel: '추천 경험',
        travelerNoteLabel: '여행자 참고',
        chartTitle: '푸꾸옥 12개월 기온 · 강수량 추이',
        chartTempLegend: '평균 기온 (°C)',
        chartRainLegend: '강수량 (mm)',
        timelineAria: '푸꾸옥 12개월 기후 타임라인 선택',
        dragHint: '월을 클릭하거나 좌우로 문질러 12개월의 빛과 비를 비교해 보세요',
        monthSuffix: '월',
        rainDayUnit: '일',
      },

      seasons: {
        kicker: 'FIND YOUR ISLAND SEASON · SCENE 02',
        heading: '원하는 섬 경험에 따라\n빛나는 푸꾸옥의 계절',
        lead: '여섯 가지 여행 테마 중 하나를 고르면 WMO 기후 평년값 기준 가장 어울리는 시기가 아래 12개월 타임라인에 함께 강조됩니다.',
        recommendedMonthsLabel: '추천 시기 12개월 타임라인',
        selectedMonthTag: '선택 중인 월',
        recommendedTag: '추천 시기',
        rationaleLabel: '기후 선정 근거',
        activitiesLabel: '어울리는 경험',
        clickMonthHint: '타임라인의 월을 누르면 상세 기후 화면과 동기화됩니다',
        clearSelection: '선택 해제',
        emptyPrompt: '여섯 가지 경험 중 하나를 선택하면 적합한 달과 기후 근거를 바로 확인할 수 있습니다.',
      },

      tips: {
        kicker: 'ISLAND TRAVEL GUIDE · SCENE 03',
        heading: '선택한 달에 맞춘\n푸꾸옥 섬 여행 준비 가이드',
        lead: '선택한 월의 기온·강수·계절풍 특성에 맞춰 옷차림, 자외선, 우기 대비, 해상 안전, 가족·어르신 동반 팁을 정리했습니다.',
        activeMonthPrefix: '기준 월',
        prevMonthAria: '이전 달 보기',
        nextMonthAria: '다음 달 보기',
        openPickerAria: '12개월 4×3 선택기 열기',
        expandLabel: '자세히',
        collapseLabel: '접기',
      },
    },

    vi: {
      ariaLabel: 'Khám phá khí hậu nhiệt đới Phú Quốc theo mùa',
      navAria: 'Điều hướng nhanh ba phân cảnh khí hậu Phú Quốc',
      skipLabel: 'Bỏ qua',
      skipAria: 'Bỏ qua phần khí hậu Phú Quốc và chuyển tiếp',
      navLabels: ['Hòn đảo biến chuyển', 'Chọn mùa trải nghiệm', 'Cẩm nang Đảo Ngọc'],

      opening: {
        kicker: 'YOUR PERFECT SEASON · PHÂN CẢNH 03',
        heading: 'Mùa đẹp nhất của bạn\ntại Đảo Ngọc Phú Quốc',
        description:
          'Từ mùa khô biển trong nắng dịu đến mùa mưa nhiệt đới xanh mát. Dựa trên chuẩn khí hậu WMO 1991–2020 tại trạm Phú Quốc để chọn đúng nhịp thời tiết cho hành trình của riêng bạn.',
        scrollHint: 'Dữ liệu chuẩn khí hậu nhiều năm WMO 48917 (1991–2020)',
        alt: 'Toàn cảnh bãi biển nhiệt đới Phú Quốc thay đổi sắc nắng và thời tiết theo 12 tháng',
      },

      explorer: {
        kicker: 'THE CHANGING ISLAND · KHÍ HẬU 12 THÁNG',
        heading: 'Mười hai tháng nắng gió Phú Quốc',
        avgTempLabel: 'Nhiệt độ TB',
        rangeLabel: 'Thấp · Cao',
        rainfallLabel: 'Lượng mưa TB',
        rainDaysLabel: 'Số ngày mưa',
        rainDaysSub: 'Ngưỡng ≥ 0.1 mm',
        rainNormalSub: 'Trung bình 30 năm',
        sightseeingLabel: 'Điều kiện khám phá',
        swimmingLabel: 'Lưu ý biển & san hô',
        activitiesLabel: 'Trải nghiệm gợi ý',
        travelerNoteLabel: 'Lưu ý du khách',
        chartTitle: 'Biểu đồ nhiệt độ & lượng mưa 12 tháng Phú Quốc',
        chartTempLegend: 'Nhiệt độ TB (°C)',
        chartRainLegend: 'Lượng mưa (mm)',
        timelineAria: 'Chọn tháng trên thanh thời gian 12 tháng Phú Quốc',
        dragHint: 'Di chuột, chạm hoặc kéo ngang thanh 12 tháng để cảm nhận sự chuyển mùa',
        monthSuffix: '',
        rainDayUnit: ' ngày',
      },

      seasons: {
        kicker: 'FIND YOUR ISLAND SEASON · PHÂN CẢNH 02',
        heading: 'Chọn trải nghiệm để tìm\nmùa Phú Quốc lý tưởng',
        lead: 'Chọn một trong sáu nhóm trải nghiệm đặc trưng — các tháng phù hợp nhất sẽ tự động nổi bật trên thanh thời gian và đồng bộ toàn bộ màn khí hậu.',
        recommendedMonthsLabel: 'Dải tháng phù hợp trên thanh 12 tháng',
        selectedMonthTag: 'Tháng đang chọn',
        recommendedTag: 'Tháng phù hợp',
        rationaleLabel: 'Căn cứ khí hậu',
        activitiesLabel: 'Gợi ý trải nghiệm',
        clickMonthHint: 'Nhấn bất kỳ tháng nào để đồng bộ biểu đồ và cẩm nang',
        clearSelection: 'Bỏ chọn',
        emptyPrompt: 'Chọn một trong sáu nhóm trải nghiệm phía trên để highlight các tháng phù hợp trên timeline.',
      },

      tips: {
        kicker: 'ISLAND TRAVEL GUIDE · PHÂN CẢNH 03',
        heading: 'Cẩm nang chuẩn bị\ntheo đúng tháng bạn chọn',
        lead: 'Hướng dẫn thực tế về trang phục, chống nắng, mùa mưa, an toàn biển đảo, trẻ nhỏ và người lớn tuổi — tự động cập nhật theo tháng đang chọn.',
        activeMonthPrefix: 'Tháng đang xem',
        prevMonthAria: 'Xem tháng trước',
        nextMonthAria: 'Xem tháng sau',
        openPickerAria: 'Mở bảng chọn 12 tháng 4×3',
        expandLabel: 'Mở rộng',
        collapseLabel: 'Thu gọn',
      },
    },
  }),

  /**
   * 12 Months — Verified WMO Station 48917 (Phu Quoc, 1991–2020) + QCVN 02:2022/BXD Normals:
   * - avgTempC: WMO 48917 1991–2020 monthly normal mean temperature (°C)
   * - highTempC / lowTempC: QCVN 02:2022/BXD Phu Quoc station mean daily max/min (°C)
   * - rainfallMm: WMO 48917 1991–2020 monthly normal precipitation rounded to nearest mm
   * - rainyDays: QCVN 02:2022/BXD mean days with precipitation >= 0.1 mm
   */
  months: Object.freeze([
    {
      month: 1,
      seasonKey: 'dry',
      avgTempC: 26.8,
      highTempC: 30.5,
      lowTempC: 22.8,
      rainfallMm: 31,
      rainyDays: 5,
      atmosphere: {
        filter: 'brightness(1.04) saturate(1.08) contrast(1.02)',
        skyTint: 'rgba(101, 201, 195, 0.08)',
        horizonGlow: 'rgba(245, 239, 225, 0.12)',
        rainIntensity: 0,
        cloudDensity: 0.12,
        seaShimmer: 0.88,
        oceanWaveIntensity: 0.35,
      },
      ko: {
        name: '1월',
        enName: 'JANUARY',
        seasonBadge: '건기 · 맑고 상쾌한 섬 바람',
        note: '연중 가장 쾌적한 기온과 낮은 강수량이 이어지는 성수기 건기입니다.',
        sightseeing: '맑은 하늘과 낮은 습도 덕분에 북부 숲길부터 남부 해안까지 하루 종일 쾌적합니다.',
        swimming: '통계상 바람이 잦아드는 시기이나, 서해안·남부 군도 출항 전 당일 파고 확인이 필수입니다.',
        activities: '남부 안토이 군도 요트, 바이사오 산책, 야외 리조트 다이닝',
      },
      vi: {
        name: 'Tháng 1',
        enName: 'JANUARY',
        seasonBadge: 'Mùa khô · Nắng trong gió nhẹ',
        note: 'Nhiệt độ dễ chịu nhất trong năm với lượng mưa rất thấp (31 mm) và bầu trời trong xanh.',
        sightseeing: 'Độ ẩm dịu, trời quang rất thuận lợi cho cả lịch trình biển lẫn tham quan xuyên đảo.',
        swimming: 'Giai đoạn khô ráo thuận lợi, tuy nhiên điều kiện tắm biển và lặn san hô vẫn cần theo dõi sóng gió theo ngày.',
        activities: 'Du ngoạn quần đảo An Thới, dạo biển Bãi Sao, ngắm hoàng hôn bờ Tây',
      },
    },
    {
      month: 2,
      seasonKey: 'dry',
      avgTempC: 27.3,
      highTempC: 31.1,
      lowTempC: 23.6,
      rainfallMm: 21,
      rainyDays: 4,
      atmosphere: {
        filter: 'brightness(1.05) saturate(1.1) contrast(1.03)',
        skyTint: 'rgba(101, 201, 195, 0.06)',
        horizonGlow: 'rgba(231, 173, 104, 0.12)',
        rainIntensity: 0,
        cloudDensity: 0.1,
        seaShimmer: 0.94,
        oceanWaveIntensity: 0.3,
      },
      ko: {
        name: '2월',
        enName: 'FEBRUARY',
        seasonBadge: '최적 건기 · 가장 건조한 달',
        note: '연중 강수량(21mm)과 강수일수(4일)가 가장 적어 선명한 일몰과 바다빛을 만나기 좋습니다.',
        sightseeing: '구름이 적고 시야가 탁 트여 섬 전역의 해변과 전망 포인트 감상에 뛰어납니다.',
        swimming: '건기 특성상 수중 시야가 맑은 편이지만, 당일 풍속과 현지 운항 지침을 반드시 따르세요.',
        activities: '산호 스노클링, 허니문 선셋 디너, 프라이빗 비치 휴양',
      },
      vi: {
        name: 'Tháng 2',
        enName: 'FEBRUARY',
        seasonBadge: 'Cao điểm mùa khô · Ít mưa nhất năm',
        note: 'Tháng khô ráo nhất trong năm (21 mm, trung bình 4 ngày mưa) với ánh nắng sáng trong.',
        sightseeing: 'Bầu trời ít mây, tầm nhìn xa rộng mở, lý tưởng cho du lịch gia đình và nghỉ dưỡng biển.',
        swimming: 'Mùa khô thường có độ trong nước tốt; luôn tuân thủ thông báo gió sóng thực tế trước khi lên tàu.',
        activities: 'Lặn ngắm san hô, tiệc hoàng hôn riêng tư, nghỉ dưỡng bãi biển',
      },
    },
    {
      month: 3,
      seasonKey: 'warmDry',
      avgTempC: 28.4,
      highTempC: 32.1,
      lowTempC: 24.7,
      rainfallMm: 90,
      rainyDays: 6,
      atmosphere: {
        filter: 'brightness(1.06) saturate(1.08) contrast(1.02)',
        skyTint: 'rgba(231, 173, 104, 0.08)',
        horizonGlow: 'rgba(231, 173, 104, 0.18)',
        rainIntensity: 0.06,
        cloudDensity: 0.18,
        seaShimmer: 0.92,
        oceanWaveIntensity: 0.34,
      },
      ko: {
        name: '3월',
        enName: 'MARCH',
        seasonBadge: '따뜻한 건기 · 밝은 열대 햇살',
        note: '기온이 서서히 오르며 맑은 날이 이어집니다. 한낮 자외선 차단과 수분 보충이 중요합니다.',
        sightseeing: '오전과 해 질 녘 야외 활동이 특히 쾌적하며 짧은 열대 소나기가 가끔 열기를 식혀 줍니다.',
        swimming: '바다 수온이 따뜻해 물놀이에 좋으나, 당일 해상 예보와 조류 안내를 확인하세요.',
        activities: '오전 섬 호핑, 정오 리조트 풀·스파, 오후 늦은 선셋 크루즈',
      },
      vi: {
        name: 'Tháng 3',
        enName: 'MARCH',
        seasonBadge: 'Mùa khô ấm · Nắng rực rỡ',
        note: 'Nắng nhiều và ấm áp hơn (TB 28,4°C), thỉnh thoảng có mưa rào nhẹ làm dịu không khí.',
        sightseeing: 'Đẹp nhất vào buổi sáng và chiều muộn; nên nghỉ mát trong nhà vào khung trưa nắng gắt.',
        swimming: 'Nước biển ấm áp; vẫn cần cập nhật điều kiện gió sóng theo ngày trước khi ra đảo.',
        activities: 'Khám phá biển đảo buổi sáng, spa thư giãn buổi trưa, ngắm hoàng hôn',
      },
    },
    {
      month: 4,
      seasonKey: 'warmDry',
      avgTempC: 29.0,
      highTempC: 32.4,
      lowTempC: 25.5,
      rainfallMm: 137,
      rainyDays: 10,
      atmosphere: {
        filter: 'brightness(1.05) saturate(1.06) contrast(1.01)',
        skyTint: 'rgba(231, 173, 104, 0.1)',
        horizonGlow: 'rgba(245, 239, 225, 0.18)',
        rainIntensity: 0.14,
        cloudDensity: 0.28,
        seaShimmer: 0.82,
        oceanWaveIntensity: 0.4,
      },
      ko: {
        name: '4월',
        enName: 'APRIL',
        seasonBadge: '건기 후반 · 가장 따뜻한 달',
        note: '연중 기온이 가장 높은 시기(평균 29.0°C)로, 후반부부터 가벼운 소나기가 늘기 시작합니다.',
        sightseeing: '햇볕이 강하므로 오전 중심 동선과 오후 리조트 휴식을 조합하면 여유롭습니다.',
        swimming: '따뜻한 바다 수온이 매력적이지만, 소나기 전후 돌풍 가능성을 당일 예보로 점검하세요.',
        activities: '오전 스노클링, 리조트 인피니티풀, 저녁 야시장·미식 산책',
      },
      vi: {
        name: 'Tháng 4',
        enName: 'APRIL',
        seasonBadge: 'Giao mùa nắng ấm · Đỉnh nhiệt năm',
        note: 'Nhiệt độ trung bình cao nhất năm (29,0°C), cuối tháng bắt đầu có những cơn mưa chuyển mùa ngắn.',
        sightseeing: 'Ưu tiên hoạt động ngoài trời buổi sáng sớm và chiều mát để tránh nắng gắt giữa trưa.',
        swimming: 'Nước biển ấm nhưng dễ có giông cục bộ chiều muộn — cần kiểm tra dự báo trước khi ra khơi.',
        activities: 'Lặn ngắm san hô sáng sớm, nghỉ dưỡng hồ bơi, dạo biển chiều tà',
      },
    },
    {
      month: 5,
      seasonKey: 'monsoonEarly',
      avgTempC: 29.0,
      highTempC: 31.4,
      lowTempC: 25.6,
      rainfallMm: 230,
      rainyDays: 16,
      atmosphere: {
        filter: 'brightness(1.0) saturate(1.04) contrast(1.01)',
        skyTint: 'rgba(8, 127, 140, 0.1)',
        horizonGlow: 'rgba(101, 201, 195, 0.14)',
        rainIntensity: 0.28,
        cloudDensity: 0.42,
        seaShimmer: 0.62,
        oceanWaveIntensity: 0.52,
      },
      ko: {
        name: '5월',
        enName: 'MAY',
        seasonBadge: '우기 시작 · 초록빛 섬의 전환기',
        note: '남서 계절풍이 시작되며 소나기가 잦아지지만, 비 사이로 맑은 햇살과 푸른 숲이 살아납니다.',
        sightseeing: '오전 맑은 시간대를 활용하고 오후에는 스파·리조트 일정을 배치하면 유연합니다.',
        swimming: '서쪽 해안은 바람이 강해질 수 있어 동쪽 해안이나 당일 해상 통보에 맞춰 선택하세요.',
        activities: '푸꾸옥 숲길·폭포 감상, 프라이빗 풀빌라 스테이, 오전 해변 산책',
      },
      vi: {
        name: 'Tháng 5',
        enName: 'MAY',
        seasonBadge: 'Đầu mùa mưa · Thiên nhiên xanh mướt',
        note: 'Gió mùa Tây Nam bắt đầu mang mưa rào (230 mm), xen kẽ những khoảng nắng sáng rực rỡ.',
        sightseeing: 'Rừng nguyên sinh và suối bắt đầu tươi xanh; nên sắp xếp tham quan ngoài trời vào buổi sáng.',
        swimming: 'Bờ Tây có thể bắt đầu có sóng gió; luôn kiểm tra điều kiện biển thực tế từng bãi trước khi xuống nước.',
        activities: 'Khám phá rừng nguyên sinh, nghỉ dưỡng villa riêng, spa nhiệt đới',
      },
    },
    {
      month: 6,
      seasonKey: 'monsoonPeak',
      avgTempC: 28.4,
      highTempC: 30.0,
      lowTempC: 25.3,
      rainfallMm: 369,
      rainyDays: 20,
      atmosphere: {
        filter: 'brightness(0.96) saturate(1.02) contrast(1.02)',
        skyTint: 'rgba(8, 127, 140, 0.14)',
        horizonGlow: 'rgba(101, 201, 195, 0.12)',
        rainIntensity: 0.48,
        cloudDensity: 0.58,
        seaShimmer: 0.42,
        oceanWaveIntensity: 0.66,
      },
      ko: {
        name: '6월',
        enName: 'JUNE',
        seasonBadge: '남서 우기 · 열대 소나기와 초록 숲',
        note: '강수량이 크게 늘어나는 시기(369mm)로, 시원한 비 덕분에 한낮 기온이 30°C 안팎으로 누그러집니다.',
        sightseeing: '우천 대비 유연한 실내·리조트 중심 동선이 가장 편안하며 숲과 계곡이 풍성해집니다.',
        swimming: '남서풍 영향으로 파고가 높아지는 날이 많아 보트·스노클링은 당일 운항 허가 여부에 따릅니다.',
        activities: '럭셔리 리조트 스테이케이션, 열대 숲 탐방, 아로마 스파',
      },
      vi: {
        name: 'Tháng 6',
        enName: 'JUNE',
        seasonBadge: 'Mùa mưa Tây Nam · Rừng suối trù phú',
        note: 'Lượng mưa tăng rõ rệt (369 mm, ~20 ngày mưa), giúp nền nhiệt dịu mát hơn quanh 28,4°C.',
        sightseeing: 'Phù hợp nghỉ dưỡng chậm trong resort và khám phá thiên nhiên xanh mát giữa các đợt nắng.',
        swimming: 'Gió Tây Nam thường tạo sóng lớn hơn ở bờ Tây; tuyệt đối không chủ quan, chỉ ra biển khi dự báo an toàn.',
        activities: 'Nghỉ dưỡng cao cấp, khám phá suối rừng mùa nước, ẩm thực địa phương',
      },
    },
    {
      month: 7,
      seasonKey: 'monsoonPeak',
      avgTempC: 27.9,
      highTempC: 29.5,
      lowTempC: 25.0,
      rainfallMm: 438,
      rainyDays: 22,
      atmosphere: {
        filter: 'brightness(0.95) saturate(1.01) contrast(1.02)',
        skyTint: 'rgba(16, 34, 56, 0.14)',
        horizonGlow: 'rgba(8, 127, 140, 0.14)',
        rainIntensity: 0.6,
        cloudDensity: 0.68,
        seaShimmer: 0.34,
        oceanWaveIntensity: 0.74,
      },
      ko: {
        name: '7월',
        enName: 'JULY',
        seasonBadge: '우기 중심 · 수려한 열대 자연',
        note: '열대 스콜과 구름이 잦아지지만 하루 종일 비만 내리기보다 갠 틈이 교차하는 날도 많습니다.',
        sightseeing: '실내 키즈 시설과 스파가 우수한 리조트 중심 일정이 가족 여행에 특히 안정적입니다.',
        swimming: '해상 기상 변동이 큰 달이므로 수상 액티비티는 현장 안전 안내와 예보 확인 후 결정하세요.',
        activities: '리조트 웰니스·쿠킹 클래스, 북부 숲 드라이브, 실내 미식 여행',
      },
      vi: {
        name: 'Tháng 7',
        enName: 'JULY',
        seasonBadge: 'Giữa mùa mưa · Thiên nhiên tươi mát',
        note: 'Mưa nhiệt đới thường xuất hiện (438 mm, ~22 ngày), không khí dịu mát với nhiệt độ cao nhất chỉ ~29,5°C.',
        sightseeing: 'Nên giữ lịch trình linh hoạt, kết hợp nghỉ dưỡng resort và tham quan vào khung giờ tạnh ráo.',
        swimming: 'Biển động cục bộ xảy ra thường xuyên hơn; luôn kiểm tra cảnh báo thời tiết và cờ bãi biển theo ngày.',
        activities: 'Nghỉ dưỡng trọn gói, trị liệu spa, trải nghiệm ẩm thực trong nhà',
      },
    },
    {
      month: 8,
      seasonKey: 'monsoonPeak',
      avgTempC: 27.9,
      highTempC: 29.2,
      lowTempC: 24.9,
      rainfallMm: 415,
      rainyDays: 23,
      atmosphere: {
        filter: 'brightness(0.94) saturate(1.0) contrast(1.02)',
        skyTint: 'rgba(16, 34, 56, 0.15)',
        horizonGlow: 'rgba(8, 127, 140, 0.15)',
        rainIntensity: 0.62,
        cloudDensity: 0.72,
        seaShimmer: 0.3,
        oceanWaveIntensity: 0.78,
      },
      ko: {
        name: '8월',
        enName: 'AUGUST',
        seasonBadge: '우기 절정 · 비 오는 열대 휴양',
        note: '강수일수(23일)가 연중 가장 많은 달이지만 관광객이 덜 붐벼 고요한 프라이빗 휴식에 어울립니다.',
        sightseeing: '우천 시에도 쾌적한 전용 차량 이동과 실내 중심 체험을 섞어 여유롭게 구성하세요.',
        swimming: '파도와 이안류 주의가 필요한 시기입니다. 보트 출항 및 해수욕은 당일 통제 기준을 최우선으로 합니다.',
        activities: '프라이빗 풀빌라 휴양, 허브 스파, 계곡 폭포 감상',
      },
      vi: {
        name: 'Tháng 8',
        enName: 'AUGUST',
        seasonBadge: 'Cao điểm mưa · Không gian nghỉ dưỡng tĩnh lặng',
        note: 'Số ngày mưa cao nhất năm (~23 ngày, 415 mm), lượng khách thưa giúp kỳ nghỉ riêng tư yên tĩnh hơn.',
        sightseeing: 'Ưu tiên di chuyển xe riêng và trải nghiệm nghỉ dưỡng, spa, khám phá suối rừng xanh mát.',
        swimming: 'Sóng gió và dòng chảy xa bờ có thể mạnh theo từng ngày — luôn tuân thủ khuyến cáo an toàn biển địa phương.',
        activities: 'Staycation tại resort 5 sao, spa thảo mộc, thưởng thức hải sản địa phương',
      },
    },
    {
      month: 9,
      seasonKey: 'monsoonPeak',
      avgTempC: 27.6,
      highTempC: 29.2,
      lowTempC: 24.7,
      rainfallMm: 542,
      rainyDays: 22,
      atmosphere: {
        filter: 'brightness(0.93) saturate(0.99) contrast(1.03)',
        skyTint: 'rgba(16, 34, 56, 0.17)',
        horizonGlow: 'rgba(8, 127, 140, 0.16)',
        rainIntensity: 0.72,
        cloudDensity: 0.78,
        seaShimmer: 0.24,
        oceanWaveIntensity: 0.82,
      },
      ko: {
        name: '9월',
        enName: 'SEPTEMBER',
        seasonBadge: '연중 최다 강수 · 깊은 열대 우기',
        note: 'WMO 평년 기준 연중 강수량이 가장 높은 달(542mm)로, 여유로운 일정 버퍼와 우천 대안이 필수입니다.',
        sightseeing: '야외 강행군보다 리조트 웰니스, 미식 다이닝, 맑은 틈의 짧은 해변 산책을 권장합니다.',
        swimming: '호우와 강풍 가능성이 높아 해상 투어 일정은 당일 기상 특보에 따라 조정될 수 있습니다.',
        activities: '올인클루시브 리조트 휴양, 파인 다이닝, 스파 & 웰니스',
      },
      vi: {
        name: 'Tháng 9',
        enName: 'SEPTEMBER',
        seasonBadge: 'Đỉnh mưa năm · Nghỉ dưỡng thư thái',
        note: 'Tháng có lượng mưa trung bình cao nhất năm theo chuẩn WMO (542 mm), nhiệt độ mát mẻ quanh 27,6°C.',
        sightseeing: 'Nên thiết kế lịch trình nhẹ nhàng, ưu tiên nghỉ dưỡng cao cấp, ẩm thực và có phương án dự phòng khi mưa lớn.',
        swimming: 'Tần suất mưa gió lớn cao; các chuyến tàu đảo hoặc lặn biển dễ điều chỉnh tùy thông báo cảng vụ trong ngày.',
        activities: 'Nghỉ dưỡng trọn gói, spa phục hồi, trải nghiệm ẩm thực biển đảo',
      },
    },
    {
      month: 10,
      seasonKey: 'monsoonEarly',
      avgTempC: 27.6,
      highTempC: 29.9,
      lowTempC: 24.3,
      rainfallMm: 326,
      rainyDays: 20,
      atmosphere: {
        filter: 'brightness(0.98) saturate(1.04) contrast(1.02)',
        skyTint: 'rgba(8, 127, 140, 0.12)',
        horizonGlow: 'rgba(231, 173, 104, 0.14)',
        rainIntensity: 0.42,
        cloudDensity: 0.52,
        seaShimmer: 0.52,
        oceanWaveIntensity: 0.56,
      },
      ko: {
        name: '10월',
        enName: 'OCTOBER',
        seasonBadge: '우기 후반 · 건기로 향하는 전환기',
        note: '월 후반으로 갈수록 비가 점차 줄고 맑은 오후와 극적인 노을을 만나는 날이 늘어납니다.',
        sightseeing: '오전 맑은 하늘과 초록빛 숲이 조화로워 자연·휴양을 함께 즐기기 좋습니다.',
        swimming: '계절풍이 바뀌는 시기이므로 출항 전 당일 바람 방향과 파고 안내를 꼭 확인하세요.',
        activities: '후반부 일몰 감상, 열대 숲 트레킹, 리조트 휴양',
      },
      vi: {
        name: 'Tháng 10',
        enName: 'OCTOBER',
        seasonBadge: 'Cuối mùa mưa · Chuyển sắc nắng chiều',
        note: 'Mưa giảm dần về cuối tháng (326 mm), bầu trời bắt đầu quang đãng hơn với những chiều hoàng hôn rực rỡ.',
        sightseeing: 'Cảnh quan vẫn xanh mướt sau mùa mưa, thuận lợi kết hợp khám phá thiên nhiên và nghỉ dưỡng.',
        swimming: 'Thời điểm giao mùa gió đổi hướng — luôn kiểm tra tình trạng sóng và hướng dẫn an toàn thực tế từng ngày.',
        activities: 'Ngắm hoàng hôn cuối mùa mưa, khám phá thiên nhiên, nghỉ dưỡng ven biển',
      },
    },
    {
      month: 11,
      seasonKey: 'monsoonEarly',
      avgTempC: 27.8,
      highTempC: 30.3,
      lowTempC: 24.0,
      rainfallMm: 180,
      rainyDays: 13,
      atmosphere: {
        filter: 'brightness(1.02) saturate(1.07) contrast(1.02)',
        skyTint: 'rgba(101, 201, 195, 0.08)',
        horizonGlow: 'rgba(231, 173, 104, 0.16)',
        rainIntensity: 0.2,
        cloudDensity: 0.3,
        seaShimmer: 0.78,
        oceanWaveIntensity: 0.42,
      },
      ko: {
        name: '11월',
        enName: 'NOVEMBER',
        seasonBadge: '건기 진입 · 맑아지는 하늘과 바다',
        note: '강수량이 절반 가까이 줄고(180mm) 북동풍이 불어오며 푸꾸옥의 황금 여행 시즌이 열립니다.',
        sightseeing: '맑은 날이 빠르게 늘고 섬의 초록빛도 그대로 남아 사진과 야외 일정 모두 이상적입니다.',
        swimming: '바다가 점차 잔잔해지는 경향이나, 초반부 잔여 소나기와 당일 해황을 확인한 뒤 즐기세요.',
        activities: '해변 휴양, 허니문 선셋, 남부 군도 탐방, 자연 산책',
      },
      vi: {
        name: 'Tháng 11',
        enName: 'NOVEMBER',
        seasonBadge: 'Đầu mùa khô · Mở màn mùa biển đẹp',
        note: 'Lượng mưa giảm mạnh còn 180 mm, gió Đông Bắc mang lại bầu trời trong xanh và nắng dịu.',
        sightseeing: 'Cây cối còn xanh tươi trong khi trời đã hửng nắng nhiều — giai đoạn rất cân bằng cho mọi lịch trình.',
        swimming: 'Xu hướng biển êm dần, tuy nhiên đầu tháng vẫn có mưa chuyển mùa nên cần xem dự báo sóng gió theo ngày.',
        activities: 'Du lịch biển đảo, trăng mật ngắm hoàng hôn, khám phá thiên nhiên',
      },
    },
    {
      month: 12,
      seasonKey: 'dry',
      avgTempC: 27.1,
      highTempC: 30.0,
      lowTempC: 22.9,
      rainfallMm: 77,
      rainyDays: 7,
      atmosphere: {
        filter: 'brightness(1.04) saturate(1.09) contrast(1.02)',
        skyTint: 'rgba(101, 201, 195, 0.08)',
        horizonGlow: 'rgba(231, 173, 104, 0.15)',
        rainIntensity: 0.05,
        cloudDensity: 0.16,
        seaShimmer: 0.88,
        oceanWaveIntensity: 0.34,
      },
      ko: {
        name: '12월',
        enName: 'DECEMBER',
        seasonBadge: '황금 건기 · 따뜻한 겨울 섬 휴양',
        note: '한국의 한겨울을 벗어나 27.1°C의 부드러운 햇살과 맑은 바다를 누리는 대표 건기입니다.',
        sightseeing: '강수일수 7일 안팎으로 쾌적해 연말 가족 여행과 허니문 모두 높은 만족도를 보입니다.',
        swimming: '건기 특성상 맑은 날이 많지만 해상 투어와 스노클링 전 당일 기상·파고 확인은 필수입니다.',
        activities: '연말 가족 비치 리조트, 안토이 군도 투어, 선셋 다이닝',
      },
      vi: {
        name: 'Tháng 12',
        enName: 'DECEMBER',
        seasonBadge: 'Mùa khô vàng · Nắng dịu cuối năm',
        note: 'Mưa ít (77 mm, ~7 ngày), nhiệt độ ôn hòa 27,1°C — một trong những tháng đẹp nhất của Phú Quốc.',
        sightseeing: 'Thời tiết khô ráo, nắng nhẹ, rất lý tưởng cho cả kỳ nghỉ gia đình, cặp đôi và đoàn đa thế hệ.',
        swimming: 'Khí hậu khô thoáng thuận lợi cho hoạt động biển; vẫn luôn kiểm tra dự báo gió sóng trước khi ra đảo.',
        activities: 'Kỳ nghỉ biển cuối năm, lặn ngắm san hô, tiệc hoàng hôn trên biển',
      },
    },
  ]),

  /**
   * 6 Signature Phu Quoc Experience Themes (Scene 02 — Find Your Island Season)
   */
  seasons: Object.freeze([
    {
      id: 'islandSea',
      icon: 'islandSea',
      months: [11, 12, 1, 2, 3, 4],
      ko: {
        label: 'ISLAND & SEA',
        title: '해변 · 섬 호핑',
        period: '11월 – 4월',
        rationale:
          '건기 구간(월 강수량 21~180mm)은 맑은 하늘과 낮은 강수일수로 해변 휴양과 남부 군도 탐방에 가장 유리한 장기 통계 구간입니다. 출항 전 당일 해상 예보 확인이 필수입니다.',
        activities: '바이사오 · 바이켐 백사장 산책, 남부 안토이 군도 요트, 해변 선셋 감상',
      },
      vi: {
        label: 'ISLAND & SEA',
        title: 'Biển đảo',
        period: 'Tháng 11 – 4',
        rationale:
          'Mùa khô (21–180 mm/tháng) có nắng ổn định và ít mưa rào theo chuẩn khí hậu WMO, tạo điều kiện thuận lợi cho lịch trình bãi biển và du ngoạn đảo. Luôn kiểm tra sóng gió thực tế theo ngày.',
        activities: 'Tắm biển Bãi Sao · Bãi Kem, du ngoạn quần đảo An Thới, ngắm hoàng hôn bờ Tây',
      },
    },
    {
      id: 'snorkeling',
      icon: 'snorkeling',
      months: [12, 1, 2, 3, 4],
      ko: {
        label: 'CORAL SNORKELING',
        title: '산호 스노클링',
        period: '12월 – 4월',
        rationale:
          '연중 강수량과 강수일수가 가장 적은 12~4월은 빗물 유입이 적어 수중 시야가 맑은 경향을 보입니다. 실제 입수·출항 여부는 당일 파고와 현지 안전 지침에 따릅니다.',
        activities: '남부 산호 군락 스노클링, 얕은 옥빛 라군 카약, 프라이빗 보트 투어',
      },
      vi: {
        label: 'CORAL SNORKELING',
        title: 'Lặn ngắm san hô',
        period: 'Tháng 12 – 4',
        rationale:
          'Giai đoạn khô nhất năm (21–137 mm/tháng) ít mưa và nước thường trong hơn theo thống kê nhiều năm. Điều kiện lặn an toàn luôn phụ thuộc gió sóng và hướng dẫn cảng vụ từng ngày.',
        activities: 'Lặn ống thở ngắm rạn san hô Nam đảo, chèo kayak làn nước trong, ca nô riêng',
      },
    },
    {
      id: 'family',
      icon: 'family',
      months: [11, 12, 1, 2, 3],
      ko: {
        label: 'FAMILY ESCAPE',
        title: '가족 여행',
        period: '11월 – 3월',
        rationale:
          '평균 기온 26.8~28.4°C의 온화한 열대 날씨와 적은 비 덕분에 아이부터 어르신까지 3대 가족 모두가 일정 변경 부담 없이 여유롭게 이동할 수 있습니다.',
        activities: '프라이빗 비치 리조트, 잔잔한 라군 물놀이, 가족 전용 차량 섬 투어',
      },
      vi: {
        label: 'FAMILY ESCAPE',
        title: 'Gia đình',
        period: 'Tháng 11 – 3',
        rationale:
          'Nhiệt độ dễ chịu 26,8–28,4°C và số ngày mưa thấp giúp cả trẻ nhỏ lẫn người lớn tuổi di chuyển nhẹ nhàng, tận hưởng trọn vẹn bãi biển lẫn khu nghỉ dưỡng.',
        activities: 'Resort có bãi biển riêng, vui chơi ven vịnh cát trắng, xe riêng tham quan đảo',
      },
    },
    {
      id: 'honeymoon',
      icon: 'honeymoon',
      months: [12, 1, 2, 3],
      ko: {
        label: 'ROMANTIC HONEYMOON',
        title: '허니문',
        period: '12월 – 3월',
        rationale:
          '구름이 적고 습도가 쾌적한 12~3월은 태국만 서쪽 수평선 위로 붉게 물드는 푸꾸옥의 대표 황금 노을과 야외 캔들라이트 다이닝을 즐기기 가장 좋은 시기입니다.',
        activities: '서해안 선셋 프라이빗 디너, 오션뷰 풀빌라, 커플 스파 리추얼',
      },
      vi: {
        label: 'ROMANTIC HONEYMOON',
        title: 'Honeymoon',
        period: 'Tháng 12 – 3',
        rationale:
          'Bầu trời quang đãng, ít mây mù vào tháng 12–3 mang lại xác suất cao chiêm ngưỡng hoàng hôn vàng rực trên vịnh Thái Lan cùng những bữa tối riêng tư bên biển.',
        activities: 'Tiệc tối hoàng hôn riêng tư, biệt thự hồ bơi hướng biển, spa đôi thư giãn',
      },
    },
    {
      id: 'resort',
      icon: 'resort',
      months: [1, 2, 5, 6, 10, 11, 12],
      ko: {
        label: 'RESORT SANCTUARY',
        title: '럭셔리 휴양',
        period: '연중 · 5–6월 / 10–2월',
        rationale:
          '건기에는 햇살 가득한 야외 휴양을, 5~6월·10월 전환기에는 한적하고 합리적인 분위기 속에서 프라이빗 풀빌라와 스파 중심의 깊은 쉼을 누릴 수 있습니다.',
        activities: '5성급 풀빌라 스테이케이션, 트로피컬 스파, 해변 라운지 티타임',
      },
      vi: {
        label: 'RESORT SANCTUARY',
        title: 'Nghỉ dưỡng',
        period: 'Quanh năm · T5–6 & T10–2',
        rationale:
          'Phú Quốc phù hợp nghỉ dưỡng quanh năm: mùa khô tràn nắng cho hồ bơi biển, còn các tháng giao mùa 5–6 và 10 yên tĩnh, dịu mát rất lý tưởng cho kỳ nghỉ villa và spa.',
        activities: 'Biệt thự hồ bơi riêng, trị liệu spa nhiệt đới, thư giãn bên vịnh biển',
      },
    },
    {
      id: 'nature',
      icon: 'nature',
      months: [5, 6, 7, 10, 11],
      ko: {
        label: 'NATURE DISCOVERY',
        title: '자연 · 숲 탐방',
        period: '5–7월 · 10–11월',
        rationale:
          '적당한 비가 내리는 우기 초·후반에는 푸꾸옥 국립공원 열대림과 계곡 폭포가 가장 생생하게 깨어나며, 10~11월은 맑은 하늘과 초록 숲이 절묘하게 어우러집니다.',
        activities: '북부 원시림 산책, 계곡 폭포 탐방, 맹그로브 강 카약, 어촌 풍경 감상',
      },
      vi: {
        label: 'NATURE DISCOVERY',
        title: 'Khám phá thiên nhiên',
        period: 'Tháng 5–7 & 10–11',
        rationale:
          'Lượng mưa nhiệt đới giúp hệ sinh thái rừng nguyên sinh và suối thác Phú Quốc tràn đầy sức sống, đặc biệt tháng 10–11 kết hợp hài hòa giữa rừng xanh và bầu trời hửng nắng.',
        activities: 'Khám phá rừng nguyên sinh Bắc đảo, suối thác mùa nước, chèo thuyền sông êm',
      },
    },
  ]),

  /**
   * 6 Season-Adaptive Island Travel Guide Items (Scene 03 — Island Travel Guide):
   * 1. wardrobe (Trang phục)
   * 2. sunCare (Chống nắng)
   * 3. rainPrep (Chuẩn bị mùa mưa)
   * 4. seaSafety (An toàn biển đảo)
   * 5. kidsCare (Gia đình có trẻ nhỏ)
   * 6. seniorCare (Người lớn tuổi)
   */
  tipsBySeason: Object.freeze({
    dry: {
      ko: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: '계절 맞춤 옷차림',
          summary: '통풍 좋은 린넨·리조트 웨어와 저녁용 얇은 가디건',
          detail:
            '12~2월은 낮 30°C 안팎, 아침·저녁 22.8~23.6°C로 선선한 바닷바람이 붑니다. 가벼운 여름복 위주로 챙기되 저녁 해변 다이닝과 냉방 차량용 얇은 겉옷을 곁들이세요.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: '자외선 차단 & 필수품',
          summary: 'SPF50+ 리프세이프 선크림, 선글라스, 챙 넓은 모자',
          detail:
            '건기에는 구름이 적어 자외선 지수가 높습니다. 바다와 산호 보호를 위해 리프세이프(Reef-safe) 선크림을 사용하고, 야외 활동 시 2~3시간마다 덧발라 주세요.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: '우기 · 스콜 대비',
          summary: '연중 가장 건조한 구간 (월 4~7일 · 21~77mm)',
          detail:
            '비 부담이 가장 적은 시기지만 열대 섬 특성상 짧은 소나기가 스칠 수 있어 양산 겸용 초경량 접이식 우산 하나면 충분합니다.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: '해상 · 섬 투어 안전',
          summary: '당일 파고·풍속 확인, 구명조끼 착용 및 산호 보호',
          detail:
            '건기라도 일시적 돌풍이나 조류가 발생할 수 있으므로 월만으로 해상 안전을 단정하지 마세요. 당일 항만 운항 허가와 해변 깃발을 확인하고 구명조끼·아쿠아슈즈를 반드시 착용하세요.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: '영유아 · 어린이 동반 팁',
          summary: '긴팔 래시가드, 수분 보충, 정오 그늘 휴식',
          detail:
            '비가 적고 기온이 쾌적해 아이와 함께하기 좋습니다. 햇볕이 강한 12~14시에는 리조트 실내·그늘에서 쉬고, 해변에서는 긴팔 UV 래시가드와 아쿠아슈즈를 준비하세요.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: '어르신 동반 팁',
          summary: '오전 중심 여유 동선과 미끄럼 없는 리조트 샌들',
          detail:
            '습도가 낮아 야외 이동이 한결 수월합니다. 오전 8~11시 해변·전망 감상을 배치하고, 보트 승하선 시 접지력이 좋은 신발과 개인 상비약을 챙겨 두세요.',
        },
      ],
      vi: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: 'Trang phục theo mùa',
          summary: 'Vải linen, cotton thoáng mát và áo khoác mỏng buổi tối',
          detail:
            'Tháng 12–2 trời khô ráo, ban ngày quanh 30°C và tối dịu 22,8–23,6°C có gió biển nhẹ. Ưu tiên trang phục biển sáng màu và mang thêm khăn/áo khoác mỏng cho bữa tối ngoài trời.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: 'Chống nắng & bảo vệ da',
          summary: 'Kem chống nắng SPF50+ thân thiện san hô, kính râm, mũ rộng vành',
          detail:
            'Mùa khô nắng nhiều và chỉ số UV cao. Nên dùng kem chống nắng Reef-safe để bảo vệ rạn san hô và thoa lại sau mỗi 2 giờ khi bơi hoặc đi thuyền.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: 'Chuẩn bị mưa ngắn trái mùa',
          summary: 'Giai đoạn ít mưa nhất năm (4–7 ngày mưa · 21–77 mm)',
          detail:
            'Xác suất mưa rất thấp nhưng khí hậu đảo nhiệt đới vẫn có thể có mưa thoáng qua; một chiếc ô gấp gọn dùng được cho cả nắng và mưa là đủ.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: 'An toàn biển đảo',
          summary: 'Kiểm tra dự báo sóng gió từng ngày, mặc áo phao đúng quy chuẩn',
          detail:
            'Không cam kết biển êm tuyệt đối chỉ dựa vào mùa khô. Luôn theo dõi thông báo cảng vụ, cờ cảnh báo bãi biển, mặc áo phao khi đi tàu/lặn và không chạm hay giẫm lên san hô.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: 'Gia đình có trẻ nhỏ',
          summary: 'Đồ bơi chống UV dài tay, dép đi biển và bù nước đều đặn',
          detail:
            'Thời tiết khô dịu rất thích hợp cho bé vui chơi ngoài trời. Nên ưu tiên tắm biển trước 10:30 hoặc sau 15:30 và nghỉ trưa tránh nắng đỉnh điểm.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: 'Người lớn tuổi',
          summary: 'Lịch trình nhẹ nhàng buổi sáng, giày bám tốt khi lên xuống tàu',
          detail:
            'Nền nhiệt ôn hòa, đường khô ráo dễ di chuyển. Nên sắp xếp tham quan sáng sớm, tránh nắng trưa và chọn phương tiện di chuyển êm ái có điều hòa.',
        },
      ],
    },

    warmDry: {
      ko: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: '계절 맞춤 옷차림',
          summary: '초경량 통기성 여름복과 여벌 티셔츠',
          detail:
            '3~4월은 낮 최고기온이 32.1~32.4°C까지 올라갑니다. 땀이 빠르게 마르는 린넨·면 소재와 밝은 색상의 가벼운 복장이 가장 쾌적합니다.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: '자외선 차단 & 필수품',
          summary: '고지수 방수 선크림, 애프터선 젤, 개인 보냉 텀블러',
          detail:
            '한낮 햇살이 강하므로 선크림·모자·선글라스와 함께 수딩젤을 챙기세요. 이동 중 수시로 수분과 전해질을 보충하는 것이 중요합니다.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: '우기 · 스콜 대비',
          summary: '4월 후반 짧은 전환기 소나기용 접이식 우산',
          detail:
            '3월은 건조하지만 4월 중후반부터 오후 짧은 소나기가 늘기 시작합니다(월 10일). 양산 겸용 소형 우산을 가방에 두면 실용적입니다.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: '해상 · 섬 투어 안전',
          summary: '소나기 전후 돌풍 확인, 오전 출항 및 구명장비 필수',
          detail:
            '4월 전환기에는 오후 갑작스러운 스콜과 돌풍이 생길 수 있습니다. 해양 액티비티는 오전 시간대를 우선하고 당일 기상 예보와 현지 선장의 안전 판단을 따르세요.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: '영유아 · 어린이 동반 팁',
          summary: '11~15시 실내 휴식, 모자·UV 수영복·전해질 음료',
          detail:
            '연중 가장 따뜻한 시기이므로 아이가 열기에 지치지 않도록 오전 10시 전과 오후 4시 이후에 물놀이를 즐기고, 한낮에는 리조트 키즈룸이나 낮잠 시간을 확보하세요.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: '어르신 동반 팁',
          summary: '한낮 야외 보행 최소화, 전용 차량 이동 및 수분 섭취',
          detail:
            '32°C 안팎의 낮 기온에서는 야외 도보를 줄이고 냉방 차량·라운지 휴식을 충분히 배치하세요. 해 질 녘 선셋 감상과 저녁 식사 중심 동선이 편안합니다.',
        },
      ],
      vi: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: 'Trang phục theo mùa',
          summary: 'Đồ hè siêu nhẹ, thấm hút nhanh và áo thay dự phòng',
          detail:
            'Tháng 3–4 là giai đoạn nóng nhất năm (cao nhất TB 32,1–32,4°C). Nên chọn vải lanh, cotton mỏng, màu sáng và dép thoáng khí.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: 'Chống nắng & làm dịu da',
          summary: 'Kem chống nắng chống nước, gel nha đam và nước điện giải',
          detail:
            'Nắng trưa mạnh, cần che chắn kỹ khi đi biển hoặc đi đảo, bổ sung nước thường xuyên và dùng gel làm dịu da vào buổi tối.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: 'Chuẩn bị mưa chuyển mùa',
          summary: 'Mưa rào chiều ngắn bắt đầu xuất hiện trong tháng 4 (~10 ngày)',
          detail:
            'Cuối tháng 4 đôi lúc có cơn giông ngắn giải nhiệt buổi chiều; nên mang ô gấp nhỏ gọn dùng cho cả nắng và mưa.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: 'An toàn biển đảo',
          summary: 'Ưu tiên đi đảo buổi sáng, theo dõi giông gió cục bộ buổi chiều',
          detail:
            'Thời kỳ chuyển mùa có thể phát sinh giông lốc ngắn vào cuối chiều. Luôn kiểm tra dự báo trong ngày, mặc áo phao và tuân thủ lệnh điều phối của thuyền trưởng.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: 'Gia đình có trẻ nhỏ',
          summary: 'Tránh nắng 11:00–15:00, mặc đồ bơi chống UV và bù nước',
          detail:
            'Cho bé tắm biển sáng sớm hoặc chiều mát; giữa trưa ưu tiên nghỉ ngơi trong phòng mát, khu vui chơi trong nhà và ăn trái cây bổ sung nước.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: 'Người lớn tuổi',
          summary: 'Giảm đi bộ ngoài trời lúc nắng gắt, ưu tiên xe riêng điều hòa',
          detail:
            'Nhiệt độ trưa cao dễ gây mệt; nên phân bổ tham quan sáng sớm, nghỉ trưa dài và tận hưởng gió biển mát vào buổi chiều tối.',
        },
      ],
    },

    monsoonEarly: {
      ko: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: '계절 맞춤 옷차림',
          summary: '속건성 의류, 경량 방수 바람막이, 미끄럼 방지 샌들',
          detail:
            '5월·10월·11월 전환기에는 맑음과 소나기가 교차합니다. 빨리 마르는 옷과 가벼운 방수 아우터, 젖어도 편한 신발을 챙기면 하루 일정이 매끄럽습니다.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: '자외선 차단 & 필수품',
          summary: '선크림 + 방수 파우치 + 모기 기피제',
          detail:
            '비가 갠 직후에는 자외선이 매우 강해집니다. 선크림과 함께 숲·야외 저녁 산책용 벌레 기피제, 스마트폰 보호용 방수 파우치를 함께 준비하세요.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: '우기 · 스콜 대비',
          summary: '월 13~20일 강수 · 오전 야외 / 오후 유연 일정 구성',
          detail:
            '비가 하루 종일 이어지기보다 특정 시간대 소나기로 내리는 날이 많습니다. 야외 활동은 오전에 배치하고 오후에는 스파·카페 등 실내 대안을 열어 두세요.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: '해상 · 섬 투어 안전',
          summary: '풍향 전환기 파고 점검, 서·동해안 해황 비교 필수',
          detail:
            '계절풍이 바뀌는 5월·10~11월은 섬 서쪽과 동쪽의 파도 차이가 큽니다. 월만 믿고 입수하지 말고 당일 해상 예보, 해변 깃발, 현지 항만 통제를 반드시 확인하세요.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: '영유아 · 어린이 동반 팁',
          summary: '어린이 우비, 여벌 신발, 실내 키즈 클럽 활용',
          detail:
            '갑작스러운 소나기에 대비해 아이용 경량 우비와 마른 여벌 옷을 휴대하고, 비가 올 때 바로 즐길 수 있는 실내 키즈 시설 보유 리조트를 추천합니다.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: '어르신 동반 팁',
          summary: '젖은 바닥 미끄럼 주의, 도어 투 도어 전용 차량 이동',
          detail:
            '소나기 뒤 젖은 리조트 통로나 돌길은 미끄러울 수 있습니다. 접지력이 좋은 신발을 착용하고 우천 시 이동 부담이 없는 전용 차량 일정을 구성하세요.',
        },
      ],
      vi: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: 'Trang phục theo mùa',
          summary: 'Vải mau khô, áo khoác chống thấm nhẹ và dép chống trượt',
          detail:
            'Tháng 5, 10 và 11 là thời điểm giao mùa nắng mưa xen kẽ. Trang phục gọn nhẹ nhanh khô cùng áo khoác mỏng chống nước giúp dễ dàng thích ứng trong ngày.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: 'Chống nắng & chống côn trùng',
          summary: 'Kem chống nắng, túi chống nước và xịt chống muỗi dịu nhẹ',
          detail:
            'Khoảng nắng sau mưa vẫn có tia UV cao; đồng thời độ ẩm tăng nên mang thêm xịt chống muỗi khi dạo vườn cây hoặc rừng nguyên sinh.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: 'Chuẩn bị mùa mưa chuyển tiếp',
          summary: '13–20 ngày mưa/tháng · Ưu tiên hoạt động ngoài trời buổi sáng',
          detail:
            'Mưa thường đến theo đợt ngắn rồi hửng nắng. Mang theo ô gấp hoặc áo mưa nhẹ và giữ khung buổi chiều linh hoạt cho spa, cà phê hoặc nghỉ tại resort.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: 'An toàn biển đảo',
          summary: 'Chú ý hướng gió đổi mùa giữa bờ Tây và bờ Đông đảo',
          detail:
            'Giai đoạn chuyển mùa hướng gió và sóng thay đổi nhanh giữa hai bờ đảo. Luôn kiểm tra dự báo biển hàng ngày, tuân thủ cờ bãi biển và lệnh xuất bến của cảng vụ.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: 'Gia đình có trẻ nhỏ',
          summary: 'Áo mưa bộ nhỏ gọn, đồ thay khô và resort có Kids Club',
          detail:
            'Luôn mang theo một bộ quần áo khô và khăn mềm cho bé khi di chuyển; chọn resort có khu vui chơi trong nhà giúp bé luôn hào hứng dù trời đổ mưa bất chợt.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: 'Người lớn tuổi',
          summary: 'Đề phòng đường trơn sau mưa, ưu tiên xe đưa đón tận nơi',
          detail:
            'Lối đi lát đá và bậc cầu tàu dễ trơn khi ướt; cần đi giày đế bám tốt, hạn chế di chuyển xa lúc trời mưa và dành thời gian nghỉ dưỡng ấm áp.',
        },
      ],
    },

    monsoonPeak: {
      ko: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: '계절 맞춤 옷차림',
          summary: '속건성 기능성 의류, 방수 재킷, 젖어도 편한 아쿠아슈즈',
          detail:
            '6~9월은 우기 절정(369~542mm)으로 습도가 높습니다. 통풍과 건조가 빠른 의류, 방수 윈드브레이커, 여분 양말과 방수 샌들을 넉넉히 준비하세요.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: '자외선 & 우기 휴대품',
          summary: '전자기기 방수팩, 가벼운 선크림, 모기 기피제',
          detail:
            '흐린 날에도 자외선은 투과되므로 가벼운 선크림을 유지하고, 여권·스마트폰 보호용 방수 파우치와 습기 대비 지퍼백을 챙기면 유용합니다.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: '우기 · 스콜 대비',
          summary: '월 20~23일 강수 · 실내·리조트 중심의 여유로운 버퍼 일정',
          detail:
            '남서 계절풍 영향으로 국지성 호우가 잦습니다. 빡빡한 야외 투어 대신 5성급 리조트 휴양, 스파, 미식 다이닝과 맑은 틈의 근거리 탐방으로 유연하게 계획하세요.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: '해상 · 섬 투어 안전',
          summary: '파고·이안류 주의, 해상 투어는 당일 항만 통제 최우선',
          detail:
            '6~9월은 서해안 파도와 이안류가 강해지는 날이 많으며 기상 악화 시 보트·스노클링이 취소될 수 있습니다. 적색 깃발 시 절대 입수하지 말고 안전한 리조트 풀을 이용하세요.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: '영유아 · 어린이 동반 팁',
          summary: '어린이 레인코트, 키즈 클럽·온수풀 보유 리조트 선택',
          detail:
            '바람이 동반된 비에는 우산보다 양손이 자유로운 우비가 안전합니다. 실내 키즈 클럽과 키즈 프로그램이 탄탄한 리조트 위주로 구성하면 비 오는 날도 즐겁습니다.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: '어르신 동반 팁',
          summary: '야외 강행군 지양, 웰니스 스파·미식 중심 편안한 일정',
          detail:
            '기온은 27.6~28.4°C로 선선하지만 습도와 빗길 이동이 부담될 수 있습니다. 차량 도어 투 도어 이동, 접지력 좋은 신발, 실내 스파와 휴식을 중심으로 배려해 주세요.',
        },
      ],
      vi: [
        {
          id: 'wardrobe',
          icon: 'wardrobe',
          title: 'Trang phục theo mùa',
          summary: 'Trang phục nhanh khô, áo khoác chống thấm và giày bám tốt',
          detail:
            'Tháng 6–9 là cao điểm mùa mưa Tây Nam (369–542 mm/tháng) với độ ẩm cao. Ưu tiên vải mau khô, áo khoác chống nước gọn nhẹ và dép/sandal chống trượt.',
        },
        {
          id: 'sunCare',
          icon: 'sunCare',
          title: 'Chống nắng & đồ dùng mùa mưa',
          summary: 'Kem chống nắng nhẹ, túi chống nước thiết bị và chống muỗi',
          detail:
            'Tia UV vẫn xuyên qua mây nên vẫn cần chống nắng khi ra ngoài; chuẩn bị thêm túi chống nước bảo vệ điện thoại, hộ chiếu và túi zip đựng đồ ẩm.',
        },
        {
          id: 'rainPrep',
          icon: 'rainPrep',
          title: 'Chuẩn bị mùa mưa cao điểm',
          summary: '20–23 ngày mưa/tháng · Giữ lịch trình mở và ưu tiên trải nghiệm trong nhà',
          detail:
            'Mưa rào lớn có thể đến bất ngờ theo gió mùa Tây Nam. Nên kết hợp nghỉ dưỡng resort, spa thảo mộc, lớp nấu ăn và ẩm thực địa phương thay vì lịch trình ngoài trời quá dày.',
        },
        {
          id: 'seaSafety',
          icon: 'seaSafety',
          title: 'An toàn biển đảo',
          summary: 'Cảnh giác sóng lớn, dòng chảy xa bờ và tuân thủ lệnh cấm biển',
          detail:
            'Giai đoạn tháng 6–9 thường có biển động mạnh ở bờ Tây và tour tàu/lặn san hô có thể tạm dừng theo cảnh báo thời tiết. Tuyệt đối không tắm biển khi có cờ đỏ; ưu tiên hồ bơi resort an toàn.',
        },
        {
          id: 'kidsCare',
          icon: 'kidsCare',
          title: 'Gia đình có trẻ nhỏ',
          summary: 'Áo mưa cho bé, quần áo giữ ấm nhẹ sau mưa và Kids Club',
          detail:
            'Áo mưa bộ gọn nhẹ an toàn hơn ô khi có gió lớn; chuẩn bị thêm áo khoác mỏng cho bé khi vào phòng điều hòa và chọn resort có khu vui chơi trong nhà.',
        },
        {
          id: 'seniorCare',
          icon: 'seniorCare',
          title: 'Người lớn tuổi',
          summary: 'Tránh di chuyển xa lúc mưa lớn, chú trọng nghỉ dưỡng và chống trượt',
          detail:
            'Nền nhiệt dịu mát quanh 27,6–28,4°C nhưng mặt đường dễ trơn ướt. Nên đi giày chống trượt, dùng xe riêng đón trả tận sảnh và ưu tiên thư giãn, chăm sóc sức khỏe tại resort.',
        },
      ],
    },
  }),
});

export default PHU_QUOC_CLIMATE_DATA;
