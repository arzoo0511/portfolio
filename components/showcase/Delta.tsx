"use client";

// Delta Motors is a car brand, so its test results are a road. A 120B cloud model sets
// off in front, a small offline one draws level by the last of the 49 questions. Then
// six trick questions, painted like tunnels on a wall. It brakes, and down they go.

import { useEffect, useRef, useState } from "react";
import { Megaphone } from "lucide-react";
import { delta } from "@/lib/showcase";
import { clamp, damp, ease, lerp, span, useStage } from "./stage";
import css from "./showcase.module.css";

const INK = "#16240a";
const PAPER = "#d8f34e";
const HOT = "#ff4f2e";
const WHITE = "#fffef2";
const ROAD = "#24351a";
const QS = 49;
const TRAPS = 6;
const RACE = [0.03, 0.48];
const TIE = 0.5;
const TRIAL = [0.68, 0.99];
const FACE = `Unbounded, "Arial Black", sans-serif`;

function round(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[], fill: string) {
  g.fillStyle = fill;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function wheel(g: CanvasRenderingContext2D, x: number, y: number, r: number, turn: number) {
  g.fillStyle = INK;
  g.beginPath();
  g.arc(x, y, r, 0, 7);
  g.fill();
  g.fillStyle = WHITE;
  g.beginPath();
  g.arc(x, y, r * 0.5, 0, 7);
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = r * 0.16;
  for (let i = 0; i < 3; i++) {
    const a = turn + (i * Math.PI) / 3;
    g.beginPath();
    g.moveTo(x - Math.cos(a) * r * 0.5, y - Math.sin(a) * r * 0.5);
    g.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5);
    g.stroke();
  }
}

/** The little one. `x` is its nose, `y` the road under it, `u` its length. */
function hatchback(g: CanvasRenderingContext2D, x: number, y: number, u: number, turn: number, dip: number, brake: number) {
  g.save();
  g.translate(x - u, y);
  g.rotate(dip * 0.05);
  const r = u * 0.115;
  // cabin, then body
  g.fillStyle = HOT;
  g.beginPath();
  g.moveTo(u * 0.06, -u * 0.27);
  g.quadraticCurveTo(u * 0.1, -u * 0.5, u * 0.27, -u * 0.51);
  g.lineTo(u * 0.52, -u * 0.51);
  g.quadraticCurveTo(u * 0.62, -u * 0.5, u * 0.74, -u * 0.28);
  g.closePath();
  g.fill();
  round(g, 0, -u * 0.31, u, u * 0.23, [u * 0.07, u * 0.11, u * 0.05, u * 0.05], HOT);
  g.fillStyle = INK;
  g.beginPath();
  g.moveTo(u * 0.15, -u * 0.3);
  g.quadraticCurveTo(u * 0.17, -u * 0.44, u * 0.28, -u * 0.45);
  g.lineTo(u * 0.36, -u * 0.45);
  g.lineTo(u * 0.36, -u * 0.3);
  g.closePath();
  g.fill();
  g.beginPath();
  g.moveTo(u * 0.4, -u * 0.45);
  g.lineTo(u * 0.51, -u * 0.45);
  g.quadraticCurveTo(u * 0.58, -u * 0.44, u * 0.66, -u * 0.3);
  g.lineTo(u * 0.4, -u * 0.3);
  g.closePath();
  g.fill();
  round(g, u * 0.92, -u * 0.25, u * 0.06, u * 0.065, u * 0.03, "#fff7b0");
  round(g, 0, -u * 0.26, u * 0.045, u * 0.075, u * 0.02, brake > 0.1 ? "#ffffff" : "#8c1a08");
  g.fillStyle = WHITE;
  g.font = `800 ${u * 0.105}px ${FACE}`;
  g.textAlign = "center";
  g.textBaseline = "alphabetic";
  g.fillText("E4B", u * 0.5, -u * 0.15);
  g.restore();
  wheel(g, x - u * 0.78, y - r, r, turn);
  wheel(g, x - u * 0.2, y - r, r, turn);
}

