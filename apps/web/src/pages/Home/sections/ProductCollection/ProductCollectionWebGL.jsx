import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import { createProceduralTravelObject } from './proceduralTravelObjects';

const LIQUID_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * P03 — Cursor-Driven Liquid Image Distortion Shader
 * Subtle radial ripple + organic liquid displacement that relaxes cleanly on pointer leave.
 */
const LIQUID_FRAG = `
  precision highp float;

  uniform sampler2D uTexture;
  uniform vec2 uMouse;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uTime;

  varying vec2 vUv;

  void main() {
    vec2 center = uMouse;
    vec2 diff = vUv - center;
    float dist = length(diff);

    // Localized cursor-driven ripple wave (controlled so landmarks stay clear)
    float ring = sin(dist * 24.0 - uTime * 6.5) * exp(-dist * 4.5);
    float liquidStrength = (0.014 + min(uVelocity, 1.0) * 0.018) * uHover;
    vec2 dir = dist > 0.0001 ? normalize(diff) : vec2(0.0);

    // Subtle organic secondary flow
    vec2 flow = vec2(
      sin(vUv.y * 9.0 + uTime * 2.2),
      cos(vUv.x * 9.0 - uTime * 1.9)
    ) * 0.0045 * uHover;

    vec2 uv = clamp(vUv + dir * ring * liquidStrength + flow, 0.002, 0.998);

    // Subtle chromatic sheen at ripple peak
    float chroma = abs(ring) * 0.0028 * uHover;
    float r = texture2D(uTexture, clamp(uv + vec2(chroma, 0.0), 0.002, 0.998)).r;
    float g = texture2D(uTexture, uv).g;
    float b = texture2D(uTexture, clamp(uv - vec2(chroma, 0.0), 0.002, 0.998)).b;

    // Dynamic cursor specular highlight
    float glint = exp(-dist * 3.8) * 0.14 * uHover;
    vec3 col = vec3(r, g, b) + vec3(glint);

    gl_FragColor = vec4(col, uHover);
  }
`;

/**
 * Single-Renderer Shared WebGL Stage for Product Navigation (P03 + P04)
 * - Strictly ONE WebGLRenderer shared across all 10 categories (zero per-tile canvases)
 * - Dynamically aligns over the currently hovered tile's media frame
 * - Renders P03 Liquid Image Shader (background pass) + P04 Procedural 3D Travel Object (foreground pass)
 * - Lazy-creates textures & 3D models on first hover, pauses rAF when idle/hidden, disposes all GPU memory on unmount
 */
