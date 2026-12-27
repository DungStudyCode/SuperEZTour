import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { BRAND_CONFIG, companyInfo } from '../../../../constants/brand.config';
import { useLanguage } from '../../../../context/LanguageContext';
import {
  computeOptimalCanvasSize,
  createManagedRafLoop,
  getResponsiveCinematicProfile,
  useRenderingTier,
} from '../../../../core/performance';
import './SharedSignatureBrandEnding.css';

gsap.registerPlugin(ScrollTrigger);

const COPY = Object.freeze({
  ko: {
    ariaLabel: 'Super EZ Tour 브랜드 시그니처 엔딩',
    mascotAlt: 'Super EZ Tour 공식 마스코트',
    slogan: '100% 단독 투어 · 다른 팀과 합류 없이',
    privacyLabel: '개인정보처리방침',
    termsLabel: '이용약관',
    contactHotlinePrefix: '고객센터',
    legalBarAria: 'Super EZ Tour 법적 고지 및 연락처',
    closeModal: '닫기',
    privacyModal: {
      title: '개인정보처리방침 안내',
      paragraphs: [
        'Super EZ Tour는 1:1 프라이빗 여행 상담, 맞춤 일정 제안 및 예약 진행을 위해 필요한 최소한의 개인정보만을 수집·이용합니다.',
        '수집된 정보는 상담 및 여행 서비스 제공 목적 외에는 사용되지 않으며, 관련 법령에 따라 안전하게 보호됩니다.',
        '개인정보 열람·정정·삭제 요청은 공식 고객센터 또는 이메일을 통해 언제든지 접수하실 수 있습니다.',
      ],
    },
    termsModal: {
      title: '이용약관 안내',
      paragraphs: [
        '본 웹사이트는 Super EZ Tour가 운영하는 베트남 프라이빗 여행 안내 및 상담 플랫폼입니다.',
        '모든 일정, 숙소 및 체험 구성은 고객 요청과 현지 운영 상황에 따라 전담 컨시어지의 최종 확정을 거쳐 제공됩니다.',
        '웹사이트 내 브랜드 자산, 디자인 및 콘텐츠에 대한 권리는 Super EZ Tour에 귀속됩니다.',
      ],
    },
  },
  vi: {
    ariaLabel: 'Màn kết thương hiệu Super EZ Tour',
    mascotAlt: 'Biểu tượng chính thức Super EZ Tour',
    slogan: 'Tour riêng 100% · Không ghép đoàn.',
    privacyLabel: 'Chính sách bảo mật',
    termsLabel: 'Điều khoản sử dụng',
    contactHotlinePrefix: 'Hotline',
    legalBarAria: 'Thông tin pháp lý và liên hệ chính thức Super EZ Tour',
    closeModal: 'Đóng',
    privacyModal: {
      title: 'Chính sách bảo mật',
      paragraphs: [
        'Super EZ Tour chỉ thu thập những thông tin tối thiểu cần thiết để tư vấn hành trình riêng 1:1, gửi phương án dịch vụ và hỗ trợ khách hàng trong suốt chuyến đi.',
        'Mọi dữ liệu cá nhân được bảo mật và không chia sẻ cho bên thứ ba ngoài phạm vi vận hành dịch vụ du lịch đã thống nhất với khách hàng.',
        'Quý khách có thể liên hệ trực tiếp qua hotline hoặc email chính thức của Super EZ Tour để yêu cầu cập nhật hoặc xóa thông tin cá nhân.',
      ],
    },
    termsModal: {
      title: 'Điều khoản sử dụng',
      paragraphs: [
        'Website này là nền tảng giới thiệu điểm đến và dịch vụ du lịch riêng do Super EZ Tour vận hành.',
        'Thông tin hành trình, lưu trú và trải nghiệm được chuyên viên Super EZ Tour xác nhận chi tiết theo nhu cầu thực tế của từng đoàn khách.',
        'Toàn bộ nhận diện thương hiệu, hình ảnh và nội dung thuộc quyền quản lý của Super EZ Tour.',
      ],
    },
  },
});

