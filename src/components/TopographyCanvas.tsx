"use client";

import { useEffect, useRef } from "react";

interface TopographyCanvasProps {
  tone: "dark" | "light";
  paused?: boolean;
  className?: string;
}

const VERTEX_SHADER_300 = `#version 300 es
precision highp float;
in vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

// WAJIB highp float: di GPU HP (Adreno / Mali / Apple GPU), mediump adalah FP16 (maks 65504.0)
// sehingga permute(288.0) = (288*34+1)*288 = 2,820,672 overflow menjadi Infinity/NaN dan membuat background hilang!
const FRAGMENT_SHADER_300 = `#version 300 es
precision highp float;

uniform vec2 u_res;
uniform float u_dpr;
uniform float u_feature;
uniform float u_z;
uniform vec3 u_color;
uniform float u_opacity;
uniform vec2 u_mouse;
uniform float u_hover;

out vec4 fragColor;

vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

void main() {
  vec2 cssPos = vec2(gl_FragCoord.x / u_dpr, (u_res.y - gl_FragCoord.y) / u_dpr);

  float h = 1.1 * snoise(vec3(cssPos / u_feature, u_z))
          + 0.45 * snoise(vec3(2.1 * cssPos / u_feature, 1.7 * u_z));

  if (u_hover > 0.005) {
    vec2 diff = cssPos - u_mouse;
    float d2 = dot(diff, diff);
    h += 0.52 * u_hover * exp(-d2 / (90.0 * 90.0));
  }

  float stepSize = 1.9 / 10.0;
  float scaled = h / stepSize;
  float fw = max(fwidth(scaled), 1e-4);

  float distMinor = abs(fract(scaled - 0.5) - 0.5) / fw;
  float minorLine = 1.0 - smoothstep(0.35, 1.25, distMinor);

  float scaledMajor = scaled / 5.0;
  float fwMajor = max(fwidth(scaledMajor), 1e-4);
  float distMajor = abs(fract(scaledMajor - 0.5) - 0.5) / fwMajor;
  float majorLine = 1.0 - smoothstep(0.55, 1.55, distMajor);

  float alpha = max(minorLine * 0.42, majorLine * 0.88) * u_opacity;
  fragColor = vec4(u_color * alpha, alpha);
}
`;

const VERTEX_SHADER_100 = `
precision highp float;
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER_100 = `#extension GL_OES_standard_derivatives : enable
precision highp float;

uniform vec2 u_res;
uniform float u_dpr;
uniform float u_feature;
uniform float u_z;
uniform vec3 u_color;
uniform float u_opacity;
uniform vec2 u_mouse;
uniform float u_hover;

vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);

  vec3 i  = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);

  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);

  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;

  i = mod289(i);
  vec4 p = permute(permute(permute(
             i.z + vec4(0.0, i1.z, i2.z, 1.0))
           + i.y + vec4(0.0, i1.y, i2.y, 1.0))
           + i.x + vec4(0.0, i1.x, i2.x, 1.0));

  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;

  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);

  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);

  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);

  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);

  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));

  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;

  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);

  vec4 norm = taylorInvSqrt(vec4(dot(p0,p0), dot(p1,p1), dot(p2,p2), dot(p3,p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;

  vec4 m = max(0.6 - vec4(dot(x0,x0), dot(x1,x1), dot(x2,x2), dot(x3,x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0,x0), dot(p1,x1), dot(p2,x2), dot(p3,x3)));
}

void main() {
  vec2 cssPos = vec2(gl_FragCoord.x / u_dpr, (u_res.y - gl_FragCoord.y) / u_dpr);

  float h = 1.1 * snoise(vec3(cssPos / u_feature, u_z))
          + 0.45 * snoise(vec3(2.1 * cssPos / u_feature, 1.7 * u_z));

  if (u_hover > 0.005) {
    vec2 diff = cssPos - u_mouse;
    float d2 = dot(diff, diff);
    h += 0.52 * u_hover * exp(-d2 / (90.0 * 90.0));
  }

  float stepSize = 1.9 / 10.0;
  float scaled = h / stepSize;
  float fw = max(fwidth(scaled), 1e-4);

  float distMinor = abs(fract(scaled - 0.5) - 0.5) / fw;
  float minorLine = 1.0 - smoothstep(0.35, 1.25, distMinor);

  float scaledMajor = scaled / 5.0;
  float fwMajor = max(fwidth(scaledMajor), 1e-4);
  float distMajor = abs(fract(scaledMajor - 0.5) - 0.5) / fwMajor;
  float majorLine = 1.0 - smoothstep(0.55, 1.55, distMajor);

  float alpha = max(minorLine * 0.42, majorLine * 0.88) * u_opacity;
  gl_FragColor = vec4(u_color * alpha, alpha);
}
`;

