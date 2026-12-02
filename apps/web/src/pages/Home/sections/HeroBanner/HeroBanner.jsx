import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, Keyboard, A11y } from 'swiper/modules';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import { BRAND_CONFIG } from '../../../../constants/brand.config';
import { VIETNAM_DESTINATIONS } from '../../../../data/vietnamDestinations';
import BrandLogo from '../../../../components/common/BrandLogo/BrandLogo';
import './HeroBanner.css';

/**
 * Editorial KO/VI copy for the 10 Vietnam Destination hero slides.
 * Concise, destination-focused headlines (no generic English slogans), max 2-line descriptions.
 */
const DESTINATION_HERO_COPY = {
  'da-nang': {
    eyebrowVi: 'ĐÀ NẴNG · VIỆT NAM',
    eyebrowKr: '다낭 · 베트남',
    titleVi: 'Tận hưởng Đà Nẵng theo cách riêng.',
    titleKr: '나만의 방식으로 즐기는 다낭.',
    descVi: 'Biển xanh, nghỉ dưỡng cao cấp và những hành trình dành riêng cho bạn.',
    descKr: '푸른 해변, 프리미엄 리조트, 오직 우리 일행만을 위한 맞춤 일정.',
    ctaVi: 'Khám phá Đà Nẵng',
    ctaKr: '다낭 둘러보기',
    objectPosition: 'center 42%',
  },
  'ha-noi': {
    eyebrowVi: 'HÀ NỘI · VIỆT NAM',
    eyebrowKr: '하노이 · 베트남',
    titleVi: 'Chạm vào nét thanh lịch ngàn năm Hà Nội.',
    titleKr: '천년 고도 하노이의 우아한 여정.',
    descVi: 'Phố cổ trầm mặc, ẩm thực tinh hoa và không gian văn hóa bản địa chọn lọc.',
    descKr: '고즈넉한 구시가지와 정통 미식, 깊이 있는 로컬 문화를 프라이빗하게.',
    ctaVi: 'Khám phá Hà Nội',
    ctaKr: '하노이 둘러보기',
    objectPosition: 'center 38%',
  },
  'ha-long': {
    eyebrowVi: 'HẠ LONG · VIỆT NAM',
    eyebrowKr: '하롱베이 · 베트남',
    titleVi: 'Thư thái giữa kỳ quan vịnh di sản.',
    titleKr: '유네스코 절경 위 프라이빗 크루즈.',
    descVi: 'Du thuyền boutique sang trọng giữa hàng ngàn đảo đá vôi kỳ vĩ.',
    descKr: '에메랄드빛 바다와 기암괴석 사이를 항해하는 럭셔리 휴양.',
    ctaVi: 'Khám phá Hạ Long',
    ctaKr: '하롱베이 둘러보기',
    objectPosition: 'center 45%',
  },
  'sa-pa': {
    eyebrowVi: 'SA PA · VIỆT NAM',
    eyebrowKr: '사파 · 베트남',
    titleVi: 'Chậm lại giữa mây ngàn Tây Bắc.',
    titleKr: '구름 위 라이스테라스, 사파의 고요.',
    descVi: 'Ruộng bậc thang hùng vĩ, đỉnh Fansipan và khu nghỉ dưỡng trên mây.',
    descKr: '웅장한 계단식 논과 판시판의 비경, 여유로운 산악 리조트 스테이.',
    ctaVi: 'Khám phá Sa Pa',
    ctaKr: '사파 둘러보기',
    objectPosition: 'center 45%',
  },
  'ninh-binh': {
    eyebrowVi: 'NINH BÌNH · VIỆT NAM',
    eyebrowKr: '닌빈 · 베트남',
    titleVi: 'Non nước Tràng An yên bình và nguyên bản.',
    titleKr: '고요한 강물과 기암절벽, 육지의 하롱베이.',
    descVi: 'Xuôi thuyền riêng qua hang động đá vôi và vùng đất cố đô lịch sử.',
    descKr: '짱안 프라이빗 나룻배 유람과 천년 고도의 고요한 풍경.',
    ctaVi: 'Khám phá Ninh Bình',
    ctaKr: '닌빈 둘러보기',
    objectPosition: 'center 50%',
  },
  hue: {
    eyebrowVi: 'HUẾ · VIỆT NAM',
    eyebrowKr: '후에 · 베트남',
    titleVi: 'Lắng đọng cùng dấu ấn cố đô Huế.',
    titleKr: '왕조의 품격이 머무는 고도 후에.',
    descVi: 'Hoàng thành trầm mặc, dòng sông Hương thơ mộng và ẩm thực cung đình.',
    descKr: '웅장한 황성과 흐엉강의 정취, 품격 있는 궁중 미식 여정.',
    ctaVi: 'Khám phá Huế',
    ctaKr: '후에 둘러보기',
    objectPosition: 'center 45%',
  },
  'nha-trang': {
    eyebrowVi: 'NHA TRANG · VIỆT NAM',
    eyebrowKr: '나트랑 · 베트남',
    titleVi: 'Nắng vàng và vịnh biển trong xanh Nha Trang.',
    titleKr: '에메랄드빛 만과 완벽한 휴양, 나트랑.',
    descVi: 'Kỳ nghỉ biển trọn vẹn với resort biệt lập, đảo riêng và du thuyền thư giãn.',
    descKr: '프라이빗 풀빌라 리조트와 요트 투어로 완성하는 여유로운 휴가.',
    ctaVi: 'Khám phá Nha Trang',
    ctaKr: '나트랑 둘러보기',
    objectPosition: 'center 48%',
  },
  'da-lat': {
    eyebrowVi: 'ĐÀ LẠT · VIỆT NAM',
    eyebrowKr: '달랏 · 베트남',
    titleVi: 'Hơi thở cao nguyên dịu mát tại Đà Lạt.',
    titleKr: '서늘한 소나무 숲과 낭만의 고원, 달랏.',
    descVi: 'Rừng thông sương sớm, biệt thự cổ và những khoảnh khắc nghỉ dưỡng thư thái.',
    descKr: '안개 낀 숲속 부티크 스테이와 감성적인 하이랜드 프라이빗 투어.',
    ctaVi: 'Khám phá Đà Lạt',
    ctaKr: '달랏 둘러보기',
    objectPosition: 'center 48%',
  },
  'ho-chi-minh': {
    eyebrowVi: 'TP. HỒ CHÍ MINH · VIỆT NAM',
    eyebrowKr: '호치민 · 베트남',
    titleVi: 'Nhịp sống hiện đại và sắc màu Sài Gòn.',
    titleKr: '역동적인 에너지와 미식의 도시, 호치민.',
    descVi: 'Kiến trúc Đông Dương, ẩm thực đương đại và trải nghiệm thành phố tinh tế.',
    descKr: '세련된 파인다이닝, 헤리티지 건축, 맞춤형 시티 & 골프 여정.',
    ctaVi: 'Khám phá TP. Hồ Chí Minh',
    ctaKr: '호치민 둘러보기',
    objectPosition: 'center 45%',
  },
  'phu-quoc': {
    eyebrowVi: 'PHÚ QUỐC · VIỆT NAM',
    eyebrowKr: '푸꾸옥 · 베트남',
    titleVi: 'Đảo ngọc hoàng hôn và những khu nghỉ dưỡng biệt lập.',
    titleKr: '황금빛 석양과 프라이빗 아일랜드, 푸꾸옥.',
    descVi: 'Bãi biển cát trắng, villa hướng biển và lịch trình thư giãn trọn vẹn.',
    descKr: '순백의 해변과 오션뷰 풀빌라에서 누리는 완벽한 프라이빗 휴양.',
    ctaVi: 'Khám phá Phú Quốc',
    ctaKr: '푸꾸옥 둘러보기',
    objectPosition: 'center 52%',
  },
};

