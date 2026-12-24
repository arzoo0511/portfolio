// A small planet that starts as EcoPlay's polluted wasteland. Scrolling clears the
// sea and grows the village; so does sweeping the cursor over the trash. Click the
// ground and something grows there.

import * as THREE from "three";
import { clamp, damp, ease, isNarrow, lerp, NAV, pointer, span, type Frame } from "./stage";
import { nextFrame, warmUp } from "./warm";

const R = 2;
const PEOPLE = 45; // one per contributor
const TRASH = 30;

export type PlanetState = {
  /** 0..1 how clean the sea is. */
  sea: number;
  /** 0..1 how grown the village is. */
  land: number;
  /** 0..1 badges out. */
  badges: number;
  /** 0..1 contributors out. */
  people: number;
  /** Radians turned by hand. */
  drag: number;
};

/* repeatable randomness, so every visitor gets the same planet */
let seed = 7;
const rnd = () => {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
};
const hash = (x: number, y: number, z: number) => {
  const s = Math.sin(x * 127.1 + y * 311.7 + z * 74.7) * 43758.5453;
  return s - Math.floor(s);
};
function noise(x: number, y: number, z: number) {
  const [ix, iy, iz] = [Math.floor(x), Math.floor(y), Math.floor(z)];
  const [fx, fy, fz] = [ease(x - ix), ease(y - iy), ease(z - iz)];
  const at = (a: number, b: number, c: number) => hash(ix + a, iy + b, iz + c);
  const row = (b: number, c: number) => lerp(at(0, b, c), at(1, b, c), fx);
  return lerp(lerp(row(0, 0), row(1, 0), fy), lerp(row(0, 1), row(1, 1), fy), fz);
}
/** Above zero is land. */
const height = (v: THREE.Vector3) => noise(v.x * 1.35 + 9, v.y * 1.35 + 4, v.z * 1.35 + 2) * 0.72 + noise(v.x * 3.1, v.y * 3.1 + 7, v.z * 3.1) * 0.28 - 0.5;

