"use client";

import { useCallback, useRef, useState } from "react";
import { ecoplay } from "@/lib/showcase";
import type { PlanetScene } from "./planetScene";
import { clamp, damp, lerp, span, useScene, useStage } from "./stage";
import { Links } from "./ui";
import css from "./showcase.module.css";

const L = ecoplay.levels;

export default function EcoPlanet() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const names = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState(0);
  const [points, setPoints] = useState(0);
  const last = useRef(0);
  const glide = useRef(0);
  const drag = useRef({ on: false, x: 0, x0: 0, goal: 0, now: 0 });

  const load = useCallback(async () => {
    const m = await import("./planetScene");
    return (c: HTMLCanvasElement) => m.createPlanet(c, (n) => setPoints((p) => p + n));
  }, []);
  const scene = useScene<PlanetScene>(canvas, load);

  useStage(
    root,
    (f) => {
      const s = clamp(Math.floor(f.p * L.length), 0, L.length - 1);
      if (s !== last.current) {
        last.current = s;
        setStep(s);
        if (root.current) {
          root.current.dataset.navBg = L[s].bg;
          root.current.dataset.navInk = L[s].ink;
        }
      }
      const d = drag.current;
      d.now = lerp(d.now, d.goal, damp(12, f.dt));
      scene.current?.frame(f, {
        sea: f.reduced ? 1 : span(f.p, 0.04, 0.25),
        land: f.reduced ? 1 : span(f.p, 0.24, 0.48),
        badges: f.reduced ? 1 : span(f.p, 0.5, 0.66),
        people: f.reduced ? 1 : span(f.p, 0.74, 0.92),
        drag: d.now,
      });

      glide.current = f.reduced ? s : lerp(glide.current, s, damp(5, f.dt));
      const row = names.current;
      if (row) {
        for (let i = 0; i < row.children.length; i++) {
          const el = row.children[i] as HTMLElement;
          const off = i - glide.current;
          el.style.transform = `translate(calc(-50% + ${off * 105}vw), -50%)`;
          el.style.visibility = Math.abs(off) < 0.98 ? "visible" : "hidden";
        }
      }
    },
    { still: 0.3 },
  );

  const f = L[step];
  return (
    <section ref={root} className={css.stage} style={{ "--len": 520 } as React.CSSProperties} data-nav-bg={L[0].bg} data-nav-ink={L[0].ink} id="ecoplay" aria-labelledby="ecoplay-title">
      <div
        className={`${css.pin} ${css.eco}`}
        style={{ backgroundColor: f.bg, color: f.ink, "--ink": f.ink, "--on-ink": f.bg } as React.CSSProperties}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a")) return;
          Object.assign(drag.current, { on: true, x: e.clientX, x0: e.clientX });
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.on) return;
          d.goal += (e.clientX - d.x) * 0.007;
          d.x = e.clientX;
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d.on && Math.abs(e.clientX - d.x0) < 5) scene.current?.plant(e.clientX, e.clientY - e.currentTarget.getBoundingClientRect().top);
          d.on = false;
        }}
        onPointerLeave={() => (drag.current.on = false)}
        onPointerCancel={() => (drag.current.on = false)}
      >
        <div ref={names} className={css.ecoNames} aria-hidden>
          {L.map((x) => (
            <span key={x.name}>{x.name}</span>
          ))}
        </div>
        <div className={css.fill} aria-hidden>
          <canvas ref={canvas} className={css.canvas} />
        </div>
        <div className={css.ecoLeft}>
          <h2 id="ecoplay-title" className={css.displaySm} data-fall>
            {ecoplay.name}
          </h2>
          <p className={css.lead} data-fall>
            {ecoplay.lead}
          </p>
          <Links items={ecoplay.links} />
        </div>
        <ul className={css.ecoRight}>
          {L.map((x, i) => (
            <li key={x.name} data-on={i === step} data-fall={i === step ? "" : undefined}>
              <h3 className={css.title}>{x.name}</h3>
              <p>{x.body}</p>
            </li>
          ))}
        </ul>
        <p className={css.ecoScore} data-on={points > 0} aria-live="polite">
          {points} points
        </p>
      </div>
    </section>
  );
}
