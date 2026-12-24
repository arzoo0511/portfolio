"use client";

import { useCallback, useRef } from "react";
import { photos, results } from "@/lib/showcase";
import type { TunnelScene } from "./tunnelScene";
import { ease, span, useScene, useStage } from "./stage";
import css from "./showcase.module.css";

export default function Tunnel() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const flash = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const [m] = await Promise.all([import("./tunnelScene"), document.fonts.load("800 40px Unbounded").catch(() => [])]);
    return (c: HTMLCanvasElement) => m.createTunnel(c, results, photos.map((x) => x.src));
  }, []);
  const scene = useScene<TunnelScene>(canvas, load);

  useStage(
    root,
    (f) => {
      scene.current?.frame(f);
      if (text.current) {
        const o = f.reduced ? 1 : 1 - span(f.p, 0.09, 0.19);
        text.current.style.opacity = String(o);
        text.current.style.transform = `scale(${f.reduced ? 1 : 1 + ease(span(f.p, 0, 0.2)) * 1.6})`;
        text.current.style.visibility = o > 0.01 ? "visible" : "hidden";
      }
      const w = f.reduced ? 0 : ease(span(f.p, 0.72, 0.83));
      if (flash.current) flash.current.style.opacity = String(w);
      if (root.current) {
        root.current.dataset.navBg = w > 0.5 ? "#fafaf8" : "#07070c";
        root.current.dataset.navInk = w > 0.5 ? "#1b1e23" : "#ffffff";
      }
    },
    { still: 0.12, smooth: 5 },
  );

  return (
    <section ref={root} className={css.stage} style={{ "--len": 400 } as React.CSSProperties} data-nav-bg="#07070c" data-nav-ink="#ffffff" aria-label="All of it at once">
      <div className={`${css.pin} ${css.tunnel}`}>
        <div className={css.fill} aria-hidden>
          <canvas ref={canvas} className={css.canvas} />
        </div>
        <div ref={text} className={css.tunnelText}>
          <h2 className={css.display} data-fall>
            All of it, at once
          </h2>
        </div>
        <ul className={css.results}>
          {results.map((r) => (
            <li key={r.big}>
              {r.big} {r.small}
            </li>
          ))}
        </ul>
        <div ref={flash} className={css.flash} aria-hidden />
      </div>
    </section>
  );
}
