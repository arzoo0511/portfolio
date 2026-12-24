// Dino, built part by part so it can come apart. Proportions follow the concept
// model (units are centimetres, about 12 cm tall). Every part has a rest pose and
// an exploded offset, and rides its own spring, so the snap back has some weight.

import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { clamp, damp, ease, isNarrow, lerp, NAV, pointer, type Frame } from "./stage";
import { warmUp } from "./warm";

export type Mood = "calm" | "happy" | "wide" | "think";
export type DinoState = {
  /** 0..1 fall through the letter. */
  portal: number;
  /** 0..1 how far apart the parts should be. */
  explode: number;
  /** true while the parts should be flying home. */
  snapping: boolean;
  /** 0..1 slow orbit while apart. */
  orbit: number;
  /** 0..1 shift robot toward the side so text has room. */
  aside: number;
  mood: Mood;
  /** 0..1 how loud Dino is speaking right now. */
  voice: number;
  /** Extra yaw from dragging, radians. */
  drag: number;
  /** Where the last "o" is on screen right now, and the gap between the two at the start. */
  eyes: { x: number; y: number; pitch: number };
  /** Name of the part to pulse, if any. */
  hot: string | null;
};
export type Anchor = { x: number; y: number };

const EYE_X = 0.976; // half the distance between Dino's eyes
const FACE_Z = 2.36;
const HEAD_Y = 8.95;
const FOV = 30;
const TAN = Math.tan((FOV * Math.PI) / 360);

type Part = {
  name: string;
  obj: THREE.Object3D;
  rest: THREE.Vector3;
  off: THREE.Vector3;
  twist: number;
  delay: number;
  e: number;
  v: number;
};

