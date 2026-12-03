import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { productCategories } from './productCategories';
import { marketplaceCategoryPath, marketplaceEnabled, marketplacePath } from '../../../Marketplace/paths';
import ProductCollectionWebGL from './ProductCollectionWebGL';
import { useMagnetic } from '../HeroBanner/useMagnetic';
import './ProductCollection.css';

if (typeof window !== 'undefined' && gsap && ScrollTrigger) {
  gsap.registerPlugin(ScrollTrigger);
}

const marketplaceNavigation = marketplaceEnabled ? marketplacePath : null;

const visibleCategories = productCategories
  .filter((category) => category.visible)
  .sort((a, b) => a.order - b.order || a.id.localeCompare(b.id));

/**
 * Custom Super EZ Signature Shopping Bag SVG
 * Matches the shared Signature Icon System (#173C62 Navy, #E77936 Orange, #DCE9F5 Sky Tint)
 */
function SignatureShoppingBagIcon() {
  return (
    <svg
      width="58"
      height="58"
      viewBox="0 0 72 72"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="product-collection__bag-svg"
      aria-hidden="true"
      focusable="false"
    >
      {/* Soft sky-blue side gusset & aura */}
      <circle cx="36" cy="40" r="22" fill="#DCE9F5" opacity="0.55" />
      <path
        d="M47.5 27.5H53.5L56.5 55.5H49.5L47.5 27.5Z"
        fill="#DCE9F5"
      />

      {/* Structured luxury shopping bag body */}
      <path
        d="M17.5 27.5H54.5L57 54.5C57.2 56.3 55.8 57.8 54 57.8H18C16.2 57.8 14.8 56.3 15 54.5L17.5 27.5Z"
        fill="#FFFFFF"
        stroke="#173C62"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />

      {/* Subtle top fold crease */}
      <path d="M17.2 33.5H54.8" stroke="#DCE9F5" strokeWidth="1.6" />

      {/* Arched carry handles */}
      <path
        d="M26.5 31.5V22.5C26.5 17.3 30.8 13 36 13C41.2 13 45.5 17.3 45.5 22.5V31.5"
        stroke="#173C62"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="26.5" cy="31.5" r="1.6" fill="#173C62" />
      <circle cx="45.5" cy="31.5" r="1.6" fill="#173C62" />

      {/* Signature Brand Orange travel tag & compass star */}
      <path d="M45.5 27.5L50.2 34.2" stroke="#E77936" strokeWidth="1.5" strokeLinecap="round" />
      <rect
        x="47.5"
        y="33.5"
        width="8"
        height="11"
        rx="2"
        transform="rotate(-10 47.5 33.5)"
        fill="#E77936"
      />
      <path
        d="M34.5 39.5L35.7 42.6L38.8 43.8L35.7 45L34.5 48.1L33.3 45L30.2 43.8L33.3 42.6L34.5 39.5Z"
        fill="#E77936"
      />
    </svg>
  );
}

function CategoryTile({
  category,
  locale,
  unavailableLabel,
  onSelectUpcoming,
  isInteractive3D,
  onTileEnter,
  onTileMove,
  onTileLeave,
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const mediaRef = useRef(null);
  const { name, image, navigation: originalTarget, saleStatus } = category;
  const navigation = marketplaceNavigation
    ? { kind: 'route', href: marketplaceCategoryPath(category.id) }
    : originalTarget;
  const isUpcomingOnly = !navigation && saleStatus === 'not-open';

  const handlePointerEnter = (e) => {
    if (!isInteractive3D || e.pointerType === 'touch') return;
    if (mediaRef.current) {
      onTileEnter(category, mediaRef.current, e);
    }
  };

  const handlePointerMove = (e) => {
    if (!isInteractive3D || e.pointerType === 'touch') return;
    if (mediaRef.current) {
      onTileMove(category, mediaRef.current, e);
    }
  };

  const handlePointerLeave = (e) => {
    if (!isInteractive3D || e.pointerType === 'touch') return;
    if (mediaRef.current) {
      onTileLeave(category, mediaRef.current);
    }
  };

  const content = (
    <>
      <div
        ref={mediaRef}
        className="product-collection__media"
        data-category-id={category.id}
      >
        {!imageFailed && (
          <img
            src={image}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImageFailed(true)}
          />
        )}
        <span className="product-collection__glare" aria-hidden="true" />
        {isUpcomingOnly && (
          <span className="product-collection__badge">{unavailableLabel}</span>
        )}
      </div>
      <span className="product-collection__label">{name[locale]}</span>
    </>
  );

  const pointerProps = {
    onPointerEnter: handlePointerEnter,
    onPointerMove: handlePointerMove,
    onPointerLeave: handlePointerLeave,
  };

  return (
    <li className="product-collection__item" data-category={category.id}>
      {navigation?.kind === 'anchor' ? (
        <a className="product-collection__card" href={navigation.href} {...pointerProps}>
          {content}
        </a>
      ) : navigation?.kind === 'route' ? (
        <Link className="product-collection__card" to={navigation.href} {...pointerProps}>
          {content}
        </Link>
      ) : (
        <button
          type="button"
          className="product-collection__card product-collection__card--upcoming"
          onClick={() => onSelectUpcoming(name[locale])}
          {...pointerProps}
        >
          {content}
        </button>
      )}
    </li>
  );
}

