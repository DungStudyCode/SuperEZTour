import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  bindScrollDrivenParallax,
  computeOptimalCanvasSize,
  createManagedRafLoop,
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  RENDERER_KINDS,
  useRenderingTier,
  useResponsiveCinematicProfile,
  useUniversalInput,
  useUniversalRenderer,
} from '../../../../core/performance';
import {
  clamp01,
  drawSeamlessOceanSkyBackdrop,
  REVEAL_END_PROGRESS,
  resolveIslandExpansionState,
  smoothstep,
} from './livingIslandExpansion';
import './PhuQuocLivingIslandScene.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * Lightweight optical 2D Canvas renderer for Living Island natural atmosphere:
 * - Soft dappled palm shadows drifting on white sand (00–30%)
 * - Delicate warm sunlight shafts filtering through parting fronds (06–28%)
 * - Shallow turquoise water caustics & shoreline swash on the beach (14–36%)
 * - Horizon-aware sunlit ocean shimmer strictly below `liveHorizon` (24–72%)
 *
 * Strictly governed by `createManagedRafLoop` (0/sec offscreen & tab hidden;
 * disabled ONLY when `prefers-reduced-motion: reduce`).
 */
function drawLivingAtmosphere(ctx, w, h, timeMs, state, isCompactBudget) {
  ctx.clearRect(0, 0, w, h);
  const t = timeMs * 0.001;
  const progress = state.progress;

  // Fade out all atmospheric overlays cleanly as Grand Island Hold locks in (66–74%)
  const stagePresence = 1 - smoothstep(0.66, 0.74, progress);
  if (stagePresence <= 0.01) return;

  // Beach-specific shadows & shoreline swash follow beach departure seamlessly
  const beachPresence = state.beachOpacity;

  // 1. Dappled Moving Palm Shadows across the sunlit lower-left white sand (00–30%)
  const shadowStrength = (1 - smoothstep(0.18, 0.3, progress)) * beachPresence;
  if (shadowStrength > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const bands = isCompactBudget ? 4 : 6;
    for (let i = 0; i < bands; i += 1) {
      const sway = Math.sin(t * 0.58 + i * 1.15) * w * 0.018;
      const sx = w * (0.04 + i * 0.085) + sway;
      const sy = h * (0.64 + (i % 3) * 0.09);
      const rx = w * (0.09 + (i % 2) * 0.04);
      const ry = h * 0.022;
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(-0.24 + Math.sin(t * 0.42 + i) * 0.045);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      grad.addColorStop(0, `rgba(26, 66, 56, ${(0.075 * shadowStrength).toFixed(4)})`);
      grad.addColorStop(0.65, `rgba(26, 66, 56, ${(0.03 * shadowStrength).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(26, 66, 56, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 2. Natural Soft Sunlight Glow filtering through parting tropical foliage (05–30%)
  const rayStrength =
    smoothstep(0.05, 0.15, progress) * (1 - smoothstep(0.22, 0.32, progress)) * beachPresence;
  if (rayStrength > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glowCount = isCompactBudget ? 2 : 3;
    for (let i = 0; i < glowCount; i += 1) {
      const drift = Math.sin(t * 0.35 + i * 1.9) * w * 0.022;
      const gx = w * (0.34 + i * 0.18) + drift;
      const gy = h * (0.24 + i * 0.07);
      const rx = w * (0.14 + (i % 2) * 0.04);
      const ry = h * 0.36;
      ctx.save();
      ctx.translate(gx, gy);
      ctx.rotate(-0.28);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      grad.addColorStop(0, `rgba(255, 250, 232, ${(0.11 * rayStrength).toFixed(4)})`);
      grad.addColorStop(0.5, `rgba(255, 240, 206, ${(0.045 * rayStrength).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(255, 240, 206, 0)');
      ctx.fillStyle = grad;
      ctx.scale(1, ry / rx);
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 3. Shallow Turquoise Water Caustics & Shoreline Swash on Beach (12–38%)
  const beachWaterStrength = smoothstep(0.12, 0.22, progress) * beachPresence;
  if (beachWaterStrength > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    const causticCount = isCompactBudget ? 12 : 22;
    for (let i = 0; i < causticCount; i += 1) {
      const seed = i * 1.6180339;
      const u = (seed * 3.7) % 1;
      const v = (seed * 5.3) % 1;
      const cx = w * (0.36 + u * 0.6) + Math.sin(t * 0.85 + seed * 4) * (w * 0.014);
      const cy = h * (0.55 + v * 0.39) + Math.cos(t * 0.72 + seed * 3) * (h * 0.008);
      const shorelineX = w * (0.2 + (cy / h - 0.5) * 1.05);
      if (cx < shorelineX) continue;

      const pulse = 0.55 + 0.45 * Math.sin(t * 1.45 + seed * 7.2);
      const radiusX = w * (0.018 + (i % 4) * 0.009) * (0.7 + v * 0.65);
      const radiusY = radiusX * 0.24;
      const alpha = (0.042 + 0.068 * pulse) * beachWaterStrength * (0.5 + v * 0.5);

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radiusX);
      grad.addColorStop(0, `rgba(218, 252, 248, ${alpha.toFixed(4)})`);
      grad.addColorStop(0.55, `rgba(101, 201, 195, ${(alpha * 0.42).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(101, 201, 195, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radiusX, radiusY, -0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    const swashPhase = (t * 0.24) % 1;
    const swashEnv = Math.sin(swashPhase * Math.PI);
    const swashShift = (swashPhase - 0.5) * w * 0.024;
    const foamNodes = isCompactBudget ? 4 : 6;
    for (let i = 0; i < foamNodes; i += 1) {
      const f = i / Math.max(1, foamNodes - 1);
      const fx = w * (0.24 + f * 0.42) + swashShift;
      const fy = h * (0.64 + f * 0.32) + swashShift * 0.28;
      const frx = w * (0.055 + f * 0.035);
      const fry = h * 0.016;
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(0.46);
      const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, frx);
      grad.addColorStop(0, `rgba(255, 255, 255, ${(0.16 * swashEnv * beachWaterStrength).toFixed(4)})`);
      grad.addColorStop(0.6, `rgba(224, 249, 246, ${(0.055 * swashEnv * beachWaterStrength).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(224, 249, 246, 0)');
      ctx.fillStyle = grad;
      ctx.scale(1, fry / frx);
      ctx.beginPath();
      ctx.arc(0, 0, frx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  // 4. Horizon-Aware Ocean Sunlight Sparkle Glints during Island Approach & Expansion (24–72%)
  const oceanGlintStrength = smoothstep(0.22, 0.34, progress) * stagePresence;
  if (oceanGlintStrength > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const minWaterY = Math.min(0.84, Math.max(0.54, state.liveHorizon + 0.22));
    const spanY = Math.max(0.12, 0.94 - minWaterY);
    const glintCount = isCompactBudget ? 10 : 18;
    for (let i = 0; i < glintCount; i += 1) {
      const gx = w * (0.08 + ((i * 0.293) % 0.84));
      const gy = h * (minWaterY + ((i * 0.173) % spanY));
      const twinkle = Math.max(0, Math.sin(t * 2.0 + i * 2.4) ** 5);
      if (twinkle < 0.1) continue;
      ctx.fillStyle = `rgba(255, 252, 240, ${(0.3 * twinkle * oceanGlintStrength).toFixed(4)})`;
      ctx.beginPath();
      ctx.ellipse(gx, gy, 3.0 + (i % 3) * 1.4, 1.0, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

/**
 * WEB-PQ-01 V2 + WEB-PQ-01-REFINE — PA5: THE LIVING ISLAND (SEAMLESS ISLAND EXPANSION)
 *
 * ONE ISLAND — ONE CONTINUOUS VISUAL — SEAMLESS EXPANSION.
 *
 *  00–14%: Protected Opening — Through the Palms
 *  14–24%: Protected Beach Reveal (palms part wide, bright turquoise shore)
 *  24–76%: Continuous Single-Island Expansion (`revealT` 0% -> 100%):
 *          - Phase A (00–15%): Distant Island appears small & organically blended on sea horizon
 *          - Phase B (15–40%): Island grows smoothly while beach & palms glide out of frame
 *          - Phase C (40–80%): Seamless continuous scale & translation on ONE GPU container
 *          - Phase D (80–100%): Grand Island Reveal decelerates & holds steady (before title)
 *  76–100%: Phase E — Protected Signature Welcome (THE PEARL ISLAND, depth-masked PHU QUOC,
 *           bright Pearl Sand Welcome Panel & CTAs)
 */
const PhuQuocLivingIslandScene = ({ destination, onOpenConsultModal }) => {
  const rootRef = useRef(null);
  const backdropCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);
  const stateRef = useRef(resolveIslandExpansionState(0));
  const mouseHostRef = useRef(null);

  // Stage A refs (Protected Palms + Opening Beach + Whispers)
  const beachWorldRef = useRef(null);
  const beachCameraRef = useRef(null);
  const palmCanopyRef = useRef(null);
  const palmLeftRef = useRef(null);
  const palmRightRef = useRef(null);
  const mobileCrestRef = useRef(null);
  const scrollInviteRef = useRef(null);
  const whisper1Ref = useRef(null);
  const whisper2Ref = useRef(null);
  const whisper3Ref = useRef(null);

  // Unified Single-Island Expansion Container & Protected Finale Layers
  const islandWorldRef = useRef(null);
  const islandCameraRef = useRef(null);
  const islandPanoWrapRef = useRef(null);
  const islandCutoutRef = useRef(null);
  const ridgeMaskRef = useRef(null);
  const titleGroupRef = useRef(null);
  const titleMainRef = useRef(null);
  const titleSubRef = useRef(null);
  const bottomScrimRef = useRef(null);
  const greetingBandRef = useRef(null);
  const greetingHeaderRef = useRef(null);
  const greetingLeadRef = useRef(null);
  const greetingActionsRef = useRef(null);
  const greetingNextRef = useRef(null);

  const { tier, reducedMotion, maxDpr } = useRenderingTier();
  const cinematic = useResponsiveCinematicProfile();
  const inputState = useUniversalInput();
  const renderer = useUniversalRenderer({
    id: 'pq-sc01-living-island-expansion',
    preferredOrder: [RENDERER_KINDS.CANVAS_2D, RENDERER_KINDS.CSS_GPU],
    preferWebGL: false,
  });

  // ALL devices preserve full Seamless Island Expansion choreography; ONLY prefers-reduced-motion enters static mode
  const useStaticMode = reducedMotion || cinematic.useStaticFallback || renderer.isStatic;
  const isCompactBudget = tier !== 'HIGH';

  const living = destination?.livingIsland;
  const media = living?.media;

  const beachImgProps = useMemo(
    () =>
      getResponsiveImageProps(media?.beachPanorama, {
        preset: 'hero',
        priority: !useStaticMode,
      }),
    [media?.beachPanorama, useStaticMode]
  );

  const islandImgProps = useMemo(
    () =>
      getResponsiveImageProps(media?.islandPanorama, {
        preset: 'hero',
        priority: true,
      }),
    [media?.islandPanorama]
  );

  const islandCutoutImgProps = useMemo(
    () =>
      getResponsiveImageProps(media?.islandCutout, {
        preset: 'hero',
        priority: !useStaticMode,
      }),
    [media?.islandCutout, useStaticMode]
  );

  // ==========================================================================
  // UNIFIED 2D OPTICAL CANVAS LOOP (Horizon-Locked Ocean+Sky Backdrop + Caustics)
  // ==========================================================================
  useEffect(() => {
    if (useStaticMode) return undefined;
    const backdropCanvas = backdropCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    const root = rootRef.current;
    if (!backdropCanvas || !fxCanvas || !root) return undefined;

    const backdropCtx = backdropCanvas.getContext('2d', { alpha: true });
    const fxCtx = fxCanvas.getContext('2d', { alpha: true });
    if (!backdropCtx || !fxCtx) return undefined;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const sized = computeOptimalCanvasSize(rect.width, rect.height, {
        maxDpr: isCompactBudget ? 1 : maxDpr || 1.5,
        maxPixels: 2_200_000,
        maxSide: 2560,
        minWidth: 320,
        minHeight: 240,
      });
      if (backdropCanvas.width !== sized.width || backdropCanvas.height !== sized.height) {
        backdropCanvas.width = sized.width;
        backdropCanvas.height = sized.height;
      }
      if (fxCanvas.width !== sized.width || fxCanvas.height !== sized.height) {
        fxCanvas.width = sized.width;
        fxCanvas.height = sized.height;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('orientationchange', resize, { passive: true });

    const loop = createManagedRafLoop({
      targetEl: fxCanvas,
      enabled: true,
      getFpsLimit: () => (isCompactBudget ? 24 : 30),
      onFrame: (timeMs) => {
        const st = stateRef.current;
        backdropCtx.clearRect(0, 0, backdropCanvas.width, backdropCanvas.height);
        drawSeamlessOceanSkyBackdrop(
          backdropCtx,
          backdropCanvas.width,
          backdropCanvas.height,
          timeMs,
          st,
          isCompactBudget
        );
        drawLivingAtmosphere(fxCtx, fxCanvas.width, fxCanvas.height, timeMs, st, isCompactBudget);
      },
    });

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('orientationchange', resize);
      loop.destroy();
    };
  }, [useStaticMode, isCompactBudget, maxDpr]);

  // EF-31 — Universal Tropical Foliage Multi-Layer Parallax (Mouse, Pen, Touch & Scroll-Driven)
  useEffect(() => {
    if (useStaticMode || typeof window === 'undefined') return undefined;
    const root = rootRef.current;
    if (!root) return undefined;

    const moveLeft = palmLeftRef.current
      ? {
          x: gsap.quickTo(palmLeftRef.current, 'marginLeft', { duration: 0.75, ease: 'power2.out' }),
          y: gsap.quickTo(palmLeftRef.current, 'marginTop', { duration: 0.75, ease: 'power2.out' }),
        }
      : null;
    const moveRight = palmRightRef.current
      ? {
          x: gsap.quickTo(palmRightRef.current, 'marginRight', { duration: 0.75, ease: 'power2.out' }),
          y: gsap.quickTo(palmRightRef.current, 'marginTop', { duration: 0.75, ease: 'power2.out' }),
        }
      : null;
    const moveHost = mouseHostRef.current
      ? {
          x: gsap.quickTo(mouseHostRef.current, 'x', { duration: 0.9, ease: 'power2.out' }),
          y: gsap.quickTo(mouseHostRef.current, 'y', { duration: 0.9, ease: 'power2.out' }),
        }
      : null;

    const applyFoliageParallax = (nx, ny) => {
      moveLeft?.x(-nx * 14);
      moveLeft?.y(-ny * 9);
      moveRight?.x(nx * 14);
      moveRight?.y(-ny * 9);
      moveHost?.x(-nx * 6);
      moveHost?.y(-ny * 4);
    };

    const settleFoliage = () => applyFoliageParallax(0, 0);

    const onPointerMove = (e) => {
      const rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const nx = Math.max(-1, Math.min(1, (e.clientX / window.innerWidth - 0.5) * 2));
      const ny = Math.max(-1, Math.min(1, (e.clientY / window.innerHeight - 0.5) * 2));
      const factor = e.pointerType === 'touch' ? 0.85 : 1;
      applyFoliageParallax(nx * factor, ny * factor);
    };

    const onPointerEnd = () => settleFoliage();

    root.addEventListener('pointerdown', onPointerMove, { passive: true });
    root.addEventListener('pointermove', onPointerMove, { passive: true });
    root.addEventListener('pointerup', onPointerEnd, { passive: true });
    root.addEventListener('pointercancel', onPointerEnd, { passive: true });
    root.addEventListener('pointerleave', onPointerEnd, { passive: true });

    const unbindScroll = bindScrollDrivenParallax({
      targetEl: root,
      disabled: useStaticMode,
      onUpdate: ({ nx, ny }) => applyFoliageParallax(nx * 0.72, ny * 0.72),
      onSettle: settleFoliage,
      settleDelayMs: 300,
    });

    return () => {
      root.removeEventListener('pointerdown', onPointerMove);
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerup', onPointerEnd);
      root.removeEventListener('pointercancel', onPointerEnd);
      root.removeEventListener('pointerleave', onPointerEnd);
      unbindScroll();
    };
  }, [useStaticMode]);

  // ==========================================================================
  // MASTER CONTINUOUS SCROLL-DRIVEN GSAP TIMELINE (00–100%, ZERO IMAGE SWAPS)
  // ==========================================================================
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    if (useStaticMode) {
      stateRef.current = resolveIslandExpansionState(1);
      root.setAttribute('data-phase', 'signature-welcome');
      root.setAttribute('data-mode', 'lite');
      root.setAttribute('data-island-scale', '1.000');
      if (ridgeMaskRef.current) {
        ridgeMaskRef.current.style.opacity = '1';
      }
      return () => {
        releaseResponsiveImageListeners(root);
      };
    }

    root.setAttribute('data-mode', tier.toLowerCase());

    const ctx = gsap.context(() => {
      const pinDistanceVh = cinematic.scalePinVh(560, 410);
      const pinDistance = `+=${pinDistanceVh}%`;

      // Initial state at 00% — standing beneath lush tropical palms looking onto sunlit beach
      gsap.set(beachWorldRef.current, { opacity: 1, visibility: 'visible' });
      gsap.set(beachCameraRef.current, { scale: 1.0, yPercent: 0, opacity: 1 });
      gsap.set(palmCanopyRef.current, { yPercent: 0, scale: 1.02, opacity: 1 });
      gsap.set(palmLeftRef.current, { xPercent: 0, yPercent: 0, scale: 1.02, rotation: 0, opacity: 1 });
      gsap.set(palmRightRef.current, { xPercent: 0, yPercent: 0, scale: 1.02, rotation: 0, opacity: 1 });
      gsap.set(mobileCrestRef.current, { opacity: 1, y: 0 });
      gsap.set(scrollInviteRef.current, { opacity: 1, y: 0 });
      gsap.set([whisper1Ref.current, whisper2Ref.current, whisper3Ref.current], { opacity: 0, y: 16 });

      // Single Canonical Island Expansion container starts small & distant (never resets!)
      gsap.set(islandWorldRef.current, { opacity: 1, visibility: 'visible' });
      gsap.set(titleGroupRef.current, { opacity: 0 });
      gsap.set(titleMainRef.current, { yPercent: 34, opacity: 0 });
      gsap.set(titleSubRef.current, { y: 10, opacity: 0 });
      gsap.set(bottomScrimRef.current, { opacity: 0 });
      gsap.set(greetingBandRef.current, { pointerEvents: 'none' });
      gsap.set(greetingHeaderRef.current, { opacity: 0, y: 14 });
      gsap.set(greetingLeadRef.current, { opacity: 0, y: 12 });
      gsap.set(greetingActionsRef.current, { opacity: 0, y: 10, pointerEvents: 'none' });
      gsap.set(greetingNextRef.current, { opacity: 0, y: 8, pointerEvents: 'none' });

      const applyExpansionFrame = (p) => {
        const clamped = clamp01(p);
        const st = resolveIslandExpansionState(clamped);
        const isPortraitMobile =
          typeof window !== 'undefined' &&
          window.innerWidth <= 767 &&
          window.innerHeight >= window.innerWidth * 0.95;

        stateRef.current = isPortraitMobile
          ? { ...st, backdropOpacity: 0, cutoutOpacity: 0 }
          : st;

        if (root.getAttribute('data-phase') !== st.phase) {
          root.setAttribute('data-phase', st.phase);
        }
        root.setAttribute('data-island-scale', st.islandScale.toFixed(3));

        // 1. Opening Beach plane: gentle 1.00->1.06 push (00–24%) + smooth departure
        if (beachCameraRef.current) {
          const openScale = 1.0 + 0.06 * smoothstep(0.0, 0.24, clamped);
          const mobBeachFade = isPortraitMobile
            ? 1 - smoothstep(0.24, 0.5, clamped)
            : st.beachOpacity;
          gsap.set(beachCameraRef.current, {
            scale: openScale + (isPortraitMobile ? 0.14 * smoothstep(0.24, 0.5, clamped) : st.beachScaleExtra),
            yPercent: st.beachYPercent,
            opacity: mobBeachFade,
          });
        }
        if (beachWorldRef.current) {
          const beachVis = isPortraitMobile ? clamped <= 0.52 : !(st.beachOpacity <= 0.002 && clamped > 0.48);
          beachWorldRef.current.style.visibility = beachVis ? 'visible' : 'hidden';
        }

        if (isPortraitMobile) {
          // WEB-PQ-MOBILE-V2.2: Fullscreen continuous edge-to-edge aerial panorama zoom on portrait phones!
          // Never shrinks landscape cutout inside portrait frame -> ZERO vertical edges, ZERO sky seam!
          const approachT = smoothstep(0.22, 0.84, clamped);
          const settleT = smoothstep(0.76, 1.0, clamped);
          const mobScale = 1.0 + 0.16 * approachT - 0.12 * settleT;
          const mobPanoOp = smoothstep(0.22, 0.48, clamped);
          if (islandCameraRef.current) {
            gsap.set(islandCameraRef.current, {
              scale: mobScale,
              xPercent: 0,
              yPercent: 0,
            });
          }
          if (islandCutoutRef.current) {
            islandCutoutRef.current.style.opacity = '0';
            islandCutoutRef.current.style.filter = 'none';
          }
          if (islandPanoWrapRef.current) {
            islandPanoWrapRef.current.style.opacity = String(mobPanoOp);
            islandPanoWrapRef.current.style.maskImage = 'none';
            islandPanoWrapRef.current.style.webkitMaskImage = 'none';
          }
          if (ridgeMaskRef.current) {
            ridgeMaskRef.current.style.opacity = clamped >= 0.78 ? '1' : '0';
          }
          return;
        }

        // 2. ONE Canonical Island Container (Desktop & Tablet — 100% untouched!)
        if (islandCameraRef.current) {
          gsap.set(islandCameraRef.current, {
            scale: st.islandScale,
            xPercent: st.islandXPercent,
            yPercent: st.islandYPercent,
          });
        }

        // 3. Canonical Island Cutout (Desktop & Tablet — 100% untouched!)
        if (islandCutoutRef.current) {
          islandCutoutRef.current.style.opacity = String(st.cutoutOpacity);
          islandCutoutRef.current.style.setProperty('--cutout-clip-solid', `${st.cutoutClipSolidPct}%`);
          islandCutoutRef.current.style.setProperty('--cutout-clip-fade', `${st.cutoutClipFadePct}%`);
          islandCutoutRef.current.style.filter =
            st.islandBrightness > 1.002 || st.islandSaturate < 0.998
              ? `brightness(${st.islandBrightness}) saturate(${st.islandSaturate}) contrast(${st.islandContrast})`
              : 'none';
        }

        // 4. Full Canonical Island Panorama (Desktop & Tablet — 100% untouched!)
        if (islandPanoWrapRef.current) {
          islandPanoWrapRef.current.style.opacity = String(st.panoOpacity);
          if (st.panoMaskOuterPct >= 104 && st.islandScale >= 0.995) {
            islandPanoWrapRef.current.style.maskImage = 'none';
            islandPanoWrapRef.current.style.webkitMaskImage = 'none';
          } else {
            const rx = st.panoMaskOuterPct;
            const ry = Math.min(108, st.panoMaskOuterPct * 0.96);
            const maskGrad = `radial-gradient(ellipse ${rx}% ${ry}% at 50% 48%, #000 56%, rgba(0,0,0,0.74) 78%, transparent 100%)`;
            islandPanoWrapRef.current.style.maskImage = maskGrad;
            islandPanoWrapRef.current.style.webkitMaskImage = maskGrad;
          }
        }
        // 5. Ridge foreground mask only activates when full canonical panorama locks in (>= 74%)
        if (ridgeMaskRef.current) {
          ridgeMaskRef.current.style.opacity = clamped >= 0.74 ? '1' : '0';
        }
      };

      applyExpansionFrame(0);

      // Total 100 timeline units mapped 1-to-1 to 00%..100% SC01 scroll progress
      const tl = gsap.timeline({
        scrollTrigger: {
          id: 'phu-quoc-living-island-expansion',
          trigger: root,
          start: 'top top',
          end: pinDistance,
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          refreshPriority: 0,
          invalidateOnRefresh: true,
          onUpdate: (self) => applyExpansionFrame(self.progress),
          onRefresh: (self) => applyExpansionFrame(self.progress),
        },
      });

      tl.to({}, { duration: 100 }, 0);

      // ======================================================================
      // PROTECTED OPENING (00–14%): THROUGH THE PALMS
      // ======================================================================
      tl.to(palmLeftRef.current, { xPercent: -5, scale: 1.06, duration: 14, ease: 'none' }, 0)
        .to(palmRightRef.current, { xPercent: 5, scale: 1.06, duration: 14, ease: 'none' }, 0)
        .to(palmCanopyRef.current, { yPercent: -5, scale: 1.06, duration: 14, ease: 'none' }, 0)
        .to(whisper1Ref.current, { opacity: 1, y: 0, duration: 4.5, ease: 'power2.out' }, 2.5)
        .to(mobileCrestRef.current, { opacity: 0, y: -12, duration: 7.5, ease: 'power2.in' }, 8)
        .to(scrollInviteRef.current, { opacity: 0, y: 16, duration: 6.5, ease: 'power2.in' }, 6.5)
        .to(whisper1Ref.current, { opacity: 0, y: -12, duration: 4, ease: 'power1.in' }, 11);

      // ======================================================================
      // PROTECTED BEACH REVEAL (14–24%): PALMS PART WIDE
      // ======================================================================
      tl.to(
        palmCanopyRef.current,
        { yPercent: -78, scale: 1.44, opacity: 0, duration: 12, ease: 'power2.inOut' },
        13.5
      )
        .to(
          palmLeftRef.current,
          { xPercent: -84, yPercent: 10, scale: 1.5, rotation: -10, opacity: 0, duration: 12, ease: 'power2.inOut' },
          13.5
        )
        .to(
          palmRightRef.current,
          { xPercent: 84, yPercent: 10, scale: 1.5, rotation: 10, opacity: 0, duration: 12, ease: 'power2.inOut' },
          13.5
        )
        .to(whisper2Ref.current, { opacity: 1, y: 0, duration: 4, ease: 'power2.out' }, 16)
        .to(whisper2Ref.current, { opacity: 0, y: -10, duration: 3.5, ease: 'power1.in' }, 24.5);

      // ======================================================================
      // PHASES A–D (24–76%): SEAMLESS SINGLE-ISLAND EXPANSION + HOLD
      // Driven continuously by `applyExpansionFrame(self.progress)`
      // ======================================================================
      tl.to(whisper3Ref.current, { opacity: 1, y: 0, duration: 4.5, ease: 'power2.out' }, 31)
        .to(whisper3Ref.current, { opacity: 0, y: -12, duration: 4.5, ease: 'power1.in' }, 44);

      // ======================================================================
      // PHASE E (76–100%): CINEMATIC EDITORIAL WELCOME (WEB-PQ-01-FINAL)
      // Strict sequential reversible choreography — zero bounce, zero simultaneous dump:
      //  1. 76.0–81.5%: PHU QUOC rises gracefully behind terrain
      //  2. 80.2–83.6%: THE PEARL ISLAND appears above PHU QUOC
      //  3. 82.2–86.4%: Subtle ocean-tinted bottom scrim fades in
      //  4. 84.6–88.2%: Editorial eyebrow & welcome headline reveal
      //  5. 87.2–90.4%: Supporting description reveals
      //  6. 89.4–92.4%: Primary & Secondary CTAs reveal
      //  7. 91.6–94.4%: Scroll continuation link reveals below CTAs
      //  8. 94.4–100%:  Steady Final Welcome reading & interaction hold
      // ======================================================================
      const titleStart = REVEAL_END_PROGRESS * 100;
      tl.to(titleGroupRef.current, { opacity: 1, duration: 1.5, ease: 'none' }, titleStart)
        .to(titleMainRef.current, { yPercent: 0, opacity: 1, duration: 5.5, ease: 'power2.out' }, titleStart)
        .to(titleSubRef.current, { y: 0, opacity: 1, duration: 3.4, ease: 'power2.out' }, 80.2)
        .to(bottomScrimRef.current, { opacity: 1, duration: 4.2, ease: 'power1.out' }, 82.2)
        .set(greetingBandRef.current, { pointerEvents: 'auto' }, 88.8)
        .to(greetingHeaderRef.current, { opacity: 1, y: 0, duration: 3.6, ease: 'power2.out' }, 84.6)
        .to(greetingLeadRef.current, { opacity: 1, y: 0, duration: 3.2, ease: 'power2.out' }, 87.2)
        .to(
          greetingActionsRef.current,
          { opacity: 1, y: 0, pointerEvents: 'auto', duration: 3.0, ease: 'power2.out' },
          89.4
        )
        .to(
          greetingNextRef.current,
          { opacity: 1, y: 0, pointerEvents: 'auto', duration: 2.6, ease: 'power2.out' },
          90.8
        );
    }, root);

    return () => {
      releaseResponsiveImageListeners(root);
      ctx.revert();
    };
  }, [useStaticMode, tier, cinematic.profile, cinematic.scalePinVh]);

  if (!living || !media) return null;

  const handleJumpToPostcards = () => {
    const nextEl = document.getElementById('pearl-island');
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    }
  };

  return (
    <section
      ref={rootRef}
      className={`pq-li ${useStaticMode ? 'pq-li--static' : ''}`}
      data-scene="living-island"
      data-phase={useStaticMode ? 'signature-welcome' : 'through-palms'}
      data-island-scale={useStaticMode ? '1.000' : '0.200'}
      data-island-source={media.islandPanorama.src}
      data-mode={useStaticMode ? 'lite' : tier.toLowerCase()}
      data-profile={cinematic.profile}
      data-renderer={useStaticMode ? 'static' : renderer.rendererKind}
      data-input-mode={inputState.activeInputMode}
      aria-label={`${living.displayTitle} — ${living.eyebrow}`}
    >
      <div className="pq-li__stage" ref={mouseHostRef}>
        {/* ============================================================
            LAYER 0: HORIZON-LOCKED SEAMLESS SKY & OCEAN CANVAS BACKDROP
            ============================================================ */}
        {!useStaticMode && (
          <canvas
            ref={backdropCanvasRef}
            className="pq-li__backdrop-canvas"
            aria-hidden="true"
          />
        )}

        {/* ============================================================
            LAYER 1: PROTECTED SUNLIT BEACH FOREGROUND (00% -> PHASE B)
            ============================================================ */}
        {!useStaticMode && (
          <div className="pq-li__beach-world" ref={beachWorldRef}>
            <div className="pq-li__beach-camera" ref={beachCameraRef}>
              <img
                {...beachImgProps}
                alt={media.beachPanorama.alt?.[destination.locale] || ''}
                className="pq-li__full-img pq-li__beach-img"
                style={{ objectPosition: media.beachPanorama.defaultPosition || '50% 52%' }}
              />

              {/* Subtle High-Altitude Drifting Tropical Clouds (Pure GPU CSS) */}
              <div className="pq-li__clouds" aria-hidden="true">
                <span className="pq-li__cloud pq-li__cloud--1" />
                <span className="pq-li__cloud pq-li__cloud--2" />
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            LAYER 2: ONE CANONICAL ISLAND — CONTINUOUS SEAMLESS EXPANSION
            + DEPTH-MASKED PHU QUOC TYPOGRAPHY + PROTECTED WELCOME PANEL
            ============================================================ */}
        <div className="pq-li__island-world" ref={islandWorldRef}>
          <div className="pq-li__island-camera" ref={islandCameraRef}>
            {/* Full Unmodified Canonical Island Panorama (blooms cleanly into 100% hold) */}
            <div className="pq-li__island-pano-wrap" ref={islandPanoWrapRef}>
              <img
                {...islandImgProps}
                alt={media.islandPanorama.alt?.[destination.locale] || ''}
                className="pq-li__full-img pq-li__island-img"
                style={{ objectPosition: media.islandPanorama.defaultPosition || '50% 48%' }}
              />
            </div>

            {/* Pixel-Exact Canonical Island Cutout (same source image, organic waterline feather) */}
            {!useStaticMode && media.islandCutout && (
              <img
                {...islandCutoutImgProps}
                ref={islandCutoutRef}
                alt=""
                aria-hidden="true"
                className="pq-li__full-img pq-li__island-cutout"
                style={{ objectPosition: media.islandPanorama.defaultPosition || '50% 48%' }}
              />
            )}

            {/* Middle Layer (z: 4): Giant PHU QUOC + THE PEARL ISLAND (Rises Behind Island Ridge!) */}
            <div className="pq-li__depth-title" ref={titleGroupRef}>
              <span className="pq-li__title-eyebrow" ref={titleSubRef}>
                {living.eyebrow}
              </span>
              <h1 className="pq-li__title-main" ref={titleMainRef}>
                {living.displayTitle}
              </h1>
            </div>

            {/* Front Depth-Mask Layer (z: 5): Pixel-Exact Green Mountain Ridge Cutout */}
            <img
              ref={ridgeMaskRef}
              src={media.islandRidgeMask.src}
              width={media.islandRidgeMask.width}
              height={media.islandRidgeMask.height}
              alt=""
              decoding="async"
              aria-hidden="true"
              className="pq-li__full-img pq-li__ridge-mask"
              style={{ objectPosition: media.islandPanorama.defaultPosition || '50% 48%' }}
            />
          </div>

          {/* Static Reduced-Motion Corner Fronds */}
          {useStaticMode && (
            <>
              <img
                src={media.palmLeft.src}
                width={media.palmLeft.width}
                height={media.palmLeft.height}
                alt=""
                aria-hidden="true"
                className="pq-li__lite-palm pq-li__lite-palm--left"
              />
              <img
                src={media.palmRight.src}
                width={media.palmRight.width}
                height={media.palmRight.height}
                alt=""
                aria-hidden="true"
                className="pq-li__lite-palm pq-li__lite-palm--right"
              />
            </>
          )}
        </div>

        {/* ============================================================
            LAYER 3: LIVING OPTICAL ATMOSPHERE CANVAS + FOREGROUND PALMS
            ============================================================ */}
        {!useStaticMode && (
          <>
            <canvas ref={fxCanvasRef} className="pq-li__fx-canvas" aria-hidden="true" />

            <div className="pq-li__palm pq-li__palm--canopy" ref={palmCanopyRef} aria-hidden="true">
              <div className="pq-li__palm-sway pq-li__palm-sway--canopy">
                <img
                  src={media.palmCanopy.src}
                  width={media.palmCanopy.width}
                  height={media.palmCanopy.height}
                  alt=""
                  fetchpriority="high"
                  decoding="async"
                  className="pq-li__palm-img"
                />
              </div>
            </div>

            <div className="pq-li__palm pq-li__palm--left" ref={palmLeftRef} aria-hidden="true">
              <div className="pq-li__palm-sway pq-li__palm-sway--left">
                <img
                  src={media.palmLeft.src}
                  width={media.palmLeft.width}
                  height={media.palmLeft.height}
                  alt=""
                  fetchpriority="high"
                  decoding="async"
                  className="pq-li__palm-img"
                />
              </div>
            </div>

            <div className="pq-li__palm pq-li__palm--right" ref={palmRightRef} aria-hidden="true">
              <div className="pq-li__palm-sway pq-li__palm-sway--right">
                <img
                  src={media.palmRight.src}
                  width={media.palmRight.width}
                  height={media.palmRight.height}
                  alt=""
                  fetchpriority="high"
                  decoding="async"
                  className="pq-li__palm-img"
                />
              </div>
            </div>

            {/* Protected Poetic Phase Whispers (Exact KO/VI copy preserved) */}
            <p className="pq-li__whisper" ref={whisper1Ref} aria-hidden="true">
              {living.whispers?.[0]?.text}
            </p>
            <p className="pq-li__whisper" ref={whisper2Ref} aria-hidden="true">
              {living.whispers?.[1]?.text}
            </p>
            <p className="pq-li__whisper" ref={whisper3Ref} aria-hidden="true">
              {living.whispers?.[2]?.text}
            </p>

            {/* Opening Scroll Cue (00–13%) */}
            <div className="pq-li__mobile-crest" ref={mobileCrestRef} aria-hidden="true">
              <span className="pq-li__mobile-crest-kicker">{living.eyebrow}</span>
              <span className="pq-li__mobile-crest-title">{living.displayTitle}</span>
            </div>

            <div className="pq-li__scroll-invite" ref={scrollInviteRef}>
              <span className="pq-li__scroll-invite-text pq-li__scroll-invite-text--desktop">
                {living.scrollInvite}
              </span>
              <span className="pq-li__scroll-invite-text pq-li__scroll-invite-text--mobile">
                <span>{living.scrollInviteMobile || living.scrollInvite}</span>
                <svg
                  className="pq-li__scroll-invite-icon"
                  width="15"
                  height="15"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </span>
              <span className="pq-li__scroll-line" aria-hidden="true" />
            </div>
          </>
        )}

        {/* ============================================================
            PHASE E (76–100%): CINEMATIC EDITORIAL WELCOME (BORDERLESS)
            Soft ocean-tinted bottom scrim + direct editorial typography
            ============================================================ */}
        <div className="pq-li__bottom-scrim" ref={bottomScrimRef} aria-hidden="true" />

        <div className="pq-li__greeting-band" ref={greetingBandRef}>
          <div className="pq-li__editorial-welcome">
            <div className="pq-li__editorial-header" ref={greetingHeaderRef}>
              <p className="pq-li__greeting-kicker">{living.localizedSubtitle}</p>
              <h2 className="pq-li__greeting-heading">{living.greeting}</h2>
            </div>

            <p className="pq-li__greeting-lead" ref={greetingLeadRef}>
              {living.lead}
            </p>

            <div className="pq-li__greeting-actions" ref={greetingActionsRef}>
              <Link to="/destinations/phu-quoc/itinerary" className="pq-li__btn pq-li__btn--primary">
                {living.ctaServices}
              </Link>
              <button
                type="button"
                className="pq-li__btn pq-li__btn--secondary"
                onClick={() =>
                  onOpenConsultModal?.({
                    destinationId: destination.id,
                    source: 'destination-hero',
                  })
                }
              >
                {living.ctaConsult}
              </button>
            </div>

            <div className="pq-li__next-wrap" ref={greetingNextRef}>
              <button
                type="button"
                className="pq-li__next-cue"
                onClick={handleJumpToPostcards}
              >
                <span>{living.nextCue}</span>
                <span className="pq-li__next-arrow" aria-hidden="true">↓</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PhuQuocLivingIslandScene;
