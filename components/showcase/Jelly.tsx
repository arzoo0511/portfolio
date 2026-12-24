"use client";

// Every card is an SVG blob on a loose spring. Scroll speed bends them, and they
// wobble until they settle. Poke one with the cursor and it wobbles too.

import { useEffect, useRef } from "react";
import { jelly } from "@/lib/showcase";
import { clamp, damp, lerp, useStage } from "./stage";
import { Links } from "./ui";
import css from "./showcase.module.css";

function blob(w: number, h: number, b: number) {
  const r = 34;
  const s = Math.min(Math.abs(b) * 0.3, 18);
  const m = h / 2 + b * 0.6;
  return `M${r},0Q${w / 2},${2 * b} ${w - r},0Q${w},0 ${w},${r}Q${w - s},${m} ${w},${h - r}Q${w},${h} ${w - r},${h}Q${w / 2},${h + 2 * b} ${r},${h}Q0,${h} 0,${h - r}Q${s},${m} 0,${r}Q0,0 ${r},0Z`;
}
// A wet highlight in the top left corner, riding the bent edge.
function shine(w: number, b: number) {
  const y = (x: number) => 4 * (x / w) * (1 - x / w) * b;
  return `M20,${44 + y(20)}Q22,${22 + y(30)} 46,${20 + y(46)}L104,${20 + y(104)}M126,${20 + y(126)}h0.1`;
}

type Body = { b: number; v: number; w: number; h: number; k: number };

export default function Jelly() {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const bodies = useRef<Body[]>([]);
  const scroll = useRef({ y: 0, v: 0, primed: false });

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const measure = () => {
      if (!el.isConnected) return;
      [...el.children].forEach((c, i) => {
        const card = c as HTMLElement;
        const old = bodies.current[i];
        bodies.current[i] = { b: old?.b ?? 0, v: old?.v ?? 0, w: card.offsetWidth, h: card.offsetHeight, k: 120 + ((i * 53) % 70) };
        const [body, gloss] = card.querySelectorAll("path");
        body.setAttribute("d", blob(card.offsetWidth, card.offsetHeight, 0));
        gloss.setAttribute("d", shine(card.offsetWidth, 0));
      });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useStage(root, ({ dt, reduced }) => {
    const s = scroll.current;
    const y = window.scrollY;
    if (!s.primed) {
      s.primed = true;
      s.y = y;
    }
    const v = dt > 0 ? (y - s.y) / dt : 0;
    s.y = y;
    s.v = lerp(s.v, clamp(v, -5000, 5000), damp(18, dt));
    if (reduced || !list.current) return;
    const cards = list.current.children;
    for (let i = 0; i < cards.length; i++) {
      const j = bodies.current[i];
      if (!j) continue;
      const pull = clamp(s.v * 0.02, -46, 46);
      j.v += ((pull - j.b) * j.k - j.v * 5.5) * dt;
      j.b = clamp(j.b + j.v * dt, -64, 64);
      if (Math.abs(j.b) < 0.05 && Math.abs(j.v) < 0.5 && Math.abs(pull) < 0.05) {
        if (j.b === 0) continue;
        j.b = 0;
      }
      const card = cards[i] as HTMLElement;
      const paths = card.querySelectorAll("path");
      paths[0].setAttribute("d", blob(j.w, j.h, j.b));
      paths[1].setAttribute("d", shine(j.w, j.b));
      // The writing sits in the jelly, so it moves with the part it is set in.
      for (const c of card.querySelectorAll<HTMLElement>("[data-in]")) {
        const x = (c.offsetLeft + c.offsetWidth / 2) / j.w;
        c.style.transform = `translateY(${4 * x * (1 - x) * j.b}px) skewY(${(1 - 2 * x) * j.b * 0.07}deg)`;
      }
    }
  });

  const poke = (i: number, kick: number) => {
    const j = bodies.current[i];
    if (j) j.v += kick;
  };

  return (
    <section ref={root} className={css.jelly} data-nav-bg="#fff7fb" data-nav-ink="#2b0f22" aria-labelledby="jelly">
      <div className={css.jellyHead}>
        <h2 id="jelly" className={css.displaySm} data-fall>
          Seven more, set in jelly
        </h2>
        <p className={css.lead} data-fall>
          Scroll fast. Then stop.
        </p>
      </div>
      <div ref={list} className={css.jellyList}>
        {jelly.map((j, i) => (
          <article
            key={j.name}
            className={css.jellyCard}
            style={{ color: j.ink, "--ink": j.ink, "--on-ink": j.color } as React.CSSProperties}
            onPointerEnter={(e) => e.pointerType === "mouse" && poke(i, 260)}
            onPointerDown={() => poke(i, 620)}
            data-fall
          >
            <svg className={css.jellyShape} aria-hidden>
              <path fill={j.color} />
              <path className={css.gloss} />
            </svg>
            <h3 className={css.jellyName} data-in>
              {j.name}
            </h3>
            <div data-in>
              <p>{j.body}</p>
            </div>
            <div className={css.jellyMeta} data-in>
              <p className={css.small}>{j.stack}</p>
              <Links items={j.links} />
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
