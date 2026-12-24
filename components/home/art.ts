// The drawings on the six posters. Each is printed in up to three passes ("plates"),
// one ink at a time, so the poster can slide the plates apart and back together.

import { clamp, damp, ease, easeOut, lerp, span } from "@/components/showcase/stage";
import { mouth } from "@/components/dino/voice";
import { css as paint, ink } from "./ink";
import { BLEED, createStrands } from "./strands";

export type Env = {
  w: number;
  h: number;
  t: number;
  dt: number;
  /** 0..1 through the time the poster is held on screen. */
  p: number;
  mx: number;
  my: number;
  /** A real cursor, rather than the idle drift. */
  live: boolean;
  narrow: boolean;
  still: boolean;
};
export type Art = {
  plates: number;
  step?: (e: Env) => void;
  draw: (g: CanvasRenderingContext2D, plate: number, e: Env) => void;
  click?: (x: number, y: number) => void;
  dispose?: () => void;
};
type G = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** On phones and upright tablets the words take the bottom of the poster; art stops here. */
const floor = (e: Env) => Math.max(e.h * 0.34, e.h - 372);
const dot = (g: G, x: number, y: number, r: number) => {
  g.beginPath();
  g.arc(x, y, Math.max(0, r), 0, TAU);
  g.fill();
};

/* ------------------------------------------------------- 1. Dino's face */
/** Where the eyes go. On a short phone they shrink and sit beside the name. */
const eyes = (e: Env) =>
  !e.narrow
    ? { cx: e.w * 0.72, cy: e.h * 0.5, u: Math.min(e.w * 0.15, e.h * 0.3) }
    : e.h < 760
      ? { cx: e.w * 0.76, cy: e.h - 474, u: 42 }
      : { cx: e.w / 2, cy: e.h * 0.27, u: Math.min(e.w * 0.27, e.h * 0.17) };
export type Face = { mood: string; phase: string };
export function dinoArt(face: { current: Face }): Art {
  let x = 0;
  let y = 0;
  let open = 1;
  let blink = 3;
  let happy = 0;
  let level = 0;
  return {
    plates: 2,
    step(e) {
      const k = e.still ? 1 : damp(6, e.dt);
      const { cx, cy } = eyes(e);
      const think = face.current.phase === "thinking";
      x = lerp(x, think ? 0.5 : clamp((e.mx - cx) / (e.w * 0.5), -1, 1), k);
      y = lerp(y, think ? -0.9 : clamp((e.my - cy) / (e.h * 0.5), -1, 1), k);
      blink -= e.dt;
      if (blink < -0.13) blink = 2 + Math.random() * 3.5;
      const listening = face.current.phase === "listening";
      const lid = blink < 0 && !listening && !e.still ? 0.06 : think ? 0.42 : listening || (face.current.mood === "wide" && face.current.phase === "talking") ? 1.14 : 1;
      open = lerp(open, lid, e.still ? 1 : damp(26, e.dt));
      const glad = face.current.mood === "happy" && face.current.phase === "talking";
      happy = lerp(happy, glad ? 1 : 0, k * 1.4);
      level = mouth.level;
    },
    draw(g, plate, e) {
      const { cx, cy } = eyes(e);
      const { u } = eyes(e);
      g.fillStyle = paint(plate ? ink.hi : ink.hot);
      for (const side of [-1, 1]) {
        const ex = cx + side * u * 0.84 + x * u * 0.42;
        const ey = cy + y * u * 0.4;
        // the far eye is a little smaller when Dino looks sideways
        const s = 1 - Math.max(0, side * x) * 0.16;
        const w = u * s * (1 + level * 0.12);
        const h = u * 1.06 * open * (1 + level * 0.34);
        if (happy > 0.5) {
          g.lineWidth = u * 0.3 * s;
          g.lineCap = "round";
          g.strokeStyle = g.fillStyle;
          g.beginPath();
          g.arc(ex, ey + u * 0.28 - level * u * 0.2, u * 0.4 * s, Math.PI * 1.08, Math.PI * 1.92);
          g.stroke();
        } else {
          g.beginPath();
          g.roundRect(ex - w / 2, ey - h / 2, w, h, Math.min(w, h) * 0.27);
          g.fill();
        }
      }
    },
  };
}

