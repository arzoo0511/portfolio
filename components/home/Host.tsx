"use client";

// Dino, asked about its maker. The two big eyes are drawn; everything else is the page.

import { useEffect, useMemo, useRef } from "react";
import { host } from "@/lib/home";
import { line } from "@/lib/dino-brain";
import { isNarrow, pointer, useStage } from "@/components/showcase/stage";
import { Talk } from "@/components/dino/Talk";
import { useDino } from "@/components/dino/useDino";
import { dinoArt, type Env, type Face } from "./art";
import s from "./home.module.css";
import c from "./host.module.css";

// What the big face is doing. There is only one, so it can live out here.
const face: { current: Face } = { current: { mood: "", phase: "idle" } };

export default function Host() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const d = useDino();
  const art = useMemo(() => dinoArt(face), []);
  useEffect(() => {
    face.current = { mood: d.turn?.line.mood ?? "", phase: d.phase };
  }, [d.phase, d.turn]);

  useStage(root, (f) => {
    const cv = canvas.current!;
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 2 : 1.5);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const box = cv.getBoundingClientRect();
    const live = pointer.seen && !f.reduced;
    const e: Env = {
      w,
      h,
      t: f.t,
      dt: f.dt,
      p: 1,
      live,
      mx: live ? pointer.x - box.left : w * (0.55 + 0.33 * Math.sin(f.t * 0.53)),
      my: live ? pointer.y - box.top : h * (0.42 + 0.22 * Math.sin(f.t * 0.81 + 1)),
      narrow: isNarrow(w, f.h),
      still: f.reduced,
    };
    const g = cv.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    art.step?.(e);
    for (let i = 0; i < art.plates; i++) art.draw(g, i, e);
  });

  return (
    <section ref={root} id="dino" className={`${c.host} ${s.onLo}`} data-ground="lo" aria-labelledby="host-title">
      <canvas ref={canvas} className={c.canvas} aria-hidden />
      <div className={c.side}>
        <h2 id="host-title" className={`${s.title} ${c.title}`}>
          {host.title}
        </h2>
        <p className={s.lead}>{host.body}</p>
        <Talk d={d} className={c.talk} />
        <div className={c.asks}>
          {host.asks.map((a) => (
            <button key={a} type="button" onClick={() => d.tell(a)}>
              {a}
            </button>
          ))}
        </div>
        <p className={c.reply} aria-live="polite">
          {d.phase === "thinking" ? "…" : `“${(d.turn?.line ?? line("hello")).text}”`}
        </p>
      </div>
    </section>
  );
}
