import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  computeOptimalCanvasSize,
  createManagedRafLoop,
  getRenderingState,
} from '../../../../core/performance';

function parseObjectPosition(pos = 'center center') {
  const parts = String(pos).trim().split(/\s+/);
  const toNorm = (token) => {
    if (!token || token === 'center') return 0.5;
    if (token === 'left' || token === 'top') return 0.0;
    if (token === 'right' || token === 'bottom') return 1.0;
    if (token.endsWith('%')) {
      return Math.min(1, Math.max(0, parseFloat(token) / 100));
    }
    return 0.5;
  };
  return [toNorm(parts[0]), toNorm(parts[1] || 'center')];
}

function drawCoverWithParallax(
  ctx,
  img,
  cw,
  ch,
  focus,
  zoom,
  dxFrac,
  dyFrac,
  mouseX,
  mouseY,
  colorGrade
) {
  const iw = img.naturalWidth || img.width || 1920;
  const ih = img.naturalHeight || img.height || 1080;
  const screenAspect = cw / Math.max(1, ch);
  const imgAspect = iw / Math.max(1, ih);

  let baseDrawW = cw;
  let baseDrawH = ch;
  if (screenAspect > imgAspect) {
    baseDrawW = cw;
    baseDrawH = cw / imgAspect;
  } else {
    baseDrawH = ch;
    baseDrawW = ch * imgAspect;
  }

  const z = Math.max(1, zoom);
  const drawW = baseDrawW * z;
  const drawH = baseDrawH * z;

  const baseX = (cw - drawW) * focus[0] + dxFrac * cw;
  const baseY = (ch - drawH) * focus[1] + dyFrac * ch;

  // Apply gentle depth parallax: upper horizon shifts 0.45x, lower foreground shifts 1.0x
  const shiftX = -mouseX * cw * 0.017;
  const shiftY = -mouseY * ch * 0.014;

  const hasGrade =
    colorGrade &&
    (Math.abs((colorGrade.brightness ?? 1) - 1) > 0.01 ||
      Math.abs((colorGrade.contrast ?? 1) - 1) > 0.01 ||
      Math.abs((colorGrade.saturation ?? 1) - 1) > 0.01);

  ctx.save();
  if (hasGrade && 'filter' in ctx) {
    ctx.filter = `brightness(${colorGrade.brightness ?? 1}) contrast(${colorGrade.contrast ?? 1}) saturate(${colorGrade.saturation ?? 1})`;
  }

  // Band 1: full image at horizon depth (0.45x)
  ctx.drawImage(img, baseX + shiftX * 0.45, baseY + shiftY * 0.45, drawW, drawH);

  // Band 2: foreground depth parallax (lower 52% subtly shifts faster when parallax active)
  if (Math.abs(shiftX) + Math.abs(shiftY) > 0.6) {
    ctx.beginPath();
    ctx.rect(0, ch * 0.48, cw, ch * 0.52);
    ctx.clip();
    ctx.globalAlpha = 0.72;
    ctx.drawImage(img, baseX + shiftX, baseY + shiftY, drawW, drawH);
  }
  ctx.restore();
}

/**
 * WEB-PERF-09 — Zero-Three.js Canvas 2D Universal Fallback Stage for Homepage Hero (H01 + H02).
 *
 * Reproduces the HeroWebGLStage GLSL choreography with visual equivalence on ALL devices
 * (WebGL unavailable, context lost, mobile, tablet, BALANCED, LITE):
 * - Exact CSS object-fit: cover + object-position focal framing
 * - Slow cinematic Ken Burns zoom (1.00 -> 1.055 over 9.5s)
 * - Direction-aware organic liquid wave curtain transition (0.92s power3.inOut)
 * - Subtle lens-edge sheen along peak wave front + horizon/foreground depth parallax
 * - Restores live failover progress snapshot with ZERO black frame and ZERO Three.js payload
 */
