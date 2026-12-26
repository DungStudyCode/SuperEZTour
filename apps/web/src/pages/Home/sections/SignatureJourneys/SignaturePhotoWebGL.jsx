import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import {
  acquireWebGLSlot,
  computeOptimalCanvasSize,
  createManagedRafLoop,
  getRenderingState,
  releaseWebGLSlot,
} from '../../../../core/performance';

const PHOTO_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * S03 — Real WebGL Depth-Map Displacement & Luxury Studio Lighting Shader
 * - Samples a lazily generated procedural depth map (luminance + horizon + foreground focus)
 *   to create true 2.5D spatial parallax strictly inside the 4:3 product image frame.
 * - Adds cinematic micro-camera zoom, subtle cursor-driven specular lighting, and smooth spring return.
 * - Strictly NO atmosphere, NO particles, NO fog, NO bokeh, NO 3D decorative objects (S04 excluded).
 */
const PHOTO_FRAG = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform sampler2D uDepthMap;
  uniform vec2 uMouse;       // Normalized -1..1
  uniform vec2 uLightPos;    // Normalized 0..1
  uniform float uHover;      // 0..1 smooth hover weight
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    // 1. Sample depth map (0 = distant horizon/sky, 1 = foreground subject)
    float depth = texture2D(uDepthMap, vUv).r;

    // 2. Subtle cinematic camera breathing + micro zoom inside frame (prevents edge clamp artifacts)
    float zoom = 1.0 + 0.055 * uHover + sin(uTime * 0.9) * 0.006 * uHover;
    vec2 centered = (vUv - 0.5) / zoom + 0.5;

    // 3. True 2.5D depth-map parallax displacement + gentle camera pan
    vec2 depthOffset = uMouse * (depth - 0.45) * 0.026 * uHover;
    vec2 panOffset = uMouse * 0.011 * uHover;
    vec2 displacedUv = clamp(centered - depthOffset - panOffset, 0.003, 0.997);

    // 4. Multi-layer micro chromatic depth separation only at strong parallax delta
    float sep = length(depthOffset) * 0.14;
    float r = texture2D(uTexture, clamp(displacedUv + vec2(sep, 0.0), 0.003, 0.997)).r;
    float g = texture2D(uTexture, displacedUv).g;
    float b = texture2D(uTexture, clamp(displacedUv - vec2(sep, 0.0), 0.003, 0.997)).b;
    vec3 col = vec3(r, g, b);

    // 5. Dynamic cursor-tracked specular lighting + subtle foreground depth lift
    float lightDist = distance(vUv, uLightPos);
    float spec = exp(-lightDist * 3.2) * 0.11 * uHover;
    float rimContrast = (depth - 0.5) * 0.035 * uHover;
    col = clamp(col + vec3(spec * 1.04, spec * 1.01, spec * 0.96) + vec3(rimContrast), 0.0, 1.0);

    gl_FragColor = vec4(col, uHover);
  }