/** The big one: a lorry with the model's size painted down its side. */
function lorry(g: CanvasRenderingContext2D, x: number, y: number, u: number, tall: number, turn: number, dip: number) {
  g.save();
  g.translate(x - u, y);
  g.rotate(dip * 0.012);
  const r = Math.min(u * 0.05, tall * 0.13);
  const cab = Math.min(u * 0.19, tall * 0.78);
  round(g, 0, -r * 2.1, u - cab * 0.4, r * 0.9, r * 0.2, INK);
  round(g, 0, -tall, u - cab * 1.06, tall - r * 1.7, r * 0.4, WHITE);
  round(g, u - cab, -tall * 0.86, cab, tall * 0.86 - r * 0.9, [cab * 0.18, cab * 0.42, cab * 0.1, cab * 0.08], INK);
  round(g, u - cab * 0.62, -tall * 0.76, cab * 0.5, tall * 0.28, [cab * 0.04, cab * 0.3, cab * 0.04, cab * 0.04], PAPER);
  round(g, u - cab * 0.12, -tall * 0.27, cab * 0.12, tall * 0.1, cab * 0.04, "#fff7b0");
  const room = u - cab * 1.06;
  g.fillStyle = INK;
  g.textAlign = "center";
  g.textBaseline = "middle";
  const size = Math.min((tall - r * 1.7) * 0.62, room * 0.29);
  g.font = `800 ${size}px ${FACE}`;
  g.fillText("120B", room / 2, -tall + (tall - r * 1.7) * 0.46);
  g.font = `600 ${size * 0.19}px ${FACE}`;
  g.fillText("in the cloud", room / 2, -tall + (tall - r * 1.7) * 0.86);
  g.restore();
  for (const at of [0.08, 0.2, 0.62, 0.9]) wheel(g, x - u + u * at, y - r, r, turn);
}

