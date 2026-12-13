import React, { useLayoutEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useLanguage } from '../../../../context/LanguageContext';
import { getCommerceGatewayConfig } from './da-nang.commerce-gateway';
import { CommerceGatewayIcon, GatewayArrowIcon } from './CommerceGatewayIcons';
import './DestinationCommerceGateway.css';

gsap.registerPlugin(ScrollTrigger);

function isReducedMotionPreferred() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Super EZ Tour — WEB-UX-15 · Reusable Destination Discovery-to-Commerce Gateway
 *
 * Luxury Travel Editorial transition bridge positioned between Screen 06 (Culinary Journey)
 * and Screen 07 (Signature Ending). Configurable per destination via `config` or `destinationId`.
 *
 * Scroll choreography:
 * - Natural scrubbed GSAP ScrollTrigger transitions (`refreshPriority: -10`, no long pin, no wheel lock)
 * - Typography line-masking reveal
 * - Staggered image clip-path reveals + subtle multi-layer scroll parallax
 * - Primary Brand Orange CTA reveals cleanly after the service collection completes
 * - Full reverse-scroll restoration & prefers-reduced-motion accessibility
 */
const DestinationCommerceGateway = ({
  destinationId = 'da-nang',
  config: configOverride,
  id = 'discovery-itinerary-bridge',
}) => {
  const { isKorean } = useLanguage();
  const lang = isKorean ? 'ko' : 'vi';

  const config = useMemo(
    () => configOverride || getCommerceGatewayConfig(destinationId),
    [configOverride, destinationId]
  );

  const sectionRef = useRef(null);
  const headerRef = useRef(null);
  const gridRef = useRef(null);
  const ctaStageRef = useRef(null);

  useLayoutEffect(() => {
    const sectionEl = sectionRef.current;
    if (!sectionEl || typeof window === 'undefined') return undefined;

    if (isReducedMotionPreferred()) {
      return undefined;
    }

    const ctx = gsap.context(() => {
      // 1. Typography Line-Masking Reveal (scrubbed & reversible)
      const eyebrow = sectionEl.querySelector('.dcg-eyebrow');
      const titleLines = sectionEl.querySelectorAll('.dcg-title-line-inner');
      const lead = sectionEl.querySelector('.dcg-lead');

      const headerTl = gsap.timeline({
        scrollTrigger: {
          trigger: headerRef.current || sectionEl,
          start: 'top 92%',
          end: 'top 48%',
          scrub: 0.55,
          invalidateOnRefresh: true,
          refreshPriority: -10,
        },
      });

      if (eyebrow) {
        headerTl.fromTo(
          eyebrow,
          { opacity: 0, y: 18 },
          { opacity: 1, y: 0, duration: 0.35, ease: 'power2.out' },
          0
        );
      }

      if (titleLines.length > 0) {
        titleLines.forEach((line, idx) => {
          headerTl.fromTo(
            line,
            {
              yPercent: 105,
              clipPath: 'inset(0% 0% 100% 0%)',
              opacity: 0,
            },
            {
              yPercent: 0,
              clipPath: 'inset(0% 0% 0% 0%)',
              opacity: 1,
              duration: 0.6,
              ease: 'power3.out',
              immediateRender: true,
            },
            0.08 + idx * 0.14
          );
        });
      }

      if (lead) {
        headerTl.fromTo(
          lead,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.45, ease: 'power2.out', immediateRender: true },
          0.38
        );
      }

      // 2. Service Groups Staggered Clip-Path Reveal (per-card explicit tween so all 5 stay 100% synced)
      const cards = gsap.utils.toArray('.dcg-card', sectionEl);
      if (cards.length > 0) {
        const gridTl = gsap.timeline({
          scrollTrigger: {
            trigger: gridRef.current || sectionEl,
            start: 'top 92%',
            end: 'top 36%',
            scrub: 0.5,
            invalidateOnRefresh: true,
            refreshPriority: -10,
          },
        });

        cards.forEach((card, idx) => {
          gridTl.fromTo(
            card,
            {
              opacity: 0,
              y: 38,
              clipPath: 'inset(10% 0% 12% 0% round 16px)',
            },
            {
              opacity: 1,
              y: 0,
              clipPath: 'inset(0% 0% 0% 0% round 16px)',
              duration: 0.62,
              ease: 'power3.out',
              immediateRender: true,
            },
            idx * 0.1
          );
        });

        // 3. Subtle Multi-Layer Scroll Parallax on Editorial Images
        cards.forEach((card, index) => {
          const mediaWrap = card.querySelector('.dcg-card__media-parallax');
          if (!mediaWrap) return;
          const shift = index < 2 ? 5.5 : 4.5;
          gsap.fromTo(
            mediaWrap,
            { yPercent: -shift },
            {
              yPercent: shift,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
                invalidateOnRefresh: true,
                refreshPriority: -10,
              },
            }
          );
        });
      }

      // 4. Primary CTA Stage Reveal (appears cleanly after the service collection completes)
      const ctaStage = ctaStageRef.current;
      if (ctaStage) {
        const ctaParts = gsap.utils.toArray('.dcg-cta-reveal', ctaStage);
        const ctaTl = gsap.timeline({
          scrollTrigger: {
            trigger: ctaStage,
            start: 'top 96%',
            end: 'top 72%',
            scrub: 0.45,
            invalidateOnRefresh: true,
            refreshPriority: -10,
          },
        });
        ctaParts.forEach((part, idx) => {
          ctaTl.fromTo(
            part,
            { opacity: 0, y: 24 },
            {
              opacity: 1,
              y: 0,
              duration: 0.55,
              ease: 'power3.out',
              immediateRender: true,
            },
            idx * 0.1
          );
        });
      }
    }, sectionRef);

    // Sync ScrollTrigger coordinates whenever upstream lazy-loaded pin-spacers settle
    // or as the user approaches this gateway section.
    let refreshTimer = null;
    const scheduleRefresh = () => {
      if (refreshTimer !== null) window.clearTimeout(refreshTimer);
      refreshTimer = window.setTimeout(() => {
        refreshTimer = null;
        ScrollTrigger.sort();
        ScrollTrigger.refresh();
      }, 100);
    };

    let io = null;
    if (typeof IntersectionObserver !== 'undefined') {
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            scheduleRefresh();
          }
        },
        { rootMargin: '600px 0px', threshold: 0 }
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
      ctx.revert();
    };
  }, [config]);

  const headlineLines = config.headlineLines[lang] || config.headlineLines.vi;
  const serviceGroups = Array.isArray(config.serviceGroups) ? config.serviceGroups : [];

  return (
    <section
      ref={sectionRef}
      id={id}
      className={`dcg-gateway dcg-gateway--count-${serviceGroups.length}`}
      data-destination-gateway={config.destinationId}
      lang={lang}
      aria-labelledby="dcg-gateway-headline"
    >
      {/* Subtle architectural transition seam from Warm Ivory Culinary Journey into Deep Navy */}
      <div className="dcg-gateway__seam" aria-hidden="true">
        <span className="dcg-gateway__seam-line" />
        <span className="dcg-gateway__seam-diamond" />
        <span className="dcg-gateway__seam-line" />
      </div>

      <div className="dcg-gateway__ambient" aria-hidden="true" />

      <div className="dcg-gateway__container">
        {/* Editorial Header */}
        <header ref={headerRef} className="dcg-header">
          <p className="dcg-eyebrow">
            <span className="dcg-eyebrow__dot" aria-hidden="true" />
            <span>{config.eyebrow[lang]}</span>
          </p>

          <h2 id="dcg-gateway-headline" className="dcg-title">
            {headlineLines.map((line, idx) => (
              <span key={idx} className="dcg-title-line">
                <span
                  className={`dcg-title-line-inner ${
                    idx === 1 ? 'dcg-title-line-inner--accent' : ''
                  }`}
                >
                  {line}
                </span>
              </span>
            ))}
          </h2>

          {config.lead?.[lang] && <p className="dcg-lead">{config.lead[lang]}</p>}
        </header>

        {/* Asymmetric Editorial Service Collection */}
        <div
          ref={gridRef}
          className="dcg-grid"
          role="list"
          aria-label={
            lang === 'ko' ? '다낭 여행 서비스 카테고리' : 'Các nhóm dịch vụ du lịch Đà Nẵng'
          }
        >
          {serviceGroups.map((group) => {
            const title = group.title[lang];
            const subtitle = group.subtitle?.[lang] || '';
            const description = group.description[lang];
            const altText = group.media?.alt?.[lang] || title;

            return (
              <article
                key={group.id}
                role="listitem"
                className={`dcg-card dcg-card--${group.layoutRole || 'trio'}`}
                data-service-group={group.id}
              >
                <Link
                  to={group.to}
                  className="dcg-card__link"
                  aria-label={`${title} — ${config.cardCtaLabel[lang]}`}
                >
                  <div className="dcg-card__media" aria-hidden="true">
                    <div className="dcg-card__media-parallax">
                      <img
                        src={group.media.src}
                        alt={altText}
                        className="dcg-card__img"
                        style={{ objectPosition: group.media.objectPosition || '50% 50%' }}
                        loading="eager"
                        decoding="async"
                      />
                    </div>
                  </div>

                  {/* Localized lower legibility feather only — preserves upper photo clarity & true color */}
                  <div className="dcg-card__legibility" aria-hidden="true" />
                  <div className="dcg-card__frame" aria-hidden="true" />

                  <div className="dcg-card__top">
                    <span className="dcg-card__index">{group.index}</span>
                    <span className="dcg-card__icon-badge">
                      <CommerceGatewayIcon type={group.icon} size={22} />
                    </span>
                  </div>

                  <div className="dcg-card__content">
                    {subtitle && <span className="dcg-card__subtitle">{subtitle}</span>}
                    <div className="dcg-card__title-row">
                      <h3 className="dcg-card__title">{title}</h3>
                      <span className="dcg-card__arrow" aria-hidden="true">
                        <GatewayArrowIcon size={18} />
                      </span>
                    </div>
                    <p className="dcg-card__desc">{description}</p>
                  </div>
                </Link>
              </article>
            );
          })}
        </div>

        {/* Prominent Primary Conversion Stage (Brand Orange CTA + Private Tour Slogan) */}
        <div ref={ctaStageRef} className="dcg-cta-stage">
          <div className="dcg-cta-divider dcg-cta-reveal" aria-hidden="true">
            <span className="dcg-cta-divider__line" />
            <span className="dcg-cta-divider__dot" />
            <span className="dcg-cta-divider__line" />
          </div>

          <div className="dcg-cta-actions dcg-cta-reveal">
            <Link to={config.primaryRoute} className="dcg-primary-cta">
              <span className="dcg-primary-cta__sheen" aria-hidden="true" />
              <span className="dcg-primary-cta__label">{config.primaryCta[lang]}</span>
              <span className="dcg-primary-cta__arrow" aria-hidden="true">
                <GatewayArrowIcon size={20} />
              </span>
            </Link>
          </div>

          <p className="dcg-slogan dcg-cta-reveal">{config.slogan[lang]}</p>
        </div>
      </div>
    </section>
  );
};

export default DestinationCommerceGateway;
