"use client";

// A year of GitHub contributions as one orbit. The sun in the middle is the play button.

import { useCallback, useEffect, useRef, useState } from "react";
import { github } from "@/lib/data";
import snapshot from "@/lib/contributions.json";
import { year } from "@/lib/home";
import { clamp, damp, easeOut, lerp, pointer, useStage } from "@/components/showcase/stage";
import { sunKick } from "./ground";
import { css as paint, ink } from "./ink";
import { pluck, SCALE, wakeKoto } from "./koto";
import s from "./home.module.css";
import c from "./year.module.css";

type Data = { from: string; days: number[] };
const LAP = 21; // seconds for the whole year
const DAY = 86400000;
const nice = (from: string, i: number) => new Date(Date.parse(from) + i * DAY).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

export default function Year() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const seat = useRef<HTMLButtonElement>(null);
  const [data, setData] = useState<Data>(snapshot);
  const [playing, setPlaying] = useState(false);
  const [note, setNote] = useState("");
  const st = useRef({ at: -1, day: -1, hits: [] as { i: number; t: number }[], glow: new Float32Array(400), hover: -1, kick: 0 });

  /* Fresh numbers when the browser can get them; the ones saved with the page otherwise. */
  useEffect(() => {
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 6000);
    fetch(`https://github-contributions-api.jogruber.de/v4/${github.username}?y=last`, { signal: stop.signal })
      .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
      .then((j: { contributions: { date: string; count: number }[] }) => {
        if (j.contributions.length > 300) setData({ from: j.contributions[0].date, days: j.contributions.map((d) => d.count) });
      })
      .catch(() => {});
    return () => {
      clearTimeout(timer);
      stop.abort();
    };
  }, []);

  const toggle = useCallback(async () => {
    const x = st.current;
    if (x.at >= 0) {
      x.at = -1;
      setPlaying(false);
      setNote("");
      return;
    }
    await wakeKoto();
    x.at = 0;
    x.day = -1;
    setPlaying(true);
  }, []);
  useEffect(() => {
    const play = () => st.current.at < 0 && void toggle();
    window.addEventListener("home:music", play);
    return () => window.removeEventListener("home:music", play);
  }, [toggle]);

  useStage(root, (f) => {
    const el = canvas.current!;
    const x = st.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const W = el.clientWidth;
    const H = el.clientHeight;
    if (el.width !== Math.round(W * dpr) || el.height !== Math.round(H * dpr)) {
      el.width = Math.round(W * dpr);
      el.height = Math.round(H * dpr);
    }
    const g = el.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    const box = el.getBoundingClientRect();
    const mid = seat.current!.getBoundingClientRect();
    const cx = mid.left + mid.width / 2 - box.left;
    const cy = mid.top + mid.height / 2 - box.top;
    const inner = mid.width / 2;
    const out = Math.min(W, H) / 2 - 4;
    const gap = (out - inner * 1.18) / 7;

    /* the needle */
    const n = data.days.length;
    if (x.at >= 0) {
      x.at += f.dt / LAP;
      const today = Math.min(n - 1, Math.floor(x.at * n));
      while (x.day < today) {
        x.day++;
        const k = data.days[x.day];
        const date = new Date(Date.parse(data.from) + x.day * DAY);
        if (date.getUTCDate() === 1) pluck(SCALE[(date.getUTCMonth() % 2) * 3] / 4, 0.5);
        if (k > 0) {
          pluck(SCALE[date.getUTCDay()], 0.22 + 0.5 * Math.min(1, Math.sqrt(k / 12)));
          x.hits.push({ i: x.day, t: f.t });
          x.glow[x.day] = 1;
          x.kick = Math.min(1, x.kick + 0.35 + k * 0.05);
          setNote(`${k} on ${nice(data.from, x.day)}`);
        }
      }
      if (x.at > 1.04) {
        x.at = -1;
        setPlaying(false);
      }
    }
    x.kick = lerp(x.kick, 0, damp(7, f.dt));
    sunKick.r = x.kick * inner * 0.12;

    /* where every day sits */
    const first = new Date(Date.parse(data.from)).getUTCDay();
    const weeks = Math.ceil((n + first) / 7);
    const open = f.reduced ? 1 : easeOut(clamp(1 - (mid.top - f.h * 0.35) / (f.h * 0.75)));
    const place = (i: number) => {
      const w = (i + first) / 7;
      const a = (w / weeks) * Math.PI * 2 - Math.PI / 2;
      const r = inner * 1.18 + gap * (((i + first) % 7) + 0.5) * open;
      return [cx + Math.cos(a) * r, cy + Math.sin(a) * r] as const;
    };
    let best = 14;
    let hover = -1;
    for (let i = 0; i < n; i++) {
      const [px, py] = place(i);
      const k = data.days[i];
      const d = Math.hypot(px - (pointer.x - box.left), py - (pointer.y - box.top));
      if (d < best) {
        best = d;
        hover = i;
      }
      x.glow[i] = lerp(x.glow[i], 0, damp(1.6, f.dt));
      const near = pointer.seen ? Math.exp(-(d * d) / 2600) : 0;
      const size = k ? gap * (0.2 + 0.44 * Math.min(1, Math.sqrt(k / 14))) : gap * 0.075;
      g.beginPath();
      g.arc(px, py, size * (1 + near * 0.5 + x.glow[i] * 0.7), 0, 7);
      g.fillStyle = k ? paint(x.glow[i] > 0.04 ? ink.paper : ink.hi) : paint(ink.paper, 0.62);
      g.fill();
    }
    x.hits = x.hits.filter((h) => f.t - h.t < 1.1);
    for (const h of x.hits) {
      const u = (f.t - h.t) / 1.1;
      const [px, py] = place(h.i);
      g.beginPath();
      g.arc(px, py, gap * (0.6 + easeOut(u) * 2.6), 0, 7);
      g.lineWidth = 2.5 * (1 - u);
      g.strokeStyle = paint(ink.hi, 1 - u);
      g.stroke();
    }
    if (x.at >= 0) {
      const a = Math.min(1, x.at) * Math.PI * 2 * ((n + first) / 7 / weeks) - Math.PI / 2;
      g.beginPath();
      g.moveTo(cx + Math.cos(a) * inner * 1.06, cy + Math.sin(a) * inner * 1.06);
      g.lineTo(cx + Math.cos(a) * out, cy + Math.sin(a) * out);
      g.lineWidth = 2;
      g.strokeStyle = paint(ink.paper);
      g.stroke();
    } else if (hover !== x.hover) {
      x.hover = hover;
      setNote(hover < 0 ? "" : `${data.days[hover] || "Nothing"} on ${nice(data.from, hover)}`);
    }
  });
  useEffect(() => () => void (sunKick.r = 0), []);

  const total = data.days.reduce((a, b) => a + b, 0);
  return (
    <section ref={root} id="music" className={`${c.year} ${s.onMid}`} data-ground="mid" aria-labelledby="year-title">
      <div className={c.words}>
        <h2 id="year-title" className={`${s.title} ${c.title}`}>
          {year.title}
        </h2>
        <p className={s.lead}>{year.body}</p>
        <button type="button" className={s.solid} onClick={toggle}>
          {playing ? year.stop : year.play}
        </button>
        <p className={c.note}>{note || `${total} contributions since ${nice(data.from, 0)}`}</p>
      </div>
      <div className={c.orbit}>
        <canvas ref={canvas} className={c.canvas} role="img" aria-label={`${total} GitHub contributions in the last year, drawn as an orbit`} />
        <button ref={seat} type="button" className={c.sun} onClick={toggle} aria-label={playing ? year.stop : year.play}>
          <i className={`${s.sun} ${c.fill}`} data-sun="hi,hot" />
          <svg viewBox="0 0 24 24" aria-hidden>
            {playing ? <path d="M7 6h3.6v12H7zM13.4 6H17v12h-3.6z" /> : <path d="M8 5.2v13.6L19 12z" />}
          </svg>
        </button>
      </div>
    </section>
  );
}
