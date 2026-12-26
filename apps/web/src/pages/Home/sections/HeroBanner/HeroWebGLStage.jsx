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

const VERTEX_SHADER = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * H01 + H02 Custom GLSL Fragment Shader:
 * - Exact CSS object-fit: cover + object-position UV calculation
 * - Luminance + vertical-horizon pseudo-depth parallax driven by mouse (H01)
 * - Slow cinematic Ken Burns camera zoom & subtle drift (H01)
 * - Direction-aware liquid curtain displacement + subtle chromatic edge transition (H02)
 */
const FRAGMENT_SHADER = `
  precision highp float;

  uniform sampler2D uTexPrev;
  uniform sampler2D uTexNext;
  uniform vec2 uResolution;
  uniform vec2 uPrevSize;
  uniform vec2 uNextSize;
  uniform vec2 uPrevFocus;
  uniform vec2 uNextFocus;
  uniform float uProgress;
  uniform float uDirection;
  uniform vec2 uMouse;
  uniform float uZoom;
  uniform float uTime;
  uniform float uHasPrev;
  uniform float uBrightness;
  uniform float uContrast;
  uniform float uSaturation;

  varying vec2 vUv;

  vec3 applyColorGrade(vec3 col, float brightness, float contrast, float saturation) {
    vec3 c = col * brightness;
    c = (c - 0.5) * contrast + 0.5;
    float luma = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(vec3(luma), c, saturation);
    return clamp(c, 0.0, 1.0);
  }

  vec2 coverUv(vec2 uv, vec2 res, vec2 imgSize, vec2 focus) {
    float screenAspect = res.x / max(res.y, 1.0);
    float imgAspect = imgSize.x / max(imgSize.y, 1.0);
    vec2 scale = vec2(1.0);
    if (screenAspect > imgAspect) {
      scale.y = imgAspect / screenAspect;
    } else {
      scale.x = screenAspect / imgAspect;
    }
    return (uv - focus) * scale + focus;
  }

  // Smooth procedural displacement field for cinematic liquid/curtain sweep
  float waveField(vec2 p, float t) {
    float w1 = sin(p.y * 5.2 + t * 1.4) * 0.5;
    float w2 = cos(p.x * 3.8 - p.y * 2.4 + t * 0.9) * 0.5;
    return (w1 + w2) * 0.5;
  }

  vec4 sampleDepthParallax(sampler2D tex, vec2 uv, vec2 imgSize, vec2 focus, vec2 mouse, float zoom) {
    // Apply gentle Ken Burns zoom centered slightly toward focus
    vec2 zUv = (uv - vec2(0.5)) / max(zoom, 1.0) + vec2(0.5);
    vec2 baseUv = coverUv(zUv, uResolution, imgSize, focus);
    vec4 baseColor = texture2D(tex, clamp(baseUv, 0.002, 0.998));

    // Estimate natural landscape depth: lower foreground shifts more than distant sky
    float lum = dot(baseColor.rgb, vec3(0.299, 0.587, 0.114));
    float verticalDepth = smoothstep(0.05, 0.92, 1.0 - uv.y);
    float depthWeight = mix(0.28, 1.0, clamp(verticalDepth * 0.72 + (1.0 - lum) * 0.28, 0.0, 1.0));

    // Subtle non-distorting mouse parallax offset
    vec2 offset = mouse * (0.017 * depthWeight);
    vec2 parallaxUv = clamp(baseUv + offset, 0.002, 0.998);
    return texture2D(tex, parallaxUv);
  }

  void main() {
    float p = clamp(uProgress, 0.0, 1.0);
    float dir = uDirection >= 0.0 ? 1.0 : -1.0;
    float wave = waveField(vUv, uTime);
    float peak = sin(p * 3.14159265);

    // Direction-aware organic mask sweep across the viewport
    float sweepCoord = dir > 0.0 ? vUv.x : (1.0 - vUv.x);
    float maskEdge = mix(-0.18, 1.18, p);
    float mixFactor = smoothstep(maskEdge - 0.26, maskEdge + 0.04, sweepCoord + wave * 0.07 * peak);
    mixFactor = 1.0 - mixFactor;

    // Controlled directional displacement during transition only
    vec2 dispPrev = vec2(dir * p * 0.065 + wave * 0.025 * peak, wave * 0.012 * peak);
    vec2 dispNext = vec2(-dir * (1.0 - p) * 0.065 + wave * 0.025 * peak, -wave * 0.012 * peak);

    vec4 nextCol = sampleDepthParallax(uTexNext, vUv + dispNext, uNextSize, uNextFocus, uMouse, uZoom);

    if (uHasPrev < 0.5 || p >= 0.999) {
      gl_FragColor = vec4(applyColorGrade(nextCol.rgb, uBrightness, uContrast, uSaturation), 1.0);
      return;
    }

    vec4 prevCol = sampleDepthParallax(uTexPrev, vUv + dispPrev, uPrevSize, uPrevFocus, uMouse, 1.0 + 0.04 * (1.0 - p));

    // Subtle chromatic micro-fringe at peak transition edge for cinematic lens feel
    float chroma = peak * 0.0035;
    vec4 nextR = sampleDepthParallax(uTexNext, vUv + dispNext + vec2(chroma * dir, 0.0), uNextSize, uNextFocus, uMouse, uZoom);
    vec4 nextB = sampleDepthParallax(uTexNext, vUv + dispNext - vec2(chroma * dir, 0.0), uNextSize, uNextFocus, uMouse, uZoom);
    vec4 blendedNext = vec4(nextR.r, nextCol.g, nextB.b, 1.0);

    vec4 finalCol = mix(prevCol, blendedNext, mixFactor);
    gl_FragColor = vec4(applyColorGrade(finalCol.rgb, uBrightness, uContrast, uSaturation), 1.0);
  }
`;

