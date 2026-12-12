import React, { useEffect, useRef } from 'react';

/**
 * NatureAtmosphereCanvas — Restrained physical-style atmospheric phenomena
 * tailored uniquely to each of the 6 Da Nang natural elements.
 *
 * Performance & Reliability:
 * - Single lightweight 2D Canvas (zero heavy WebGL overhead, automatic CSS fallback).
 * - Automatically pauses RAF when outside viewport, tab hidden, or prefers-reduced-motion.
 * - Restrained opacity & motion so real photography remains dominant and authentic.
 */

function createSeeds(count, seedOffset = 1) {
  const arr = [];
  for (let i = 0; i < count; i += 1) {
    const a = Math.sin((i + 1) * 12.9898 + seedOffset * 78.233) * 43758.5453;
    const b = Math.sin((i + 1) * 39.3468 + seedOffset * 11.135) * 24634.6345;
    const c = Math.sin((i + 1) * 73.156 + seedOffset * 53.719) * 19384.123;
    arr.push({
      x: a - Math.floor(a),
      y: b - Math.floor(b),
      r: c - Math.floor(c),
      phase: (i * 1.37) % (Math.PI * 2),
    });
  }
  return arr;
}

const OCEAN_GLINTS = createSeeds(34, 1);
const FOREST_LEAVES = createSeeds(8, 2);
const MOUNTAIN_BANDS = createSeeds(5, 3);
const STONE_MOTES = createSeeds(26, 4);
const RIVER_RIPPLES = createSeeds(20, 5);
const WATERFALL_MIST = createSeeds(18, 6);

