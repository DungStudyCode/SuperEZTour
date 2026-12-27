import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Sparkles, Compass, ShieldCheck, ArrowDown, ChevronRight } from 'lucide-react';
import { getDaNangMediaSrc } from '../../data/media/da-nang.media';
import {
  bindScrollDrivenParallax,
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  useRenderingTier,
} from '../../../../core/performance';
import './AirplanePortalScene.css';

gsap.registerPlugin(ScrollTrigger);

const MOBILE_MEDIA_QUERY = '(max-width: 767px)';

const clamp01 = (v) => (v <= 0 ? 0 : v >= 1 ? 1 : v);
const rangeProgress = (p, start, end) => clamp01((p - start) / Math.max(0.0001, end - start));
const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
const lerp = (a, b, t) => a + (b - a) * t;

const AirplanePortalScene = ({ heroData, onPrimaryAction }) => {
  const trackRef = useRef(null);
  const containerRef = useRef(null);
  const cabinFrameRef = useRef(null);
  const portalMaskRef = useRef(null);
  const journeyContainerRef = useRef(null);

  // 4 Journey Stages refs
  const stage1Ref = useRef(null);
  const stage2Ref = useRef(null);
  const stage3Ref = useRef(null);
  const stage4Ref = useRef(null);
  const transitFogRef = useRef(null);
  const ambientLightRef = useRef(null);
  const vignetteRef = useRef(null);

  // Cloud parallax layers
  const cloudLayer1Ref = useRef(null);
  const cloudLayer2Ref = useRef(null);

  // Hero revealed content
  const contentLayerRef = useRef(null);
  const typographyRef = useRef(null);
  const badgesRef = useRef(null);
  const titleWordsRef = useRef([]);
  const taglineRef = useRef(null);
  const leadRef = useRef(null);

  const ctaGroupRef = useRef(null);
  const ctaPrimaryRef = useRef(null);
  const ctaGhostRef = useRef(null);

  const quickStatsRef = useRef(null);
  const statColsRef = useRef([]);
  const statNumRefs = useRef([]);
  const statDividersRef = useRef([]);
  const scrollIndicatorRef = useRef(null);

  const hasCountedUpRef = useRef(false);
  const isMobileStickyActiveRef = useRef(false);

  const [isMobileViewport, setIsMobileViewport] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(MOBILE_MEDIA_QUERY).matches
      : false
  );

  const { reducedMotion } = useRenderingTier();

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia(MOBILE_MEDIA_QUERY);
    const onChange = (e) => setIsMobileViewport(e.matches);
    setIsMobileViewport(mq.matches);
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  // Dynamic Title splitting for Vietnamese accent-safe Text Mask Reveal
  const heroTitle = heroData?.title || 'ĐÀ NẴNG';
  const titleWords = heroTitle.split(' ');

  // Images for the 4 cinematic journey stages (WEB-PERF-03 · Local DA_NANG_MEDIA_REGISTRY WebP)
  const stageImages = {
    stage1: heroData?.introJourney?.stage1 || getDaNangMediaSrc('city-arrival-panorama'),
    stage2: heroData?.introJourney?.stage2 || getDaNangMediaSrc('mountain-hai-van-cloud'),
    stage3: heroData?.introJourney?.stage3 || getDaNangMediaSrc('attraction-golden-bridge-clouds'),
    stage4:
      heroData?.introJourney?.stage4 ||
      heroData?.posterImage ||
      getDaNangMediaSrc('panorama-bay-mountains'),
  };

  const stage1ImgProps = getResponsiveImageProps(stageImages.stage1, {
    preset: 'hero',
    priority: !reducedMotion,
  });
  const stage2ImgProps = getResponsiveImageProps(stageImages.stage2, {
    preset: 'hero',
    priority: isMobileViewport && !reducedMotion,
  });
  const stage3ImgProps = getResponsiveImageProps(stageImages.stage3, {
    preset: 'hero',
    priority: isMobileViewport && !reducedMotion,
  });
  const stage4ImgProps = getResponsiveImageProps(stageImages.stage4, {
    preset: 'hero',
    priority: reducedMotion || isMobileViewport,
  });

  // Pre-decode all 4 SC01 stage images on mount so zero decode hitch occurs during swipe
  useEffect(() => {
    const imgs = containerRef.current?.querySelectorAll('img.portal-bg-img');
    if (!imgs || imgs.length === 0) return;
    imgs.forEach((img) => {
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
    });
  }, [stageImages.stage1, stageImages.stage2, stageImages.stage3, stageImages.stage4]);

  // EF-19 — Universal Cabin Multi-Plane Parallax (Mouse, Pen, Touch & Scroll-Driven — preserves exact cabin design)
  useEffect(() => {
    if (reducedMotion) return undefined;

    const applyCabinOffset = (xNorm, yNorm, duration = 1.1) => {
      if (isMobileStickyActiveRef.current) return;
      if (journeyContainerRef.current) {
        gsap.to(journeyContainerRef.current, {
          x: xNorm * 10,
          y: yNorm * 7,
          duration,
          ease: 'power1.out',
          overwrite: 'auto',
        });
      }
      if (cabinFrameRef.current) {
        gsap.to(cabinFrameRef.current, {
          x: xNorm * -4,
          y: yNorm * -3,
          duration,
          ease: 'power1.out',
          overwrite: 'auto',
        });
      }
    };

    const settleCabin = () => applyCabinOffset(0, 0, 0.9);

    const handlePointerMove = (e) => {
      if (isMobileStickyActiveRef.current || window.scrollY > 240) return;
      const { innerWidth, innerHeight } = window;
      if (!innerWidth || !innerHeight) return;
      const xNorm = Math.max(-1, Math.min(1, (e.clientX / innerWidth - 0.5) * 2));
      const yNorm = Math.max(-1, Math.min(1, (e.clientY / innerHeight - 0.5) * 2));
      applyCabinOffset(xNorm, yNorm, e.pointerType === 'touch' ? 0.55 : 1.4);
    };

    const handlePointerEnd = (e) => {
      if (e.pointerType === 'touch') settleCabin();
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerMove, { passive: true });
    window.addEventListener('pointerup', handlePointerEnd, { passive: true });
    window.addEventListener('pointercancel', handlePointerEnd, { passive: true });

    const unbindScroll = bindScrollDrivenParallax({
      targetEl: containerRef.current,
      disabled: reducedMotion,
      onUpdate: ({ nx, ny }) => {
        if (!isMobileStickyActiveRef.current && window.scrollY <= 360) {
          applyCabinOffset(nx * 0.85, ny * 0.85, 0.65);
        }
      },
      onSettle: settleCabin,
      settleDelayMs: 280,
    });

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerEnd);
      window.removeEventListener('pointercancel', handlePointerEnd);
      unbindScroll();
    };
  }, [reducedMotion]);

  // Universal Magnetic / Tactile / Keyboard Focus Feedback for Cabin CTAs
  useEffect(() => {
    if (reducedMotion) return undefined;

    const setupMagnetic = (el) => {
      if (!el) return () => {};
      let touchPressed = false;

      const handleMove = (e) => {
        if (e.pointerType === 'touch') return;
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);

        gsap.to(el, {
          x: Math.max(-8, Math.min(8, relX * 0.22)),
          y: Math.max(-6, Math.min(6, relY * 0.22)),
          duration: 0.35,
          ease: 'power2.out',
          overwrite: 'auto',
        });
      };

      const handleDown = (e) => {
        if (e.pointerType !== 'touch') return;
        touchPressed = true;
        gsap.to(el, { scale: 0.965, y: 1.5, duration: 0.14, ease: 'power2.out', overwrite: 'auto' });
      };

      const handleLeave = () => {
        touchPressed = false;
        gsap.to(el, {
          x: 0,
          y: 0,
          scale: 1,
          duration: 0.55,
          ease: 'power3.out',
          overwrite: 'auto',
        });
      };

      const handleUp = () => {
        if (touchPressed) handleLeave();
      };

      const handleFocus = () => {
        if (typeof el.matches === 'function' && !el.matches(':focus-visible')) return;
        gsap.to(el, { y: -2, scale: 1.018, duration: 0.28, ease: 'power2.out', overwrite: 'auto' });
      };

      el.addEventListener('pointermove', handleMove, { passive: true });
      el.addEventListener('pointerleave', handleLeave, { passive: true });
      el.addEventListener('pointerdown', handleDown, { passive: true });
      el.addEventListener('pointerup', handleUp, { passive: true });
      el.addEventListener('pointercancel', handleUp, { passive: true });
      el.addEventListener('focus', handleFocus, { passive: true });
      el.addEventListener('blur', handleLeave, { passive: true });

      return () => {
        el.removeEventListener('pointermove', handleMove);
        el.removeEventListener('pointerleave', handleLeave);
        el.removeEventListener('pointerdown', handleDown);
        el.removeEventListener('pointerup', handleUp);
        el.removeEventListener('pointercancel', handleUp);
        el.removeEventListener('focus', handleFocus);
        el.removeEventListener('blur', handleLeave);
      };
    };

    const cleanup1 = setupMagnetic(ctaPrimaryRef.current);
    const cleanup2 = setupMagnetic(ctaGhostRef.current);

    return () => {
      cleanup1();
      cleanup2();
    };
  }, [reducedMotion]);

  // Verified Number Count-up (Runs exactly once per session)
  const triggerCountUp = () => {
    if (hasCountedUpRef.current) return;
    hasCountedUpRef.current = true;

    const stats = heroData?.quickStats || [];
    stats.forEach((st, idx) => {
      const el = statNumRefs.current[idx];
      if (!el) return;

      const raw = st.value || '';
      // Percentage with decimal (e.g. "99.8%")
      if (raw.includes('%')) {
        const num = parseFloat(raw);
        if (!isNaN(num)) {
          const obj = { val: Math.max(0, num - 15) };
          gsap.to(obj, {
            val: num,
            duration: 2.0,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = `${obj.val.toFixed(1)}%`;
            },
          });
          return;
        }
      }

      // Value with "+" (e.g. "30+ km")
      if (raw.includes('+')) {
        const match = raw.match(/(\d+)\s*\+\s*(.*)/);
        if (match) {
          const num = parseInt(match[1], 10);
          const suffix = match[2] ? `+ ${match[2]}` : '+';
          const obj = { val: 0 };
          gsap.to(obj, {
            val: num,
            duration: 1.8,
            ease: 'power2.out',
            onUpdate: () => {
              el.textContent = `${Math.round(obj.val)}${suffix}`;
            },
          });
          return;
        }
      }

      // Simple integer followed by text (e.g. "3 Di sản")
      const matchInt = raw.match(/^(\d+)\s*(.*)$/);
      if (matchInt && !raw.includes('-')) {
        const num = parseInt(matchInt[1], 10);
        const suffix = matchInt[2] ? ` ${matchInt[2]}` : '';
        const obj = { val: 0 };
        gsap.to(obj, {
          val: num,
          duration: 1.6,
          ease: 'power2.out',
          onUpdate: () => {
            el.textContent = `${Math.round(obj.val)}${suffix}`;
          },
        });
        return;
      }

      // Static fallback (e.g. "26°C - 29°C")
      el.textContent = raw;
    });
  };

  // Master Scroll Controller:
  // - Desktop (> 768px): Original GSAP ScrollTrigger pin + clip-path timeline (untouched)
  // - Mobile (<= 768px): WEB-DN-MOBILE-01 Native CSS sticky track + 1:1 rAF GPU compositor engine
  useLayoutEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);

    const setIntroHidden = (hide) => {
      if (typeof document === 'undefined') return;
      if (hide) {
        document.documentElement.setAttribute('data-dn-intro-active', 'true');
      } else {
        document.documentElement.removeAttribute('data-dn-intro-active');
      }
    };

    // MOBILE GPU STICKY ENGINE (zero pin-spacer white band, zero scrub lag, zero blur, zero animated clip-path)
    if (isMobileViewport && !prefersReducedMotion) {
      isMobileStickyActiveRef.current = true;
      const trackEl = trackRef.current;
      const cabinEl = cabinFrameRef.current;
      const journeyEl = journeyContainerRef.current;
      const s1 = stage1Ref.current;
      const s2 = stage2Ref.current;
      const s3 = stage3Ref.current;
      const s4 = stage4Ref.current;
      const fogEl = transitFogRef.current;
      const lightEl = ambientLightRef.current;
      const vigEl = vignetteRef.current;
      const promptEl = scrollIndicatorRef.current;
      const contentEl = contentLayerRef.current;
      const badgesEl = badgesRef.current;
      const wordsEls = titleWordsRef.current.filter(Boolean);
      const taglineEl = taglineRef.current;
      const leadEl = leadRef.current;
      const cta1El = ctaPrimaryRef.current;
      const cta2El = ctaGhostRef.current;
      const statsEl = quickStatsRef.current;
      const statColEls = statColsRef.current.filter(Boolean);
      const statDivEls = statDividersRef.current.filter(Boolean);

      // Clear any residual GSAP inline styles from desktop mode
      if (portalMaskRef.current) {
        portalMaskRef.current.style.clipPath = 'none';
      }
      if (journeyEl) {
        journeyEl.style.transform = 'translate3d(0, 0, 0)';
      }

      const applyReveal = (el, t, dy = 18) => {
        if (!el) return;
        const e = easeOutCubic(t);
        el.style.opacity = e.toFixed(3);
        el.style.transform = `translate3d(0, ${(dy * (1 - e)).toFixed(2)}px, 0)`;
      };

      let lastIntroHidden = null;
      const applyMobileFrame = (p) => {
        // 0.00 - 0.13: Keep swipe cue crisp on entry, fade smoothly as camera zooms into window
        if (promptEl) {
          const promptFade = 1 - rangeProgress(p, 0.06, 0.13);
          promptEl.style.opacity = promptFade.toFixed(3);
          promptEl.style.transform = `translate3d(-50%, ${((1 - promptFade) * 18).toFixed(1)}px, 0)`;
          promptEl.style.pointerEvents = promptFade > 0.05 ? 'auto' : 'none';
        }

        // Hide FloatingActions throughout entire SC01 so hero stats hold completely clean
        const shouldHideFloating = p < 0.99;
        if (shouldHideFloating !== lastIntroHidden) {
          lastIntroHidden = shouldHideFloating;
          setIntroHidden(shouldHideFloating);
        }

        // Cabin oval window scale:
        // 0.00-0.15: steady full window (1.00 -> 1.03)
        // 0.15-0.40: camera approaches window (1.03 -> 1.38)
        // 0.40-0.70: continuous expansion past viewport edges (1.38 -> 4.65)
        if (cabinEl) {
          let scale;
          let opacity;
          if (p <= 0.15) {
            scale = lerp(1.0, 1.03, rangeProgress(p, 0, 0.15));
            opacity = 1;
          } else if (p <= 0.40) {
            const t = easeInOutCubic(rangeProgress(p, 0.15, 0.40));
            scale = lerp(1.03, 1.38, t);
            opacity = 1;
          } else if (p <= 0.70) {
            const t = easeInOutCubic(rangeProgress(p, 0.40, 0.70));
            scale = lerp(1.38, 4.65, t);
            opacity = 1 - rangeProgress(p, 0.56, 0.69);
          } else {
            scale = 4.65;
            opacity = 0;
          }
          cabinEl.style.transform = `scale3d(${scale.toFixed(3)}, ${scale.toFixed(3)}, 1)`;
          cabinEl.style.opacity = opacity.toFixed(3);
          cabinEl.style.visibility = opacity <= 0.005 ? 'hidden' : 'visible';
        }

        // Stage 1: Vivid My Khe Coastline (0.00 -> 0.36, zero ghosting before 0.24)
        if (s1) {
          const o = p <= 0.25 ? 1 : 1 - easeInOutCubic(rangeProgress(p, 0.25, 0.36));
          const sc = lerp(1.0, 1.12, rangeProgress(p, 0, 0.36));
          s1.style.opacity = o.toFixed(3);
          s1.style.transform = `scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;
          s1.style.visibility = o <= 0.005 ? 'hidden' : 'visible';
        }

        // Stage 2: Hai Van / Ba Na Mountains & Clouds (strictly hidden below 0.24!)
        if (s2) {
          const fadeIn = p < 0.24 ? 0 : easeOutCubic(rangeProgress(p, 0.24, 0.35));
          const fadeOut = easeInOutCubic(rangeProgress(p, 0.42, 0.54));
          const o = p < 0.42 ? fadeIn : 1 - fadeOut;
          const sc = lerp(1.12, 1.02, rangeProgress(p, 0.24, 0.54));
          s2.style.opacity = o.toFixed(3);
          s2.style.transform = `scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;
          s2.style.visibility = o <= 0.005 ? 'hidden' : 'visible';
        }

        // Stage 3: Golden Bridge Discovery (0.40 -> 0.77)
        if (s3) {
          const fadeIn = easeOutCubic(rangeProgress(p, 0.40, 0.52));
          const fadeOut = easeInOutCubic(rangeProgress(p, 0.67, 0.76));
          const o = p < 0.67 ? fadeIn : 1 - fadeOut;
          const sc = lerp(1.1, 1.02, rangeProgress(p, 0.40, 0.76));
          s3.style.opacity = o.toFixed(3);
          s3.style.transform = `scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;
          s3.style.visibility = o <= 0.005 ? 'hidden' : 'visible';
        }

        // Stage 4: Fullscreen Da Nang Bay Reveal & Hold (0.67 -> 1.00)
        if (s4) {
          const fadeIn = easeOutCubic(rangeProgress(p, 0.67, 0.77));
          const sc =
            p <= 0.85
              ? lerp(1.06, 1.0, easeOutCubic(rangeProgress(p, 0.67, 0.85)))
              : lerp(1.0, 1.045, rangeProgress(p, 0.85, 1.0));
          s4.style.opacity = fadeIn.toFixed(3);
          s4.style.transform = `scale3d(${sc.toFixed(3)}, ${sc.toFixed(3)}, 1)`;
          s4.style.visibility = fadeIn <= 0.005 ? 'hidden' : 'visible';
        }

        // Subtle atmospheric pulse during stage crossfades (no blur filter!)
        if (fogEl) {
          const pulse1 = Math.sin(rangeProgress(p, 0.22, 0.35) * Math.PI) * 0.45;
          const pulse2 = Math.sin(rangeProgress(p, 0.40, 0.53) * Math.PI) * 0.38;
          fogEl.style.opacity = Math.max(pulse1, pulse2).toFixed(3);
        }

        // Keep ocean/bridge vivid during intro (0.06), darken smoothly behind hero text at 0.69-0.84
        if (vigEl) {
          const vo = lerp(0.06, 0.86, easeOutCubic(rangeProgress(p, 0.69, 0.84)));
          vigEl.style.opacity = vo.toFixed(3);
        }

        if (lightEl) {
          lightEl.style.opacity = lerp(0, 0.6, rangeProgress(p, 0.70, 0.86)).toFixed(3);
        }

        // Hero content layer: non-interactive until revealed
        if (contentEl) {
          const cVisible = p >= 0.70;
          contentEl.style.visibility = cVisible ? 'visible' : 'hidden';
          contentEl.style.pointerEvents = p >= 0.82 ? 'auto' : 'none';
        }

        // Complete Hero reveal cleanly by 0.82 so 0.82 -> 1.00 is a pure readable hold
        applyReveal(badgesEl, rangeProgress(p, 0.69, 0.74), 12);
        wordsEls.forEach((wordEl, idx) => {
          const st = 0.70 + idx * 0.012;
          const t = easeOutCubic(rangeProgress(p, st, st + 0.06));
          wordEl.style.opacity = t.toFixed(3);
          wordEl.style.transform = `translate3d(0, ${(32 * (1 - t)).toFixed(1)}px, 0)`;
          wordEl.style.filter = 'none';
        });
        applyReveal(taglineEl, rangeProgress(p, 0.72, 0.77), 12);
        if (taglineEl) taglineEl.style.filter = 'none';
        applyReveal(leadEl, rangeProgress(p, 0.74, 0.78), 10);
        applyReveal(cta1El, rangeProgress(p, 0.75, 0.795), 12);
        applyReveal(cta2El, rangeProgress(p, 0.76, 0.805), 12);

        const statsT = rangeProgress(p, 0.765, 0.815);
        applyReveal(statsEl, statsT, 14);
        if (statsT > 0.05) triggerCountUp();
        statColEls.forEach((col, i) => {
          applyReveal(col, rangeProgress(p, 0.77 + i * 0.005, 0.81 + i * 0.005), 8);
        });
        statDivEls.forEach((div) => {
          div.style.opacity = statsT.toFixed(3);
          div.style.transform = `scaleY(${statsT.toFixed(3)})`;
        });
      };

      const computeProgress = () => {
        if (!trackEl) return 0;
        const rect = trackEl.getBoundingClientRect();
        const viewH = window.innerHeight || document.documentElement.clientHeight || 1;
        const maxScroll = Math.max(1, rect.height - viewH);
        return clamp01(-rect.top / maxScroll);
      };

      let rafId = null;
      const scheduleUpdate = () => {
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          applyMobileFrame(computeProgress());
        });
      };

      // Apply exact initial frame synchronously (handles mid-scene refresh cleanly!)
      applyMobileFrame(computeProgress());

      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', scheduleUpdate, { passive: true });
      window.addEventListener('orientationchange', scheduleUpdate, { passive: true });

      const containerEl = containerRef.current;
      return () => {
        isMobileStickyActiveRef.current = false;
        setIntroHidden(false);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        window.removeEventListener('scroll', scheduleUpdate);
        window.removeEventListener('resize', scheduleUpdate);
        window.removeEventListener('orientationchange', scheduleUpdate);
        // Reset inline styles cleanly if switching back to desktop viewport
        [cabinEl, s1, s2, s3, s4, fogEl, lightEl, vigEl, promptEl, contentEl, badgesEl, taglineEl, leadEl, cta1El, cta2El, statsEl, ...wordsEls, ...statColEls, ...statDivEls].forEach((el) => {
          if (el) {
            el.style.transform = '';
            el.style.opacity = '';
            el.style.visibility = '';
            el.style.pointerEvents = '';
            el.style.filter = '';
          }
        });
        releaseResponsiveImageListeners(containerEl);
      };
    }

    isMobileStickyActiveRef.current = false;
    setIntroHidden(false);

    const ctx = gsap.context(() => {
      const fullClip = 'ellipse(160% 160% at 50% 50%)';

      if (prefersReducedMotion) {
        gsap.set(portalMaskRef.current, { clipPath: fullClip });
        gsap.set([cabinFrameRef.current, scrollIndicatorRef.current, stage1Ref.current, stage2Ref.current, stage3Ref.current], {
          opacity: 0,
          pointerEvents: 'none',
        });
        gsap.set(stage4Ref.current, { opacity: 1, scale: 1 });
        gsap.set(ambientLightRef.current, { opacity: 0.45 });
        gsap.set([badgesRef.current, taglineRef.current, leadRef.current, ctaPrimaryRef.current, ctaGhostRef.current, quickStatsRef.current], {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
        });
        gsap.set(titleWordsRef.current, { opacity: 1, yPercent: 0, filter: 'blur(0px)' });
        const stats = heroData?.quickStats || [];
        stats.forEach((st, idx) => {
          const el = statNumRefs.current[idx];
          if (el && st?.value) el.textContent = st.value;
        });
        return;
      }

      // Desktop (> 768px) ellipse geometries (preserved bit-for-bit)
      const initialClip = 'ellipse(170px 240px at 50% 48%)';
      const stage1Clip = 'ellipse(180px 255px at 50% 48%)';
      const stage2Clip = 'ellipse(360px 480px at 50% 49%)';
      const stage2HoldClip = 'ellipse(460px 580px at 50% 49%)';
      const stage3Clip = 'ellipse(850px 1000px at 50% 50%)';

      // Set initial state
      gsap.set(portalMaskRef.current, { clipPath: initialClip });

      // Master Timeline:
      // Desktop: 550vh Intro + 200vh Hero Pin = +=750%
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: containerRef.current,
          start: 'top top',
          end: '+=750%',
          pin: true,
          scrub: 2,
          anticipatePin: 1,
        },
      });

      // =================================================================
      // PHASE 1: INTRO JOURNEY (t: 0.0 -> 72.0)
      // =================================================================

      // 0.0 -> 18.0: Approach Da Nang Coastline Hold (0% - 25% of Intro)
      tl.to(
        scrollIndicatorRef.current,
        { opacity: 0, y: 18, duration: 3, ease: 'power1.out' },
        0
      )
        .fromTo(
          portalMaskRef.current,
          { clipPath: initialClip },
          { clipPath: stage1Clip, duration: 18, ease: 'none' },
          0
        )
        .to(
          cabinFrameRef.current,
          { scale: 1.10, duration: 18, ease: 'none' },
          0
        )
        .to(
          stage1Ref.current,
          { scale: 1.08, duration: 18, ease: 'none' },
          0
        )
        .to(
          cloudLayer1Ref.current,
          { scale: 1.25, x: '-10%', duration: 18, ease: 'none' },
          0
        )
        .to(
          cloudLayer2Ref.current,
          { scale: 1.20, x: '10%', duration: 18, ease: 'none' },
          0
        )

        // 18.0 -> 29.0: Transit to Mountains (25% - 40% of Intro)
        .to(
          portalMaskRef.current,
          { clipPath: stage2Clip, duration: 11, ease: 'power1.inOut' },
          18
        )
        .to(
          cabinFrameRef.current,
          { scale: 1.9, opacity: 0.5, duration: 11, ease: 'power1.inOut' },
          18
        )
        .to(
          cloudLayer1Ref.current,
          { scale: 1.8, x: '-22%', opacity: 0.3, duration: 11, ease: 'power1.out' },
          18
        )
        .to(
          cloudLayer2Ref.current,
          { scale: 1.7, x: '22%', opacity: 0.3, duration: 11, ease: 'power1.out' },
          18
        )
        .fromTo(
          transitFogRef.current,
          { opacity: 0 },
          { opacity: 0.55, duration: 5, ease: 'power1.inOut' },
          18
        )
        .to(
          transitFogRef.current,
          { opacity: 0.05, duration: 6, ease: 'power1.inOut' },
          23
        )
        .to(
          stage1Ref.current,
          { scale: 1.18, opacity: 0, duration: 8, ease: 'power1.inOut' },
          19
        )
        .fromTo(
          stage2Ref.current,
          { opacity: 0, scale: 1.18 },
          { opacity: 1, scale: 1.08, duration: 8, ease: 'power1.out' },
          21
        )

        // 29.0 -> 47.0: Ba Na Hills Rainforest & Mountains Hold (40% - 65% of Intro)
        .to(
          stage2Ref.current,
          { scale: 1.16, duration: 18, ease: 'none' },
          29
        )
        .to(
          portalMaskRef.current,
          { clipPath: stage2HoldClip, duration: 18, ease: 'none' },
          29
        )
        .to(
          cabinFrameRef.current,
          { scale: 2.5, opacity: 0.35, duration: 18, ease: 'none' },
          29
        )

        // 47.0 -> 65.0: Discover & Approach Golden Bridge (65% - 90% of Intro)
        .to(
          transitFogRef.current,
          { opacity: 0.45, duration: 4, ease: 'power1.inOut' },
          47
        )
        .to(
          transitFogRef.current,
          { opacity: 0.0, duration: 5, ease: 'power1.inOut' },
          51
        )
        .to(
          stage2Ref.current,
          { scale: 1.25, opacity: 0, duration: 7, ease: 'power1.inOut' },
          47
        )
        .fromTo(
          stage3Ref.current,
          { opacity: 0, scale: 1.20 },
          { opacity: 1, scale: 1.08, duration: 7, ease: 'power1.out' },
          47
        )
        .to(
          stage3Ref.current,
          { scale: 1.15, duration: 12, ease: 'none' },
          53
        )
        .to(
          portalMaskRef.current,
          { clipPath: stage3Clip, duration: 18, ease: 'power1.inOut' },
          47
        )
        .to(
          cabinFrameRef.current,
          { scale: 3.8, opacity: 0.08, duration: 18, ease: 'power1.inOut' },
          47
        )
        .to(
          [cloudLayer1Ref.current, cloudLayer2Ref.current],
          { opacity: 0, duration: 8, ease: 'power1.out' },
          47
        )

        // 65.0 -> 72.0: Fullscreen Window Expansion (90% - 100% of Intro)
        .to(
          portalMaskRef.current,
          {
            clipPath: fullClip,
            borderRadius: '0px',
            duration: 6,
            ease: 'power2.inOut',
          },
          65
        )
        .to(
          cabinFrameRef.current,
          {
            scale: 4.4,
            opacity: 0,
            duration: 6,
            ease: 'power2.inOut',
          },
          65
        )
        .to(
          stage3Ref.current,
          {
            scale: 1.18,
            opacity: 0,
            duration: 5,
            ease: 'power1.inOut',
          },
          65
        )
        .fromTo(
          stage4Ref.current,
          { opacity: 0, scale: 1.04 },
          { opacity: 1, scale: 1.0, duration: 5, ease: 'power2.out' },
          65
        );

      // =================================================================
      // PHASE 2: HERO CINEMATIC GRAND REVEAL & HOLD (t: 72.0 -> 100.0)
      // Dedicated 200vh on Desktop (120vh on Mobile)
      // =================================================================

      // Background Motion: Slow Zoom (1.00 -> 1.075) & Vertical Camera Drift
      tl.to(
        stage4Ref.current,
        {
          scale: 1.075,
          y: '-2.5%',
          duration: 28,
          ease: 'none',
        },
        72
      )
        // Ambient Golden Sunlight Sweep across the Golden Bridge
        .fromTo(
          ambientLightRef.current,
          { opacity: 0 },
          { opacity: 0.65, duration: 10, ease: 'power1.inOut' },
          72
        )

        // 1. Badges Entrance
        .fromTo(
          badgesRef.current,
          { opacity: 0, y: 16 },
          { opacity: 1, y: 0, duration: 3.5, ease: 'power2.out' },
          72.5
        )

        // 2. Title "ĐÀ NẴNG" Text Mask Reveal (Staggered clusters, blur-to-clear)
        .fromTo(
          titleWordsRef.current,
          { yPercent: 110, filter: 'blur(10px)', opacity: 0 },
          {
            yPercent: 0,
            filter: 'blur(0px)',
            opacity: 1,
            duration: 5.5,
            stagger: 1.2,
            ease: 'power2.out',
          },
          74.5
        )

        // 3. Slogan "Beyond the Ordinary." (Fade-in with blur-to-clear)
        .fromTo(
          taglineRef.current,
          { opacity: 0, filter: 'blur(8px)', y: 18 },
          { opacity: 1, filter: 'blur(0px)', y: 0, duration: 4.5, ease: 'power2.out' },
          78.5
        )

        // 4. Description Lead
        .fromTo(
          leadRef.current,
          { opacity: 0, y: 15 },
          { opacity: 1, y: 0, duration: 3.5, ease: 'power2.out' },
          81.0
        )

        // 5. CTA Buttons Sequential Entrance
        .fromTo(
          ctaPrimaryRef.current,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 3.0, ease: 'power2.out' },
          82.5
        )
        .fromTo(
          ctaGhostRef.current,
          { opacity: 0, y: 22 },
          { opacity: 1, y: 0, duration: 3.0, ease: 'power2.out' },
          83.5
        )

        // 6. Quick Stats Reveal & Number Count-up Trigger
        .fromTo(
          quickStatsRef.current,
          { opacity: 0, y: 25 },
          {
            opacity: 1,
            y: 0,
            duration: 3.5,
            ease: 'power2.out',
            onStart: () => {
              triggerCountUp();
            },
          },
          85.0
        )
        // Staggered Stat Columns & Vertical Dividers
        .fromTo(
          statColsRef.current,
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 2.5, stagger: 0.5, ease: 'power2.out' },
          85.5
        )
        .fromTo(
          statDividersRef.current,
          { scaleY: 0, opacity: 0 },
          { scaleY: 1, opacity: 1, duration: 2.5, stagger: 0.4, ease: 'power2.out' },
          86.0
        );

      // =================================================================
      // 88.0 -> 100.0: PURE CINEMATIC HOLD (>40% of Hero Timeline)
      // All content remains 100% stable, readable, and interactive.
      // Background continues subtle drift until cleanly unpinning at 100.0.
      // =================================================================
    }, containerRef);

    const containerEl = containerRef.current;
    return () => {
      setIntroHidden(false);
      releaseResponsiveImageListeners(containerEl);
      ctx.revert();
    };
  }, [isMobileViewport, reducedMotion]);

  const scrollToNext = () => {
    const nextEl = document.getElementById('discover');
    if (nextEl) nextEl.scrollIntoView({ behavior: 'smooth' });
  };

  const scrollActionText =
    heroData?.scrollPrompt?.action || 'Cuộn để bắt đầu hành trình';
  const displayedScrollAction = isMobileViewport
    ? scrollActionText.replace(/cuộn chuột/gi, 'Vuốt lên')
    : scrollActionText;

  return (
    <div
      className={`portal-scene-track${reducedMotion ? ' is-reduced-motion' : ''}`}
      ref={trackRef}
    >
      <section className="portal-scene" ref={containerRef} id="hero-portal">
      {/* 3D Depth View (Seen through airplane window, expanding to fullscreen) */}
      <div className="portal-viewport" ref={portalMaskRef}>
        {/* Layered Cinematic Journey Container */}
        <div className="portal-journey-container" ref={journeyContainerRef}>
          {/* Giai đoạn 01: Approach Da Nang (0% - 25% of Intro) */}
          <div className="portal-journey-layer portal-layer-stage1" ref={stage1Ref}>
            <div className="portal-layer-inner portal-idle-drift">
              <img
                {...stage1ImgProps}
                alt="Toàn cảnh bờ biển Mỹ Khê và thành phố Đà Nẵng từ trên cao"
                className="portal-bg-img portal-img-stage1"
              />
            </div>
          </div>

          {/* Giai đoạn 02: Into the Mountains (25% - 40% of Intro) */}
          <div className="portal-journey-layer portal-layer-stage2" ref={stage2Ref}>
            <div className="portal-layer-inner">
              <img
                {...stage2ImgProps}
                alt="Núi rừng Bà Nà Hills trong sương mây"
                className="portal-bg-img portal-img-stage2"
              />
            </div>
          </div>

          {/* Giai đoạn 03: Discover & Approach Golden Bridge (65% - 90% of Intro) */}
          <div className="portal-journey-layer portal-layer-stage3" ref={stage3Ref}>
            <div className="portal-layer-inner">
              <img
                {...stage3ImgProps}
                alt="Toàn cảnh kiến trúc Cầu Vàng Bà Nà Hills"
                className="portal-bg-img portal-img-stage3"
              />
            </div>
          </div>

          {/* Giai đoạn 04: Welcome to Da Nang - Exact Hero Backdrop (90% - 100% of Intro & Hero Section) */}
          <div className="portal-journey-layer portal-layer-stage4" ref={stage4Ref}>
            <div className="portal-layer-inner">
              <img
                {...stage4ImgProps}
                alt="Toàn cảnh vịnh Đà Nẵng, đường bờ biển và núi rừng từ trên cao"
                className="portal-bg-img portal-img-stage4"
              />
            </div>
          </div>

          {/* Atmospheric Transit Mist & Fog Overlay */}
          <div className="portal-transit-fog" ref={transitFogRef} />

          {/* Ambient Warm Sunlight Drift for Hero Section */}
          <div className="portal-ambient-light" ref={ambientLightRef} />

          <div className="portal-vignette" ref={vignetteRef} />
        </div>

        {/* Floating Clouds Layer 1 */}
        <div className="portal-clouds portal-clouds-1" ref={cloudLayer1Ref} />

        {/* Floating Clouds Layer 2 */}
        <div className="portal-clouds portal-clouds-2" ref={cloudLayer2Ref} />

        {/* Cinematic Content (Revealed inside/after the portal) */}
        <div className="portal-content-layer" ref={contentLayerRef}>
          <div className="dest-container portal-inner-container">
            <div className="portal-typography-box" ref={typographyRef}>
              <div className="portal-badges-row" ref={badgesRef}>
                <span className="dest-badge dest-badge-gold">
                  <Sparkles size={13} />
                  <span>{heroData?.badge || 'SUPER EZ TOUR — VIETNAM'}</span>
                </span>
                <span className="dest-badge dest-badge-white">
                  <ShieldCheck size={13} />
                  <span>{heroData?.badgeSecondary || 'Tour Riêng 100% · Không Ghép Đoàn'}</span>
                </span>
              </div>

              <h1 className="portal-hero-title" aria-label={heroTitle}>
                {titleWords.map((word, idx) => (
                  <span key={idx} className="title-mask-wrapper">
                    <span
                      className="title-mask-word"
                      ref={(el) => (titleWordsRef.current[idx] = el)}
                    >
                      {word}
                    </span>
                    {idx < titleWords.length - 1 && (
                      <span className="title-mask-space">&nbsp;</span>
                    )}
                  </span>
                ))}
              </h1>

              <span className="portal-mobile-champagne-rule" aria-hidden="true" />

              <p className="portal-hero-tagline" ref={taglineRef}>
                {heroData?.subtitle || 'Beyond the Ordinary.'}
              </p>

              <p className="portal-hero-lead" ref={leadRef}>
                {heroData?.headline || 'Khám phá Đà Nẵng theo cách của riêng bạn.'}
              </p>
            </div>

            {/* CTAs with Magnetic Hover & Light Sweep */}
            <div className="portal-ctas-row" ref={ctaGroupRef}>
              <button
                type="button"
                className="dest-btn-primary portal-cta-btn"
                ref={ctaPrimaryRef}
                onClick={() => {
                  if (typeof onPrimaryAction === 'function') {
                    onPrimaryAction();
                    return;
                  }
                  const el = document.getElementById('trip-builder');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
              >
                <span className="cta-light-sweep-beam" aria-hidden="true" />
                <span>{heroData?.ctaPrimary || 'Thiết kế chuyến đi riêng'}</span>
                <Compass size={18} className="cta-icon-rotate" />
              </button>

              <button
                type="button"
                className="dest-btn-ghost portal-cta-ghost"
                ref={ctaGhostRef}
                onClick={scrollToNext}
              >
                <span>{heroData?.ctaGhost || 'Khám phá Đà Nẵng'}</span>
                <ChevronRight size={17} className="cta-icon-slide" />
              </button>
            </div>

            {/* Quick Stats with Number Count-up & Staggered Dividers */}
            <div className="portal-stats-strip" ref={quickStatsRef}>
              {(heroData?.quickStats || []).map((st, i) => (
                <div
                  key={i}
                  className="portal-stat-col"
                  ref={(el) => (statColsRef.current[i] = el)}
                >
                  <span
                    className="portal-stat-num"
                    ref={(el) => (statNumRefs.current[i] = el)}
                  >
                    {st.value}
                  </span>
                  <span className="portal-stat-name">{st.label}</span>
                  {i < (heroData?.quickStats || []).length - 1 && (
                    <span
                      className="portal-stat-divider"
                      ref={(el) => (statDividersRef.current[i] = el)}
                      aria-hidden="true"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Airplane Cabin & Oval Window Overlay Frame */}
      <div className="cabin-frame-overlay" ref={cabinFrameRef}>
        <div className="cabin-wall">
          <div className="cabin-window-oval">
            <div className="cabin-window-inner-bevel" />
            <div className="cabin-window-glass-glare" />
            <div className="cabin-window-shade-handle" />
          </div>
        </div>
      </div>

      {/* Improved Cinematic Interactive Scroll Prompt Widget */}
      <div className="portal-scroll-indicator" ref={scrollIndicatorRef} onClick={scrollToNext}>
        <div className="portal-scroll-card">
          <span className="portal-scroll-title">
            {heroData?.scrollPrompt?.title || 'Đà Nẵng đang chờ bạn.'}
          </span>
          <span className="portal-scroll-sub">{displayedScrollAction}</span>
        </div>
        <div className="portal-mouse-icon" aria-hidden="true">
          <div className="portal-mouse-wheel" />
        </div>
        <div className="portal-swipe-indicator" aria-hidden="true">
          <div className="portal-swipe-dot" />
        </div>
        <ArrowDown size={14} className="portal-arrow-pulse" />
      </div>
    </section>
    </div>
  );
};

export default AirplanePortalScene;
