import React, { useEffect, useRef } from 'react';

/**
 * Natural Atmospheric Weather Layer (WEB-UX-11 V2)
 * Soft, non-artificial lighting, natural atmospheric mist/cloud veil, subtle sunlit sea glints,
 * and hair-thin multi-depth coastal rain over a SINGLE persistent panorama (zero reload flicker).
 * Automatically pauses RAF when offscreen, tab-hidden, or prefers-reduced-motion is enabled.
 */
const ClimateAtmosphereCanvas = ({ atmosphere, isActive = true }) => {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    targetRain: atmosphere?.rainIntensity || 0,
    targetClouds: atmosphere?.cloudDensity || 0.2,
    targetShimmer: atmosphere?.seaShimmer || 0.5,
    rain: atmosphere?.rainIntensity || 0,
    clouds: atmosphere?.cloudDensity || 0.2,
    shimmer: atmosphere?.seaShimmer || 0.5,
  });

  useEffect(() => {
    stateRef.current.targetRain = atmosphere?.rainIntensity ?? 0;
    stateRef.current.targetClouds = atmosphere?.cloudDensity ?? 0.2;
    stateRef.current.targetShimmer = atmosphere?.seaShimmer ?? 0.5;
  }, [atmosphere]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const prefersReduced =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || !isActive) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let rafId = 0;
    let inViewport = true;
    let width = 0;
    let height = 0;

    // Two-depth natural raindrops (fine far mist + delicate near drops)
    const drops = Array.from({ length: 82 }, (_, i) => {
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
    const cloudBands = Array.from({ length: 5 }, (_, i) => ({
      x: i * 0.28 - 0.1,
      y: 0.05 + (i % 3) * 0.07,
      radius: 0.32 + (i % 3) * 0.09,
      speed: 0.0032 + (i % 3) * 0.0012,
    }));

    // Subtle sunlight glints over My Khe turquoise waters
    const shimmers = Array.from({ length: 28 }, (_, i) => ({
      x: 0.46 + ((i * 41) % 50) / 100,
      y: 0.44 + ((i * 31) % 48) / 100,
      phase: i * 0.95,
      w: 10 + (i % 4) * 5,
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inViewport = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.01 }
          )
        : null;
    io?.observe(canvas);

    let lastTime = performance.now();

    const frame = (now) => {
      rafId = window.requestAnimationFrame(frame);
      if (!inViewport || document.hidden || width < 4 || height < 4) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      const lerp = Math.min(1, dt * 4.2);
      s.rain += (s.targetRain - s.rain) * lerp;
      s.clouds += (s.targetClouds - s.clouds) * lerp;
      s.shimmer += (s.targetShimmer - s.shimmer) * lerp;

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

    rafId = window.requestAnimationFrame(frame);

    return () => {
      window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [isActive]);

  return (
    <>
      <div
        className="sce-atmo-tint"
        style={{
          background: `linear-gradient(180deg, ${atmosphere?.skyTint || 'transparent'} 0%, ${
            atmosphere?.horizonGlow || 'transparent'
          } 45%, rgba(9, 20, 35, 0.24) 100%)`,
        }}
        aria-hidden="true"
      />
      <canvas ref={canvasRef} className="sce-atmo-canvas" aria-hidden="true" />
    </>
  );
};

export default ClimateAtmosphereCanvas;