const HeroCanvas2DStage = ({
  slides,
  activeIndex,
  direction,
  mouseRef,
  isHeroVisible,
  prefersReducedMotion,
  savedProgressRef,
  onReadyChange,
}) => {
  const canvasRef = useRef(null);
  const [canvasReady, setCanvasReady] = useState(false);

  const activeSlide = slides[activeIndex];
  const isDestinationSlide = Boolean(activeSlide && activeSlide.type === 'destination');

  useEffect(() => {
    onReadyChange?.(Boolean(canvasReady && isDestinationSlide));
  }, [canvasReady, isDestinationSlide, onReadyChange]);

  const stateRef = useRef({
    images: new Map(),
    currentIndex: -1,
    prevEntry: null,
    nextEntry: null,
    progressObj: { value: 1 },
    zoomObj: { value: 1 },
    direction: 1,
    colorGrade: { brightness: 1, contrast: 1, saturation: 1 },
    transitionTween: null,
    zoomTween: null,
    mouseSmooth: { x: 0, y: 0 },
    clockStart: performance.now(),
    disposed: false,
  });

  const loadSlideImage = (slideIndex) => {
    const st = stateRef.current;
    const slide = slides[slideIndex];
    if (!slide || slide.type !== 'destination' || !slide.image) return Promise.resolve(null);
    if (st.images.has(slide.id)) return Promise.resolve(st.images.get(slide.id));

    return new Promise((resolve) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        if (st.disposed) {
          resolve(null);
          return;
        }
        const pos =
          typeof window !== 'undefined' && window.innerWidth <= 767
            ? slide.mobileObjectPosition || slide.objectPosition
            : slide.objectPosition;
        const entry = {
          img,
          focus: parseObjectPosition(pos),
        };
        st.images.set(slide.id, entry);
        resolve(entry);
      };
      img.onerror = () => resolve(null);
      img.src = slide.image;
    });
  };

  // Lifecycle & ResizeObserver with WEB-PERF-07 Canvas Pixel Budget
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion || typeof window === 'undefined') return undefined;

    const st = stateRef.current;
    st.disposed = false;

    const syncSize = () => {
      if (!canvas.parentElement || st.disposed) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const rendering = getRenderingState();
      const sized = computeOptimalCanvasSize(rect.width, rect.height, {
        maxDpr: rendering.maxDpr || 1.25,
        maxPixels: 2_400_000,
        maxSide: 2560,
        minWidth: 320,
        minHeight: 200,
      });
      if (canvas.width !== sized.width || canvas.height !== sized.height) {
        canvas.width = sized.width;
        canvas.height = sized.height;
      }
    };

    syncSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', syncSize, { passive: true });

    return () => {
      st.disposed = true;
      st.transitionTween?.kill();
      st.zoomTween?.kill();
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
      setCanvasReady(false);
    };
  }, [prefersReducedMotion]);

  // Trigger organic liquid wave curtain transition on slide change (or resume failover snapshot)
  useEffect(() => {
    const st = stateRef.current;
    if (prefersReducedMotion) return undefined;

    if (!isDestinationSlide) {
      setCanvasReady(false);
      return undefined;
    }

    let cancelled = false;

    loadSlideImage(activeIndex).then((nextEntry) => {
      if (cancelled || st.disposed || !nextEntry) return;

      const prevIdx = st.currentIndex;
      const prevSlide = slides[prevIdx];
      const prevEntry = prevSlide && prevIdx !== activeIndex ? st.images.get(prevSlide.id) || null : null;

      st.prevEntry = prevEntry;
      st.nextEntry = nextEntry;
      st.direction = direction >= 0 ? 1 : -1;
      st.colorGrade = {
        brightness: activeSlide?.brightness ?? 1.0,
        contrast: activeSlide?.contrast ?? 1.0,
        saturation: activeSlide?.saturation ?? 1.0,
      };
      st.currentIndex = activeIndex;
      setCanvasReady(true);

      st.transitionTween?.kill();
      st.zoomTween?.kill();

      // Resume seamlessly from saved WebGL failover progress snapshot if present
      const snap = savedProgressRef?.current;
      const resumeProgress =
        snap && snap.activeIndex === activeIndex && typeof snap.progress === 'number'
          ? Math.max(0, Math.min(1, snap.progress))
          : null;
      const resumeZoom =
        snap && snap.activeIndex === activeIndex && typeof snap.zoom === 'number'
          ? Math.max(1, Math.min(1.055, snap.zoom))
          : 1.0;
      if (snap && snap.activeIndex === activeIndex && savedProgressRef) {
        savedProgressRef.current = null;
      }

      if (prevEntry && (resumeProgress === null || resumeProgress < 0.99)) {
        st.progressObj.value = resumeProgress ?? 0;
        const remaining = 0.92 * (1 - st.progressObj.value);
        st.transitionTween = gsap.to(st.progressObj, {
          value: 1,
          duration: Math.max(0.08, remaining),
          ease: 'power3.inOut',
        });
      } else {
        st.progressObj.value = 1;
      }

      st.zoomObj.value = resumeZoom;
      const zoomRemaining = 9.5 * (1 - (resumeZoom - 1) / 0.055);
      st.zoomTween = gsap.to(st.zoomObj, {
        value: 1.055,
        duration: Math.max(0.5, zoomRemaining),
        ease: 'none',
      });

      // Preload neighbor destination images
      const nextIdx = (activeIndex + 1) % slides.length;
      const prevNeighbor = (activeIndex - 1 + slides.length) % slides.length;
      loadSlideImage(nextIdx);
      loadSlideImage(prevNeighbor);
    });

    return () => {
      cancelled = true;
    };
  }, [activeIndex, direction, isDestinationSlide, prefersReducedMotion, slides, activeSlide, savedProgressRef]);

  // Managed rAF loop (0/sec offscreen & tab hidden)
  useEffect(() => {
    const canvas = canvasRef.current;
    const st = stateRef.current;
    if (!canvas || !canvasReady || !isDestinationSlide || !isHeroVisible || prefersReducedMotion) {
      return undefined;
    }

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      getFpsLimit: () => getRenderingState().canvasTargetFps || 30,
      onFrame: (now) => {
        if (st.disposed || !st.nextEntry) return;
        const cw = canvas.width;
        const ch = canvas.height;
        if (cw <= 1 || ch <= 1) return;

        const t = (now - st.clockStart) * 0.001;
        const target = mouseRef?.current || { x: 0, y: 0 };
        // Gentle organic ambient sway when pointer is stationary (preserves alive depth on touch!)
        const ambientX = Math.sin(t * 0.42) * 0.14;
        const ambientY = Math.cos(t * 0.34) * 0.09;
        const tx = Math.abs(target.x) > 0.01 ? target.x : ambientX;
        const ty = Math.abs(target.y) > 0.01 ? target.y : ambientY;
        st.mouseSmooth.x += (tx - st.mouseSmooth.x) * 0.075;
        st.mouseSmooth.y += (ty - st.mouseSmooth.y) * 0.075;

        const p = Math.max(0, Math.min(1, st.progressObj.value));
        const dir = st.direction;
        const peak = Math.sin(p * Math.PI);

        ctx.clearRect(0, 0, cw, ch);

        if (!st.prevEntry || p >= 0.999) {
          drawCoverWithParallax(
            ctx,
            st.nextEntry.img,
            cw,
            ch,
            st.nextEntry.focus,
            st.zoomObj.value,
            0,
            0,
            st.mouseSmooth.x,
            st.mouseSmooth.y,
            st.colorGrade
          );
          return;
        }

        // 1. Previous slide receding with directional displacement
        const dispPrevX = -dir * p * 0.055;
        drawCoverWithParallax(
          ctx,
          st.prevEntry.img,
          cw,
          ch,
          st.prevEntry.focus,
          1.0 + 0.04 * (1 - p),
          dispPrevX,
          0,
          st.mouseSmooth.x,
          st.mouseSmooth.y,
          st.colorGrade
        );

        // 2. Organic wavy liquid curtain clip sweeping across viewport (matching GLSL waveField)
        const edgeNorm = -0.14 + 1.28 * p;
        const steps = 18;
        ctx.save();
        ctx.beginPath();
        if (dir > 0) {
          ctx.moveTo(0, 0);
          for (let i = 0; i <= steps; i += 1) {
            const ny = i / steps;
            const wave =
              (Math.sin(ny * 5.2 + t * 1.4) * 0.5 + Math.cos(edgeNorm * 3.8 - ny * 2.4 + t * 0.9) * 0.5) *
              0.07 *
              peak;
            const x = Math.max(0, Math.min(cw, (edgeNorm + wave) * cw));
            ctx.lineTo(x, ny * ch);
          }
          ctx.lineTo(0, ch);
        } else {
          ctx.moveTo(cw, 0);
          for (let i = 0; i <= steps; i += 1) {
            const ny = i / steps;
            const wave =
              (Math.sin(ny * 5.2 + t * 1.4) * 0.5 + Math.cos(edgeNorm * 3.8 - ny * 2.4 + t * 0.9) * 0.5) *
              0.07 *
              peak;
            const x = Math.max(0, Math.min(cw, (1 - (edgeNorm + wave)) * cw));
            ctx.lineTo(x, ny * ch);
          }
          ctx.lineTo(cw, ch);
        }
        ctx.closePath();
        ctx.clip();

        const dispNextX = dir * (1 - p) * 0.055;
        drawCoverWithParallax(
          ctx,
          st.nextEntry.img,
          cw,
          ch,
          st.nextEntry.focus,
          st.zoomObj.value,
          dispNextX,
          0,
          st.mouseSmooth.x,
          st.mouseSmooth.y,
          st.colorGrade
        );
        ctx.restore();

        // 3. Subtle luminous cinematic lens sheen along the moving wave front
        if (peak > 0.05) {
          const seamX = dir > 0 ? edgeNorm * cw : (1 - edgeNorm) * cw;
          const sheenW = cw * 0.09;
          const grad = ctx.createLinearGradient(seamX - sheenW, 0, seamX + sheenW, 0);
          grad.addColorStop(0, 'rgba(255, 250, 238, 0)');
          grad.addColorStop(0.5, `rgba(255, 248, 232, ${(0.16 * peak).toFixed(4)})`);
          grad.addColorStop(1, 'rgba(255, 250, 238, 0)');
          ctx.save();
          ctx.globalCompositeOperation = 'screen';
          ctx.fillStyle = grad;
          ctx.fillRect(seamX - sheenW, 0, sheenW * 2, ch);
          ctx.restore();
        }
      },
    });

    return () => loop.destroy();
  }, [canvasReady, isDestinationSlide, isHeroVisible, prefersReducedMotion, mouseRef]);

  return (
    <div
      className={`hero-webgl-stage hero-universal-canvas2d-stage ${canvasReady && isDestinationSlide ? 'is-active' : ''}`}
      data-renderer="canvas2d"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="hero-webgl-canvas" />
    </div>
  );
};

export default HeroCanvas2DStage;