type GLContext = WebGL2RenderingContext | WebGLRenderingContext;

function compileShader(
  gl: GLContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

/**
 * High-Efficiency Cross-Device WebGL Topographic Contour Map:
 * - Uses `precision highp float` (mandatory to prevent FP16 overflow in `permute()` on Android/iOS GPUs!)
 * - Supports both WebGL2 and WebGL1 (`OES_standard_derivatives`) for in-app mobile browsers
 * - Responsive DPR & feature scale so contour lines render sharp and rich on both mobile and desktop
 */
export default function TopographyCanvas({
  tone,
  paused = false,
  className = "",
}: TopographyCanvasProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const startLoopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    pausedRef.current = paused;
    if (!paused && startLoopRef.current) {
      startLoopRef.current();
    }
  }, [paused]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    const ctxAttrs: WebGLContextAttributes = {
      alpha: true,
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: true,
    };

    const gl2 = canvas.getContext("webgl2", ctxAttrs);
    const gl1 = gl2
      ? null
      : (canvas.getContext("webgl", ctxAttrs) as WebGLRenderingContext | null);
    const gl: GLContext | null = gl2 ?? gl1;

    if (!gl) return;
    if (!gl2 && gl1) {
      const deriv = gl1.getExtension("OES_standard_derivatives");
      if (!deriv) return;
    }

    const vs = compileShader(
      gl,
      gl.VERTEX_SHADER,
      gl2 ? VERTEX_SHADER_300 : VERTEX_SHADER_100
    );
    const fs = compileShader(
      gl,
      gl.FRAGMENT_SHADER,
      gl2 ? FRAGMENT_SHADER_300 : FRAGMENT_SHADER_100
    );
    if (!vs || !fs) return;

    const program = gl.createProgram();
    if (!program) return;
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;

    const posLoc = gl.getAttribLocation(program, "a_pos");
    const uRes = gl.getUniformLocation(program, "u_res");
    const uDpr = gl.getUniformLocation(program, "u_dpr");
    const uFeature = gl.getUniformLocation(program, "u_feature");
    const uZ = gl.getUniformLocation(program, "u_z");
    const uColor = gl.getUniformLocation(program, "u_color");
    const uOpacity = gl.getUniformLocation(program, "u_opacity");
    const uMouse = gl.getUniformLocation(program, "u_mouse");
    const uHover = gl.getUniformLocation(program, "u_hover");

    const vao = gl2 ? gl2.createVertexArray() : null;
    if (gl2 && vao) {
      gl2.bindVertexArray(vao);
    }

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    let dpr = 1;
    let featureScale = 345;
    let isMobileWidth = false;
    let wrapRect = wrap.getBoundingClientRect();
    let isVisible = true;
    let rafId: number | null = null;
    let lastDrawTime = 0;
    let lastClock = performance.now();
    let z = 1.4;

    const mouse = {
      x: -9999,
      y: -9999,
      targetHover: 0,
      hover: 0,
      activeUntil: 0,
    };

    const colorRgb: [number, number, number] =
      tone === "dark"
        ? [100 / 255, 116 / 255, 139 / 255]
        : [71 / 255, 85 / 255, 105 / 255];

    const drawOnce = (now: number) => {
      const dt = Math.min(64, Math.max(0, now - lastClock));
      lastClock = now;
      lastDrawTime = now;

      z += 0.00005 * dt * 0.45;
      mouse.hover += (mouse.targetHover - mouse.hover) * 0.12;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);

      gl.useProgram(program);
      if (gl2 && vao) {
        gl2.bindVertexArray(vao);
      } else {
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.enableVertexAttribArray(posLoc);
        gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);
      }

      const lineOpacity =
        tone === "dark"
          ? isMobileWidth
            ? 0.36
            : 0.3
          : isMobileWidth
          ? 0.24
          : 0.2;

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uDpr, dpr);
      gl.uniform1f(uFeature, featureScale);
      gl.uniform1f(uZ, z);
      gl.uniform3f(uColor, colorRgb[0], colorRgb[1], colorRgb[2]);
      gl.uniform1f(uOpacity, lineOpacity);
      gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.uniform1f(uHover, mouse.hover);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    };

    const renderFrame = (now: number) => {
      if (!isVisible || pausedRef.current) {
        rafId = null;
        return;
      }

      const minInterval = now < mouse.activeUntil ? 24 : 45;
      if (now - lastDrawTime >= minInterval) {
        drawOnce(now);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    const ensureRunning = () => {
      if (rafId === null && isVisible && !pausedRef.current) {
        lastClock = performance.now();
        rafId = requestAnimationFrame(renderFrame);
      }
    };

    startLoopRef.current = ensureRunning;

    const resize = () => {
      const w = Math.max(1, wrap.clientWidth || window.innerWidth || 390);
      const h = Math.max(1, wrap.clientHeight || window.innerHeight || 844);
      isMobileWidth = w < 768;
      // Layar mobile kecil (< 768px) menggunakan DPR lebih tajam (>= 1.0) agar garis kontur jelas & tidak pudar
      dpr = isMobileWidth
        ? Math.min(Math.max(window.devicePixelRatio || 1, 1), 1.5)
        : Math.min(window.devicePixelRatio || 1, 1.35) * 0.72;
      featureScale = w < 640 ? 235 : 345;

      const pw = Math.max(1, Math.floor(w * dpr));
      const ph = Math.max(1, Math.floor(h * dpr));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
        canvas.style.width = `${w}px`;
        canvas.style.height = `${h}px`;
      }
      wrapRect = wrap.getBoundingClientRect();
      gl.viewport(0, 0, canvas.width, canvas.height);
      // Gambar 1 frame awal langsung agar kanvas tidak pernah kosong meski sedang paused/baru resize
      drawOnce(performance.now());
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    const checkStickyVisibility = () => {
      wrapRect = wrap.getBoundingClientRect();
      const vh = window.innerHeight || 900;
      const nextVisible = wrapRect.bottom > -200 && wrapRect.top < vh + 200;
      if (nextVisible !== isVisible) {
        isVisible = nextVisible;
        if (isVisible) {
          ensureRunning();
        } else if (rafId !== null) {
          cancelAnimationFrame(rafId);
          rafId = null;
        }
      }
    };

    window.addEventListener("scroll", checkStickyVisibility, { passive: true });

    const onPointerMove = (e: PointerEvent) => {
      if (!isVisible || pausedRef.current) return;
      if (
        e.clientX >= wrapRect.left &&
        e.clientX <= wrapRect.right &&
        e.clientY >= wrapRect.top &&
        e.clientY <= wrapRect.bottom
      ) {
        mouse.x = e.clientX - wrapRect.left;
        mouse.y = e.clientY - wrapRect.top;
        mouse.targetHover = 1;
        mouse.activeUntil = performance.now() + 250;
      } else {
        mouse.targetHover = 0;
      }
    };
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    const io = new IntersectionObserver(
      () => {
        checkStickyVisibility();
      },
      { rootMargin: "200px 0px" }
    );
    io.observe(wrap);

    checkStickyVisibility();
    ensureRunning();

    return () => {
      startLoopRef.current = null;
      if (rafId !== null) cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", checkStickyVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      gl.deleteBuffer(buf);
      if (gl2 && vao) {
        gl2.deleteVertexArray(vao);
      }
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [tone]);

  return (
    <div
      ref={wrapRef}
      data-slot="topography-background"
      className={`pointer-events-none overflow-hidden ${className}`}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
      />
    </div>
  );
}
