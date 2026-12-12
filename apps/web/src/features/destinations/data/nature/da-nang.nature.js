/**
 * Super EZ Tour — Signature Nature & Landscapes Data Module (Da Nang)
 * Reusable destination nature schema engineered for all 10 Vietnam destinations.
 *
 * Media Provenance:
 * 100% authentic, location-verified Wikimedia Commons photographs (CC0 / Public Domain / CC BY / CC BY-SA),
 * visually verified and locally optimized to WebP under `/assets/destinations/da-nang/nature/`.
 * Zero AI-fabricated landmarks/wildlife, zero stock mismatches, zero commercial/pricing copy.
 */

export const DA_NANG_NATURE_DATA = Object.freeze({
  id: 'da-nang-nature',
  destinationId: 'da-nang',
  theme: {
    baseDark: '#061426',
    baseNavy: '#0B1E3B',
    ivory: '#F7F5EF',
    ivoryWarm: '#FBF9F4',
    gold: '#C49D52',
    goldDeep: '#9D7B3A',
    ocean: '#1C8A9E',
  },

  opening: {
    image: '/assets/destinations/da-nang/nature/opening-panorama.webp',
    objectPosition: '50% 56%',
    credit: {
      photographer: 'lumoplank',
      license: 'CC0',
      sourceUrl: 'https://commons.wikimedia.org/wiki/File:Ba_Na_Hills_and_Da_Nang_-_DaNang10237.jpg',
    },
    ko: {
      eyebrow: 'DA NANG NATURE & LANDSCAPES',
      title: '산과 바다가 만나는 곳',
      lead: '짙은 원시림의 반도와 끝없이 이어진 백사장, 구름이 머무는 산맥과 고요한 강줄기까지 — 다낭은 여섯 가지 자연의 결이 한 도시에 공존하는 드문 해안 풍경입니다.',
      cue: '여섯 가지 자연을 천천히 둘러보세요',
      alt: '손짜 반도의 푸른 숲 너머로 펼쳐진 다낭 만과 해안선 전경',
    },
    vi: {
      eyebrow: 'DA NANG NATURE & LANDSCAPES',
      title: 'Nơi núi rừng gặp biển cả',
      lead: 'Từ bán đảo rừng nguyên sinh, dải cát trắng hướng ra Biển Đông đến đèo mây Trường Sơn và những dòng sông tĩnh lặng — Đà Nẵng hội tụ sáu sắc thái thiên nhiên hiếm có trong cùng một đường chân trời.',
      cue: 'Khám phá sáu miền thiên nhiên Đà Nẵng',
      alt: 'Toàn cảnh vịnh Đà Nẵng, đường bờ biển và núi rừng nhìn từ bán đảo Sơn Trà',
    },
  },

  elements: [
    {
      id: 'ocean',
      index: '01',
      accentHex: '#1C8A9E',
      accentSoft: 'rgba(28, 138, 158, 0.24)',
      accentGlow: 'rgba(67, 198, 219, 0.34)',
      accentName: 'Turquoise Blue',
      ko: {
        label: '바다',
        enLabel: 'OCEAN',
        locations: '미케 비치 · 논누옥 해변',
        title: '에메랄드빛 수평선이 열리는 아침',
        story:
          '손짜 반도 남쪽에서 논누옥까지 완만하게 휘어진 다낭의 해안선은 고운 백사장과 맑고 부드러운 동해의 파도가 어우러집니다. 이른 아침, 수평선 위로 붉은 태양이 떠오르면 바다는 짙은 청록빛에서 투명한 옥빛으로 서서히 물듭니다.',
        highlights: [
          { label: '대표 해안', value: '미케 비치 · 논누옥 해변 일대' },
          { label: '자연 특징', value: '완만한 수심과 고운 백사장, 맑은 동해 조류' },
          { label: '가장 빛나는 시간', value: '일출 무렵의 잔잔한 수면과 오전 햇살' },
        ],
      },
      vi: {
        label: 'Biển',
        enLabel: 'OCEAN',
        locations: 'Bãi biển Mỹ Khê · Non Nước',
        title: 'Đường chân trời ngọc bích lúc bình minh',
        story:
          'Uốn cong mềm mại từ chân bán đảo Sơn Trà kéo dài tới Non Nước, bờ biển Đà Nẵng sở hữu dải cát trắng mịn và làn sóng êm dịu của Biển Đông. Khi mặt trời vừa ló rạng, mặt nước chuyển sắc từ xanh thẳm sang xanh ngọc trong vắt đầy sức sống.',
        highlights: [
          { label: 'Bờ biển tiêu biểu', value: 'Bãi biển Mỹ Khê · Non Nước' },
          { label: 'Đặc trưng tự nhiên', value: 'Độ dốc thoai thoải, cát trắng mịn, nước trong' },
          { label: 'Khoảnh khắc đẹp nhất', value: 'Bình minh tĩnh lặng và nắng sớm trên mặt biển' },
        ],
      },
      photos: [
        {
          id: 'ocean-1',
          src: '/assets/destinations/da-nang/nature/ocean-main.webp',
          objectPosition: '50% 58%',
          ko: {
            caption: '손짜 반도를 향해 완만하게 펼쳐진 미케 비치의 백사장과 청록빛 파도',
            location: '미케 비치',
          },
          vi: {
            caption: 'Dải cát trắng Mỹ Khê và làn nước xanh ngọc trải dài hướng về bán đảo Sơn Trà',
            location: 'Bãi biển Mỹ Khê',
          },
          credit: {
            photographer: 'Christophe95',
            license: 'CC BY-SA 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:My_Khe_Beach_5.jpg',
          },
        },
        {
          id: 'ocean-2',
          src: '/assets/destinations/da-nang/nature/ocean-2.webp',
          objectPosition: '50% 50%',
          ko: {
            caption: '야자수 길과 백사장이 나란히 이어지는 다낭 동쪽 해안선 조망',
            location: '다낭 동해안',
          },
          vi: {
            caption: 'Đường bờ biển phía Đông Đà Nẵng nhìn từ trên cao với hàng dừa và bãi cát dài',
            location: 'Bờ biển Mỹ Khê',
          },
          credit: {
            photographer: 'Jpatokal',
            license: 'CC BY-SA 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:My_Khe_Beach_Danang_Coastline.jpg',
          },
        },
        {
          id: 'ocean-3',
          src: '/assets/destinations/da-nang/nature/ocean-3.webp',
          objectPosition: '50% 52%',
          ko: {
            caption: '다낭 바다 위로 솟아오르는 황금빛 일출과 전통 어선의 실루엣',
            location: '다낭 해변 일출',
          },
          vi: {
            caption: 'Ánh bình minh rực rỡ trên mặt biển Đà Nẵng cùng bóng thuyền ngư dân sớm mai',
            location: 'Bình minh biển Đà Nẵng',
          },
          credit: {
            photographer: 'Raita Futo',
            license: 'CC BY 2.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Beautiful_Sunrise_in_Da_Nang.jpg',
          },
        },
      ],
    },

    {
      id: 'forest',
      index: '02',
      accentHex: '#2D7D59',
      accentSoft: 'rgba(45, 125, 89, 0.26)',
      accentGlow: 'rgba(78, 179, 130, 0.34)',
      accentName: 'Emerald Green',
      ko: {
        label: '숲',
        enLabel: 'FOREST',
        locations: '손짜 반도 자연보전구역',
        title: '도시 곁에 숨 쉬는 태고의 열대 원시림',
        story:
          '도심에서 불과 십여 분 거리에 자리한 손짜 반도는 해발 약 696m까지 울창한 열대 우림이 바다와 맞닿아 자라는 생태의 보고입니다. 겹겹이 드리워진 초록 수관 사이로 햇살이 스며들고, 세계적 희귀 영장류인 붉은정강이두크원숭이가 자유롭게 살아갑니다.',
        highlights: [
          { label: '생태 보호지', value: '손짜 반도 (해발 최고 약 696m)' },
          { label: '고유 야생동물', value: '붉은정강이두크원숭이 서식지' },
          { label: '자연 풍경', value: '원시 열대수림과 해안 절벽의 공존' },
        ],
      },
      vi: {
        label: 'Rừng',
        enLabel: 'FOREST',
        locations: 'Khu bảo tồn thiên nhiên Bán đảo Sơn Trà',
        title: 'Rừng nguyên sinh xanh thẳm kề bên thành phố biển',
        story:
          'Chỉ cách trung tâm thành phố ít phút di chuyển, bán đảo Sơn Trà vươn cao gần 696 m với hệ sinh thái rừng mưa nhiệt đới ôm sát đại dương. Dưới những tầng lá xanh mướt đón nắng mai là mái nhà tự nhiên của loài voọc chà vá chân nâu quý hiếm.',
        highlights: [
          { label: 'Khu bảo tồn', value: 'Bán đảo Sơn Trà (đỉnh cao ~696 m)' },
          { label: 'Biểu tượng sinh thái', value: 'Nơi sinh sống của voọc chà vá chân nâu' },
          { label: 'Hệ thực vật', value: 'Rừng nhiệt đới giao thoa trực tiếp với biển' },
        ],
      },
      photos: [
        {
          id: 'forest-1',
          src: '/assets/destinations/da-nang/nature/forest-main.webp',
          objectPosition: '50% 48%',
          ko: {
            caption: '손짜 산맥의 능선을 뒤덮은 울창한 열대 원시림과 다층 수관',
            location: '손짜 반도',
          },
          vi: {
            caption: 'Những tầng tán rừng nhiệt đới nguyên sinh phủ kín sườn núi Sơn Trà',
            location: 'Bán đảo Sơn Trà',
          },
          credit: {
            photographer: 'Christophe95',
            license: 'CC BY-SA 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Son_Tra_Mountain_5.jpg',
          },
        },
        {
          id: 'forest-2',
          src: '/assets/destinations/da-nang/nature/forest-2.webp',
          objectPosition: '55% 32%',
          ko: {
            caption: '손짜 반도 숲속 나뭇가지에 머무는 붉은정강이두크원숭이 (Pygathrix nemaeus)',
            location: '손짜 자연보전구역',
          },
          vi: {
            caption: 'Voọc chà vá chân nâu (Pygathrix nemaeus) trong tán rừng tự nhiên Sơn Trà',
            location: 'Khu bảo tồn Sơn Trà',
          },
          credit: {
            photographer: 'Charles J. Sharp',
            license: 'CC BY-SA 4.0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:Red-shanked_douc_langur_(Pygathrix_nemaeus)_female_Son_Tra_2.jpg',
          },
        },
        {
          id: 'forest-3',
          src: '/assets/destinations/da-nang/nature/forest-3.webp',
          objectPosition: '50% 45%',
          ko: {
            caption: '바다 바람과 열대 햇살을 머금은 손짜 반도의 깊은 숲 능선',
            location: '손짜 산림 지대',
          },
          vi: {
            caption: 'Sườn rừng xanh rậm rạp đón gió biển trên bán đảo Sơn Trà',
            location: 'Rừng Sơn Trà',
          },
          credit: {
            photographer: 'Christophe95',
            license: 'CC BY-SA 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Son_Tra_Mountain_4.jpg',
          },
        },
      ],
    },

    {
      id: 'mountains',
      index: '03',
      accentHex: '#4E7B99',
      accentSoft: 'rgba(78, 123, 153, 0.26)',
      accentGlow: 'rgba(130, 179, 212, 0.36)',
      accentName: 'Misty Blue',
      ko: {
        label: '산맥',
        enLabel: 'MOUNTAINS',
        locations: '하이반 고개 · 쯔엉선 산맥',
        title: '구름이 바다를 건너는 하늘길',
        story:
          '‘바다 구름의 고개’라는 뜻을 지닌 하이반 고개는 쯔엉선 산맥이 동해로 뻗어 내리며 빚어낸 해발 약 496m의 웅장한 해안 산악 길입니다. 굽이치는 산허리마다 운해가 피어오르고, 맑은 날이면 다낭 만과 랑코 해안이 한눈에 펼쳐집니다.',
        highlights: [
          { label: '대표 산악', value: '하이반 고개 (해발 약 496m · 약 21km)' },
          { label: '지형적 의미', value: '중부 북·남 기후를 가르는 자연 산맥 분계선' },
          { label: '조망 포인트', value: '다낭 만 곡선과 안개 낀 산능선' },
        ],
      },
      vi: {
        label: 'Núi',
        enLabel: 'MOUNTAINS',
        locations: 'Đèo Hải Vân · Dãy Bạch Mã – Trường Sơn',
        title: 'Cung đường mây vắt ngang biển cả',
        story:
          'Mang tên gọi "Hải Vân" — nơi mây trời gặp biển lớn, con đèo dài khoảng 21 km ở độ cao gần 496 m ôm lấy sườn núi dốc đứng vươn ra vịnh Đà Nẵng. Có những sáng mây mù giăng kín lối đi, rồi bất chợt mở ra toàn cảnh đại dương xanh thẳm phía dưới.',
        highlights: [
          { label: 'Địa danh tiêu biểu', value: 'Đèo Hải Vân (độ cao ~496 m · dài ~21 km)' },
          { label: 'Ý nghĩa địa lý', value: 'Nhánh núi Trường Sơn đâm ngang ra biển' },
          { label: 'Cảnh quan đặc sắc', value: 'Biển mây đỉnh đèo và tầm nhìn vịnh Đà Nẵng' },
        ],
      },
      photos: [
        {
          id: 'mountains-1',
          src: '/assets/destinations/da-nang/nature/mountains-main.webp',
          objectPosition: '50% 54%',
          ko: {
            caption: '동해를 내려다보며 S자로 굽이치는 하이반 고개의 장엄한 해안 산악 도로',
            location: '하이반 고개',
          },
          vi: {
            caption: 'Cung đường chữ S uốn lượn bên sườn núi Đèo Hải Vân hướng xuống biển Đông',
            location: 'Đèo Hải Vân',
          },
          credit: {
            photographer: 'David McKelvey',
            license: 'CC BY 2.0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:The_H%E1%BA%A3i_V%C3%A2n_Pass,_Vietnam_(7090608927).jpg',
          },
        },
        {
          id: 'mountains-2',
          src: '/assets/destinations/da-nang/nature/mountains-2.webp',
          objectPosition: '50% 48%',
          ko: {
            caption: '초록 산줄기가 푸른 다낭 만으로 곧장 이어지는 하이반 정상 파노라마',
            location: '하이반 고개 능선',
          },
          vi: {
            caption: 'Tầm nhìn khoáng đạt từ sườn đèo Hải Vân phóng thẳng ra vịnh biển xanh',
            location: 'Đỉnh Đèo Hải Vân',
          },
          credit: {
            photographer: 'Steffen Schmitz',
            license: 'CC BY-SA 4.0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:%C4%90%C3%A0_N%E1%BA%B5ng,_H%E1%BA%A3i_V%C3%A2n_Pass,_2020-01_CN-01.jpg',
          },
        },
        {
          id: 'mountains-3',
          src: '/assets/destinations/da-nang/nature/mountains-3.webp',
          objectPosition: '50% 50%',
          ko: {
            caption: '짙은 산안개와 구름이 능선을 감싸 안는 하이반 고개의 신비로운 오후',
            location: '하이반 운해',
          },
          vi: {
            caption: 'Lớp mây sương dày đặc trôi ngang triền núi trên cung đường Hải Vân',
            location: 'Sương mù Đèo Hải Vân',
          },
          credit: {
            photographer: 'Vyacheslav Argenberg',
            license: 'CC BY 4.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Hai_Van_Pass_in_dense_fog,_Vietnam.jpg',
          },
        },
      ],
    },

    {
      id: 'stone',
      index: '04',
      accentHex: '#B59461',
      accentSoft: 'rgba(181, 148, 97, 0.25)',
      accentGlow: 'rgba(222, 189, 132, 0.38)',
      accentName: 'Warm Stone',
      ko: {
        label: '석회암 · 동굴',
        enLabel: 'STONE & CAVES',
        locations: '오행산 (응우한선) · 후옌콩 동굴',
        title: '바위 틈 사이로 빛이 내려앉는 천년의 공간',
        story:
          '해안 평야 위에 우뚝 솟은 오행산은 금·목·수·화·토 다섯 개의 대리석·석회암 봉우리가 모여 이룬 신비로운 지형입니다. 천연 석회암 동굴 천장의 열린 틈새로 정오의 햇살이 기둥처럼 쏟아질 때, 고요한 바위 공간은 빛의 성전으로 변합니다.',
        highlights: [
          { label: '대표 지형', value: '다섯 봉우리(금·목·수·화·토) 석회암 산군' },
          { label: '자연 현상', value: '후옌콩 동굴 천장 틈으로 스며드는 자연 광선' },
          { label: '지질 특징', value: '오랜 세월 풍화된 대리석·석회암 암벽과 동굴' },
        ],
      },
      vi: {
        label: 'Hang động',
        enLabel: 'STONE & CAVES',
        locations: 'Danh thắng Ngũ Hành Sơn · Động Huyền Không',
        title: 'Ánh sáng xuyên qua vòm đá nghìn năm',
        story:
          'Năm ngọn núi đá vôi Kim, Mộc, Thủy, Hỏa, Thổ vươn lên giữa đồng bằng ven biển, ẩn chứa những hang động lộ thiên kỳ ảo. Khi tia nắng xuyên thẳng qua khe trần đá vào lòng Động Huyền Không, từng thớ đá rêu phong hiện lên trầm mặc và sâu lắng.',
        highlights: [
          { label: 'Quần thể đá vôi', value: 'Năm ngọn núi Kim · Mộc · Thủy · Hỏa · Thổ' },
          { label: 'Hiện tượng ánh sáng', value: 'Luồng nắng tự nhiên rọi qua vòm Động Huyền Không' },
          { label: 'Cấu trúc địa chất', value: 'Vách đá vôi, thạch nhũ và hang lộ thiên cổ kính' },
        ],
      },
      photos: [
        {
          id: 'stone-1',
          src: '/assets/destinations/da-nang/nature/stone-main.webp',
          objectPosition: '50% 48%',
          ko: {
            caption: '거친 석회암 아치 너머로 푸른 숲과 햇살이 드러나는 오행산 천연 동굴',
            location: '오행산 동굴',
          },
          vi: {
            caption: 'Vòm hang đá vôi tự nhiên tại Ngũ Hành Sơn mở ra tán cây xanh dưới nắng',
            location: 'Hang động Ngũ Hành Sơn',
          },
          credit: {
            photographer: 'Raita Futo',
            license: 'CC BY 2.0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:Cave_in_The_Marble_Mountains_(45485987762).jpg',
          },
        },
        {
          id: 'stone-2',
          src: '/assets/destinations/da-nang/nature/stone-2.webp',
          objectPosition: '50% 44%',
          ko: {
            caption: '후옌콩 동굴 천장의 자연 개구부를 통해 비스듬히 쏟아지는 빛기둥',
            location: '후옌콩 동굴',
          },
          vi: {
            caption: 'Luồng sáng mặt trời xuyên thẳng qua khe đá trên trần Động Huyền Không',
            location: 'Động Huyền Không',
          },
          credit: {
            photographer: 'Vyacheslav Argenberg',
            license: 'CC BY 2.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sunlight_Huyen_Khong_Cave.jpg',
          },
        },
        {
          id: 'stone-3',
          src: '/assets/destinations/da-nang/nature/stone-3.webp',
          objectPosition: '50% 50%',
          ko: {
            caption: '다낭 남쪽 해안 평야 위로 솟아오른 오행산 석회암 봉우리 전경',
            location: '오행산 전경',
          },
          vi: {
            caption: 'Toàn cảnh các ngọn núi đá vôi Ngũ Hành Sơn nhô cao giữa đồng bằng ven biển',
            location: 'Quần thể Ngũ Hành Sơn',
          },
          credit: {
            photographer: 'Kuroczynski',
            license: 'CC BY-SA 4.0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:Da_Nang_Marble_Mountains_2020_IMG_4008.jpg',
          },
        },
      ],
    },

    {
      id: 'rivers',
      index: '05',
      accentHex: '#2E668A',
      accentSoft: 'rgba(46, 102, 138, 0.26)',
      accentGlow: 'rgba(92, 159, 201, 0.36)',
      accentName: 'River Blue',
      ko: {
        label: '강',
        enLabel: 'RIVERS',
        locations: '한강 (송한) · 꾸데강 (송꾸데)',
        title: '하늘과 산을 비추며 바다로 흐르는 물결',
        story:
          '북서쪽 산골짜기를 감돌며 고요히 흐르는 꾸데강과 도심의 중심을 가르며 다낭 만으로 합류하는 한강은 이 도시의 호흡과도 같습니다. 잔잔한 물면 위로 노을빛 하늘과 먼 산능선이 거울처럼 비치며 느긋한 여백을 선사합니다.',
        highlights: [
          { label: '주요 수계', value: '도심의 한강 · 자연 풍광의 꾸데강' },
          { label: '수변 풍경', value: '산악 계곡에서 다낭 만 하구로 이어지는 물길' },
          { label: '감상 포인트', value: '해 질 녘 수면 반사와 강바람이 스치는 수변' },
        ],
      },
      vi: {
        label: 'Sông',
        enLabel: 'RIVERS',
        locations: 'Sông Hàn · Sông Cu Đê',
        title: 'Những dòng chảy soi bóng núi trời ra vịnh lớn',
        story:
          'Từ vẻ nguyên sơ êm ả của sông Cu Đê uốn lượn dưới chân núi phía Tây Bắc đến dòng sông Hàn rộng mở băng qua lòng phố đổ ra vịnh Đà Nẵng, mặt nước nơi đây phản chiếu trọn vẹn nhịp thở nhẹ nhàng giữa thiên nhiên và đô thị.',
        highlights: [
          { label: 'Hai dòng sông chính', value: 'Sông Hàn (trung tâm) · Sông Cu Đê (phía Tây Bắc)' },
          { label: 'Địa hình dòng chảy', value: 'Nối miền núi Trường Sơn thẳng ra cửa vịnh Đà Nẵng' },
          { label: 'Sắc thái đặc trưng', value: 'Mặt nước phản chiếu hoàng hôn và gió sông mát lành' },
        ],
      },
      photos: [
        {
          id: 'rivers-1',
          src: '/assets/destinations/da-nang/nature/rivers-main.webp',
          objectPosition: '50% 56%',
          ko: {
            caption: '파스텔빛 황혼과 먼 산그림자가 거울처럼 비치는 꾸데강의 잔잔한 수면',
            location: '꾸데강 (다낭 북서부)',
          },
          vi: {
            caption: 'Mặt sông Cu Đê phẳng lặng soi bóng ráng chiều cùng dãy núi phía Tây Bắc Đà Nẵng',
            location: 'Sông Cu Đê',
          },
          credit: {
            photographer: 'Christopher Crouzet',
            license: 'CC BY-SA 4.0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:Cu_%C4%90%C3%AA_River,_Da_Nang.jpg',
          },
        },
        {
          id: 'rivers-2',
          src: '/assets/destinations/da-nang/nature/rivers-2.webp',
          objectPosition: '50% 48%',
          ko: {
            caption: '손짜 반도의 푸른 산세를 배경으로 유유히 흐르는 낮 시간의 다낭 한강',
            location: '한강 · 손짜 배경',
          },
          vi: {
            caption: 'Dòng sông Hàn trong xanh dưới nắng ngày với dãy núi Sơn Trà phía sau',
            location: 'Sông Hàn, Đà Nẵng',
          },
          credit: {
            photographer: 'Gary Todd',
            license: 'CC0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:Han_River,_Da_Nang,_Vietnam_(15428173695).jpg',
          },
        },
        {
          id: 'rivers-3',
          src: '/assets/destinations/da-nang/nature/rivers-3.webp',
          objectPosition: '50% 52%',
          ko: {
            caption: '한강 물줄기가 넓은 다낭 만 바다로 합류하는 하구 풍경',
            location: '한강 하구',
          },
          vi: {
            caption: 'Cửa sông Hàn rộng mở nơi dòng sông gặp sóng vịnh Đà Nẵng',
            location: 'Cửa sông Hàn',
          },
          credit: {
            photographer: 'Alexkom000',
            license: 'CC BY 4.0',
            sourceUrl:
              'https://commons.wikimedia.org/wiki/File:2024-12-08_Thuan_Phuoc_Bridge_in_Da_Nang.jpg',
          },
        },
      ],
    },

    {
      id: 'waterfalls',
      index: '06',
      accentHex: '#1D6E62',
      accentSoft: 'rgba(29, 110, 98, 0.28)',
      accentGlow: 'rgba(69, 179, 160, 0.36)',
      accentName: 'Deep Jade',
      ko: {
        label: '계곡 · 폭포',
        enLabel: 'WATERFALLS & STREAMS',
        locations: '수오이머 계곡 (바나 산기슭) · 바익마 산악 수계',
        title: '깊은 숲 바위 틈에서 깨어나는 비취빛 물줄기',
        story:
          '다낭 서쪽 바나 산자락의 수오이머(Suối Mơ) 계곡과 북쪽 하이반 너머 바익마(Bạch Mã) 산림 수계에는 화강암 바위를 타고 흘러내리는 맑은 계곡물과 장대한 폭포가 숨어 있습니다. 울창한 이끼 숲 사이로 퍼지는 서늘한 물안개가 열대의 열기를 부드럽게 식혀 줍니다.',
        highlights: [
          { label: '다낭 계곡', value: '수오이머 계곡 (호아방 · 바나 산기슭)' },
          { label: '인접 산악 폭포', value: '도꾸옌 폭포 (다낭 북쪽 바익마 국립공원)' },
          { label: '자연 매력', value: '화강암 암반 계류, 깊은 옥빛 소, 청량한 숲 안개' },
        ],
      },
      vi: {
        label: 'Suối thác',
        enLabel: 'WATERFALLS & STREAMS',
        locations: 'Suối Mơ (chân núi Bà Nà) · Vùng thác Bạch Mã',
        title: 'Dòng nước ngọc bích chảy giữa đại ngàn xanh thẳm',
        story:
          'Ẩn mình dưới chân núi Bà Nà (Hòa Vang, Đà Nẵng), dòng Suối Mơ đổ qua những ghềnh đá tự nhiên tạo nên làn nước màu xanh ngọc mát lành. Xa hơn về phía Bắc dãy Hải Vân, rừng già Bạch Mã lưu giữ ngọn thác Đỗ Quyên tung bọt trắng giữa thung lũng nguyên sơ.',
        highlights: [
          { label: 'Suối rừng Đà Nẵng', value: 'Suối Mơ (Hòa Ninh, Hòa Vang · chân núi Bà Nà)' },
          { label: 'Thác vùng phụ cận', value: 'Thác Đỗ Quyên (Vườn Quốc gia Bạch Mã, giáp ranh phía Bắc)' },
          { label: 'Cảnh quan đặc sắc', value: 'Ghềnh đá tự nhiên, hồ nước xanh ngọc và hơi sương rừng' },
        ],
      },
      photos: [
        {
          id: 'waterfalls-1',
          src: '/assets/destinations/da-nang/nature/waterfalls-main.webp',
          objectPosition: '50% 52%',
          ko: {
            caption: '바나 산자락 바위 계단을 타고 옥빛 소로 떨어지는 수오이머 계곡의 청량한 물줄기',
            location: '수오이머 계곡 (호아방, 다낭)',
          },
          vi: {
            caption: 'Dòng thác nhỏ và hồ nước xanh ngọc giữa ghềnh đá tự nhiên tại Suối Mơ dưới chân núi Bà Nà',
            location: 'Suối Mơ · Hòa Vang, Đà Nẵng',
          },
          credit: {
            photographer: 'Thevu69',
            license: 'CC BY-SA 3.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Suoi_Mo-Dream_Creek.jpg',
          },
        },
        {
          id: 'waterfalls-2',
          src: '/assets/destinations/da-nang/nature/waterfalls-2.webp',
          objectPosition: '50% 42%',
          ko: {
            caption: '다낭 북쪽 산악 경계 바익마 국립공원의 절벽을 타고 쏟아지는 도꾸옌 폭포',
            location: '도꾸옌 폭포 · 바익마',
          },
          vi: {
            caption: 'Dải nước trắng xóa của Thác Đỗ Quyên đổ dọc vách đá tại Vườn Quốc gia Bạch Mã',
            location: 'Thác Đỗ Quyên · Bạch Mã',
          },
          credit: {
            photographer: 'Lê Thy',
            license: 'Public domain',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Thacdoquyen.jpg',
          },
        },
        {
          id: 'waterfalls-3',
          src: '/assets/destinations/da-nang/nature/waterfalls-3.webp',
          objectPosition: '50% 58%',
          ko: {
            caption: '울창한 산림 계곡 위로 물보라를 일으키며 흐르는 바익마 산악 폭포 상단',
            location: '바익마 산림 계곡',
          },
          vi: {
            caption: 'Đỉnh thác tuôn trào qua đá tảng hướng xuống thung lũng rừng xanh Bạch Mã',
            location: 'Thung lũng rừng Bạch Mã',
          },
          credit: {
            photographer: 'Duncan Wright',
            license: 'CC BY-SA 3.0',
            sourceUrl: 'https://commons.wikimedia.org/wiki/File:Bach_Ma_NP2.jpg',
          },
        },
      ],
    },
  ],

  closerLook: {
    ko: {
      eyebrow: 'A CLOSER LOOK',
      title: '작은 디테일 속의 경이로움',
      lead: '웅장한 수평선에서 한 걸음 더 가까이 다가가면, 다낭의 자연은 섬세한 표정과 질감으로 말을 겁니다. 사진을 선택해 가까이에서 감상해 보세요.',
    },
    vi: {
      eyebrow: 'A CLOSER LOOK',
      title: 'Vẻ đẹp từ những điều nhỏ bé',
      lead: 'Rời khỏi những khung hình khoáng đạt để tiến lại gần hơn — thiên nhiên Đà Nẵng hiện lên qua từng ánh mắt hoang dã, vân đá rêu phong và tia nắng lặng lẽ. Chạm vào từng khung hình để chiêm ngưỡng trọn vẹn.',
    },
    items: [
      {
        id: 'detail-douc',
        layout: 'wide-feature',
        src: '/assets/destinations/da-nang/nature/closer-douc.webp',
        objectPosition: '52% 30%',
        credit: {
          photographer: 'Charles J. Sharp',
          license: 'CC BY-SA 4.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Red-shanked_douc_langur_(Pygathrix_nemaeus)_female_and_juvenile_Son_Tra.jpg',
        },
        ko: {
          tag: '야생의 숨결',
          location: '손짜 반도',
          title: '붉은정강이두크원숭이 모자',
          caption: '나뭇가지 위에서 서로를 보듬는 손짜 숲의 가장 귀한 주민.',
          story:
            '‘영장류의 여왕’으로 불리는 붉은정강이두크원숭이는 다섯 가지 색채가 어우러진 털빛으로 유명합니다. 손짜 반도의 조용한 숲속에서 어미와 새끼가 잎사귀를 나누며 쉬는 모습은 다낭이 지켜낸 원시 생태계의 상징입니다.',
          note: '학명: Pygathrix nemaeus · 손짜 반도 자연보전구역 주요 보호종',
        },
        vi: {
          tag: 'Nhịp thở hoang dã',
          location: 'Bán đảo Sơn Trà',
          title: 'Voọc chà vá chân nâu Sơn Trà',
          caption: 'Khoảnh khắc bình yên của mẹ con voọc ngũ sắc giữa tán cây rừng nguyên sinh.',
          story:
            'Được mệnh danh là "nữ hoàng linh trưởng" nhờ bộ lông phối năm sắc màu tự nhiên hiếm thấy, voọc chà vá chân nâu là biểu tượng sống động cho hệ sinh thái rừng biển nguyên vẹn của bán đảo Sơn Trà.',
          note: 'Danh pháp: Pygathrix nemaeus · Loài đặc hữu quý hiếm được bảo tồn tại Sơn Trà',
        },
      },
      {
        id: 'detail-marble',
        layout: 'portrait-offset',
        src: '/assets/destinations/da-nang/nature/closer-marble.webp',
        objectPosition: '50% 45%',
        credit: {
          photographer: 'Raita Futo',
          license: 'CC BY 2.0',
          sourceUrl:
            'https://commons.wikimedia.org/wiki/File:Cave_in_The_Marble_Mountains_(45485987762).jpg',
        },
        ko: {
          tag: '시간의 결',
          location: '오행산',
          title: '오행산의 천연 암벽과 뿌리',
          caption: '수세기의 바람과 비가 새긴 석회암 암벽의 깊은 결.',
          story:
            '오행산의 석회암과 대리석 벽면은 해풍과 빗물에 깎이며 묵직한 질감을 품게 되었습니다. 바위 틈을 타고 내려온 열대 나무뿌리와 어우러진 암벽은 인공으로는 결코 흉내 낼 수 없는 세월의 조각입니다.',
          note: '응우한선(Ngũ Hành Sơn) 천연 석회암 동굴 암벽 지층',
        },
        vi: {
          tag: 'Dấu ấn thời gian',
          location: 'Ngũ Hành Sơn',
          title: 'Vân đá tự nhiên Ngũ Hành Sơn',
          caption: 'Những thớ đá vôi phong hóa qua hàng thế kỷ ôm lấy rễ cây rừng rủ xuống cửa hang.',
          story:
            'Gió biển và mưa nhiệt đới đã khắc tạc lên vách đá vôi Ngũ Hành Sơn những đường vân sâu thẳm. Sự hòa quyện giữa bề mặt đá thô mộc và rễ cây cổ thụ tạo nên một tác phẩm điêu khắc thuần khiết của tự nhiên.',
          note: 'Cấu trúc vách đá vôi tự nhiên trong quần thể danh thắng Ngũ Hành Sơn',
        },
      },
      {
        id: 'detail-canopy',
        layout: 'compact-landscape',
        src: '/assets/destinations/da-nang/nature/closer-canopy.webp',
        objectPosition: '50% 42%',
        credit: {
          photographer: 'Christophe95',
          license: 'CC BY-SA 4.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Son_Tra_Mountain_3.jpg',
        },
        ko: {
          tag: '초록의 겹',
          location: '손짜 산림',
          title: '겹겹이 이어지는 열대 숲의 층위',
          caption: '짙은 녹음에서 연초록까지, 빛의 각도에 따라 달라지는 숲의 색채.',
          story:
            '해풍을 맞으며 자란 낮은 관목부터 능선을 채운 활엽수까지 손짜의 숲은 여러 층으로 숨을 쉽니다. 구름 그림자가 산등을 스쳐 지나갈 때마다 초록빛은 매 순간 다른 농도로 변주됩니다.',
          note: '손짜 반도 다층 열대 상록수림 경관',
        },
        vi: {
          tag: 'Những tầng xanh',
          location: 'Rừng Sơn Trà',
          title: 'Những tầng rừng nhiệt đới',
          caption: 'Từ sắc lục thẫm đến xanh non — bản hòa sắc biến đổi theo từng vệt nắng mây.',
          story:
            'Tầng thực vật ven biển đan xen cùng những tán cây cổ thụ phủ kín sườn núi Sơn Trà. Mỗi khi bóng mây lướt qua đỉnh núi, sắc xanh của đại ngàn lại chuyển mình mềm mại như một bức tranh thủy mặc.',
          note: 'Cảnh quan rừng thường xanh nhiệt đới đa tầng tại Bán đảo Sơn Trà',
        },
      },
      {
        id: 'detail-caverays',
        layout: 'wide-luminous',
        src: '/assets/destinations/da-nang/nature/closer-caverays.webp',
        objectPosition: '50% 45%',
        credit: {
          photographer: 'Vyacheslav Argenberg',
          license: 'CC BY 2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Sunlight_Huyen_Khong_Cave.jpg',
        },
        ko: {
          tag: '빛의 기둥',
          location: '후옌콩 동굴',
          title: '동굴을 가르는 한 줄기 햇살',
          caption: '어둠을 뚫고 바위 바닥까지 고요히 내려앉는 천연 광선.',
          story:
            '후옌콩 동굴 천장에 뚫린 자연 틈새로 빛이 스며들면, 동굴 안의 서늘한 공기와 안개가 빛의 궤적을 또렷하게 드러냅니다. 바위와 빛이 만들어 내는 이 짧은 장관은 오행산에서 가장 경건한 순간입니다.',
          note: '오행산 수이선(Thủy Sơn) 후옌콩 동굴 자연 채광 현상',
        },
        vi: {
          tag: 'Vệt nắng thiêng',
          location: 'Động Huyền Không',
          title: 'Ánh sáng xuyên qua hang động',
          caption: 'Tia nắng ban trưa cắt qua khoảng tối vòm đá, vẽ nên cột sáng lặng lẽ giữa hang sâu.',
          story:
            'Qua những ô trời tự nhiên trên đỉnh Động Huyền Không, ánh nắng chiếu xuyên màn không khí mát ẩm bên trong hang đá, làm bừng sáng từng góc vách trầm mặc giữa lòng Ngũ Hành Sơn.',
          note: 'Hiện tượng ánh sáng tự nhiên tại Động Huyền Không, ngọn Thủy Sơn',
        },
      },
      {
        id: 'detail-waves',
        layout: 'balanced-left',
        src: '/assets/destinations/da-nang/nature/closer-waves.webp',
        objectPosition: '50% 56%',
        credit: {
          photographer: 'Vyacheslav Argenberg',
          license: 'CC BY 2.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Non_nuoc_Basket_boats.jpg',
        },
        ko: {
          tag: '파도의 리듬',
          location: '논누옥 해변',
          title: '백사장을 어루만지는 하얀 포말',
          caption: '부드러운 모래 위로 밀려왔다 물러나는 동해 파도와 둥근 대나무 배.',
          story:
            '논누옥 해변의 고운 모래사장은 잔잔한 하얀 파도를 품으며 한적한 해안의 정취를 지켜 갑니다. 바닷가에 나란히 놓인 전통 대나무 배는 오랜 세월 바다와 함께 살아온 중부 해안의 고요한 풍경을 완성합니다.',
          note: '다낭 논누옥 해변의 파도와 전통 어촌 정취',
        },
        vi: {
          tag: 'Nhịp sóng êm',
          location: 'Bãi biển Non Nước',
          title: 'Sóng biển và bờ cát',
          caption: 'Lớp bọt trắng khẽ tan trên triền cát mịn bên những chiếc thuyền thúng bình dị.',
          story:
            'Bãi biển Non Nước giữ trọn vẻ thư thái với từng đợt sóng bạc đầu vỗ nhẹ lên nền cát trắng phẳng lì. Những chiếc thuyền thúng mộc mạc neo đậu bên mép nước gợi nhắc nhịp sống hiền hòa của miền biển Trung Bộ.',
          note: 'Bờ biển Non Nước yên bình phía Nam Đà Nẵng',
        },
      },
      {
        id: 'detail-stream',
        layout: 'balanced-right',
        src: '/assets/destinations/da-nang/nature/closer-stream.webp',
        objectPosition: '50% 50%',
        credit: {
          photographer: 'Thevu69',
          license: 'CC BY-SA 3.0',
          sourceUrl: 'https://commons.wikimedia.org/wiki/File:Suoi_Mo-Dream_Creek.jpg',
        },
        ko: {
          tag: '숲의 물길',
          location: '수오이머 계곡',
          title: '초록 숲 사이를 흐르는 맑은 계류',
          caption: '매끄러운 바위를 감싸며 비취빛 웅덩이로 모이는 산속 물줄기.',
          story:
            '바나 산맥의 깊은 숲에서 흘러나온 물은 바위 틈을 지나며 투명한 옥빛을 띱니다. 바람에 흔들리는 나뭇잎 소리와 바위를 울리는 물소리가 어우러져 도심과는 전혀 다른 고요를 선사합니다.',
          note: '호아방 바나 산기슭 수오이머(Suối Mơ) 천연 계류',
        },
        vi: {
          tag: 'Mạch nước rừng xanh',
          location: 'Suối Mơ · Bà Nà',
          title: 'Dòng nước giữa rừng xanh',
          caption: 'Làn nước trong vắt len lỏi qua đá tảng tạo thành hồ xanh ngọc giữa tán rừng mát.',
          story:
            'Bắt nguồn từ những cánh rừng ẩm mát dưới chân núi Bà Nà, dòng Suối Mơ đổ qua từng bậc đá tự nhiên, mang theo thanh âm róc rách dịu nhẹ tách biệt hoàn toàn khỏi nhịp phố thị.',
          note: 'Dòng suối tự nhiên Suối Mơ, xã Hòa Ninh, huyện Hòa Vang, Đà Nẵng',
        },
      },
    ],
  },

  ui: {
    ko: {
      sectionAria: '다낭의 자연과 풍경',
      elementsNavAria: '다낭의 여섯 가지 자연 테마 탐색',
      galleryAria: '선택한 자연 테마 사진 보기',
      soundOn: '자연의 소리 켜짐',
      soundOff: '자연의 소리',
      soundToggleAria: '자연 환경음 켜기 또는 끄기',
      expandPhoto: '크게 보기',
      photoCreditPrefix: '사진',
      nextSectionLabel: '다낭의 미식으로 이어가기',
      lightboxAria: '자연 사진 크게 보기',
      lightboxClose: '닫기',
      lightboxPrev: '이전 사진',
      lightboxNext: '다음 사진',
      closerExploreCue: '이야기 보기',
    },
    vi: {
      sectionAria: 'Thiên nhiên và cảnh quan Đà Nẵng',
      elementsNavAria: 'Khám phá sáu yếu tố thiên nhiên Đà Nẵng',
      galleryAria: 'Xem thêm hình ảnh của chủ đề thiên nhiên đang chọn',
      soundOn: 'Đang phát âm thanh',
      soundOff: 'Âm thanh tự nhiên',
      soundToggleAria: 'Bật hoặc tắt âm thanh thiên nhiên nhẹ',
      expandPhoto: 'Xem ảnh lớn',
      photoCreditPrefix: 'Ảnh',
      nextSectionLabel: 'Tiếp tục khám phá ẩm thực Đà Nẵng',
      lightboxAria: 'Xem hình ảnh thiên nhiên cỡ lớn',
      lightboxClose: 'Đóng',
      lightboxPrev: 'Ảnh trước',
      lightboxNext: 'Ảnh tiếp theo',
      closerExploreCue: 'Xem câu chuyện',
    },
  },
});

export default DA_NANG_NATURE_DATA;