export async function createPlanet(canvas: HTMLCanvasElement, onPoint: (n: number) => void) {
  seed = 7;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 80);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x6a5a48, 2.1));
  const sun = new THREE.DirectionalLight(0xfff2d8, 2.6);
  sun.position.set(-5, 6, 7);
  scene.add(sun);

  const tilt = new THREE.Group();
  tilt.rotation.z = -0.3;
  const world = new THREE.Group();
  tilt.add(world);
  scene.add(tilt);

  /* ------------------------------------------------------------- the ground */
  const geo = new THREE.IcosahedronGeometry(R, 24);
  const pos = geo.attributes.position;
  const n = pos.count;
  const dead = new Float32Array(n * 3);
  const live = new Float32Array(n * 3);
  const key = new Float32Array(n);
  const wet = new Float32Array(n);
  const v = new THREE.Vector3();
  const mid = new THREE.Vector3();
  const c = new THREE.Color();
  await nextFrame();
  for (let f = 0; f < n; f += 3) {
    if (f % 6000 === 5997) await nextFrame();
    mid.set(0, 0, 0);
    for (let k = 0; k < 3; k++) mid.add(v.fromBufferAttribute(pos, f + k));
    mid.normalize();
    const h = height(mid);
    const land = h > 0;
    const j = rnd() * 0.05;
    const d = land ? c.setHSL(0.085, 0.16, 0.36 + j + Math.min(h, 0.3) * 0.3) : c.setHSL(0.12, 0.24, 0.23 + j);
    const deadRGB = [d.r, d.g, d.b];
    const l = land
      ? h < 0.03
        ? c.setHSL(0.12, 0.62, 0.74 + j)
        : c.setHSL(0.29 - h * 0.12, 0.52, 0.43 + j * 1.6 + h * 0.25)
      : c.setHSL(0.53 + Math.min(-h, 0.4) * 0.12, 0.7, 0.55 + h * 0.35 + j);
    const k0 = clamp(noise(mid.x * 2.2 + 30, mid.y * 2.2, mid.z * 2.2) * 0.75 + rnd() * 0.25);
    for (let k = 0; k < 3; k++) {
      dead.set(deadRGB, (f + k) * 3);
      live.set([l.r, l.g, l.b], (f + k) * 3);
      key[f + k] = k0;
      wet[f + k] = land ? 0 : 1;
    }
  }
  for (let i = 0; i < n; i++) {
    if (i % 6000 === 0) await nextFrame();
    v.fromBufferAttribute(pos, i).normalize();
    const h = height(v);
    v.multiplyScalar(R * (1 + Math.max(0, h) * 0.24));
    pos.setXYZ(i, v.x, v.y, v.z);
  }
  await nextFrame();
  geo.computeVertexNormals();
  geo.setAttribute("color", new THREE.BufferAttribute(dead, 3));
  geo.setAttribute("aLive", new THREE.BufferAttribute(live, 3));
  geo.setAttribute("aKey", new THREE.BufferAttribute(key, 1));
  geo.setAttribute("aWet", new THREE.BufferAttribute(wet, 1));
  const heal = { uSea: { value: 0 }, uLand: { value: 0 } };
  const ground = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  ground.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, heal);
    s.vertexShader = s.vertexShader
      .replace("#include <common>", "#include <common>\nattribute vec3 aLive;attribute float aKey;attribute float aWet;uniform float uSea;uniform float uLand;")
      .replace("#include <color_vertex>", "#include <color_vertex>\nfloat turned=smoothstep(aKey-.1,aKey+.1,mix(uLand,uSea,aWet)*1.24-.12);vColor.rgb=mix(color,aLive,turned);");
  };
  const globe = new THREE.Mesh(geo, ground);
  world.add(globe);

  /* ------------------------------------------------- where things can stand */
  await nextFrame();
  const spots: THREE.Vector3[] = [];
  for (let i = 0; i < 620; i++) {
    const y = 1 - (2 * (i + 0.5)) / 620;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    v.set(Math.cos(a) * r, y, Math.sin(a) * r);
    if (height(v) > 0.05) spots.push(v.clone());
  }
  for (let i = spots.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [spots[i], spots[j]] = [spots[j], spots[i]];
  }
  const surface = (u: THREE.Vector3) => R * (1 + Math.max(0, height(u)) * 0.24);
  const UP = new THREE.Vector3(0, 1, 0);
  const M = new THREE.Matrix4();
  const T = new THREE.Matrix4();
  const Q = new THREE.Quaternion();
  const Q2 = new THREE.Quaternion();
  const P = new THREE.Vector3();
  const SC = new THREE.Vector3();

  type Plant = { at: THREE.Vector3; size: number; spin: number; key: number; grow: number; v: number };
  type Kind = { parts: { mesh: THREE.InstancedMesh; local: THREE.Matrix4 }[]; items: Plant[]; max: number };
  const lambert = (color: number) => new THREE.MeshLambertMaterial({ color, flatShading: true });
  const kind = (max: number, parts: [THREE.BufferGeometry, number, (m: THREE.Matrix4) => void][]): Kind => ({
    max,
    items: [],
    parts: parts.map(([g, color, place]) => {
      const mesh = new THREE.InstancedMesh(g, lambert(color), max);
      mesh.count = 0;
      mesh.frustumCulled = false;
      world.add(mesh);
      const local = new THREE.Matrix4();
      place(local);
      return { mesh, local };
    }),
  });
  const up = (y: number) => (m: THREE.Matrix4) => void m.makeTranslation(0, y, 0);
  const trees = kind(130, [
    [new THREE.CylinderGeometry(0.018, 0.026, 0.12, 5), 0x7a4a2a, up(0.05)],
    [new THREE.ConeGeometry(0.105, 0.2, 6), 0x2f9e4f, up(0.18)],
    [new THREE.ConeGeometry(0.075, 0.16, 6), 0x4fc264, up(0.29)],
  ]);
  const panels = kind(12, [
    [new THREE.CylinderGeometry(0.012, 0.012, 0.12, 5), 0xe8eef2, up(0.06)],
    [new THREE.BoxGeometry(0.24, 0.014, 0.16), 0x23407a, (m) => void m.makeRotationX(0.55).setPosition(0, 0.13, 0)],
  ]);
  const houses = kind(14, [
    [new THREE.BoxGeometry(0.15, 0.12, 0.13), 0xfff6e4, up(0.06)],
    [new THREE.ConeGeometry(0.13, 0.1, 4), 0xf0643c, (m) => void m.makeRotationY(Math.PI / 4).setPosition(0, 0.17, 0)],
  ]);
  const filters = kind(6, [
    [new THREE.CylinderGeometry(0.07, 0.07, 0.18, 9), 0xf4fbff, up(0.09)],
    [new THREE.CylinderGeometry(0.072, 0.072, 0.05, 9), 0x19a7d8, up(0.1)],
  ]);
  const boats = kind(16, [
    [new THREE.BoxGeometry(0.16, 0.04, 0.07), 0xf0643c, up(0.02)],
    [new THREE.ConeGeometry(0.06, 0.16, 3), 0xffffff, up(0.13)],
  ]);
  const kinds = [trees, panels, houses, filters, boats];
  const put = (k: Kind, at: THREE.Vector3, when: number, size = 1) => {
    if (k.items.length >= k.max) k.items.splice(k === trees ? 74 : 0, 1);
    k.items.push({ at: at.clone(), size, spin: rnd() * 6.28, key: when, grow: 0, v: 0 });
  };
  let s = 0;
  for (let i = 0; i < 74 && s < spots.length; i++, s++) put(trees, spots[s], rnd() * 0.8, 0.8 + rnd() * 0.6);
  for (let i = 0; i < 12 && s < spots.length; i++, s++) put(panels, spots[s], 0.15 + rnd() * 0.7, 1.1);
  for (let i = 0; i < 14 && s < spots.length; i++, s++) put(houses, spots[s], 0.1 + rnd() * 0.7, 1.05);
  for (let i = 0; i < 6 && s < spots.length; i++, s++) put(filters, spots[s], 0.2 + rnd() * 0.6, 1.1);

  // Windmills with turning blades
  const mills = spots.slice(s, s + 5).map((at) => {
    const g = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.022, 0.44, 6), lambert(0xffffff));
    pole.position.y = 0.22;
    const rotor = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.22, 0.008), lambert(0xffffff));
      b.position.y = 0.11;
      const arm = new THREE.Group();
      arm.rotation.z = (i * Math.PI * 2) / 3;
      arm.add(b);
      rotor.add(arm);
    }
    rotor.position.set(0, 0.44, 0.03);
    g.add(pole, rotor);
    g.position.copy(at).multiplyScalar(surface(at) - 0.01);
    g.quaternion.setFromUnitVectors(UP, at);
    world.add(g);
    return { g, rotor, key: 0.25 + rnd() * 0.5, grow: 0 };
  });

  /* ---------------------------------------------------------------- trash */
  const bottleGeo = new THREE.LatheGeometry([[0, 0], [0.05, 0], [0.05, 0.14], [0.02, 0.19], [0.02, 0.24], [0, 0.24]].map(([x, y]) => new THREE.Vector2(x, y - 0.12)), 8);
  const shapes: [THREE.BufferGeometry, number][] = [
    [bottleGeo, 0x9fd8c8],
    [new THREE.CylinderGeometry(0.05, 0.05, 0.13, 9), 0xd8483a],
    [new THREE.IcosahedronGeometry(0.085, 0), 0xe9e4d6],
    [new THREE.BoxGeometry(0.15, 0.11, 0.11), 0xb98a52],
  ];
  const trash = Array.from({ length: TRASH }, (_, i) => {
    const [g, color] = shapes[i % shapes.length];
    const mesh = new THREE.Mesh(g, lambert(color));
    const y = 1 - (2 * (i + 0.5)) / TRASH;
    const a = i * 2.39996 + 1;
    const r = Math.sqrt(1 - y * y);
    const at = new THREE.Vector3(Math.cos(a) * r, y * 0.86, Math.sin(a) * r).normalize();
    mesh.scale.setScalar(1.15);
    world.add(mesh);
    return { mesh, at, lift: 0.24 + rnd() * 0.24, key: (i * 0.618) % 1, gone: 0, by: false, out: new THREE.Vector3(), spin: rnd() * 6 };
  });

  /* ---------------------------------------------------------------- smog */
  const smogMat = new THREE.MeshLambertMaterial({ color: 0x5b5146, transparent: true, opacity: 0.92, flatShading: true });
  const clouds = Array.from({ length: 9 }, (_, i) => {
    const g = new THREE.Group();
    for (let k = 0; k < 4; k++) {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 + rnd() * 0.13, 1), smogMat);
      b.position.set((k - 1.5) * 0.19, rnd() * 0.09, rnd() * 0.12);
      g.add(b);
    }
    const lat = (rnd() - 0.5) * 1.7;
    const holder = new THREE.Group();
    holder.rotation.set(0, i * 0.7 + rnd(), 0);
    const inner = new THREE.Group();
    inner.rotation.z = lat;
    g.position.x = R + 0.5;
    g.rotation.set(0, Math.PI / 2, 0);
    inner.add(g);
    holder.add(inner);
    tilt.add(holder);
    return { holder, g, speed: 0.05 + rnd() * 0.07, key: rnd() };
  });

  /* ------------------------------------------------------- badges, people */
  const star = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2;
    const r = i % 2 ? 0.068 : 0.15;
    if (i) star.lineTo(Math.cos(a) * r, -Math.sin(a) * r);
    else star.moveTo(Math.cos(a) * r, -Math.sin(a) * r);
  }
  const starGeo = new THREE.ExtrudeGeometry(star, { depth: 0.05, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 1 });
  const goldMat = new THREE.MeshLambertMaterial({ color: 0xfff1a8, emissive: 0xe08a00, emissiveIntensity: 0.45, flatShading: true });
  const badges = Array.from({ length: 14 }, () => {
    const m = new THREE.Mesh(starGeo, goldMat);
    scene.add(m);
    return m;
  });

  const bodies = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.042, 0.075, 3, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), PEOPLE);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.044, 10, 8), new THREE.MeshLambertMaterial({ color: 0xffffff }), PEOPLE);
  const shirts = [0xffffff, 0xffe04a, 0x23407a, 0xd8305f, 0x1b9e77];
  const skins = [0x8d5a3a, 0xc68a5e, 0xe8b48c, 0x6b412a];
  const walkers = Array.from({ length: PEOPLE }, (_, i) => {
    bodies.setColorAt(i, c.setHex(shirts[i % shirts.length]));
    heads.setColorAt(i, c.setHex(skins[i % skins.length]));
    const axis = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).normalize();
    const from = new THREE.Vector3(rnd() - 0.5, rnd() - 0.5, rnd() - 0.5).cross(axis).normalize();
    return { axis, from, speed: 0.1 + rnd() * 0.14, a: rnd() * 6.28, key: i / PEOPLE };
  });
  bodies.frustumCulled = heads.frustumCulled = false;
  world.add(bodies, heads);

  /* --------------------------------------------------------------- moving */
  let W = 1;
  let H = 1;
  let spin = 0;
  let seaNow = 0;
  let landNow = 0;
  const ray = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const screen = new THREE.Vector3();
  const tone = new THREE.Color();

  return {
    resize(w: number, h: number, dpr: number) {
      W = w;
      H = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    /** Grow something where the visitor clicked. Returns whether the planet was hit. */
    plant(x: number, y: number) {
      ray.setFromCamera(ndc.set((x / W) * 2 - 1, 1 - (y / H) * 2), camera);
      const hit = ray.intersectObject(globe)[0];
      if (!hit) return false;
      const at = world.worldToLocal(hit.point.clone()).normalize();
      if (height(at) > 0) put(trees, at, -1, 1.5);
      else put(boats, at, -1, 1.3);
      onPoint(5);
      return true;
    },
    frame({ t, dt, reduced }: Frame, st: PlanetState) {
      seaNow = lerp(seaNow, st.sea, reduced ? 1 : damp(4, dt));
      landNow = lerp(landNow, st.land, reduced ? 1 : damp(4, dt));
      if (!reduced) spin += dt * 0.12;
      world.rotation.y = spin + st.drag;

      /* cleaning by hand speeds the sea up */
      const byHand = trash.reduce((k, x) => k + (x.by ? 1 : 0), 0) / TRASH;
      heal.uSea.value = Math.max(seaNow, byHand);
      heal.uLand.value = landNow;

      tilt.updateMatrixWorld(true);
      for (const x of trash) {
        const cleared = x.by || seaNow * 1.12 > x.key + 0.1;
        const was = x.gone;
        x.gone = reduced ? (cleared ? 1 : 0) : clamp(x.gone + (cleared ? dt * 1.5 : -dt * 2.2));
        x.mesh.visible = x.gone < 1;
        if (!x.mesh.visible) continue;
        P.copy(x.at).multiplyScalar(R + x.lift + Math.sin(t * 0.8 + x.spin) * 0.03);
        if (x.gone === 0 && pointer.seen && !reduced) {
          screen.copy(P).applyMatrix4(world.matrixWorld);
          const front = screen.z > 0;
          screen.project(camera);
          const px = (screen.x * 0.5 + 0.5) * W;
          const py = (0.5 - screen.y * 0.5) * H;
          const top = canvas.getBoundingClientRect().top;
          if (front && Math.hypot(px - pointer.x, py - (pointer.y - top)) < 46) {
            x.by = true;
            onPoint(10);
          }
        }
        if (was === 0 && x.gone > 0) x.out.copy(x.at).multiplyScalar(1.7).add(v.set(rnd() - 0.5, 0.9, rnd() - 0.5));
        P.addScaledVector(x.out, x.gone * x.gone * 1.6);
        x.mesh.position.copy(P);
        x.mesh.rotation.set(x.spin + t * 0.35 + x.gone * 9, x.spin * 2 + t * 0.2, x.gone * 6);
        x.mesh.scale.setScalar(1.15 * (1 - ease(x.gone)));
      }

      for (const k of kinds) {
        k.items.forEach((p, i) => {
          const goal = p.key < 0 || landNow > p.key + 0.12 ? 1 : 0;
          if (reduced) p.grow = goal;
          else {
            p.v += ((goal - p.grow) * 90 - p.v * 9) * dt;
            p.grow = Math.max(0, p.grow + p.v * dt);
          }
          Q.setFromUnitVectors(UP, p.at).multiply(Q2.setFromAxisAngle(UP, p.spin + (k === boats ? Math.sin(t + p.spin) * 0.3 : 0)));
          M.compose(P.copy(p.at).multiplyScalar(surface(p.at) - 0.012), Q, SC.setScalar(Math.max(p.grow * p.size, 0.0001)));
          for (const part of k.parts) part.mesh.setMatrixAt(i, T.multiplyMatrices(M, part.local));
        });
        for (const part of k.parts) {
          part.mesh.count = k.items.length;
          part.mesh.instanceMatrix.needsUpdate = true;
        }
      }
      for (const m of mills) {
        m.grow = lerp(m.grow, landNow > m.key + 0.12 ? 1 : 0, reduced ? 1 : damp(5, dt));
        m.g.scale.setScalar(Math.max(m.grow, 0.0001));
        if (!reduced) m.rotor.rotation.z += dt * 2.6;
      }

      /* smog thins into white cloud */
      const clean = clamp(heal.uSea.value * 0.5 + landNow * 0.5);
      smogMat.color.copy(tone.setHex(0x5b5146)).lerp(c.setHex(0xffffff), ease(clean));
      for (const k of clouds) {
        if (!reduced) k.holder.rotation.y += dt * k.speed;
        k.g.scale.setScalar(lerp(1.15, k.key < 0.45 ? 0.85 : 0.0001, ease(clean)));
      }

      badges.forEach((m, i) => {
        const on = ease(span(st.badges, i * 0.03, i * 0.03 + 0.5));
        const a = (i / badges.length) * Math.PI * 2 + (reduced ? 0 : t * 0.35);
        const r = lerp(R * 0.8, R + 1.05, on);
        m.position.set(Math.cos(a) * r, Math.sin(a) * r * 0.24 + Math.sin(a * 2 + t) * 0.05, Math.sin(a) * r);
        m.rotation.y = reduced ? 0 : t * 1.6 + i;
        m.scale.setScalar(Math.max(on, 0.0001));
      });

      walkers.forEach((p, i) => {
        const on = ease(span(st.people, p.key * 0.7, p.key * 0.7 + 0.25));
        const a = p.a + (reduced ? 0 : t * p.speed);
        v.copy(p.from).applyAxisAngle(p.axis, a);
        const step = reduced ? 0 : Math.abs(Math.sin(t * 7 + i)) * 0.03;
        const r = surface(v) + step;
        Q.setFromUnitVectors(UP, v);
        M.compose(P.copy(v).multiplyScalar(r + 0.075 * on), Q, SC.setScalar(Math.max(on * 1.25, 0.0001)));
        bodies.setMatrixAt(i, M);
        M.compose(P.copy(v).multiplyScalar(r + 0.21 * on), Q, SC);
        heads.setMatrixAt(i, M);
      });
      bodies.instanceMatrix.needsUpdate = heads.instanceMatrix.needsUpdate = true;

      /* On a phone the planet fills the space between the navbar and the text. */
      const narrow = isNarrow(W, H);
      const end = H * 0.89 - 215;
      const room = narrow ? Math.max(120, Math.min(end - NAV, W * 0.94)) : Math.min(H * 0.82, W * 0.5);
      const d = (6.1 * H) / (0.4987 * room);
      const at = narrow ? ((NAV + end - H) / 2) * ((0.4987 * d) / H) : -0.02 * d;
      camera.position.set(0, 1.1 + at, d);
      camera.lookAt(0, at, 0);
      renderer.render(scene, camera);
    },
    warm: () => warmUp(renderer, scene, camera),
    dispose() {
      scene.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return;
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
export type PlanetScene = Awaited<ReturnType<typeof createPlanet>>;
