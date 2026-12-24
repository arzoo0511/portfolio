"use client";

// Credentials and pictures on one long spiral. Scroll winds it, dragging spins it.

import Image from "next/image";
import { useRef } from "react";
import { credentials, photos } from "@/lib/showcase";
import { clamp, damp, lerp, useStage } from "./stage";
import css from "./showcase.module.css";

type Panel = { kind: "cred"; i: number } | { kind: "photo"; i: number };
const PANELS: Panel[] = credentials.flatMap((_, i) => [{ kind: "cred", i } as Panel, { kind: "photo", i: i % photos.length } as Panel]);
const STEP = 360 / 7;

export default function Spiral() {
  const root = useRef<HTMLElement>(null);
  const helix = useRef<HTMLDivElement>(null);
  const d = useRef({ on: false, x: 0, goal: 0, now: 0, v: 0, base: 0 });

  useStage(
    root,
    ({ p, dt, w, h, reduced }) => {
      const s = d.current;
      s.base = p * (PANELS.length - 2);
      if (!s.on) {
        s.goal += s.v * dt;
        s.v *= Math.exp(-2.4 * dt);
        // Never let a hard throw spin the last card out of reach.
        const over = clamp(s.base + s.goal, 0, PANELS.length - 1) - (s.base + s.goal);
        s.goal += over * damp(5, dt);
      }
      s.now = reduced ? s.goal : lerp(s.now, s.goal, damp(14, dt));
      const at = s.base + s.now;
      const el = helix.current;
      if (!el) return;
      const narrow = w < 768;
      const R = narrow ? Math.min(w * 0.62, 260) : Math.min(w * 0.33, 500);
      const rise = Math.min(h * 0.085, 70);
      for (let i = 0; i < el.children.length; i++) {
        const c = el.children[i] as HTMLElement;
        const a = (i - at) * STEP;
        const front = Math.cos((a * Math.PI) / 180);
        const y = (i - at) * rise;
        c.style.transform = `translate(-50%, -50%) translateY(${y}px) rotateY(${a}deg) translateZ(${R}px)`;
        c.style.setProperty("--shade", String(clamp(0.62 - front * 0.62, 0, 0.8)));
        c.style.visibility = Math.abs(y) < h * 0.9 ? "visible" : "hidden";
        c.style.pointerEvents = front > 0.4 ? "auto" : "none";
      }
    },
    { still: 0 },
  );

  const bring = (i: number) => {
    d.current.goal = i - d.current.base;
    d.current.v = 0;
  };

  return (
    <section ref={root} className={css.stage} style={{ "--len": 420 } as React.CSSProperties} data-nav-bg="#0c3b36" data-nav-ink="#f3ffe9" aria-labelledby="credentials">
      <div
        className={`${css.pin} ${css.spiral}`}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a")) return;
          Object.assign(d.current, { on: true, x: e.clientX, v: 0 });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = d.current;
          if (!s.on) return;
          const step = -(e.clientX - s.x) / 130;
          s.goal += step;
          s.v = lerp(s.v, step * 60, 0.35);
          s.x = e.clientX;
        }}
        onPointerUp={() => (d.current.on = false)}
        onPointerCancel={() => (d.current.on = false)}
      >
        <div className={css.spiralHead}>
          <h2 id="credentials" className={css.displaySm} data-fall>
            Certified, published, ranked
          </h2>
          <p className={css.lead} data-fall>
            Drag to spin it.
          </p>
        </div>
        <div className={css.scene3d}>
          <div ref={helix} className={css.helix}>
            {PANELS.map((x, n) => {
              if (x.kind === "photo") {
                return (
                  <div key={n} className={css.panel} aria-hidden>
                    <div className={css.front}>
                      <Image src={photos[x.i].src} alt="" fill sizes="320px" draggable={false} />
                    </div>
                    <div className={css.rear} />
                  </div>
                );
              }
              const c = credentials[x.i];
              const inner = (
                <>
                  <span>{c.kind}</span>
                  <strong>{c.title}</strong>
                  <em>{c.org}</em>
                </>
              );
              return (
                <div key={n} className={css.panel} data-kind={x.i === 0 ? "star" : "cred"}>
                  {c.href ? (
                    <a className={css.front} href={c.href} target="_blank" rel="noopener noreferrer" onFocus={() => bring(n)} draggable={false}>
                      {inner}
                    </a>
                  ) : (
                    <div className={css.front}>{inner}</div>
                  )}
                  <div className={css.rear} />
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
