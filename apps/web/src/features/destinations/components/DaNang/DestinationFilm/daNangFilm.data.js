/**
 * Super EZ Tour — WEB-UX-10 V2 · PA4 Signature Immersive Storytelling
 * Korean-first Luxury Travel Magazine & Vietnamese Editorial Parity
 *
 * 5 Continuous Scenes (Total Desktop Scroll = 980vh):
 * - First Impression (140vh)
 * - Why Da Nang? (220vh)
 * - Designed for Your Holiday (240vh)
 * - The Beauty of Central Vietnam (220vh)
 * - Travel at a Glance (160vh)
 *
 * All travel facts are verified real-world baselines. Zero fabricated stats,
 * ratings, awards, commercial products, or service commitments.
 */

export const DA_NANG_STORY_MEDIA = Object.freeze({
  firstImpression: '/assets/destinations/da-nang/film/da-nang-arrival-panorama.jpg',
  firstImpressionFallback: '/assets/home/hero/da-nang.webp',
  whyDaNang: Object.freeze({
    sea: '/assets/destinations/da-nang/film/da-nang-identity-nature.jpg',
    city: '/assets/destinations/da-nang/film/da-nang-identity-modern.jpg',
    people: '/assets/destinations/da-nang/film/da-nang-why-people.jpg',
  }),
  holidayStyles: Object.freeze({
    family: '/assets/destinations/da-nang/film/da-nang-holiday-family.jpg',
    couple: '/assets/destinations/da-nang/film/da-nang-holiday-couple.jpg',
    golf: '/assets/destinations/da-nang/film/da-nang-holiday-golf.jpg',
    relaxation: '/assets/destinations/da-nang/film/da-nang-holiday-relaxation.jpg',
  }),
  centralVietnam: Object.freeze({
    danang: '/assets/destinations/da-nang/film/da-nang-arrival-panorama.jpg',
    hoian: '/assets/destinations/da-nang/film/da-nang-identity-heritage.jpg',
    myson: '/assets/destinations/da-nang/film/central-my-son.jpg',
    hue: '/assets/destinations/da-nang/film/central-hue.jpg',
  }),
});