const HERO_DESTINATION_ORDER = [
  'da-nang',
  'ha-noi',
  'ha-long',
  'sa-pa',
  'ninh-binh',
  'hue',
  'nha-trang',
  'da-lat',
  'ho-chi-minh',
  'phu-quoc',
];

function upgradeHeroImageUrl(url) {
  if (!url || typeof url !== 'string') return url;
  return url.replace(/w=1200/, 'w=1920');
}

const HeroBanner = ({ onOpenQuoteModal }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const swiperRef = useRef(null);
  const sectionRef = useRef(null);
  const progressFillRef = useRef(null);
  const isVisibleRef = useRef(true);
  const isTabActiveRef = useRef(true);

  const navigate = useNavigate();
  const { t, isKorean } = useLanguage();

  // Build 11 slides: 01 Brand Banner + 10 Vietnam Destinations
  const heroSlides = useMemo(() => {
    const destMap = new Map(VIETNAM_DESTINATIONS.map((d) => [d.id, d]));

    const brandSlide = {
      id: 'brand-identity',
      type: 'brand-banner',
      destId: '',
      nameKr: 'SUPER EZ TOUR',
      nameVi: 'SUPER EZ TOUR',
      image: BRAND_CONFIG.brandBanner,
      mascot: BRAND_CONFIG.mascot,
      scrollTarget: '#why-us',
    };

    const destinationSlides = HERO_DESTINATION_ORDER.map((id) => {
      const dest = destMap.get(id);
      if (!dest) return null;
      const copy = DESTINATION_HERO_COPY[id] || {};
      return {
        id: dest.id,
        type: 'destination',
        destId: dest.id,
        nameKr: dest.nameKr,
        nameVi: dest.nameVi,
        eyebrowKr: copy.eyebrowKr || `${dest.nameKr} · 베트남`,
        eyebrowVi: copy.eyebrowVi || `${dest.nameVi.toUpperCase()} · VIỆT NAM`,
        titleKr: copy.titleKr || dest.tagline,
        titleVi: copy.titleVi || dest.taglineVi,
        descKr: copy.descKr || dest.stripDescKr,
        descVi: copy.descVi || dest.stripDescVi,
        ctaKr: copy.ctaKr || `${dest.nameKr} 둘러보기`,
        ctaVi: copy.ctaVi || `Khám phá ${dest.nameVi}`,
        image: upgradeHeroImageUrl(dest.image),
        objectPosition: copy.objectPosition || dest.objectPosition || 'center center',
        route: dest.route,
        isAvailable: Boolean(dest.isAvailable),
      };
    }).filter(Boolean);

    return [brandSlide, ...destinationSlides];
  }, []);

  const destinationQuickItems = useMemo(
    () => heroSlides.slice(1).map((slide, idx) => ({ slide, slideIndex: idx + 1 })),
    [heroSlides]
  );

  const activeSlide = heroSlides[activeIndex] || heroSlides[0];

  const pauseAutoplay = useCallback(() => {
    if (
      swiperRef.current?.autoplay &&
      swiperRef.current.autoplay.running &&
      !swiperRef.current.autoplay.paused
    ) {
      swiperRef.current.autoplay.pause();
    }
  }, []);

  const resumeAutoplay = useCallback(() => {
    if (
      swiperRef.current?.autoplay &&
      !prefersReducedMotion &&
      isVisibleRef.current &&
      isTabActiveRef.current
    ) {
      if (swiperRef.current.autoplay.paused) {
        swiperRef.current.autoplay.resume();
      } else if (!swiperRef.current.autoplay.running) {
        swiperRef.current.autoplay.start();
      }
    }
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (e) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        swiperRef.current?.autoplay?.stop();
      } else {
        resumeAutoplay();
      }
    };
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMotionChange);
      return () => mediaQuery.removeEventListener('change', handleMotionChange);
    }
    return undefined;
  }, [resumeAutoplay]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        isTabActiveRef.current = false;
        pauseAutoplay();
      } else {
        isTabActiveRef.current = true;
        resumeAutoplay();
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [pauseAutoplay, resumeAutoplay]);

  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        if (entry.isIntersecting) {
          resumeAutoplay();
        } else {
          pauseAutoplay();
        }
      },
      { threshold: 0.2 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [pauseAutoplay, resumeAutoplay]);

  const handleCtaClick = (slide) => {
    if (slide.route && slide.isAvailable) {
      navigate(slide.route);
      return;
    }
    if (slide.scrollTarget) {
      const el = document.querySelector(slide.scrollTarget);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    if (onOpenQuoteModal) {
      onOpenQuoteModal({
        source: 'hero',
        destinationId: slide.destId || '',
      });
    }
  };

  const handleSelectSlide = (slideIndex) => {
    if (!swiperRef.current) return;
    if (typeof swiperRef.current.slideToLoop === 'function') {
      swiperRef.current.slideToLoop(slideIndex);
    } else {
      swiperRef.current.slideTo(slideIndex);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="hero-banner-section"
      aria-label={isKorean ? '베트남 시그니처 여행지 배너' : 'Hero Banner Super EZ Tour'}
    >
      {/* Center-Stage Carousel Wrapper */}
      <div className="hero-carousel-wrapper">
        <Swiper
          modules={[Navigation, Autoplay, Keyboard, A11y]}
          centeredSlides={true}
          loop={true}
          loopAdditionalSlides={2}
          speed={prefersReducedMotion ? 260 : 600}
          initialSlide={0}
          slideToClickedSlide={true}
          slidesPerView="auto"
          spaceBetween={20}
          autoplay={
            prefersReducedMotion
              ? false
              : {
                  delay: 4500,
                  disableOnInteraction: false,
                  pauseOnMouseEnter: false,
                }
          }
          navigation={{
            prevEl: '.hero-control-btn.prev',
            nextEl: '.hero-control-btn.next',
          }}
          keyboard={{ enabled: true }}
          a11y={{ enabled: true }}
          onSwiper={(swiper) => {
            swiperRef.current = swiper;
            setActiveIndex(swiper.realIndex);
          }}
          onSlideChange={(swiper) => {
            setActiveIndex(swiper.realIndex);
            if (progressFillRef.current) {
              progressFillRef.current.style.transform = 'scaleX(0)';
            }
          }}
          onAutoplayTimeLeft={(swiper, timeLeft, progress) => {
            if (progressFillRef.current && !prefersReducedMotion) {
              const scale = Math.min(1, Math.max(0, 1 - progress));
              progressFillRef.current.style.transform = `scaleX(${scale})`;
            }
          }}
          className="hero-center-stage-swiper"
          breakpoints={{
            320: { spaceBetween: 12 },
            768: { spaceBetween: 18 },
            1280: { spaceBetween: 22 },
          }}
        >
          {heroSlides.map((slide, idx) => {
            const isBrandBanner = slide.type === 'brand-banner';

            if (isBrandBanner) {
              return (
                <SwiperSlide
                  key={slide.id}
                  className="hero-stage-slide is-brand-banner"
                >
                  <div className="brand-slide-layout">
                    {/* Left: Intentional Brand Story & Mascot */}
                    <div className="brand-slide-copy">
                      <div className="brand-slide-identity">
                        <BrandLogo size="sm" />
                      </div>

                      <h1 className="brand-slide-headline">
                        <span className="brand-slide-name">SUPER EZ TOUR</span>
                        <span className="brand-slide-slogan">Travel Easy, Travel Your Way.</span>
                      </h1>

                      <p className="brand-slide-sub">
                        {isKorean
                          ? '100% 프라이빗 투어 · 단체 합류 없는 우리만의 베트남 여행.'
                          : 'Tour riêng 100% · Không ghép đoàn.'}
                      </p>

                      <div className="slide-cta-row">
                        <button
                          type="button"
                          className="slide-primary-cta"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCtaClick(slide);
                          }}
                        >
                          <span>
                            {isKorean ? 'Super EZ Tour 알아보기' : 'Khám phá Super EZ Tour'}
                          </span>
                          <ArrowRight size={15} className="slide-cta-arrow" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    {/* Right: Official Brand Identity Showcase + Mascot */}
                    <div className="brand-slide-showcase">
                      <div className="brand-artwork-frame">
                        <img
                          src={slide.image}
                          alt="Super EZ Tour Brand Identity"
                          className="brand-artwork-img"
                          loading="eager"
                        />
                      </div>
                      <img
                        src={slide.mascot}
                        alt={isKorean ? 'Super EZ Tour 마스코트' : 'Linh vật Super EZ Tour'}
                        className="brand-slide-mascot"
                        loading="eager"
                      />
                    </div>
                  </div>
                </SwiperSlide>
              );
            }

            const eyebrow = isKorean ? slide.eyebrowKr : slide.eyebrowVi;
            const title = isKorean ? slide.titleKr : slide.titleVi;
            const desc = isKorean ? slide.descKr : slide.descVi;
            const ctaText = isKorean ? slide.ctaKr : slide.ctaVi;

            return (
              <SwiperSlide
                key={slide.id}
                className="hero-stage-slide is-destination"
              >
                <div className="slide-media-wrap">
                  <img
                    src={slide.image}
                    alt={`${isKorean ? slide.nameKr : slide.nameVi} - Super EZ Tour`}
                    className="slide-img"
                    style={{ objectPosition: slide.objectPosition }}
                    loading={idx <= 2 ? 'eager' : 'lazy'}
                  />
                  {/* Localized readability gradient only behind bottom-left text */}
                  <div className="slide-text-scrim" aria-hidden="true" />
                </div>

                <div className="slide-editorial-content">
                  <span className="slide-eyebrow">{eyebrow}</span>
                  <h2 className="slide-title">{title}</h2>
                  <p className="slide-desc">{desc}</p>

                  <div className="slide-cta-row">
                    {slide.isAvailable && slide.route ? (
                      <Link
                        to={slide.route}
                        className="slide-primary-cta"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>{ctaText}</span>
                        <ArrowRight size={15} className="slide-cta-arrow" aria-hidden="true" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="slide-primary-cta"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCtaClick(slide);
                        }}
                      >
                        <span>{ctaText}</span>
                        <ArrowRight size={15} className="slide-cta-arrow" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      {/* Unified Controls & 10-Destination Quick-Select Bar (Aligned to Homepage Container) */}
      <div className="hero-carousel-controls">
        <div className="hero-controls-container">
          {/* Row 1: Counter, Active Name, Autoplay Progress Bar, Prev / Next */}
          <div className="hero-controls-top">
            <div className="hero-controls-left">
              <div className="hero-slide-counter">
                <span className="counter-current">
                  {String(activeIndex + 1).padStart(2, '0')}
                </span>
                <span className="counter-divider">/</span>
                <span className="counter-total">
                  {String(heroSlides.length).padStart(2, '0')}
                </span>
              </div>
              <span className="hero-active-dest-name">
                {isKorean ? activeSlide.nameKr : activeSlide.nameVi}
              </span>
            </div>

            <div className="hero-controls-center">
              <div
                className="hero-progress-track"
                role="progressbar"
                aria-label={isKorean ? '슬라이드 자동 재생 진행률' : 'Tiến trình chuyển slide'}
                aria-valuenow={Math.round(((activeIndex + 1) / heroSlides.length) * 100)}
                aria-valuemin="0"
                aria-valuemax="100"
              >
                <div ref={progressFillRef} className="hero-progress-fill" />
              </div>
            </div>

            <div className="hero-controls-right">
              <div className="hero-nav-arrow-group">
                <button
                  type="button"
                  className="hero-control-btn prev"
                  aria-label={t('common.prevSlide', isKorean ? '이전 슬라이드' : 'Slide trước')}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  className="hero-control-btn next"
                  aria-label={t('common.nextSlide', isKorean ? '다음 슬라이드' : 'Slide tiếp theo')}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Compact 10-Destination Quick-Select Bar */}
          <nav
            className="hero-quick-destinations"
            aria-label={isKorean ? '베트남 10대 여행지 바로가기' : 'Chọn nhanh 10 điểm đến Việt Nam'}
          >
            <button
              type="button"
              className={`hero-quick-pill is-brand ${activeIndex === 0 ? 'is-active' : ''}`}
              onClick={() => handleSelectSlide(0)}
              aria-current={activeIndex === 0 ? 'true' : undefined}
            >
              Super EZ Tour
            </button>
            {destinationQuickItems.map(({ slide, slideIndex }) => {
              const isActive = activeIndex === slideIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  className={`hero-quick-pill ${isActive ? 'is-active' : ''}`}
                  onClick={() => handleSelectSlide(slideIndex)}
                  aria-current={isActive ? 'true' : undefined}
                >
                  {isKorean ? slide.nameKr : slide.nameVi}
                </button>
              );
            })}
          </nav>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
