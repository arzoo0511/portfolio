"use client";

// Three hundred people. They line up for whatever the text is about, and the ones
// near your cursor follow you.

import { useRef, useState } from "react";
import { crowd } from "@/lib/home";
import { clamp, damp, lerp, pointer, isNarrow, useStage } from "@/components/showcase/stage";
import { css as paint, ink } from "./ink";
import s from "./home.module.css";
import c from "./crowd.module.css";

const N = 300;
type Person = { x: number; y: number; vx: number; vy: number; size: number; hot: number; keen: number; o: number; pace: number };

export default function Crowd() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [beat, setBeat] = useState(0);
  const last = useRef(0);
  const people = useRef<Person[]>([]);

  useStage(
    root,
    (f) => {
      const el = canvas.current!;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      if (el.width !== Math.round(f.w * dpr) || el.height !== Math.round(f.h * dpr)) {
        el.width = Math.round(f.w * dpr);
        el.height = Math.round(f.h * dpr);
      }
      const b = clamp(Math.floor(f.p * 3), 0, 2);
      if (b !== last.current) setBeat((last.current = b));
      const g = el.getContext("2d")!;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, f.w, f.h);

      const narrow = isNarrow(f.w, f.h);
      const area = narrow ? { x: 14, y: 84, w: f.w - 28, h: f.reduced ? f.h * 0.56 - 120 : Math.max(180, f.h - 404) } : { x: f.w * 0.4, y: 96, w: f.w * 0.56, h: f.h - 150 };
      const cx = area.x + area.w / 2;
      const cy = area.y + area.h / 2;
      const unit = Math.min(area.w / 30, area.h / 19);

      /* where person i stands for each beat, how big, and whether they are lit */
      const seat = (i: number): [number, number, number, number] => {
        if (b === 0) {
          if (i === 0) return [cx, area.y + area.h - unit, 1.7, 1];
          if (i > 150) return [cx + Math.cos(i) * area.w * 0.8, area.y - unit * 5, 0, 0];
          // rows of an amphitheatre, all facing the speaker
          let k = i - 1;
          let row = 0;
          while (k >= 13 + row * 3) k -= 13 + row++ * 3;
          const n = Math.min(13 + row * 3, 150 - (i - 1 - k));
          const a = Math.PI * (1.14 + (0.72 * (k + 0.5)) / n);
          const r = unit * (6.2 + row * 1.85);
          return [cx + Math.cos(a) * r * (area.w / (unit * 30)) * 0.98, area.y + area.h - unit + Math.sin(a) * r, 1, 0];
        }
        if (b === 1) {
          if (i === 0) return [cx, cy, 1.9, 1];
          if (i <= 15) return [cx + Math.cos((i / 15) * 6.283) * unit * 5.4, cy + Math.sin((i / 15) * 6.283) * unit * 5, 1.6, 0.5];
          const ring = Math.floor((i - 16) / 57);
          const a = ((i - 16) % 57) / 57 + ring * 0.05;
          return [cx + Math.cos(a * 6.283) * unit * (9.8 + ring * 1.7), cy + Math.sin(a * 6.283) * unit * (8.9 + ring * 1.7) * 0.9, 0.52, 0];
        }
        // everybody in rank order, the first fifty a step forward
        if (i < 50) return [cx + ((i % 17) - 8 + (i >= 34 ? 0.5 : 0)) * unit * 1.66, area.y + area.h - unit * (1.4 + Math.floor(i / 17) * 2.1), 1.35, i === 0 ? 1 : 0.5];
        const k = i - 50;
        return [cx + ((k % 25) - 12) * unit * 1.16, area.y + area.h - unit * (9.2 + Math.floor(k / 25) * 1.02), 0.62, 0];
      };

      if (!people.current.length)
        people.current = Array.from({ length: N }, (_, i) => {
          const [x, y] = seat(i);
          return { x, y: y - 40, vx: 0, vy: 0, size: 0, hot: 0, keen: 0, o: (i * 2.399) % 6.283, pace: 4.2 + ((i * 0.618) % 1) * 4 };
        });

      const top = el.getBoundingClientRect().top;
      const mx = pointer.x;
      const my = pointer.y - top;
      const here = pointer.seen && !f.reduced;
      const list = people.current;
      list.forEach((q, i) => {
        const [sx, sy, size, hot] = seat(i);
        const d = Math.hypot(q.x - mx, q.y - my);
        q.keen = clamp(q.keen + (here && size > 0 && d < unit * 5.5 ? f.dt * 2.6 : -f.dt * 0.32), 0, 1);
        const follow = q.keen > 0.02 ? Math.min(1, q.keen * 1.6) : 0;
        const ring = unit * (1.4 + (i % 7) * 0.62);
        const tx = lerp(sx, mx + Math.cos(q.o) * ring, follow);
        const ty = lerp(sy, my + Math.sin(q.o) * ring, follow);
        if (f.reduced) Object.assign(q, { x: sx, y: sy, size, hot });
        else {
          q.vx += ((tx - q.x) * q.pace * 5 - q.vx * q.pace * 1.9) * f.dt;
          q.vy += ((ty - q.y) * q.pace * 5 - q.vy * q.pace * 1.9) * f.dt;
          q.x += q.vx * f.dt;
          q.y += q.vy * f.dt;
          q.size = lerp(q.size, size, damp(5, f.dt));
          q.hot = lerp(q.hot, Math.max(hot, follow * 0.5), damp(6, f.dt));
        }
      });
      // further back first
      for (const q of [...list].sort((a, z) => a.y - z.y)) {
        if (q.size < 0.03) continue;
        const u = unit * q.size;
        const speed = Math.hypot(q.vx, q.vy);
        const hop = Math.abs(Math.sin(f.t * 11 + q.o)) * Math.min(1, speed / 90) * u * 0.32;
        const lean = clamp(q.vx / 900, -0.24, 0.24);
        g.save();
        g.translate(q.x, q.y - hop);
        g.rotate(lean);
        g.fillStyle = paint(q.hot > 0.75 ? ink.hot : q.hot > 0.25 ? ink.hi : ink.paper, q.hot > 0.25 ? 1 : 0.62);
        g.beginPath();
        g.arc(0, -u * 0.62, u * 0.29, 0, 7);
        g.fill();
        g.beginPath();
        g.roundRect(-u * 0.36, -u * 0.27, u * 0.72, u * 0.95, [u * 0.3, u * 0.3, u * 0.1, u * 0.1]);
        g.fill();
        g.restore();
      }
    },
    { still: 0.99 },
  );

  return (
    <section ref={root} id="leadership" className={`${c.crowd} ${s.onLo}`} data-ground="lo" aria-label="Leadership">
      <div className={s.pin}>
        <i className={`${s.sun} ${c.sun}`} data-sun="hot,mid" data-dim="true" />
        <canvas ref={canvas} className={c.canvas} aria-hidden />
        <div className={c.beats}>
          {crowd.beats.map((x, i) => (
            <div key={x.big} data-on={i === beat}>
              <h2 className={s.title}>
                {x.big}
                <span>{x.what}</span>
              </h2>
              <p className={s.lead}>{x.body}</p>
            </div>
          ))}
        </div>
        <p className={c.hint}>{crowd.hint}</p>
      </div>
    </section>
  );
}
