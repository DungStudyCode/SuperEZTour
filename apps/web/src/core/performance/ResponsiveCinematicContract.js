import { useEffect, useState } from 'react';
import { useRenderingTier } from './AdaptiveRenderingEngine.js';

/**
 * WEB-PERF-08 — Shared Responsive Cinematic Contract
 *
 * Enforces the global Super EZ Tour product standard:
 *   ONE WEBSITE · ONE DESIGN · ONE EXPERIENCE · ALL SCREEN SIZES · ALL EFFECTS.
 *
 * - Responsive layout adapts framing, typography, pin distance, travel distance,
 *   and safe areas (`100dvh`), while ALWAYS preserving all animation phases,
 *   scene transitions, depth masks, parallax, particles, and reverse scroll.
 * - ONLY `prefers-reduced-motion: reduce` activates static fallback mode.
 * - NEVER disables cinematic animations based on screen width, screen height,
 *   aspect ratio, touch capability, mobile detection, or performance tier.
 */
export const CINEMATIC_PROFILES = Object.freeze({
  DESKTOP: 'desktop',
  TABLET: 'tablet',
  MOBILE_PORTRAIT: 'mobile-portrait',
  MOBILE_LANDSCAPE: 'mobile-landscape',
});

export function getResponsiveCinematicProfile({
  width = typeof window !== 'undefined' ? window.innerWidth : 1440,
  height = typeof window !== 'undefined' ? window.innerHeight : 900,
  reducedMotion = false,
} = {}) {
  const w = Math.max(240, Math.round(Number(width) || 1440));
  const h = Math.max(240, Math.round(Number(height) || 900));
  const isReduced = Boolean(reducedMotion);

  let profile = CINEMATIC_PROFILES.DESKTOP;
  if (h <= 500 && w > h) {
    profile = CINEMATIC_PROFILES.MOBILE_LANDSCAPE;
  } else if (w <= 767) {
    profile = CINEMATIC_PROFILES.MOBILE_PORTRAIT;
  } else if (w <= 1024) {
    profile = CINEMATIC_PROFILES.TABLET;
  }

  const scrollScale =
    profile === CINEMATIC_PROFILES.DESKTOP
      ? 1.0
      : profile === CINEMATIC_PROFILES.TABLET
        ? 0.78
        : profile === CINEMATIC_PROFILES.MOBILE_PORTRAIT
          ? 0.66
          : 0.56;

  const motionScale =
    profile === CINEMATIC_PROFILES.DESKTOP
      ? 1.0
      : profile === CINEMATIC_PROFILES.TABLET
        ? 0.86
        : profile === CINEMATIC_PROFILES.MOBILE_PORTRAIT
          ? 0.74
          : 0.64;

  const scalePinVh = (desktopVh, minVh = 110) =>
    Math.max(minVh, Math.round(Number(desktopVh || 100) * scrollScale));

  return Object.freeze({
    profile,
    width: w,
    height: h,
    reducedMotion: isReduced,
    // Architectural invariant: ONLY prefers-reduced-motion disables animations
    useStaticFallback: isReduced,
    isDesktop: profile === CINEMATIC_PROFILES.DESKTOP,
    isTablet: profile === CINEMATIC_PROFILES.TABLET,
    isMobilePortrait: profile === CINEMATIC_PROFILES.MOBILE_PORTRAIT,
    isMobileLandscape: profile === CINEMATIC_PROFILES.MOBILE_LANDSCAPE,
    isMobile:
      profile === CINEMATIC_PROFILES.MOBILE_PORTRAIT ||
      profile === CINEMATIC_PROFILES.MOBILE_LANDSCAPE,
    isCompact: profile !== CINEMATIC_PROFILES.DESKTOP,
    useCompactDock: w <= 900 || h <= 520,
    scrollScale,
    motionScale,
    scalePinVh,
  });
}

export function useResponsiveCinematicProfile() {
  const { reducedMotion } = useRenderingTier();
  const [state, setState] = useState(() =>
    getResponsiveCinematicProfile({ reducedMotion })
  );

  useEffect(() => {
    setState((prev) => {
      const next = getResponsiveCinematicProfile({ reducedMotion });
      if (
        prev.profile === next.profile &&
        prev.reducedMotion === next.reducedMotion &&
        prev.useCompactDock === next.useCompactDock
      ) {
        return prev;
      }
      return next;
    });
  }, [reducedMotion]);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    let rafId = 0;

    const sync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const next = getResponsiveCinematicProfile({ reducedMotion });
        setState((prev) => {
          // Only trigger React re-render when semantic profile bucket or reducedMotion changes —
          // never thrash or reset timelines on minor pixel resizes or mobile URL bar collapse!
          if (
            prev.profile === next.profile &&
            prev.reducedMotion === next.reducedMotion &&
            prev.useCompactDock === next.useCompactDock
          ) {
            return prev;
          }
          return next;
        });
      });
    };

    window.addEventListener('resize', sync, { passive: true });
    window.addEventListener('orientationchange', sync, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', sync);
      window.removeEventListener('orientationchange', sync);
    };
  }, [reducedMotion]);

  return state;
}
