import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { EffectFade, Autoplay, Keyboard, A11y } from 'swiper/modules';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import {
  ArrowDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Compass,
  Pause,
  Play,
  X,
} from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import { BRAND_CONFIG } from '../../../../constants/brand.config';
import BrandLogo from '../../../../components/common/BrandLogo/BrandLogo';
import { VIETNAM_DESTINATIONS } from '../../../../data/vietnamDestinations';
import {
  useUniversalRenderer,
  getResponsiveImageProps,
  selectVariantForViewport,
  releaseResponsiveImageListeners,
} from '../../../../core/performance';
import './HeroBanner.css';

const AUTOPLAY_DELAY_MS = 5500;

/**
 * Curated PA2 V2 Hero copy & per-slide focal points for all 10 Vietnam destinations.
 * Preserves 100% of existing canonical KO/VI descriptions & destination links.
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
    imageSrc: '/assets/home/hero/da-nang.webp',
    objectPosition: 'center 46%',
    mobileObjectPosition: '74% 46%',
    isLongName: false,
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
    imageSrc: '/assets/home/hero/ha-noi.webp',
    objectPosition: 'center 44%',
    mobileObjectPosition: '68% 44%',
    isLongName: false,
  },
  'ha-long': {
    eyebrowVi: 'QUẢNG NINH · VIỆT NAM',
    eyebrowKr: '꽝닌 · 베트남',
    titleVi: 'Thư thái giữa kỳ quan vịnh di sản.',
    titleKr: '유네스코 절경 위 프라이빗 크루즈.',
    descVi: 'Du thuyền boutique sang trọng giữa hàng ngàn đảo đá vôi kỳ vĩ.',
    descKr: '에메랄드빛 바다와 기암괴석 사이를 항해하는 럭셔리 휴양.',
    ctaVi: 'Khám phá Hạ Long',
    ctaKr: '하롱베이 둘러보기',
    imageSrc: '/assets/home/hero/ha-long.webp',
    objectPosition: 'center 48%',
    mobileObjectPosition: '68% 50%',
    isLongName: false,
  },
  'sa-pa': {
    eyebrowVi: 'LÀO CAI · VIỆT NAM',
    eyebrowKr: '라오까이 · 베트남',
    titleVi: 'Chậm lại giữa mây ngàn Tây Bắc.',
    titleKr: '구름 위 라이스테라스, 사파의 고요.',
    descVi: 'Ruộng bậc thang hùng vĩ, đỉnh Fansipan và khu nghỉ dưỡng trên mây.',
    descKr: '웅장한 계단식 논과 판시판의 비경, 여유로운 산악 리조트 스테이.',
    ctaVi: 'Khám phá Sa Pa',
    ctaKr: '사파 둘러보기',
    imageSrc: '/assets/home/hero/sa-pa.webp',
    objectPosition: 'center 48%',
    mobileObjectPosition: '66% 52%',
    isLongName: false,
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
    imageSrc: '/assets/home/hero/ninh-binh.webp',
    objectPosition: 'center 50%',
    mobileObjectPosition: '70% 50%',
    isLongName: false,
  },
  hue: {
    eyebrowVi: 'THỪA THIÊN HUẾ · VIỆT NAM',
    eyebrowKr: '투아티엔후에 · 베트남',
    titleVi: 'Lắng đọng cùng dấu ấn cố đô Huế.',
    titleKr: '왕조의 품격이 머무는 고도 후에.',
    descVi: 'Hoàng thành trầm mặc, dòng sông Hương thơ mộng và ẩm thực cung đình.',
    descKr: '웅장한 황성과 흐엉강의 정취, 품격 있는 궁중 미식 여정.',
    ctaVi: 'Khám phá Huế',
    ctaKr: '후에 둘러보기',
    imageSrc: '/assets/home/hero/hue.webp',
    objectPosition: 'center 44%',
    mobileObjectPosition: '64% 44%',
    isLongName: false,
  },
  'nha-trang': {
    eyebrowVi: 'KHÁNH HÒA · VIỆT NAM',
    eyebrowKr: '카인호아 · 베트남',
    titleVi: 'Nắng vàng và vịnh biển trong xanh Nha Trang.',
    titleKr: '에메랄드빛 만과 완벽한 휴양, 나트랑.',
    descVi: 'Kỳ nghỉ biển trọn vẹn với resort biệt lập, đảo riêng và du thuyền thư giãn.',
    descKr: '프라이빗 풀빌라 리조트와 요트 투어로 완성하는 여유로운 휴가.',
    ctaVi: 'Khám phá Nha Trang',
    ctaKr: '나트랑 둘러보기',
    imageSrc: '/assets/home/hero/nha-trang.webp',
    objectPosition: 'center 48%',
    mobileObjectPosition: '74% 48%',
    isLongName: false,
  },
  'da-lat': {
    eyebrowVi: 'LÂM ĐỒNG · VIỆT NAM',
    eyebrowKr: '럼동 · 베트남',
    titleVi: 'Hơi thở cao nguyên dịu mát tại Đà Lạt.',
    titleKr: '서늘한 소나무 숲과 낭만의 고원, 달랏.',
    descVi: 'Rừng thông sương sớm, biệt thự cổ và những khoảnh khắc nghỉ dưỡng thư thái.',
    descKr: '안개 낀 숲속 부티크 스테이와 감성적인 하이랜드 프라이빗 투어.',
    ctaVi: 'Khám phá Đà Lạt',
    ctaKr: '달랏 둘러보기',
    imageSrc: '/assets/home/hero/da-lat.webp',
    objectPosition: 'center 46%',
    mobileObjectPosition: '72% 46%',
    isLongName: false,
  },
  'ho-chi-minh': {
    eyebrowVi: 'TP. HỒ CHÍ MINH · VIỆT NAM',
    eyebrowKr: '호찌민 · 베트남',
    titleVi: 'Nhịp sống hiện đại và sắc màu Sài Gòn.',
    titleKr: '역동적인 에너지와 미식의 도시, 호찌민.',
    descVi: 'Kiến trúc Đông Dương, ẩm thực đương đại và trải nghiệm thành phố tinh tế.',
    descKr: '세련된 파인다이닝, 헤리티지 건축, 맞춤형 시티 & 골프 여정.',
    ctaVi: 'Khám phá TP. Hồ Chí Minh',
    ctaKr: '호찌민 둘러보기',
    imageSrc: '/assets/home/hero/ho-chi-minh.webp',
    objectPosition: 'center 42%',
    mobileObjectPosition: '68% 42%',
    isLongName: true,
  },
  'phu-quoc': {
    eyebrowVi: 'KIÊN GIANG · VIỆT NAM',
    eyebrowKr: '끼엔장 · 베트남',
    titleVi: 'Đảo ngọc hoàng hôn và những khu nghỉ dưỡng biệt lập.',
    titleKr: '황금빛 석양과 프라이빗 아일랜드, 푸꾸옥.',
    descVi: 'Bãi biển cát trắng, villa hướng biển và lịch trình thư giãn trọn vẹn.',
    descKr: '순백의 해변과 오션뷰 풀빌라에서 누리는 완벽한 프라이빗 휴양.',
    ctaVi: 'Khám phá Phú Quốc',
    ctaKr: '푸꾸옥 둘러보기',
    imageSrc: '/assets/home/hero/phu-quoc.webp',
    objectPosition: 'center 50%',
    mobileObjectPosition: '70% 50%',
    isLongName: false,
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

const HeroBanner = ({ onOpenQuoteModal }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const [visitedIndices, setVisitedIndices] = useState(() => new Set([0, 1]));
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const swiperRef = useRef(null);
  const sectionRef = useRef(null);
  const progressBarRefs = useRef([]);
  const pickerRef = useRef(null);
  const typoTlRef = useRef(null);
  const isVisibleRef = useRef(true);
  const isPausedRef = useRef(false);
  isPausedRef.current = isPaused;

  const navigate = useNavigate();
  const { isKorean, siteMedia = {} } = useLanguage();
  // Preserve Shared Performance Foundation renderer contract hook (GOV-09)
  const heroRenderer = useUniversalRenderer({
    ownerId: 'home-hero-stage',
  });
  const renderingTier = heroRenderer.renderingTier;

  // Build 11 full-bleed cinematic slides: 01 Brand + 10 Vietnam Destinations
  const heroSlides = useMemo(() => {
    const destMap = new Map(VIETNAM_DESTINATIONS.map((d) => [d.id, d]));

    const brandSlide = {
      id: 'brand-identity',
      type: 'brand-banner',
      destId: '',
      nameVi: 'Super EZ Tour',
      nameKr: 'Super EZ Tour',
      eyebrowVi: 'VIỆT NAM · PRIVATE COLLECTION',
      eyebrowKr: '베트남 · 프라이빗 컬렉션',
      headlineVi: 'SUPER EZ TOUR',
      headlineKr: 'SUPER EZ TOUR',
      sloganVi: 'Travel Easy, Travel Your Way.',
      sloganKr: 'Travel Easy, Travel Your Way.',
      subVi: 'Tour riêng 100% · Không ghép đoàn.',
      subKr: '100% 프라이빗 투어 · 단체 합류 없는 우리만의 베트남 여행.',
      ctaVi: 'Khám phá Super EZ Tour',
      ctaKr: 'Super EZ Tour 알아보기',
      image: siteMedia.homepage || BRAND_CONFIG.brandBanner,
      mascot: BRAND_CONFIG.mascot,
      objectPosition: 'center center',
      mobileObjectPosition: 'center center',
      isLongName: false,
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
        headlineKr: dest.nameKr,
        headlineVi: dest.nameVi,
        sloganKr: copy.titleKr || dest.tagline,
        sloganVi: copy.titleVi || dest.taglineVi,
        subKr: copy.descKr || dest.stripDescKr,
        subVi: copy.descVi || dest.stripDescVi,
        ctaKr: copy.ctaKr || `${dest.nameKr} 둘러보기`,
        ctaVi: copy.ctaVi || `Khám phá ${dest.nameVi}`,
        image: siteMedia[`destination:${dest.id}`] || copy.imageSrc || dest.image,
        objectPosition: copy.objectPosition || 'center center',
        mobileObjectPosition: copy.mobileObjectPosition || copy.objectPosition || 'center center',
        isLongName: Boolean(copy.isLongName),
        route: dest.route,
        isAvailable: Boolean(dest.isAvailable),
      };
    }).filter(Boolean);

    return [brandSlide, ...destinationSlides];
  }, [siteMedia]);

  const activeSlide = heroSlides[activeIndex] || heroSlides[0];

  // Release Blink responsive image listeners on unmount
  useEffect(() => {
    const el = sectionRef.current;
    return () => releaseResponsiveImageListeners(el);
  }, []);

  // Selectively preload only the upcoming slide variant (never all 11 at once)
  useEffect(() => {
    if (typeof window === 'undefined' || !heroSlides.length || !renderingTier.allowLookaheadPreload) {
      return;
    }
    const nextIdx = (activeIndex + 1) % heroSlides.length;
    const nextSlide = heroSlides[nextIdx];
    if (nextSlide?.image) {
      const preloader = new window.Image();
      preloader.decoding = 'async';
      preloader.src = selectVariantForViewport(
        nextSlide.image,
        window.innerWidth,
        window.devicePixelRatio || 1
      );
    }
  }, [activeIndex, heroSlides, renderingTier.allowLookaheadPreload]);

  // Listen for reduced motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) {
        swiperRef.current?.autoplay?.stop();
      } else if (!isPausedRef.current && isVisibleRef.current) {
        swiperRef.current?.autoplay?.start();
      }
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Pause autoplay & camera zoom animations when Hero leaves viewport
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const io = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        isVisibleRef.current = visible;
        el.dataset.heroInView = visible ? 'true' : 'false';
        const auto = swiperRef.current?.autoplay;
        if (!auto) return;
        if (visible && !isPausedRef.current && !prefersReducedMotion) {
          if (auto.paused) auto.resume();
          else if (!auto.running) auto.start();
        } else if (!visible && auto.running && !auto.paused) {
          auto.pause();
        }
      },
      { threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [prefersReducedMotion]);

  // Close destination picker drawer on outside click or Escape
  useEffect(() => {
    if (!isPickerOpen) return undefined;
    const onDown = (e) => {
      if (!pickerRef.current?.contains(e.target)) setIsPickerOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setIsPickerOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [isPickerOpen]);

  // GSAP line-masking editorial reveal for active slide
  const playReveal = useCallback(
    (index) => {
      if (prefersReducedMotion || !sectionRef.current) return;
      if (typoTlRef.current) {
        typoTlRef.current.kill();
        typoTlRef.current = null;
      }
      const slideEl = sectionRef.current.querySelector(`.pa2-hero-slide[data-slide-idx="${index}"]`);
      if (!slideEl) return;
      const lines = slideEl.querySelectorAll('.pa2-hero-reveal');
      if (!lines.length) return;

      gsap.set(lines, { yPercent: 110, opacity: 0 });
      typoTlRef.current = gsap.to(lines, {
        yPercent: 0,
        opacity: 1,
        duration: 0.82,
        stagger: 0.08,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    },
    [prefersReducedMotion]
  );

  useEffect(() => {
    playReveal(activeIndex);
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('superez:hero-slide-tone', {
          detail: { tone: activeIndex === 0 ? 'light' : 'dark' },
        })
      );
    }
    return () => {
      if (typoTlRef.current) typoTlRef.current.kill();
    };
  }, [activeIndex, playReveal]);

  useEffect(() => () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(
        new CustomEvent('superez:hero-slide-tone', { detail: { tone: 'dark' } })
      );
    }
  }, []);

  const handleSlideChange = useCallback(
    (swiper) => {
      const real = swiper.realIndex;
      setActiveIndex(real);
      const next = (real + 1) % heroSlides.length;
      const prev = (real - 1 + heroSlides.length) % heroSlides.length;
      setVisitedIndices((old) => {
        const s = new Set(old);
        s.add(real);
        s.add(next);
        s.add(prev);
        return s;
      });
      // Reset progress bar fills cleanly
      progressBarRefs.current.forEach((bar, i) => {
        if (!bar) return;
        bar.style.transform = `scaleX(${i < real ? 1 : 0})`;
      });
    },
    [heroSlides.length]
  );

  const handleSelectSlide = useCallback((idx) => {
    setIsPickerOpen(false);
    if (swiperRef.current) {
      swiperRef.current.slideToLoop(idx);
    }
  }, []);

  const togglePause = useCallback(() => {
    const auto = swiperRef.current?.autoplay;
    setIsPaused((prev) => {
      const next = !prev;
      if (auto) {
        if (next) auto.stop();
        else if (!prefersReducedMotion) auto.start();
      }
      return next;
    });
  }, [prefersReducedMotion]);

  const handleScrollDown = useCallback(() => {
    const target = document.getElementById('product-collection');
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    }
  }, [prefersReducedMotion]);

  const handleCtaClick = useCallback(
    (slide) => {
      if (slide.type === 'brand-banner' && slide.scrollTarget) {
        const target = document.querySelector(slide.scrollTarget);
        if (target) {
          target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth' });
          return;
        }
      }
      if (slide.isAvailable && slide.route) {
        navigate(slide.route);
        return;
      }
      onOpenQuoteModal?.({ source: 'hero-banner', destinationId: slide.destId });
    },
    [navigate, onOpenQuoteModal, prefersReducedMotion]
  );

  const activeName = isKorean ? activeSlide.nameKr : activeSlide.nameVi;

  return (
    <section
      ref={sectionRef}
      className={`pa2-hero hero-banner-section ${activeIndex === 0 ? 'is-brand-active' : ''} ${prefersReducedMotion ? 'is-reduced-motion' : ''}`}
      data-hero-in-view="true"
      aria-label={isKorean ? 'Super EZ Tour 대표 여행지' : 'Điểm đến nổi bật Super EZ Tour'}
    >
      <Swiper
        modules={[EffectFade, Autoplay, Keyboard, A11y]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop={true}
        speed={prefersReducedMotion ? 200 : 950}
        initialSlide={0}
        autoplay={
          prefersReducedMotion
            ? false
            : {
                delay: AUTOPLAY_DELAY_MS,
                disableOnInteraction: false,
                pauseOnMouseEnter: false,
              }
        }
        keyboard={{ enabled: true }}
        a11y={{ enabled: true }}
        onSwiper={(swiper) => {
          swiperRef.current = swiper;
        }}
        onSlideChange={handleSlideChange}
        onAutoplayTimeLeft={(_, __, progress) => {
          if (prefersReducedMotion || isPausedRef.current) return;
          const activeBar = progressBarRefs.current[activeIndex];
          if (activeBar) {
            const fill = Math.min(1, Math.max(0, 1 - progress));
            activeBar.style.transform = `scaleX(${fill})`;
          }
        }}
        className="pa2-hero-swiper"
      >
        {heroSlides.map((slide, idx) => {
          const isBrand = slide.type === 'brand-banner';
          const eyebrow = isKorean ? slide.eyebrowKr : slide.eyebrowVi;
          const headline = isKorean ? slide.headlineKr : slide.headlineVi;
          const slogan = isKorean ? slide.sloganKr : slide.sloganVi;
          const sub = isKorean ? slide.subKr : slide.subVi;
          const ctaText = isKorean ? slide.ctaKr : slide.ctaVi;
          const HeadingTag = idx === 0 ? 'h1' : 'h2';
          const shouldLoadImg = visitedIndices.has(idx) || idx === activeIndex || idx === (activeIndex + 1) % heroSlides.length;

          if (isBrand) {
            return (
              <SwiperSlide
                key={slide.id}
                data-slide-idx={idx}
                className={`pa2-hero-slide is-brand-legacy ${idx === activeIndex ? 'is-active' : ''}`}
              >
                <div className="pa2-brand-legacy-layout">
                  <div className="pa2-brand-legacy-copy">
                    <div className="pa2-hero-mask">
                      <div className="pa2-brand-legacy-pill pa2-hero-reveal">
                        <BrandLogo variant="light" size="sm" />
                      </div>
                    </div>

                    <div className="pa2-hero-mask">
                      <h1 className="pa2-brand-legacy-title pa2-hero-reveal">
                        {headline}
                      </h1>
                    </div>

                    <div className="pa2-hero-mask">
                      <p className="pa2-brand-legacy-slogan pa2-hero-reveal">
                        {slogan}
                      </p>
                    </div>

                    <div className="pa2-hero-mask">
                      <p className="pa2-brand-legacy-sub pa2-hero-reveal">
                        {sub}
                      </p>
                    </div>

                    <div className="pa2-hero-mask pa2-hero-cta-wrap">
                      <button
                        type="button"
                        className="pa2-brand-legacy-cta pa2-hero-reveal"
                        onClick={() => handleCtaClick(slide)}
                      >
                        <span>{ctaText}</span>
                        <ArrowUpRight size={18} strokeWidth={2} aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="pa2-brand-legacy-showcase">
                    <div className="pa2-brand-legacy-frame">
                      <img
                        {...getResponsiveImageProps(slide.image, {
                          preset: 'hero',
                          priority: true,
                        })}
                        loading="eager"
                        alt="Super EZ Tour Brand Identity"
                        className="pa2-brand-legacy-img"
                      />
                    </div>
                    <img
                      src={BRAND_CONFIG.mascotNavbar || slide.mascot}
                      alt={isKorean ? 'Super EZ Tour 마스코트' : 'Linh vật Super EZ Tour'}
                      className="pa2-brand-legacy-mascot"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </div>
              </SwiperSlide>
            );
          }

          return (
            <SwiperSlide
              key={slide.id}
              data-slide-idx={idx}
              className={`pa2-hero-slide is-destination ${idx === activeIndex ? 'is-active' : ''}`}
            >
              {/* Full-bleed Panorama Image with Gentle Camera Zoom */}
              <div
                className="pa2-hero-media"
                style={{
                  '--hero-pos': slide.objectPosition,
                  '--hero-mobile-pos': slide.mobileObjectPosition,
                }}
              >
                {shouldLoadImg && (
                  <img
                    {...getResponsiveImageProps(slide.image, {
                      preset: 'hero',
                      priority: idx === 0 || idx === activeIndex,
                    })}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    alt={`${isKorean ? slide.nameKr : slide.nameVi} — Super EZ Tour`}
                    className="pa2-hero-img"
                  />
                )}
              </div>

              {/* Localized Editorial Scrims (never darkens entire photo) */}
              <div className="pa2-hero-scrim" aria-hidden="true" />

              {/* Left-aligned PA2 V2 Editorial Typography */}
              <div className="pa2-hero-inner">
                <div className="pa2-hero-copy">
                  <div className="pa2-hero-mask">
                    <span className="pa2-hero-eyebrow pa2-hero-reveal">{eyebrow}</span>
                  </div>

                  <div className="pa2-hero-mask">
                    <HeadingTag
                      className={`pa2-hero-title pa2-hero-reveal ${slide.isLongName ? 'is-long-title' : ''}`}
                    >
                      {headline}
                    </HeadingTag>
                  </div>

                  <div className="pa2-hero-mask">
                    <p className={`pa2-hero-slogan pa2-hero-reveal ${isBrand ? 'is-brand-slogan' : ''}`}>
                      {slogan}
                    </p>
                  </div>

                  <div className="pa2-hero-mask">
                    <p className="pa2-hero-desc pa2-hero-reveal">{sub}</p>
                  </div>

                  <div className="pa2-hero-mask pa2-hero-cta-wrap">
                    {!isBrand && slide.isAvailable && slide.route ? (
                      <Link
                        to={slide.route}
                        className="pa2-hero-cta pa2-hero-reveal"
                      >
                        <span>{ctaText}</span>
                        <ArrowUpRight size={19} strokeWidth={1.65} aria-hidden="true" />
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className="pa2-hero-cta pa2-hero-reveal"
                        onClick={() => handleCtaClick(slide)}
                      >
                        <span>{ctaText}</span>
                        <ArrowUpRight size={19} strokeWidth={1.65} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </SwiperSlide>
          );
        })}
      </Swiper>

      {/* Integrated Signature Hero Navigation (PA2 V2) */}
      <div className="pa2-hero-bottom">
        <div className="pa2-hero-bottom-inner">
          {/* Left: Scroll Indicator */}
          <button
            type="button"
            className="pa2-hero-scroll-btn"
            onClick={handleScrollDown}
            aria-label={isKorean ? '아래로 스크롤하여 탐색' : 'Cuộn xuống để khám phá'}
          >
            <span className="pa2-hero-round" aria-hidden="true">
              <ArrowDown size={16} strokeWidth={1.6} />
            </span>
            <span className="pa2-hero-scroll-label">
              {isKorean ? '스크롤하여 탐색' : 'Cuộn để khám phá'}
            </span>
          </button>

          {/* Center: 11-Slide Champagne Gold Timeline + Expandable Destination Picker */}
          <div className="pa2-hero-timeline-area" ref={pickerRef}>
            <div className="pa2-hero-timeline-top">
              <button
                type="button"
                className="pa2-hero-active-trigger"
                aria-expanded={isPickerOpen}
                aria-controls="pa2-hero-dest-picker"
                onClick={() => setIsPickerOpen((prev) => !prev)}
              >
                <Compass size={14} strokeWidth={1.7} aria-hidden="true" />
                <span>{activeName}</span>
              </button>
            </div>

            <div
              className="pa2-hero-timeline"
              role="tablist"
              aria-label={isKorean ? '11개 슬라이드 바로가기' : 'Chọn nhanh 11 slide'}
            >
              {heroSlides.map((slide, idx) => {
                const isActive = idx === activeIndex;
                const label = isKorean ? slide.nameKr : slide.nameVi;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${String(idx + 1).padStart(2, '0')} · ${label}`}
                    title={label}
                    className={`pa2-hero-segment ${isActive ? 'is-active' : ''} ${idx < activeIndex ? 'is-past' : ''}`}
                    onClick={() => handleSelectSlide(idx)}
                  >
                    <span
                      ref={(el) => {
                        progressBarRefs.current[idx] = el;
                      }}
                      className="pa2-hero-segment-fill"
                      style={{ transform: `scaleX(${idx < activeIndex ? 1 : 0})` }}
                    />
                  </button>
                );
              })}
            </div>

            {isPickerOpen && (
              <div
                id="pa2-hero-dest-picker"
                className="pa2-hero-picker"
                role="dialog"
                aria-label={isKorean ? '여행지 슬라이드 선택' : 'Chọn điểm đến'}
              >
                <div className="pa2-hero-picker-head">
                  <span>{isKorean ? '전체 11개 하이라이트' : 'Tất cả 11 điểm nổi bật'}</span>
                  <button
                    type="button"
                    onClick={() => setIsPickerOpen(false)}
                    aria-label={isKorean ? '닫기' : 'Đóng'}
                  >
                    <X size={15} strokeWidth={1.7} />
                  </button>
                </div>
                <div className="pa2-hero-picker-grid">
                  {heroSlides.map((slide, idx) => {
                    const isActive = idx === activeIndex;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        className={isActive ? 'is-active' : ''}
                        onClick={() => handleSelectSlide(idx)}
                      >
                        <em>{String(idx + 1).padStart(2, '0')}</em>
                        <span>{isKorean ? slide.nameKr : slide.nameVi}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Right: Counter 01 / 11 + Pause/Play + Prev/Next */}
          <div className="pa2-hero-controls">
            <div className="pa2-hero-counter" aria-live="polite">
              <strong>{String(activeIndex + 1).padStart(2, '0')}</strong>
              <span>/</span>
              <span>{String(heroSlides.length).padStart(2, '0')}</span>
            </div>

            <button
              type="button"
              className="pa2-hero-round pa2-hero-ctrl-btn"
              onClick={togglePause}
              aria-label={
                isPaused
                  ? isKorean ? '자동 슬라이드 재생' : 'Tiếp tục tự động chuyển'
                  : isKorean ? '자동 슬라이드 일시정지' : 'Tạm dừng tự động chuyển'
              }
            >
              {isPaused ? <Play size={14} strokeWidth={1.8} /> : <Pause size={14} strokeWidth={1.8} />}
            </button>

            <button
              type="button"
              className="pa2-hero-round pa2-hero-ctrl-btn"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label={isKorean ? '이전 슬라이드' : 'Slide trước'}
            >
              <ChevronLeft size={16} strokeWidth={1.7} />
            </button>

            <button
              type="button"
              className="pa2-hero-round pa2-hero-ctrl-btn"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label={isKorean ? '다음 슬라이드' : 'Slide tiếp theo'}
            >
              <ChevronRight size={16} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroBanner;