`;

/**
 * Generates a real procedural 2.5D depth map CanvasTexture from a loaded HTMLImageElement.
 * Combines vertical perspective prior (lower = closer foreground, upper = distant sky/horizon),
 * central subject focus bias, and smoothed image luminance/contrast cues.
 */
function generateProceduralDepthTexture(img) {
  const w = 160;
  const h = 120;
  const srcCanvas = document.createElement('canvas');
  srcCanvas.width = w;
  srcCanvas.height = h;
  const srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  if (!srcCtx) return null;

  srcCtx.drawImage(img, 0, 0, w, h);

  let pixels;
  try {
    pixels = srcCtx.getImageData(0, 0, w, h).data;
  } catch {
    // Tainted cross-origin image: fall back cleanly to smooth perspective depth gradient
    return createFallbackDepthTexture();
  }

  const outCanvas = document.createElement('canvas');
  outCanvas.width = w;
  outCanvas.height = h;
  const outCtx = outCanvas.getContext('2d');
  if (!outCtx) return null;

  const outImg = outCtx.createImageData(w, h);
  const out = outImg.data;

  for (let y = 0; y < h; y++) {
    const ny = y / (h - 1); // 0 top (sky/horizon) -> 1 bottom (foreground)
    for (let x = 0; x < w; x++) {
      const nx = x / (w - 1);
      const idx = (y * w + x) * 4;
      const lum = (pixels[idx] * 0.299 + pixels[idx + 1] * 0.587 + pixels[idx + 2] * 0.114) / 255;

      // Center-weighted subject focus + lower-frame foreground prior
      const dx = nx - 0.5;
      const dy = ny - 0.58;
      const centerFocus = Math.max(0, 1 - Math.hypot(dx * 1.35, dy * 1.25));
      const verticalPrior = Math.pow(ny, 0.85);
      // Bright sky in top third sits further back; darker/richer foreground pops forward
      const skyMask = ny < 0.38 ? lum * 0.35 : 0;

      const depthVal = Math.max(
        0.04,
        Math.min(0.98, verticalPrior * 0.52 + centerFocus * 0.34 + (1 - lum) * 0.18 - skyMask)
      );
      const byte = Math.round(depthVal * 255);
      out[idx] = byte;
      out[idx + 1] = byte;
      out[idx + 2] = byte;
      out[idx + 3] = 255;
    }
  }

  outCtx.putImageData(outImg, 0, 0);

  // Soft blur pass so depth transitions are organic with zero jagged artifacts
  const smoothCanvas = document.createElement('canvas');
  smoothCanvas.width = w;
  smoothCanvas.height = h;
  const smoothCtx = smoothCanvas.getContext('2d');
  if (smoothCtx) {
    smoothCtx.filter = 'blur(5px)';
    smoothCtx.drawImage(outCanvas, 0, 0);
  }

  const tex = new THREE.CanvasTexture(smoothCtx ? smoothCanvas : outCanvas);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

function createFallbackDepthTexture() {
  const c = document.createElement('canvas');
  c.width = 64;
  c.height = 48;
  const ctx = c.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 48);
    grad.addColorStop(0, '#1e1e1e');
    grad.addColorStop(0.55, '#8a8a8a');
    grad.addColorStop(1, '#f0f0f0');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 48);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Single-renderer WebGL Stage for Signature Journeys (S03).
 * Mounts ONE WebGL canvas over the currently hovered card's 4:3 image container.
 * Pauses rAF automatically when idle, off-screen, hidden tab, mobile, or reduced-motion.
 */
const SignaturePhotoWebGL = ({
  activeCard,
  pointerRef,
  isSectionVisible,
  prefersReducedMotion,
  savedProgressRef,
  onWebGLStatus,
  onFailover,
  onRestored,
}) => {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  const gpuRef = useRef({
    renderer: null,
    scene: null,
    camera: null,
    material: null,
    cache: new Map(), // id -> { photoTex, depthTex }
    fallbackDepth: null,
    currentId: null,
    hoverTween: null,
    rafId: null,
    disposed: false,
    startTime: performance.now(),
    smoothMouse: { x: 0, y: 0 },
    smoothLight: { x: 0.5, y: 0.5 },
  });

  // Initialize ONE WebGLRenderer when Universal Renderer Contract selects WebGL
  useEffect(() => {
    const canvas = canvasRef.current;
    const rendering = getRenderingState();
    if (!canvas || prefersReducedMotion || !rendering.canUseWebGL || typeof window === 'undefined') {
      return undefined;
    }
    if (!acquireWebGLSlot('home-sig-photo-webgl')) {
      onFailover?.('creation-failed', { id: gpuRef.current.currentId, hover: 0.5 });
      return undefined;
    }

    const st = gpuRef.current;
    st.disposed = false;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: false,
        powerPreference: 'default',
      });
    } catch {
      releaseWebGLSlot('home-sig-photo-webgl');
      onWebGLStatus?.(false);
      onFailover?.('creation-failed', { id: st.currentId, hover: 0.5 });
      return undefined;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, rendering.maxDpr || 1.5));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = true;

    const handleContextLost = (e) => {
      e.preventDefault();
      const snapshot = {
        id: st.currentId,
        hover: st.material?.uniforms?.uHover?.value ?? 0.5,
      };
      setReady(false);
      onWebGLStatus?.(false);
      onFailover?.('context-lost', snapshot);
    };
    const handleContextRestored = () => {
      onRestored?.();
      if (!st.disposed) {
        setReady(true);
        onWebGLStatus?.(true);
      }
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const dummyPhoto = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1);
    dummyPhoto.needsUpdate = true;
    const fallbackDepth = createFallbackDepthTexture();

    const material = new THREE.ShaderMaterial({
      vertexShader: PHOTO_VERT,
      fragmentShader: PHOTO_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTexture: { value: dummyPhoto },
        uDepthMap: { value: fallbackDepth },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uLightPos: { value: new THREE.Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uTime: { value: 0 },
      },
    });

    const quadGeo = new THREE.PlaneGeometry(2, 2);
    scene.add(new THREE.Mesh(quadGeo, material));

    st.renderer = renderer;
    st.scene = scene;
    st.camera = camera;
    st.material = material;
    st.fallbackDepth = fallbackDepth;
    setReady(true);
    onWebGLStatus?.(true);

    return () => {
      st.disposed = true;
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.hoverTween?.kill();
      for (const entry of st.cache.values()) {
        entry.photoTex?.dispose();
        entry.depthTex?.dispose();
      }
      st.cache.clear();
      dummyPhoto.dispose();
      fallbackDepth?.dispose();
      quadGeo.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
      releaseWebGLSlot('home-sig-photo-webgl');
      st.renderer = null;
      st.scene = null;
      st.camera = null;
      st.material = null;
      st.fallbackDepth = null;
      setReady(false);
    };
  }, [prefersReducedMotion, onWebGLStatus]);

  // Lazy-load photo texture + procedural depth map whenever activeCard changes
  useEffect(() => {
    const st = gpuRef.current;
    if (!ready || !st.renderer || !st.material) return;

    st.hoverTween?.kill();

    if (!activeCard) {
      st.currentId = null;
      st.hoverTween = gsap.to(st.material.uniforms.uHover, {
        value: 0,
        duration: 0.32,
        ease: 'power3.out',
      });
      return;
    }

    const { id, imgUrl, rect } = activeCard;
    st.currentId = id;

    if (rect.width > 0 && rect.height > 0) {
      const sized = computeOptimalCanvasSize(rect.width, rect.height, {
        maxDpr: getRenderingState().maxDpr || 1.5,
        maxPixels: 2_600_000,
        maxSide: 2560,
        minWidth: 160,
        minHeight: 160,
      });
      st.renderer.setPixelRatio(sized.dpr);
      st.renderer.setSize(rect.width, rect.height, false);
    }

    const applyEntry = (entry) => {
      if (st.disposed || st.currentId !== id || !st.material) return;
      st.material.uniforms.uTexture.value = entry.photoTex;
      st.material.uniforms.uDepthMap.value = entry.depthTex || st.fallbackDepth;
      const saved = savedProgressRef?.current;
      if (saved && saved.id === id && typeof saved.hover === 'number') {
        st.material.uniforms.uHover.value = Math.min(1, Math.max(0, saved.hover));
      }
      st.hoverTween = gsap.to(st.material.uniforms.uHover, {
        value: 1,
        duration: 0.34,
        ease: 'power2.out',
      });
    };

    if (st.cache.has(id)) {
      applyEntry(st.cache.get(id));
      return;
    }

    if (!imgUrl) return;

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.onload = () => {
      if (st.disposed) return;
      const photoTex = new THREE.Texture(img);
      // ShaderMaterial samples & outputs sRGB directly so hover matches native <img> 1:1
      photoTex.colorSpace = THREE.NoColorSpace;
      photoTex.minFilter = THREE.LinearFilter;
      photoTex.magFilter = THREE.LinearFilter;
      photoTex.generateMipmaps = false;
      photoTex.needsUpdate = true;

      const depthTex = generateProceduralDepthTexture(img) || st.fallbackDepth;
      const entry = { photoTex, depthTex };
      st.cache.set(id, entry);
      applyEntry(entry);
    };
    img.onerror = () => {
      // Fail gracefully to native <img> + CSS parallax
    };
    img.src = imgUrl;
  }, [activeCard, ready]);

  // Render loop — truly cancels rAF when not hovering, offscreen, or tab hidden
  useEffect(() => {
    const st = gpuRef.current;
    const canvas = canvasRef.current;
    if (!ready || !st.renderer || !activeCard || !isSectionVisible || prefersReducedMotion) {
      return undefined;
    }

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      onFrame: (now) => {
        if (st.disposed || !st.renderer || !st.material) return;
        const t = (now - st.startTime) * 0.001;
        const ptr = pointerRef.current || { nx: 0, ny: 0, px: 0.5, py: 0.5 };

        st.smoothMouse.x += (ptr.nx - st.smoothMouse.x) * 0.11;
        st.smoothMouse.y += (ptr.ny - st.smoothMouse.y) * 0.11;
        st.smoothLight.x += (ptr.px - st.smoothLight.x) * 0.14;
        st.smoothLight.y += (1.0 - ptr.py - st.smoothLight.y) * 0.14;

        const u = st.material.uniforms;
        u.uMouse.value.set(st.smoothMouse.x, -st.smoothMouse.y);
        u.uLightPos.value.set(st.smoothLight.x, st.smoothLight.y);
        u.uTime.value = t;

        st.renderer.render(st.scene, st.camera);
      },
    });

    return () => loop.destroy();
  }, [activeCard, ready, isSectionVisible, prefersReducedMotion, pointerRef]);

  const style = activeCard?.rect
    ? {
        left: `${activeCard.rect.left}px`,
        top: `${activeCard.rect.top}px`,
        width: `${activeCard.rect.width}px`,
        height: `${activeCard.rect.height}px`,
      }
    : undefined;

  return (
    <div
      className={`sig-photo-webgl-overlay ${activeCard && ready ? 'is-active' : ''}`}
      data-renderer="webgl"
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="sig-photo-webgl-canvas" />
    </div>
  );
};

export default SignaturePhotoWebGL;
