"use client";

// Three articles in one folded strip, like an orihon. Scrolling opens it, and the
// facing page of each article is a small drawing of what it is about.

import { useEffect, useRef, useState } from "react";
import { blog, socials } from "@/lib/data";
import { writing } from "@/lib/home";
import { clamp, damp, ease, isNarrow, lerp, pointer, span, useStage } from "@/components/showcase/stage";
import { css as paint, ink } from "./ink";
import s from "./home.module.css";
import c from "./writing.module.css";

type Draw = (g: CanvasRenderingContext2D, w: number, h: number, t: number, mx: number, my: number) => void;
const TAU = Math.PI * 2;

/* Agents passing work to each other. */
function agents(): Draw {
  const A = Array.from({ length: 11 }, (_, i) => ({ a: i * 2.399, r: 0.13 + 0.29 * Math.sqrt((i + 0.6) / 11), s: 0.1 + (i % 4) * 0.05 }));
  const links = A.flatMap((_, i) => [[i, (i + 3) % 11], [i, (i + 5) % 11]]);
  return (g, w, h, t, mx, my) => {
    const u = Math.min(w, h);
    const at = A.map((k) => {
      let x = w / 2 + Math.cos(k.a + t * k.s) * k.r * w * 1.02;
      let y = h / 2 + Math.sin(k.a + t * k.s) * k.r * h * 1.02;
      const d = Math.hypot(x - mx, y - my);
      const push = Math.exp(-(d * d) / (u * u * 0.03)) * u * 0.09;
      x += ((x - mx) / (d || 1)) * push;
      y += ((y - my) / (d || 1)) * push;
      return [x, y];
    });
    g.lineWidth = u * 0.006;
    links.forEach(([i, j], n) => {
      g.strokeStyle = paint(ink.paper, 0.55);
      g.beginPath();
      g.moveTo(at[i][0], at[i][1]);
      g.lineTo(at[j][0], at[j][1]);
      g.stroke();
      const k = (t * 0.45 + n * 0.37) % 1;
      if (n % 2) return;
      g.fillStyle = paint(ink.hi);
      g.beginPath();
      g.arc(lerp(at[i][0], at[j][0], ease(k)), lerp(at[i][1], at[j][1], ease(k)), u * 0.016, 0, TAU);
      g.fill();
    });
    at.forEach(([x, y], i) => {
      const r = u * (i % 3 ? 0.036 : 0.056);
      g.fillStyle = paint(i % 3 ? ink.paper : ink.hi);
      g.beginPath();
      g.roundRect(x - r, y - r, r * 2, r * 2, r * 0.5);
      g.fill();
    });
  };
}

