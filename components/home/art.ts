// The drawings on the home page: Dino's eyes, and a picture for each project in the index.
// Each is printed in up to three passes ("plates"), one ink at a time, so the press can
// slide the plates apart and back together.

import { clamp, damp, ease, easeOut, lerp, span } from "@/components/showcase/stage";
import { mouth } from "@/components/dino/voice";
import { css as paint, ink } from "./ink";
import { BLEED, createStrands } from "./strands";

export type Env = {
  w: number;
  h: number;
  t: number;
  dt: number;
  /** 0..1 through the picture's own story. */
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
  dispose?: () => void;
};
type G = CanvasRenderingContext2D;

const TAU = Math.PI * 2;
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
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
      : tall(e);
const tall = (e: Env) => {
  const u = Math.min(e.w * 0.27, e.h * 0.17);
  return { cx: e.w / 2, cy: Math.min(e.h * 0.27, e.h - 592 - u * 0.53), u }; // clear of the name under them
};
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

/* ------------------ Hansei: 79 lines, 1 agent that lost, 4 advisors after */
const ADVISORS = ["news", "trend", "volatility", "momentum"];
export function linesArt(): Art {
  const r = rng(11);
  const L = Array.from({ length: 79 }, (_, i) => ({ y: i / 78, a: 0.6 + r(), f: 0.7 + r() * 1.6, o: r() * TAU, s: 0.12 + r() * 0.2 }));
  const N = 64;
  const SPLIT = 0.6; // where the one agent becomes four advisors
  let gpu: ReturnType<typeof createStrands> | undefined; // null when there is no WebGL
  const middle = (e: Env) => e.h * 0.32;
  const agent = (e: Env, u: number) => middle(e) + Math.sin(u * 5.2 + e.t * 0.5) * e.h * 0.045 + Math.sin(u * 11 - e.t * 0.35) * e.h * 0.02;
  const letters = (e: Env) => clamp(e.w / 46, 13, 24);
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
      const q = e.still ? 1 : e.p;
      // where the strands meet moves in from the right as you scroll
      const knot = lerp(1.25, 0.38, ease(span(q, 0, 0.45)));
      // then the agent falls behind simply holding, and is taken apart
      const lose = ease(span(q, 0.42, 0.6));
      const split = ease(span(q, 0.64, 0.86));
      const room = e.h * 0.62;
      const fall = (u: number) => agent(e, u) + lose * room * 0.13 * ease(span(u, knot, SPLIT));
      const gap = room * 0.105; // between advisors
      const hold = (u: number) => agent(e, u) - lose * room * 0.18 * ease(span(u, knot, SPLIT));
      g.lineJoin = "round";
      if (plate === 0) {
        const low = e.h * 0.6;
        const thick = 1.1;
        const end = clamp(knot + 0.02, 0.05, 1 + BLEED);
        gpu ??= gpu === undefined ? createStrands(L) : null;
        const sheet = gpu?.draw({ ...e, dpr: g.getTransform().a, knot, end, mid: middle(e), low, thick, ink: ink.lo });
        if (sheet) g.drawImage(sheet, -BLEED * e.w, 0, (1 + BLEED * 2) * e.w, e.h);
        else {
          g.strokeStyle = paint(ink.lo);
          g.lineWidth = thick;
          for (const l of L) {
            g.beginPath();
            for (let i = 0; i <= N; i++) {
              const u = lerp(-0.12, 1.12, i / N);
              if (u > end) break;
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
        }
        if (lose < 0.02) return;
        /* what holding the market would have done, and the names of things */
        const small = letters(e);
        g.strokeStyle = paint(ink.lo);
        g.lineWidth = Math.max(2, small * 0.16);
        g.setLineDash([small * 0.5, small * 0.4]);
        g.beginPath();
        for (let i = 0; i <= N; i++) {
          const u = lerp(knot, lerp(knot, 0.94, lose), i / N);
          if (i) g.lineTo(u * e.w, hold(u));
          else g.moveTo(u * e.w, hold(u));
        }
        g.stroke();
        g.setLineDash([]);
        return;
      }
      g.strokeStyle = g.fillStyle = paint(ink.hot);
      const size = Math.min(e.w, e.h);
      g.lineCap = "round";
      const from = knot - 0.04;
      const to = 0.93;
      if (from > to) return;
      g.lineWidth = size * lerp(0.028, 0.013, split);
      for (let a = 0; a < (split > 0 ? 4 : 1); a++) {
        const off = split * (a - 1.5) * gap;
        const y = (u: number) => fall(u) + off * ease(span(u, SPLIT, SPLIT + 0.14));
        g.beginPath();
        for (let i = 0; i <= N; i++) {
          const u = lerp(from, to, i / N);
          if (i) g.lineTo(u * e.w, y(u));
          else g.moveTo(u * e.w, y(u));
        }
        g.stroke();
        dot(g, to * e.w, y(to), size * lerp(0.045, 0.02, split));
      }
      if (lose < 0.02) return;
      /* the names, with the paper showing round them where they cross a line */
      const small = letters(e);
      g.font = `700 ${small}px Archivo`;
      g.textAlign = "right";
      g.strokeStyle = paint(ink.hi);
      g.fillStyle = paint(ink.lo);
      g.lineWidth = small * 0.42;
      const say = (text: string, x: number, y: number, a: number) => {
        g.globalAlpha = a;
        g.strokeText(text, x, y);
        g.fillText(text, x, y);
      };
      say("just holding", 0.94 * e.w, hold(0.94) - small * 0.9, lose);
      say("one agent", 0.94 * e.w, fall(0.94) + small * 3.1, lose * (1 - split));
      ADVISORS.forEach((n, i) => say(n, 0.915 * e.w - small * 0.4, fall(0.9) + (i - 1.5) * gap - small * 0.72, split));
      g.globalAlpha = 1;
      g.textAlign = "left";
    },
  };
}