const ProductCollectionWebGL = ({
  activeTile, // { id, image, rect: { left, top, width, height } } | null
  pointerRef, // { x: 0..1, y: 0..1, velocity: 0..1 }
  isSectionVisible,
  prefersReducedMotion,
}) => {
  const canvasRef = useRef(null);
  const [ready, setReady] = useState(false);

  const gpuRef = useRef({
    renderer: null,
    bgScene: null,
    bgCamera: null,
    bgMaterial: null,
    fgScene: null,
    fgCamera: null,
    textures: new Map(),
    objects3D: new Map(),
    currentId: null,
    activeObj: null,
    hoverTween: null,
    scaleTween: null,
    rafId: null,
    disposed: false,
    startTime: performance.now(),
    smoothMouse: { x: 0.5, y: 0.5 },
    smoothVel: 0,
  });

  // Initialize ONE WebGLRenderer on desktop when reduced-motion is off
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || prefersReducedMotion || typeof window === 'undefined') return undefined;
    if (window.innerWidth < 768) return undefined;

    const st = gpuRef.current;
    st.disposed = false;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return undefined; // Graceful fallback when WebGL is unavailable
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.autoClear = false;

    // Pass 1: P03 Liquid Image Shader
    const bgScene = new THREE.Scene();
    const bgCamera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const dummyTex = new THREE.DataTexture(new Uint8Array([255, 255, 255, 0]), 1, 1);
    dummyTex.needsUpdate = true;

    const bgMaterial = new THREE.ShaderMaterial({
      vertexShader: LIQUID_VERT,
      fragmentShader: LIQUID_FRAG,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTexture: { value: dummyTex },
        uMouse: { value: new THREE.Vector2(0.5, 0.5) },
        uHover: { value: 0 },
        uVelocity: { value: 0 },
        uTime: { value: 0 },
      },
    });
    const quadGeo = new THREE.PlaneGeometry(2, 2);
    bgScene.add(new THREE.Mesh(quadGeo, bgMaterial));

    // Pass 2: P04 Procedural 3D Travel Objects with Studio Lighting
    const fgScene = new THREE.Scene();
    const fgCamera = new THREE.PerspectiveCamera(36, 1, 0.1, 20);
    fgCamera.position.set(0, 0.15, 3.6);

    const ambient = new THREE.AmbientLight(0xffffff, 1.35);
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.65);
    keyLight.position.set(2.4, 3.2, 3.8);
    const rimLight = new THREE.DirectionalLight(0xe77936, 0.75);
    rimLight.position.set(-2.5, -1.2, 2.2);
    fgScene.add(ambient, keyLight, rimLight);

    st.renderer = renderer;
    st.bgScene = bgScene;
    st.bgCamera = bgCamera;
    st.bgMaterial = bgMaterial;
    st.fgScene = fgScene;
    st.fgCamera = fgCamera;
    setReady(true);

    return () => {
      st.disposed = true;
      if (st.rafId) cancelAnimationFrame(st.rafId);
      st.hoverTween?.kill();
      st.scaleTween?.kill();
      for (const tex of st.textures.values()) tex.dispose();
      st.textures.clear();
      for (const obj of st.objects3D.values()) obj.dispose();
      st.objects3D.clear();
      dummyTex.dispose();
      quadGeo.dispose();
      bgMaterial.dispose();
      renderer.dispose();
      st.renderer = null;
      setReady(false);
    };
  }, [prefersReducedMotion]);

  // Swap active texture & lazy-loaded 3D object when activeTile changes
  useEffect(() => {
    const st = gpuRef.current;
    if (!ready || !st.renderer || !st.bgMaterial || !st.fgScene) return;

    st.hoverTween?.kill();
    st.scaleTween?.kill();

    if (!activeTile) {
      st.currentId = null;
      st.hoverTween = gsap.to(st.bgMaterial.uniforms.uHover, {
        value: 0,
        duration: 0.24,
        ease: 'power2.out',
      });
      if (st.activeObj) {
        const prevObj = st.activeObj;
        st.scaleTween = gsap.to(prevObj.group.scale, {
          x: 0.01,
          y: 0.01,
          z: 0.01,
          duration: 0.2,
          ease: 'power2.in',
          onComplete: () => {
            if (st.currentId === null) {
              st.fgScene?.remove(prevObj.group);
              st.activeObj = null;
            }
          },
        });
      }
      return;
    }

    const { id, image, rect } = activeTile;
    st.currentId = id;

    // Resize renderer cleanly to match hovered tile frame
    if (rect.width > 0 && rect.height > 0) {
      st.renderer.setSize(rect.width, rect.height, false);
      st.fgCamera.aspect = rect.width / rect.height;
      st.fgCamera.updateProjectionMatrix();
    }

    // 1. Lazy-load tile texture for P03 liquid distortion
    const applyTexture = (tex) => {
      if (st.disposed || st.currentId !== id || !st.bgMaterial) return;
      st.bgMaterial.uniforms.uTexture.value = tex;
      st.hoverTween = gsap.to(st.bgMaterial.uniforms.uHover, {
        value: 1,
        duration: 0.3,
        ease: 'power2.out',
      });
    };

    if (st.textures.has(id)) {
      applyTexture(st.textures.get(id));
    } else if (image) {
      const loader = new THREE.TextureLoader();
      loader.load(
        image,
        (tex) => {
          if (st.disposed) {
            tex.dispose();
            return;
          }
          // ShaderMaterial samples & outputs sRGB directly so hover matches native <img> 1:1
          tex.colorSpace = THREE.NoColorSpace;
          tex.minFilter = THREE.LinearFilter;
          tex.magFilter = THREE.LinearFilter;
          tex.generateMipmaps = false;
          st.textures.set(id, tex);
          applyTexture(tex);
        },
        undefined,
        () => {}
      );
    }

    // 2. Lazy-create & attach P04 procedural 3D object for this category
    if (st.activeObj) {
      st.fgScene.remove(st.activeObj.group);
    }
    let obj3D = st.objects3D.get(id);
    if (!obj3D) {
      obj3D = createProceduralTravelObject(id);
      st.objects3D.set(id, obj3D);
    }
    st.activeObj = obj3D;
    // Float cleanly in upper-right quadrant so photo & bottom label remain unobstructed
    obj3D.group.position.set(0.42, 0.42, 0);
    obj3D.group.scale.set(0.15, 0.15, 0.15);
    st.fgScene.add(obj3D.group);

    st.scaleTween = gsap.to(obj3D.group.scale, {
      x: 0.78,
      y: 0.78,
      z: 0.78,
      duration: 0.46,
      ease: 'back.out(1.55)',
    });
  }, [activeTile, ready]);

  // Render loop — active ONLY while hovering a tile and visible in viewport
  useEffect(() => {
    const st = gpuRef.current;
    if (!ready || !st.renderer || !activeTile || !isSectionVisible || prefersReducedMotion) {
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
        st.rafId = null;
      }
      return undefined;
    }

    const tick = (now) => {
      if (st.disposed || document.hidden) {
        st.rafId = null;
        return;
      }
      const t = (now - st.startTime) * 0.001;
      const ptr = pointerRef.current || { x: 0.5, y: 0.5, velocity: 0 };

      st.smoothMouse.x += (ptr.x - st.smoothMouse.x) * 0.14;
      st.smoothMouse.y += (ptr.y - st.smoothMouse.y) * 0.14;
      st.smoothVel += (ptr.velocity - st.smoothVel) * 0.12;
      ptr.velocity *= 0.88;

      const u = st.bgMaterial.uniforms;
      u.uMouse.value.set(st.smoothMouse.x, 1.0 - st.smoothMouse.y);
      u.uVelocity.value = st.smoothVel;
      u.uTime.value = t;

      if (st.activeObj) {
        st.activeObj.animate(t);
        // Subtle parallax shift of the 3D object with cursor
        st.activeObj.group.position.x = 0.42 + (st.smoothMouse.x - 0.5) * 0.24;
        st.activeObj.group.position.y = 0.42 - (st.smoothMouse.y - 0.5) * 0.24;
      }

      st.renderer.clear();
      st.renderer.render(st.bgScene, st.bgCamera);
      st.renderer.clearDepth();
      st.renderer.render(st.fgScene, st.fgCamera);

      st.rafId = requestAnimationFrame(tick);
    };

    st.rafId = requestAnimationFrame(tick);
    return () => {
      if (st.rafId) {
        cancelAnimationFrame(st.rafId);
        st.rafId = null;
      }
    };
  }, [activeTile, ready, isSectionVisible, prefersReducedMotion, pointerRef]);

  const style = activeTile?.rect
    ? {
        left: `${activeTile.rect.left}px`,
        top: `${activeTile.rect.top}px`,
        width: `${activeTile.rect.width}px`,
        height: `${activeTile.rect.height}px`,
      }
    : undefined;

  return (
    <div
      className={`product-collection__webgl-overlay ${activeTile && ready ? 'is-active' : ''}`}
      style={style}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} className="product-collection__webgl-canvas" />
    </div>
  );
};

export default ProductCollectionWebGL;