const NatureAtmosphereCanvas = ({ elementId = 'ocean', isActive = true }) => {
  const canvasRef = useRef(null);
  const elementRef = useRef(elementId);
  elementRef.current = elementId;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion || !isActive) return undefined;

    let ctx = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      return undefined;
    }
    if (!ctx) return undefined;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let inView = true;
    let startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
            },
            { threshold: 0.02 }
          )
        : null;
    io?.observe(canvas);

    const drawOcean = (t) => {
      // Gentle turquoise sunlight glints & coastal wave shimmer on the lower water band
      const horizonY = height * 0.56;
      const bandH = height * 0.34;
      for (let i = 0; i < OCEAN_GLINTS.length; i += 1) {
        const g = OCEAN_GLINTS[i];
        const shimmer = 0.5 + 0.5 * Math.sin(t * (1.1 + g.r * 1.4) + g.phase);
        const alpha = shimmer * shimmer * 0.28;
        const x = ((g.x * width + Math.sin(t * 0.35 + g.phase) * 18) + width) % width;
        const y = horizonY + g.y * bandH;
        const rx = 10 + g.r * 26;
        const ry = 1.2 + g.r * 1.6;
        ctx.fillStyle = `rgba(232, 250, 255, ${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      // Subtle translucent sea swell light ribbon
      const swellY = horizonY + Math.sin(t * 0.55) * 12;
      const grad = ctx.createLinearGradient(0, swellY - 40, 0, swellY + 60);
      grad.addColorStop(0, 'rgba(67, 198, 219, 0)');
      grad.addColorStop(0.5, 'rgba(186, 241, 248, 0.075)');
      grad.addColorStop(1, 'rgba(28, 138, 158, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, swellY - 40, width, 100);
    };

    const drawForest = (t) => {
      // Soft golden dappled canopy rays
      ctx.save();
      for (let i = 0; i < 3; i += 1) {
        const baseX = width * (0.28 + i * 0.24) + Math.sin(t * 0.22 + i) * 28;
        const grad = ctx.createLinearGradient(baseX, 0, baseX - width * 0.14, height * 0.78);
        const pulse = 0.045 + 0.025 * Math.sin(t * 0.45 + i * 1.7);
        grad.addColorStop(0, `rgba(246, 232, 186, ${pulse.toFixed(3)})`);
        grad.addColorStop(0.65, `rgba(186, 224, 178, ${(pulse * 0.45).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(45, 125, 89, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(baseX - 36, 0);
        ctx.lineTo(baseX + 54, 0);
        ctx.lineTo(baseX - width * 0.1 + 70, height * 0.8);
        ctx.lineTo(baseX - width * 0.18 - 50, height * 0.8);
        ctx.closePath();
        ctx.fill();
      }
      // Slow drifting natural tropical leaves
      for (let i = 0; i < FOREST_LEAVES.length; i += 1) {
        const lf = FOREST_LEAVES[i];
        const speed = 14 + lf.r * 16;
        const y = ((lf.y * height + t * speed) % (height + 40)) - 20;
        const x =
          ((lf.x * width + Math.sin(t * 0.75 + lf.phase) * 34 + t * 8) % (width + 40)) - 20;
        const rot = Math.sin(t * 1.1 + lf.phase) * 0.75 + lf.phase;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = `rgba(196, 228, 182, ${(0.18 + lf.r * 0.16).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5 + lf.r * 4.5, 2.1 + lf.r * 1.4, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    };

    const drawMountains = (t) => {
      // Multi-layer translucent sea-cloud & mountain mist advection
      for (let i = 0; i < MOUNTAIN_BANDS.length; i += 1) {
        const b = MOUNTAIN_BANDS[i];
        const speed = 10 + i * 5;
        const cx = ((b.x * width * 1.4 + t * speed) % (width * 1.5)) - width * 0.25;
        const cy = height * (0.18 + b.y * 0.36) + Math.sin(t * 0.28 + b.phase) * 10;
        const radX = width * (0.28 + b.r * 0.22);
        const radY = height * (0.1 + b.r * 0.08);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, radY / radX);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radX);
        grad.addColorStop(0, `rgba(224, 237, 248, ${(0.11 + b.r * 0.07).toFixed(3)})`);
        grad.addColorStop(0.55, 'rgba(182, 206, 226, 0.05)');
        grad.addColorStop(1, 'rgba(78, 123, 153, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, radX, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawStone = (t) => {
      // Restrained volumetric god rays through cavern opening + quiet floating dust motes
      ctx.save();
      for (let i = 0; i < 3; i += 1) {
        const originX = width * (0.52 + i * 0.08);
        const breath = 0.075 + 0.035 * Math.sin(t * 0.52 + i * 1.4);
        const grad = ctx.createLinearGradient(originX, 0, originX - width * 0.16, height * 0.9);
        grad.addColorStop(0, `rgba(255, 236, 194, ${breath.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(224, 192, 134, ${(breath * 0.5).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(181, 148, 97, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(originX - 24, 0);
        ctx.lineTo(originX + 42, 0);
        ctx.lineTo(originX - width * 0.06 + 85, height * 0.92);
        ctx.lineTo(originX - width * 0.22 - 40, height * 0.92);
        ctx.closePath();
        ctx.fill();
      }
      for (let i = 0; i < STONE_MOTES.length; i += 1) {
        const m = STONE_MOTES[i];
        const x = width * (0.3 + m.x * 0.45) + Math.sin(t * 0.4 + m.phase) * 14;
        const y = ((m.y * height * 0.85 - t * (4 + m.r * 5)) + height) % height;
        const alpha = (0.14 + 0.16 * Math.sin(t * 1.3 + m.phase)) * (0.6 + m.r * 0.4);
        ctx.fillStyle = `rgba(250, 232, 188, ${Math.max(0, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.9 + m.r * 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawRivers = (t) => {
      // Horizontal serene specular water reflections & soft ripples
      const topY = height * 0.55;
      const bandH = height * 0.36;
      for (let i = 0; i < RIVER_RIPPLES.length; i += 1) {
        const rp = RIVER_RIPPLES[i];
        const drift = Math.sin(t * (0.65 + rp.r * 0.5) + rp.phase);
        const x = rp.x * width + drift * 22;
        const y = topY + rp.y * bandH;
        const len = 36 + rp.r * 74;
        const alpha = 0.05 + 0.09 * (0.5 + 0.5 * Math.sin(t * 0.9 + rp.phase));
        const grad = ctx.createLinearGradient(x - len, y, x + len, y);
        grad.addColorStop(0, 'rgba(225, 238, 250, 0)');
        grad.addColorStop(0.5, `rgba(235, 243, 252, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(225, 238, 250, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - len, y, len * 2, 1.5);
      }
    };

    const drawWaterfalls = (t) => {
      // Subtle vertical cascade sheen & softly rising cool jade mist
      const cx = width * 0.52;
      const sheenGrad = ctx.createLinearGradient(cx, height * 0.18, cx, height * 0.85);
      const pulse = 0.05 + 0.025 * Math.sin(t * 1.3);
      sheenGrad.addColorStop(0, 'rgba(225, 250, 245, 0)');
      sheenGrad.addColorStop(0.45, `rgba(225, 250, 245, ${pulse.toFixed(3)})`);
      sheenGrad.addColorStop(1, 'rgba(130, 214, 198, 0)');
      ctx.fillStyle = sheenGrad;
      ctx.fillRect(cx - width * 0.16, height * 0.18, width * 0.32, height * 0.67);

      for (let i = 0; i < WATERFALL_MIST.length; i += 1) {
        const ms = WATERFALL_MIST[i];
        const cycle = (t * (0.12 + ms.r * 0.08) + ms.y) % 1;
        const x = width * (0.28 + ms.x * 0.44) + Math.sin(t * 0.5 + ms.phase) * 18;
        const y = height * (0.86 - cycle * 0.34);
        const rad = 28 + ms.r * 52 + cycle * 24;
        const fade = Math.sin(cycle * Math.PI) * 0.095;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, `rgba(220, 248, 242, ${fade.toFixed(3)})`);
        g.addColorStop(1, 'rgba(29, 110, 98, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, rad, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const render = (now) => {
      rafId = window.requestAnimationFrame(render);
      if (!inView || document.hidden || width <= 1 || height <= 1) return;

      const t = (now - startTime) * 0.001;
      ctx.clearRect(0, 0, width, height);

      switch (elementRef.current) {
        case 'ocean':
          drawOcean(t);
          break;
        case 'forest':
          drawForest(t);
          break;
        case 'mountains':
          drawMountains(t);
          break;
        case 'stone':
          drawStone(t);
          break;
        case 'rivers':
          drawRivers(t);
          break;
        case 'waterfalls':
          drawWaterfalls(t);
          break;
        default:
          drawOcean(t);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [isActive]);

  return <canvas ref={canvasRef} className="snl-atmosphere-canvas" aria-hidden="true" />;
};

export default NatureAtmosphereCanvas;