/* ------------------------- 3. Delta Motors: 49 questions and 6 trick ones */
type Bubble = { x: number; y: number; w: number; h: number; trick: boolean; wrong: boolean; at: number; lit: number; done: number; o: number };
export function headlightArt(): Art {
  const r = rng(31);
  // One of the 49 was answered wrongly. All six trick questions were turned down.
  const B: Bubble[] = Array.from({ length: 55 }, (_, i) => ({ x: 0, y: 0, w: 0, h: 0, trick: i % 9 === 4, wrong: i === 37, at: 0, lit: 0, done: 0, o: r() * TAU }));
  let sig = "";
  let area = { x: 0, y: 0, w: 1, h: 1 };
  let car = { x: 0, y: 0, u: 1 };
  let aim = { x: 0, y: 0 };
  const plan = (e: Env) => {
    area = { x: e.w * 0.04, y: e.h * 0.09, w: e.w * 0.92, h: e.h * 0.58 };
    car = { x: e.w * 0.5, y: e.h * 0.9, u: Math.min(e.w * 0.22, e.h * 0.2) };
    aim = { x: car.x, y: area.y };
    const size = Math.sqrt((area.w * area.h) / 55) * 0.42;
    const seat = rng(7);
    const put: Bubble[] = [];
    // each one goes where it is furthest from the others
    for (const b of [...B].sort((a, z) => +z.trick - +a.trick)) {
      b.h = size;
      b.w = size * (b.trick ? 2.7 : 1.25);
      let best = -1;
      for (let k = 0; k < 260; k++) {
        const x = area.x + b.w / 2 + seat() * (area.w - b.w);
        const y = area.y + b.h / 2 + seat() * (area.h - b.h);
        let near = 9;
        for (const o of put) near = Math.min(near, Math.max(Math.abs(o.x - x) / ((o.w + b.w) / 2), Math.abs(o.y - y) / ((o.h + b.h) / 2)));
        if (near > best) {
          best = near;
          b.x = x;
          b.y = y;
        }
      }
      put.push(b);
    }
    [...B].sort((a, z) => a.x - z.x).forEach((b, i) => (b.at = 0.1 + (i / 55) * 0.72));
  };
  const lamp = (side: number) => ({ x: car.x + side * car.u * 0.72, y: car.y - car.u * 0.16 });
  const SPREAD = 0.15;
  return {
    plates: 2,
    step(e) {
      const now = `${e.w | 0},${e.h | 0}`;
      if (now !== sig) {
        sig = now;
        plan(e);
      }
      const goal = e.live ? { x: e.mx, y: Math.min(e.my, car.y - car.u) } : { x: area.x + area.w * (0.5 + 0.42 * Math.sin(e.t * 0.6)), y: area.y + area.h * (0.35 + 0.2 * Math.sin(e.t * 0.9)) };
      const k = e.still ? 1 : damp(8, e.dt);
      aim = { x: lerp(aim.x, goal.x, k), y: lerp(aim.y, goal.y, k) };
      for (const b of B) {
        const inBeam = [-1, 1].some((s) => {
          const l = lamp(s);
          const d = Math.atan2(b.y - l.y, b.x - l.x) - Math.atan2(aim.y - l.y, aim.x - l.x);
          return Math.abs(Math.atan2(Math.sin(d), Math.cos(d))) < SPREAD;
        });
        const said = e.still || e.p > b.at;
        b.lit = lerp(b.lit, inBeam ? 1 : 0, e.still ? 1 : damp(10, e.dt));
        b.done = lerp(b.done, said ? 1 : 0, e.still ? 1 : damp(9, e.dt));
      }
    },
    draw(g, plate, e) {
      const u = car.u;
      if (plate === 0) {
        /* the beams */
        for (const s of [-1, 1]) {
          const l = lamp(s);
          const a = Math.atan2(aim.y - l.y, aim.x - l.x);
          const far = Math.hypot(e.w, e.h);
          const glow = g.createRadialGradient(l.x, l.y, 0, l.x, l.y, Math.min(far, e.h * 1.05));
          glow.addColorStop(0, paint(ink.hi, 0.5));
          glow.addColorStop(1, paint(ink.hi, 0));
          g.fillStyle = glow;
          g.beginPath();
          g.moveTo(l.x, l.y);
          g.lineTo(l.x + Math.cos(a - SPREAD) * far, l.y + Math.sin(a - SPREAD) * far);
          g.lineTo(l.x + Math.cos(a + SPREAD) * far, l.y + Math.sin(a + SPREAD) * far);
          g.fill();
        }
        /* the car, from the front */
        const { x, y } = car;
        g.fillStyle = paint(ink.hot);
        g.beginPath();
        g.moveTo(x - u * 0.62, y - u * 0.4);
        g.quadraticCurveTo(x - u * 0.52, y - u * 0.98, x - u * 0.34, y - u * 1.0);
        g.lineTo(x + u * 0.34, y - u * 1.0);
        g.quadraticCurveTo(x + u * 0.52, y - u * 0.98, x + u * 0.62, y - u * 0.4);
        g.fill();
        g.beginPath();
        g.roundRect(x - u, y - u * 0.46, u * 2, u * 0.66, [u * 0.26, u * 0.26, u * 0.1, u * 0.1]);
        g.fill();
        g.fillRect(x - u * 0.9, y + u * 0.1, u * 0.34, u * 0.3);
        g.fillRect(x + u * 0.56, y + u * 0.1, u * 0.34, u * 0.3);
        return;
      }
      const { x, y } = car;
      g.fillStyle = paint(ink.lo);
      g.beginPath();
      g.moveTo(x - u * 0.5, y - u * 0.47);
      g.quadraticCurveTo(x - u * 0.42, y - u * 0.88, x - u * 0.3, y - u * 0.9);
      g.lineTo(x + u * 0.3, y - u * 0.9);
      g.quadraticCurveTo(x + u * 0.42, y - u * 0.88, x + u * 0.5, y - u * 0.47);
      g.fill();
      for (let i = 0; i < 3; i++) g.fillRect(x - u * 0.38, y - u * (0.26 - i * 0.12), u * 0.76, u * 0.055);
      g.fillStyle = paint(ink.hi);
      for (const s of [-1, 1]) dot(g, lamp(s).x, lamp(s).y, u * 0.17);

      g.textAlign = "center";
      g.textBaseline = "middle";
      for (const b of B) {
        const bob = Math.sin(e.t * 1.1 + b.o) * b.h * 0.07;
        const on = Math.max(b.done, b.lit * 0.75);
        const { w, h } = b;
        g.save();
        g.translate(b.x, b.y + bob);
        const grow = 1 + b.lit * 0.16;
        g.scale(grow, grow);
        const fill = b.wrong ? ink.hot : b.trick ? ink.paper : ink.hi;
        g.beginPath();
        g.roundRect(-w / 2, -h / 2, w, h, h * 0.34);
        g.moveTo(-w * 0.2, h * 0.46);
        g.lineTo(-w / 2 + h * 0.06, h * 0.78);
        g.lineTo(-w / 2 + h * 0.62, h * 0.46);
        g.fillStyle = paint(ink.lo);
        g.fill();
        if (on > 0.02) {
          g.fillStyle = paint(fill, on);
          g.fill();
        }
        g.beginPath();
        g.roundRect(-w / 2, -h / 2, w, h, h * 0.34);
        g.strokeStyle = paint(fill, 0.5 + 0.5 * on);
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = g.strokeStyle = paint(b.done > 0.5 || b.lit > 0.5 ? ink.lo : fill, b.done > 0.5 || b.lit > 0.5 ? 1 : 0.75);
        if (b.done < 0.5) {
          g.font = `800 ${h * 0.58}px Archivo`;
          g.fillText("?", 0, h * 0.04);
        } else if (b.trick) {
          g.font = `700 ${h * 0.4}px Archivo`;
          g.fillText("not fooled", 0, h * 0.03);
        } else {
          g.lineWidth = h * 0.13;
          g.lineCap = g.lineJoin = "round";
          g.beginPath();
          if (b.wrong) {
            g.strokeStyle = paint(ink.paper);
            for (const s of [-1, 1]) {
              g.moveTo(-h * 0.16, -s * h * 0.16);
              g.lineTo(h * 0.16, s * h * 0.16);
            }
          } else {
            g.moveTo(-h * 0.22, h * 0.02);
            g.lineTo(-h * 0.05, h * 0.19);
            g.lineTo(h * 0.24, -h * 0.17);
          }
          g.stroke();
        }
        g.restore();
      }
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
    },
  };
}

