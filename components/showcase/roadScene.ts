// The page stands up like a page, falls flat, and turns out to be a road. You
// drive over the writing, through traffic, into the sunset. Move the cursor to steer.
// In the second half the car plans: a fan of paths, each cut short where it would hit
// somebody, and the best of the rest drawn thick.

import * as THREE from "three";
import { clamp, damp, ease, lerp, pointer, span, type Frame } from "./stage";
import { nextFrame, warmUp } from "./warm";

const WIDTH = 36;
const LONG = 58; // later sheets are stretched, the way road markings are
const PAPER = "#fff3df";
const INK = "#3a1238";
const HORIZON = 0xffb067;

type Sheet = { title: string; lines: string[] };

function sheetTexture(s: Sheet, page: number | null) {
  const c = document.createElement("canvas");
  c.width = 1536;
  c.height = page ? Math.round((1536 * page) / WIDTH) : 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = PAPER;
  g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = INK;
  const face = `Unbounded, "Arial Black", sans-serif`;
  if (page) {
    const top = (c.height - 640) / 2;
    const px = page > 24 ? 60 : 44; // a phone shows the page smaller, so write larger
    g.textAlign = "center";
    g.font = `800 250px ${face}`;
    g.fillText(s.title, c.width / 2, top + 330);
    g.font = `500 ${px}px ${face}`;
    s.lines.forEach((l, i) => g.fillText(l, c.width / 2, top + 372 + px * (1.32 + i * 1.36)));
  } else {
    // Drawn at a third of its length and stretched by the plane, like paint on tarmac.
    g.textAlign = "center";
    let size = 270;
    g.font = `800 ${size}px ${face}`;
    const wide = g.measureText(s.title).width;
    if (wide > 1250) size *= 1250 / wide;
    g.font = `800 ${size}px ${face}`;
    g.fillText(s.title, c.width / 2, 380);
    g.font = `600 76px ${face}`;
    s.lines.forEach((l, i) => g.fillText(l, c.width / 2, 560 + i * 120));
  }
  // page edges, which read as kerb lines once it is a road
  g.fillRect(34, 0, 9, c.height);
  g.fillRect(c.width - 43, 0, 9, c.height);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

export async function createRoad(canvas: HTMLCanvasElement, sheets: Sheet[]) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setClearColor(PAPER);
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(HORIZON, 40, 175);
  const camera = new THREE.PerspectiveCamera(45, 1, 0.3, 900);

  /* sky */
  const skyTex = (() => {
    const c = document.createElement("canvas");
    c.width = 4;
    c.height = 512;
    const g = c.getContext("2d")!;
    const s = g.createLinearGradient(0, 0, 0, 512);
    s.addColorStop(0, "#2a1450");
    s.addColorStop(0.35, "#6b2468");
    s.addColorStop(0.62, "#c93f63");
    s.addColorStop(0.83, "#ff7a45");
    s.addColorStop(1, "#ffb067");
    g.fillStyle = s;
    g.fillRect(0, 0, 4, 512);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  })();
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(1800, 260), new THREE.MeshBasicMaterial({ map: skyTex, fog: false, depthWrite: false }));
  sky.position.y = 130;
  const sunMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8, fog: false, depthWrite: false });
  const sun = new THREE.Mesh(new THREE.CircleGeometry(30, 64), sunMat);
  const haloTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(128, 128, 30, 128, 128, 128);
    r.addColorStop(0, "rgba(255,226,150,0.85)");
    r.addColorStop(0.4, "rgba(255,170,90,0.35)");
    r.addColorStop(1, "rgba(255,120,70,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 256, 256);
    return new THREE.CanvasTexture(c);
  })();
  const halo = new THREE.Mesh(new THREE.PlaneGeometry(230, 230), new THREE.MeshBasicMaterial({ map: haloTex, transparent: true, fog: false, depthWrite: false }));
  const back = new THREE.Group();
  sky.renderOrder = -3;
  halo.renderOrder = -2;
  sun.renderOrder = -1;
  back.add(sky, halo, sun);
  scene.add(back);

  const ground = new THREE.Mesh(new THREE.PlaneGeometry(1800, 900), new THREE.MeshBasicMaterial({ color: 0x8f3f55 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.12;
  scene.add(ground);

  /* far-off city, just shapes against the light */
  const city = new THREE.Group();
  const cityMat = new THREE.MeshBasicMaterial({ color: 0xb8476a, fog: false });
  for (let i = 0; i < 46; i++) {
    const x = (i - 23) * 11 + Math.sin(i * 7.1) * 4;
    if (Math.abs(x) < 36) continue;
    const h = 6 + Math.abs(Math.sin(i * 3.7)) * 20;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(7 + Math.abs(Math.cos(i * 2.3)) * 6, h), cityMat);
    b.position.set(x, h / 2, 0);
    city.add(b);
  }
  scene.add(city);

  /* the page, which is the road. The first sheet is cut to the shape of the screen. */
  const PAGE = clamp(27.5 / (window.innerWidth / window.innerHeight), 15, 72);
  const road = new THREE.Group();
  const paint: THREE.MeshBasicMaterial[] = [];
  let run = 0;
  for (const [i, s] of sheets.entries()) {
    await nextFrame();
    const len = i === 0 ? PAGE : LONG;
    const m = new THREE.MeshBasicMaterial({ map: sheetTexture(s, i === 0 ? PAGE : null) });
    paint.push(m);
    const o = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, len), m);
    o.position.y = run + len / 2;
    road.add(o);
    run += len;
  }
  await nextFrame();
  const tail = new THREE.Mesh(new THREE.PlaneGeometry(WIDTH, 420), new THREE.MeshBasicMaterial({ color: PAPER }));
  tail.position.y = run + 210;
  road.add(tail);
  paint.push(tail.material);
  scene.add(road);
  const END = run + 20;

  /* traffic */
  scene.add(new THREE.HemisphereLight(0xffd9b0, 0x7a3550, 2.6));
  const low = new THREE.DirectionalLight(0xffc27a, 2.4);
  low.position.set(0, 14, -60);
  scene.add(low);

  const mat = (color: number, emissive = 0) => new THREE.MeshLambertMaterial({ color, emissive });
  const bx = (g: THREE.Group, w: number, h: number, d: number, x: number, y: number, z: number, m: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
    o.position.set(x, y, z);
    g.add(o);
    return o;
  };
  const dark = mat(0x2a1730);
  const glass = mat(0x4a2b52);
  const tailLight = mat(0xff2a2a, 0xff1a1a);
  const wheels = (g: THREE.Group, w: number, d: number, r: number, front = true) => {
    for (const x of [-w / 2, w / 2])
      for (const z of front ? [-d / 2, d / 2] : [d / 2]) {
        const o = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.3, 14), dark);
        o.rotation.z = Math.PI / 2;
        o.position.set(x, r, z);
        g.add(o);
      }
  };
  const auto = () => {
    const g = new THREE.Group();
    const green = mat(0x1f8a4c);
    const yellow = mat(0xffc51f);
    bx(g, 2.3, 1.0, 3.2, 0, 1.0, 0.2, green);
    bx(g, 2.4, 1.2, 2.8, 0, 2.1, 0.2, yellow);
    bx(g, 2.6, 0.18, 3.4, 0, 2.8, 0.1, yellow);
    bx(g, 1.5, 0.6, 0.06, 0, 2.15, 1.62, glass);
    bx(g, 1.2, 0.9, 1.2, 0, 0.9, -1.8, green);
    for (const x of [-0.85, 0.85]) bx(g, 0.3, 0.22, 0.08, x, 0.95, 1.84, tailLight);
    wheels(g, 2.1, 2.2, 0.45, false);
    const nose = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.28, 14), dark);
    nose.rotation.z = Math.PI / 2;
    nose.position.set(0, 0.42, -2.2);
    g.add(nose);
    return { g, box: [2.9, 3.1, 4.4], label: "auto" };
  };
  const car = (color: number) => {
    const g = new THREE.Group();
    const body = mat(color);
    bx(g, 3, 0.95, 6, 0, 0.95, 0, body);
    bx(g, 2.6, 0.9, 3.2, 0, 1.85, 0.3, glass);
    bx(g, 2.5, 0.12, 2.9, 0, 2.34, 0.3, body);
    for (const x of [-1.15, 1.15]) bx(g, 0.55, 0.25, 0.08, x, 1.12, 3.02, tailLight);
    bx(g, 0.9, 0.28, 0.06, 0, 0.85, 3.03, mat(0xfff3df));
    wheels(g, 2.8, 3.8, 0.5);
    return { g, box: [3.5, 2.7, 6.5], label: "car" };
  };
  const bus = () => {
    const g = new THREE.Group();
    const red = mat(0xd63a2f);
    bx(g, 4.2, 4.2, 11, 0, 2.9, 0, red);
    bx(g, 4.26, 1.1, 10, 0, 3.7, 0, glass);
    bx(g, 3.2, 1.3, 0.08, 0, 3.7, 5.52, glass);
    bx(g, 4.3, 0.3, 11.1, 0, 2.5, 0, mat(0xfff3df));
    for (const x of [-1.6, 1.6]) bx(g, 0.6, 0.35, 0.1, x, 1.4, 5.54, tailLight);
    wheels(g, 4, 6.8, 0.7);
    return { g, box: [4.8, 5.4, 11.6], label: "bus" };
  };
  const bike = () => {
    const g = new THREE.Group();
    bx(g, 0.35, 0.6, 1.9, 0, 0.95, 0, mat(0x2d6cdf));
    bx(g, 0.75, 1.2, 0.5, 0, 1.9, 0.1, mat(0xfff3df));
    const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.36, 14, 10), mat(0xff7a1f));
    helmet.position.set(0, 2.8, 0);
    g.add(helmet);
    bx(g, 0.24, 0.16, 0.08, 0, 1.15, 0.98, tailLight);
    for (const z of [-0.95, 0.95]) {
      const o = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.16, 14), dark);
      o.rotation.z = Math.PI / 2;
      o.position.set(0, 0.46, z);
      g.add(o);
    }
    return { g, box: [1.3, 3.4, 3], label: "bike" };
  };

  const tagTexture = (text: string) => {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 80;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff36b";
    g.fillRect(0, 0, 256, 80);
    g.fillStyle = INK;
    g.font = `700 46px Unbounded, Arial, sans-serif`;
    g.textBaseline = "middle";
    g.fillText(text, 18, 43);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  };

  const plan: [() => ReturnType<typeof auto>, number, number][] = [
    [auto, -7.5, 34],
    [() => car(0xf4efe6), 8, 48],
    [bike, 5, 66],
    [bus, -10.5, 84],
    [auto, 9.5, 98],
    [bike, -5, 112],
    [() => car(0x2f6fb5), -8, 134],
    [auto, 6.5, 150],
    [bike, 11, 162],
    [bus, 11, 186],
    [auto, -6, 196],
    [() => car(0xf4efe6), -11, 216],
    [bike, 5.5, 226],
  ];
  const traffic = plan.map(([make, x, z], i) => {
    const v = make();
    const [w, h, d] = v.box;
    const edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)),
      new THREE.LineBasicMaterial({ color: 0xfff36b, transparent: true, fog: false }),
    );
    edges.position.y = h / 2;
    const tag = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 0.6), new THREE.MeshBasicMaterial({ map: tagTexture(v.label), transparent: true, fog: false }));
    tag.position.set(-w / 2 + 0.96, h + 0.34, d / 2);
    v.g.add(edges, tag);
    scene.add(v.g);
    return { ...v, x, z, edges, tag, seed: i * 1.7 };
  });

  /* the paths it is weighing up */
  const PLANS = 13;
  const STEPS = 30;
  const AHEAD = 8; // they start this far in front of the camera
  const REACH = 46;
  const fanPos = new Float32Array(PLANS * STEPS * 6 * 3);
  const fanCol = new Float32Array(PLANS * STEPS * 6 * 4);
  const fanGeo = new THREE.BufferGeometry();
  fanGeo.setAttribute("position", new THREE.BufferAttribute(fanPos, 3));
  fanGeo.setAttribute("color", new THREE.BufferAttribute(fanCol, 4));
  const fan = new THREE.Mesh(fanGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.DoubleSide }));
  fan.frustumCulled = false;
  scene.add(fan);
  const crossGeo = new THREE.PlaneGeometry(2.1, 0.42);
  const crossMat = new THREE.MeshBasicMaterial({ color: 0xe0182d, fog: false, transparent: true, side: THREE.DoubleSide });
  const crosses = Array.from({ length: PLANS }, () => {
    const g = new THREE.Group();
    for (const a of [Math.PI / 4, -Math.PI / 4]) {
      const o = new THREE.Mesh(crossGeo, crossMat);
      o.rotation.z = a;
      g.add(o);
    }
    g.position.y = 1.4;
    scene.add(g);
    return g;
  });
  const BAD = [0.88, 0.09, 0.18];
  const FINE = [0.23, 0.07, 0.22];
  const BEST = [0, 0.56, 0.42];
  const stop = new Float32Array(PLANS).fill(1); // how far along each one gets, eased so it does not flicker
  const sideways = (i: number, u: number, x0: number) => {
    const end = ((i / (PLANS - 1)) * 2 - 1) * 13.5;
    return x0 + (end - x0) * ease(clamp(u * 1.15));
  };
  const drawFan = (x0: number, z0: number, seen: number, aim: number, dt: number, still: boolean) => {
    fan.visible = seen > 0.01;
    crossMat.opacity = seen;
    let best = -1;
    let cost = 1e9;
    const hit = new Float32Array(PLANS).fill(1);
    for (let i = 0; i < PLANS; i++) {
      for (let k = 1; k <= STEPS && hit[i] === 1; k++) {
        const u = k / STEPS;
        const x = sideways(i, u, x0);
        const z = z0 - AHEAD - u * REACH;
        for (const v of traffic) {
          if (Math.abs(v.g.position.z - z) < v.box[2] / 2 + 1 && Math.abs(v.g.position.x - x) < v.box[0] / 2 + 1.2) hit[i] = Math.max(0.05, u - 0.03);
        }
      }
      const end = ((i / (PLANS - 1)) * 2 - 1) * 13.5;
      if (hit[i] === 1 && Math.abs(end - aim) < cost) [cost, best] = [Math.abs(end - aim), i];
      stop[i] = still ? hit[i] : lerp(stop[i], hit[i], damp(hit[i] < stop[i] ? 16 : 5, dt));
    }
    let at = 0;
    // The chosen one goes last, so it lies on top.
    for (const i of Array.from({ length: PLANS }, (_, n) => n).sort((a, b) => Number(a === best) - Number(b === best))) {
      const bad = hit[i] < 1;
      const [r, g, b] = i === best ? BEST : bad ? BAD : FINE;
      const wide = i === best ? 0.55 : bad ? 0.13 : 0.1;
      for (let k = 0; k < STEPS; k++) {
        const a = Math.min(k / STEPS, stop[i]);
        const z = Math.min((k + 1) / STEPS, stop[i]);
        const [xa, xz] = [sideways(i, a, x0), sideways(i, z, x0)];
        const [za, zz] = [z0 - AHEAD - a * REACH, z0 - AHEAD - z * REACH];
        const y = i === best ? 0.09 : 0.07;
        const quad = [xa - wide, za, xa + wide, za, xz + wide, zz, xa - wide, za, xz + wide, zz, xz - wide, zz];
        for (let n = 0; n < 6; n++, at++) {
          fanPos[at * 3] = quad[n * 2];
          fanPos[at * 3 + 1] = y;
          fanPos[at * 3 + 2] = quad[n * 2 + 1];
          fanCol[at * 4] = r;
          fanCol[at * 4 + 1] = g;
          fanCol[at * 4 + 2] = b;
          fanCol[at * 4 + 3] = seen * (i === best ? 0.95 : bad ? 0.85 : 0.4) * clamp((k + (n === 2 || n > 3 ? 1 : 0)) / 5);
        }
      }
      const c = crosses[i];
      c.visible = bad && seen > 0.01;
      if (bad) c.position.set(sideways(i, stop[i], x0), 1.4, z0 - AHEAD - stop[i] * REACH + 0.2);
    }
    fanGeo.attributes.position.needsUpdate = true;
    fanGeo.attributes.color.needsUpdate = true;
  };

  let W = 1;
  let steer = 0;
  const look = new THREE.Vector3();
  const warm = new THREE.Color();
  const from = new THREE.Color(0xffffff);
  const to = new THREE.Color(0xf7b58c);

  return {
    resize(w: number, h: number, dpr: number) {
      W = w;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    frame({ p, t, dt, reduced }: Frame) {
      const fall = span(p, 0.05, 0.2);
      // Falls like something with weight: slow to tip, quick to land, one small bounce.
      const drop = fall < 0.8 ? Math.pow(fall / 0.8, 2.6) : 1 - Math.sin(((fall - 0.8) / 0.2) * Math.PI) * 0.05;
      road.rotation.x = lerp(0, -Math.PI / 2, drop);
      const flat = ease(span(p, 0.08, 0.22));
      const drive = span(p, 0.2, 0.97);
      const travel = drive * (END - 30);

      const goal = pointer.seen && !reduced ? clamp((pointer.x / W) * 2 - 1, -1, 1) : Math.sin(t * 0.3) * 0.25;
      steer = lerp(steer, goal * flat, damp(2.5, dt));

      camera.fov = lerp(45, lerp(56, 68, drive), flat);
      const tan = Math.tan((camera.fov * Math.PI) / 360);
      const page = Math.min((PAGE * 0.98) / (2 * tan), (WIDTH * 0.96) / (2 * tan * camera.aspect));
      const seen = 2 * tan * page;
      const eyeY = lerp(Math.min(PAGE / 2, PAGE - seen / 2), 4.1, flat);
      camera.position.set(steer * 3.2, eyeY + Math.sin(travel * 0.9) * 0.02 * flat, lerp(page, 9, flat) - travel);
      look.set(camera.position.x + steer * 2.4, lerp(camera.position.y, 3.05, flat), camera.position.z - 20);
      camera.up.set(-steer * 0.05, 1, 0);
      camera.lookAt(look);
      camera.updateProjectionMatrix();

      const z = camera.position.z;
      back.position.z = z - 430;
      ground.position.z = z - 380;
      city.position.z = z - 400;
      sun.position.set(0, lerp(46, 6, drive), 2);
      halo.position.set(0, sun.position.y, 1);
      sun.scale.setScalar(lerp(1, 1.35, drive));

      warm.copy(from).lerp(to, flat * (0.35 + drive * 0.65));
      for (const m of paint) m.color.copy(warm);
      (tail.material as THREE.MeshBasicMaterial).color.multiply(new THREE.Color(PAPER));

      for (const v of traffic) {
        // Traffic moves too, a little slower than you.
        const pz = -v.z - travel * 0.32;
        v.g.position.set(v.x + (reduced ? 0 : Math.sin(t * 0.7 + v.seed) * 0.35), 0, pz);
        v.g.visible = drop > 0.98 && pz < z + 8;
        const ahead = z - pz;
        const seenNow = clamp((62 - ahead) / 10) * clamp((ahead - 8) / 5);
        (v.edges.material as THREE.LineBasicMaterial).opacity = seenNow;
        (v.tag.material as THREE.MeshBasicMaterial).opacity = seenNow;
        v.edges.scale.setScalar(1 + (1 - clamp((62 - ahead) / 10)) * 0.5);
      }
      drawFan(camera.position.x * 0.6, z, reduced ? 0 : span(p, 0.6, 0.64), steer * 9, dt, reduced);
      renderer.render(scene, camera);
    },
    warm: () => warmUp(renderer, scene, camera),
    dispose() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh || o instanceof THREE.LineSegments) {
          o.geometry.dispose();
          const m = o.material as THREE.MeshBasicMaterial;
          m.map?.dispose();
          m.dispose();
        }
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
export type RoadScene = Awaited<ReturnType<typeof createRoad>>;
