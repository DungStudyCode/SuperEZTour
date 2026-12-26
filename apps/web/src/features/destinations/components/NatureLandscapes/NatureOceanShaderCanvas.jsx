import React, { useEffect, useRef } from 'react';
import {
  RENDERER_KINDS,
  acquireWebGLSlot,
  computeOptimalCanvasSize,
  createManagedRafLoop,
  releaseWebGLSlot,
  useUniversalRenderer,
} from '../../../../core/performance';

/**
 * NatureOceanShaderCanvas — Custom WebGL GLSL Water Surface Shader
 * Renders physically inspired ocean refraction caustics, sun glitter,
 * subtle wave swell ribbons, and moving coastal seafoam blended over
 * authentic Da Nang ocean photography.
 *
 * - Supports `splitRatio` (0..1) so Dawn (left) casts warm golden sun glitter
 *   and Daylight (right) casts turquoise caustics & crisp shoreline foam.
 * - Full WebGL cleanup on unmount + automatic graceful 2D Canvas fallback
 *   when WebGL is unavailable.
 * - Strictly pauses outside viewport, on hidden tab, and respects reduced-motion.
 */

const VERTEX_SHADER = `
  attribute vec2 a_pos;
  varying vec2 v_uv;
  void main() {
    v_uv = a_pos * 0.5 + 0.5;
    gl_Position = vec4(a_pos, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;
  uniform float u_time;
  uniform vec2 u_res;
  uniform float u_split;
  uniform float u_isSplit;
  uniform vec2 u_pointer;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = p * 2.04 + vec2(13.1, 7.7);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 uv = v_uv;
    // Focus optical water shader naturally over the sea band (lower 52% of frame)
    float waterMask = smoothstep(0.56, 0.36, uv.y) * smoothstep(0.0, 0.14, uv.y);
    if (waterMask < 0.002) {
      gl_FragColor = vec4(0.0);
      return;
    }

    float aspect = u_res.x / max(u_res.y, 1.0);
    // Perspective-foreshortened ocean coordinates (waves compress toward horizon)
    float depth = clamp(1.0 - uv.y * 1.72, 0.05, 1.0);
    vec2 waveUv = vec2(uv.x * aspect * (2.6 + (1.0 - depth) * 5.0), (1.0 / (depth + 0.14)) * 1.65);

    float t = u_time;
    float w1 = fbm(waveUv * 1.15 + vec2(t * 0.24, -t * 0.42));
    float w2 = fbm(waveUv * 2.4 - vec2(t * 0.31, t * 0.28) + w1 * 1.2);

    // Caustic refraction shimmer network
    float caustic = pow(clamp(1.0 - abs(w1 - w2) * 2.6, 0.0, 1.0), 4.2);

    // Sun glitter micro-sparkles along wave crests
    float sparkleField = noise(waveUv * vec2(8.0, 14.0) + vec2(t * 0.9, -t * 0.55));
    float glitter = pow(clamp(sparkleField * (0.65 + 0.55 * w2), 0.0, 1.0), 9.5);

    // Pointer wake shimmer
    vec2 pDelta = (uv - u_pointer) * vec2(aspect, 1.0);
    float pDist = length(pDelta);
    float pRipple = sin(pDist * 42.0 - t * 4.5) * exp(-pDist * 6.5) * 0.25;

    // Gentle shoreline foam lace near bottom third
    float foamBand = smoothstep(0.32, 0.12, uv.y) * smoothstep(0.02, 0.11, uv.y);
    float foamWave = sin(uv.x * 11.0 + t * 0.85 + w1 * 3.4) * 0.5 + 0.5;
    float foam = foamBand * smoothstep(0.56, 0.84, w2 * 0.72 + foamWave * 0.36) * 0.32;

    // Warm Dawn (left of split) vs Turquoise Daylight (right of split)
    float isDawn = u_isSplit * (1.0 - smoothstep(u_split - 0.015, u_split + 0.015, uv.x));

    // Sun column focus on dawn side around x ~ 0.44
    float dawnSunPath = exp(-pow((uv.x - min(u_split * 0.72, 0.46)) * 3.8, 2.0));
    vec3 dawnCol = vec3(1.0, 0.79, 0.44) * (glitter * (1.6 + dawnSunPath * 1.5) + caustic * 0.35 + pRipple * 0.35);
    vec3 dayCol = vec3(0.52, 0.92, 0.96) * (caustic * 0.44 + max(0.0, pRipple) * 0.45)
                + vec3(0.95, 0.99, 1.0) * (glitter * 0.95 + foam);

    vec3 col = mix(dayCol, dawnCol + vec3(1.0, 0.9, 0.76) * foam * 0.5, isDawn);
    float alpha = clamp((caustic * 0.24 + glitter * 0.58 + foam + abs(pRipple) * 0.16) * waterMask, 0.0, 0.48);

    gl_FragColor = vec4(col, alpha);
  }
`;

