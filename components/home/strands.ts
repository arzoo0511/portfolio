// SCAATA's 79 strands, bent and drawn on the graphics card. As ordinary canvas lines
// they ran at half speed. Returns null where WebGL is missing, and the poster then
// falls back to those ordinary lines.

import type { RGB } from "./ink";

export type Strand = { y: number; a: number; f: number; o: number; s: number };
export type StrandView = { w: number; h: number; dpr: number; t: number; knot: number; end: number; mid: number; low: number; mx: number; my: number; thick: number; ink: RGB };

const STEPS = 90;
/** Drawn a little wider than the poster, so sliding it sideways never shows an edge. */
export const BLEED = 0.12;

const VERT = `#version 300 es
precision highp float;
layout(location=0) in vec4 aLine; layout(location=1) in float aPace;
uniform vec2 uSize, uMouse; uniform float uT, uKnot, uEnd, uMid, uLow, uHalf, uDpr;
out float vEdge;
float agent(float u) { return uMid + (sin(u*5.2 + uT*.5)*.045 + sin(u*11. - uT*.35)*.02)*uSize.y; }
vec2 at(float u) {
  float free = mix(uSize.y*.07, uLow, aLine.x) + sin(u*6.*aLine.z + aLine.w + uT*aPace*3.)*uSize.y*.045*aLine.y;
  float k = smoothstep(uKnot - .42, uKnot, u);
  vec2 p = vec2(u*uSize.x, mix(free, agent(u), k));
  vec2 d = p - uMouse;
  float reach = min(uSize.x, uSize.y)*.26;
  p.y += d.y/(abs(d.y) + reach*.16)*exp(-dot(d,d)/(reach*reach))*reach*.42*(1.-k);
  return p;
}
void main() {
  float u = mix(-${BLEED}, uEnd, float(gl_VertexID/2)/${STEPS}.);
  float side = float(gl_VertexID%2)*2. - 1.;
  vec2 p = at(u), d = at(u + .002) - p;
  float wide = uHalf + 1./uDpr;
  p += normalize(vec2(-d.y, d.x))*side*wide;
  vEdge = side*wide*uDpr;
  gl_Position = vec4((p.x/uSize.x + ${BLEED})/${1 + BLEED * 2}*2. - 1., 1. - p.y/uSize.y*2., 0., 1.);
}`;

const FRAG = `#version 300 es
precision highp float;
in float vEdge; uniform float uHalf, uDpr; uniform vec3 uInk; out vec4 o;
void main() { o = vec4(uInk, 1.)*clamp(uHalf*uDpr + .5 - abs(vEdge), 0., 1.); }`;

export function createStrands(list: Strand[]) {
  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: true });
  if (!gl) return null;
  const prog = gl.createProgram()!;
  for (const [type, src] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const sh = gl.createShader(type)!;
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("SCAATA's strands could not be drawn on the graphics card.", gl.getProgramInfoLog(prog));
    return null;
  }
  gl.useProgram(prog);
  gl.bindVertexArray(gl.createVertexArray());
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(list.flatMap((l) => [l.y, l.a, l.f, l.o, l.s])), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, 0);
  gl.vertexAttribDivisor(0, 1);
  gl.enableVertexAttribArray(1);
  gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, 16);
  gl.vertexAttribDivisor(1, 1);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const at = Object.fromEntries(["uSize", "uMouse", "uT", "uKnot", "uEnd", "uMid", "uLow", "uHalf", "uDpr", "uInk"].map((n) => [n, gl.getUniformLocation(prog, n)]));

  return {
    draw(v: StrandView) {
      if (gl.isContextLost()) return null;
      const [w, h] = [Math.round(v.w * (1 + BLEED * 2) * v.dpr), Math.round(v.h * v.dpr)];
      if (canvas.width !== w || canvas.height !== h) Object.assign(canvas, { width: w, height: h });
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform2f(at.uSize, v.w, v.h);
      gl.uniform2f(at.uMouse, v.mx, v.my);
      gl.uniform3f(at.uInk, v.ink[0] / 255, v.ink[1] / 255, v.ink[2] / 255);
      for (const [n, x] of [["uT", v.t], ["uKnot", v.knot], ["uEnd", v.end], ["uMid", v.mid], ["uLow", v.low], ["uHalf", v.thick / 2], ["uDpr", v.dpr]] as const) gl.uniform1f(at[n], x);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, (STEPS + 1) * 2, list.length);
      return canvas;
    },
    dispose: () => gl.getExtension("WEBGL_lose_context")?.loseContext(),
  };
}
