import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MotionPathPlugin } from 'gsap/MotionPathPlugin';
import { ArrowRight } from 'lucide-react';
import { OFFICIAL_MASCOT_ASSET } from '../../../../components/layout/FloatingActions/travelAssistantContract';
import {
  HeaderDurationCalendarIcon,
  NavConsultIcon,
  NavRouteMapIcon,
} from '../../../../components/common/SignatureIcons';
import './SignatureConciergeCta.css';

gsap.registerPlugin(ScrollTrigger, MotionPathPlugin);

const BENEFITS = [
  {
    key: 'time',
    Icon: HeaderDurationCalendarIcon,
    ko: '유연한 일정',
    vi: 'Thời gian linh hoạt',
  },
  {
    key: 'route',
    Icon: NavRouteMapIcon,
    ko: '맞춤 코스 설계',
    vi: 'Tùy chỉnh lịch trình',
  },
  {
    key: 'care',
    Icon: NavConsultIcon,
    ko: '1:1 전담 상담',
    vi: 'Tư vấn cá nhân',
  },
];

export default function SignatureConciergeCta({ product, locale, action }) {
  const rootRef = useRef(null);
  const ctaRef = useRef(null);
  const isTour = product?.categoryId === 'private-tours';
  const presentationOnly = product?.categoryId === 'accommodation' && product.salesStatus === 'closed';

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = gsap.context(() => {
      // Heading Mask Reveal
      gsap.from('.scc-heading', {
        yPercent: 100,
        opacity: 0,
        duration: 0.62,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });

      // Signature Icon & Benefit Stagger
      if (root.querySelector('.scc-benefit')) gsap.from('.scc-benefit', {
        y: 12,
        opacity: 0,
        duration: 0.45,
        stagger: 0.08,
        delay: 0.12,
        ease: 'power2.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });

      // Multi-layer Cloud Parallax
      gsap.fromTo(
        '.scc-cloud-back',
        { x: -12 },
        { x: 14, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
      );
      gsap.fromTo(
        '.scc-cloud-front',
        { x: 14 },
        { x: -12, ease: 'none', scrollTrigger: { trigger: root, start: 'top bottom', end: 'bottom top', scrub: 0.6 } },
      );

      // SVG Flight Path Drawing
      const flightPath = root.querySelector('.scc-flight-path');
      if (flightPath) {
        const len = flightPath.getTotalLength ? flightPath.getTotalLength() : 280;
        gsap.fromTo(
          flightPath,
          { strokeDasharray: `5 6`, strokeDashoffset: len, opacity: 0.3 },
          {
            strokeDashoffset: 0,
            opacity: 1,
            duration: 0.95,
            ease: 'power2.out',
            scrollTrigger: { trigger: root, start: 'top 86%', once: true },
          },
        );
      }

      // Plane MotionPath along curved flight path (once on reveal)
      const plane = root.querySelector('.scc-plane');
      const curve = root.querySelector('#scc-flight-curve');
      if (plane && curve) {
        gsap.fromTo(
          plane,
          { opacity: 0, scale: 0.7 },
          {
            opacity: 1,
            scale: 1,
            duration: 1.05,
            ease: 'power2.out',
            motionPath: {
              path: curve,
              align: curve,
              alignOrigin: [0.5, 0.5],
              autoRotate: true,
              start: 0.08,
              end: 0.88,
            },
            scrollTrigger: { trigger: root, start: 'top 86%', once: true },
          },
        );
      }

      // Location Pins Spring Reveal
      gsap.from('.scc-pin', {
        scale: 0,
        opacity: 0,
        transformOrigin: 'center bottom',
        duration: 0.5,
        stagger: 0.14,
        delay: 0.25,
        ease: 'back.out(2.2)',
        scrollTrigger: { trigger: root, start: 'top 86%', once: true },
      });

      // Mascot Entrance
      gsap.from('.scc-mascot-wrap', {
        y: 18,
        scale: 0.9,
        opacity: 0,
        duration: 0.65,
        delay: 0.15,
        ease: 'power3.out',
        scrollTrigger: { trigger: root, start: 'top 88%', once: true },
      });
    }, root);

    return () => ctx.revert();
  }, []);

  // EF-49 — Universal Concierge Spotlight & CTA Tactile Feedback (Mouse, Touch, Pen, Keyboard Focus)
  const applySpotlightCoords = (clientX, clientY, opacity = 1) => {
    const root = rootRef.current;
    if (!root || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const r = root.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const xPct = Math.max(0, Math.min(100, ((clientX - r.left) / r.width) * 100));
    const yPct = Math.max(0, Math.min(100, ((clientY - r.top) / r.height) * 100));
    root.style.setProperty('--scc-spot-x', `${xPct.toFixed(1)}%`);
    root.style.setProperty('--scc-spot-y', `${yPct.toFixed(1)}%`);
    root.style.setProperty('--scc-spot-op', String(opacity));
  };

  const handleRootPointerMove = (event) => {
    applySpotlightCoords(event.clientX, event.clientY, 1);
  };

  const handleRootPointerLeave = () => {
    if (rootRef.current) {
      rootRef.current.style.setProperty('--scc-spot-op', '0');
    }
  };

  const handleCtaMove = (event) => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const el = ctaRef.current;
    if (!el) return;
    if (event.pointerType === 'touch') {
      el.style.transform = 'scale(0.97)';
      return;
    }
    const r = el.getBoundingClientRect();
    const rx = ((event.clientX - r.left) / r.width - 0.5) * 8;
    const ry = ((event.clientY - r.top) / r.height - 0.5) * 6;
    el.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
  };

  const handleCtaLeave = () => {
    if (ctaRef.current) ctaRef.current.style.transform = '';
  };

  const handleCtaFocus = () => {
    const root = rootRef.current;
    if (root && !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      root.style.setProperty('--scc-spot-x', '32%');
      root.style.setProperty('--scc-spot-y', '74%');
      root.style.setProperty('--scc-spot-op', '0.9');
    }
  };

  const handleCtaBlur = () => {
    handleCtaLeave();
    handleRootPointerLeave();
  };

  return (
    <div
      className="scc-root"
      ref={rootRef}
      onPointerDown={handleRootPointerMove}
      onPointerMove={handleRootPointerMove}
      onPointerUp={handleRootPointerLeave}
      onPointerCancel={handleRootPointerLeave}
      onPointerLeave={handleRootPointerLeave}
    >
      <span className="scc-spotlight" aria-hidden="true" />
      {/* Layered Soft Sky Clouds Background */}
      <svg className="scc-sky-clouds" viewBox="0 0 800 320" fill="none" preserveAspectRatio="none" aria-hidden="true">
        <g className="scc-cloud-back" opacity="0.65">
          <path d="M510 85C510 66 526 52 546 54C554 38 574 30 592 38C608 26 634 32 642 50C659 50 672 64 672 80C672 94 661 104 646 104H528C517 104 510 95 510 85Z" fill="#FFFFFF" />
          <path d="M80 265C80 248 96 236 114 238C124 222 146 218 162 228C178 224 196 234 200 250C214 252 224 264 224 278H80V265Z" fill="#FFFFFF" />
        </g>
        <g className="scc-cloud-front" opacity="0.88">
          <path d="M560 278C560 256 579 240 602 243C614 223 642 216 664 228C684 218 712 228 722 248C742 248 758 262 760 282H560V278Z" fill="#FFFFFF" />
        </g>
      </svg>

      {/* Left Column — 65% Copy, Benefits & CTA */}
      <div className="scc-copy">
        <div className="scc-title-mask">
          <h2 className="scc-heading">
            {isTour
              ? (locale === 'ko' ? '일정을 맞춤으로 변경하고 싶으신가요?' : 'Bạn muốn thay đổi hành trình?')
              : (locale === 'ko' ? '서비스에 대해 궁금한 점이 있으신가요?' : 'Bạn cần tư vấn về dịch vụ này?')}
          </h2>
        </div>

        <p className="scc-desc">
          {!isTour
            ? (locale === 'ko' ? '원하시는 날짜와 이용 인원을 알려주세요.' : 'Hãy cho chúng tôi biết ngày sử dụng và số khách dự kiến.')
            : locale === 'ko'
            ? 'Super EZ Tour와 함께 취향, 일정, 예산에 딱 맞는 프라이빗 여행을 설계해 보세요.'
            : 'Cùng Super EZ Tour thiết kế chuyến đi phù hợp với sở thích, thời gian và ngân sách của bạn.'}
        </p>

        {isTour && <ul className="scc-benefits">
          {BENEFITS.map(({ key, Icon, ko, vi }) => (
            <li className="scc-benefit" key={key}>
              <Icon size={24} className="scc-benefit-icon" />
              <span>{locale === 'ko' ? ko : vi}</span>
            </li>
          ))}
        </ul>}

        {!presentationOnly && <div className="scc-actions">
          <a
            ref={ctaRef}
            className="scc-cta-primary"
            href="#product-config"
            onPointerDown={handleCtaMove}
            onPointerMove={handleCtaMove}
            onPointerUp={handleCtaLeave}
            onPointerCancel={handleCtaLeave}
            onPointerLeave={handleCtaLeave}
            onFocus={handleCtaFocus}
            onBlur={handleCtaBlur}
          >
            <span>{isTour
              ? (locale === 'ko' ? '일정 맞춤 구성하기' : 'Tùy chỉnh lịch trình')
              : (locale === 'ko' ? '옵션 선택' : 'Chọn cấu hình')}</span>
            <ArrowRight size={17} className="scc-cta-arrow" aria-hidden="true" />
          </a>
          {!isTour && action && (
            <button type="button" className="scc-cta-secondary" onClick={() => action('quote')}>
              {locale === 'ko' ? '맞춤 상담 요청' : 'Yêu cầu tư vấn'}
            </button>
          )}
        </div>}
      </div>

      {/* Right Column — 35% Official Mascot + Flight Path + Pins */}
      <div className="scc-visual" aria-hidden="true">
        <svg className="scc-flight-svg" viewBox="0 0 260 220" fill="none">
          {/* Stylized curved flight route */}
          <path
            id="scc-flight-curve"
            className="scc-flight-path"
            d="M22 178C56 122 118 46 226 42"
            stroke="#8EB7DB"
            strokeWidth="2"
            strokeDasharray="5 6"
            strokeLinecap="round"
          />

          {/* Departure Pin */}
          <g className="scc-pin" transform="translate(22 178)">
            <circle cx="0" cy="0" r="6" fill="#E5F0F8" stroke="#173C62" strokeWidth="1.6" />
            <circle cx="0" cy="0" r="2.4" fill="#E77936" />
          </g>

          {/* Destination Pin */}
          <g className="scc-pin" transform="translate(226 42)">
            <path d="M0 -18C-5.2 -18 -9.2 -13.9 -9.2 -8.8C-9.2 -2.8 0 4 0 4C0 4 9.2 -2.8 9.2 -8.8C9.2 -13.9 5.2 -18 0 -18Z" fill="#E77936" stroke="#173C62" strokeWidth="1.4" strokeLinejoin="round" />
            <circle cx="0" cy="-9" r="3" fill="#FFFFFF" />
          </g>

          {/* Animated Airplane */}
          <g className="scc-plane">
            <path
              d="M-10 -2L11 0L-10 2L-7 0L-10 -2Z"
              fill="#173C62"
              stroke="#173C62"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            <path d="M-2 -1L3 -8L5 -8L2 -1Z" fill="#E77936" />
            <path d="M-2 1L3 8L5 8L2 1Z" fill="#E77936" />
          </g>
        </svg>

        <div className="scc-mascot-wrap">
          <img
            src={OFFICIAL_MASCOT_ASSET}
            alt=""
            className="scc-mascot-img"
            loading="lazy"
            decoding="async"
            draggable="false"
          />
        </div>
      </div>
    </div>
  );
}
