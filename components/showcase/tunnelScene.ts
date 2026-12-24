// Fly through every result on the page, then the pictures. The scroll is the throttle,
// and it is not linear: the first two thirds are slow enough to read, the rest is warp speed.

import * as THREE from "three";
import { clamp, damp, ease, lerp, pointer, type Frame } from "./stage";
import type { Result } from "@/lib/showcase";
import { nextFrame, warmUp } from "./warm";

const FACE = `Unbounded, "Arial Black", sans-serif`;

function resultTexture(r: Result) {
  const c = document.createElement("canvas");
  c.width = 768;
  c.height = 480;
  const g = c.getContext("2d")!;
  g.fillStyle = r.color;
  g.fillRect(0, 0, 768, 480);
  g.fillStyle = r.ink;
  let size = 210;
  g.font = `800 ${size}px ${FACE}`;
  size = Math.min(size, (size * 690) / g.measureText(r.big).width);
  g.font = `800 ${size}px ${FACE}`;
  g.fillText(r.big, 38, 60 + size * 0.82);
  // The words under it, over as many lines as they need.
  g.font = `600 40px ${FACE}`;
  const rows: string[] = [""];
  for (const w of r.small.split(" ")) {
    const next = `${rows[rows.length - 1]} ${w}`.trim();
    if (g.measureText(next).width > 690) rows.push(w);
    else rows[rows.length - 1] = next;
  }
  rows.forEach((row, i) => g.fillText(row, 38, 436 - (rows.length - 1 - i) * 52));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

export async function createTunnel(canvas: HTMLCanvasElement, results: Result[], sources: string[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setClearColor(0x07070c);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07070c, 14, 62);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 160);

  const loader = new THREE.TextureLoader();
  const loads: Promise<void>[] = [];
  const photos = sources.map((src) => {
    let done = () => {};
    loads.push(new Promise((r) => (done = r)));
    const t = loader.load(src, done, undefined, done); // a missing photo should not hold up the rest
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  });

  // Every other card after the first few is a picture, and once all have been seen they go round again.
  const textures: THREE.Texture[] = [];
  for (const [i, r] of results.entries()) {
    if (i % 3 === 0) await nextFrame();
    textures.push(resultTexture(r));
    if (i % 2 && photos[(i - 1) / 2]) textures.push(photos[(i - 1) / 2]);
  }

  const GAP = 3.3;
  const COUNT = 48;
  const START = 37; // the title has the first stretch to itself
  const LENGTH = GAP * COUNT + START - 11;
  const geo = new THREE.PlaneGeometry(6.4, 4, 12, 1);
  // Curve each picture so together they read as the wall of a tube.
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.075 * pos.getX(i) ** 2);
  geo.computeVertexNormals();
  const angle = (i: number) => i * 2.39996 + 0.5;
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textures[i % textures.length], side: THREE.DoubleSide }));
    // Round the wall of the tube, each turned in to face the middle but never tipped over.
    const a = angle(i);
    const g = new THREE.Group();
    g.position.z = -START - i * GAP;
    m.rotation.set(Math.sin(a) * 0.5, -Math.cos(a) * 0.62, 0, "YXZ");
    g.add(m);
    scene.add(g);
    return g;
  });

  const STREAKS = 900;
  const line = new Float32Array(STREAKS * 6);
  const seeds = Array.from({ length: STREAKS }, (_, i) => {
    const a = i * 2.39996;
    const r = 2.2 + ((i * 71) % 100) / 9;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r, z: ((i * 137) % 1000) / 1000 };
  });
  const lineGeo = new THREE.BufferGeometry();
  lineGeo.setAttribute("position", new THREE.BufferAttribute(line, 3));
  const lineMat = new THREE.LineBasicMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, fog: false });
  const streaks = new THREE.LineSegments(lineGeo, lineMat);
  streaks.frustumCulled = false;
  scene.add(streaks);

  let lastZ = 0;
  let speed = 0;
  let sx = 0;
  let sy = 0;
  let W = 1;
  let H = 1;

  return {
    resize(w: number, h: number, dpr: number) {
      W = w;
      H = h;
      renderer.setPixelRatio(Math.min(dpr, 1.5));
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      // A tall screen gets a tall, thin tube with smaller cards, so whole results fit on it.
      const thin = clamp((1.3 - w / h) / 0.8);
      cards.forEach((c, i) => {
        c.position.x = Math.cos(angle(i)) * lerp(5.4, 1.9, thin);
        c.position.y = Math.sin(angle(i)) * lerp(3.9, 5.2, thin);
        c.scale.x = c.scale.y = lerp(1, 0.62, thin);
      });
    },
    frame({ p, t, dt, reduced }: Frame) {
      const travel = (0.62 * p + 0.38 * Math.pow(p, 5)) * (LENGTH - 6) + (reduced ? 0 : Math.sin(t * 0.4) * 0.3);
      const z = -travel;
      const v = dt > 0 ? Math.abs(z - lastZ) / dt : 0;
      lastZ = z;
      speed = lerp(speed, Math.min(v, 160), damp(6, dt));
      const warp = clamp(ease(clamp((p - 0.55) / 0.4)) * 0.75 + clamp(speed / 130) * 0.5);

      const on = pointer.seen && !reduced;
      sx = lerp(sx, on ? (pointer.x / W - 0.5) * 2 : 0, damp(3, dt));
      sy = lerp(sy, on ? (pointer.y / H - 0.5) * 2 : 0, damp(3, dt));
      camera.position.set(sx * 1.2, -sy * 0.9, z);
      camera.rotation.set(-sy * 0.12, -sx * 0.16, Math.sin(p * 5) * 0.06 + warp * 0.35);
      camera.fov = lerp(62, 122, warp);
      camera.updateProjectionMatrix();

      for (const c of cards) c.scale.z = 1 + warp * 2.4;

      const len = 0.15 + warp * 16;
      const depth = 90;
      for (let i = 0; i < STREAKS; i++) {
        const s = seeds[i];
        const q = (((s.z * depth + travel * 1.4) % depth) + depth) % depth;
        const at = z + 6 - depth + q;
        line[i * 6] = line[i * 6 + 3] = s.x;
        line[i * 6 + 1] = line[i * 6 + 4] = s.y;
        line[i * 6 + 2] = at;
        line[i * 6 + 5] = at - len;
      }
      lineGeo.attributes.position.needsUpdate = true;
      lineMat.opacity = 0.18 + warp * 0.8;
      renderer.render(scene, camera);
    },
    warm: () => Promise.all(loads).then(() => warmUp(renderer, scene, camera)),
    dispose() {
      textures.forEach((x) => x.dispose());
      geo.dispose();
      lineGeo.dispose();
      lineMat.dispose();
      cards.forEach((c) => ((c.children[0] as THREE.Mesh).material as THREE.Material).dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
export type TunnelScene = Awaited<ReturnType<typeof createTunnel>>;