/* A sphere of weather stations, each joined to its neighbours. */
function sphere(): Draw {
  const n = 150;
  const P = Array.from({ length: n }, (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / n;
    const r = Math.sqrt(1 - y * y);
    return [Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r];
  });
  const E: [number, number][] = [];
  P.forEach((a, i) => {
    P.map((b, j) => [j, (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2] as const)
      .sort((x, y) => x[1] - y[1])
      .slice(1, 5)
      .forEach(([j]) => i < j && E.push([i, j]));
  });
  return (g, w, h, t, mx) => {
    const R = Math.min(w, h) * 0.43;
    const a = t * 0.25 + clamp((mx - w / 2) / w, -1, 1) * 0.9;
    const [ca, sa] = [Math.cos(a), Math.sin(a)];
    const Q = P.map(([x, y, z]) => {
      const X = x * ca + z * sa;
      const Z = z * ca - x * sa;
      const Y = y * 0.93 - Z * 0.36;
      return [w / 2 + X * R, h / 2 + Y * R, Z * 0.93 + y * 0.36, Math.sin(y * 3 + x * 2.4 - t * 1.6) * 0.5 + 0.5];
    });
    g.lineWidth = Math.max(1, R * 0.007);
    for (const [i, j] of E) {
      const z = (Q[i][2] + Q[j][2]) / 2;
      if (z < -0.15) continue;
      g.strokeStyle = paint(ink.hi, 0.22 + 0.6 * clamp(z));
      g.beginPath();
      g.moveTo(Q[i][0], Q[i][1]);
      g.lineTo(Q[j][0], Q[j][1]);
      g.stroke();
    }
    for (const [x, y, z, heat] of Q) {
      if (z < -0.1) continue;
      g.fillStyle = paint(heat > 0.62 ? ink.hot : ink.hi);
      g.beginPath();
      g.arc(x, y, R * (0.012 + heat * 0.036) * (0.6 + 0.4 * clamp(z)), 0, TAU);
      g.fill();
    }
  };
}

/* Random walks from one starting price. */
function walks(): Draw {
  const STEPS = 90;
  const make = () => {
    const out = [0];
    for (let i = 1; i <= STEPS; i++) out.push(out[i - 1] + (Math.random() - 0.5) * 2);
    return out;
  };
  let W: number[][] = [];
  let started = -99;
  return (g, w, h, t) => {
    if (t - started > 9 || t < started || !W.length) {
      W = Array.from({ length: 26 }, make);
      started = t;
    }
    const k = ease(clamp((t - started) / 5.5));
    const fade = 1 - clamp((t - started - 8.2) / 0.8);
    const y = (v: number) => h / 2 + v * h * 0.031;
    W.forEach((q, i) => {
      const hero = i === W.length - 1;
      const n = Math.max(1, Math.floor(STEPS * k));
      g.strokeStyle = paint(hero ? ink.hi : ink.lo, fade * (hero ? 1 : 0.62));
      g.lineWidth = Math.min(w, h) * (hero ? 0.018 : 0.006);
      g.lineJoin = "round";
      g.beginPath();
      g.moveTo(w * 0.07, y(0));
      for (let j = 1; j <= n; j++) g.lineTo(w * (0.07 + (0.86 * j) / STEPS), y(q[j]));
      g.stroke();
      if (!hero) return;
      g.fillStyle = paint(ink.hi, fade);
      g.beginPath();
      g.arc(w * (0.07 + (0.86 * n) / STEPS), y(q[n]), Math.min(w, h) * 0.032, 0, TAU);
      g.fill();
    });
  };
}
const ART = [agents, sphere, walks];

export default function Writing() {
  const root = useRef<HTMLElement>(null);
  const book = useRef<HTMLDivElement>(null);
  const [hot, setHot] = useState(-1);
  const st = useRef({ art: [] as Draw[], open: [0, 0, 0], hot: -1 });
  useEffect(() => {
    st.current.art = ART.map((a) => a());
  }, []);
  useEffect(() => {
    st.current.hot = hot;
  }, [hot]);

  useStage(
    root,
    (f) => {
      const el = book.current!;
      const x = st.current;
      const pages = el.children as HTMLCollectionOf<HTMLElement>;
      const tall = isNarrow(f.w, f.h);
      const size = tall ? pages[0].offsetHeight : pages[0].offsetWidth;
      let at = 0;
      const top = el.getBoundingClientRect().top;
      const spread = [0, 1, 2].map((i) => {
        // On a phone each article opens as it comes up the screen.
        const mine = tall ? span((f.h - top - i * size * 1.5) / f.h, 0.12, 0.62) : span(f.p, 0.04 + i * 0.13, 0.5 + i * 0.13);
        const goal = f.reduced ? 1 : mine + (x.hot === i ? 0.12 : 0);
        x.open[i] = f.reduced ? 1 : lerp(x.open[i], goal, damp(9, f.dt));
        return lerp(1.42, tall ? 0.12 : 0.2, ease(clamp(x.open[i]))) * (x.hot === i ? 0.35 : 1);
      });
      const total = spread.reduce((a, th) => a + 2 * Math.cos(th) * size, 0);
      const room = tall ? 0 : el.offsetWidth;
      at = tall ? 0 : (room - total) / 2;
      for (let i = 0; i < 6; i++) {
        const th = spread[i >> 1];
        const back = i % 2 === 0;
        const p = pages[i];
        const step = Math.cos(th) * size;
        const z = back ? 0 : -Math.sin(th) * size;
        p.style.transform = tall
          ? `translate3d(0, ${at}px, ${z}px) rotateX(${back ? -th : th}rad)`
          : `translate3d(${at}px, 0, ${z}px) rotateY(${back ? th : -th}rad)`;
        p.style.setProperty("--shade", (Math.sin(th) * (back ? 0.62 : 0.25)).toFixed(3));
        at += step;
      }
      // Room for the open book from the start, so nothing below it moves.
      el.style.height = tall ? `${size * 6}px` : "";

      /* the drawings */
      const cs = el.querySelectorAll("canvas");
      cs.forEach((cv, i) => {
        const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
        const w = cv.clientWidth;
        const h = cv.clientHeight;
        if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
          cv.width = Math.round(w * dpr);
          cv.height = Math.round(h * dpr);
        }
        const g = cv.getContext("2d")!;
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.clearRect(0, 0, w, h);
        const r = cv.getBoundingClientRect();
        const near = pointer.seen && !f.reduced;
        x.art[i]?.(g, w, h, f.reduced ? 5.4 : f.t, near ? pointer.x - r.left : w / 2, near ? pointer.y - r.top : -999);
      });
    },
    { still: 1 },
  );

  return (
    <section ref={root} id="blog" className={`${c.writing} ${s.onHi}`} data-ground="hi" aria-labelledby="writing-title">
      <div className={`${s.pin} ${c.pin}`}>
        <i className={`${s.sun} ${c.sun}`} data-sun="hot,hi" />
        <div className={c.head}>
          <h2 id="writing-title" className={s.title}>
            {writing.title}
          </h2>
          <p className={s.lead}>{writing.lead}</p>
        </div>
        <div ref={book} className={c.book}>
          {blog.flatMap((b, i) => [
            <div key={`${b.title}-art`} className={`${c.page} ${c.art} ${c[`art${i}`]}`} aria-hidden>
              <canvas />
            </div>,
            <a
              key={b.title}
              href={b.href}
              target="_blank"
              rel="noopener noreferrer"
              className={`${c.page} ${c.text}`}
              onMouseEnter={() => setHot(i)}
              onMouseLeave={() => setHot(-1)}
              onFocus={() => setHot(i)}
              onBlur={() => setHot(-1)}
            >
              <h3>{b.title}</h3>
              <p>{b.excerpt}</p>
              <p className={c.meta}>
                {b.date}, {b.readTime} read
                {b.href === socials.medium && ". Find it on my Medium page"}
              </p>
            </a>,
          ])}
        </div>
      </div>
    </section>
  );
}