/* ------------------------------------------- 2. SCAATA: 79 lines, 1 agent */
export function linesArt(): Art {
  const r = rng(11);
  const L = Array.from({ length: 79 }, (_, i) => ({ y: i / 78, a: 0.6 + r(), f: 0.7 + r() * 1.6, o: r() * TAU, s: 0.12 + r() * 0.2 }));
  const N = 64;
  let gpu: ReturnType<typeof createStrands> | undefined; // null when there is no WebGL
  const agent = (e: Env, u: number) => (e.narrow ? (floor(e) + 60) * 0.52 : e.h * 0.37) + Math.sin(u * 5.2 + e.t * 0.5) * e.h * 0.045 + Math.sin(u * 11 - e.t * 0.35) * e.h * 0.02;
  const push = (e: Env, x: number, y: number) => {
    const dx = x - e.mx;
    const dy = y - e.my;
    const reach = Math.min(e.w, e.h) * 0.26;
    return (dy / (Math.abs(dy) + reach * 0.16)) * Math.exp(-(dx * dx + dy * dy) / (reach * reach)) * reach * 0.42;
  };
  return {
    plates: 2,
    dispose() {
      gpu?.dispose();
      gpu = undefined;
    },
    draw(g, plate, e) {
      // where the strands meet moves in from the right as you scroll
      const knot = lerp(1.25, 0.5, ease(e.still ? 1 : e.p));
      g.lineJoin = "round";
      if (plate === 0) {
        const mid = e.narrow ? (floor(e) + 60) * 0.52 : e.h * 0.37;
        const low = e.narrow ? floor(e) - e.h * 0.05 : e.h * 0.6;
        const thick = e.narrow ? 0.9 : 1.25;
        gpu ??= gpu === undefined ? createStrands(L) : null;
        const sheet = gpu?.draw({ ...e, dpr: g.getTransform().a, knot, end: clamp(knot, 0.93, 1 + BLEED), mid, low, thick, ink: ink.lo });
        if (sheet) {
          g.drawImage(sheet, -BLEED * e.w, 0, (1 + BLEED * 2) * e.w, e.h);
          return;
        }
        g.strokeStyle = paint(ink.lo);
        g.lineWidth = thick;
        for (const l of L) {
          g.beginPath();
          for (let i = 0; i <= N; i++) {
            const u = lerp(-0.12, 1.12, i / N);
            if (u > 0.93 && u > knot) break;
            const x = u * e.w;
            const free = lerp(e.h * 0.07, low, l.y) + Math.sin(u * 6 * l.f + l.o + e.t * l.s * 3) * e.h * 0.045 * l.a;
            const k = ease(span(u, knot - 0.42, knot));
            let y = lerp(free, agent(e, u), k);
            y += push(e, x, y) * (1 - k);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
          }
          g.stroke();
        }
      } else {
        g.strokeStyle = g.fillStyle = paint(ink.hot);
        g.lineWidth = Math.min(e.w, e.h) * 0.028;
        g.lineCap = "round";
        const from = knot - 0.04;
        const to = 0.93;
        if (from > to) return;
        g.beginPath();
        for (let i = 0; i <= N; i++) {
          const u = lerp(from, to, i / N);
          if (i) g.lineTo(u * e.w, agent(e, u));
          else g.moveTo(u * e.w, agent(e, u));
        }
        g.stroke();
        dot(g, to * e.w, agent(e, to), Math.min(e.w, e.h) * 0.045);
      }
    },
  };
}

