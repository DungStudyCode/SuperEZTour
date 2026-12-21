import React, { useEffect, useRef } from 'react';
import {
  computeOptimalCanvasSize,
  createManagedRafLoop,
  useRenderingTier,
} from '../../../../core/performance';

/**
 * Natural Atmospheric Weather Layer (WEB-UX-11 V2 · WEB-PERF-02 Managed Lifecycle)
 * Truly cancels RAF when offscreen, tab-hidden, LITE tier, or prefers-reduced-motion is enabled.
 * Scales particle density and FPS automatically on BALANCED tier (~30 FPS).
 */
const ClimateAtmosphereCanvas = ({ atmosphere, isActive = true, theme = 'da-nang' }) => {
  const renderingTier = useRenderingTier();
  const canvasRef = useRef(null);
  const stateRef = useRef({
    targetRain: atmosphere?.rainIntensity || 0,
    targetClouds: atmosphere?.cloudDensity || 0.2,
    targetShimmer: atmosphere?.seaShimmer || 0.5,
    targetWave: atmosphere?.oceanWaveIntensity || 0,
    rain: atmosphere?.rainIntensity || 0,
    clouds: atmosphere?.cloudDensity || 0.2,
    shimmer: atmosphere?.seaShimmer || 0.5,
    wave: atmosphere?.oceanWaveIntensity || 0,
  });

  useEffect(() => {
    stateRef.current.targetRain = atmosphere?.rainIntensity ?? 0;
    stateRef.current.targetClouds = atmosphere?.cloudDensity ?? 0.2;
    stateRef.current.targetShimmer = atmosphere?.seaShimmer ?? 0.5;
    stateRef.current.targetWave = atmosphere?.oceanWaveIntensity ?? 0;
  }, [atmosphere]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    if (renderingTier.reducedMotion || !renderingTier.canUseAtmosphericCanvas || !isActive) {
      return undefined;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    const density = renderingTier.particleDensity || 1;
    const dropCount = Math.max(18, Math.round(82 * density));
    const shimmerCount = Math.max(10, Math.round(28 * density));

    // Two-depth natural raindrops (fine far mist + delicate near drops)
    const drops = Array.from({ length: dropCount }, (_, i) => {
      const near = i % 3 === 0;
      return {
        x: ((i * 97 + 13) % 100) / 100,
        y: ((i * 53 + 7) % 100) / 100,
        len: near ? 15 + (i % 4) * 3 : 8 + (i % 3) * 2,
        speed: near ? 0.62 + (i % 5) * 0.07 : 0.36 + (i % 5) * 0.05,
        alpha: near ? 0.22 : 0.12,
        width: near ? 0.95 : 0.65,
      };
    });

    // Organic feathered cloud bands (wide, low-contrast horizon mist — zero hard ovals)
    const cloudBands = Array.from({ length: density < 0.7 ? 3 : 5 }, (_, i) => ({
      x: i * 0.28 - 0.1,
      y: 0.05 + (i % 3) * 0.07,
      radius: 0.32 + (i % 3) * 0.09,
      speed: 0.0032 + (i % 3) * 0.0012,
    }));

    // Subtle sunlight glints over My Khe turquoise waters
    const shimmers = Array.from({ length: shimmerCount }, (_, i) => ({
      x: 0.46 + ((i * 41) % 50) / 100,
      y: 0.44 + ((i * 31) % 48) / 100,
      phase: i * 0.95,
      w: 10 + (i % 4) * 5,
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
      ctx.setTransform(sized.width / width, 0, 0, sized.height / height, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const frame = (now, dt) => {
      if (width < 4 || height < 4) return;

      const s = stateRef.current;
      const lerp = Math.min(1, dt * 4.2);
      s.rain += (s.targetRain - s.rain) * lerp;
      s.clouds += (s.targetClouds - s.clouds) * lerp;
      s.shimmer += (s.targetShimmer - s.shimmer) * lerp;
      s.wave += (s.targetWave - s.wave) * lerp;

      ctx.clearRect(0, 0, width, height);

      // 1. Warm sunrise atmospheric glow from upper-right during bright dry/warm months
      if (s.shimmer > 0.25) {
        const sunAlpha = Math.min(0.24, (s.shimmer - 0.2) * 0.28);
        const sunGrad = ctx.createRadialGradient(
          width * 0.88,
          height * 0.1,
          8,
          width * 0.88,
          height * 0.1,
          width * 0.56
        );
        sunGrad.addColorStop(0, `rgba(255, 241, 206, ${sunAlpha.toFixed(3)})`);
        sunGrad.addColorStop(0.5, `rgba(255, 232, 184, ${(sunAlpha * 0.35).toFixed(3)})`);
        sunGrad.addColorStop(1, 'rgba(255, 232, 184, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height * 0.65);
      }

      // 2. Ultra-soft atmospheric mist & cloud veil in upper sky (no visible ellipse edges)
      if (s.clouds > 0.12) {
        const mistAlpha = Math.min(0.14, s.clouds * 0.14);
        for (let i = 0; i < cloudBands.length; i += 1) {
          const cl = cloudBands[i];
          cl.x += cl.speed * dt;
          if (cl.x > 1.35) cl.x = -0.35;
          const cx = cl.x * width;
          const cy = cl.y * height;
          const r = cl.radius * width;

          const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          grad.addColorStop(0, `rgba(232, 238, 246, ${mistAlpha.toFixed(3)})`);
          grad.addColorStop(0.55, `rgba(220, 229, 240, ${(mistAlpha * 0.42).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(220, 229, 240, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, width, height * 0.48);
        }
      }

      // 3. Delicate sunlit sea shimmer glints
      if (s.shimmer > 0.14) {
        const t = now * 0.0016;
        ctx.lineCap = 'round';
        for (let i = 0; i < shimmers.length; i += 1) {
          const sh = shimmers[i];
          const pulse = 0.5 + 0.5 * Math.sin(t + sh.phase);
          const alpha = s.shimmer * pulse * 0.28;
          if (alpha < 0.03) continue;
          ctx.strokeStyle = `rgba(255, 249, 232, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1.1;
          const sx = sh.x * width;
          const sy = sh.y * height;
          ctx.beginPath();
          ctx.moveTo(sx - sh.w * 0.5, sy);
          ctx.lineTo(sx + sh.w * 0.5, sy);
          ctx.stroke();
        }
      }

      // 3b. Gentle shoreline ocean wave ripples (tropical island climate mode)
      if (s.wave > 0.08) {
        const wt = now * 0.0012;
        const bandCount = density < 0.7 ? 3 : 5;
        ctx.lineCap = 'round';
        for (let i = 0; i < bandCount; i += 1) {
          const phase = (wt * (0.35 + s.wave * 0.28) + i / bandCount) % 1;
          const env = Math.sin(phase * Math.PI);
          const wy = height * (0.58 + (i / bandCount) * 0.32) + phase * 10;
          const wxStart = width * (0.28 + i * 0.06);
          const wxSpan = width * (0.22 + (i % 2) * 0.12);
          ctx.strokeStyle = `rgba(255, 255, 255, ${(env * (0.12 + s.wave * 0.14)).toFixed(3)})`;
          ctx.lineWidth = 1.2 + s.wave * 0.7;
          ctx.beginPath();
          ctx.moveTo(wxStart, wy);
          ctx.quadraticCurveTo(wxStart + wxSpan * 0.5, wy - 2.5 - s.wave * 2, wxStart + wxSpan, wy + 2);
          ctx.stroke();
        }
      }

      // 4. Fine natural multi-depth rain streaks during monsoon / shower months
      if (s.rain > 0.05) {
        const activeCount = Math.max(10, Math.round(drops.length * s.rain));
        ctx.lineCap = 'round';
        for (let i = 0; i < activeCount; i += 1) {
          const d = drops[i];
          d.y += d.speed * (0.85 + s.rain * 0.35) * dt;
          d.x -= d.speed * 0.11 * dt;
          if (d.y > 1.04) {
            d.y = -0.04;
            d.x = (d.x + 1.12) % 1.08;
          }
          const rx = d.x * width;
          const ry = d.y * height;
          const alpha = d.alpha * Math.min(1, s.rain * 1.1);
          ctx.strokeStyle = `rgba(230, 239, 248, ${alpha.toFixed(3)})`;
          ctx.lineWidth = d.width;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - d.len * 0.18, ry + d.len);
          ctx.stroke();
        }
      }
    };

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      getFpsLimit: () => renderingTier.canvasTargetFps || 60,
      onFrame: frame,
    });

    return () => {
      loop.destroy();
      ro?.disconnect();
      ctx.clearRect(0, 0, width, height);
    };
  }, [
    isActive,
    renderingTier.reducedMotion,
    renderingTier.canUseAtmosphericCanvas,
    renderingTier.canvasTargetFps,
    renderingTier.maxDpr,
    renderingTier.particleDensity,
  ]);

  const bottomShade = theme === 'phu-quoc' ? 'rgba(16, 34, 56, 0.06)' : 'rgba(9, 20, 35, 0.24)';

  return (
    <>
      <div
        className="sce-atmo-tint"
        style={{
          background: `linear-gradient(180deg, ${atmosphere?.skyTint || 'transparent'} 0%, ${
            atmosphere?.horizonGlow || 'transparent'
          } 45%, ${bottomShade} 100%)`,
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="sce-atmo-canvas" aria-hidden="true" />
    </>
  );
};

export default ClimateAtmosphereCanvas;