export const DA_NANG_STORY_COPY = Object.freeze({
  ko: {
    ariaLabel: '다낭 시그니처 이머시브 스토리텔링',
    navAria: '다낭 소개 이야기 바로가기',
    skipLabel: '건너뛰기',
    skipAria: '다낭 소개를 건너뛰고 명소 지도로 이동',
    navLabels: ['첫인상', '다낭의 매력', '휴가의 방식', '중부 베트남', '여행 정보'],

    scene1: {
      title: 'DA NANG',
      nativeName: '다낭',
      tagline: '바다가 도시를 품고, 일상이 고요한 휴가로 바뀌는 순간',
      note: '인천에서 직항으로 닿는 중부 베트남의 맑은 해안 도시',
      alt: '아침 햇살 아래 길게 펼쳐진 다낭 미케 비치 해안선과 손짜 반도 항공 파노라마',
    },

    scene2: {
      kicker: 'WHY DA NANG',
      heading: '가까우면서도 완전히 다른 쉼,\n다낭이 사랑받는 이유',
      lead: '긴 비행의 피로 없이 닿는 에메랄드빛 해안선, 공항에서 단 15분이면 시작되는 휴양, 그리고 따뜻한 환대가 어우러져 다낭은 한국 여행자에게 가장 자연스러운 휴가지가 되었습니다.',
      paragraphs: [
        '도심을 따라 펼쳐진 미케 비치와 푸른 손짜 반도의 원시림은 아침 산책만으로도 여행의 온도를 바꿔 놓습니다. 해 질 녘이면 한강을 따라 불빛이 켜지며 정돈된 현대 도시의 세련된 저녁이 열립니다.',
        '여기에 여유로운 리조트 휴식, 한국인의 입맛에도 편안한 중부 미식, 그리고 조금만 벗어나면 만나는 천년의 문화유산까지 — 무리하지 않고도 깊은 만족을 누릴 수 있는 균형이 다낭의 진짜 매력입니다.',
      ],
      pillars: [
        { title: '자연과 도심의 간결한 거리', desc: '공항·해변·리조트가 가까이 이어져 이동 부담이 적습니다.' },
        { title: '머무는 시간이 빛나는 휴양', desc: '바다를 마주한 리조트와 온화한 환대가 온전한 쉼을 전합니다.' },
      ],
      photos: {
        seaAlt: '맑은 아침 햇살의 다낭 미케 비치와 손짜 반도 풍경',
        cityAlt: '황혼 무렵 한강과 황금빛 용다리가 어우러진 다낭 도심 스카이라인',
        peopleAlt: '햇살 가득한 다낭 해변 테라스에서 여유롭게 즐기는 베트남 커피와 아침 시간',
      },
    },

    scene3: {
      kicker: 'DESIGNED FOR YOUR HOLIDAY',
      heading: '누구와 함께하든,\n그 여정에 꼭 맞는 다낭',
      lead: '같은 바다라도 함께하는 사람과 원하는 속도에 따라 전혀 다른 하루가 펼쳐집니다. 각 카드를 눌러 다낭의 네 가지 휴가 결을 살펴보세요.',
      cards: [
        {
          id: 'family',
          label: 'Family',
          title: '온 가족이 편안한\n여유로운 동선',
          summary: '부모님과 아이가 함께해도 무리 없는 짧은 이동과 평온한 리조트 환경.',
          story:
            '공항에서 숙소까지 이동이 간결하고 해변과 주요 명소가 가까이 이어져, 삼대 가족이 각자의 체력과 속도에 맞춰 한낮의 휴식과 나들이를 부드럽게 나눌 수 있습니다.',
          atmosphere: '완만한 해변 · 리조트 잔디 · 여유로운 일정',
          image: DA_NANG_STORY_MEDIA.holidayStyles.family,
          alt: '다낭 해변 리조트 잔디에서 함께 웃으며 휴식을 즐기는 다세대 가족',
        },
        {
          id: 'couple',
          label: 'Couple',
          title: '해 질 녘 바다와\n둘만의 고요한 시간',
          summary: '노을이 물드는 해안 산책로와 프라이빗한 저녁의 온기.',
          story:
            '번잡함을 피해 미케 비치의 붉은 노을을 바라보며 걷는 산책, 강변의 차분한 다이닝, 호이안의 은은한 등불 아래에서 두 사람만의 속도로 하루를 채울 수 있습니다.',
          atmosphere: '선셋 해변 · 프라이빗 다이닝 · 로맨틱 산책',
          image: DA_NANG_STORY_MEDIA.holidayStyles.couple,
          alt: '황혼의 다낭 해변 산책로를 나란히 걷는 커플의 로맨틱한 모습',
        },
        {
          id: 'golf',
          label: 'Golf',
          title: '바다 바람을 가르며\n즐기는 해안 라운드',
          summary: '에메랄드 동해와 모래 언덕이 어우러진 중부 베트남의 품격 있는 코스.',
          story:
            '시내와 해변 리조트에서 멀지 않은 곳에 개성 있는 해안·산악 골프 코스가 자리해, 오전 라운드 후 오후에는 리조트 휴양과 미식을 함께 누리는 균형 잡힌 휴가가 가능합니다.',
          atmosphere: '해안 링크스 · 쾌적한 아침 티오프 · 리조트 연계',
          image: DA_NANG_STORY_MEDIA.holidayStyles.golf,
          alt: '에메랄드빛 동해와 산맥이 펼쳐진 다낭 해안 골프 코스 페어웨이',
        },
        {
          id: 'relaxation',
          label: 'Relaxation',
          title: '아무것도 서두르지 않는\n온전한 리조트 휴식',
          summary: '파도 소리와 아로마 향기 속에서 일상의 긴장을 내려놓는 시간.',
          story:
            '수평선과 맞닿은 인피니티 풀, 야자수 그늘 아래의 오픈 에어 스파 파빌리온, 한낮의 느긋한 티타임까지 — 빡빡한 관광 대신 오롯이 쉼에 집중하는 휴양이 잘 어울립니다.',
          atmosphere: '인피니티 풀 · 웰니스 스파 · 프라이빗 비치',
          image: DA_NANG_STORY_MEDIA.holidayStyles.relaxation,
          alt: '바다와 맞닿은 다낭 럭셔리 리조트 인피니티 풀과 오픈 에어 스파 파빌리온',
        },
      ],
    },

    scene4: {
      kicker: 'THE BEAUTY OF CENTRAL VIETNAM',
      heading: '다낭에서 시작해\n중부 베트남 전체로 이어지는 여정',
      lead: '다낭은 그 자체로 완성된 휴양지이자, 유네스코 세계문화유산과 고대 왕국의 흔적을 가장 편안하게 연결하는 중부 베트남의 중심 거점입니다.',
      stops: [
        {
          id: 'danang',
          name: '다낭',
          subtitle: 'Da Nang · 푸른 해안 도시',
          distance: '여정의 중심 거점',
          description:
            '동해의 맑은 해변과 손짜 반도의 자연, 현대적인 한강 스카이라인이 어우러져 중부 여정의 시작과 끝을 가장 편안하게 품어 줍니다.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.danang,
          alt: '다낭 해안선과 도심이 어우러진 항공 전경',
        },
        {
          id: 'hoian',
          name: '호이안',
          subtitle: 'Hoi An · 등불이 흐르는 고대 도시',
          distance: '다낭에서 차량 약 30~40분',
          description:
            '노란 벽돌의 옛 상점가와 고즈넉한 목조 다리, 밤이면 투본강 위로 번지는 형형색색의 실크 등불이 16세기 무역항의 낭만을 고스란히 전합니다.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.hoian,
          alt: '노란 고택과 실크 등불이 강변을 수놓은 호이안 올드타운 풍경',
        },
        {
          id: 'myson',
          name: '미선 유적지',
          subtitle: 'My Son · 고대 참파 문명의 성지',
          distance: '다낭에서 차량 약 1시간',
          description:
            '울창한 산악 계곡 속에 자리한 고대 참파 왕국의 붉은 벽돌 사원군. 아침 햇살이 감도는 신비로운 유적 사이로 천 년을 넘어선 예술과 역사가 숨 쉽니다.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.myson,
          alt: '푸른 산악 계곡과 아침 햇살 속에 서 있는 미선 유적지 붉은 벽돌 사원',
        },
        {
          id: 'hue',
          name: '후에',
          subtitle: 'Hue · 베트남 마지막 왕조의 고도',
          distance: '다낭에서 차량 약 2시간',
          description:
            '웅장한 오문과 응우옌 왕조의 황궁, 고요히 흐르는 흐엉강과 연꽃 연못이 어우러져 하이반 고개를 넘어 만나는 깊이 있는 역사 기행을 완성합니다.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.hue,
          alt: '연꽃 해자에 비친 후에 황성 오문의 고풍스러운 아침 풍경',
        },
      ],
    },

    scene5: {
      kicker: 'TRAVEL AT A GLANCE',
      heading: '떠나기 전,\n한눈에 보는 다낭 여행 정보',
      lead: '한국 출발 기준으로 일정의 호흡과 준비를 가늠할 수 있는 핵심 실용 정보입니다.',
      footnote: '비행 및 이동 시간은 항공편, 계절, 현지 도로 여건에 따라 다소 달라질 수 있습니다.',
      facts: [
        {
          id: 'flight',
          icon: 'flight',
          label: '한국 출발 비행시간',
          value: '약 4시간 30분 ~ 5시간',
          detail: '인천(ICN) 직항 기준 · 주요 지방공항 직항 노선 운항',
        },
        {
          id: 'timezone',
          icon: 'timezone',
          label: '시차',
          value: '한국보다 2시간 느림',
          detail: '베트남 표준시 UTC+7 · 한국 UTC+9 (서머타임 없음)',
        },
        {
          id: 'airportTransfer',
          icon: 'airportTransfer',
          label: '공항에서 시내 · 해변 이동',
          value: '차량 약 10~15분',
          detail: '다낭 국제공항(DAD)이 도심 및 미케 비치와 바로 인접',
        },
        {
          id: 'duration',
          icon: 'duration',
          label: '추천 여행 기간',
          value: '3박 4일 ~ 4박 5일',
          detail: '다낭 휴양과 호이안 · 바나힐 연계를 여유롭게 즐기는 일정',
        },
        {
          id: 'currency',
          icon: 'currency',
          label: '현지 통화',
          value: '베트남 동 (VND)',
          detail: '주요 호텔·리조트·레스토랑 해외 결제 카드 사용 가능',
        },
        {
          id: 'language',
          icon: 'language',
          label: '언어',
          value: '베트남어',
          detail: '주요 관광지와 리조트에서 영어 및 기초 한국어 소통 가능',
        },
      ],
    },
  },

  vi: {
    ariaLabel: 'Câu chuyện trải nghiệm điểm đến Đà Nẵng',
    navAria: 'Điều hướng nhanh năm phân cảnh giới thiệu Đà Nẵng',
    skipLabel: 'Bỏ qua',
    skipAria: 'Bỏ qua phần giới thiệu và chuyển tới bản đồ khám phá',
    navLabels: ['Ấn tượng đầu', 'Vì sao Đà Nẵng', 'Kỳ nghỉ của bạn', 'Miền Trung', 'Thông tin'],

    scene1: {
      title: 'DA NANG',
      nativeName: 'Đà Nẵng',
      tagline: 'Nơi đại dương ôm trọn thành phố, và kỳ nghỉ bắt đầu thật nhẹ nhàng',
      note: 'Thành phố biển khoáng đạt của miền Trung Việt Nam',
      alt: 'Toàn cảnh bờ biển Mỹ Khê, sông Hàn và bán đảo Sơn Trà Đà Nẵng trong ánh nắng sớm',
    },

    scene2: {
      kicker: 'VÌ SAO CHỌN ĐÀ NẴNG',
      heading: 'Đủ gần để nhẹ bước,\nđủ sâu để lưu giữ cảm xúc',
      lead: 'Đường bay thẳng thuận tiện từ Hàn Quốc, chỉ khoảng 15 phút từ sân bay đến bờ biển Mỹ Khê, cùng sự giao hòa giữa thiên nhiên trong lành và nhịp sống văn minh khiến Đà Nẵng trở thành lựa chọn lý tưởng cho kỳ nghỉ tiếp theo.',
      paragraphs: [
        'Bờ cát mịn trải dài của Mỹ Khê nối liền cánh rừng nguyên sinh bán đảo Sơn Trà mang lại nguồn năng lượng tươi mới mỗi sớm mai. Khi chiều buông, ánh đèn dọc sông Hàn và những cây cầu hiện đại mở ra một buổi tối thanh lịch, dễ chịu.',
        'Tại đây, nghỉ dưỡng bên biển, ẩm thực tinh tế dễ hợp khẩu vị du khách quốc tế và hành trình chạm tới các di sản miền Trung cùng song hành trong một nhịp điệu thật thư thái.',
      ],
      pillars: [
        { title: 'Kết nối tinh gọn giữa biển và phố', desc: 'Sân bay, trung tâm và các khu nghỉ dưỡng ven biển nằm rất gần nhau.' },
        { title: 'Nghỉ dưỡng an yên và hiếu khách', desc: 'Không gian resort khoáng đạt cùng sự ấm áp, thân thiện của người địa phương.' },
      ],
      photos: {
        seaAlt: 'Bãi biển Mỹ Khê trong xanh và bán đảo Sơn Trà trong nắng sáng',
        cityAlt: 'Sông Hàn và Cầu Rồng rực sáng giữa đường chân trời hiện đại của Đà Nẵng',
        peopleAlt: 'Góc hiên gỗ ven biển Đà Nẵng ngập nắng sáng với cà phê phin và nụ cười hiếu khách',
      },
    },

    scene3: {
      kicker: 'THIẾT KẾ CHO KỲ NGHỈ CỦA BẠN',
      heading: 'Dù đi cùng ai,\nĐà Nẵng đều có nhịp điệu riêng',
      lead: 'Mỗi chuyến đi mang một sắc thái cảm xúc khác nhau. Di chuột hoặc chạm vào từng khung hình để cảm nhận bốn phong cách tận hưởng Đà Nẵng.',
      cards: [
        {
          id: 'family',
          label: 'Family',
          title: 'Kỳ nghỉ êm ái\ncho gia đình nhiều thế hệ',
          summary: 'Cự ly di chuyển ngắn, bãi biển hiền hòa và không gian nghỉ dưỡng rộng thoáng.',
          story:
            'Từ ông bà đến trẻ nhỏ đều dễ dàng hòa nhịp nhờ thời gian di chuyển ngắn giữa sân bay, khu nghỉ dưỡng ven biển và các điểm tham quan, giúp cả nhà vừa thư giãn vừa gắn kết trọn vẹn.',
          atmosphere: 'Biển êm · Không gian resort · Nhịp đi nhẹ nhàng',
          image: DA_NANG_STORY_MEDIA.holidayStyles.family,
          alt: 'Gia đình nhiều thế hệ tận hưởng nắng sáng trên thảm cỏ resort ven biển Đà Nẵng',
        },
        {
          id: 'couple',
          label: 'Couple',
          title: 'Khoảnh khắc lãng mạn\ngiữa hoàng hôn biển',
          summary: 'Lối dạo ven biển dịu êm, bữa tối riêng tư và ánh đèn phố cổ gần kề.',
          story:
            'Những buổi chiều tản bộ dọc bờ cát Mỹ Khê đón gió biển, không gian ẩm thực tinh tế bên sông Hàn hay buổi tối thả bước dưới đèn lồng Hội An tạo nên dư vị lắng đọng cho hai người.',
          atmosphere: 'Hoàng hôn Mỹ Khê · Không gian riêng tư · Dạo phố đêm',
          image: DA_NANG_STORY_MEDIA.holidayStyles.couple,
          alt: 'Cặp đôi dạo bước bên bờ biển Đà Nẵng trong ánh hoàng hôn dịu nhẹ',
        },
        {
          id: 'golf',
          label: 'Golf',
          title: 'Những vòng golf\ngiữa gió biển miền Trung',
          summary: 'Sân golf ven biển và đồi cát phóng tầm mắt ra biển Đông khoáng đạt.',
          story:
            'Sở hữu các sân golf địa hình ven biển và núi xanh chỉ cách khu nghỉ dưỡng ít phút di chuyển, Đà Nẵng cho phép kết hợp mượt mà giữa vòng golf buổi sáng và nghỉ dưỡng buổi chiều.',
          atmosphere: 'Sân golf ven biển · Không khí sáng trong lành · Gần resort',
          image: DA_NANG_STORY_MEDIA.holidayStyles.golf,
          alt: 'Đường fairway xanh mướt của sân golf ven biển Đà Nẵng hướng ra biển Đông',
        },
        {
          id: 'relaxation',
          label: 'Relaxation',
          title: 'Thảnh thơi nghỉ dưỡng\nvà tái tạo năng lượng',
          summary: 'Hồ bơi vô cực hướng biển, liệu trình spa thảo mộc và những buổi trưa tĩnh lặng.',
          story:
            'Khi kỳ nghỉ không cần vội vã theo lịch trình dày đặc, một buổi sáng bên hồ bơi hướng đại dương và liệu trình thư giãn giữa vườn nhiệt đới đủ để khơi lại trọn vẹn sự cân bằng.',
          atmosphere: 'Hồ bơi vô cực · Spa & Wellness · Bãi biển yên bình',
          image: DA_NANG_STORY_MEDIA.holidayStyles.relaxation,
          alt: 'Hồ bơi vô cực và không gian spa mở hướng biển tại khu nghỉ dưỡng Đà Nẵng',
        },
      ],
    },

    scene4: {
      kicker: 'VẺ ĐẸP MIỀN TRUNG VIỆT NAM',
      heading: 'Từ Đà Nẵng,\nmở rộng hành trình khắp miền Trung',
      lead: 'Không chỉ là điểm đến biển hiện đại, Đà Nẵng còn là tâm điểm kết nối thuận tiện nhất để bạn chạm tới chuỗi di sản văn hóa đặc sắc của miền Trung Việt Nam.',
      stops: [
        {
          id: 'danang',
          name: 'Đà Nẵng',
          subtitle: 'Thành phố biển năng động',
          distance: 'Tâm điểm khởi hành',
          description:
            'Hội tụ biển xanh Mỹ Khê, bán đảo Sơn Trà và đô thị sông Hàn hiện đại — điểm dừng chân êm ái mở ra toàn bộ hành trình miền Trung.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.danang,
          alt: 'Toàn cảnh thành phố biển Đà Nẵng nhìn từ trên cao',
        },
        {
          id: 'hoian',
          name: 'Hội An',
          subtitle: 'Phố cổ và ánh đèn lồng',
          distance: 'Cách Đà Nẵng khoảng 30–40 phút xe',
          description:
            'Những bức tường vàng cổ kính, mái ngói rêu phong và ánh đèn lồng soi bóng dòng sông Hoài lưu giữ trọn vẹn nét trầm mặc của thương cảng xưa.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.hoian,
          alt: 'Phố cổ Hội An rực rỡ đèn lồng bên bờ sông Hoài lúc chiều vàng',
        },
        {
          id: 'myson',
          name: 'Mỹ Sơn',
          subtitle: 'Di sản văn minh Chăm Pa',
          distance: 'Cách Đà Nẵng khoảng 1 giờ xe',
          description:
            'Quần thể đền tháp gạch nung đỏ cổ kính ẩn mình trong thung lũng núi xanh Quảng Nam, nơi lưu dấu nghệ thuật kiến trúc và tâm linh Chăm Pa qua nhiều thế kỷ.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.myson,
          alt: 'Thánh địa Mỹ Sơn với cụm tháp gạch đỏ Chăm Pa giữa thung lũng núi xanh',
        },
        {
          id: 'hue',
          name: 'Huế',
          subtitle: 'Dấu ấn cố đô trầm mặc',
          distance: 'Cách Đà Nẵng khoảng 2 giờ xe',
          description:
            'Vượt cung đường đèo Hải Vân để gặp Ngọ Môn uy nghiêm, dòng sông Hương phẳng lặng và vẻ đẹp cung đình sâu lắng của kinh đô xưa.',
          image: DA_NANG_STORY_MEDIA.centralVietnam.hue,
          alt: 'Ngọ Môn Cố đô Huế in bóng xuống hồ sen tĩnh lặng trong nắng sớm',
        },
      ],
    },

    scene5: {
      kicker: 'THÔNG TIN NHANH',
      heading: 'Đà Nẵng\ntrong một ánh nhìn',
      lead: 'Những thông tin thực tế giúp bạn hình dung rõ hành trình, thời gian di chuyển và sự thuận tiện trước ngày khởi hành.',
      footnote: 'Thời gian bay và di chuyển thực tế có thể thay đổi nhẹ tùy hãng hàng không, mùa và tình hình giao thông.',
      facts: [
        {
          id: 'flight',
          icon: 'flight',
          label: 'Thời gian bay từ Hàn Quốc',
          value: 'Khoảng 4 giờ 30 – 5 giờ',
          detail: 'Đường bay thẳng từ sân bay Incheon (ICN) và nhiều sân bay lớn',
        },
        {
          id: 'timezone',
          icon: 'timezone',
          label: 'Chênh lệch múi giờ',
          value: 'Chậm hơn Hàn Quốc 2 giờ',
          detail: 'Giờ Việt Nam UTC+7 · Hàn Quốc UTC+9 (không đổi giờ mùa hè)',
        },
        {
          id: 'airportTransfer',
          icon: 'airportTransfer',
          label: 'Di chuyển từ sân bay',
          value: 'Khoảng 10–15 phút xe',
          detail: 'Sân bay Quốc tế Đà Nẵng (DAD) nằm rất gần trung tâm và biển Mỹ Khê',
        },
        {
          id: 'duration',
          icon: 'duration',
          label: 'Thời lượng kỳ nghỉ gợi ý',
          value: '4 ngày 3 đêm – 5 ngày 4 đêm',
          detail: 'Cân bằng giữa nghỉ dưỡng biển Đà Nẵng và tham quan Hội An · Bà Nà',
        },
        {
          id: 'currency',
          icon: 'currency',
          label: 'Tiền tệ',
          value: 'Đồng Việt Nam (VND)',
          detail: 'Thẻ thanh toán quốc tế được chấp nhận phổ biến tại khách sạn & nhà hàng',
        },
        {
          id: 'language',
          icon: 'language',
          label: 'Ngôn ngữ',
          value: 'Tiếng Việt',
          detail: 'Tiếng Anh và tiếng Hàn giao tiếp cơ bản phổ biến tại khu du lịch',
        },
      ],
    },
  },
});
