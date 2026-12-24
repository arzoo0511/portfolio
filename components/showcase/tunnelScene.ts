// Fly through every picture on the page. The scroll is the throttle, and it is
// not linear: the last third is warp speed.

import * as THREE from "three";
import { clamp, damp, ease, lerp, pointer, type Frame } from "./stage";
import { warmUp } from "./warm";

export function createTunnel(canvas: HTMLCanvasElement, sources: string[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setClearColor(0x07070c);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x07070c, 14, 62);
  const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 160);

  const loader = new THREE.TextureLoader();
  const loads: Promise<void>[] = [];
  const textures = sources.map((src) => {
    let done = () => {};
    loads.push(new Promise((r) => (done = r)));
    const t = loader.load(src, done, undefined, done); // a missing photo should not hold up the rest
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  });

  const GAP = 3.1;
  const COUNT = 56;
  const LENGTH = GAP * COUNT;
  const geo = new THREE.PlaneGeometry(6.4, 4, 12, 1);
  // Curve each picture so together they read as the wall of a tube.
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setZ(i, 0.075 * pos.getX(i) ** 2);
  geo.computeVertexNormals();
  const cards = Array.from({ length: COUNT }, (_, i) => {
    const m = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: textures[i % textures.length], side: THREE.DoubleSide }));
    const a = i * 2.39996;
    const g = new THREE.Group();
    g.rotation.z = a;
    m.position.y = -6.1;
    m.rotation.x = -Math.PI / 2 + 0.62;
    if (Math.cos(a) < 0) m.rotateZ(Math.PI); // keep the ones overhead the right way up
    g.position.z = -8 - i * GAP;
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
    },
    frame({ p, t, dt, reduced }: Frame) {
      const travel = (0.32 * p + 0.68 * Math.pow(p, 3)) * (LENGTH - 6) + (reduced ? 0 : Math.sin(t * 0.4) * 0.3);
      const z = -travel;
      const v = dt > 0 ? Math.abs(z - lastZ) / dt : 0;
      lastZ = z;
      speed = lerp(speed, Math.min(v, 160), damp(6, dt));
      const warp = clamp(ease(clamp((p - 0.55) / 0.4)) * 0.75 + clamp(speed / 130) * 0.5);

      const on = pointer.seen && !reduced;
      sx = lerp(sx, on ? (pointer.x / W - 0.5) * 2 : 0, damp(3, dt));
      sy = lerp(sy, on ? (pointer.y / H - 0.5) * 2 : 0, damp(3, dt));
      camera.position.set(sx * 1.2, -sy * 0.9, z);
      camera.rotation.set(-sy * 0.12, -sx * 0.16, p * 1.3);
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
export type TunnelScene = ReturnType<typeof createTunnel>;
