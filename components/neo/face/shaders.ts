/**
 * Liquid-metal shaders for the gaze-tracking hero figure. The vertex shader
 * displaces an icosahedron's surface along its normals using layered 3D
 * value-noise (same FBM approach as the page's liquid background, ported to
 * 3D), so the whole "head" breathes and morphs continuously. The fragment
 * shader colors it with the site's aurora palette and a fresnel rim.
 */

export const FACE_VERT = /* glsl */ `
uniform float uTime;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vDisp;

float hash31(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise3(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(
      mix(hash31(i + vec3(0.0, 0.0, 0.0)), hash31(i + vec3(1.0, 0.0, 0.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 0.0)), hash31(i + vec3(1.0, 1.0, 0.0)), f.x),
      f.y
    ),
    mix(
      mix(hash31(i + vec3(0.0, 0.0, 1.0)), hash31(i + vec3(1.0, 0.0, 1.0)), f.x),
      mix(hash31(i + vec3(0.0, 1.0, 1.0)), hash31(i + vec3(1.0, 1.0, 1.0)), f.x),
      f.y
    ),
    f.z
  );
}

float fbm3(vec3 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * noise3(p);
    p *= 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vNormal = normalize(normalMatrix * normal);

  vec3 p = position * 1.7 + vec3(0.0, 0.0, uTime * 0.12);
  float n = fbm3(p + vec3(uTime * 0.06, -uTime * 0.05, 0.0));
  float disp = (n - 0.5) * 0.30;
  vDisp = n;

  vec3 displaced = position + normal * disp;
  vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
  vViewPos = mv.xyz;
  gl_Position = projectionMatrix * mv;
}
`;

export const FACE_FRAG = /* glsl */ `
precision mediump float;

uniform float uGlow;
varying vec3 vNormal;
varying vec3 vViewPos;
varying float vDisp;

void main() {
  vec3 viewDir = normalize(-vViewPos);
  float fresnel = pow(1.0 - max(dot(viewDir, normalize(vNormal)), 0.0), 2.1);

  vec3 cGold   = vec3(0.91, 0.78, 0.54);
  vec3 cViolet = vec3(0.55, 0.42, 0.95);
  vec3 cCyan   = vec3(0.20, 0.82, 0.88);
  vec3 cMag    = vec3(0.92, 0.40, 0.70);

  vec3 base = mix(cViolet, cCyan, smoothstep(0.25, 0.75, vDisp));
  base = mix(base, cMag, smoothstep(0.62, 1.0, vDisp));
  base = mix(base, cGold, fresnel * 0.65);

  vec3 col = base * (0.32 + fresnel * 0.95);
  col += cGold * uGlow * 0.4;
  col += cViolet * uGlow * 0.2;

  gl_FragColor = vec4(col, 1.0);
}
`;
