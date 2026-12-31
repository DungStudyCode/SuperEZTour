import React, { useEffect, useRef } from 'react';
import { createManagedRafLoop } from '../../../../core/performance';
import './DestinationAmbientEffects.css';

/**
 * Lightweight, active-card-only Ambient Effects for all 10 Vietnam Destinations.
 *
 * Performance Governance:
 * - Mounted ONLY inside the single active destination card.
 * - Zero WebGL contexts; pure GPU CSS transforms, minimal SVG paths, and
 *   one optional bounded Canvas2D micro-particle/shimmer layer when tier !== 'lite'.
 * - Uses `createManagedRafLoop` so rAF stops automatically when offscreen or hidden.
 */
function AmbientShimmerCanvas({ mode, isVisible, tier }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const normalizedTier = String(tier || 'HIGH').toUpperCase();
    if (!canvas || !isVisible || normalizedTier === 'LITE') return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, normalizedTier === 'HIGH' ? 1.5 : 1.0);
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 10 || rect.height < 10) return;
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const density = normalizedTier === 'HIGH' ? 1 : 0.6;
    const count = Math.max(8, Math.round((mode === 'dalat-pine-mist' ? 22 : mode === 'saigon-lights' ? 12 : 18) * density));

    const seeds = Array.from({ length: count }, (_, i) => ({
      x: ((i * 37.3 + 11) % 100) / 100,
      y: ((i * 61.7 + 7) % 100) / 100,
      phase: i * 1.13,
      speed: 0.35 + ((i * 19) % 10) * 0.08,
      size: 1.2 + (i % 3) * 0.9,
    }));

    const controller = createManagedRafLoop({
      targetEl: canvas,
      getFpsLimit: () => (normalizedTier === 'HIGH' ? 45 : 28),
      enabled: isVisible,
      onFrame: (nowMs) => {
        const nowSec = (nowMs || performance.now()) * 0.001;
        const w = canvas.width / dpr;
        const h = canvas.height / dpr;
        if (w < 10 || h < 10) return;
        ctx.clearRect(0, 0, w, h);

        if (mode === 'halong-emerald' || mode === 'nhatrang-coastal' || mode === 'phuquoc-sunset' || mode === 'hanoi-sunbeams') {
          const yMin = mode === 'hanoi-sunbeams' ? 0.56 : mode === 'phuquoc-sunset' ? 0.46 : 0.52;
          const yMax = mode === 'phuquoc-sunset' ? 0.88 : 0.84;
          const color = mode === 'phuquoc-sunset' ? '255, 224, 152' : mode === 'hanoi-sunbeams' ? '255, 246, 214' : '235, 252, 255';
          for (const s of seeds) {
            const twinkle = Math.max(0, Math.sin(nowSec * (1.2 + s.speed) + s.phase));
            if (twinkle < 0.25) continue;
            const px = (s.x + Math.sin(nowSec * 0.18 + s.phase) * 0.015) * w;
            const py = (yMin + s.y * (yMax - yMin)) * h;
            const len = (mode === 'phuquoc-sunset' ? 14 : 9) * (0.5 + twinkle * 0.7);
            ctx.fillStyle = `rgba(${color}, ${(twinkle * 0.42).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(px, py, len, 1.3, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (mode === 'dalat-pine-mist') {
          for (const s of seeds) {
            const px = ((s.x + nowSec * 0.012 * s.speed) % 1) * w;
            const py = (0.12 + ((s.y + Math.sin(nowSec * 0.45 + s.phase) * 0.04 + 1) % 0.72)) * h;
            const alpha = 0.12 + 0.22 * (0.5 + 0.5 * Math.sin(nowSec * 0.9 + s.phase));
            ctx.fillStyle = `rgba(255, 240, 196, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(px, py, s.size, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (mode === 'saigon-lights') {
          const gradY = h * 0.68;
          for (let i = 0; i < 3; i += 1) {
            const laneY = h * (0.615 + i * 0.018);
            const prog = (nowSec * (0.05 + i * 0.014) + i * 0.37) % 1;
            const tx = -60 + prog * (w + 120);
            const g = ctx.createLinearGradient(tx - 54, laneY, tx + 16, laneY);
            g.addColorStop(0, 'rgba(255, 210, 130, 0)');
            g.addColorStop(0.75, i === 1 ? 'rgba(255, 190, 118, 0.34)' : 'rgba(255, 232, 178, 0.30)');
            g.addColorStop(1, 'rgba(255, 245, 220, 0)');
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(tx - 54, laneY);
            ctx.lineTo(tx + 16, laneY);
            ctx.stroke();
          }
          for (const s of seeds) {
            const px = (0.12 + s.x * 0.78) * w;
            const py = gradY + s.y * (h * 0.24);
            const breath = 0.08 + 0.10 * (0.5 + 0.5 * Math.sin(nowSec * 0.7 + s.phase));
            ctx.fillStyle = `rgba(255, 214, 138, ${breath.toFixed(3)})`;
            ctx.fillRect(px - 10, py, 20, 1.5);
          }
        }
      },
    });

    return () => {
      controller.destroy();
      ro?.disconnect();
    };
  }, [mode, isVisible, tier]);

  if (String(tier || 'HIGH').toUpperCase() === 'LITE') return null;

  return (
    <canvas
      ref={canvasRef}
      className="dest-ambient-canvas"
      aria-hidden="true"
    />
  );
}

const DestinationAmbientEffects = ({ effectId, isActive, isSectionVisible, tier = 'high', reducedMotion = false }) => {
  if (!isActive || reducedMotion || !effectId) return null;
  const activeRun = isSectionVisible;

  return (
    <div
      className={`dest-ambient-stage dest-ambient--${effectId} ${activeRun ? 'is-running' : 'is-paused'}`}
      aria-hidden="true"
    >
      {/* 01. Hà Nội — Sunbeams through willow canopy, drifting leaves & calm lake glow */}
      {effectId === 'hanoi-sunbeams' && (
        <>
          <div className="amb-hanoi-sunbeam amb-hanoi-sunbeam--a" />
          <div className="amb-hanoi-sunbeam amb-hanoi-sunbeam--b" />
          <div className="amb-hanoi-lake-sheen" />
          <svg className="amb-hanoi-leaves" viewBox="0 0 240 160" fill="none">
            <path className="amb-leaf amb-leaf--1" d="M24 22c7-4 13 1 15 7-7 2-13-1-15-7Z" />
            <path className="amb-leaf amb-leaf--2" d="M188 18c6-3 11 2 12 7-6 1.5-10.5-1.5-12-7Z" />
            <path className="amb-leaf amb-leaf--3" d="M96 42c5-3 9 1 10 5-5 1.5-8.5-.5-10-5Z" />
          </svg>
          <AmbientShimmerCanvas mode={effectId} isVisible={activeRun} tier={tier} />
        </>
      )}

      {/* 02. Sa Pa — Multi-layer highland clouds & clearing valley sunlight */}
      {effectId === 'sapa-clouds' && (
        <>
          <div className="amb-sapa-cloud amb-sapa-cloud--back" />
          <div className="amb-sapa-cloud amb-sapa-cloud--front" />
          <div className="amb-sapa-mist-veil" />
          <div className="amb-sapa-valley-light" />
        </>
      )}

      {/* 03. Hạ Long — Localized emerald water shimmer, gentle ripples & aerial karst haze */}
      {effectId === 'halong-emerald' && (
        <>
          <div className="amb-halong-haze" />
          <div className="amb-halong-ripple amb-halong-ripple--1" />
          <div className="amb-halong-ripple amb-halong-ripple--2" />
          <AmbientShimmerCanvas mode={effectId} isVisible={activeRun} tier={tier} />
        </>
      )}

      {/* 04. Ninh Bình — Soft karst mist wisps, mirror river sheen & foreground leaf reveal */}
      {effectId === 'ninhbinh-mist' && (
        <>
          <div className="amb-ninhbinh-mist amb-ninhbinh-mist--a" />
          <div className="amb-ninhbinh-mist amb-ninhbinh-mist--b" />
          <div className="amb-ninhbinh-river-sheen" />
          <div className="amb-ninhbinh-fg-leaf amb-ninhbinh-fg-leaf--left" />
          <div className="amb-ninhbinh-fg-leaf amb-ninhbinh-fg-leaf--right" />
        </>
      )}

      {/* 05. Đà Nẵng — Sea of clouds beneath Golden Bridge & warm dawn horizon sweep */}
      {effectId === 'danang-golden-bridge' && (
        <>
          <div className="amb-danang-horizon-glow" />
          <div className="amb-danang-cloud amb-danang-cloud--low" />
          <div className="amb-danang-cloud amb-danang-cloud--mid" />
          <div className="amb-danang-bridge-sweep" />
        </>
      )}

      {/* 06. Huế — Golden light sweep across Ngọ Môn roof tiles & serene falling petals */}
      {effectId === 'hue-imperial' && (
        <>
          <div className="amb-hue-golden-sweep" />
          <svg className="amb-hue-petals" viewBox="0 0 320 220" fill="none">
            <ellipse className="amb-petal amb-petal--1" cx="62" cy="18" rx="3.4" ry="1.8" />
            <ellipse className="amb-petal amb-petal--2" cx="152" cy="30" rx="2.9" ry="1.5" />
            <ellipse className="amb-petal amb-petal--3" cx="238" cy="14" rx="3.6" ry="1.8" />
            <ellipse className="amb-petal amb-petal--4" cx="108" cy="52" rx="2.6" ry="1.4" />
            <ellipse className="amb-petal amb-petal--5" cx="272" cy="48" rx="3.0" ry="1.6" />
          </svg>
        </>
      )}

      {/* 07. Nha Trang — Sunlit coastal caustics, shore wave glint & bright sea shimmer */}
      {effectId === 'nhatrang-coastal' && (
        <>
          <div className="amb-nhatrang-caustics" />
          <div className="amb-nhatrang-wave" />
          <AmbientShimmerCanvas mode={effectId} isVisible={activeRun} tier={tier} />
        </>
      )}

      {/* 08. Đà Lạt — Drifting morning fog between pines, canopy sun rays & light dust */}
      {effectId === 'dalat-pine-mist' && (
        <>
          <div className="amb-dalat-ray amb-dalat-ray--a" />
          <div className="amb-dalat-ray amb-dalat-ray--b" />
          <div className="amb-dalat-fog amb-dalat-fog--a" />
          <div className="amb-dalat-fog amb-dalat-fog--b" />
          <AmbientShimmerCanvas mode={effectId} isVisible={activeRun} tier={tier} />
        </>
      )}

      {/* 09. Hồ Chí Minh — Smooth twilight city warmth, river reflection & subtle light trails */}
      {effectId === 'saigon-lights' && (
        <>
          <div className="amb-saigon-skyline-glow" />
          <div className="amb-saigon-river-bloom" />
          <AmbientShimmerCanvas mode={effectId} isVisible={activeRun} tier={tier} />
        </>
      )}

      {/* 10. Phú Quốc — Golden sunset reflection path, gentle waves & swaying palm fronds */}
      {effectId === 'phuquoc-sunset' && (
        <>
          <div className="amb-phuquoc-sunset-path" />
          <div className="amb-phuquoc-wave amb-phuquoc-wave--1" />
          <div className="amb-phuquoc-wave amb-phuquoc-wave--2" />
          <svg className="amb-phuquoc-palm" viewBox="0 0 180 140" fill="none">
            <path d="M-8 10C34 12 72 28 104 62C66 44 30 34 -8 30Z" />
            <path d="M-8 24C26 32 58 54 84 94C48 70 18 56 -8 48Z" />
            <path d="M4 -6C48 2 92 16 132 42C86 24 44 16 4 12Z" />
          </svg>
          <AmbientShimmerCanvas mode={effectId} isVisible={activeRun} tier={tier} />
        </>
      )}
    </div>
  );
};

export default DestinationAmbientEffects;
