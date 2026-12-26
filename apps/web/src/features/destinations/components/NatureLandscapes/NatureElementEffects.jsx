import React, { useEffect, useRef } from 'react';
import { computeOptimalCanvasSize } from '../../../../core/performance';

/**
 * NatureElementEffects — Tailored atmospheric & interactive physics canvas
 * for Forest, Mountains, Stone & Caves, Rivers, and Waterfalls & Streams.
 * (Ocean uses dedicated WebGL GLSL shader `NatureOceanShaderCanvas`.)
 *
 * - Runs ONLY the active element's draw routine.
 * - Pauses automatically when outside viewport, tab hidden, or prefers-reduced-motion.
 * - Supports live interactive pointer inputs:
 *     - Forest: mouse parallax shifts canopy god rays & light pollen
 *     - Mountains: fog density scales smoothly with Elevation Explorer tier
 *     - Stone: volumetric skylight rays + dust motes + warm specular glow at lantern cursor
 *     - Rivers: real expanding interactive water ripples on pointer move / click / touch
 *     - Waterfalls: flowing downward cascade streaks, rising mist plumes, spray particles & wet rock glints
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
      phase: (i * 1.43) % (Math.PI * 2),
    });
  }
  return arr;
}

const FOREST_LEAVES = createSeeds(14, 2);
const FOREST_MOTES = createSeeds(24, 12);
const MOUNTAIN_CLOUDS = createSeeds(9, 3);
const STONE_MOTES = createSeeds(38, 4);
const RIVER_SHIMMERS = createSeeds(26, 5);
const WATERFALL_STREAKS = createSeeds(26, 6);
const WATERFALL_MIST = createSeeds(22, 16);
const WATERFALL_SPRAY = createSeeds(34, 26);

const NatureElementEffects = ({
  elementId = 'forest',
  isActive = true,
  fogDensity = 0.45,
  pointer = { x: 0.5, y: 0.5 },
  rippleSignal = null,
}) => {
  const canvasRef = useRef(null);
  const propsRef = useRef({ elementId, fogDensity, pointer });
  propsRef.current = { elementId, fogDensity, pointer };

  const ripplesRef = useRef([]);
  const lastRippleRef = useRef(0);

  // Inject an interactive river ripple when requested by pointer/touch
  useEffect(() => {
    if (!rippleSignal || elementId !== 'rivers') return;
    ripplesRef.current.push({
      x: rippleSignal.x,
      y: rippleSignal.y,
      born: performance.now(),
      maxRadius: 92 + Math.random() * 48,
    });
    if (ripplesRef.current.length > 14) {
      ripplesRef.current.shift();
    }
  }, [rippleSignal, elementId]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    if (reducedMotion || !isActive || elementId === 'ocean') return undefined;

    let ctx = null;
    try {
      ctx = canvas.getContext('2d', { alpha: true });
    } catch {
      return undefined;
    }
    if (!ctx) return undefined;

    let width = 1;
    let height = 1;
    let dpr = 1;
    let rafId = 0;
    let inView = true;
    const startTime = performance.now();

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.round(rect.width));
      height = Math.max(1, Math.round(rect.height));
      const sized = computeOptimalCanvasSize(width, height, {
        maxDpr: 1.5,
        maxPixels: 2_200_000,
        maxSide: 2560,
        minWidth: 1,
        minHeight: 1,
      });
      dpr = sized.dpr;
      canvas.width = sized.width;
      canvas.height = sized.height;
      ctx.setTransform(sized.width / width, 0, 0, sized.height / height, 0, 0);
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

    const drawForest = (t, ptr) => {
      const px = (ptr.x - 0.5) * 46;
      // 1. Diagonal golden canopy god rays shifting subtly with mouse parallax
      ctx.save();
      for (let i = 0; i < 4; i += 1) {
        const baseX = width * (0.18 + i * 0.22) + px * (0.4 + i * 0.14) + Math.sin(t * 0.28 + i) * 24;
        const pulse = 0.052 + 0.026 * Math.sin(t * 0.55 + i * 1.4);
        const grad = ctx.createLinearGradient(baseX, 0, baseX - width * 0.14, height * 0.84);
        grad.addColorStop(0, `rgba(250, 238, 194, ${pulse.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(182, 232, 186, ${(pulse * 0.52).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(45, 125, 89, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(baseX - 42, 0);
        ctx.lineTo(baseX + 58, 0);
        ctx.lineTo(baseX - width * 0.08 + 86, height * 0.86);
        ctx.lineTo(baseX - width * 0.2 - 48, height * 0.86);
        ctx.closePath();
        ctx.fill();
      }
      // 2. Soft canopy mist veil
      const mistY = height * 0.64;
      const mistGrad = ctx.createLinearGradient(0, mistY - 80, 0, height);
      mistGrad.addColorStop(0, 'rgba(198, 234, 212, 0)');
      mistGrad.addColorStop(0.55, 'rgba(182, 224, 200, 0.065)');
      mistGrad.addColorStop(1, 'rgba(6, 26, 20, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, mistY - 80, width, height - mistY + 80);

      // 3. Drifting tropical leaves
      for (let i = 0; i < FOREST_LEAVES.length; i += 1) {
        const lf = FOREST_LEAVES[i];
        const speed = 15 + lf.r * 16;
        const y = ((lf.y * height + t * speed) % (height + 48)) - 24;
        const x =
          ((lf.x * width + Math.sin(t * 0.85 + lf.phase) * 42 + t * 9 - px * 0.35) % (width + 60) +
            (width + 60)) %
            (width + 60) -
          30;
        const rot = Math.sin(t * 1.15 + lf.phase) * 0.85 + lf.phase;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(rot);
        ctx.fillStyle = `rgba(184, 226, 174, ${(0.22 + lf.r * 0.22).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(0, 0, 5.5 + lf.r * 5.2, 2.2 + lf.r * 1.6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Sunlit floating forest pollen / light motes
      for (let i = 0; i < FOREST_MOTES.length; i += 1) {
        const m = FOREST_MOTES[i];
        const x = ((m.x * width + Math.sin(t * 0.42 + m.phase) * 28 - px * 0.22) + width) % width;
        const y = ((m.y * height - t * (5 + m.r * 6)) % height + height) % height;
        const a = (0.14 + 0.22 * (0.5 + 0.5 * Math.sin(t * 1.7 + m.phase))) * (0.5 + m.r * 0.5);
        ctx.fillStyle = `rgba(246, 240, 206, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1.1 + m.r * 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawMountains = (t, density) => {
      const fogScale = 0.45 + density * 1.15;
      for (let i = 0; i < MOUNTAIN_CLOUDS.length; i += 1) {
        const c = MOUNTAIN_CLOUDS[i];
        const layerSpeed = 9 + (i % 4) * 7;
        const cx =
          ((c.x * width * 1.5 + t * layerSpeed) % (width * 1.65)) - width * 0.32;
        const cy =
          height * (0.14 + c.y * 0.52) + Math.sin(t * 0.32 + c.phase) * (10 + density * 14);
        const radX = width * (0.26 + c.r * 0.24);
        const radY = height * (0.09 + c.r * 0.09);
        const alpha = Math.min(0.28, (0.075 + c.r * 0.07) * fogScale);
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, radY / radX);
        const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, radX);
        grad.addColorStop(0, `rgba(232, 242, 250, ${alpha.toFixed(3)})`);
        grad.addColorStop(0.55, `rgba(186, 210, 228, ${(alpha * 0.45).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(90, 134, 166, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, radX, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    const drawStone = (t, ptr) => {
      ctx.save();
      // 1. Softly feathered volumetric skylight shafts through Huyen Khong ceiling
      for (let i = 0; i < 3; i += 1) {
        const ox = width * (0.43 + i * 0.1);
        const breath = 0.08 + 0.032 * Math.sin(t * 0.52 + i * 1.3);
        ctx.save();
        ctx.translate(ox, -20);
        ctx.rotate(0.21 + i * 0.025);
        const beamW = width * (0.095 + i * 0.02);
        const beamH = height * 1.15;
        const grad = ctx.createLinearGradient(-beamW, 0, beamW, 0);
        grad.addColorStop(0, 'rgba(255, 240, 202, 0)');
        grad.addColorStop(0.32, `rgba(255, 236, 188, ${(breath * 0.55).toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(255, 244, 212, ${breath.toFixed(3)})`);
        grad.addColorStop(0.68, `rgba(255, 236, 188, ${(breath * 0.55).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(255, 240, 202, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(-beamW, 0, beamW * 2, beamH);
        ctx.restore();
      }

      // 2. Warm mineral dust motes drifting inside skylight & lantern radius
      const lx = ptr.x * width;
      const ly = ptr.y * height;
      for (let i = 0; i < STONE_MOTES.length; i += 1) {
        const m = STONE_MOTES[i];
        const x = width * (0.14 + m.x * 0.72) + Math.sin(t * 0.36 + m.phase) * 18;
        const y = ((m.y * height * 0.9 - t * (3.5 + m.r * 5.2)) % height + height) % height;
        const dist = Math.hypot(x - lx, y - ly);
        const lanternBoost = dist < 240 ? (1 - dist / 240) * 0.42 : 0;
        const alpha = Math.min(
          0.65,
          (0.14 + 0.14 * Math.sin(t * 1.4 + m.phase)) * (0.5 + m.r * 0.5) + lanternBoost
        );
        ctx.fillStyle = `rgba(255, 236, 192, ${Math.max(0, alpha).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.9 + m.r * 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawRivers = (t, now, ptr) => {
      // 1. Horizontal twilight specular reflections across lower water band
      const topY = height * 0.52;
      const bandH = height * 0.44;
      for (let i = 0; i < RIVER_SHIMMERS.length; i += 1) {
        const rp = RIVER_SHIMMERS[i];
        const drift = Math.sin(t * (0.65 + rp.r * 0.55) + rp.phase);
        const x = rp.x * width + drift * 26;
        const y = topY + rp.y * bandH;
        const len = 36 + rp.r * 82;
        const alpha = 0.06 + 0.11 * (0.5 + 0.5 * Math.sin(t * 0.95 + rp.phase));
        const grad = ctx.createLinearGradient(x - len, y, x + len, y);
        grad.addColorStop(0, 'rgba(220, 236, 250, 0)');
        grad.addColorStop(0.5, `rgba(244, 232, 224, ${alpha.toFixed(3)})`);
        grad.addColorStop(1, 'rgba(220, 236, 250, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(x - len, y, len * 2, 1.6);
      }

      // Auto gentle ripple along pointer when moving over water plane
      if (ptr.y > 0.48 && now - lastRippleRef.current > 260) {
        const prev = ripplesRef.current[ripplesRef.current.length - 1];
        const px = ptr.x * width;
        const py = ptr.y * height;
        if (!prev || Math.hypot(prev.x * width - px, prev.y * height - py) > 34) {
          lastRippleRef.current = now;
          ripplesRef.current.push({
            x: ptr.x,
            y: ptr.y,
            born: now,
            maxRadius: 72 + Math.random() * 44,
          });
          if (ripplesRef.current.length > 14) ripplesRef.current.shift();
        }
      }

      // 2. Perspective-elliptical interactive water ripples
      const alive = [];
      for (let i = 0; i < ripplesRef.current.length; i += 1) {
        const rp = ripplesRef.current[i];
        const age = (now - rp.born) / 1450;
        if (age >= 1) continue;
        alive.push(rp);
        const rx = 10 + age * rp.maxRadius;
        const ry = rx * 0.28;
        const alpha = (1 - age) * (1 - age) * 0.42;
        ctx.strokeStyle = `rgba(218, 240, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.4 - age * 0.6;
        ctx.beginPath();
        ctx.ellipse(rp.x * width, rp.y * height, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (age > 0.14) {
          const rx2 = 6 + (age - 0.14) * rp.maxRadius * 0.72;
          ctx.strokeStyle = `rgba(236, 212, 186, ${(alpha * 0.55).toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(rp.x * width, rp.y * height, rx2, rx2 * 0.28, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      ripplesRef.current = alive;
    };

    const drawWaterfalls = (t) => {
      // 1. Directional cascading water streaks along central waterfall flow
      const centerMin = width * 0.34;
      const centerSpan = width * 0.32;
      for (let i = 0; i < WATERFALL_STREAKS.length; i += 1) {
        const st = WATERFALL_STREAKS[i];
        const cycle = (t * (0.48 + st.r * 0.52) + st.y) % 1;
        const x = centerMin + st.x * centerSpan + Math.sin(t * 1.4 + st.phase) * 5;
        const y = height * (0.14 + cycle * 0.62);
        const len = 34 + st.r * 58;
        const alpha = Math.sin(cycle * Math.PI) * (0.14 + st.r * 0.16);
        const g = ctx.createLinearGradient(x, y - len, x, y);
        g.addColorStop(0, 'rgba(230, 252, 248, 0)');
        g.addColorStop(0.55, `rgba(232, 253, 250, ${alpha.toFixed(3)})`);
        g.addColorStop(1, 'rgba(148, 228, 214, 0)');
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.2 + st.r * 1.8;
        ctx.beginPath();
        ctx.moveTo(x, y - len);
        ctx.lineTo(x + Math.sin(st.phase) * 3, y);
        ctx.stroke();
      }

      // 2. Fine rising spray particles & wet-stone specular glints
      for (let i = 0; i < WATERFALL_SPRAY.length; i += 1) {
        const sp = WATERFALL_SPRAY[i];
        const cycle = (t * (0.28 + sp.r * 0.22) + sp.y) % 1;
        const x = width * (0.25 + sp.x * 0.5) + Math.cos(t * 0.9 + sp.phase) * 18;
        const y = height * (0.86 - cycle * 0.34);
        const a = Math.sin(cycle * Math.PI) * (0.22 + sp.r * 0.22);
        ctx.fillStyle = `rgba(228, 252, 246, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 1 + sp.r * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // 3. Soft cool jade mist plumes rising from natural pool
      for (let i = 0; i < WATERFALL_MIST.length; i += 1) {
        const ms = WATERFALL_MIST[i];
        const cycle = (t * (0.11 + ms.r * 0.08) + ms.y) % 1;
        const x = width * (0.22 + ms.x * 0.56) + Math.sin(t * 0.45 + ms.phase) * 22;
        const y = height * (0.9 - cycle * 0.36);
        const rad = 32 + ms.r * 58 + cycle * 26;
        const fade = Math.sin(cycle * Math.PI) * 0.105;
        const g = ctx.createRadialGradient(x, y, 0, x, y, rad);
        g.addColorStop(0, `rgba(220, 250, 244, ${fade.toFixed(3)})`);
        g.addColorStop(1, 'rgba(30, 122, 106, 0)');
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
      const { elementId: elId, fogDensity: fd, pointer: ptr } = propsRef.current;
      ctx.clearRect(0, 0, width, height);

      if (elId === 'forest') drawForest(t, ptr);
      else if (elId === 'mountains') drawMountains(t, fd);
      else if (elId === 'stone') drawStone(t, ptr);
      else if (elId === 'rivers') drawRivers(t, now, ptr);
      else if (elId === 'waterfalls') drawWaterfalls(t);
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [isActive, elementId]);

  if (elementId === 'ocean') return null;

  return <canvas ref={canvasRef} className="snl-atmosphere-canvas" aria-hidden="true" />;
};

export default NatureElementEffects;
