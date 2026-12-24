"use client";

// The way to /projects. Ten names and a press beside them: scrolling, pointing or tabbing
// through the names prints a picture for each. What the projects do is told over there.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { index as copy } from "@/lib/home";
import { clamp, ease, easeOut, pointer, useStage } from "@/components/showcase/stage";
import { fanArt, gardenArt, guardArt, headlightArt, hotelArt, linesArt, pageArt, robotArt, trafficArt, voiceArt, type Art, type Env } from "./art";
import type { InkKey } from "./ground";
import { css as paint, ink } from "./ink";
import s from "./home.module.css";
import c from "./projectIndex.module.css";

const list = copy.list;
type Name = (typeof list)[number]["name"];
/** `tall` stretches a drawing past the sheet, to crop the empty part of it. */
type Print = { cover: InkKey; make: () => Art; tall?: number };
const PRINTS: Record<Name, Print> = {
  Dino: { cover: "lo", make: robotArt },
  NOVA: { cover: "mid", make: voiceArt },
  "SA-TJA": { cover: "paper", make: fanArt },
  Hansei: { cover: "hi", make: linesArt, tall: 1.5 },
  "Delta Motors": { cover: "lo", make: headlightArt },
  PATHS: { cover: "mid", make: trafficArt },
  EcoPlay: { cover: "paper", make: () => gardenArt(45) },
  "PII Guard": { cover: "lo", make: guardArt },
  Redactly: { cover: "hi", make: pageArt },
  Nomly: { cover: "lo", make: hotelArt },
};
const STORY = 5; // seconds a picture takes to finish
const PRESS = 0.75; // seconds for one sheet to cover the last

export default function ProjectIndex() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [on, setOn] = useState(0);
  const st = useRef({ now: 0, was: -1, t: 0, hand: -1, p: 0, arts: new Map<number, Art>() });

  useEffect(() => {
    const { arts } = st.current;
    return () => {
      arts.forEach((a) => a.dispose?.());
      arts.clear();
    };
  }, []);

  useStage(
    root,
    (f) => {
      const q = st.current;
      const cv = canvas.current!;
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 1.5);
      if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
        cv.width = Math.round(w * dpr);
        cv.height = Math.round(h * dpr);
      }
      // A name being pointed at wins, until the page is scrolled on.
      if (Math.abs(f.p - q.p) > 0.002) q.hand = -1;
      q.p = f.p;
      const want = q.hand >= 0 ? q.hand : f.reduced ? q.now : clamp(Math.floor(f.p * list.length), 0, list.length - 1);
      q.t += f.dt;
      if (want !== q.now) {
        Object.assign(q, { was: q.now, now: want, t: 0 });
        setOn(want);
      }

      const g = cv.getContext("2d")!;
      const box = cv.getBoundingClientRect();
      const live = pointer.seen && !f.reduced && pointer.x > box.left - 80;
      const sheet = (i: number, t: number, slip: number) => {
        const { cover, make, tall = 1 } = PRINTS[list[i].name];
        let art = q.arts.get(i);
        if (!art) q.arts.set(i, (art = make()));
        g.fillStyle = paint(ink[cover]);
        g.fillRect(0, 0, w, h);
        const e: Env = {
          w,
          h: h * tall,
          t: f.reduced ? 3 : f.t,
          dt: f.dt,
          p: f.reduced ? 1 : clamp(t / STORY),
          live,
          mx: live ? pointer.x - box.left : w * (0.5 + 0.33 * Math.sin(f.t * 0.53)),
          my: live ? pointer.y - box.top : h * (0.42 + 0.22 * Math.sin(f.t * 0.81 + 1)),
          narrow: false,
          still: f.reduced,
        };
        art.step?.(e);
        for (let k = 0; k < art.plates; k++) {
          const a = [2.6, -0.5, 1.1][k];
          g.save();
          g.translate(Math.cos(a) * slip * w * 0.12, Math.sin(a) * slip * w * 0.08);
          art.draw(g, k, e);
          g.restore();
        }
      };
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const u = f.reduced || q.was < 0 ? 1 : clamp(q.t / PRESS);
      if (u < 1) sheet(q.was, STORY, 0);
      g.save();
      g.beginPath();
      g.rect(0, h * (1 - ease(u)), w, h);
      g.clip();
      sheet(q.now, q.t, f.reduced ? 0 : 1 - easeOut(clamp(q.t / (PRESS * 1.7))));
      g.restore();
    },
    { still: 0 },
  );

  const point = (i: number) => {
    st.current.hand = i;
  };

  return (
    <section ref={root} id="projects" className={`${c.index} ${s.onLo}`} data-ground="lo" aria-labelledby="projects-title">
      <div className={`${s.pin} ${c.pin}`}>
        <div className={c.side}>
          <h2 id="projects-title" className={`${s.title} ${c.title}`}>
            {copy.title}
          </h2>
          <p className={`${s.lead} ${c.lead}`}>{copy.lead}</p>
          <ol className={c.names}>
            {list.map((x, i) => (
              <li key={x.name}>
                <Link href={`/projects#${x.to}`} data-on={i === on} onPointerMove={(e) => e.pointerType === "mouse" && point(i)} onFocus={() => point(i)}>
                  <b>{x.name}</b>
                  <span>{x.what}</span>
                </Link>
              </li>
            ))}
          </ol>
          <Link href="/projects" className={`${s.link} ${c.all}`}>
            {copy.all}
          </Link>
        </div>
        <div className={c.press}>
          <canvas ref={canvas} aria-hidden />
        </div>
      </div>
    </section>
  );
}