export function createDino(canvas: HTMLCanvasElement) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
  scene.environment = env;
  scene.environmentIntensity = 0.75;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 200);

  const key = new THREE.DirectionalLight(0xfff4e2, 2.6);
  key.position.set(9, 22, 16);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -16;
  key.shadow.camera.right = 16;
  key.shadow.camera.top = 20;
  key.shadow.camera.bottom = -12;
  key.shadow.radius = 6;
  key.shadow.bias = -0.0008;
  scene.add(key);
  const rim = new THREE.DirectionalLight(0xcfefff, 2.2);
  rim.position.set(-14, 10, -12);
  scene.add(rim);

  const floorMat = new THREE.ShadowMaterial({ color: 0x0b2c3f, opacity: 0.32 });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  /* ------------------------------------------------------------ materials */
  const phys = (color: number, o: THREE.MeshPhysicalMaterialParameters = {}) =>
    new THREE.MeshPhysicalMaterial({ color, roughness: 0.4, metalness: 0.1, clearcoat: 0.5, clearcoatRoughness: 0.3, ...o });
  const std = (color: number, roughness: number, metalness = 0, o: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness, ...o });

  const M = {
    shell: phys(0x2b2f37, { roughness: 0.35 }),
    shellOpen: phys(0x2b2f37, { roughness: 0.4, side: THREE.DoubleSide }),
    mid: phys(0x8c93a0, { roughness: 0.38, metalness: 0.5 }),
    limb: phys(0x3b414c, { roughness: 0.4, metalness: 0.25 }),
    joint: std(0x0e1014, 0.5, 0.6),
    metal: std(0xc9ced6, 0.25, 1),
    tyre: std(0x121316, 0.92),
    amber: std(0xffb03b, 0.4, 0, { emissive: 0xffa21f, emissiveIntensity: 1.8 }),
    gold: std(0xd9ae4c, 0.3, 1),
    visor: new THREE.MeshPhysicalMaterial({ color: 0x040507, roughness: 0.08, metalness: 0.3, clearcoat: 1, clearcoatRoughness: 0.05 }),
    servo: std(0x30343b, 0.42, 0.55),
    orange: std(0xff6a1f, 0.38, 0.35),
    teal: std(0x19c3b0, 0.38, 0.35),
    ridge: phys(0xb4bbc5, { roughness: 0.35, metalness: 0.7 }),
    hole: std(0x050506, 0.9),
    battery: std(0x2a9d5c, 0.5),
    wrap: std(0xf2f4f1, 0.6),
    pcb: std(0x14663d, 0.6),
    chip: std(0x15181d, 0.45, 0.3),
    lens: std(0x4a6e9b, 0.1, 0.4, { emissive: 0x16304f, emissiveIntensity: 0.6 }),
    ir: std(0x400000, 0.6, 0, { emissive: 0xc00000, emissiveIntensity: 1.4 }),
  };

  /* --------------------------------------------------------------- shapes */
  const mesh = (g: THREE.BufferGeometry, m: THREE.Material) => {
    const o = new THREE.Mesh(g, m);
    o.castShadow = true;
    o.receiveShadow = true;
    return o;
  };
  const rbox = (w: number, h: number, d: number, r: number, m: THREE.Material, seg = 5) =>
    mesh(new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2 - 0.005, h / 2 - 0.005, d / 2 - 0.005)), m);
  const cylX = (r: number, len: number, m: THREE.Material) => {
    const o = mesh(new THREE.CylinderGeometry(r, r, len, 36), m);
    o.rotation.z = Math.PI / 2;
    return o;
  };
  const cylY = (r: number, len: number, m: THREE.Material) => mesh(new THREE.CylinderGeometry(r, r, len, 36), m);
  const cylZ = (r: number, len: number, m: THREE.Material) => {
    const o = mesh(new THREE.CylinderGeometry(r, r, len, 36), m);
    o.rotation.x = Math.PI / 2;
    return o;
  };
  const ball = (r: number, m: THREE.Material) => mesh(new THREE.SphereGeometry(r, 28, 20), m);
  const torus = (R: number, t: number, m: THREE.Material) => mesh(new THREE.TorusGeometry(R, t, 12, 48), m);
  const at = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number) => {
    o.position.set(x, y, z);
    return o;
  };
  const roundRect = (w: number, h: number, r: number) => {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
    s.lineTo(x + w, y + h - r);
    s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
    s.lineTo(x + r, y + h);
    s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
    s.lineTo(x, y + r);
    s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5);
    return s;
  };
  /** Keep only the triangles of a rounded box on one side of z = cut, leaving it hollow. */
  const halfShell = (cut: number, front: boolean) => {
    const g = new RoundedBoxGeometry(6.4, 5.3, 4.3, 6, 1.5);
    const src = g.index ? g.toNonIndexed() : g;
    const pos = src.attributes.position;
    const nor = src.attributes.normal;
    const p: number[] = [];
    const n: number[] = [];
    for (let i = 0; i < pos.count; i += 3) {
      const cz = (pos.getZ(i) + pos.getZ(i + 1) + pos.getZ(i + 2)) / 3;
      if (front ? cz <= cut : cz > cut) continue;
      if (front && cz > 2.14) continue; // open at the glass
      for (let k = 0; k < 3; k++) {
        p.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
        n.push(nor.getX(i + k), nor.getY(i + k), nor.getZ(i + k));
      }
    }
    const out = new THREE.BufferGeometry();
    out.setAttribute("position", new THREE.Float32BufferAttribute(p, 3));
    out.setAttribute("normal", new THREE.Float32BufferAttribute(n, 3));
    return out;
  };
  const rimPlate = (z: number) => {
    const s = roundRect(6.38, 5.28, 1.49);
    s.holes.push(roundRect(5.9, 4.8, 1.25));
    const o = mesh(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false, curveSegments: 10 }), M.limb);
    o.position.z = z;
    return o;
  };

  /* ---------------------------------------------------------------- parts */
  const robot = new THREE.Group();
  scene.add(robot);
  const head = new THREE.Group();
  head.position.set(0, HEAD_Y, 0);
  robot.add(head);

  const parts: Part[] = [];
  const add = (
    parent: THREE.Object3D,
    name: string,
    obj: THREE.Object3D,
    off: [number, number, number],
    delay = 0,
    twist = 0,
  ) => {
    parent.add(obj);
    parts.push({
      name,
      obj,
      rest: obj.position.clone(),
      off: new THREE.Vector3(...off),
      twist,
      delay,
      e: 0,
      v: 0,
    });
    return obj;
  };

  // Rear shell with the speaker grille
  const rear = new THREE.Group();
  rear.add(mesh(halfShell(0.65, false), M.shellOpen), rimPlate(0.55));
  for (const y of [-0.6, 0, 0.6]) for (let k = -2; k <= 2; k++) rear.add(at(cylZ(0.07, 0.05, M.hole), k * 0.6, y, -2.17));
  add(head, "shell", rear, [0, 0, -8.8], 0.1);

  const frame = new THREE.Group();
  frame.add(mesh(halfShell(0.65, true), M.shellOpen));
  add(head, "frame", frame, [0, 0, 3.5], 0.05);

  const bezel = new THREE.Group();
  bezel.add(at(rbox(5.7, 4.6, 0.5, 1.0, M.mid), 0, 0, 1.95));
  bezel.add(at(ball(0.07, M.hole), -2.45, 2.2, 2.22), at(ball(0.07, M.ir), 2.45, 2.2, 2.22));
  bezel.add(at(rbox(1.6, 0.1, 0.05, 0.02, std(0xb51f3a, 0.4)), 0, -2.215, 2.22));
  add(head, "bezel", bezel, [0, 0, 6.2], 0);

  // Face: glass plus two living eyes
  const face = new THREE.Group();
  face.add(at(rbox(5.35, 4.25, 0.5, 0.85, M.visor), 0, 0, 2.08));
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0xffb03b, toneMapped: false, transparent: true });
  const glowTex = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const r = g.createRadialGradient(64, 64, 6, 64, 64, 64);
    r.addColorStop(0, "rgba(255,165,45,0.6)");
    r.addColorStop(0.5, "rgba(255,150,30,0.18)");
    r.addColorStop(1, "rgba(255,140,20,0)");
    g.fillStyle = r;
    g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  })();
  const eyes = [-1, 1].map((s) => {
    const g = new THREE.Group();
    g.position.set(s * EYE_X, 0, FACE_Z);
    const glow = new THREE.Mesh(
      new THREE.PlaneGeometry(2.5, 2.5),
      new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }),
    );
    const block = new THREE.Mesh(new THREE.ShapeGeometry(roundRect(1, 1.06, 0.29), 10), eyeMat);
    block.position.z = 0.01;
    const smile = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.15, 10, 32, Math.PI * 0.8), eyeMat);
    smile.scale.z = 0.05;
    smile.rotation.z = Math.PI * 0.1;
    smile.position.set(0, -0.3, 0.01);
    smile.visible = false;
    for (const a of [0, Math.PI * 0.8]) {
      const tip = new THREE.Mesh(new THREE.CircleGeometry(0.15, 20), eyeMat);
      tip.position.set(Math.cos(a) * 0.52, Math.sin(a) * 0.52, 0);
      smile.add(tip);
    }
    g.add(glow, block, smile);
    face.add(g);
    return { g, block, smile, glow };
  });
  add(head, "face", face, [0, 0, 9.2], 0);

  // Inside the head
  const board = new THREE.Group();
  board.position.z = 0.75;
  board.add(rbox(4.6, 3.8, 0.14, 0.05, M.pcb));
  board.add(at(rbox(1.5, 1.5, 0.22, 0.04, M.chip), -0.7, 0.5, 0.16), at(rbox(1.0, 0.7, 0.2, 0.03, M.metal), 1.3, 1.0, 0.15));
  board.add(at(rbox(0.8, 0.8, 0.18, 0.03, M.chip), 1.2, -0.3, 0.14), at(rbox(1.6, 0.36, 0.3, 0.04, M.wrap), -0.8, -1.35, 0.18));
  for (let i = 0; i < 9; i++) board.add(at(rbox(0.14, 0.26, 0.1, 0.02, M.gold), -2 + i * 0.5, 1.7, 0.1));
  for (let i = 0; i < 5; i++) board.add(at(rbox(0.24, 0.14, 0.12, 0.02, M.metal), 0.4 + i * 0.36, -1.0, 0.12));
  add(head, "board", board, [0, 0, 0.9], 0.14);

  const battery = new THREE.Group();
  battery.position.set(0, -0.9, -0.4);
  battery.add(rbox(4.2, 1.7, 1.3, 0.25, M.battery), at(rbox(1.5, 1.74, 1.34, 0.25, M.wrap), 0.9, 0, 0));
  battery.add(at(rbox(0.3, 0.3, 0.5, 0.04, M.gold), -1.7, 0.95, 0));
  add(head, "battery", battery, [0, -0.1, -1.6], 0.18);

  const speaker = new THREE.Group();
  speaker.position.set(0, 0.5, -1.45);
  const cone = mesh(new THREE.ConeGeometry(0.95, 0.5, 36, 1, true), std(0x20242b, 0.7, 0, { side: THREE.DoubleSide }));
  cone.rotation.x = -Math.PI / 2;
  speaker.add(cylZ(1.25, 0.35, M.metal), at(cylZ(1.02, 0.4, M.joint), 0, 0, 0.02), at(cone, 0, 0, 0.12), at(ball(0.3, M.limb), 0, 0, 0.2));
  add(head, "speaker", speaker, [0, 0.2, -4.1], 0.2);

  // On top: camera, lid, touch ridges, ears
  const cam = new THREE.Group();
  cam.position.set(0, 2.62, 0.1);
  cam.add(rbox(2.9, 0.1, 1.9, 0.05, M.joint));
  const eye = new THREE.Group();
  eye.position.set(0, 0.08, 0.3);
  eye.add(at(rbox(1.3, 0.2, 0.9, 0.08, M.joint), 0, 0.02, 0), at(cylY(0.3, 0.14, M.joint), 0, 0.14, 0), at(ball(0.19, M.lens), 0, 0.2, 0));
  const lensRing = at(torus(0.33, 0.05, M.metal), 0, 0.2, 0);
  lensRing.rotation.x = Math.PI / 2;
  eye.add(lensRing, at(ball(0.09, M.ir), -0.5, 0.13, 0), at(ball(0.09, M.ir), 0.5, 0.13, 0));
  cam.add(eye);
  add(head, "camera", cam, [0, 1.9, 0.4], 0.06);

  const lid = new THREE.Group();
  lid.position.set(0, 2.74, -0.85);
  const hinge = new THREE.Group();
  hinge.add(at(rbox(2.7, 0.13, 1.8, 0.06, M.mid), 0, 0.2, 0.9), at(rbox(2.2, 0.03, 0.05, 0.01, M.amber), 0, 0.28, 1.72), cylX(0.09, 2.8, M.metal));
  lid.add(hinge);
  add(head, "lid", lid, [0, 3.7, -0.5], 0.02);

  const ridges = new THREE.Group();
  const ridgeMat = M.ridge.clone();
  const topY = (z: number) => 1.15 + Math.sqrt(Math.max(2.25 - Math.max(Math.abs(z) - 0.65, 0) ** 2, 0));
  for (let i = 0; i < 4; i++) {
    const z = -1.15 - i * 0.25;
    const bar = rbox(3.3, 0.17, 0.17, 0.07, ridgeMat);
    bar.position.set(0, topY(z) + 0.06, z);
    bar.rotation.x = Math.asin(Math.max((z + 0.65) / 1.5, -0.95));
    ridges.add(bar);
  }
  add(head, "ridges", ridges, [0, 1.9, -4.6], 0.08);

  for (const s of [-1, 1]) {
    const ear = new THREE.Group();
    ear.position.x = s * 3.3;
    ear.add(cylX(1.1, 0.5, M.limb));
    const ring = at(torus(0.72, 0.075, M.amber), s * 0.27, 0, 0);
    ring.rotation.y = Math.PI / 2;
    ear.add(ring);
    add(head, "ear", ear, [s * 2.4, 0, 0], 0.04, s * 1.2);
  }

  // Neck
  const neck = new THREE.Group();
  neck.position.set(0, 5.95, 0);
  neck.add(rbox(3.0, 0.7, 2.1, 0.3, M.servo), at(cylY(0.85, 0.16, M.teal), 0, 0.4, 0), at(rbox(2.3, 0.07, 0.07, 0.03, M.amber), 0, 0, 1.06));
  add(robot, "neck", neck, [0, 0.1, 0], 0.1, 0.5);

  // Legs
  const servo = (w: number, h: number, d: number, accent: THREE.Material) => {
    const g = new THREE.Group();
    g.add(rbox(w, h, d, 0.35, M.servo));
    g.add(at(rbox(w * 0.78, 0.07, 0.07, 0.03, M.amber), 0, 0, d / 2 + 0.01), at(rbox(w * 0.34, h * 0.24, 0.05, 0.02, M.metal), 0, h * 0.27, d / 2 + 0.01));
    for (const e of [-1, 1]) {
      const hx = e * (w / 2 + 0.04);
      const rr = Math.min(h, d);
      g.add(at(cylX(rr * 0.36, 0.18, accent), hx, 0, 0), at(cylX(rr * 0.12, 0.22, M.joint), hx + e * 0.03, 0, 0));
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        g.add(at(cylX(0.045, 0.22, M.limb), hx + e * 0.03, Math.cos(a) * rr * 0.25, Math.sin(a) * rr * 0.25));
      }
    }
    return g;
  };
  const link = (a: THREE.Vector3, b: THREE.Vector3, w: number, m: THREE.Material) => {
    const d = new THREE.Vector3().subVectors(b, a);
    const o = rbox(w, d.length(), w, 0.55, m);
    o.position.copy(a).addScaledVector(d, 0.5);
    o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    return o;
  };
  for (const s of [-1, 1]) {
    const x = s * 1.75;
    const out = s * 1.5;
    const H = new THREE.Vector3(x, 4.3, 0);
    const K = new THREE.Vector3(x, 3.42, 1.42);
    const A = new THREE.Vector3(x, 2.2, 0.5);

    const hipCap = new THREE.Group();
    hipCap.position.set(x, 4.85, 0);
    hipCap.add(rbox(2.2, 1.5, 2.6, 0.6, M.shell));
    add(robot, "hip", hipCap, [out, -0.5, -0.4], 0.12);

    const hip = servo(2.2, 1.7, 1.7, M.metal);
    hip.position.set(H.x, H.y - 0.2, H.z);
    add(robot, "hipServo", hip, [out, -1.5, -2.4], 0.16, s * 0.8);
    add(robot, "thigh", link(H, K, 1.9, M.shell), [out, -1.9, 0.3], 0.18);

    const knee = servo(2.3, 1.9, 1.8, M.orange);
    knee.position.copy(K);
    add(robot, "knee", knee, [out, -2.4, 2.8], 0.2, s * 1.4);
    add(robot, "shin", link(K, A, 1.7, M.mid), [out, -3.5, -0.4], 0.22);

    const ankle = servo(2.0, 1.2, 1.2, M.teal);
    ankle.position.set(A.x, A.y - 0.1, A.z);
    add(robot, "ankle", ankle, [out, -3.9, 2.9], 0.24, -s * 1.1);

    const boot = new THREE.Group();
    boot.position.set(x, 1.45, 0.5);
    boot.add(rbox(2.3, 1.5, 3.3, 0.65, M.shell));
    add(robot, "boot", boot, [out, -5.1, -0.2], 0.26);

    const wheel = new THREE.Group();
    wheel.position.set(x, 0.8, 0.4);
    wheel.add(cylX(0.8, 1.7, M.tyre), cylX(0.45, 1.8, M.metal), cylX(0.17, 1.9, M.joint));
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * Math.PI * 2;
      const tread = at(rbox(1.72, 0.1, 0.16, 0.03, M.joint), 0, Math.cos(a) * 0.79, Math.sin(a) * 0.79);
      tread.rotation.x = -a;
      wheel.add(tread);
    }
    add(robot, "wheel", wheel, [out, -6.6, 0.4], 0.3);
  }

  /* --------------------------------------------------------- frame-to-frame */
  const camPos = new THREE.Vector3();
  const target = new THREE.Vector3();
  const tmp = new THREE.Vector3();
  let W = 1;
  let H = 1;
  let blinkAt = 2.4;
  let lookX = 0;
  let lookY = 0;
  let headYaw = 0;
  let headPitch = 0;
  let smile = 0;
  let hop = 0;
  let hopV = 0;
  let wasSnapping = false;
  let landed = true;
  const hotLevel = new Map<string, number>();
  const hotMats = new Map<string, { m: THREE.MeshStandardMaterial; base: THREE.Color; k: number }[]>();

  // Parts share materials, so a part that can light up gets its own copies.
  const HOT = ["camera", "ridges", "face", "neck", "board", "battery", "speaker", "knee", "wheel"];
  for (const p of parts) {
    if (!HOT.includes(p.name)) continue;
    const list = hotMats.get(p.name) ?? [];
    const copies = new Map<THREE.Material, THREE.MeshStandardMaterial>();
    p.obj.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || !(o.material instanceof THREE.MeshStandardMaterial)) return;
      let c = copies.get(o.material);
      if (!c) {
        c = o.material.clone();
        copies.set(o.material, c);
        list.push({ m: c, base: c.emissive.clone(), k: c.emissiveIntensity });
      }
      o.material = c;
    });
    hotMats.set(p.name, list);
  }
  const HOT_COLOR = new THREE.Color(0xff8a1f);

  function pet() {
    hopV = 9;
  }

  function anchor(name: string): Anchor | null {
    // The rightmost copy for mirrored parts, so its line does not cross the robot.
    let best: Anchor | null = null;
    for (const p of parts) {
      if (p.name !== name) continue;
      p.obj.getWorldPosition(tmp);
      if (name === "face") tmp.add(new THREE.Vector3(0, 0, 2.3).applyQuaternion(robot.quaternion));
      if (name === "ridges") tmp.add(new THREE.Vector3(0, 2.3, -1.5).applyQuaternion(robot.quaternion));
      if (name === "shell") tmp.add(new THREE.Vector3(0, 0, -1).applyQuaternion(robot.quaternion));
      tmp.project(camera);
      const a = { x: (tmp.x * 0.5 + 0.5) * W, y: (-tmp.y * 0.5 + 0.5) * H };
      if (!best || a.x > best.x) best = a;
    }
    return best;
  }

  function frameFn(f: Frame, s: DinoState) {
    const { t, dt } = f;
    const narrow = isNarrow(W, H);

    /* springs: loose while opening, snappy on the way home */
    let spread = 0;
    for (const p of parts) {
      const goal = s.snapping ? 0 : ease(clamp((s.explode - p.delay) / (1 - 0.3)));
      if (f.reduced) {
        p.e = goal;
      } else {
        const k = s.snapping ? 240 - p.delay * 420 : 130;
        const c = s.snapping ? 15 : 21;
        p.v += ((goal - p.e) * k - p.v * c) * dt;
        p.e += p.v * dt;
        if (p.e < -0.035) {
          p.e = -0.035;
          p.v *= -0.3;
        }
      }
      spread = Math.max(spread, p.e);
      p.obj.position.copy(p.rest).addScaledVector(p.off, p.e);
      if (p.twist) {
        if (p.name === "neck") p.obj.rotation.y = p.twist * p.e;
        else p.obj.rotation.x = p.twist * p.e;
      }
    }
    if (s.snapping && !wasSnapping) landed = false;
    if (!landed && spread < 0.06) {
      landed = true;
      if (!f.reduced) hopV = 7;
    }
    wasSnapping = s.snapping;
    spread = clamp(spread);

    hopV += (-hop * 160 - hopV * 9) * dt;
    hop += hopV * dt;

    /* the lid tips up when Dino is apart or pleased */
    hinge.rotation.x = lerp(hinge.rotation.x, -0.12 - spread * 0.5 - (s.mood === "happy" ? 0.35 : 0), damp(8, dt));

    /* gaze */
    const inView = pointer.seen && !f.reduced;
    const gx = inView ? clamp((pointer.x / W) * 2 - 1, -1, 1) : Math.sin(t * 0.5) * 0.25;
    const gy = inView ? clamp((pointer.y / H) * 2 - 1, -1, 1) : 0;
    lookX = lerp(lookX, gx, damp(7, dt));
    lookY = lerp(lookY, gy, damp(7, dt));
    const free = (1 - spread) * ease(s.portal);
    headYaw = lerp(headYaw, lookX * 0.55 * free, damp(6, dt));
    headPitch = lerp(headPitch, lookY * 0.22 * free, damp(6, dt));
    head.rotation.set(headPitch - s.voice * 0.09 * free, headYaw + Math.sin(t * 5) * 0.03 * s.voice * free, s.mood === "think" ? 0.12 * free : 0);

    /* eyes */
    smile = lerp(smile, s.mood === "happy" ? 1 : 0, damp(16, dt));
    if (t > blinkAt + 0.16) blinkAt = t + 2 + Math.random() * 3.5;
    const blink = t > blinkAt && !f.reduced ? 0.08 : 1;
    const size = lerp(0.62, 1, ease(s.portal)) * (s.mood === "wide" ? 1.22 : 1) * (1 + s.voice * 0.1);
    for (const [i, e] of eyes.entries()) {
      const side = i ? 1 : -1;
      const room = lerp(0.12, 0.42, s.portal);
      e.g.position.x = side * EYE_X + lookX * room;
      e.g.position.y = -lookY * room * 0.8 + (s.mood === "think" ? 0.45 : 0);
      e.block.visible = smile < 0.5;
      e.smile.visible = smile >= 0.5;
      e.block.scale.set(size, size * (s.mood === "think" ? 0.55 : 1) * (1 - s.voice * 0.42) * blink * (1 - smile * 0.7), 1);
      e.smile.scale.set(size, size, 0.05);
      e.glow.scale.set(size, size * (blink < 1 ? 0.3 : 1), 1).multiplyScalar(1 + Math.sin(t * 2.2) * 0.04 + s.voice * 0.5);
    }

    /* highlighted part */
    for (const [name, list] of hotMats) {
      const v = lerp(hotLevel.get(name) ?? 0, s.hot === name ? 1 : 0, damp(12, dt));
      hotLevel.set(name, v);
      for (const h of list) {
        h.m.emissive.copy(h.base).lerp(HOT_COLOR, v);
        h.m.emissiveIntensity = lerp(h.k, 0.85, v);
      }
    }
    ridgeMat.emissive.setHex(0xff9a1f);
    ridgeMat.emissiveIntensity = smile * 1.6;

    /* body */
    const yawApart = lerp(-0.62, -1.02, s.orbit);
    robot.rotation.y = lerp(ease(s.portal) * -0.3, yawApart, ease(spread)) * (narrow ? 0.92 : 1) + s.drag;
    robot.position.y = spread * 1.1 + hop * 0.35;
    const squash = 1 - clamp(hop * 0.05, -0.08, 0.08);
    robot.scale.set(1 / Math.sqrt(squash), squash, 1 / Math.sqrt(squash));
    floorMat.opacity = 0.32 * (1 - spread * 0.75);
    floor.position.y = -spread * 5.6;

    /* camera: from inside the letters to the whole robot */
    const pull = ease(s.portal);
    const nearD = (EYE_X * 2 * H) / (2 * TAN * Math.max(20, s.eyes.pitch));
    const aspect = W / H;
    // On a phone the robot gets whatever height the text underneath leaves over.
    const heroEnd = H * 0.9 - (s.snapping ? 418 : 300);
    const apartEnd = H * 0.78 - 20;
    const fitHero = Math.max(31, 25 / Math.min(aspect, 1.2), narrow ? (25.3 * H) / Math.max(120, heroEnd - NAV) : 0);
    const fitApart = Math.max(54, (narrow ? 43 : 38) / Math.min(aspect, 1.5), narrow ? (48 * H) / (apartEnd - NAV) : 0);
    const farD = lerp(fitHero, fitApart, ease(spread));
    const d = Math.exp(lerp(Math.log(nearD), Math.log(farD), pull));
    const lift = lerp(0, lerp(2.2, 7.5, spread), pull);
    target.set(0, lerp(HEAD_Y, lerp(6.1, 5.6, spread), pull), lerp(FACE_Z, 0, pull));
    camPos.set(0, target.y + lift, target.z + Math.sqrt(Math.max(d * d - lift * lift, 1)));
    camera.position.copy(camPos);
    camera.lookAt(target);

    /* line the eyes up with the letters, then make room for the text */
    const sideX = narrow ? W * 0.045 * ease(spread) : W * 0.2 * s.aside;
    const heroY = (NAV + heroEnd - H) / 2;
    const apartY = (NAV + apartEnd) / 2 - H * 0.49;
    const sideY = narrow ? lerp(heroY * s.aside, apartY, ease(spread)) : NAV / 2; // so the head clears the navbar
    const gap = (EYE_X * 2 * H) / (2 * TAN * d);
    const ox = lerp(s.eyes.x - gap / 2 - W / 2, sideX, pull);
    const oy = lerp(s.eyes.y - H / 2, sideY, pull);
    camera.setViewOffset(W, H, -ox, -oy, W, H);
    camera.updateMatrixWorld();
    scene.updateMatrixWorld();

    renderer.render(scene, camera);
  }

  return {
    resize(w: number, h: number, dpr: number) {
      W = w;
      H = h;
      renderer.setPixelRatio(dpr);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    },
    frame: frameFn,
    anchor,
    pet,
    /** 0..1 how far apart the parts really are right now (springs included). */
    spread: () => clamp(Math.max(...parts.map((p) => p.e))),
    warm: () => warmUp(renderer, scene, camera),
    dispose() {
      scene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          for (const m of Array.isArray(o.material) ? o.material : [o.material]) m.dispose();
        }
      });
      glowTex.dispose();
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

export type DinoScene = ReturnType<typeof createDino>;
