import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { scheduleScrollTriggerRefresh } from './ViewportLazySection';
import './ScrollHoldSection.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * WEB-UX-02 — Global Scroll Hold Experience
 *
 * Adds an adaptive, non-overlapping 4-phase editorial reading hold to unpinned
 * Da Nang sections (Entrance -> Content Reveal -> Reading Hold -> Smooth Exit).
 *
 * Safety Guarantees:
 * - Never wraps sections that already own a dedicated ScrollTrigger pin.
 * - Automatically skips pinning if section height exceeds 96% of viewport height
 *   so tall sections always allow natural reading and scrolling.
 * - Reduces hold distance on Tablet (~45%); disables pinning on Mobile (< 768px)
 *   and under `prefers-reduced-motion: reduce`.
 * - Content stays 100% static (opacity: 1, y: 0) throughout Reading Hold (25%–85%)
 *   so text is crisp and all interactive controls remain immediately usable.
 */
const ScrollHoldSection = ({
  holdDesktopVh = 45,
  holdTabletVh = 22,
  sectionKey = '',
  children,
}) => {
  const triggerRef = useRef(null);
  const contentRef = useRef(null);
  const progressBarRef = useRef(null);

  useEffect(() => {
    const triggerEl = triggerRef.current;
    const contentEl = contentRef.current;
    if (!triggerEl || !contentEl || typeof window === 'undefined') {
      return undefined;
    }

    let mm = null;
    let resizeObserver = null;
    let lastMeasuredCanPin = null;
    let rebuildTimer = null;

    const setupScrollHold = () => {
      if (mm) {
        mm.revert();
        mm = null;
      }

      const vh = window.innerHeight || 900;
      const elHeight = contentEl.getBoundingClientRect().height;
      // Only pin when the entire section fits comfortably within the viewport
      const canPin = elHeight > 120 && elHeight <= vh * 0.96;
      lastMeasuredCanPin = canPin;

      mm = gsap.matchMedia();

      const buildTimeline = (holdVh) => {
        if (!canPin || holdVh <= 0) {
          // Tall section or zero-hold: gentle non-pinned entrance only, natural scroll
          gsap.fromTo(
            contentEl,
            { opacity: 0.92, y: 14 },
            {
              opacity: 1,
              y: 0,
              duration: 0.45,
              ease: 'power2.out',
              clearProps: 'transform,opacity',
              scrollTrigger: {
                trigger: triggerEl,
                start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            }
          );
          return;
        }

        const holdPx = Math.round((vh * holdVh) / 100);
        // Center shorter sections vertically; align near-viewport sections to top
        const pinStart = elHeight <= vh * 0.86 ? 'center center' : 'top top';

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: triggerEl,
            start: pinStart,
            end: `+=${holdPx}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.45,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onEnter: () => triggerEl.setAttribute('data-scroll-hold-active', 'true'),
            onEnterBack: () => triggerEl.setAttribute('data-scroll-hold-active', 'true'),
            onLeave: () => triggerEl.removeAttribute('data-scroll-hold-active'),
            onLeaveBack: () => triggerEl.removeAttribute('data-scroll-hold-active'),
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
              }
            },
          },
        });

        // Phase 1 & 2 (0% -> 18%): Entrance -> Content Reveal
        tl.fromTo(
          contentEl,
          { opacity: 0.94, y: 10 },
          { opacity: 1, y: 0, duration: 0.18, ease: 'power2.out' },
          0
        );

        // Phase 3 (18% -> 86%): Reading Hold — 100% static, zero blur, zero text shift
        tl.to(contentEl, { opacity: 1, y: 0, duration: 0.68, ease: 'none' }, 0.18);

        // Phase 4 (86% -> 100%): Smooth Exit — subtle handoff into next section
        tl.to(
          contentEl,
          { opacity: 0.96, y: -6, duration: 0.14, ease: 'power1.in' },
          0.86
        );
      };

      // Desktop (>= 1025px, reduced motion off)
      mm.add('(min-width: 1025px) and (prefers-reduced-motion: no-preference)', () => {
        buildTimeline(holdDesktopVh);
      });

      // Tablet (768px–1024px, reduced motion off): reduced hold distance
      mm.add(
        '(min-width: 768px) and (max-width: 1024px) and (prefers-reduced-motion: no-preference)',
        () => {
          buildTimeline(holdTabletVh);
        }
      );

      // Mobile (< 768px) or reduced motion: pure native scrolling (no ScrollTrigger pin)
      scheduleScrollTriggerRefresh(120);
    };

    // Wait one frame after mount so child section layout settles
    const initRaf = requestAnimationFrame(() => {
      setupScrollHold();
    });

    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        const vh = window.innerHeight || 900;
        const elHeight = contentEl.getBoundingClientRect().height;
        const nextCanPin = elHeight > 120 && elHeight <= vh * 0.96;

        if (nextCanPin !== lastMeasuredCanPin) {
          if (rebuildTimer) clearTimeout(rebuildTimer);
          rebuildTimer = setTimeout(() => {
            setupScrollHold();
          }, 160);
        } else {
          scheduleScrollTriggerRefresh(160);
        }
      });
      resizeObserver.observe(contentEl);
    }

    return () => {
      cancelAnimationFrame(initRaf);
      if (rebuildTimer) clearTimeout(rebuildTimer);
      resizeObserver?.disconnect();
      mm?.revert();
      triggerEl.removeAttribute('data-scroll-hold-active');
    };
  }, [holdDesktopVh, holdTabletVh]);

  return (
    <div
      ref={triggerRef}
      className="dn-scroll-hold"
      data-scroll-hold-section={sectionKey || undefined}
    >
      <div className="dn-scroll-hold__progress-track" aria-hidden="true">
        <div ref={progressBarRef} className="dn-scroll-hold__progress-bar" />
      </div>
      <div ref={contentRef} className="dn-scroll-hold__content">
        {children}
      </div>
    </div>
  );
};

export default ScrollHoldSection;