const OCEAN_RENDERER_ORDER = [RENDERER_KINDS.WEBGL, RENDERER_KINDS.CANVAS_2D];

const NatureOceanShaderCanvas = ({ isActive = true, splitRatio = 0.48, isSplitMode = true }) => {
  const oceanRenderer = useUniversalRenderer({
    ownerId: 'danang-nature-ocean',
    preferredOrder: OCEAN_RENDERER_ORDER,
  });
  const renderingTier = oceanRenderer.renderingTier;
  const rendererKind = oceanRenderer.rendererKind;
  const canvasRef = useRef(null);
  const splitRef = useRef(splitRatio);
  const isSplitRef = useRef(isSplitMode ? 1 : 0);
  const pointerRef = useRef({ x: 0.5, y: 0.25 });

  splitRef.current = splitRatio;
  isSplitRef.current = isSplitMode ? 1 : 0;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    if (renderingTier.reducedMotion || !renderingTier.canUseAtmosphericCanvas || !isActive) {
      return undefined;
    }

    let gl = null;
    let ownsWebGLSlot = false;
    if (rendererKind === RENDERER_KINDS.WEBGL && acquireWebGLSlot('danang-nature-ocean')) {
      ownsWebGLSlot = true;
      try {
        gl = canvas.getContext('webgl', {
          alpha: true,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: 'low-power',
          premultipliedAlpha: false,
        });
      } catch {
        gl = null;
      }
      if (!gl) {
        releaseWebGLSlot('danang-nature-ocean');
        ownsWebGLSlot = false;
        oceanRenderer.reportFailover('creation-failed', { splitRatio: splitRef.current });
        return undefined;
      }
    }

    const startTime = performance.now();

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = 1 - (e.clientY - rect.top) / rect.height;
      if (nx >= 0 && nx <= 1 && ny >= 0 && ny <= 1) {
        pointerRef.current.x += (nx - pointerRef.current.x) * 0.25;
        pointerRef.current.y += (ny - pointerRef.current.y) * 0.25;
      }
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Graceful 2D Canvas Fallback on BALANCED tier or when WebGL context cannot be created
    if (!gl) {
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        window.removeEventListener('pointermove', onPointerMove);
        return undefined;
      }
      let w = 1;
      let h = 1;
      const glitterCount = Math.max(14, Math.round(36 * (renderingTier.particleDensity || 1)));
      const resize2d = () => {
        const rect = canvas.getBoundingClientRect();
        const sized = computeOptimalCanvasSize(rect.width, rect.height, {
          maxDpr: 1,
          maxPixels: 2_000_000,
          maxSide: 2200,
          minWidth: 1,
          minHeight: 1,
        });
        w = sized.width;
        h = sized.height;
        canvas.width = w;
        canvas.height = h;
      };
      resize2d();
      const ro2d = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize2d) : null;
      ro2d?.observe(canvas);

      const loop2d = createManagedRafLoop({
        targetEl: canvas,
        enabled: true,
        getFpsLimit: () => renderingTier.canvasTargetFps || 30,
        onFrame: (now) => {
          const t = (now - startTime) * 0.001;
          ctx.clearRect(0, 0, w, h);
          const splitX = w * splitRef.current;
          for (let i = 0; i < glitterCount; i += 1) {
            const px = ((i * 73.1 + Math.sin(t * 0.5 + i) * 26) % w + w) % w;
            const py = h * (0.56 + ((i * 19.7) % 36) * 0.01);
            const isLeft = isSplitRef.current > 0.5 && px < splitX;
            const a = (0.12 + 0.16 * Math.sin(t * 1.9 + i * 1.3)) * 0.85;
            ctx.fillStyle = isLeft
              ? `rgba(255, 214, 134, ${Math.max(0, a).toFixed(3)})`
              : `rgba(218, 250, 255, ${Math.max(0, a).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(px, py, 14 + (i % 5) * 5, 1.5, 0, 0, Math.PI * 2);
            ctx.fill();
          }
        },
      });
      return () => {
        loop2d.destroy();
        window.removeEventListener('pointermove', onPointerMove);
        ro2d?.disconnect();
        ctx.clearRect(0, 0, w, h);
      };
    }

    // Compile WebGL Program
    const compile = (type, source) => {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, source);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compile(gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      window.removeEventListener('pointermove', onPointerMove);
      if (ownsWebGLSlot) releaseWebGLSlot('danang-nature-ocean');
      oceanRenderer.reportFailover('creation-failed', { splitRatio: splitRef.current });
      return undefined;
    }

    const program = gl.createProgram();
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteProgram(program);
      window.removeEventListener('pointermove', onPointerMove);
      if (ownsWebGLSlot) releaseWebGLSlot('danang-nature-ocean');
      oceanRenderer.reportFailover('creation-failed', { splitRatio: splitRef.current });
      return undefined;
    }

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const aPos = gl.getAttribLocation(program, 'a_pos');
    const uTime = gl.getUniformLocation(program, 'u_time');
    const uRes = gl.getUniformLocation(program, 'u_res');
    const uSplit = gl.getUniformLocation(program, 'u_split');
    const uIsSplit = gl.getUniformLocation(program, 'u_isSplit');
    const uPointer = gl.getUniformLocation(program, 'u_pointer');

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const sized = computeOptimalCanvasSize(rect.width, rect.height, {
        maxDpr: Math.min(1.35, renderingTier.maxDpr || 1.35),
        maxPixels: 2_600_000,
        maxSide: 2560,
        minWidth: 1,
        minHeight: 1,
      });
      if (canvas.width !== sized.width || canvas.height !== sized.height) {
        canvas.width = sized.width;
        canvas.height = sized.height;
        gl.viewport(0, 0, sized.width, sized.height);
      }
    };

    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    gl.useProgram(program);
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    const loop = createManagedRafLoop({
      targetEl: canvas,
      enabled: true,
      getFpsLimit: () => renderingTier.canvasTargetFps || 60,
      onFrame: (now) => {
        if (canvas.width <= 1 || canvas.height <= 1) return;
        const t = (now - startTime) * 0.001;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uTime, t);
        gl.uniform2f(uRes, canvas.width, canvas.height);
        gl.uniform1f(uSplit, splitRef.current);
        gl.uniform1f(uIsSplit, isSplitRef.current);
        gl.uniform2f(uPointer, pointerRef.current.x, pointerRef.current.y);
        gl.drawArrays(gl.TRIANGLES, 0, 6);
      },
    });

    const onContextLost = (e) => {
      e.preventDefault();
      loop.pause();
      oceanRenderer.reportFailover('context-lost', { splitRatio: splitRef.current });
    };
    const onContextRestored = () => {
      oceanRenderer.reportRestored();
    };
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    canvas.addEventListener('webglcontextrestored', onContextRestored, false);

    return () => {
      loop.destroy();
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      window.removeEventListener('pointermove', onPointerMove);
      ro?.disconnect();
      try {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.deleteShader(vs);
        gl.deleteShader(fs);
      } catch {
        // Ignore GL cleanup on lost context
      }
      if (ownsWebGLSlot) releaseWebGLSlot('danang-nature-ocean');
    };
  }, [
    isActive,
    rendererKind,
    renderingTier.reducedMotion,
    renderingTier.canUseAtmosphericCanvas,
    renderingTier.canvasTargetFps,
    renderingTier.maxDpr,
    renderingTier.particleDensity,
    oceanRenderer.reportFailover,
    oceanRenderer.reportRestored,
  ]);

  return (
    <canvas
      key={rendererKind}
      ref={canvasRef}
      className="snl-ocean-shader-canvas"
      data-webgl-water="true"
      data-renderer={rendererKind}
      aria-hidden="true"
    />
  );
};

export default NatureOceanShaderCanvas;
