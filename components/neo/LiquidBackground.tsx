"use client";

import { useEffect, useRef, useState } from "react";
import { useDeviceTilt } from "./useDeviceTilt";
import { getPerfTier } from "./usePerfTier";

/**
 * LiquidBackground — a full-viewport WebGL fragment shader that renders
 * flowing "liquid aurora" from domain-warped fractal noise. It warms toward
 * the cursor and drifts with scroll. Falls back to a CSS gradient if WebGL
 * is unavailable or the user prefers reduced motion.
 */

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform float uTime;
uniform vec2  uRes;
uniform vec2  uMouse;
uniform float uMouseActive;
uniform float uScroll;

float hash(vec2 p){
  p = fract(p * vec2(233.34, 851.73));
  p += dot(p, p + 23.45);
  return fract(p.x * p.y);
}
float noise(vec2 p){
  vec2 i = floor(p);
  vec2 f = fract(p);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(a, b, u.x) + (c - a) * u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
}
float fbm(vec2 p){
  float v = 0.0;
  float a = 0.5;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 6; i++) {
    v += a * noise(p);
    p = m * p;
    a *= 0.5;
  }
  return v;
}

void main(){
  vec2 uv = gl_FragCoord.xy / uRes.xy;
  vec2 p  = (gl_FragCoord.xy - 0.5 * uRes.xy) / uRes.y;
  vec2 m  = (uMouse - 0.5 * uRes.xy) / uRes.y;

  float t = uTime * 0.05;

  vec2 q = vec2(
    fbm(p * 1.35 + vec2(0.0, t)),
    fbm(p * 1.35 + vec2(4.2, -t))
  );
  vec2 r = vec2(
    fbm(p * 1.35 + 1.8 * q + vec2(1.7, 9.2) + 0.12 * t),
    fbm(p * 1.35 + 1.8 * q + vec2(8.3, 2.8) - 0.10 * t)
  );
  float f = fbm(p * 1.35 + 2.2 * r + uScroll * 0.6);

  float md = length(p - m);
  float mouseGlow = uMouseActive * exp(-md * 2.4);

  vec3 bg      = vec3(0.014, 0.009, 0.026);
  vec3 cGold   = vec3(0.91, 0.78, 0.54);
  vec3 cViolet = vec3(0.55, 0.42, 0.95);
  vec3 cCyan   = vec3(0.20, 0.82, 0.88);
  vec3 cMag    = vec3(0.92, 0.40, 0.70);

  vec3 col = bg;
  col = mix(col, cViolet, smoothstep(0.30, 1.00, f) * 0.70);
  col = mix(col, cCyan,   smoothstep(0.20, 0.95, r.x * r.y + 0.30) * 0.50);
  col = mix(col, cMag,    smoothstep(0.55, 1.00, q.x * 1.2) * 0.32);
  col = mix(col, cGold,   smoothstep(0.60, 1.00, f * f + 0.15) * 0.48);

  // filament veins
  float vein = smoothstep(0.0, 0.025, abs(r.x - r.y));
  col *= mix(0.72, 1.0, vein);

  // cursor warmth
  col += cGold * mouseGlow * 0.45;
  col += cViolet * mouseGlow * 0.28;

  // mood + vignette
  col *= 0.82;
  float vig = smoothstep(1.35, 0.15, length(p));
  col *= mix(0.5, 1.0, vig);

  // faint film grain
  col += (hash(uv * uRes.xy + t) - 0.5) * 0.018;

  gl_FragColor = vec4(max(col, 0.0), 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, src: string) {
  const sh = gl.createShader(type);
  if (!sh) return null;
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("shader compile failed:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

type GLState = {
  w: number;
  h: number;
  dpr: number;
  mouseX: number;
  mouseY: number;
  tgtX: number;
  tgtY: number;
  active: number;
  tgtActive: number;
  scroll: number;
};

export default function LiquidBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [failed, setFailed] = useState(false);
  const stateRef = useRef<GLState | null>(null);
  const touchActiveRef = useRef(false);
  const { tilt } = useDeviceTilt();

  // On touch devices, phone tilt drives the cursor-warmth glow when no real
  // touch is active — pointermove during an actual drag still takes over
  // immediately below, so a deliberate touch always feels more present.
  useEffect(() => {
    const s = stateRef.current;
    if (!s || touchActiveRef.current) return;
    const dpr = s.dpr || 1;
    const screenX = (0.5 + tilt.x * 0.35) * window.innerWidth;
    const clientY = (0.5 - tilt.y * 0.35) * window.innerHeight;
    s.tgtX = screenX * dpr;
    s.tgtY = (window.innerHeight - clientY) * dpr;
    s.tgtActive = Math.min(0.7, Math.hypot(tilt.x, tilt.y) * 0.7);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tilt.x, tilt.y]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reduced =
      (typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches) ||
      new URLSearchParams(window.location.search).has("still");

    const gl =
      (canvas.getContext("webgl", {
        antialias: false,
        alpha: false,
        premultipliedAlpha: false,
        powerPreference: "high-performance",
      }) as WebGLRenderingContext | null) ||
      (canvas.getContext("experimental-webgl") as WebGLRenderingContext | null);

    if (!gl) {
      setFailed(true);
      return;
    }

    const vs = compile(gl, gl.VERTEX_SHADER, VERT);
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) {
      setFailed(true);
      return;
    }
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn("program link failed:", gl.getProgramInfoLog(prog));
      setFailed(true);
      return;
    }
    gl.useProgram(prog);

    // full-screen triangle
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 3, -1, -1, 3]),
      gl.STATIC_DRAW
    );
    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, "uTime");
    const uRes = gl.getUniformLocation(prog, "uRes");
    const uMouse = gl.getUniformLocation(prog, "uMouse");
    const uMouseActive = gl.getUniformLocation(prog, "uMouseActive");
    const uScroll = gl.getUniformLocation(prog, "uScroll");

    const state: GLState = {
      w: 0,
      h: 0,
      dpr: 1,
      mouseX: 0,
      mouseY: 0,
      tgtX: 0,
      tgtY: 0,
      active: 0,
      tgtActive: 0,
      scroll: 0,
    };
    stateRef.current = state;

    const resize = () => {
      const dprCap = getPerfTier() === "low" ? 1 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const w = Math.floor(window.innerWidth * dpr);
      const h = Math.floor(window.innerHeight * dpr);
      if (w === state.w && h === state.h && dpr === state.dpr) return;
      state.w = w;
      state.h = h;
      state.dpr = dpr;
      canvas.width = w;
      canvas.height = h;
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
      gl.viewport(0, 0, w, h);
    };
    resize();
    state.mouseX = state.tgtX = state.w / 2;
    state.mouseY = state.tgtY = state.h / 2;

    const onMove = (e: PointerEvent) => {
      state.tgtX = e.clientX * state.dpr;
      state.tgtY = (window.innerHeight - e.clientY) * state.dpr; // flip Y for GL
      state.tgtActive = 1;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") touchActiveRef.current = true;
      onMove(e);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") touchActiveRef.current = false;
    };
    const onLeave = () => {
      state.tgtActive = 0;
    };
    const onScroll = () => {
      const max = document.body.scrollHeight - window.innerHeight;
      state.scroll = max > 0 ? window.scrollY / max : 0;
    };

    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    let raf = 0;
    let running = true;
    const start = performance.now();
    let frameCount = 0;

    const render = (now: number) => {
      if (!running) return;
      raf = requestAnimationFrame(render);

      // on low-end devices, halve the effective frame rate rather than the
      // resolution alone — an ambient background doesn't need 60fps
      frameCount++;
      if (getPerfTier() === "low" && frameCount % 2 === 0) return;

      // ~stop time in reduced motion (draw a pleasant static frame)
      const time = reduced ? 12.0 : (now - start) / 1000;

      // smooth mouse + activity
      const k = 0.08;
      state.mouseX += (state.tgtX - state.mouseX) * k;
      state.mouseY += (state.tgtY - state.mouseY) * k;
      state.active += (state.tgtActive - state.active) * 0.05;
      if (state.tgtActive === 1) state.tgtActive = 0; // decay unless re-triggered

      gl.uniform1f(uTime, time);
      gl.uniform2f(uRes, state.w, state.h);
      gl.uniform2f(uMouse, state.mouseX, state.mouseY);
      gl.uniform1f(uMouseActive, state.active);
      gl.uniform1f(uScroll, state.scroll);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      if (reduced) running = false; // one frame is enough
    };
    raf = requestAnimationFrame(render);

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reduced) {
        running = true;
        raf = requestAnimationFrame(render);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      stateRef.current = null;
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, []);

  if (failed) {
    return (
      <div
        aria-hidden
        className="fixed inset-0 z-0"
        style={{
          background:
            "radial-gradient(120% 90% at 20% 15%, #1a1030 0%, #0a0712 45%, #050308 100%), radial-gradient(80% 80% at 85% 80%, #10202a 0%, transparent 60%)",
        }}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fixed inset-0 z-0 h-full w-full"
    />
  );
}