/* --------------------------------------------- 3. PATHS: laneless traffic */
const KINDS = [
  { name: "bus", l: 128, w: 40, v: 74 },
  { name: "car", l: 66, w: 32, v: 118 },
  { name: "auto", l: 44, w: 28, v: 96 },
  { name: "bike", l: 32, w: 11, v: 142 },
];
export function trafficArt(): Art {
  const r = rng(5);
  const V = Array.from({ length: 56 }, (_, i) => {
    const kind = KINDS[[0, 1, 1, 2, 2, 3, 3, 3][i % 8]];
    return { kind, x: r(), y: r(), vy: 0, home: r(), v: kind.v * (0.8 + r() * 0.4), light: r() > 0.55, a: 0, see: 0, px: 0, py: 0 };
  });
  let ready = false;
  let on = V; // fewer of them on a phone
  const band = (e: Env) => e.narrow ? [96, floor(e) - 26] : [e.h * 0.12, e.h * 0.6];
  return {
    plates: 3,
    step(e) {
      const [top, low] = band(e);
      const k = e.narrow ? clamp(e.w / 640, 0.62, 1.1) : clamp(e.w / 1440, 0.8, 1.35);
      if (!ready) {
        if (e.narrow) on = V.slice(0, 34);
        for (const c of V) {
          c.px = c.x * e.w;
          c.py = lerp(top, low, c.y);
        }
        ready = true;
      }
      const reach = Math.min(e.w, e.h) * 0.24;
      for (const c of on) {
        const L = c.kind.l * k;
        const W = c.kind.w * k;
        let ay = (lerp(top, low, c.home) - c.py) * 0.5;
        let slow = 1;
        for (const o of on) {
          if (o === c) continue;
          const dx = o.px - c.px;
          const dy = o.py - c.py;
          const gapX = (o.kind.l * k + L) / 2 + 26 * k;
          const gapY = (o.kind.w * k + W) / 2 + 9 * k;
          if (Math.abs(dx) < gapX * 1.25 && Math.abs(dy) < gapY) {
            ay -= Math.sign(dy || c.home - o.home || 1) * (1 - Math.abs(dy) / gapY) * 620;
            if (dx > 0) slow = Math.min(slow, 0.35 + 0.65 * clamp(dx / (gapX * 1.25)));
          }
        }
        // the cursor is a cow in the road
        const mx = c.px - e.mx;
        const my = c.py - e.my;
        const d = Math.hypot(mx, my);
        if (d < reach) {
          ay += (Math.sign(my || 1) * (1 - d / reach) * 2600) / (1 + Math.abs(my) / 60);
          if (mx < 0) slow *= 0.45 + 0.55 * (d / reach);
        }
        if (!e.still) {
          c.vy = clamp((c.vy + ay * e.dt) * Math.exp(-2.6 * e.dt), -150, 150);
          c.py = clamp(c.py + c.vy * e.dt, top, low);
          c.px += c.v * k * slow * e.dt;
          if (c.px > e.w + L) c.px = -L;
        }
        c.a = clamp(Math.atan2(c.vy, c.v * k) * 0.55, -0.34, 0.34);
        c.see = lerp(c.see, d < reach * (e.narrow ? 1 : 1.5) || e.still ? 1 : 0, damp(8, e.dt));
      }
    },
    draw(g, plate, e) {
      const k = e.narrow ? clamp(e.w / 640, 0.62, 1.1) : clamp(e.w / 1440, 0.8, 1.35);
      g.font = `600 ${e.narrow ? 11 : 13}px Archivo`;
      for (const c of on) {
        const L = c.kind.l * k;
        const W = c.kind.w * k;
        if (plate === 2) {
          if (c.see < 0.04) continue;
          g.strokeStyle = g.fillStyle = paint(ink.paper, c.see);
          g.lineWidth = 1.75;
          const grow = 7 + (1 - c.see) * 16;
          g.strokeRect(c.px - L / 2 - grow, c.py - W / 2 - grow, L + grow * 2, W + grow * 2);
          g.fillText(c.kind.name, c.px - L / 2 - grow, c.py - W / 2 - grow - 5);
          continue;
        }
        if (c.light !== (plate === 1)) continue;
        g.save();
        g.translate(c.px, c.py);
        g.rotate(c.a);
        g.fillStyle = paint(plate ? ink.hi : ink.lo);
        g.beginPath();
        g.roundRect(-L / 2, -W / 2, L, W, Math.min(9 * k, W / 2));
        g.fill();
        if (c.kind.name !== "bike") {
          g.fillStyle = paint(plate ? ink.lo : ink.hi, 0.92);
          const front = c.kind.name === "bus" ? 0.38 : 0.12;
          g.fillRect(L * front, -W * 0.36, L * (c.kind.name === "bus" ? 0.06 : 0.16), W * 0.72);
        }
        g.restore();
      }
    },
  };
}