export default function Delta() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const q = useRef({ beat: 0, was: 0, speed: 0, dip: 0, vd: 0, hop: [0, 0], vh: [0, 0], fall: new Float32Array(TRAPS), vf: new Float32Array(TRAPS) });
  const horn = useRef<AudioContext | null>(null);

  useEffect(() => () => void horn.current?.close(), []);

  const honk = () => {
    const s = q.current;
    s.vh[0] -= 420;
    s.vh[1] -= 260;
    try {
      const a = (horn.current ??= new AudioContext());
      void a.resume();
      const at = a.currentTime;
      for (const [f, start] of [[440, 0], [554, 0], [440, 0.16], [554, 0.16]]) {
        const o = a.createOscillator();
        const v = a.createGain();
        o.type = "square";
        o.frequency.value = f;
        v.gain.setValueAtTime(0.0001, at + start);
        v.gain.exponentialRampToValueAtTime(0.022, at + start + 0.01);
        v.gain.setValueAtTime(0.022, at + start + 0.09);
        v.gain.exponentialRampToValueAtTime(0.0001, at + start + 0.13);
        o.connect(v).connect(a.destination);
        o.start(at + start);
        o.stop(at + start + 0.15);
      }
    } catch {
      // No sound, still a hop.
    }
  };

  useStage(
    root,
    ({ p, dt, w, reduced }) => {
      const s = q.current;
      const el = canvas.current;
      const g = el?.getContext("2d");
      const box = slot.current;
      if (!el || !g || !box) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const H = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(H * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(H * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, H);

      const now = p < TIE ? 0 : p < TRIAL[0] ? 1 : 2;
      if (now !== s.beat) {
        s.beat = now;
        setBeat(now);
      }

      /* where we are: 49 questions, a pause at the line, up to the walls, then over them */
      const race = ease(span(p, RACE[0], RACE[1]));
      const trial = span(p, TRIAL[0], TRIAL[1]);
      const finish = QS + 1.2;
      const wallAt = QS + 5.4;
      const pos = race * finish + ease(clamp(trial / 0.28)) * (wallAt - finish) + ease(clamp((trial - 0.8) / 0.2)) * 7;

      const v = dt > 0 ? (pos - s.was) / dt : 0;
      s.was = pos;
      const old = s.speed;
      s.speed = lerp(s.speed, clamp(v, -60, 60), damp(8, dt));
      s.vd += ((old - s.speed) * 90 - s.dip * 160 - s.vd * 13) * dt;
      s.dip = clamp(s.dip + s.vd * dt, -1.2, 1.2);
      for (let i = 0; i < 2; i++) {
        s.vh[i] += 1500 * dt;
        s.hop[i] = Math.min(0, s.hop[i] + s.vh[i] * dt);
        if (s.hop[i] === 0) s.vh[i] = s.vh[i] > 160 ? -s.vh[i] * 0.3 : 0;
      }

      /* the stage: two lanes in whatever height the words leave */
      const top = box.offsetTop;
      const tallest = box.clientHeight;
      const roadH = clamp(tallest * 0.2, 54, 120);
      const near = top + tallest - (w < 768 ? roadH * 0.5 : Math.max(roadH * 0.5, 80)); // the small car's wheels
      const far = near - roadH * 0.52; // the lorry's
      const u = clamp(Math.min(w * (w < 768 ? 0.32 : 0.2), tallest * 0.46), 96, 250);
      const step = clamp(w * 0.105, 74, 150); // pixels per question
      // On a phone the car drops back for the walls, so there is room to see them.
      const nose = w < 768 ? w * lerp(0.74, 0.38, ease(clamp(trial / 0.28))) : w * 0.52;
      const truckTall = Math.min(tallest - roadH - 6, u * 1.45, (w < 768 ? w * 0.74 : nose) / 2);
      const truck = Math.min(truckTall * 2.7, (w < 768 ? w * 0.74 : nose) - 12);
      const X = (at: number) => nose + (at - pos) * step;
      const turn = (pos * step) / (u * 0.115);

      /* the showroom sign, a long way back */
      g.fillStyle = "rgba(22,36,10,0.09)";
      g.textAlign = "left";
      g.textBaseline = "alphabetic";
      g.font = `800 ${tallest * 0.62}px ${FACE}`;
      const sign = "DELTA MOTORS  ";
      const run = g.measureText(sign).width;
      for (let x = -((pos * step * 0.35) % run); x < w; x += run) g.fillText(sign, x, far - roadH * 0.42);

      g.fillStyle = ROAD;
      g.fillRect(0, far - roadH * 0.3, w, H);
      g.fillStyle = PAPER;
      const dash = step * 0.5;
      for (let x = -((pos * step) % (dash * 2)) - dash * 2; x < w; x += dash * 2) g.fillRect(x, (near + far) / 2 + roadH * 0.03, dash, 4);

      /* finish line */
      const line = X(QS + 0.6);
      if (line > -80 && line < w + 80) {
        const c = roadH * 0.13;
        for (let a = 0; a < 3; a++)
          for (let y = far - roadH * 0.3, b = 0; y < H; y += c, b++) {
            g.fillStyle = (a + b) % 2 ? WHITE : INK;
            g.fillRect(line + a * c, y, c, c);
          }
      }

      /* the lorry leads, is caught at the line, and stays there */
      const parked = Math.max(0, pos - finish) * step;
      const lead = (w * (w < 768 ? 1.12 : 0.95) - nose) * (1 - race);
      const lx = nose - parked + lead;
      if (lx > -20) lorry(g, lx, far + s.hop[1] * 0.4, truck, truckTall, turn * 0.7, s.dip);

      /* one flag per question, filled in as it is answered */
      const size = clamp(step * 0.19, 13, 22);
      g.textAlign = "center";
      g.textBaseline = "middle";
      for (let i = 1; i <= QS; i++) {
        const x = X(i);
        if (x < -40 || x > w + 40) continue;
        for (const [lane, y] of [[1, far], [0, near]] as const) {
          const done = pos + (lane ? lead / step : 0) > i;
          const at = y + roadH * (lane ? 0.1 : 0.2);
          round(g, x - size * 0.8, at - size * 0.55, size * 1.6, size * 1.1, size * 0.3, done ? PAPER : "rgba(255,254,242,0.16)");
          g.fillStyle = done ? INK : "rgba(255,254,242,0.75)";
          g.font = `700 ${size * 0.62}px ${FACE}`;
          g.fillText(String(i), x, at + 1);
        }
      }

      /* six painted tunnels in a row, the nearest in front. They fall like dominoes. */
      for (let i = TRAPS - 1; i >= 0; i--) {
        const target = trial > 0.34 + i * 0.065 ? 1 : 0;
        if (reduced) s.fall[i] = 0;
        else {
          s.vf[i] += (target ? 9 : -26) * dt * (0.3 + s.fall[i] * 3 + (target ? 0 : 0.6));
          s.fall[i] += s.vf[i] * dt * 3;
          if (s.fall[i] >= 1) [s.fall[i], s.vf[i]] = [1, s.vf[i] > 0.5 ? -s.vf[i] * 0.22 : 0];
          if (s.fall[i] <= 0) [s.fall[i], s.vf[i]] = [0, 0];
        }
        const wh = truckTall * 0.96;
        const ww = wh * 0.86;
        const x = X(wallAt) + u * 0.3 + i * ww * 0.44;
        if (x < -ww * 2 || x > w + 200) continue;
        const a = (s.fall[i] * Math.PI) / 2;
        g.save();
        // A board seen side on and turned a little, hinged at the road. It drops away from the car.
        g.translate(x, near + 2);
        g.transform(1, 0, Math.sin(a) * 0.9, Math.max(0.05, Math.cos(a)), 0, 0);
        round(g, 0, -wh, ww, wh, 8, "#e8855a");
        g.strokeStyle = "rgba(22,36,10,0.35)";
        g.lineWidth = 2;
        for (let r = 1; r < 8; r++) {
          g.beginPath();
          g.moveTo(0, (-wh * r) / 8);
          g.lineTo(ww, (-wh * r) / 8);
          g.stroke();
          for (let c = 0; c < 4; c++) {
            const bx = (c + (r % 2 ? 0.5 : 0)) * (ww / 4);
            g.beginPath();
            g.moveTo(bx, (-wh * r) / 8);
            g.lineTo(bx, (-wh * (r - 1)) / 8);
            g.stroke();
          }
        }
        g.fillStyle = INK;
        g.beginPath();
        g.moveTo(ww * 0.14, 0);
        g.lineTo(ww * 0.14, -wh * 0.42);
        g.arc(ww * 0.5, -wh * 0.42, ww * 0.36, Math.PI, 0);
        g.lineTo(ww * 0.86, 0);
        g.fill();
        // the road painted inside it
        g.fillStyle = "#4d5f3f";
        g.beginPath();
        g.moveTo(ww * 0.18, 0);
        g.lineTo(ww * 0.47, -wh * 0.42);
        g.lineTo(ww * 0.53, -wh * 0.42);
        g.lineTo(ww * 0.82, 0);
        g.fill();
        g.fillStyle = WHITE;
        for (const [yy, hh, l] of [[0, 0.12, 0.05], [0.17, 0.08, 0.034], [0.29, 0.05, 0.02]]) g.fillRect(ww * (0.5 - l / 2), -wh * (yy + hh), ww * l, wh * hh);
        g.textAlign = "center";
        g.textBaseline = "middle";
        g.font = `800 ${wh * 0.13}px ${FACE}`;
        g.fillStyle = WHITE;
        g.fillText("?", ww * 0.86, -wh * 0.88);
        g.restore();
      }

      const brake = trial > 0.16 && trial < 0.8 ? 1 : 0;
      hatchback(g, nose, near + s.hop[0], u, turn, s.dip, brake);
    },
    { still: 0.6 },
  );

  return (
    <section ref={root} className={css.stage} style={{ "--len": 330 } as React.CSSProperties} data-nav-bg={PAPER} data-nav-ink={INK} id="delta" aria-labelledby="delta-title">
      <div className={`${css.pin} ${css.delta}`} onClick={honk}>
        <canvas ref={canvas} className={css.canvas} aria-hidden />
        <div className={css.trialHead}>
          <div>
            <h2 id="delta-title" className={css.displaySm} data-fall>
              {delta.name}
            </h2>
            <div className={css.beats}>
              {delta.beats.map((b, i) => (
                <div key={b.title} className={css.beat} data-on={beat === i} data-fall={beat === i ? "" : undefined}>
                  <h3 className={css.title}>{b.title}</h3>
                  <p>{b.body}</p>
                </div>
              ))}
            </div>
            <div className={css.micRow}>
              {/* The whole scene honks when clicked, and this click reaches it. */}
              <button type="button" className={css.ask} data-fall>
                <Megaphone size={17} aria-hidden /> Honk
              </button>
              <p className={css.small} data-fall>
                {delta.stack}
              </p>
            </div>
          </div>
          <p className={css.tally} data-fall aria-live="polite">
            <span>{delta.beats[beat].big}</span>
            <small>{delta.beats[beat].unit}</small>
          </p>
        </div>
        <div ref={slot} className={css.voices} />
      </div>
    </section>
  );
}