function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Super EZ Tour — WEB-UX-16 · Shared Signature Brand Ending
 *
 * Single unified brand finale shared identically across all 10 Vietnam Destination Discovery pages.
 * Strictly focused on SUPER EZ TOUR brand recognition:
 * - Official Super EZ Tour Mascot (BRAND_CONFIG.mascot, zero asset duplication)
 * - Monumental SUPER EZ TOUR wordmark with Brand Orange EZ + light sweep
 * - Midnight Navy canvas + Champagne Gold converging light rays, sculptural globe & orbital lines
 * - Scroll-driven GSAP ScrollTrigger choreography (0–100% reversible, ~165vh desktop pin)
 * - Minimalist single-line official legal/contact bar at the bottom edge (replaces traditional Footer)
 */
const SharedSignatureBrandEnding = ({ id = 'final-cta' }) => {
  const { isKorean } = useLanguage();
  const renderingTier = useRenderingTier();
  const lang = isKorean ? 'ko' : 'vi';
  const copy = COPY[lang];

  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const triggerBtnRef = useRef(null);
  const [activePolicy, setActivePolicy] = useState(null); // 'privacy' | 'terms' | null
  const [isInView, setIsInView] = useState(false);
  const [usePqMobileMascot, setUsePqMobileMascot] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.dataset.pqMobileExperience === 'true'
  );

  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    const sync = () => {
      setUsePqMobileMascot(document.documentElement.dataset.pqMobileExperience === 'true');
    };
    sync();
    const obs = new MutationObserver(sync);
    obs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-pq-mobile-experience'],
    });
    return () => obs.disconnect();
  }, []);

  const currentYear = new Date().getFullYear();

  const officialHotline =
    (companyInfo.contact?.isVerified && companyInfo.contact.hotline) ||
    BRAND_CONFIG.contact?.hotline ||
    null;
  const officialEmail =
    (companyInfo.contact?.isVerified && companyInfo.contact.email) ||
    BRAND_CONFIG.contact?.email ||
    null;

  const hasVerifiedLegal = Boolean(
    companyInfo.legal?.isVerified &&
      (companyInfo.legal.legalName ||
        companyInfo.legal.registrationNumber ||
        companyInfo.legal.travelLicense ||
        companyInfo.legal.headquarters)
  );

  const openPolicyModal = useCallback((type, event) => {
    triggerBtnRef.current = event?.currentTarget || null;
    setActivePolicy(type);
  }, []);

  const closePolicyModal = useCallback(() => {
    setActivePolicy(null);
    const trigger = triggerBtnRef.current;
    if (trigger && trigger.isConnected && typeof trigger.focus === 'function') {
      window.requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  // Keyboard Escape handler when privacy/terms dialog is open
  useEffect(() => {
    if (!activePolicy) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closePolicyModal();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePolicy, closePolicyModal]);

  // Track viewport visibility so ambient canvas & CSS idle micro-animations pause when offscreen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setIsInView(true);
      return undefined;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        setIsInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '160px 0px', threshold: 0.01 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Ambient subtle starlight & champagne dust canvas (managed rAF: 0 offscreen/hidden wakeups, adaptive FPS & particle density)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (
      !canvas ||
      !isInView ||
      renderingTier.reducedMotion ||
      !renderingTier.canUseAtmosphericCanvas ||
      isReducedMotionPreferred()
    ) {
      return undefined;
    }

    const ctx2d = canvas.getContext('2d');
    if (!ctx2d) return undefined;

    let width = 0;
    let height = 0;
    const count = Math.max(12, Math.round(34 * (renderingTier.particleDensity || 1)));

    const particles = Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * Math.PI * 2 + (i % 5) * 0.27,
      radiusFactor: 0.16 + ((i * 37) % 100) / 145,
      size: 0.9 + (i % 3) * 0.55,
      speed: (0.00018 + (i % 4) * 0.00008) * (i % 2 === 0 ? 1 : -1),
      phase: i * 0.73,
      warm: i % 3 !== 0,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const sized = computeOptimalCanvasSize(width, height, {
        maxDpr: renderingTier.maxDpr || 1.25,
        maxPixels: 2_200_000,
        maxSide: 2560,
        minWidth: 1,
        minHeight: 1,
      });
      canvas.width = sized.width;
      canvas.height = sized.height;
      ctx2d.setTransform(sized.width / width, 0, 0, sized.height / height, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    let startTs = 0;
    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      getFpsLimit: () => renderingTier.canvasTargetFps || 60,
      onFrame: (ts) => {
        if (!startTs) startTs = ts;
        const elapsed = ts - startTs;
        ctx2d.clearRect(0, 0, width, height);

        const cx = width * 0.5;
        const cy = height * 0.44;
        const maxR = Math.min(width, height) * 0.62;

        for (const p of particles) {
          const theta = p.angle + elapsed * p.speed;
          const rx = maxR * p.radiusFactor * 1.18;
          const ry = maxR * p.radiusFactor * 0.78;
          const x = cx + Math.cos(theta) * rx;
          const y = cy + Math.sin(theta) * ry;
          const pulse = 0.22 + 0.48 * (0.5 + 0.5 * Math.sin(elapsed * 0.0014 + p.phase));

          ctx2d.beginPath();
          ctx2d.arc(x, y, p.size, 0, Math.PI * 2);
          ctx2d.fillStyle = p.warm
            ? `rgba(218, 186, 126, ${pulse.toFixed(3)})`
            : `rgba(247, 245, 239, ${(pulse * 0.72).toFixed(3)})`;
          ctx2d.fill();
        }
      },
    });

    return () => {
      loop.destroy();
      window.removeEventListener('resize', resize);
      ctx2d.clearRect(0, 0, width, height);
    };
  }, [
    isInView,
    renderingTier.reducedMotion,
    renderingTier.canUseAtmosphericCanvas,
    renderingTier.canvasTargetFps,
    renderingTier.maxDpr,
    renderingTier.particleDensity,
  ]);

  // Master GSAP ScrollTrigger Signature Brand Reveal (00%–100%, fully reversible on reverse scroll)
  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    const stageEl = stageRef.current;
    if (!sectionEl || !stageEl || typeof window === 'undefined') return undefined;

    if (isReducedMotionPreferred()) {
      sectionEl.dataset.settled = 'true';
      return undefined;
    }

    const mm = gsap.matchMedia();

    const buildTimeline = (scrollTriggerConfig) => {
      const aura = stageEl.querySelector('.sbe-aura');
      const rays = gsap.utils.toArray('.sbe-ray', stageEl);
      const globeGroup = stageEl.querySelector('.sbe-globe-wrap');
      const orbits = gsap.utils.toArray('.sbe-orbit-path', stageEl);
      const orbitNodes = gsap.utils.toArray('.sbe-orbit-node', stageEl);
      const mascotWrap = stageEl.querySelector('.sbe-mascot-wrap');
      const mascotHalo = stageEl.querySelector('.sbe-mascot-halo');
      const wordmarkReveal = stageEl.querySelector('.sbe-wordmark-reveal');
      const ezSheen = stageEl.querySelector('.sbe-wordmark-ez-sheen');
      const ezGlow = stageEl.querySelector('.sbe-wordmark-ez');
      const sloganWrap = stageEl.querySelector('.sbe-slogan-wrap');
      const legalBar = stageEl.querySelector('.sbe-legal-bar');

      // Prepare SVG orbital path lengths for smooth stroke-dashoffset drawing
      orbits.forEach((pathEl) => {
        if (typeof pathEl.getTotalLength === 'function') {
          const len = Math.ceil(pathEl.getTotalLength());
          gsap.set(pathEl, { strokeDasharray: len, strokeDashoffset: len });
        }
      });

      const tl = gsap.timeline({
        scrollTrigger: {
          ...scrollTriggerConfig,
          onUpdate: (self) => {
            sectionEl.dataset.settled = self.progress >= 0.88 ? 'true' : 'false';
          },
        },
      });

      // 00%–20%: Transition into Midnight Navy & converging light rays toward center
      if (aura) {
        tl.fromTo(
          aura,
          { opacity: 0.15, scale: 0.72 },
          { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out', immediateRender: true },
          0
        );
      }

      rays.forEach((ray, i) => {
        tl.fromTo(
          ray,
          { opacity: 0, scaleY: 0.15 },
          { opacity: 0.85, scaleY: 1, duration: 0.18, ease: 'power2.out', immediateRender: true },
          0.02 + i * 0.015
        );
      });

      // 20%–40%: Sculptural globe appears & Champagne Gold orbital lines trace around it
      if (globeGroup) {
        tl.fromTo(
          globeGroup,
          { opacity: 0, scale: 0.78, rotate: -10 },
          { opacity: 1, scale: 1, rotate: 0, duration: 0.2, ease: 'power2.out', immediateRender: true },
          0.2
        );
      }

      orbits.forEach((pathEl, i) => {
        tl.to(
          pathEl,
          { strokeDashoffset: 0, duration: 0.18, ease: 'power2.inOut' },
          0.22 + i * 0.035
        );
      });

      if (orbitNodes.length) {
        tl.fromTo(
          orbitNodes,
          { opacity: 0, scale: 0 },
          { opacity: 1, scale: 1, duration: 0.1, stagger: 0.02, ease: 'back.out(1.6)', immediateRender: true },
          0.33
        );
      }

      // 40%–60%: Official Super EZ Tour Mascot reveal (circular mask + light halo + controlled scale)
      if (mascotHalo) {
        tl.fromTo(
          mascotHalo,
          { opacity: 0, scale: 0.55 },
          { opacity: 1, scale: 1, duration: 0.2, ease: 'power2.out', immediateRender: true },
          0.4
        );
      }

      if (mascotWrap) {
        tl.fromTo(
          mascotWrap,
          {
            opacity: 0,
            scale: 0.8,
            y: 26,
            clipPath: 'circle(0% at 50% 52%)',
          },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            clipPath: 'circle(75% at 50% 50%)',
            duration: 0.2,
            ease: 'power3.out',
            immediateRender: true,
          },
          0.41
        );
      }

      // 60%–80%: Monumental SUPER EZ TOUR cinematic typography masking + synchronized emblem settle
      if (wordmarkReveal) {
        tl.fromTo(
          wordmarkReveal,
          {
            opacity: 0,
            yPercent: 42,
            clipPath: 'inset(0% 0% 100% 0%)',
          },
          {
            opacity: 1,
            yPercent: 0,
            clipPath: 'inset(0% 0% 0% 0%)',
            duration: 0.2,
            ease: 'power3.out',
            immediateRender: true,
          },
          0.6
        );
      }

      // Subtle rays soften once logo locks in so focus stays 100% on Mascot + Wordmark
      if (rays.length) {
        tl.to(rays, { opacity: 0.35, duration: 0.16, ease: 'none' }, 0.66);
      }

      // 80%–90%: Light sweeps across Brand Orange "EZ" + official slogan & minimal legal bar reveal
      if (ezSheen) {
        tl.fromTo(
          ezSheen,
          { xPercent: -135, opacity: 0 },
          {
            xPercent: 145,
            opacity: 1,
            duration: 0.1,
            ease: 'power2.inOut',
            immediateRender: true,
          },
          0.8
        );
      }

      if (ezGlow) {
        tl.fromTo(
          ezGlow,
          { filter: 'drop-shadow(0 0 0px rgba(242, 139, 73, 0))' },
          {
            filter: 'drop-shadow(0 0 18px rgba(242, 139, 73, 0.42))',
            duration: 0.08,
            ease: 'power2.out',
            immediateRender: true,
          },
          0.82
        );
      }

      if (sloganWrap) {
        tl.fromTo(
          sloganWrap,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 0.1, ease: 'power2.out', immediateRender: true },
          0.81
        );
      }

      if (legalBar) {
        tl.fromTo(
          legalBar,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.08, ease: 'power2.out', immediateRender: true },
          0.84
        );
      }

      // 90%–100%: Stable brand recognition reading hold (all elements locked at full clarity)
      tl.to({}, { duration: 0.1 }, 0.9);
    };

    // WEB-PERF-08: Universal pinned signature brand sequence across ALL screen sizes
    // (Desktop 165%, Tablet 130%, Mobile Portrait 115%, Mobile Landscape 105% — ONLY reducedMotion skips pin)
    mm.add('(min-width: 1px)', () => {
      buildTimeline({
        trigger: sectionEl,
        start: 'top top',
        end: () => `+=${getResponsiveCinematicProfile().scalePinVh(165, 105)}%`,
        pin: stageEl,
        pinSpacing: true,
        scrub: 0.65,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        refreshPriority: -20,
      });
    });

    // Re-sync ScrollTrigger coordinates after upstream lazy-loaded screens mount pin-spacers
    let refreshTimer = null;
    const scheduleRefresh = () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }, 120);
    };

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            scheduleRefresh();
          }
        },
        { rootMargin: '700px 0px', threshold: 0 }
      );
      io.observe(sectionEl);
    }

    let lastDocHeight = document.documentElement?.scrollHeight || 0;
    let ro = null;
    if (typeof ResizeObserver !== 'undefined' && document.documentElement) {
      ro = new ResizeObserver(() => {
        const nextHeight = document.documentElement.scrollHeight;
        if (Math.abs(nextHeight - lastDocHeight) > 40) {
          lastDocHeight = nextHeight;
          scheduleRefresh();
        }
      });
      ro.observe(document.documentElement);
    }

    scheduleRefresh();

    return () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      io?.disconnect();
      ro?.disconnect();
      mm.revert();
    };
  }, []);

  const activeModalData =
    activePolicy === 'privacy'
      ? copy.privacyModal
      : activePolicy === 'terms'
        ? copy.termsModal
        : null;

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`sbe-ending ${isInView ? 'is-in-view' : ''}`}
      data-brand-ending="shared-signature"
      data-settled="false"
      lang={lang}
      aria-label={copy.ariaLabel}
    >
      <div ref={stageRef} className="sbe-stage">
        {/* Ambient Starlight & Champagne Dust Canvas (paused offscreen; omitted only on prefers-reduced-motion) */}
        {!renderingTier.reducedMotion && (
          <canvas ref={canvasRef} className="sbe-canvas" aria-hidden="true" />
        )}

        {/* Radial Midnight Navy + Champagne Gold Depth Aura */}
        <div className="sbe-aura" aria-hidden="true" />

        {/* Converging Architectural Light Rays (00–20% scroll) */}
        <div className="sbe-rays" aria-hidden="true">
          <span className="sbe-ray sbe-ray--1" />
          <span className="sbe-ray sbe-ray--2" />
          <span className="sbe-ray sbe-ray--3" />
          <span className="sbe-ray sbe-ray--4" />
          <span className="sbe-ray sbe-ray--5" />
          <span className="sbe-ray sbe-ray--6" />
        </div>

        {/* Center Brand Recognition Composition */}
        <div className="sbe-center">
          {/* Sculptural Globe + Champagne Gold Orbital Rings + Official Mascot */}
          <div className="sbe-emblem">
            <div className="sbe-globe-wrap" aria-hidden="true">
              <svg
                className="sbe-globe-svg"
                viewBox="0 0 460 460"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <defs>
                  <radialGradient id="sbeGlobeGlow" cx="50%" cy="46%" r="50%">
                    <stop offset="0%" stopColor="#1D4B7A" stopOpacity="0.46" />
                    <stop offset="58%" stopColor="#0C2342" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#051122" stopOpacity="0" />
                  </radialGradient>
                  <linearGradient id="sbeGoldOrbit" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#F3DFAF" stopOpacity="0.92" />
                    <stop offset="50%" stopColor="#C9A769" stopOpacity="0.45" />
                    <stop offset="100%" stopColor="#F3DFAF" stopOpacity="0.88" />
                  </linearGradient>
                  <linearGradient id="sbeOrangeOrbit" x1="0%" y1="100%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#F28B49" stopOpacity="0.72" />
                    <stop offset="50%" stopColor="#D4B478" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#F28B49" stopOpacity="0.65" />
                  </linearGradient>
                </defs>

                {/* Globe core atmosphere */}
                <circle cx="230" cy="230" r="144" fill="url(#sbeGlobeGlow)" />
                <circle
                  cx="230"
                  cy="230"
                  r="142"
                  stroke="#D4B478"
                  strokeOpacity="0.3"
                  strokeWidth="1"
                />

                {/* Precision Meridians & Latitudes */}
                <ellipse cx="230" cy="230" rx="92" ry="142" stroke="#D4B478" strokeOpacity="0.16" strokeWidth="0.9" />
                <ellipse cx="230" cy="230" rx="44" ry="142" stroke="#D4B478" strokeOpacity="0.14" strokeWidth="0.85" />
                <ellipse cx="230" cy="230" rx="142" ry="52" stroke="#D4B478" strokeOpacity="0.16" strokeWidth="0.9" />
                <ellipse cx="230" cy="230" rx="134" ry="102" stroke="#D4B478" strokeOpacity="0.11" strokeWidth="0.8" />
                <line x1="88" y1="230" x2="372" y2="230" stroke="#D4B478" strokeOpacity="0.15" strokeWidth="0.8" />
                <line x1="230" y1="88" x2="230" y2="372" stroke="#D4B478" strokeOpacity="0.12" strokeWidth="0.8" />

                {/* 3 Tilted Champagne Gold & Brand Orange Orbital Rings */}
                <g className="sbe-orbit-group sbe-orbit-group--1">
                  <ellipse
                    className="sbe-orbit-path"
                    cx="230"
                    cy="230"
                    rx="206"
                    ry="84"
                    transform="rotate(-22 230 230)"
                    stroke="url(#sbeGoldOrbit)"
                    strokeWidth="1.35"
                  />
                  <circle className="sbe-orbit-node" cx="421" cy="153" r="3.4" fill="#F3DFAF" />
                </g>

                <g className="sbe-orbit-group sbe-orbit-group--2">
                  <ellipse
                    className="sbe-orbit-path"
                    cx="230"
                    cy="230"
                    rx="192"
                    ry="74"
                    transform="rotate(24 230 230)"
                    stroke="url(#sbeOrangeOrbit)"
                    strokeWidth="1.15"
                  />
                  <circle className="sbe-orbit-node" cx="55" cy="152" r="2.8" fill="#F28B49" />
                </g>

                <g className="sbe-orbit-group sbe-orbit-group--3">
                  <ellipse
                    className="sbe-orbit-path"
                    cx="230"
                    cy="230"
                    rx="168"
                    ry="168"
                    stroke="#D4B478"
                    strokeOpacity="0.22"
                    strokeWidth="0.9"
                    strokeDasharray="3 7"
                  />
                  <circle className="sbe-orbit-node" cx="230" cy="62" r="2.6" fill="#E9D19E" />
                </g>
              </svg>
            </div>

            {/* Warm Studio Backlight Halo so Official Mascot pops crisply on Midnight Navy */}
            <div className="sbe-mascot-halo" aria-hidden="true" />

            {/* Official Super EZ Tour Mascot (Reused directly from BRAND_CONFIG.mascot) */}
            <div className="sbe-mascot-wrap">
              <div className="sbe-mascot-float">
                <img
                  src={usePqMobileMascot ? '/assets/brand/pq-mascot-ez.webp' : BRAND_CONFIG.mascot}
                  alt={copy.mascotAlt}
                  className="sbe-mascot-img"
                  width="260"
                  height="254"
                  loading="eager"
                  decoding="async"
                />
              </div>
            </div>
          </div>

          {/* Monumental Official SUPER EZ TOUR Wordmark */}
          <div className="sbe-wordmark-block">
            <h2 className="sbe-wordmark" aria-label="SUPER EZ TOUR">
              <span className="sbe-wordmark-reveal">
                <span className="sbe-wordmark-super">SUPER</span>
                <span className="sbe-wordmark-ez-wrap">
                  <span className="sbe-wordmark-ez">EZ</span>
                  <span className="sbe-wordmark-ez-sheen-clip" aria-hidden="true">
                    <span className="sbe-wordmark-ez-sheen" />
                  </span>
                </span>
                <span className="sbe-wordmark-tour">TOUR</span>
              </span>
            </h2>

            {/* Official Bilingual Slogan */}
            <div className="sbe-slogan-wrap">
              <span className="sbe-slogan-rule" aria-hidden="true" />
              <p className="sbe-slogan">{copy.slogan}</p>
              <span className="sbe-slogan-rule" aria-hidden="true" />
            </div>
          </div>
        </div>

        {/* Minimalist Single-Line Official Legal & Contact Edge Bar (Replaces Traditional Footer) */}
        <footer className="sbe-legal-bar" role="contentinfo" aria-label={copy.legalBarAria}>
          <div className="sbe-legal-inner">
            <span className="sbe-legal-item sbe-legal-copy">
              © {currentYear} {BRAND_CONFIG.brandName}. All rights reserved.
            </span>

            {officialHotline && (
              <>
                <span className="sbe-legal-sep" aria-hidden="true">·</span>
                <a
                  href={`tel:${officialHotline.replace(/\s+/g, '')}`}
                  className="sbe-legal-link"
                >
                  {copy.contactHotlinePrefix}: {officialHotline}
                </a>
              </>
            )}

            {officialEmail && (
              <>
                <span className="sbe-legal-sep" aria-hidden="true">·</span>
                <a href={`mailto:${officialEmail}`} className="sbe-legal-link">
                  {officialEmail}
                </a>
              </>
            )}

            <span className="sbe-legal-sep" aria-hidden="true">·</span>
            <button
              type="button"
              className="sbe-legal-btn"
              onClick={(e) => openPolicyModal('privacy', e)}
            >
              {copy.privacyLabel}
            </button>

            <span className="sbe-legal-sep" aria-hidden="true">·</span>
            <button
              type="button"
              className="sbe-legal-btn"
              onClick={(e) => openPolicyModal('terms', e)}
            >
              {copy.termsLabel}
            </button>

            {hasVerifiedLegal && (
              <>
                {companyInfo.legal.legalName && (
                  <>
                    <span className="sbe-legal-sep" aria-hidden="true">·</span>
                    <span className="sbe-legal-item">{companyInfo.legal.legalName}</span>
                  </>
                )}
                {companyInfo.legal.registrationNumber && (
                  <>
                    <span className="sbe-legal-sep" aria-hidden="true">·</span>
                    <span className="sbe-legal-item">
                      {isKorean ? '사업자등록번호 ' : 'ĐKDN '}
                      {companyInfo.legal.registrationNumber}
                    </span>
                  </>
                )}
                {companyInfo.legal.travelLicense && (
                  <>
                    <span className="sbe-legal-sep" aria-hidden="true">·</span>
                    <span className="sbe-legal-item">
                      {isKorean ? '여행업 등록 ' : 'GP LHQT '}
                      {companyInfo.legal.travelLicense}
                    </span>
                  </>
                )}
              </>
            )}
          </div>
        </footer>
      </div>

      {/* Lightweight In-Place Legal Info Dialog (Zero dead links / zero multi-column footer) */}
      {activeModalData && (
        <div
          className="sbe-policy-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="sbe-policy-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) closePolicyModal();
          }}
        >
          <div className="sbe-policy-dialog">
            <div className="sbe-policy-header">
              <h3 id="sbe-policy-title" className="sbe-policy-title">
                {activeModalData.title}
              </h3>
              <button
                type="button"
                className="sbe-policy-close"
                onClick={closePolicyModal}
                aria-label={copy.closeModal}
              >
                ×
              </button>
            </div>
            <div className="sbe-policy-body">
              {activeModalData.paragraphs.map((text, idx) => (
                <p key={idx}>{text}</p>
              ))}
            </div>
            <div className="sbe-policy-footer">
              <button
                type="button"
                className="sbe-policy-confirm"
                onClick={closePolicyModal}
              >
                {copy.closeModal}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default SharedSignatureBrandEnding;
