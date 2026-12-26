import React, { useState, useRef, useEffect, useCallback, useMemo, Suspense } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Autoplay, Keyboard, A11y } from 'swiper/modules';
import { Link, useNavigate } from 'react-router-dom';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';
import { useLanguage } from '../../../../context/LanguageContext';
import { BRAND_CONFIG } from '../../../../constants/brand.config';
import { VIETNAM_DESTINATIONS } from '../../../../data/vietnamDestinations';
import BrandLogo from '../../../../components/common/BrandLogo/BrandLogo';
import {
  RENDERER_KINDS,
  bindScrollDrivenParallax,
  lazyWithRetry,
  useUniversalRenderer,
  getResponsiveImageProps,
  selectVariantForViewport,
  releaseResponsiveImageListeners,
} from '../../../../core/performance';
import { useMagnetic } from './useMagnetic';
import './HeroBanner.css';

const HeroWebGLStage = lazyWithRetry(() => import('./HeroWebGLStage'));
const HeroCanvas2DStage = lazyWithRetry(() => import('./HeroCanvas2DStage'));

/**
 * Editorial KO/VI copy for the 10 Vietnam Destination hero slides.
 * Preserved 100% verbatim from approved Hero Banner V2.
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
    mobileObjectPosition: '62% 46%',
    overlayStrength: 0.56,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    objectPosition: 'center 42%',
    mobileObjectPosition: '58% 42%',
    overlayStrength: 0.46,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    imageSrc: '/assets/home/hero/ha-long.webp',
    objectPosition: 'center 46%',
    mobileObjectPosition: '58% 48%',
    overlayStrength: 0.50,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    imageSrc: '/assets/home/hero/sa-pa.webp',
    objectPosition: 'center 48%',
    mobileObjectPosition: '56% 50%',
    overlayStrength: 0.50,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    objectPosition: 'center 48%',
    mobileObjectPosition: '58% 50%',
    overlayStrength: 0.46,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    imageSrc: '/assets/home/hero/hue.webp',
    objectPosition: 'center 44%',
    mobileObjectPosition: '60% 44%',
    overlayStrength: 0.50,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    imageSrc: '/assets/home/hero/nha-trang.webp',
    objectPosition: 'center 48%',
    mobileObjectPosition: '58% 50%',
    overlayStrength: 0.56,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    imageSrc: '/assets/home/hero/da-lat.webp',
    objectPosition: 'center 46%',
    mobileObjectPosition: '60% 46%',
    overlayStrength: 0.46,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    imageSrc: '/assets/home/hero/ho-chi-minh.webp',
    objectPosition: 'center 44%',
    mobileObjectPosition: '62% 44%',
    overlayStrength: 0.55,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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
    imageSrc: '/assets/home/hero/phu-quoc.webp',
    objectPosition: 'center 50%',
    mobileObjectPosition: '58% 50%',
    overlayStrength: 0.56,
    overlayDirection: '90deg',
    overlayColor: '12, 30, 48',
    brightness: 1,
    saturation: 1.02,
    contrast: 1,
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

/** H04 — Magnetic Primary CTA Wrapper (Link or Button) */
function MagneticHeroCta({ to, onClick, label, disabled }) {
  const magneticRef = useMagnetic({ strength: 0.24, maxOffset: 8, disabled });
  const content = (
    <>
      <span className="cta-light-sweep" aria-hidden="true" />
      <span className="cta-label-text">{label}</span>
      <ArrowRight size={15} className="slide-cta-arrow" aria-hidden="true" />
    </>
  );

  if (to) {
    return (
      <Link
        ref={magneticRef}
        to={to}
        className="slide-primary-cta"
        onClick={(e) => e.stopPropagation()}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={magneticRef}
      type="button"
      className="slide-primary-cta"
      onClick={onClick}
    >
      {content}
    </button>
  );
}

const HeroBanner = ({ onOpenQuoteModal }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isHeroVisible, setIsHeroVisible] = useState(true);
  const [webglActive, setWebglActive] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() => {
    if (typeof window !== 'undefined' && window.matchMedia) {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  const swiperRef = useRef(null);
  const sectionRef = useRef(null);
  const progressFillRef = useRef(null);
  const quickNavRef = useRef(null);
  const quickIndicatorRef = useRef(null);
  const quickPillRefs = useRef([]);
  const mouseRef = useRef({ x: 0, y: 0 });
  const prevIndexRef = useRef(0);
  const typoTlRef = useRef(null);
  const isVisibleRef = useRef(true);
  const isTabActiveRef = useRef(true);

  const prevBtnRef = useMagnetic({ strength: 0.3, maxOffset: 6, disabled: prefersReducedMotion });
  const nextBtnRef = useMagnetic({ strength: 0.3, maxOffset: 6, disabled: prefersReducedMotion });

  const navigate = useNavigate();
  const { t, isKorean, siteMedia={} } = useLanguage();
  const heroRenderer = useUniversalRenderer({
    ownerId: 'home-hero-stage',
  });
  const renderingTier = heroRenderer.renderingTier;

  // Build 11 slides: 01 Brand Banner + 10 Vietnam Destinations
  const heroSlides = useMemo(() => {
    const destMap = new Map(VIETNAM_DESTINATIONS.map((d) => [d.id, d]));

    const brandSlide = {
      id: 'brand-identity',
      type: 'brand-banner',
      destId: '',
      nameKr: 'SUPER EZ TOUR',
      nameVi: 'SUPER EZ TOUR',
      image: siteMedia.homepage || BRAND_CONFIG.brandBanner,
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
        image: siteMedia['destination:'+dest.id] || copy.imageSrc || upgradeHeroImageUrl(dest.image),
        objectPosition: copy.objectPosition || dest.objectPosition || 'center center',
        mobileObjectPosition: copy.mobileObjectPosition || copy.objectPosition || 'center center',
        overlayStrength: copy.overlayStrength ?? 0.52,
        overlayDirection: copy.overlayDirection || '90deg',
        overlayColor: copy.overlayColor || '12, 30, 48',
        brightness: copy.brightness ?? 1,
        saturation: copy.saturation ?? 1.02,
        contrast: copy.contrast ?? 1,
        route: dest.route,
        isAvailable: Boolean(dest.isAvailable),
      };
    }).filter(Boolean);

    return [brandSlide, ...destinationSlides];
  }, [siteMedia]);

  const destinationQuickItems = useMemo(
    () => heroSlides.slice(1).map((slide, idx) => ({ slide, slideIndex: idx + 1 })),
    [heroSlides]
  );

  const activeSlide = heroSlides[activeIndex] || heroSlides[0];

  // B06: Selectively preload only the upcoming destination slide (viewport-sized variant; skips saveData/slow nets)
  useEffect(() => {
    if (typeof window === 'undefined' || !heroSlides.length || !renderingTier.allowLookaheadPreload) {
      return;
    }
    const nextSlide = heroSlides[(activeIndex + 1) % heroSlides.length];
    if (nextSlide?.type === 'destination' && nextSlide.image) {
      const preloader = new window.Image();
      preloader.decoding = 'async';
      preloader.src = selectVariantForViewport(
        nextSlide.image,
        window.innerWidth,
        window.devicePixelRatio || 1
      );
    }
  }, [activeIndex, heroSlides, renderingTier.allowLookaheadPreload]);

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

  // Reduced-motion listener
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

  // Tab visibility pause/resume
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

  // Viewport visibility pause/resume (for both autoplay & WebGL renderer)
  useEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof IntersectionObserver === 'undefined') return undefined;

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
        setIsHeroVisible(entry.isIntersecting);
        if (entry.isIntersecting) {
          resumeAutoplay();
        } else {
          pauseAutoplay();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(sectionEl);
    return () => observer.disconnect();
  }, [pauseAutoplay, resumeAutoplay]);

  // H01 / EF-11 — Universal Multi-Plane Parallax (Mouse, Pen, Touch & Scroll-Driven)
  const applyBrandParallax = useCallback((nx, ny) => {
    mouseRef.current = { x: nx, y: ny };
    if (activeIndex === 0 && sectionRef.current) {
      const artwork = sectionRef.current.querySelector('.swiper-slide-active .brand-artwork-frame');
      const mascot = sectionRef.current.querySelector('.swiper-slide-active .brand-slide-mascot');
      if (artwork) {
        gsap.to(artwork, {
          x: nx * -8,
          y: ny * -5,
          rotateY: nx * 2.5,
          rotateX: ny * -2,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
      if (mascot) {
        gsap.to(mascot, {
          x: nx * 16,
          y: ny * 10,
          rotate: nx * 3,
          duration: 0.45,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      }
    }
  }, [activeIndex]);

  const handleCarouselPointerMove = useCallback((event) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width - 0.5) * 2));
    const ny = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height - 0.5) * 2));
    applyBrandParallax(nx, ny);
  }, [applyBrandParallax, prefersReducedMotion]);

  const handleCarouselPointerLeave = useCallback(() => {
    mouseRef.current = { x: 0, y: 0 };
    if (sectionRef.current) {
      const targets = sectionRef.current.querySelectorAll('.brand-artwork-frame, .brand-slide-mascot');
      if (targets.length) {
        gsap.to(targets, {
          x: 0,
          y: 0,
          rotate: 0,
          rotateX: 0,
          rotateY: 0,
          duration: 0.7,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      }
    }
  }, []);

  // Scroll-driven depth parallax for Touch & Keyboard users (zero offscreen rAF, settles automatically)
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;
    return bindScrollDrivenParallax({
      targetEl: sectionRef.current,
      disabled: prefersReducedMotion,
      onUpdate: ({ nx, ny }) => applyBrandParallax(nx * 0.75, ny * 0.75),
      onSettle: handleCarouselPointerLeave,
      settleDelayMs: 320,
    });
  }, [prefersReducedMotion, applyBrandParallax, handleCarouselPointerLeave]);

  // H03 — Choreographed GSAP Cinematic Typography Timeline on every slide change
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    typoTlRef.current?.kill();

    const frameId = window.requestAnimationFrame(() => {
      if (!sectionRef.current) return;
      const activeEl = sectionRef.current.querySelector('.hero-stage-slide.swiper-slide-active');
      if (!activeEl) return;

      // Reset non-active slides cleanly
      const inactiveItems = sectionRef.current.querySelectorAll(
        '.hero-stage-slide:not(.swiper-slide-active) .hero-anim-line, .hero-stage-slide:not(.swiper-slide-active) .hero-anim-cta'
      );
      if (inactiveItems.length) {
        gsap.set(inactiveItems, { opacity: 0, yPercent: 105, y: 0, skewY: 0 });
      }

      const eyebrow = activeEl.querySelector('.hero-anim-eyebrow');
      const title = activeEl.querySelector('.hero-anim-title');
      const desc = activeEl.querySelector('.hero-anim-desc');
      const cta = activeEl.querySelector('.hero-anim-cta');

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      if (eyebrow) {
        tl.fromTo(
          eyebrow,
          { yPercent: 115, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.48, clearProps: 'transform' },
          0.08
        );
      }
      if (title) {
        tl.fromTo(
          title,
          { yPercent: 112, skewY: 1.8, opacity: 0 },
          { yPercent: 0, skewY: 0, opacity: 1, duration: 0.64, clearProps: 'transform' },
          0.16
        );
      }
      if (desc) {
        tl.fromTo(
          desc,
          { yPercent: 108, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.52, clearProps: 'transform' },
          0.26
        );
      }
      if (cta) {
        tl.fromTo(
          cta,
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.46, clearProps: 'transform' },
          0.35
        );
      }

      typoTlRef.current = tl;
    });

    return () => {
      window.cancelAnimationFrame(frameId);
      typoTlRef.current?.kill();
    };
  }, [activeIndex, prefersReducedMotion]);

  // H05 — Fluid Sliding Active Pill Indicator
  const positionQuickIndicator = useCallback((instant = false) => {
    const indicator = quickIndicatorRef.current;
    const pill = quickPillRefs.current[activeIndex];
    if (!indicator || !pill) return;

    const targetBg = activeIndex === 0 ? '#E77936' : '#173C62';
    const x = pill.offsetLeft;
    const width = pill.offsetWidth;
    const height = pill.offsetHeight;

    if (instant || prefersReducedMotion) {
      gsap.set(indicator, { x, width, height, backgroundColor: targetBg, opacity: 1 });
    } else {
      gsap.to(indicator, {
        x,
        width,
        height,
        backgroundColor: targetBg,
        opacity: 1,
        duration: 0.42,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
  }, [activeIndex, prefersReducedMotion]);

  useEffect(() => {
    positionQuickIndicator(false);
    const onResize = () => positionQuickIndicator(true);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [positionQuickIndicator, isKorean]);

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
    if (slideIndex !== activeIndex) {
      setDirection(slideIndex > activeIndex ? 1 : -1);
    }
    if (typeof swiperRef.current.slideToLoop === 'function') {
      swiperRef.current.slideToLoop(slideIndex);
    } else {
      swiperRef.current.slideTo(slideIndex);
    }
  };

  const handleSlideChange = (swiper) => {
    const nextIdx = swiper.realIndex;
    const prevIdx = prevIndexRef.current;
    const total = heroSlides.length;

    if (nextIdx !== prevIdx) {
      const forwardDist = (nextIdx - prevIdx + total) % total;
      const backwardDist = (prevIdx - nextIdx + total) % total;
      setDirection(forwardDist <= backwardDist ? 1 : -1);
      prevIndexRef.current = nextIdx;
    }

    setActiveIndex(nextIdx);
    if (progressFillRef.current) {
      progressFillRef.current.style.transform = 'scaleX(0)';
    }
  };

  // Strict SPA unmount cleanup: destroy Swiper & release Blink responsive-image listeners
  useEffect(() => {
    const sectionEl = sectionRef.current;
    return () => {
      releaseResponsiveImageListeners(sectionEl);
      const sw = swiperRef.current;
      if (sw) {
        try {
          if (sw.resize && typeof sw.resize.removeObserver === 'function') {
            sw.resize.removeObserver();
          }
          if (!sw.destroyed && typeof sw.destroy === 'function') {
            sw.destroy(true, true);
          }
        } catch {
          // Ignore Swiper teardown errors
        }
      }
      swiperRef.current = null;
      quickPillRefs.current = [];
      typoTlRef.current?.kill?.();
      typoTlRef.current = null;
    };
  }, []);

  const showUniversalHeroStage = !prefersReducedMotion && activeIndex > 0;
  const useHeroWebGL =
    showUniversalHeroStage && heroRenderer.rendererKind === RENDERER_KINDS.WEBGL;
  const useHeroCanvas2D =
    showUniversalHeroStage && heroRenderer.rendererKind === RENDERER_KINDS.CANVAS_2D;

  useEffect(() => {
    if (!showUniversalHeroStage) {
      setWebglActive(false);
    }
  }, [showUniversalHeroStage]);

  return (
    <section
      ref={sectionRef}
      className="hero-banner-section"
      aria-label={isKorean ? '베트남 시그니처 여행지 배너' : 'Hero Banner Super EZ Tour'}
    >
      {/* Center-Stage Carousel Wrapper with Mouse Depth Parallax */}
      <div
        className="hero-carousel-wrapper"
        onPointerDown={handleCarouselPointerMove}
        onPointerMove={handleCarouselPointerMove}
        onPointerUp={handleCarouselPointerLeave}
        onPointerCancel={handleCarouselPointerLeave}
        onPointerLeave={handleCarouselPointerLeave}
      >
        {/* H01 + H02 Universal Renderer Stage — strictly ONE renderer (WebGL or zero-Three.js Canvas 2D) */}
        {useHeroWebGL && (
          <Suspense fallback={null}>
            <HeroWebGLStage
              slides={heroSlides}
              activeIndex={activeIndex}
              direction={direction}
              mouseRef={mouseRef}
              isHeroVisible={isHeroVisible}
              prefersReducedMotion={prefersReducedMotion}
              savedProgressRef={heroRenderer.savedProgressRef}
              onReadyChange={setWebglActive}
              onFailover={heroRenderer.reportFailover}
              onRestored={heroRenderer.reportRestored}
            />
          </Suspense>
        )}
        {useHeroCanvas2D && (
          <Suspense fallback={null}>
            <HeroCanvas2DStage
              slides={heroSlides}
              activeIndex={activeIndex}
              direction={direction}
              mouseRef={mouseRef}
              isHeroVisible={isHeroVisible}
              prefersReducedMotion={prefersReducedMotion}
              savedProgressRef={heroRenderer.savedProgressRef}
              onReadyChange={setWebglActive}
            />
          </Suspense>
        )}

        <Swiper
          modules={[Navigation, Autoplay, Keyboard, A11y]}
          resizeObserver={false}
          observer={false}
          observeParents={false}
          centeredSlides={true}
          loop={true}
          loopAdditionalSlides={2}
          speed={prefersReducedMotion ? 260 : 750}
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
            prevIndexRef.current = swiper.realIndex;
            setActiveIndex(swiper.realIndex);
          }}
          onSlideChange={handleSlideChange}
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
                      <div className="hero-mask-clip">
                        <div className="brand-slide-identity hero-anim-line hero-anim-eyebrow">
                          <BrandLogo size="sm" />
                        </div>
                      </div>

                      <div className="hero-mask-clip">
                        <h1 className="brand-slide-headline hero-anim-line hero-anim-title">
                          <span className="brand-slide-name">SUPER EZ TOUR</span>
                          <span className="brand-slide-slogan">Travel Easy, Travel Your Way.</span>
                        </h1>
                      </div>

                      <div className="hero-mask-clip">
                        <p className="brand-slide-sub hero-anim-line hero-anim-desc">
                          {isKorean
                            ? '100% 프라이빗 투어 · 단체 합류 없는 우리만의 베트남 여행.'
                            : 'Tour riêng 100% · Không ghép đoàn.'}
                        </p>
                      </div>

                      <div className="slide-cta-row hero-anim-cta">
                        <MagneticHeroCta
                          label={isKorean ? 'Super EZ Tour 알아보기' : 'Khám phá Super EZ Tour'}
                          disabled={prefersReducedMotion}
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCtaClick(slide);
                          }}
                        />
                      </div>
                    </div>

                    {/* Right: Official Brand Identity Showcase + Mascot (Multi-plane Parallax) */}
                    <div className="brand-slide-showcase">
                      <div className="brand-artwork-frame">
                        <img
                          {...getResponsiveImageProps(slide.image, {
                            preset: 'hero',
                            sizes: typeof window !== 'undefined' && window.innerWidth <= 767 ? '92vw' : '52vw',
                            priority: true,
                          })}
                          alt="Super EZ Tour Brand Identity"
                          className="brand-artwork-img"
                        />
                      </div>
                      <img
                        src={BRAND_CONFIG.mascotNavbar || slide.mascot}
                        alt={isKorean ? 'Super EZ Tour 마스코트' : 'Linh vật Super EZ Tour'}
                        className="brand-slide-mascot"
                        loading="eager"
                        decoding="async"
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

            const totalSlides = heroSlides.length;
            const prevIdx = (activeIndex - 1 + totalSlides) % totalSlides;
            const nextIdx = (activeIndex + 1) % totalSlides;
            const shouldMountSlideImg = idx === activeIndex || idx === nextIdx || (activeIndex > 0 && idx === prevIdx);

            return (
              <SwiperSlide
                key={slide.id}
                className={`hero-stage-slide is-destination${webglActive && activeIndex === idx ? ' is-webgl-backed' : ''}`}
              >
                <div
                  className="slide-media-wrap"
                  style={{
                    '--hero-pos': slide.objectPosition,
                    '--hero-mobile-pos': slide.mobileObjectPosition,
                    '--hero-overlay-color': slide.overlayColor,
                    '--hero-overlay-strength': slide.overlayStrength,
                    '--hero-overlay-dir': slide.overlayDirection,
                    '--hero-brightness': slide.brightness,
                    '--hero-contrast': slide.contrast,
                    '--hero-saturation': slide.saturation,
                  }}
                >
                  {shouldMountSlideImg && (
                    <img
                      {...getResponsiveImageProps(slide.image, {
                        preset: 'hero',
                        priority: idx === activeIndex,
                      })}
                      loading="eager"
                      alt={`${isKorean ? slide.nameKr : slide.nameVi} - Super EZ Tour`}
                      className="slide-img"
                    />
                  )}
                  {/* Localized gradient only behind editorial text area */}
                  <div className="slide-text-scrim" aria-hidden="true" />
                </div>

                <div className="slide-editorial-content">
                  <div className="hero-mask-clip">
                    <span className="slide-eyebrow hero-anim-line hero-anim-eyebrow">
                      {eyebrow}
                    </span>
                  </div>

                  <div className="hero-mask-clip">
                    <h2 className="slide-title hero-anim-line hero-anim-title">{title}</h2>
                  </div>

                  <div className="hero-mask-clip">
                    <p className="slide-desc hero-anim-line hero-anim-desc">{desc}</p>
                  </div>

                  <div className="slide-cta-row hero-anim-cta">
                    {slide.isAvailable && slide.route ? (
                      <MagneticHeroCta
                        to={slide.route}
                        label={ctaText}
                        disabled={prefersReducedMotion}
                      />
                    ) : (
                      <MagneticHeroCta
                        label={ctaText}
                        disabled={prefersReducedMotion}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleCtaClick(slide);
                        }}
                      />
                    )}
                  </div>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      </div>

      {/* H05 — Fluid Carousel Navigation & 10-Destination Quick-Select Bar */}
      <div className="hero-carousel-controls">
        <div className="hero-controls-container">
          {/* Row 1: Rolling Counter, Animated Active Name, Progress Bar, Magnetic Prev / Next */}
          <div className="hero-controls-top">
            <div className="hero-controls-left">
              <div className="hero-slide-counter" aria-live="polite">
                <span className="counter-roll-viewport">
                  <span
                    className="counter-roll-track"
                    style={{ transform: `translateY(-${activeIndex * 1.35}em)` }}
                  >
                    {heroSlides.map((s, i) => (
                      <span key={s.id} className="counter-current">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                    ))}
                  </span>
                </span>
                <span className="counter-divider">/</span>
                <span className="counter-total">
                  {String(heroSlides.length).padStart(2, '0')}
                </span>
              </div>

              <span key={activeSlide.id} className="hero-active-dest-name is-animated">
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
                  ref={prevBtnRef}
                  type="button"
                  className="hero-control-btn prev"
                  aria-label={t('common.prevSlide', isKorean ? '이전 슬라이드' : 'Slide trước')}
                >
                  <ChevronLeft size={18} aria-hidden="true" />
                </button>
                <button
                  ref={nextBtnRef}
                  type="button"
                  className="hero-control-btn next"
                  aria-label={t('common.nextSlide', isKorean ? '다음 슬라이드' : 'Slide tiếp theo')}
                >
                  <ChevronRight size={18} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* Row 2: Compact 10-Destination Quick-Select Bar with Sliding Active Pill */}
          <nav
            ref={quickNavRef}
            className="hero-quick-destinations"
            aria-label={isKorean ? '베트남 10대 여행지 바로가기' : 'Chọn nhanh 10 điểm đến Việt Nam'}
          >
            <span
              ref={quickIndicatorRef}
              className="hero-quick-indicator"
              aria-hidden="true"
            />
            <button
              ref={(el) => { quickPillRefs.current[0] = el; }}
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
                  ref={(el) => { quickPillRefs.current[slideIndex] = el; }}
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