function parseObjectPosition(pos = 'center center') {
  const parts = String(pos).trim().split(/\s+/);
  const toNorm = (token, isY) => {
    if (!token || token === 'center') return 0.5;
    if (token === 'left' || token === 'top') return isY ? 1.0 : 0.0;
    if (token === 'right' || token === 'bottom') return isY ? 0.0 : 1.0;
    if (token.endsWith('%')) {
      const val = Math.min(100, Math.max(0, parseFloat(token))) / 100;
      return isY ? 1.0 - val : val;
    }
    return 0.5;
  };
  return [toNorm(parts[0], false), toNorm(parts[1] || 'center', true)];
}

/**
 * Single-Renderer Three.js WebGL Stage for Homepage Hero Banner (H01 + H02)
 * - Strictly ONE WebGLRenderer across all slides
 * - Pauses rendering automatically when off-screen, tab hidden, Brand Banner active, mobile, or reduced-motion
 * - Falls back silently to native <img> if WebGL or CORS textures are unavailable
 */
const HeroWebGLStage = ({
  slides,
  activeIndex,
  direction,
  mouseRef,
  isHeroVisible,
  prefersReducedMotion,
  savedProgressRef,
  onReadyChange,
  onFailover,
  onRestored,
}) => {
  const canvasRef = useRef(null);
  const [webglReady, setWebglReady] = useState(false);

  useEffect(() => {
    onReadyChange?.(Boolean(webglReady && slides[activeIndex]?.type === 'destination'));
  }, [webglReady, activeIndex, slides, onReadyChange]);

  const stateRef = useRef({
    renderer: null,
    scene: null,
    camera: null,
    material: null,
    textures: new Map(),
    currentIndex: -1,
    rafId: null,
    transitionTween: null,
    zoomTween: null,
    mouseSmooth: { x: 0, y: 0 },
    clockStart: performance.now(),
    disposed: false,
  });

  const activeSlide = slides[activeIndex];
  const isDestinationSlide = Boolean(activeSlide && activeSlide.type === 'destination');

  // Helper to load & cache a slide texture with CORS
  const loadSlideTexture = (slideIndex) => {
    const st = stateRef.current;
    const slide = slides[slideIndex];
    if (!slide || slide.type !== 'destination' || !slide.image) return Promise.resolve(null);
    if (st.textures.has(slide.id)) return Promise.resolve(st.textures.get(slide.id));

    return new Promise((resolve) => {
      const loader = new THREE.TextureLoader();
      loader.setCrossOrigin('anonymous');
      loader.load(
        slide.image,
        (tex) => {
          if (st.disposed) {
            tex.dispose();
            resolve(null);
            return;
          }
          // Raw ShaderMaterial samples & outputs sRGB directly (fixes gamma^2.2 darkening)
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          const entry = {
            tex,
            w: tex.image?.naturalWidth || tex.image?.width || 1920,
            h: tex.image?.naturalHeight || tex.image?.height || 1080,
            focus: parseObjectPosition(slide.objectPosition),
          };
          st.textures.set(slide.id, entry);
          resolve(entry);
        },
        undefined,
        () => resolve(null) // Silent fallback to native <img>
      );
    });
  };

  // Initialize ONE WebGLRenderer when Universal Renderer Contract selects WebGL
  useEffect(() => {
    const canvas = canvasRef.current;
    const rendering = getRenderingState();
    if (!canvas || prefersReducedMotion || !rendering.canUseWebGL || typeof window === 'undefined') {
      return undefined;
    }
    if (!acquireWebGLSlot('home-hero-webgl')) {
      onFailover?.('creation-failed', { activeIndex, progress: 1, zoom: 1 });
      return undefined;
    }

    const st = stateRef.current;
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
      releaseWebGLSlot('home-hero-webgl');
      onFailover?.('creation-failed', { activeIndex, progress: 1, zoom: 1 });
      return undefined; // Seamless failover to Canvas 2D Universal Renderer
    }

    const dpr = Math.min(window.devicePixelRatio || 1, rendering.maxDpr || 1.5);
    renderer.setPixelRatio(dpr);
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    const handleContextLost = (e) => {
      e.preventDefault();
      const u = st.material?.uniforms;
      const snapshot = {
        activeIndex: st.currentIndex >= 0 ? st.currentIndex : activeIndex,
        progress: u?.uProgress?.value ?? 1,
        zoom: u?.uZoom?.value ?? 1,
      };
      setWebglReady(false);
      onFailover?.('context-lost', snapshot);
    };
    const handleContextRestored = () => {
      onRestored?.();
      if (!st.disposed && isDestinationSlide) {
        setWebglReady(true);
      }
    };
    canvas.addEventListener('webglcontextlost', handleContextLost, false);
    canvas.addEventListener('webglcontextrestored', handleContextRestored, false);

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);

    const placeholderTex = new THREE.DataTexture(new Uint8Array([23, 60, 98, 255]), 1, 1);
    placeholderTex.needsUpdate = true;

    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX_SHADER,
      fragmentShader: FRAGMENT_SHADER,
      transparent: true,
      uniforms: {
        uTexPrev: { value: placeholderTex },
        uTexNext: { value: placeholderTex },
        uResolution: { value: new THREE.Vector2(1240, 486) },
        uPrevSize: { value: new THREE.Vector2(1920, 1080) },
        uNextSize: { value: new THREE.Vector2(1920, 1080) },
        uPrevFocus: { value: new THREE.Vector2(0.5, 0.5) },
        uNextFocus: { value: new THREE.Vector2(0.5, 0.5) },
        uProgress: { value: 1.0 },
        uDirection: { value: 1.0 },
        uMouse: { value: new THREE.Vector2(0, 0) },
        uZoom: { value: 1.0 },
        uTime: { value: 0 },
        uHasPrev: { value: 0 },
        uBrightness: { value: 1.0 },
        uContrast: { value: 1.0 },
        uSaturation: { value: 1.0 },
      },
    });

    const geometry = new THREE.PlaneGeometry(2, 2);
    const mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);

    st.renderer = renderer;
    st.scene = scene;
    st.camera = camera;
    st.material = material;

    const syncSize = () => {
      if (!canvas.parentElement || st.disposed) return;
      const rect = canvas.parentElement.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        const sized = computeOptimalCanvasSize(rect.width, rect.height, {
          maxDpr: rendering.maxDpr || 1.5,
          maxPixels: 3_100_000,
          maxSide: 2560,
          minWidth: 320,
          minHeight: 200,
        });
        renderer.setPixelRatio(sized.dpr);
        renderer.setSize(rect.width, rect.height, false);
        material.uniforms.uResolution.value.set(rect.width, rect.height);
      }
    };
    syncSize();

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(syncSize) : null;
    if (ro && canvas.parentElement) ro.observe(canvas.parentElement);
    window.addEventListener('resize', syncSize);

    return () => {
      st.disposed = true;
      canvas.removeEventListener('webglcontextlost', handleContextLost);
      canvas.removeEventListener('webglcontextrestored', handleContextRestored);
      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.transitionTween?.kill();
      st.zoomTween?.kill();
      ro?.disconnect();
      window.removeEventListener('resize', syncSize);
      for (const { tex } of st.textures.values()) tex.dispose();
      st.textures.clear();
      placeholderTex.dispose();
      geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.forceContextLoss?.();
      releaseWebGLSlot('home-hero-webgl');
      st.renderer = null;
      st.scene = null;
      st.camera = null;
      st.material = null;
      setWebglReady(false);
    };
  }, [prefersReducedMotion]);

  // Trigger WebGL displacement transition & preload neighbor slides on activeIndex change
  useEffect(() => {
    const st = stateRef.current;
    if (!st.material || !st.renderer || prefersReducedMotion) return;

    if (!isDestinationSlide) {
      setWebglReady(false);
      return;
    }

    let cancelled = false;

    loadSlideTexture(activeIndex).then((nextEntry) => {
      if (cancelled || st.disposed || !nextEntry || !st.material) return;

      const u = st.material.uniforms;
      const prevIdx = st.currentIndex;
      const prevSlide = slides[prevIdx];
      const prevEntry = prevSlide ? st.textures.get(prevSlide.id) : null;

      if (prevEntry && prevIdx !== activeIndex) {
        u.uTexPrev.value = prevEntry.tex;
        u.uPrevSize.value.set(prevEntry.w, prevEntry.h);
        u.uPrevFocus.value.set(prevEntry.focus[0], prevEntry.focus[1]);
        u.uHasPrev.value = 1.0;
      } else {
        u.uHasPrev.value = 0.0;
      }

      u.uTexNext.value = nextEntry.tex;
      u.uNextSize.value.set(nextEntry.w, nextEntry.h);
      u.uNextFocus.value.set(nextEntry.focus[0], nextEntry.focus[1]);
      u.uDirection.value = direction >= 0 ? 1.0 : -1.0;
      u.uBrightness.value = activeSlide?.brightness ?? 1.0;
      u.uContrast.value = activeSlide?.contrast ?? 1.0;
      u.uSaturation.value = activeSlide?.saturation ?? 1.0;

      st.currentIndex = activeIndex;
      setWebglReady(true);

      // Kill any in-flight transition so rapid clicks stay fluid
      st.transitionTween?.kill();
      st.zoomTween?.kill();

      if (u.uHasPrev.value > 0.5) {
        u.uProgress.value = 0;
        st.transitionTween = gsap.to(u.uProgress, {
          value: 1,
          duration: 0.92,
          ease: 'power3.inOut',
        });
      } else {
        u.uProgress.value = 1;
      }

      // Restore saved zoom if recovering from failover on same slide
      const saved = savedProgressRef?.current;
      const startZoom =
        saved && saved.activeIndex === activeIndex && typeof saved.zoom === 'number'
          ? Math.min(1.055, Math.max(1.0, saved.zoom))
          : 1.0;

      // Slow cinematic Ken Burns zoom inside WebGL shader (1.00 -> 1.055)
      u.uZoom.value = startZoom;
      st.zoomTween = gsap.to(u.uZoom, {
        value: 1.055,
        duration: Math.max(0.5, 9.5 * (1 - (startZoom - 1) / 0.055)),
        ease: 'none',
      });

      // Selectively preload adjacent destination slides
      const nextIndex = (activeIndex + 1) % slides.length;
      const prevNeighbor = (activeIndex - 1 + slides.length) % slides.length;
      loadSlideTexture(nextIndex);
      loadSlideTexture(prevNeighbor);
    });

    return () => {
      cancelled = true;
    };
  }, [activeIndex, direction, isDestinationSlide, prefersReducedMotion, slides]);

  // Render loop — truly cancels rAF when offscreen, tab hidden, or inactive
  useEffect(() => {
    const st = stateRef.current;
    const canvas = canvasRef.current;
    if (!st.renderer || !st.material || !webglReady || !isDestinationSlide || !isHeroVisible || prefersReducedMotion) {
      return undefined;
    }

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      onFrame: (now) => {
        if (st.disposed || !st.renderer || !st.material) return;
        const target = mouseRef.current || { x: 0, y: 0 };
        st.mouseSmooth.x += (target.x - st.mouseSmooth.x) * 0.075;
        st.mouseSmooth.y += (target.y - st.mouseSmooth.y) * 0.075;

        const u = st.material.uniforms;
        u.uMouse.value.set(st.mouseSmooth.x, st.mouseSmooth.y);
        u.uTime.value = (now - st.clockStart) * 0.001;

        st.renderer.render(st.scene, st.camera);
      },
    });

    return () => loop.destroy();
  }, [webglReady, isDestinationSlide, isHeroVisible, prefersReducedMotion, mouseRef]);

  return (
    <div
      className={`hero-webgl-stage ${webglReady && isDestinationSlide ? 'is-active' : ''}`}
      data-renderer="webgl"
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="hero-webgl-canvas" />
    </div>
  );
};

export default HeroWebGLStage;