/* ------------------------------- 4. PATHS: a camera over laneless traffic */
const KINDS = [
  { name: "bus", l: 128, w: 40, v: 74 },
  { name: "car", l: 66, w: 32, v: 118 },
  { name: "auto", l: 44, w: 28, v: 96 },
  { name: "bike", l: 32, w: 12, v: 142 },
];
export function trafficArt(): Art {
  const r = rng(5);
  const V = Array.from({ length: 46 }, (_, i) => {
    // two bikes ride against everybody else
    const against = i === 7 || i === 30;
    const kind = KINDS[against ? 3 : [0, 1, 1, 2, 2, 3, 3, 1][i % 8]];
    return { kind, against, px: ((i * 0.618) % 1) * 1.1 - 0.05, py: (i + 0.5) / 46, home: 0, vy: 0, v: kind.v * (0.8 + r() * 0.4) * (against ? -0.62 : 1), light: r() > 0.5, a: 0, now: 1, see: 0 };
  });
  let sig = "";
  let on = V; // fewer of them on a small sheet
  let view = { x: 0, y: 0, w: 1, h: 1 };
  const band = (e: Env) => [e.h * 0.13, e.h * 0.9];
  const scale = (e: Env) => clamp(e.w / 900, 0.6, 1.35);
  /** Moves any two that touch apart, sideways first: nobody here brakes if they can squeeze by. */
  const part = (k: number, top: number, low: number) => {
    for (let i = 0; i < on.length; i++)
      for (let j = i + 1; j < on.length; j++) {
        const [a, b] = [on[i], on[j]];
        const ox = ((a.kind.l + b.kind.l) / 2 + 12) * k - Math.abs(a.px - b.px);
        const oy = ((a.kind.w + b.kind.w) / 2 + 9) * k - Math.abs(a.py - b.py);
        if (ox <= 0 || oy <= 0) continue;
        const s = Math.sign(a.py - b.py || a.home - b.home || 1) * oy * 0.25;
        // the bus moves least
        const share = b.kind.w / (a.kind.w + b.kind.w);
        a.py = clamp(a.py + s * 2 * share, top, low);
        b.py = clamp(b.py - s * 2 * (1 - share), top, low);
        const back = a.px < b.px ? a : b;
        if (ox < 30 * k) back.px -= ox * 0.12;
      }
  };
  const inView = (c: (typeof V)[number]) => Math.abs(c.px - view.x) < view.w / 2 && Math.abs(c.py - view.y) < view.h / 2;
  return {
    plates: 3,
    step(e) {
      const [top, low] = band(e);
      const k = scale(e);
      const now = `${e.w | 0},${e.h | 0}`;
      if (now !== sig) {
        if (!sig) {
          if (e.w < 700) on = V.slice(0, 30);
          for (const c of on) {
            c.px *= e.w;
            c.py = c.home = lerp(top, low, ((c.py * 46) / on.length + c.v * 0.013) % 1);
          }
          for (let i = 0; i < 80; i++) part(k, top, low);
          for (const c of on) c.home = c.py;
        }
        sig = now;
      }
      view.w = e.w * 0.5;
      view.h = (low - top) * 0.5;
      const follow = e.still ? 1 : damp(7, e.dt);
      view = { ...view, x: lerp(view.x || e.w / 2, clamp(e.mx, view.w / 2 + 14, e.w - view.w / 2 - 14), follow), y: lerp(view.y || e.h * 0.35, clamp(e.my, top + view.h / 2 - 16, low - view.h / 2 + 16), follow) };
      if (!e.still) {
        for (const c of on) {
          const dir = Math.sign(c.v);
          let ay = (c.home - c.py) * 0.35;
          let slow = 1;
          for (const o of on) {
            if (o === c) continue;
            const ahead = (o.px - c.px) * dir;
            const side = o.py - c.py;
            const wide = ((o.kind.w + c.kind.w) / 2 + 12) * k;
            const long = ((o.kind.l + c.kind.l) / 2) * k;
            if (ahead < 0 || ahead > long + 90 * k || Math.abs(side) > wide) continue;
            // steer round the slower one in front
            const near = 1 - clamp((ahead - long) / (90 * k));
            ay -= Math.sign(side || c.home - o.home || 1) * near * 210 * k;
            if (o.v * dir < c.v * dir) slow = Math.min(slow, lerp(1, Math.max(0.2, (o.v * dir) / Math.abs(c.v)), near));
          }
          c.now = lerp(c.now, slow, damp(5, e.dt));
          c.vy = clamp((c.vy + ay * e.dt) * Math.exp(-2.2 * e.dt), -70 * k, 70 * k);
          c.py = clamp(c.py + c.vy * e.dt, top, low);
          c.px += c.v * k * c.now * e.dt;
          const L = c.kind.l * k;
          if (dir > 0 ? c.px > e.w + L : c.px < -L) {
            c.px = dir > 0 ? -L - r() * 60 : e.w + L + r() * 60;
            c.py = c.home = lerp(top, low, r());
          }
        }
        for (let i = 0; i < 3; i++) part(k, top, low);
      }
      for (const c of on) {
        c.a = lerp(c.a, clamp(Math.atan2(c.vy, Math.abs(c.v) * k) * 0.8, -0.3, 0.3), damp(8, e.dt)) || 0;
        c.see = lerp(c.see, inView(c) || e.still ? 1 : 0, e.still ? 1 : damp(12, e.dt));
      }
    },
    draw(g, plate, e) {
      const k = scale(e);
      if (plate < 2) {
        for (const c of on) {
          if (c.light !== (plate === 1)) continue;
          const L = c.kind.l * k;
          const W = c.kind.w * k;
          g.save();
          g.translate(c.px, c.py);
          g.rotate(c.v > 0 ? c.a : Math.PI - c.a);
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
        return;
      }
      /* what the camera makes of it: a box, a name, and where each one is heading */
      const small = clamp(e.w / 60, 11, 18);
      g.font = `700 ${small}px Archivo`;
      let [seen, against] = [0, 0];
      for (const c of on) {
        if (inView(c)) {
          seen++;
          if (c.against) against++;
        }
        if (c.see < 0.04) continue;
        const L = c.kind.l * k;
        const W = c.kind.w * k;
        g.strokeStyle = g.fillStyle = paint(c.against ? ink.hi : ink.paper, c.see);
        g.lineWidth = c.against ? 3.5 : 1.75;
        const grow = (c.against ? 9 : 6) + (1 - c.see) * 16;
        g.strokeRect(c.px - L / 2 - grow, c.py - W / 2 - grow, L + grow * 2, W + grow * 2);
        for (let i = 1; i <= 7; i++) {
          const s = i * 0.17;
          dot(g, c.px + Math.sign(c.v) * (L / 2 + grow) + c.v * k * c.now * s, c.py + c.vy * s, (3.1 - i * 0.3) * Math.min(1, k));
        }
        const name = c.against ? "wrong way" : c.kind.name;
        const [tx, ty] = [c.px - L / 2 - grow, c.py - W / 2 - grow - 5];
        if (c.against) {
          const w = g.measureText(name).width;
          g.fillRect(tx - 1.75, ty - small - 1, w + 12, small + 7);
          g.fillStyle = paint(ink.lo, c.see);
          g.fillText(name, tx + 4, ty);
        } else g.fillText(name, tx, ty);
      }
      /* the frame */
      if (e.still) return;
      const { x, y, w, h } = view;
      const [l, t] = [x - w / 2, y - h / 2];
      const c = Math.min(w, h) * 0.13;
      g.strokeStyle = g.fillStyle = paint(ink.paper);
      g.lineWidth = 4;
      g.beginPath();
      for (const [cx, cy, sx, sy] of [[l, t, 1, 1], [l + w, t, -1, 1], [l, t + h, 1, -1], [l + w, t + h, -1, -1]]) {
        g.moveTo(cx + sx * c, cy);
        g.lineTo(cx, cy);
        g.lineTo(cx, cy + sy * c);
      }
      g.stroke();
      const says = `${seen} in view${against ? `, ${against} the wrong way` : ""}`;
      g.font = `700 ${small * 1.25}px Archivo`;
      const wide = g.measureText(says).width + small * 1.2;
      g.fillRect(l + w - wide, t + h + 8, wide, small * 2.1);
      g.fillStyle = paint(ink.mid);
      g.fillText(says, l + w - wide + small * 0.6, t + h + 8 + small * 1.5);
    },
  };
}

/* ------------------- 5. EcoPlay: pick up the litter, get a flower instead */
type Plot = { x: number; y: number; h: number; lean: number; kind: number; size: number; at: number; clean: boolean; gone: number; grow: number; o: number; junk: number; turn: number };
export function gardenArt(plots: number): Art {
  const r = rng(23);
  const bed: Plot[] = Array.from({ length: plots }, (_, i) => {
    const y = Math.pow((i + 0.5) / plots, 0.8); // 0 far away, 1 at the front
    return { x: 0.03 + (((i * 0.618 + r() * 0.05) % 1) * 0.94), y, h: 0.7 + r() * 0.6, lean: (r() - 0.5) * 0.05, kind: Math.floor(r() * 4), size: 0.8 + r() * 0.5, at: 0.3 + r() * 0.58, clean: false, gone: 0, grow: 0, o: r() * TAU, junk: i % 4, turn: (r() - 0.5) * 2.2 };
  });
  const seat = (f: Plot, e: Env) => {
    const near = lerp(0.62, 1.12, f.y);
    const sky = e.h * 0.42;
    return { x: f.x * e.w, y: lerp(sky, e.h - 26, f.y), near };
  };
  const head = (f: Plot, e: Env) => {
    const at = seat(f, e);
    const u = easeOut(clamp(f.grow));
    const bend = Math.sin(e.t * 0.9 + f.o) * 0.007 + clamp((at.x - e.mx) / e.w, -0.04, 0.04) * Math.exp(-Math.pow(((e.mx - at.x) / e.w) * 7, 2));
    return { ...at, u, tx: at.x + (f.lean + bend) * u * e.w, ty: at.y - f.h * e.h * 0.26 * at.near * u };
  };
  /** Something somebody dropped. Drawn round 0,0 at size 1. */
  const junk = (g: G, kind: number, plate: number) => {
    const fill = (c: typeof ink.lo) => ((g.fillStyle = paint(c)), g);
    if (kind === 0) {
      // a can
      if (plate === 1) fill(ink.hot).fillRect(-0.5, -0.86, 1, 1.72);
      if (plate === 0) {
        fill(ink.lo).fillRect(-0.5, -1, 1, 0.2);
        g.fillRect(-0.5, 0.8, 1, 0.2);
      }
      if (plate === 2) fill(ink.hi).fillRect(-0.5, -0.24, 1, 0.42);
    } else if (kind === 1) {
      // a ball of paper
      g.beginPath();
      [0.92, 0.7, 1, 0.76, 0.95, 0.72, 0.9, 0.78].forEach((d, i) => g.lineTo(Math.cos(i * 0.785) * d, Math.sin(i * 0.785) * d));
      g.closePath();
      if (plate === 2) fill(ink.hi).fill();
      if (plate === 0) {
        g.strokeStyle = paint(ink.lo);
        g.lineWidth = 0.14;
        g.stroke();
        g.beginPath();
        g.moveTo(-0.4, -0.3);
        g.lineTo(0.1, 0.05);
        g.lineTo(-0.1, 0.5);
        g.moveTo(0.1, 0.05);
        g.lineTo(0.55, -0.2);
        g.stroke();
      }
    } else if (kind === 2) {
      // a cup and its straw
      if (plate === 1) {
        g.beginPath();
        for (const [x, y] of [[-0.6, -0.55], [0.6, -0.55], [0.42, 1], [-0.42, 1]]) g.lineTo(x, y);
        fill(ink.hot).fill();
      }
      if (plate === 0) {
        fill(ink.lo).fillRect(-0.72, -0.74, 1.44, 0.24);
        g.save();
        g.rotate(0.25);
        g.fillRect(-0.02, -1.5, 0.15, 0.85);
        g.restore();
      }
    } else {
      // a snack wrapper
      g.beginPath();
      for (let i = 0; i <= 6; i++) g.lineTo(-0.72 - (i % 2) * 0.2, -0.6 + i * 0.2);
      for (let i = 6; i >= 0; i--) g.lineTo(0.72 + (i % 2) * 0.2, -0.6 + i * 0.2);
      g.closePath();
      if (plate === 0) fill(ink.lo).fill();
      if (plate === 1) {
        g.fillStyle = paint(ink.hot);
        dot(g, 0, 0, 0.42);
      }
    }
  };
  return {
    plates: 3,
    step(e) {
      const reach = Math.min(e.w, e.h) * 0.085;
      for (const f of bed) {
        const { x, y } = seat(f, e);
        if (!f.clean && (e.still || e.p > f.at || (e.live && Math.hypot(x - e.mx, y - e.my) < reach))) f.clean = true;
        if (f.clean) {
          f.gone = e.still ? 1 : clamp(f.gone + e.dt * 1.7);
          f.grow = e.still ? 1 : clamp(f.grow + (f.gone > 0.35 ? e.dt * 0.85 : 0));
        }
      }
    },
    draw(g, plate, e) {
      const s = Math.min(e.w, e.h);
      for (const f of bed) {
        const { x, y, near, u, tx, ty } = head(f, e);
        if (f.gone < 1) {
          g.save();
          g.translate(x, y - easeOut(f.gone) * s * 0.3);
          g.rotate(f.turn + f.gone * 5 * Math.sign(f.turn) + Math.sin(e.t * 1.3 + f.o) * 0.04);
          const k = s * 0.024 * near * (1 - ease(f.gone));
          g.scale(k, k);
          junk(g, f.junk, plate);
          g.restore();
        }
        if (f.grow <= 0.01) continue;
        const R = f.size * s * 0.042 * near * ease(span(u, 0.45, 1));
        if (plate === 0) {
          g.strokeStyle = g.fillStyle = paint(ink.lo);
          g.lineWidth = s * 0.0055 * near;
          g.beginPath();
          g.moveTo(x, y);
          g.quadraticCurveTo(x, lerp(y, ty, 0.6), tx, ty);
          g.stroke();
          for (const [at, side] of [[0.3, 1], [0.5, -1]]) {
            const l = s * 0.045 * near * span(u, at, at + 0.35);
            const ly = lerp(y, ty, at);
            const lx = lerp(x, tx, at * at);
            g.beginPath();
            g.moveTo(lx, ly);
            g.quadraticCurveTo(lx + side * l * 0.3, ly - l * 0.95, lx + side * l * 1.25, ly - l * 0.75);
            g.quadraticCurveTo(lx + side * l, ly + l * 0.12, lx, ly);
            g.fill();
          }
        } else if (plate === 1) {
          g.fillStyle = paint(f.kind === 3 ? ink.mid : ink.hot);
          if (f.kind === 0) for (let i = 0; i < 6; i++) dot(g, tx + Math.cos((i / 6) * TAU + f.o) * R * 0.72, ty + Math.sin((i / 6) * TAU + f.o) * R * 0.72, R * 0.46);
          else if (f.kind === 1) {
            for (let i = 0; i < 12; i++) {
              const a = (i / 12) * TAU + f.o;
              g.beginPath();
              g.moveTo(tx + Math.cos(a - 0.2) * R * 0.3, ty + Math.sin(a - 0.2) * R * 0.3);
              g.lineTo(tx + Math.cos(a) * R * 1.35, ty + Math.sin(a) * R * 1.35);
              g.lineTo(tx + Math.cos(a + 0.2) * R * 0.3, ty + Math.sin(a + 0.2) * R * 0.3);
              g.fill();
            }
          } else if (f.kind === 2) {
            for (const [dy, k] of [[0.4, 1], [-0.12, 1], [-0.64, 0.5]]) {
              g.beginPath();
              g.arc(tx, ty + dy * R, R * k, Math.PI, TAU);
              g.fill();
            }
          } else dot(g, tx, ty, R);
        } else {
          g.fillStyle = paint(ink.hi);
          if (f.kind !== 2) dot(g, tx, ty, R * (f.kind === 3 ? 0.58 : 0.42));
          else {
            g.beginPath();
            g.arc(tx, ty - R * 0.12, R * 0.75, Math.PI, TAU);
            g.fill();
          }
        }
      }
    },
  };
}

/* ----------------------------------------- 6. Nomly: one window, one guest */
export function hotelArt(): Art {
  const COLS = 11;
  const ROWS = 7;
  const r = rng(77);
  const W = Array.from({ length: COLS * ROWS }, () => ({ at: 0.1 + r() * 1.35, on: false, lit: 0, kind: Math.floor(r() * 4) }));
  let box = { x: 0, y: 0, cw: 1, ch: 1 };
  const place = (e: Env) => {
    const w = Math.min(e.w * 0.8, e.h * 0.95);
    box = { x: (e.w - w) / 2, y: e.h * 0.24, cw: w / COLS, ch: (e.h * 0.8) / ROWS };
  };
  const at = (x: number, y: number) => {
    const cx = Math.floor((x - box.x) / box.cw);
    const cy = Math.floor((y - box.y) / box.ch);
    return cx >= 0 && cx < COLS && cy >= 0 && cy < ROWS ? cy * COLS + cx : -1;
  };
  return {
    plates: 3,
    step(e) {
      place(e);
      for (const k of W) {
        k.on = e.still ? k.at < 0.7 : e.p > k.at;
        k.lit = lerp(k.lit, k.on ? 1 : 0, damp(9, e.dt));
      }
    },
    draw(g, plate, e) {
      const { x, y, cw, ch } = box;
      const w = cw * COLS;
      if (plate === 0) {
        g.fillStyle = paint(ink.mid);
        g.fillRect(x - cw * 0.3, y - ch * 0.35, w + cw * 0.6, e.h);
        g.fillRect(x + cw * 0.6, y - ch * 0.75, w - cw * 1.2, ch * 0.45);
        // the moon's hot twin
        g.fillStyle = paint(ink.hot);
        dot(g, e.w * 0.9, e.h * 0.15, Math.min(e.w, e.h) * 0.06);
        return;
      }
      const hover = e.live ? at(e.mx, e.my) : -1;
      W.forEach((k, i) => {
        const kx = x + (i % COLS) * cw + cw * 0.17;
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

/* ------------------------------------- NOVA: a hundred bars around a voice */
export function voiceArt(): Art {
  const N = 100;
  const r = rng(13);
  const B = Array.from({ length: N }, () => ({ o: r() * TAU, f: 2 + r() * 5, len: 0 }));
  return {
    plates: 2,
    step(e) {
      const [cx, cy] = [e.w / 2, e.h / 2];
      const aim = Math.atan2(e.my - cy, e.mx - cx);
      B.forEach((b, i) => {
        const a = (i / N) * TAU;
        const near = Math.cos(a - aim) * 0.5 + 0.5; // it turns to whoever is talking
        const syllable = Math.max(0, Math.sin(e.t * 2.3) * Math.sin(e.t * 0.9 + 1)) * 0.7 + 0.3;
        const goal = 0.12 + (0.25 + near ** 6) * syllable * (0.55 + 0.45 * Math.sin(e.t * b.f + b.o));
        b.len = lerp(b.len, goal, e.still ? 1 : damp(14, e.dt));
      });
    },
    draw(g, plate, e) {
      const R = Math.min(e.w, e.h) * 0.2;
      g.translate(e.w / 2, e.h / 2);
      if (plate === 0) {
        g.fillStyle = paint(ink.lo);
        return dot(g, 0, 0, R * (0.86 + B[0].len * 0.1));
      }
      g.strokeStyle = paint(ink.hi);
      g.lineCap = "round";
      g.lineWidth = ((R * TAU) / N) * 0.52;
      B.forEach((b, i) => {
        const a = (i / N) * TAU;
        g.beginPath();
        g.moveTo(Math.cos(a) * R * 1.12, Math.sin(a) * R * 1.12);
        g.lineTo(Math.cos(a) * R * (1.16 + b.len * 1.5), Math.sin(a) * R * (1.16 + b.len * 1.5));
        g.stroke();
      });
    },
  };
}

/* ------------------ SA-TJA: every path it could take, and the one it does */
export function fanArt(): Art {
  const PATHS = 13;
  const STEPS = 26;
  const r = rng(19);
  const cars = Array.from({ length: 7 }, (_, i) => ({ x: 0.14 + ((i * 0.618) % 1) * 0.72, y: i / 7, v: 0.03 + r() * 0.03, w: i % 3 === 0 ? 0.15 : 0.11 }));
  let best = 6;
  let shown = 6;
  const at = (k: number, u: number, e: Env) => ({ x: e.w / 2 + ((k - (PATHS - 1) / 2) / ((PATHS - 1) / 2)) * e.w * 0.44 * ease(u), y: e.h * (0.84 - u * 0.8) });
  const size = (c: (typeof cars)[number], e: Env) => {
    const s = Math.min(e.w, e.h);
    return { x: c.x * e.w, y: c.y * e.h * 0.74, w: s * c.w * 0.62, h: s * c.w * 1.15 };
  };
  const hits = (k: number, e: Env) => {
    for (let i = 1; i <= STEPS; i++) {
      const p = at(k, i / STEPS, e);
      for (const c of cars) {
        const b = size(c, e);
        if (Math.abs(p.x - b.x) < b.w * 0.5 + 9 && Math.abs(p.y - b.y) < b.h * 0.5 + 9) return p;
      }
    }
    return null;
  };
  let stop: ({ x: number; y: number } | null)[] = [];
  return {
    plates: 3,
    step(e) {
      for (const c of cars) {
        if (!e.still) c.y += c.v * e.dt;
        if (c.y > 1.02) {
          c.y = -0.12;
          c.x = 0.14 + r() * 0.72;
        }
      }
      stop = Array.from({ length: PATHS }, (_, k) => hits(k, e));
      const want = ((clamp(e.mx / e.w) - 0.5) * 1.1 + 0.5) * (PATHS - 1);
      const free = stop.map((x, k) => ({ k, x })).filter((x) => !x.x);
      if (free.length) best = free.reduce((a, b) => (Math.abs(b.k - want) + Math.abs(b.k - best) * 0.4 < Math.abs(a.k - want) + Math.abs(a.k - best) * 0.4 ? b : a)).k;
      shown = lerp(shown, best, e.still ? 1 : damp(7, e.dt));
    },
    draw(g, plate, e) {
      const s = Math.min(e.w, e.h);
      const trace = (k: number, to: { y: number } | null) => {
        g.beginPath();
        for (let i = 0; i <= STEPS; i++) {
          const p = at(k, i / STEPS, e);
          if (to && p.y < to.y) break;
          g.lineTo(p.x, p.y);
        }
        g.stroke();
      };
      if (plate === 0) {
        g.fillStyle = paint(ink.lo);
        for (const c of cars) {
          const b = size(c, e);
          g.beginPath();
          g.roundRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h, b.w * 0.2);
          g.fill();
          g.fillStyle = paint(ink.paper);
          g.fillRect(b.x - b.w * 0.36, b.y - b.h * 0.26, b.w * 0.72, b.h * 0.13);
          g.fillStyle = paint(ink.lo);
        }
        return;
      }
      g.lineCap = g.lineJoin = "round";
      if (plate === 1) {
        g.strokeStyle = paint(ink.hot);
        g.lineWidth = s * 0.006;
        stop.forEach((x, k) => trace(k, x));
        g.lineWidth = s * 0.011;
        for (const x of stop) {
          if (!x) continue;
          for (const d of [-1, 1]) {
            g.beginPath();
            g.moveTo(x.x - s * 0.018, x.y - d * s * 0.018);
            g.lineTo(x.x + s * 0.018, x.y + d * s * 0.018);
            g.stroke();
          }
        }
        return;
      }
      g.strokeStyle = paint(ink.lo);
      g.lineWidth = s * 0.026;
      trace(shown, null);
      const [x, y, w, h] = [e.w / 2, e.h * 0.87, s * 0.095, s * 0.17];
      g.fillStyle = paint(ink.hot);
      g.beginPath();
      g.roundRect(x - w / 2, y - h / 2, w, h, w * 0.24);
      g.fill();
      g.fillStyle = paint(ink.lo);
      g.fillRect(x - w * 0.36, y - h * 0.22, w * 0.72, h * 0.15);
    },
  };
}

/* ---------------------- PII Guard: what was said, and the little that got out */
export function guardArt(): Art {
  const N = 600;
  const OUT = 6; // one in a hundred
  const r = rng(29);
  const D = Array.from({ length: N }, (_, i) => ({ out: i % 100 === 57, a: i * 2.399963, d: Math.sqrt((i + 0.5) / N), far: r() * TAU }));
  return {
    plates: 2,
    draw(g, plate, e) {
      const R = Math.min(e.w, e.h) * 0.4;
      const sun = R * 0.36;
      const [cx, cy] = [e.w / 2, e.h * 0.51];
      if (plate === 0) {
        g.strokeStyle = paint(ink.hot);
        g.lineWidth = R * 0.03;
        g.beginPath();
        g.arc(cx, cy, R, 0, TAU);
        g.stroke();
      } else {
        g.fillStyle = paint(ink.hi);
        dot(g, cx, cy, sun);
      }
      const size = R * 0.017;
      const reach = R * 0.4;
      let n = 0;
      D.forEach((p, i) => {
        if (p.out !== (plate === 1)) return;
        const u = e.still ? 1 : clamp((e.p * 1.15 - (i / N) * 0.9) / 0.14);
        if (u <= 0) return;
        const a = p.out ? (n++ / OUT) * TAU + p.far * 0.12 : p.a;
        const goal = p.out ? R * 1.2 : lerp(sun * 1.16, R * 0.95, p.d);
        const d = lerp(0, goal, easeOut(u));
        let [x, y] = [cx + Math.cos(a) * d, cy + Math.sin(a) * d];
        const [dx, dy] = [x - e.mx, y - e.my];
        const off = Math.hypot(dx, dy);
        if (e.live && off < reach) {
          const push = ((1 - off / reach) ** 2 * reach * 0.5) / (off || 1);
          x += dx * push;
          y += dy * push;
        }
        g.fillStyle = paint(p.out ? ink.hi : ink.mid);
        dot(g, x, y, size * (p.out ? 1.9 : 1));
      });
    },
  };
}

/* ---------------------------------------- Redactly: a page being blacked out */
export function pageArt(): Art {
  const r = rng(37);
  const ROWS = 13;
  const words: { row: number; x: number; w: number; secret: number }[] = [];
  let k = 0;
  for (let row = 0; row < ROWS; row++) {
    let x = 0;
    while (x < 0.94) {
      const w = Math.min(0.05 + r() * 0.13, 1 - x);
      const secret = w > 0.09 && r() < 0.3;
      words.push({ row, x, w, secret: secret ? ++k : 0 });
      x += w + 0.022;
      if (row % 5 === 4 && x > 0.6) break; // the end of a paragraph
    }
  }
  return {
    plates: 2,
    draw(g, plate, e) {
      const W = Math.min(e.w * 0.8, e.h * 0.82);
      const x0 = (e.w - W) / 2;
      const top = e.h * 0.15;
      const line = (e.h * 0.76) / ROWS;
      const tall = line * 0.62;
      for (const p of words) {
        const [x, y, w] = [x0 + p.x * W, top + p.row * line, p.w * W];
        const u = !p.secret ? 0 : e.still ? 1 : ease(clamp((e.p * 1.2 - (p.secret / k) * 0.95) / 0.12));
        if (plate === 0) {
          g.fillStyle = paint(p.secret ? ink.hot : ink.lo, p.secret ? 1 : 0.86);
          if (u < 1) g.fillRect(x, y + tall * 0.28, w, tall * 0.44);
        } else if (u > 0) {
          g.fillStyle = paint(ink.lo);
          g.fillRect(x - 3, y, (w + 6) * u, tall);
        }
      }
    },
  };
}

/* ------------------------------------------------ Dino: the robot, in one piece */
/** It only comes apart on /projects. Here it rolls about and looks at you. */
export function robotArt(): Art {
  const box = (g: G, x: number, y: number, w: number, h: number, r: number) => {
    g.beginPath();
    g.roundRect(x - w / 2, y - h / 2, w, h, r);
    g.fill();
  };
  const look = [0, 0];
  return {
    plates: 2,
    step(e) {
      const k = e.still ? 1 : damp(6, e.dt);
      look[0] = lerp(look[0], e.still ? 0 : clamp((e.mx - e.w / 2) / (e.w * 0.4), -1, 1), k);
      look[1] = lerp(look[1], e.still ? 0 : clamp((e.my - e.h * 0.4) / (e.h * 0.4), -1, 1), k);
    },
    draw(g, plate, e) {
      const size = Math.min((e.h * 0.74) / 13.4, e.w / 11.5);
      const roll = e.still ? 0 : Math.sin(e.t * 0.9) * 0.9;
      const tilt = e.still ? 0 : Math.cos(e.t * 0.9) * -0.035;
      g.translate(e.w / 2 + roll * size, e.h * 0.52);
      g.scale(size, size);
      if (plate === 0) {
        g.fillStyle = paint(ink.hot);
        for (const x of [-1.55, 1.55]) {
          // wheels, turning as far as they have rolled
          g.save();
          g.translate(x, 5.75);
          g.rotate(roll / 0.95);
          dot(g, 0, 0, 0.95);
          g.fillStyle = paint(ink.lo);
          for (let k = 0; k < 3; k++) dot(g, Math.cos((k * TAU) / 3) * 0.5, Math.sin((k * TAU) / 3) * 0.5, 0.17);
          g.fillStyle = paint(ink.hot);
          g.restore();
        }
        box(g, 0, 0.95, 2.4, 0.9, 0.12); // neck
      } else {
        g.fillStyle = paint(ink.hi);
        for (const x of [-1.55, 1.55]) box(g, x, 4.45, 1, 1.5, 0.35);
        box(g, 0, 2.75, 5.4, 2.9, 0.9);
        g.fillStyle = paint(ink.lo);
        for (const x of [-0.85, 0, 0.85]) dot(g, x, 2.75, 0.22); // speaker
      }
      g.translate(0, 0.9);
      g.rotate(tilt + look[0] * 0.03);
      if (plate === 0) {
        for (const x of [-1.5, 0, 1.5]) box(g, x, -6.55, 1.15, 0.6, 0.28); // touch ridges
        return;
      }
      g.fillStyle = paint(ink.hi);
      box(g, 0, -3.3, 8.2, 5.9, 1.35);
      g.fillStyle = paint(ink.lo);
      box(g, 0, -3.3, 7, 4.6, 0.85);
      g.fillStyle = paint(ink.hi);
      const shut = !e.still && e.t % 3.9 > 3.76 ? 0.12 : 1;
      for (const x of [-1.4, 1.4]) box(g, x + look[0] * 0.7, -3.3 + look[1] * 0.55, 1.45, 1.65 * shut, Math.min(0.46, 0.8 * shut));
    },
  };
}
