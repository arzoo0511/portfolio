"use client";

import { useCallback, useRef, useState } from "react";
import { road } from "@/lib/showcase";
import type { RoadScene } from "./roadScene";
import { span, useReducedMotion, useScene, useStage } from "./stage";
import { Links } from "./ui";
import css from "./showcase.module.css";

export default function Road() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const [beat, setBeat] = useState(0);
  const last = useRef(0);
  const count = useRef<HTMLSpanElement>(null);

  const load = useCallback(async () => {
    const [m] = await Promise.all([import("./roadScene"), document.fonts.load("800 40px Unbounded").catch(() => [])]);
    return (c: HTMLCanvasElement) => m.createRoad(c, road.sheets);
  }, []);
  const scene = useScene<RoadScene>(canvas, load);

  useStage(
    root,
    (f) => {
      scene.current?.frame(f);
      const el = root.current;
      if (el) {
        const flat = f.p > 0.13;
        el.dataset.navBg = flat ? "#2a1450" : "#fff3df";
        el.dataset.navInk = flat ? "#ffffff" : "#3a1238";
      }
      const b = f.p > 0.6 ? 1 : 0;
      if (b !== last.current) {
        last.current = b;
        setBeat(b);
      }
      const to = road.beats[1].count!.to;
      // Always "n of n": every plan tried so far was blocked.
      const n = f.reduced ? to : Math.max(1, Math.round(to * span(f.p, 0.6, 0.9)));
      if (count.current) count.current.textContent = `${n} of ${n}`;
      if (text.current) {
        const o = scene.current ? span(f.p, 0.17, 0.22) : 1;
        text.current.style.opacity = String(o);
        text.current.style.visibility = o > 0.01 ? "visible" : "hidden";
      }
    },
    { still: 0.74, smooth: 6 },
  );

  const reduced = useReducedMotion();
  const beats = reduced ? road.beats : [road.beats[beat]]; // nothing to scroll through, so show both
  return (
    <section ref={root} className={css.stage} style={{ "--len": 560 } as React.CSSProperties} data-nav-bg="#fff3df" data-nav-ink="#3a1238" id="paths" aria-label="PATHS and SA-TJA">
      {/* The second half has its own address. */}
      <span id="sa-tja" className={css.mark} style={{ top: "calc(0.66 * (100% - 100vh))" }} />
      <div className={`${css.pin} ${css.road}`}>
        <div className={css.fill} aria-hidden>
          <canvas ref={canvas} className={css.canvas} />
        </div>
        <div ref={text} className={css.roadText}>
          {beats.map((b) => (
            <div key={b.name}>
              <h2 className={css.displaySm} data-fall>
                {b.name}
              </h2>
              <p data-fall>{b.body}</p>
              {b.count && (
                <p className={css.title} data-fall>
                  <span ref={count}>{`${b.count.to} of ${b.count.to}`}</span> {b.count.label}
                </p>
              )}
              <Links items={b.links} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