/* ------------------------------------------------- 4. EcoPlay: a garden */
type Flower = { x: number; h: number; lean: number; kind: number; size: number; at: number; grow: number; o: number };
export function gardenArt(): Art {
  const r = rng(23);
  const make = (x: number, at: number): Flower => ({ x, h: 0.18 + r() * 0.29, lean: (r() - 0.5) * 0.16, kind: Math.floor(r() * 4), size: 0.04 + r() * 0.04, at, grow: 0, o: r() * TAU });
  const bed = Array.from({ length: 24 }, (_, i) => make((i + 0.5 + (r() - 0.5) * 0.7) / 24, r() * 0.7));
  let last = -1;
  const head = (f: Flower, e: Env) => {
    const u = easeOut(clamp(f.grow));
    const sway = Math.sin(e.t * 0.9 + f.o) * 0.012 + clamp((e.mx / e.w - f.x) * 0.5, -0.05, 0.05) * Math.exp(-Math.pow((e.mx / e.w - f.x) * 5, 2));
    return { u, x: (f.x + (f.lean + sway) * u) * e.w, y: e.h - f.h * e.h * u * (e.narrow ? 0.72 : e.h < 720 ? 0.86 : 1.1) };
  };
  return {
    plates: 3,
    step(e) {
      for (const f of bed) f.grow = e.still ? 1 : clamp(f.grow + (f.at < 0 || e.p > f.at ? e.dt * 0.95 : -e.dt * 1.4));
      if (e.live && Math.abs(e.mx - last) > e.w * 0.045 && e.my > 0 && e.my < e.h) {
        last = e.mx;
        if (bed.length > 46) bed.splice(24, 1);
        const f = make(e.mx / e.w, -1);
        f.h = clamp((e.h - e.my) / (e.h * 1.1), 0.1, 0.47);
        f.size *= 0.8;
        bed.push(f);
      }
    },
    draw(g, plate, e) {
      const s = Math.min(e.w, e.h);
      for (const f of bed) {
        if (f.grow <= 0.01) continue;
        const { u, x, y } = head(f, e);
        const x0 = f.x * e.w;
        const R = f.size * s * 1.35 * ease(span(u, 0.45, 1));
        if (plate === 0) {
          g.strokeStyle = g.fillStyle = paint(ink.lo);
          g.lineWidth = s * 0.007;
          g.beginPath();
          g.moveTo(x0, e.h);
          g.quadraticCurveTo(x0, lerp(e.h, y, 0.6), x, y);
          g.stroke();
          for (const [at, side] of [[0.35, 1], [0.55, -1]]) {
            const l = s * 0.075 * span(u, at, at + 0.35);
            const ly = lerp(e.h, y, at);
            const lx = lerp(x0, x, at * at);
            g.beginPath();
            g.moveTo(lx, ly);
            g.quadraticCurveTo(lx + side * l * 0.3, ly - l * 0.95, lx + side * l * 1.25, ly - l * 0.75);
            g.quadraticCurveTo(lx + side * l, ly + l * 0.12, lx, ly);
            g.fill();
          }
        } else if (plate === 1) {
          g.fillStyle = paint(f.kind === 3 ? ink.mid : ink.hot);
          if (f.kind === 0) for (let i = 0; i < 6; i++) dot(g, x + Math.cos((i / 6) * TAU + f.o) * R * 0.72, y + Math.sin((i / 6) * TAU + f.o) * R * 0.72, R * 0.46);
          else if (f.kind === 1) {
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * TAU + f.o;
              g.beginPath();
              g.moveTo(x + Math.cos(a - 0.2) * R * 0.3, y + Math.sin(a - 0.2) * R * 0.3);
              g.lineTo(x + Math.cos(a) * R * 1.35, y + Math.sin(a) * R * 1.35);
              g.lineTo(x + Math.cos(a + 0.2) * R * 0.3, y + Math.sin(a + 0.2) * R * 0.3);
              g.fill();
            }
          } else if (f.kind === 2) {
            for (const [dy, s] of [[0.4, 1], [-0.12, 1], [-0.64, 0.5]]) {
              g.beginPath();
              g.arc(x, y + dy * R, R * s, Math.PI, TAU);
              g.fill();
            }
          } else dot(g, x, y, R);
        } else {
          g.fillStyle = paint(ink.hi);
          if (f.kind !== 2) dot(g, x, y, R * (f.kind === 3 ? 0.58 : 0.42));
          else {
            g.beginPath();
            g.arc(x, y - R * 0.12, R * 0.75, Math.PI, TAU);
            g.fill();
          }
        }
      }
    },
  };
}

