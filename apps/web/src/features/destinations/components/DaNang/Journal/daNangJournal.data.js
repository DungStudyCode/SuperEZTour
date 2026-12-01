/**
 * Super EZ Tour — Da Nang Editorial Travel Journal Data
 * Korean-first Luxury Travel Magazine Dispatches (KO / VI Parity).
 *
 * Production Safety Policy:
 * - All pre-launch editorial essays carry `publicationStatus: 'PREVIEW'` and `isSampleEditorial: true`.
 * - Filtered out (`null`) in unflagged `PUBLIC` production builds so unapproved sample
 *   content never leaks to live production.
 * - Zero fake customer reviews, zero fabricated ratings, zero fake `/blog/*` routes.
 */

export const DA_NANG_JOURNAL_ARTICLES = Object.freeze([
  Object.freeze({
    id: 'dn-journal-two-tempos',
    issueNumber: '01',
    isFeatured: true,
    publicationStatus: 'PREVIEW',
    isSampleEditorial: true,
    readingMinutes: 4,
    category: Object.freeze({
      ko: 'SEASONAL RHYTHM · 계절과 시간의 미학',
      vi: 'SEASONAL RHYTHM · Nhịp điệu mùa & thời gian',
    }),
    image: Object.freeze({
      src: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1400&q=82',
      alt: Object.freeze({
        ko: '아침 구름 위로 드러나는 다낭 해안과 산악 풍경',
        vi: 'Khung cảnh biển và núi Đà Nẵng ẩn hiện trong nắng sớm',
      }),
      caption: Object.freeze({
        ko: '이른 오전의 고산 지대와 늦은 오후의 해안선은 같은 도시에서도 전혀 다른 공기를 선사합니다.',
        vi: 'Buổi sáng sớm trên đỉnh núi cao và chiều muộn dọc bờ biển mang lại hai bầu không khí hoàn toàn khác biệt.',
      }),
    }),
    title: Object.freeze({
      ko: '다낭의 두 가지 시간: 아침 미케비치와 해 질 녘 호이안 사이',
      vi: 'Hai nhịp thời gian Đà Nẵng: Giữa bình minh Mỹ Khê và hoàng hôn Phố Hội',
    }),
    deck: Object.freeze({
      ko: '정해진 시간표에 쫓기지 않을 때 비로소 보이는 중부 베트남의 빛과 온도. 하루의 동선을 오전의 청량함과 저녁의 여운으로 나누어 설계하는 법.',
      vi: 'Vẻ đẹp của miền Trung chỉ thực sự mở ra khi bạn không bị thúc ép bởi lịch trình vội vã — cách chia nhịp ngày giữa buổi sớm trong trẻo và chiều tối lắng đọng.',
    }),
    pullQuote: Object.freeze({
      ko: '좋은 휴양지 일정은 얼마나 많은 곳을 들렀는가가 아니라, 가장 뜨거운 한낮을 얼마나 우아하게 비워 두었는가로 결정됩니다.',
      vi: 'Một hành trình nghỉ dưỡng tinh tế không đo bằng số điểm check-in, mà bằng khoảng lặng thư thái bạn dành cho buổi trưa nắng vàng.',
    }),
    body: Object.freeze({
      ko: [
        '다낭과 호이안을 잇는 중부 해안선은 시간대에 따라 표정이 선명하게 달라집니다. 오전 8시 이전의 미케비치와 손짜 반도는 바람이 선선하고 시야가 맑아 가벼운 해안 드라이브나 바나힐 고산 지대 이동에 가장 쾌적한 시간대입니다.',
        '반대로 태양이 가장 높이 뜨는 정오부터 오후 3시 사이에는 무리한 야외 도보 일정을 피하고, 리조트 풀빌라에서의 휴식이나 조용한 실내 스파 테라피로 호흡을 고르는 편이 여행의 피로도를 크게 낮춰 줍니다.',
        '해가 기울기 시작하는 오후 4시 무렵 전용 차량으로 천천히 호이안 구시가지로 향하면, 한낮의 열기가 가신 골목과 투본강 위로 하나둘 켜지는 등불의 고즈넉한 정취를 가장 여유롭게 마주할 수 있습니다.',
      ],
      vi: [
        'Dải bờ biển miền Trung nối liền Đà Nẵng và Hội An thay đổi sắc thái rõ rệt theo từng khung giờ trong ngày. Trước 8 giờ sáng, biển Mỹ Khê và bán đảo Sơn Trà đón làn gió mát lành, tầm nhìn trong trẻo — thời điểm lý tưởng nhất để dạo cung đường biển hoặc khởi hành lên đỉnh Bà Nà.',
        'Ngược lại, khoảng thời gian từ 12 giờ trưa đến 3 giờ chiều là lúc nên gác lại các hoạt động đi bộ ngoài trời để tận hưởng hồ bơi riêng tại resort hoặc liệu trình spa tĩnh lặng, giúp cả đoàn giữ trọn năng lượng.',
        'Khi nắng dịu dần vào khoảng 4 giờ chiều, xe riêng đưa bạn thong thả về phố cổ Hội An đúng lúc những con hẻm rêu phong dịu mát và hàng đèn lồng bên sông Hoài bắt đầu lên đèn.',
      ],
    }),
    curatorNotes: Object.freeze({
      ko: [
        '건기(2월~8월)에는 오전 야외 명소 · 한낮 리조트 휴식 · 선셋 호이안 코스가 가장 안정적입니다.',
        '단독 차량 이동 시 일행의 컨디션에 맞춰 출발 시각을 30분~1시간 단위로 유연하게 조정할 수 있습니다.',
      ],
      vi: [
        'Mùa khô (tháng 2 – tháng 8) phù hợp nhất với nhịp: tham quan sáng sớm · nghỉ trưa tại resort · đón hoàng hôn Hội An.',
        'Khi đi xe riêng theo đoàn, giờ xuất phát luôn có thể linh hoạt điều chỉnh 30–60 phút theo thể trạng thực tế.',
      ],
    }),
    consultationTopic: Object.freeze({
      ko: '[트래블 저널 문의] 다낭 · 호이안 오전/선셋 여유 동선 맞춤 설계 상담',
      vi: '[Tư vấn từ Blog] Thiết kế lịch trình Đà Nẵng · Hội An nhịp độ thư thái sáng & hoàng hôn',
    }),
  }),
  Object.freeze({
    id: 'dn-journal-family-pacing',
    issueNumber: '02',
    isFeatured: false,
    publicationStatus: 'PREVIEW',
    isSampleEditorial: true,
    readingMinutes: 3,
    category: Object.freeze({
      ko: 'FAMILY & PACING · 가족 동선 노트',
      vi: 'FAMILY & PACING · Nhịp đi gia đình',
    }),
    image: Object.freeze({
      src: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=900&q=80',
      alt: Object.freeze({
        ko: '여유로운 해변 리조트 산책로와 야자수 그늘',
        vi: 'Lối dạo bộ rợp bóng dừa yên bình trong khu nghỉ dưỡng ven biển',
      }),
      caption: Object.freeze({
        ko: '어르신과 아이가 함께하는 여정일수록 이동 횟수보다 대기 시간 최소화가 중요합니다.',
        vi: 'Với gia đình nhiều thế hệ, việc giảm thời gian chờ đợi quan trọng hơn số lượng điểm đến.',
      }),
    }),
    title: Object.freeze({
      ko: '부모님과 아이가 모두 편안한 3대 가족 다낭 동선의 원칙',
      vi: 'Nguyên tắc thiết kế lộ trình Đà Nẵng êm ái cho gia đình ba thế hệ',
    }),
    deck: Object.freeze({
      ko: '숙소 이동은 최소화하고, 차량 승하차 동선과 식사 좌석 간격까지 세심하게 배려하는 가족 여행 큐레이션.',
      vi: 'Hạn chế đổi khách sạn, tối ưu điểm đón trả tận sảnh và chọn không gian dùng bữa thoáng đãng cho ông bà và trẻ nhỏ.',
    }),
    pullQuote: Object.freeze({
      ko: '가족 여행의 만족도는 화려한 일정표보다 차 안의 시원한 공기와 기다림 없는 식탁에서 완성됩니다.',
      vi: 'Sự hài lòng của chuyến đi gia đình đến từ chiếc xe mát lạnh chờ sẵn ở sảnh và bàn ăn riêng không phải xếp hàng.',
    }),
    body: Object.freeze({
      ko: [
        '부모님과 어린 자녀를 동반한 다낭 여행에서 가장 흔한 실수는 짧은 일정 안에 숙소를 두세 번 옮기거나 하루에 세 곳 이상의 원거리 코스를 넣는 것입니다.',
        '한 곳의 검증된 비치 리조트 또는 풀빌라를 거점으로 삼고, 하루 한 가지 핵심 외출만 계획하면 짐을 다시 싸는 번거로움 없이 모두가 각자의 속도로 휴식을 누릴 수 있습니다.',
        '특히 다른 팀과 합승하지 않는 단독 밴이나 리무진을 이용하면 유모차나 여벌 옷을 차에 두고 다닐 수 있어 이동 부담이 눈에 띄게 줄어듭니다.',
      ],
      vi: [
        'Sai lầm phổ biến nhất trong các chuyến đi Đà Nẵng cùng ông bà và trẻ nhỏ là đổi khách sạn liên tục hoặc ghép quá nhiều điểm xa trong cùng một ngày.',
        'Chọn một resort hoặc villa biển làm tâm điểm nghỉ ngơi và chỉ dành một hoạt động chính mỗi ngày giúp cả nhà không phải thu dọn hành lý nhiều lần.',
        'Đặc biệt, xe riêng không ghép đoàn cho phép để sẵn xe đẩy trẻ em, áo khoác nhẹ ngay trên xe và dừng nghỉ bất cứ lúc nào gia đình cần.',
      ],
    }),
    curatorNotes: Object.freeze({
      ko: [
        '계단이 많은 코스 대신 케이블카 · 평지 산책 위주의 명소를 우선 배치하는 것이 좋습니다.',
        '향신료에 민감한 가족을 위해 고수 제외 및 담백한 조리 요청을 사전에 조율해 둘 수 있습니다.',
      ],
      vi: [
        'Ưu tiên tuyến cáp treo và lối dạo phẳng thay vì các điểm có nhiều bậc thang cao.',
        'Có thể dặn trước nhà hàng gia giảm gia vị, để riêng rau mùi phù hợp khẩu vị người lớn tuổi và trẻ em.',
      ],
    }),
    consultationTopic: Object.freeze({
      ko: '[트래블 저널 문의] 부모님 · 아이 동반 3대 가족 다낭 편안한 단독 일정 상담',
      vi: '[Tư vấn từ Blog] Lịch trình Đà Nẵng riêng tư nhẹ nhàng cho gia đình nhiều thế hệ',
    }),
  }),
  Object.freeze({
    id: 'dn-journal-coastal-table',
    issueNumber: '03',
    isFeatured: false,
    publicationStatus: 'PREVIEW',
    isSampleEditorial: true,
    readingMinutes: 3,
    category: Object.freeze({
      ko: 'CULINARY NOTES · 미식 큐레이션',
      vi: 'CULINARY NOTES · Ghi chép ẩm thực',
    }),
    image: Object.freeze({
      src: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?auto=format&fit=crop&w=900&q=80',
      alt: Object.freeze({
        ko: '정갈하게 차려진 베트남 중부 전통 요리와 신선한 허브',
        vi: 'Bàn ăn ẩm thực miền Trung trình bày tinh tế cùng thảo mộc tươi',
      }),
      caption: Object.freeze({
        ko: '소박한 로컬 아침 국수 한 그릇과 바닷가 선셋 디너의 균형이 여행의 미각을 풍성하게 만듭니다.',
        vi: 'Sự cân bằng giữa tô mì địa phương buổi sáng và bữa tối hải sản bên biển tạo nên dấu ấn vị giác trọn vẹn.',
      }),
    }),
    title: Object.freeze({
      ko: '미꽝 한 그릇에서 프라이빗 오션 다이닝까지, 중부 미식의 균형',
      vi: 'Từ tô Mì Quảng buổi sớm đến bàn tiệc tối bên biển: Cân bằng vị giác miền Trung',
    }),
    deck: Object.freeze({
      ko: '현지인이 사랑하는 담백한 아침 국수 명가와 위생 · 정찰제가 검증된 해산물 레스토랑을 조화롭게 엮는 법.',
      vi: 'Cách kết hợp hài hòa giữa quán ăn bản địa thanh đạm và nhà hàng hải sản niêm yết giá minh bạch, không gian riêng tư.',
    }),
    pullQuote: Object.freeze({
      ko: '진정한 로컬 미식은 불편함을 감수하는 모험이 아니라, 깔끔한 환경에서 현지의 제철 식재료를 맛보는 즐거움입니다.',
      vi: 'Trải nghiệm ẩm thực bản địa đích thực là thưởng thức nguyên liệu tươi ngon theo mùa trong không gian sạch sẽ, an tâm.',
    }),
    body: Object.freeze({
      ko: [
        '베트남 중부 요리는 북부의 담백함과 남부의 풍부한 허브 향이 절묘하게 어우러져 한국 여행자의 입맛에 무척 친숙하게 다가옵니다.',
        '오전 일정 중에는 강황 쌀면과 고소한 참깨 라이스페이퍼가 어우러진 미꽝이나 맑은 어묵 쌀국수로 가볍게 속을 채우고, 저녁에는 바닷바람이 통하는 테라스 좌석에서 갓 조리한 해산물 요리를 천천히 즐기는 구성을 추천합니다.',
        '사전에 좌석 위치와 메뉴 구성을 조율해 두면 현장에서 메뉴판을 두고 고민하거나 대기하는 시간 없이 식사와 대화에만 집중할 수 있습니다.',
      ],
      vi: [
        'Ẩm thực miền Trung dung hòa vị thanh tao cùng hương thơm thảo mộc tươi mát từ làng rau Trà Quế, rất dễ hợp khẩu vị du khách Hàn Quốc.',
        'Buổi trưa nhẹ nhàng với Mì Quảng hoặc Bún Chả Cá thanh ngọt, còn buổi tối dành trọn thời gian bên bàn tiệc hải sản gió biển lồng lộng là nhịp thưởng thức lý tưởng nhất.',
        'Đặt trước vị trí bàn đẹp và thống nhất thực đơn theo sở thích giúp đoàn tận hưởng bữa tối trọn vẹn mà không mất thời gian chờ đợi.',
      ],
    }),
    curatorNotes: Object.freeze({
      ko: [
        '갑각류 알레르기나 매운맛 조절이 필요한 일행이 있다면 예약 단계에서 미리 전달하는 것이 안전합니다.',
        '로컬 카페의 코코넛 커피와 솔트 커피는 한낮 더위를 식혀 주는 좋은 휴식 포인트가 됩니다.',
      ],
      vi: [
        'Nên ghi chú trước nếu trong đoàn có người dị ứng hải sản có vỏ hoặc muốn giảm độ cay.',
        'Một điểm dừng thưởng thức cà phê dừa hoặc cà phê muối bản địa giúp buổi chiều thêm thư thái.',
      ],
    }),
    consultationTopic: Object.freeze({
      ko: '[트래블 저널 문의] 다낭 · 호이안 로컬 미식 & 오션 다이닝 포함 맞춤 일정 상담',
      vi: '[Tư vấn từ Blog] Lịch trình Đà Nẵng · Hội An kết hợp trải nghiệm ẩm thực tinh tuyển',
    }),
  }),
  Object.freeze({
    id: 'dn-journal-late-flight-checkout',
    issueNumber: '04',
    isFeatured: false,
    publicationStatus: 'PREVIEW',
    isSampleEditorial: true,
    readingMinutes: 3,
    category: Object.freeze({
      ko: 'DEPARTURE GUIDE · 귀국일 체크아웃 팁',
      vi: 'DEPARTURE GUIDE · Mẹo ngày trả phòng',
    }),
    image: Object.freeze({
      src: 'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=900&q=80',
      alt: Object.freeze({
        ko: '저녁 등불이 은은하게 켜진 고요한 수변 풍경',
        vi: 'Khung cảnh ven sông yên bình dưới ánh đèn dịu nhẹ buổi chiều tối',
      }),
      caption: Object.freeze({
        ko: '정오 체크아웃부터 밤 비행기 탑승까지의 8시간을 가장 쾌적하게 보내는 동선 설계.',
        vi: 'Thiết kế 8 tiếng từ lúc trả phòng buổi trưa đến chuyến bay đêm sao cho nhẹ nhàng nhất.',
      }),
    }),
    title: Object.freeze({
      ko: '다낭 밤 비행기 귀국일, 체크아웃 후 마지막 반나절을 우아하게 쓰는 법',
      vi: 'Chuyến bay đêm từ Đà Nẵng: Tận hưởng trọn vẹn buổi chiều cuối sau giờ trả phòng',
    }),
    deck: Object.freeze({
      ko: '무거운 캐리어는 전용 차량에 맡기고 카페 · 프라이빗 스파 · 저녁 식사 후 공항까지 곧장 이어지는 귀국 동선.',
      vi: 'Gửi gọn hành lý trên xe riêng, thong thả ghé quán cà phê đẹp, thư giãn spa và ăn tối trước khi ra sân bay DAD.',
    }),
    pullQuote: Object.freeze({
      ko: '여행의 마지막 인상은 공항으로 향하기 직전 두 시간의 컨디션이 좌우합니다.',
      vi: 'Dư vị đẹp nhất của cả kỳ nghỉ thường được quyết định bởi sự thoải mái trong vài giờ cuối trước khi ra sân bay.',
    }),
    body: Object.freeze({
      ko: [
        '한국행 다낭 출발 항공편은 대부분 밤 10시 이후에 집중되어 있어, 정오에 호텔을 체크아웃하고 나면 약 7~8시간의 공백이 생깁니다.',
        '이 시간에 짐을 맡기고 다시 찾러 호텔로 되돌아가는 동선 대신, 체크아웃 즉시 전용 차량에 수하물을 실은 채 시내 카페와 기념품 산책, 90분 스파 샤워 케어, 이른 저녁 식사를 순서대로 연결하면 귀국 전 피로를 말끔히 씻어낼 수 있습니다.',
        '다낭 국제공항은 시내 중심에서 차량으로 15~20분 거리에 위치해 있어, 마지막 식사 후 바로 출국장으로 이동하기에 동선 효율이 매우 뛰어납니다.',
      ],
      vi: [
        'Phần lớn các chuyến bay từ Đà Nẵng về Hàn Quốc khởi hành sau 22 giờ đêm, tạo ra khoảng trống 7–8 tiếng sau khi trả phòng khách sạn lúc 12 giờ trưa.',
        'Thay vì gửi hành lý ở sảnh rồi phải quay ngược lại khách sạn lấy đồ, việc xếp gọn vali lên xe riêng ngay từ trưa để nối liền lịch trình cà phê, mua quà tinh gọn, spa 90 phút có phòng tắm sạch sẽ và bữa tối sớm giúp cả đoàn lên máy bay trong trạng thái sảng khoái nhất.',
        'Sân bay quốc tế Đà Nẵng chỉ cách trung tâm khoảng 15–20 phút di chuyển, cực kỳ thuận tiện để đi thẳng từ nhà hàng ra ga quốc tế.',
      ],
    }),
    curatorNotes: Object.freeze({
      ko: [
        '귀국일 스파는 샤워 시설과 수하물 보관이 깔끔한 프라이빗 룸 매장을 선택하는 것이 핵심입니다.',
        '항공편 출발 2시간 30분~3시간 전 공항 도착 기준으로 저녁 식사 시간을 역산하면 여유롭습니다.',
      ],
      vi: [
        'Nên chọn spa có phòng riêng yên tĩnh và khu tắm tráng tiện nghi trước giờ bay đêm.',
        'Canh giờ ăn tối lùi lại để có mặt tại sân bay trước giờ cất cánh khoảng 2,5 – 3 tiếng.',
      ],
    }),
    consultationTopic: Object.freeze({
      ko: '[트래블 저널 문의] 다낭 귀국일 밤 비행기 체크아웃 단독 동선 상담',
      vi: '[Tư vấn từ Blog] Tư vấn lịch trình xe riêng chiều trả phòng đón chuyến bay đêm Đà Nẵng',
    }),
  }),
]);
