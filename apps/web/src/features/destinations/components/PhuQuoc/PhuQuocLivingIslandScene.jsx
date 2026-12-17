import React, { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  createManagedRafLoop,
  getResponsiveImageProps,
  releaseResponsiveImageListeners,
  useRenderingTier,
} from '../../../../core/performance';
import './PhuQuocLivingIslandScene.css';

gsap.registerPlugin(ScrollTrigger);

function clamp01(v) {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0, edge1, x) {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/**
 * Lightweight optical 2D Canvas renderer for Living Island natural effects:
 * - Soft dappled palm shadows drifting on white sand (00–48%)
 * - Delicate warm sunlight shafts filtering through parting fronds (08–38%)
 * - Shallow turquoise water caustics & gentle shoreline wave swash (20–68%)
 *
 * Strictly governed by `createManagedRafLoop` (0/sec offscreen & tab hidden;
 * disabled entirely in LITE and prefers-reduced-motion tiers).
 */
function drawLivingAtmosphere(ctx, w, h, timeMs, progress, isBalanced) {
  ctx.clearRect(0, 0, w, h);
  const t = timeMs * 0.001;

  // Fade out beach-level optical effects smoothly as crane ascends above the island (58–74%)
  const beachPresence = 1 - smoothstep(0.56, 0.72, progress);
  if (beachPresence <= 0.01) return;

  // 1. Dappled Moving Palm Shadows across the sunlit lower-left white sand (00–48%)
  const shadowStrength = (1 - smoothstep(0.24, 0.48, progress)) * beachPresence;
  if (shadowStrength > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    const bands = isBalanced ? 4 : 6;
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

  // 2. Natural Soft Sunlight Glow filtering through parting tropical foliage (08–42%, zero hard edges)
  const rayStrength =
    smoothstep(0.06, 0.2, progress) * (1 - smoothstep(0.32, 0.46, progress)) * beachPresence;
  if (rayStrength > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const glowCount = isBalanced ? 2 : 3;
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

  // 3. Shallow Turquoise Water Caustics & Specular Sunlight Shimmer (18–68%)
  const waterStrength = smoothstep(0.14, 0.34, progress) * beachPresence;
  if (waterStrength > 0.02) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';

    // Clip softly to the turquoise water wedge (right & lower-right of shoreline curve)
    const causticCount = isBalanced ? 14 : 26;
    for (let i = 0; i < causticCount; i += 1) {
      const seed = i * 1.6180339;
      const u = ((seed * 3.7) % 1);
      const v = ((seed * 5.3) % 1);
      // Map into shallow ocean zone (x: 34%..98%, y: 54%..94%)
      const cx = w * (0.36 + u * 0.6) + Math.sin(t * 0.85 + seed * 4) * (w * 0.014);
      const cy = h * (0.55 + v * 0.39) + Math.cos(t * 0.72 + seed * 3) * (h * 0.008);
      // Keep caustics cleanly off the left dry sand
      const shorelineX = w * (0.20 + (cy / h - 0.50) * 1.05);
      if (cx < shorelineX) continue;

      const pulse = 0.55 + 0.45 * Math.sin(t * 1.45 + seed * 7.2);
      const radiusX = w * (0.018 + (i % 4) * 0.009) * (0.7 + v * 0.65);
      const radiusY = radiusX * 0.24;
      const alpha = (0.045 + 0.075 * pulse) * waterStrength * (0.5 + v * 0.5);

      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radiusX);
      grad.addColorStop(0, `rgba(218, 252, 248, ${alpha.toFixed(4)})`);
      grad.addColorStop(0.55, `rgba(101, 201, 195, ${(alpha * 0.42).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(101, 201, 195, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radiusX, radiusY, -0.08, 0, Math.PI * 2);
      ctx.fill();
    }

    // Gentle soft feathered shoreline wave-foam shimmer (matches exact photographic surf curve)
    const swashPhase = (t * 0.24) % 1;
    const swashEnv = Math.sin(swashPhase * Math.PI);
    const swashShift = (swashPhase - 0.5) * w * 0.024;
    const foamNodes = isBalanced ? 4 : 6;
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
      grad.addColorStop(0, `rgba(255, 255, 255, ${(0.17 * swashEnv * waterStrength).toFixed(4)})`);
      grad.addColorStop(0.6, `rgba(224, 249, 246, ${(0.06 * swashEnv * waterStrength).toFixed(4)})`);
      grad.addColorStop(1, 'rgba(224, 249, 246, 0)');
      ctx.fillStyle = grad;
      ctx.scale(1, fry / frx);
      ctx.beginPath();
      ctx.arc(0, 0, frx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Subtle sunlit ocean sparkle glints on mid-distance water
    const glintCount = isBalanced ? 10 : 18;
    for (let i = 0; i < glintCount; i += 1) {
      const gx = w * (0.46 + ((i * 0.293) % 0.52));
      const gy = h * (0.52 + ((i * 0.173) % 0.24));
      const twinkle = Math.max(0, Math.sin(t * 2.1 + i * 2.4) ** 5);
      if (twinkle < 0.08) continue;
      ctx.fillStyle = `rgba(255, 252, 240, ${(0.38 * twinkle * waterStrength).toFixed(4)})`;
      ctx.fillRect(gx, gy, 2.5 + (i % 3), 1.2);
    }

    ctx.restore();
  }
}

/**
 * WEB-PQ-01 V2 — PA5: THE LIVING ISLAND
 *
 * Replaces aviation/airplane-window concept completely with a bright, sunlit,
 * 7-layer immersive tropical landscape experience:
 *  00–15%: Standing beneath swaying foreground palm trees, turquoise ocean gleaming ahead
 *  15–30%: Camera walks forward, 3 transparent palm layers part to sides & overhead
 *  30–45%: Fullscreen tropical beach reveal with gentle waves, water caustics & dappled shadows
 *  45–60%: Camera glides seaward as distant tropical islands emerge along the horizon
 *  60–75%: Cinematic crane-up elevation reveals the grand Pearl Island panorama
 *  75–85%: Giant PHU QUOC typography rises behind the pixel-exact green island ridge depth mask
 *  85–100%: Serene sunlit Reading Hold with KO/VI greeting & seamless cue into SC02
 */
const PhuQuocLivingIslandScene = ({ destination, onOpenConsultModal }) => {
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const progressRef = useRef(0);
  const mouseHostRef = useRef(null);

  // Layer refs for GSAP ScrollTrigger choreography (zero React state updates per scroll tick)
  const beachWorldRef = useRef(null);
  const beachCameraRef = useRef(null);
  const distantIslandsRef = useRef(null);
  const palmCanopyRef = useRef(null);
  const palmLeftRef = useRef(null);
  const palmRightRef = useRef(null);
  const scrollInviteRef = useRef(null);
  const whisper1Ref = useRef(null);
  const whisper2Ref = useRef(null);
  const whisper3Ref = useRef(null);

  const islandWorldRef = useRef(null);
  const islandCameraRef = useRef(null);
  const titleGroupRef = useRef(null);
  const titleMainRef = useRef(null);
  const titleSubRef = useRef(null);
  const greetingBandRef = useRef(null);

  const { tier, reducedMotion, isLite } = useRenderingTier();
  const useStaticMode = isLite || reducedMotion;
  const isBalanced = tier === 'BALANCED';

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
        priority: useStaticMode,
      }),
    [media?.islandPanorama, useStaticMode]
  );

  // Living environment optical canvas (water caustics, dappled shadows, sunbeams, wave swash)
  useEffect(() => {
    if (useStaticMode) return undefined;
    const canvas = canvasRef.current;
    const root = rootRef.current;
    if (!canvas || !root) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const resize = () => {
      const rect = root.getBoundingClientRect();
      const dpr = isBalanced ? Math.min(window.devicePixelRatio || 1, 1) : Math.min(window.devicePixelRatio || 1, 1.5);
      const targetW = Math.max(320, Math.round(rect.width * dpr));
      const targetH = Math.max(240, Math.round(rect.height * dpr));
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      getFpsLimit: () => (isBalanced ? 20 : 30),
      onFrame: (timeMs) => {
        drawLivingAtmosphere(ctx, canvas.width, canvas.height, timeMs, progressRef.current, isBalanced);
      },
    });

    return () => {
      window.removeEventListener('resize', resize);
      loop.destroy();
    };
  }, [useStaticMode, isBalanced]);

  // Subtle Desktop Mouse Parallax (damped GSAP quickTo, zero React re-renders, disabled on touch/LITE)
  useEffect(() => {
    if (useStaticMode) return undefined;
    if (typeof window === 'undefined' || window.innerWidth < 1024) return undefined;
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

    const onPointerMove = (e) => {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      const rect = root.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;

      moveLeft?.x(-nx * 14);
      moveLeft?.y(-ny * 9);
      moveRight?.x(nx * 14);
      moveRight?.y(-ny * 9);
      moveHost?.x(-nx * 6);
      moveHost?.y(-ny * 4);
    };

    const onPointerLeave = () => {
      moveLeft?.x(0);
      moveLeft?.y(0);
      moveRight?.x(0);
      moveRight?.y(0);
      moveHost?.x(0);
      moveHost?.y(0);
    };

    root.addEventListener('pointermove', onPointerMove, { passive: true });
    root.addEventListener('pointerleave', onPointerLeave, { passive: true });
    return () => {
      root.removeEventListener('pointermove', onPointerMove);
      root.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [useStaticMode]);

  // Master Scroll-Driven GSAP Timeline (00–100%, exact reverse scroll, refreshPriority: 0 before SC02's -2)
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    if (useStaticMode) {
      progressRef.current = 1;
      root.setAttribute('data-phase', 'reading-hold');
      root.setAttribute('data-mode', 'lite');
      return () => {
        releaseResponsiveImageListeners(root);
      };
    }

    root.setAttribute('data-mode', tier.toLowerCase());

    const ctx = gsap.context(() => {
      const isCompact = window.innerWidth <= 900;
      const pinDistance = isCompact ? '+=300%' : '+=440%';

      // Initial state at 00% — standing beneath lush tropical palms looking toward turquoise sea
      gsap.set(beachCameraRef.current, { scale: 1.04, yPercent: 0 });
      gsap.set(distantIslandsRef.current, { opacity: 0.16, scale: 0.94, yPercent: 6 });
      gsap.set(palmCanopyRef.current, { yPercent: 0, scale: 1.02, opacity: 1 });
      gsap.set(palmLeftRef.current, { xPercent: 0, yPercent: 0, scale: 1.02, rotation: 0, opacity: 1 });
      gsap.set(palmRightRef.current, { xPercent: 0, yPercent: 0, scale: 1.02, rotation: 0, opacity: 1 });
      gsap.set(scrollInviteRef.current, { opacity: 1, y: 0 });
      gsap.set([whisper1Ref.current, whisper2Ref.current, whisper3Ref.current], { opacity: 0, y: 16 });

      gsap.set(islandWorldRef.current, { opacity: 0, yPercent: 0 });
      gsap.set(islandCameraRef.current, { scale: 1.14, yPercent: -5 });
      gsap.set(titleGroupRef.current, { opacity: 0 });
      gsap.set(titleMainRef.current, { yPercent: 58, opacity: 0 });
      gsap.set(titleSubRef.current, { y: 14, opacity: 0 });
      gsap.set(greetingBandRef.current, { opacity: 0, y: 28, pointerEvents: 'none' });

      const updatePhaseAttr = (p) => {
        progressRef.current = p;
        let phase = 'canopy';
        if (p >= 0.85) phase = 'reading-hold';
        else if (p >= 0.74) phase = 'title-reveal';
        else if (p >= 0.59) phase = 'crane-rise';
        else if (p >= 0.44) phase = 'seaward';
        else if (p >= 0.29) phase = 'beach-reveal';
        else if (p >= 0.14) phase = 'palm-parting';
        if (root.getAttribute('data-phase') !== phase) {
          root.setAttribute('data-phase', phase);
        }
      };

      updatePhaseAttr(0);

      // Total 100 units mapped directly 1-to-1 to 00%..100% scroll specification
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: root,
          start: 'top top',
          end: pinDistance,
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          refreshPriority: 0,
          onUpdate: (self) => updatePhaseAttr(self.progress),
        },
      });

      // 00–15%: Tropical Grove Opening (leaves breathe, subtle forward lean, whisper 01)
      tl.to(beachCameraRef.current, { scale: 1.07, duration: 15, ease: 'none' }, 0)
        .to(palmLeftRef.current, { xPercent: -4, scale: 1.06, duration: 15, ease: 'none' }, 0)
        .to(palmRightRef.current, { xPercent: 4, scale: 1.06, duration: 15, ease: 'none' }, 0)
        .to(palmCanopyRef.current, { yPercent: -4, scale: 1.06, duration: 15, ease: 'none' }, 0)
        .to(whisper1Ref.current, { opacity: 1, y: 0, duration: 6, ease: 'power2.out' }, 4)
        .to(scrollInviteRef.current, { opacity: 0, y: 16, duration: 8, ease: 'power2.in' }, 8);

      // 15–30%: Camera Steps Forward — Palm Fronds Part Wide to Sides & Overhead
      tl.to(whisper1Ref.current, { opacity: 0, y: -12, duration: 5, ease: 'power1.in' }, 15)
        .to(
          palmCanopyRef.current,
          { yPercent: -72, scale: 1.42, opacity: 0, duration: 15, ease: 'power2.inOut' },
          15
        )
        .to(
          palmLeftRef.current,
          { xPercent: -78, yPercent: 10, scale: 1.48, rotation: -10, opacity: 0, duration: 15, ease: 'power2.inOut' },
          15
        )
        .to(
          palmRightRef.current,
          { xPercent: 78, yPercent: 10, scale: 1.48, rotation: 10, opacity: 0, duration: 15, ease: 'power2.inOut' },
          15
        )
        .to(beachCameraRef.current, { scale: 1.12, yPercent: 1.5, duration: 15, ease: 'power1.inOut' }, 15)
        .to(distantIslandsRef.current, { opacity: 0.42, scale: 0.98, yPercent: 3, duration: 15, ease: 'none' }, 15);

      // 30–45%: Fullscreen Beach Reveal (bright sand, turquoise waves, caustics, whisper 02)
      tl.to(beachCameraRef.current, { scale: 1.16, yPercent: 3.5, duration: 15, ease: 'none' }, 30)
        .to(distantIslandsRef.current, { opacity: 0.65, scale: 1.02, yPercent: 1, duration: 15, ease: 'none' }, 30)
        .to(whisper2Ref.current, { opacity: 1, y: 0, duration: 5, ease: 'power2.out' }, 32)
        .to(whisper2Ref.current, { opacity: 0, y: -10, duration: 4, ease: 'power1.in' }, 42);

      // 45–60%: Glide Seaward — Distant Tropical Islands Clarify on Horizon
      tl.to(beachCameraRef.current, { scale: 1.24, yPercent: 7, duration: 15, ease: 'power1.inOut' }, 45)
        .to(distantIslandsRef.current, { opacity: 0.96, scale: 1.11, yPercent: -2.5, duration: 15, ease: 'power1.out' }, 45)
        .to(whisper3Ref.current, { opacity: 1, y: 0, duration: 5, ease: 'power2.out' }, 47)
        .to(whisper3Ref.current, { opacity: 0, y: -12, duration: 4, ease: 'power1.in' }, 57);

      // 60–75%: Cinematic Crane-Up Elevation — Beach Sweeps Down & Clears, Grand Pearl Island Panorama Emerges Cleanly
      tl.to(beachWorldRef.current, { yPercent: 10, scale: 1.05, opacity: 0, duration: 7.5, ease: 'power2.inOut' }, 60)
        .to(distantIslandsRef.current, { opacity: 0, yPercent: -6, duration: 5.5, ease: 'power1.in' }, 60)
        .to(islandWorldRef.current, { opacity: 1, duration: 8.5, ease: 'power2.out' }, 60)
        .to(islandCameraRef.current, { scale: 1.02, yPercent: 0, duration: 15, ease: 'power2.out' }, 60);

      // 75–85%: Depth-Masked Typography Reveal — PHU QUOC Rises From Behind the Green Island Ridge
      tl.to(islandCameraRef.current, { scale: 1.0, duration: 10, ease: 'power1.out' }, 75)
        .to(titleGroupRef.current, { opacity: 1, duration: 3, ease: 'none' }, 75)
        .to(titleMainRef.current, { yPercent: 0, opacity: 1, duration: 9, ease: 'power3.out' }, 75.5)
        .to(titleSubRef.current, { y: 0, opacity: 1, duration: 6.5, ease: 'power2.out' }, 78.5);

      // 85–100%: Serene Reading Hold — Editorial Greeting & Smooth Transition into SC02
      tl.to(
        greetingBandRef.current,
        { opacity: 1, y: 0, pointerEvents: 'auto', duration: 6, ease: 'power2.out' },
        85
      ).to(islandCameraRef.current, { scale: 1.025, duration: 15, ease: 'none' }, 85);
    }, root);

    return () => {
      releaseResponsiveImageListeners(root);
      ctx.revert();
    };
  }, [useStaticMode, tier]);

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
      data-phase={useStaticMode ? 'reading-hold' : 'canopy'}
      data-mode={useStaticMode ? 'lite' : tier.toLowerCase()}
      aria-label={`${living.displayTitle} — ${living.eyebrow}`}
    >
      <div className="pq-li__stage" ref={mouseHostRef}>
        {/* ============================================================
            STAGE A (00–65%): SUNLIT BEACH, CLOUDS, DISTANT ISLANDS & PALMS
            ============================================================ */}
        {!useStaticMode && (
          <div className="pq-li__beach-world" ref={beachWorldRef}>
            {/* Layer 1–3: Sunlit Beach & Turquoise Ocean Camera Plane */}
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

              {/* Layer 2: Distant Islands Horizon Cutout (Clarifies 45–60%) */}
              <div className="pq-li__distant-islands" ref={distantIslandsRef} aria-hidden="true">
                <img
                  src={media.distantIslands.src}
                  width={media.distantIslands.width}
                  height={media.distantIslands.height}
                  alt=""
                  decoding="async"
                  className="pq-li__distant-islands-img"
                />
              </div>
            </div>

            {/* Layer 4: Living Environment Optical Canvas (Caustics, Wave Swash, Dappled Shadows, Sunbeams) */}
            <canvas ref={canvasRef} className="pq-li__fx-canvas" aria-hidden="true" />

            {/* Layer 5 & 6: Three True Transparent Photographic Palm Layers (Scroll Parting + Organic Wind Sway) */}
            <div className="pq-li__palm pq-li__palm--canopy" ref={palmCanopyRef} aria-hidden="true">
              <div className="pq-li__palm-sway pq-li__palm-sway--canopy">
                <img
                  src={media.palmCanopy.src}
                  width={media.palmCanopy.width}
                  height={media.palmCanopy.height}
                  alt=""
                  fetchPriority="high"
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
                  fetchPriority="high"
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
                  fetchPriority="high"
                  decoding="async"
                  className="pq-li__palm-img"
                />
              </div>
            </div>

            {/* Quiet Poetic Phase Whispers (never obscure scenery) */}
            <p className="pq-li__whisper" ref={whisper1Ref} aria-hidden="true">
              {living.whispers?.[0]?.text}
            </p>
            <p className="pq-li__whisper" ref={whisper2Ref} aria-hidden="true">
              {living.whispers?.[1]?.text}
            </p>
            <p className="pq-li__whisper" ref={whisper3Ref} aria-hidden="true">
              {living.whispers?.[2]?.text}
            </p>

            {/* Opening Scroll Cue (00–12%) */}
            <div className="pq-li__scroll-invite" ref={scrollInviteRef}>
              <span className="pq-li__scroll-invite-text">{living.scrollInvite}</span>
              <span className="pq-li__scroll-line" aria-hidden="true" />
            </div>
          </div>
        )}

        {/* ============================================================
            STAGE B (60–100% & LITE): GRAND PEARL ISLAND PANORAMA
            + PIXEL-EXACT DEPTH-MASKED TYPOGRAPHY + READING HOLD
            ============================================================ */}
        <div className="pq-li__island-world" ref={islandWorldRef}>
          <div className="pq-li__island-camera" ref={islandCameraRef}>
            {/* Back Layer: Full Sunlit Pearl Island Panorama */}
            <img
              {...islandImgProps}
              alt={media.islandPanorama.alt?.[destination.locale] || ''}
              className="pq-li__full-img pq-li__island-img"
              style={{ objectPosition: media.islandPanorama.defaultPosition || '50% 48%' }}
            />

            {/* Middle Layer (z: 2): Giant PHU QUOC + THE PEARL ISLAND (Rises Behind Island Ridge!) */}
            <div className="pq-li__depth-title" ref={titleGroupRef}>
              <span className="pq-li__title-eyebrow" ref={titleSubRef}>
                {living.eyebrow}
              </span>
              <h1 className="pq-li__title-main" ref={titleMainRef}>
                {living.displayTitle}
              </h1>
            </div>

            {/* Front Depth-Mask Layer (z: 3): Pixel-Exact Green Mountain Ridge Cutout */}
            <img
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

          {/* Static LITE Corner Fronds (zero animation, retains tropical living identity) */}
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

          {/* 85–100% Reading Hold: Bright Sunlit Pearl-Sand Editorial Greeting Strip */}
          <div className="pq-li__greeting-band" ref={greetingBandRef}>
            <div className="pq-li__greeting-card">
              <p className="pq-li__greeting-kicker">{living.localizedSubtitle}</p>
              <h2 className="pq-li__greeting-heading">{living.greeting}</h2>
              <p className="pq-li__greeting-lead">{living.lead}</p>
              <div className="pq-li__greeting-actions">
                <Link to="/destinations/phu-quoc/itinerary" className="pq-li__btn pq-li__btn--primary">
                  {living.ctaServices}
                </Link>
                <button
                  type="button"
                  className="pq-li__btn pq-li__btn--ghost"
                  onClick={() =>
                    onOpenConsultModal?.({
                      destinationId: destination.id,
                      source: 'destination-hero',
                    })
                  }
                >
                  {living.ctaConsult}
                </button>
                <button
                  type="button"
                  className="pq-li__next-cue"
                  onClick={handleJumpToPostcards}
                >
                  <span>{living.nextCue}</span>
                  <span aria-hidden="true">↓</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PhuQuocLivingIslandScene;