export default function ProductCollection() {
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const [upcomingNotice, setUpcomingNotice] = useState('');
  const [activeTile, setActiveTile] = useState(null);
  const [isSectionVisible, setIsSectionVisible] = useState(false);

  const sectionRef = useRef(null);
  const gridRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, velocity: 0 });
  const lastPointerRef = useRef({ x: 0.5, y: 0.5, time: 0 });

  const [prefersReducedMotion, setPrefersReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const mqMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const mqDesktop = window.matchMedia('(min-width: 768px)');

    const onMotionChange = (e) => setPrefersReducedMotion(e.matches);
    const onDesktopChange = (e) => {
      setIsDesktop(e.matches);
      if (!e.matches) setActiveTile(null);
    };

    setPrefersReducedMotion(mqMotion.matches);
    setIsDesktop(mqDesktop.matches);

    mqMotion.addEventListener?.('change', onMotionChange);
    mqDesktop.addEventListener?.('change', onDesktopChange);
    return () => {
      mqMotion.removeEventListener?.('change', onMotionChange);
      mqDesktop.removeEventListener?.('change', onDesktopChange);
    };
  }, []);

  const isInteractive3D = isDesktop && !prefersReducedMotion;

  // Track section visibility so WebGL rAF pauses cleanly when scrolled out of view
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const obs = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(entry.isIntersecting);
        if (!entry.isIntersecting) setActiveTile(null);
      },
      { rootMargin: '120px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // P01 — Cinematic Image Reveal (GSAP Timeline + ScrollTrigger, one-shot)
  useEffect(() => {
    if (prefersReducedMotion || !sectionRef.current) return undefined;

    let ctx;
    try {
      ctx = gsap.context(() => {
        const el = sectionRef.current;
        const eyebrow = el.querySelector('.product-collection__eyebrow');
        const heading = el.querySelector('#product-collection-title');
        const medias = el.querySelectorAll('.product-collection__media');
        const imgs = el.querySelectorAll('.product-collection__media img');
        const labels = el.querySelectorAll('.product-collection__label');
        const strip = el.querySelector('.product-collection__marketplace');

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: el,
            start: 'top 84%',
            once: true,
          },
        });

        // Masked line reveal for eyebrow & section title
        if (eyebrow) {
          tl.from(eyebrow, {
            yPercent: 110,
            opacity: 0,
            duration: 0.52,
            ease: 'power3.out',
            clearProps: 'transform,opacity',
          });
        }
        if (heading) {
          tl.from(
            heading,
            {
              yPercent: 110,
              opacity: 0,
              duration: 0.62,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.38'
          );
        }

        // Wave clip-path reveal across 5x2 grid + subtle inner image scale settle
        if (medias.length) {
          tl.fromTo(
            medias,
            {
              clipPath: 'inset(100% 0% 0% 0% round 18px)',
              opacity: 0.01,
              y: 18,
            },
            {
              clipPath: 'inset(0% 0% 0% 0% round 18px)',
              opacity: 1,
              y: 0,
              duration: 0.68,
              ease: 'power3.out',
              stagger: {
                each: 0.055,
                grid: [2, 5],
                from: 'start',
              },
              clearProps: 'transform,opacity,clipPath',
            },
            '-=0.32'
          );
        }

        if (imgs.length) {
          tl.fromTo(
            imgs,
            { scale: 1.14 },
            {
              scale: 1,
              duration: 0.85,
              ease: 'power2.out',
              stagger: {
                each: 0.055,
                grid: [2, 5],
                from: 'start',
              },
              clearProps: 'transform',
            },
            '<'
          );
        }

        // Synchronized category labels after images
        if (labels.length) {
          tl.from(
            labels,
            {
              y: 10,
              opacity: 0,
              duration: 0.44,
              ease: 'power2.out',
              stagger: {
                each: 0.045,
                grid: [2, 5],
                from: 'start',
              },
              clearProps: 'transform,opacity',
            },
            '-=0.55'
          );
        }

        // P05 — Marketplace CTA strip cinematic reveal
        if (strip) {
          tl.from(
            strip,
            {
              y: 22,
              opacity: 0,
              duration: 0.58,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.28'
          );
        }
      }, sectionRef);
    } catch {
      // Fail safely to static visibility
    }

    return () => {
      if (ctx) ctx.revert();
    };
  }, [prefersReducedMotion]);

  // P02 — 3D Perspective Tilt + Dynamic Lighting + P03/P04 Pointer Sync
  const applyTileTilt = useCallback((mediaEl, clientX, clientY) => {
    const rect = mediaEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const py = Math.max(0, Math.min(1, (clientY - rect.top) / rect.height));
    const nx = (px - 0.5) * 2; // -1..1
    const ny = (py - 0.5) * 2; // -1..1

    const now = performance.now();
    const dt = Math.max(8, now - lastPointerRef.current.time);
    const dx = px - lastPointerRef.current.x;
    const dy = py - lastPointerRef.current.y;
    const speed = Math.min(1.2, (Math.hypot(dx, dy) / dt) * 26);

    lastPointerRef.current = { x: px, y: py, time: now };
    pointerRef.current.x = px;
    pointerRef.current.y = py;
    pointerRef.current.velocity = Math.max(pointerRef.current.velocity, speed);

    // Subtle luxury 3D tilt (max ±7.5 deg) & dynamic perspective shadow
    const rx = (-ny * 7.5).toFixed(2);
    const ry = (nx * 7.5).toFixed(2);
    const imgX = (-nx * 5).toFixed(2);
    const imgY = (-ny * 5).toFixed(2);
    const shadowX = (-nx * 10).toFixed(1);
    const shadowY = (14 - ny * 6).toFixed(1);

    gsap.to(mediaEl, {
      '--rx': `${rx}deg`,
      '--ry': `${ry}deg`,
      '--ty': '-4px',
      '--img-x': `${imgX}px`,
      '--img-y': `${imgY}px`,
      '--glare-x': `${(px * 100).toFixed(1)}%`,
      '--glare-y': `${(py * 100).toFixed(1)}%`,
      '--glare-op': 1,
      '--shadow-x': `${shadowX}px`,
      '--shadow-y': `${shadowY}px`,
      duration: 0.28,
      ease: 'power2.out',
      overwrite: 'auto',
    });

    if (gridRef.current) {
      gsap.to(gridRef.current, {
        '--active-rx': `${rx}deg`,
        '--active-ry': `${ry}deg`,
        '--active-ty': '-4px',
        duration: 0.28,
        ease: 'power2.out',
        overwrite: 'auto',
      });
    }
  }, []);

  const handleTileEnter = useCallback(
    (category, mediaEl, e) => {
      if (!gridRef.current) return;
      const gridRect = gridRef.current.getBoundingClientRect();
      const mediaRect = mediaEl.getBoundingClientRect();

      // Measure un-tilted layout coordinates relative to .product-collection__grid
      const rect = {
        left: mediaRect.left - gridRect.left,
        top: mediaRect.top - gridRect.top,
        width: mediaEl.offsetWidth || mediaRect.width,
        height: mediaEl.offsetHeight || mediaRect.height,
      };

      lastPointerRef.current = { x: 0.5, y: 0.5, time: performance.now() };
      pointerRef.current.velocity = 0.55; // Gentle entry ripple impulse
      applyTileTilt(mediaEl, e.clientX, e.clientY);

      setActiveTile({
        id: category.id,
        image: category.image,
        rect,
      });
    },
    [applyTileTilt]
  );

  const handleTileMove = useCallback(
    (_category, mediaEl, e) => {
      applyTileTilt(mediaEl, e.clientX, e.clientY);
    },
    [applyTileTilt]
  );

  const handleTileLeave = useCallback((category, mediaEl) => {
    gsap.to(mediaEl, {
      '--rx': '0deg',
      '--ry': '0deg',
      '--ty': '0px',
      '--img-x': '0px',
      '--img-y': '0px',
      '--glare-op': 0,
      '--shadow-x': '0px',
      '--shadow-y': '10px',
      duration: 0.55,
      ease: 'elastic.out(1, 0.65)',
      overwrite: 'auto',
    });

    if (gridRef.current) {
      gsap.to(gridRef.current, {
        '--active-rx': '0deg',
        '--active-ry': '0deg',
        '--active-ty': '0px',
        duration: 0.45,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }

    setActiveTile((prev) => (prev?.id === category.id ? null : prev));
  }, []);

  // P05 — Magnetic Marketplace CTA
  const magneticCtaRef = useMagnetic({
    strength: 0.25,
    maxOffset: 8,
    disabled: !isInteractive3D || !marketplaceNavigation,
  });

  const headingText = isKorean
    ? '이번 여행에 무엇이 필요하신가요?'
    : 'Bạn cần gì cho chuyến đi?';
  const unavailableLabel = isKorean ? '준비 중' : 'Đang chuẩn bị';
  const mpTitle = isKorean
    ? '모든 여행 서비스를 한곳에서'
    : 'Tất cả dịch vụ tại một nơi';
  const mpDesc = isKorean
    ? '당신의 여정에 꼭 맞는 서비스를 자유롭게 선택해 보세요.'
    : 'Lựa chọn dịch vụ phù hợp cho hành trình của bạn.';
  const mpCta = isKorean ? '마켓플레이스 둘러보기' : 'Khám phá Marketplace';

  const handleSelectUpcoming = (categoryTitle) => {
    setUpcomingNotice(
      isKorean
        ? `${categoryTitle} 카테고리는 현재 오픈 준비 중입니다.`
        : `Danh mục "${categoryTitle}" hiện đang được chuẩn bị mở bán.`
    );
  };

  return (
    <section
      ref={sectionRef}
      className="product-collection"
      id="product-collection"
      aria-labelledby="product-collection-title"
    >
      <div className="product-collection__inner">
        <header className="product-collection__intro">
          <span className="product-collection__mask-clip">
            <p className="product-collection__eyebrow" lang="en">
              SUPER EZ TRAVEL SHOP
            </p>
          </span>
          <span className="product-collection__mask-clip">
            <h2 id="product-collection-title">{headingText}</h2>
          </span>
        </header>

        <div ref={gridRef} className="product-collection__grid-stage">
          <ul className="product-collection__grid">
            {visibleCategories.map((category) => (
              <CategoryTile
                key={category.id}
                category={category}
                locale={locale}
                unavailableLabel={unavailableLabel}
                onSelectUpcoming={handleSelectUpcoming}
                isInteractive3D={isInteractive3D}
                onTileEnter={handleTileEnter}
                onTileMove={handleTileMove}
                onTileLeave={handleTileLeave}
              />
            ))}
          </ul>

          {/* Single-renderer WebGL Stage (P03 Liquid Image Shader + P04 Animated 3D Travel Objects) */}
          {isInteractive3D && (
            <ProductCollectionWebGL
              activeTile={activeTile}
              pointerRef={pointerRef}
              isSectionVisible={isSectionVisible}
              prefersReducedMotion={prefersReducedMotion}
            />
          )}
        </div>

        {upcomingNotice && (
          <p className="product-collection__notice" role="status">
            {upcomingNotice}
          </p>
        )}

        <div className="product-collection__marketplace">
          <div className="product-collection__mp-lead">
            <div className="product-collection__mp-icon">
              <SignatureShoppingBagIcon />
            </div>
            <div className="product-collection__mp-copy">
              <h3>{mpTitle}</h3>
              <p>{mpDesc}</p>
            </div>
          </div>

          <div className="product-collection__mp-action">
            {marketplaceNavigation ? (
              <Link
                ref={magneticCtaRef}
                className="product-collection__mp-cta"
                to={marketplaceNavigation}
              >
                <span className="product-collection__mp-sweep" aria-hidden="true" />
                <span className="product-collection__mp-cta-text">{mpCta}</span>
                <ArrowRight size={16} aria-hidden="true" className="product-collection__mp-arrow" />
              </Link>
            ) : (
              <button
                className="product-collection__mp-cta product-collection__mp-cta--disabled"
                type="button"
                disabled
              >
                <span>{mpCta}</span>
                <small>{unavailableLabel}</small>
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
