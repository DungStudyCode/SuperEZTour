import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  computeOptimalCanvasSize,
  createManagedRafLoop,
  getRenderingState,
} from '../../../../core/performance';

/**
 * WEB-PERF-09 — Zero-Three.js Canvas 2D Universal Fallback Stage for Signature Journeys (S03).
 *
 * Reproduces the SignaturePhotoWebGL GLSL depth-map & studio lighting choreography
 * strictly inside the active 4:3 product image frame on ALL devices (WebGL unavailable,
 * context lost, mobile, tablet, BALANCED, LITE):
 * - 3-zone 2.5D vertical horizon/midground/foreground depth parallax
 * - Cinematic micro-camera zoom + subtle breathing (1.0 + 0.055 * hover + sin(t*0.9)*0.006*hover)
 * - Dynamic radial specular studio spotlight tracking uLightPos + subtle foreground rim lift
 * - Smooth GSAP hover/focus transitions (0.34s in / 0.32s out) with ZERO Three.js payload
 */
const SignaturePhotoCanvas2D = ({
  activeCard,
  pointerRef,
  isSectionVisible,
  prefersReducedMotion,
  savedProgressRef,
  onRendererStatus,
}) => {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  const stRef = useRef({
    cache: new Map(), // id -> HTMLImageElement
    currentId: null,
    currentImg: null,
    hoverObj: { value: 0 },
    hoverTween: null,
    disposed: false,
    startTime: performance.now(),
    smoothMouse: { x: 0, y: 0 },
    smoothLight: { x: 0.5, y: 0.5 },
  });

  useEffect(() => {
    const st = stRef.current;
    if (prefersReducedMotion || typeof window === 'undefined') {
      setReady(false);
      onRendererStatus?.(false);
      return undefined;
    }
    st.disposed = false;
    setReady(true);
    onRendererStatus?.(true);

    return () => {
      st.disposed = true;
      st.hoverTween?.kill();
      st.cache.clear();
      st.currentImg = null;
      setReady(false);
      onRendererStatus?.(false);
    };
  }, [prefersReducedMotion, onRendererStatus]);

  // Sync active card image, pixel-budgeted canvas dimensions, and GSAP hover weight
  useEffect(() => {
    const st = stRef.current;
    const canvas = canvasRef.current;
    if (!ready || !canvas) return undefined;

    st.hoverTween?.kill();

    if (!activeCard) {
      st.currentId = null;
      st.hoverTween = gsap.to(st.hoverObj, {
        value: 0,
        duration: 0.32,
        ease: 'power3.out',
      });
      return undefined;
    }

    const { id, imgUrl, rect } = activeCard;
    st.currentId = id;

    if (rect && rect.width > 0 && rect.height > 0) {
      const sized = computeOptimalCanvasSize(rect.width, rect.height, {
        maxDpr: getRenderingState().maxDpr || 1.25,
        maxPixels: 1_800_000,
        maxSide: 1920,
        minWidth: 160,
        minHeight: 120,
      });
      if (canvas.width !== sized.width || canvas.height !== sized.height) {
        canvas.width = sized.width;
        canvas.height = sized.height;
      }
    }

    const activate = (img) => {
      if (st.disposed || st.currentId !== id) return;
      st.currentImg = img;
      const snap = savedProgressRef?.current;
      if (snap && snap.id === id && typeof snap.hover === 'number') {
        st.hoverObj.value = Math.max(0, Math.min(1, snap.hover));
        savedProgressRef.current = null;
      }
      st.hoverTween = gsap.to(st.hoverObj, {
        value: 1,
        duration: 0.34,
        ease: 'power2.out',
      });
    };

    if (st.cache.has(id)) {
      activate(st.cache.get(id));
      return undefined;
    }

    let cancelled = false;
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => {
      if (cancelled || st.disposed) return;
      st.cache.set(id, img);
      activate(img);
    };
    img.src = imgUrl;

    return () => {
      cancelled = true;
    };
  }, [activeCard, ready, savedProgressRef]);

  // Managed rAF loop (0/sec offscreen, hidden, or idle)
  useEffect(() => {
    const canvas = canvasRef.current;
    const st = stRef.current;
    if (!ready || !canvas || !isSectionVisible || prefersReducedMotion) return undefined;

    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return undefined;

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      getFpsLimit: () => getRenderingState().canvasTargetFps || 30,
      onFrame: (now) => {
        if (st.disposed) return;
        const cw = canvas.width;
        const ch = canvas.height;
        if (cw <= 1 || ch <= 1) return;

        const hover = st.hoverObj.value;
        if (!st.currentImg || hover <= 0.005) {
          ctx.clearRect(0, 0, cw, ch);
          return;
        }

        const t = (now - st.startTime) * 0.001;
        const ptr = pointerRef?.current || { nx: 0, ny: 0, px: 0.5, py: 0.5 };
        const rawNx = Number.isFinite(ptr.nx) ? ptr.nx : 0;
        const rawNy = Number.isFinite(ptr.ny) ? ptr.ny : 0;
        const rawPx = Number.isFinite(ptr.px) ? ptr.px : (Number.isFinite(ptr.lx) ? ptr.lx : 0.5);
        const rawPy = Number.isFinite(ptr.py) ? ptr.py : (Number.isFinite(ptr.ly) ? ptr.ly : 0.5);

        // Subtle breathing parallax fallback when touch/focus activates without pointer movement
        const hasPtr = Math.abs(rawNx) + Math.abs(rawNy) > 0.01;
        const tx = hasPtr ? rawNx : Math.sin(t * 0.85) * 0.32;
        const ty = hasPtr ? rawNy : Math.cos(t * 0.65) * 0.22;
        const tlx = hasPtr ? rawPx : 0.5 + Math.sin(t * 0.7) * 0.18;
        const tly = hasPtr ? rawPy : 0.44 + Math.cos(t * 0.6) * 0.12;

        st.smoothMouse.x += (tx - st.smoothMouse.x) * 0.1;
        st.smoothMouse.y += (ty - st.smoothMouse.y) * 0.1;
        st.smoothLight.x += (tlx - st.smoothLight.x) * 0.1;
        st.smoothLight.y += (tly - st.smoothLight.y) * 0.1;

        const img = st.currentImg;
        const iw = img.naturalWidth || img.width || 1200;
        const ih = img.naturalHeight || img.height || 900;
        const aspectCanvas = cw / ch;
        const aspectImg = iw / ih;

        let baseW = cw;
        let baseH = ch;
        if (aspectCanvas > aspectImg) {
          baseW = cw;
          baseH = cw / aspectImg;
        } else {
          baseH = ch;
          baseW = ch * aspectImg;
        }

        const zoom = 1.0 + 0.055 * hover + Math.sin(t * 0.9) * 0.006 * hover;
        const drawW = baseW * zoom;
        const drawH = baseH * zoom;
        const originX = (cw - drawW) * 0.5;
        const originY = (ch - drawH) * 0.5;

        const shiftX = -st.smoothMouse.x * cw * 0.026 * hover;
        const shiftY = -st.smoothMouse.y * ch * 0.022 * hover;

        ctx.clearRect(0, 0, cw, ch);
        ctx.save();
        ctx.globalAlpha = hover;

        // Zone 1 (Horizon/Sky 0%..100% base): subtle 0.32x parallax
        ctx.drawImage(img, originX + shiftX * 0.32, originY + shiftY * 0.32, drawW, drawH);

        // Zone 2 (Midground Subject 36%..100%): 0.72x parallax
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, ch * 0.36, cw, ch * 0.64);
        ctx.clip();
        ctx.globalAlpha = hover * 0.78;
        ctx.drawImage(img, originX + shiftX * 0.72, originY + shiftY * 0.72, drawW, drawH);
        ctx.restore();

        // Zone 3 (Foreground 64%..100%): 1.22x parallax for true 2.5D depth feel
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, ch * 0.64, cw, ch * 0.36);
        ctx.clip();
        ctx.globalAlpha = hover * 0.74;
        ctx.drawImage(img, originX + shiftX * 1.22, originY + shiftY * 1.22, drawW, drawH);
        ctx.restore();

        // Studio Specular Spotlight matching PHOTO_FRAG radial lightDist
        const lx = Number.isFinite(st.smoothLight.x) ? st.smoothLight.x * cw : cw * 0.5;
        const ly = Number.isFinite(st.smoothLight.y) ? st.smoothLight.y * ch : ch * 0.5;
        const radius = Math.max(1, Math.max(cw, ch) * 0.56);
        const specGrad = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius);
        specGrad.addColorStop(0, `rgba(255, 250, 238, ${(0.15 * hover).toFixed(4)})`);
        specGrad.addColorStop(0.55, `rgba(255, 245, 224, ${(0.05 * hover).toFixed(4)})`);
        specGrad.addColorStop(1, 'rgba(255, 245, 224, 0)');
        ctx.globalCompositeOperation = 'screen';
        ctx.fillStyle = specGrad;
        ctx.fillRect(0, 0, cw, ch);

        ctx.restore();
      },
    });

    return () => loop.destroy();
  }, [ready, isSectionVisible, prefersReducedMotion, pointerRef]);

  const isVisible = Boolean(activeCard && ready);
  const overlayStyle = activeCard?.rect
    ? {
        left: `${activeCard.rect.left}px`,
        top: `${activeCard.rect.top}px`,
        width: `${activeCard.rect.width}px`,
        height: `${activeCard.rect.height}px`,
      }
    : undefined;

  return (
    <div
      className={`sig-photo-webgl-overlay sig-photo-canvas2d-overlay ${isVisible ? 'is-active' : ''}`}
      data-renderer="canvas2d"
      style={overlayStyle}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="sig-photo-webgl-canvas" />
    </div>
  );
};

export default SignaturePhotoCanvas2D;