/* ----------------------------------------- 5. Nomly: one window, one guest */
export function hotelArt(tell: (booked: number, all: number, refused: boolean) => void): Art {
  const COLS = 11;
  const ROWS = 7;
  const r = rng(77);
  const W = Array.from({ length: COLS * ROWS }, () => ({ at: 0.1 + r() * 1.35, on: false, lit: 0, shake: 0, kind: Math.floor(r() * 4), by: false }));
  let box = { x: 0, y: 0, cw: 1, ch: 1 };
  let env: Env | null = null;
  let was = -1;
  const place = (e: Env) => {
    const w = e.narrow ? e.w * 0.9 : e.w * 0.5;
    const h = e.narrow ? floor(e) - 128 : e.h * 0.74;
    box = { x: e.narrow ? e.w * 0.05 : e.w * 0.455, y: e.narrow ? 112 : e.h * 0.26, cw: w / COLS, ch: h / ROWS };
  };
  const at = (x: number, y: number) => {
    const cx = Math.floor((x - box.x) / box.cw);
    const cy = Math.floor((y - box.y) / box.ch);
    return cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS ? cy * COLS + cx : -1;
  };
  const count = () => W.filter((k) => k.on).length;
  return {
    plates: 3,
    step(e) {
      env = e;
      place(e);
      for (const k of W) {
        if (!k.by) k.on = e.still ? k.at < 0.7 : e.p > k.at;
        k.lit = lerp(k.lit, k.on ? 1 : 0, damp(9, e.dt));
        k.shake = Math.max(0, k.shake - e.dt * 2.4);
      }
      const n = count();
      if (n !== was) tell((was = n), W.length, false);
    },
    click(x, y) {
      if (!env) return;
      const i = at(x, y);
      if (i < 0) return;
      if (W[i].on) {
        W[i].shake = 1;
        tell(count(), W.length, true);
      } else Object.assign(W[i], { on: true, by: true });
    },
    draw(g, plate, e) {
      const { x, y, cw, ch } = box;
      const w = cw * COLS;
      const h = ch * ROWS;
      if (plate === 0) {
        g.fillStyle = paint(ink.mid);
        g.fillRect(x - cw * 0.3, y - ch * 0.35, w + cw * 0.6, e.narrow ? h + ch * 0.6 : e.h);
        g.fillRect(x + cw * 0.6, y - ch * 0.75, w - cw * 1.2, ch * 0.45);
        // the moon's hot twin
        g.fillStyle = paint(ink.hot);
        dot(g, e.narrow ? e.w * 0.84 : e.w * 0.36, e.narrow ? 92 : e.h * 0.2, Math.min(e.w, e.h) * 0.06);
        return;
      }
      const hover = e.live ? at(e.mx, e.my) : -1;
      W.forEach((k, i) => {
        const kx = x + (i % COLS) * cw + cw * 0.17 + Math.sin(k.shake * 26) * k.shake * cw * 0.12;
        const ky = y + Math.floor(i / COLS) * ch + ch * 0.14;
        const kw = cw * 0.66;
        const kh = ch * 0.72;
        if (plate === 1) {
          g.fillStyle = paint(ink.lo);
          g.fillRect(kx, ky, kw, kh);
          if (k.lit > 0.02) {
            g.fillStyle = paint(ink.hi, k.lit);
            g.fillRect(kx, ky, kw, kh);
          }
          if (i === hover && !k.on) {
            g.strokeStyle = paint(ink.hi);
            g.lineWidth = 3;
            g.strokeRect(kx, ky, kw, kh);
          }
        } else if (k.lit > 0.3) {
          g.fillStyle = paint(ink.hot, k.lit);
          if (k.kind === 0) g.fillRect(kx, ky, kw * 0.26, kh);
          else if (k.kind === 1) g.fillRect(kx, ky, kw, kh * 0.34);
          else if (k.kind === 2) {
            // somebody is in
            g.fillStyle = paint(ink.lo, k.lit);
            dot(g, kx + kw * 0.55, ky + kh * 0.48, kw * 0.14);
            g.beginPath();
            g.roundRect(kx + kw * 0.3, ky + kh * 0.66, kw * 0.5, kh * 0.34, [kw * 0.2, kw * 0.2, 0, 0]);
            g.fill();
          }
        }
      });
    },
  };
}
