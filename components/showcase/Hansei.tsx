"use client";

// Thousands of dots. They start as noise, then hang from the top of a chart: how far
// below its own best day each strategy sat, week by week. Then they spell its name.
// The cursor blows straight through them.

import { useCallback, useEffect, useRef, useState } from "react";
import { hansei } from "@/lib/showcase";
import { curveEnd, curveStart, hanseiCurve, holdCurve, worst } from "@/lib/hansei-curve";
import { clamp, damp, isNarrow, pointer, useStage } from "./stage";
import { Links } from "./ui";
import css from "./showcase.module.css";

const TEAL = "#00809c";
const RED = "#a3201a";
const FLOOR = -0.45; // bottom of the chart
const LAST = hanseiCurve.length - 1;
const percent = (v: number) => `${v < -0.005 ? "−" : ""}${Math.abs(v * 100).toFixed(0)}%`;
/** How far under its best value so far, at every step. */
const under = (curve: number[]) => {
  let best = 0;
  return curve.map((v) => v / (best = Math.max(best, v)) - 1);
};
const mine = under(hanseiCurve);
const theirs = under(holdCurve);
const at = (series: number[], u: number) => {
  const a = Math.floor(u);
  return series[a] + (series[Math.min(a + 1, LAST)] - series[a]) * (u - a);
};

type Plot = { x: number; y: number; w: number; h: number };
type Field = {
  n: number;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  size: Float32Array;
  ease: Float32Array;
  red: Uint8Array;
  shapes: [Float32Array, Float32Array, Float32Array];
  plot: Plot;
};

/** `floor` is where the words start on a phone, where the chart sits above them. */
function plotFor(w: number, h: number, floor: number): Plot {
  if (isNarrow(w, h)) {
    const y = 112;
    return { x: 74, y, w: w - 96, h: Math.max(80, floor - y - 44) };
  }
  return { x: w * 0.4, y: h * 0.2, w: w * 0.53, h: h * 0.56 };
}
const plotY = (v: number, b: Plot) => b.y + b.h * (v / FLOOR);

function build(w: number, h: number, floor: number): Field {
  const narrow = isNarrow(w, h);
  const n = narrow ? 3600 : 8200;
  const plot = plotFor(w, h, floor);
  const f: Field = {
    n,
    x: new Float32Array(n),
    y: new Float32Array(n),
    vx: new Float32Array(n),
    vy: new Float32Array(n),
    size: new Float32Array(n),
    ease: new Float32Array(n),
    red: new Uint8Array(n),
    shapes: [new Float32Array(n * 2), new Float32Array(n * 2), new Float32Array(n * 2)],
    plot,
  };

  // Sample the name's pixels.
  const c = document.createElement("canvas");
  const side = Math.min(plot.w * 0.5, plot.h * 0.95);
  c.width = Math.ceil(side * 2.1);
  c.height = Math.ceil(side * 1.15);
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.font = `900 ${side}px "Noto Sans JP","Yu Gothic UI","Yu Gothic",Meiryo,"Hiragino Sans","PingFang SC",sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("反省", c.width / 2, c.height / 2);
  const px = g.getImageData(0, 0, c.width, c.height).data;
  const ink: number[] = [];
  for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) if (px[(y * c.width + x) * 4 + 3] > 120) ink.push(x, y);

  for (let i = 0; i < n; i++) {
    f.red[i] = i % 5 < 2 ? 1 : 0;
    f.size[i] = 1.3 + Math.random() * 1.5;
    f.ease[i] = 0.6 + Math.random() * 0.8;

    // Noise fills the screen but leaves the words readable.
    f.shapes[0][i * 2] = narrow ? Math.random() * w : w * (0.4 + Math.random() * 0.61);
    f.shapes[0][i * 2 + 1] = Math.random() * (narrow ? floor - 34 : h);

    // A third of the dots draw the line itself. The rest fill the hole above it:
    // teal for what Hansei lost, red for what holding lost on top of that.
    let u = Math.random() * LAST;
    let v = at(f.red[i] ? theirs : mine, u);
    if (i % 3) {
      for (let k = 0; k < 60; k++) {
        const x = Math.random() * LAST;
        const y = Math.random() * worst.hold;
        const own = at(mine, x);
        if (f.red[i] ? y < own && y > at(theirs, x) : y > own) {
          u = x;
          v = y;
          break;
        }
      }
    }
    f.shapes[1][i * 2] = plot.x + (u / LAST) * plot.w;
    f.shapes[1][i * 2 + 1] = plotY(v, plot) + (Math.random() - 0.5) * 2.6;

    const k = ink.length ? Math.floor(Math.random() * (ink.length / 2)) * 2 : 0;
    f.shapes[2][i * 2] = plot.x + plot.w / 2 - c.width / 2 + (ink[k] ?? 0) + Math.random() * 2;
    f.shapes[2][i * 2 + 1] = plot.y + plot.h / 2 - c.height / 2 + (ink[k + 1] ?? 0) + Math.random() * 2;

    f.x[i] = f.shapes[0][i * 2];
    f.y[i] = f.shapes[0][i * 2 + 1];
  }
  return f;
}

export default function Hansei() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const words = useRef<HTMLDivElement>(null);
  const axis = useRef<HTMLDivElement>(null);
  const tip = useRef<HTMLDivElement>(null);
  const rule = useRef<HTMLDivElement>(null);
  const field = useRef<Field | null>(null);
  const mouse = useRef({ x: -9999, y: -9999, vx: 0, vy: 0 });
  const [beat, setBeat] = useState(0);
  const shown = useRef(0);

  const layout = useCallback(() => {
    const c = canvas.current;
    const box = c?.parentElement;
    if (!c || !box) return;
    const w = box.clientWidth;
    const h = box.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    c.width = w * dpr;
    c.height = h * dpr;
    c.getContext("2d")!.setTransform(dpr, 0, 0, dpr, 0, 0);
    field.current = build(w, h, words.current?.offsetTop ?? h);
    const b = field.current.plot;
    if (axis.current) Object.assign(axis.current.style, { left: `${b.x}px`, top: `${b.y}px`, width: `${b.w}px`, height: `${b.h}px` });
  }, []);

  useEffect(() => {
    layout();
    const box = canvas.current?.parentElement;
    if (!box) return;
    const text = words.current;
    let w = box.clientWidth;
    let h = box.clientHeight;
    let floor = text?.offsetTop ?? 0;
    const ro = new ResizeObserver(() => {
      // Ignore the few pixels a phone's address bar takes and gives back.
      const moved = isNarrow(box.clientWidth, box.clientHeight) && Math.abs((text?.offsetTop ?? 0) - floor) > 4;
      if (box.clientWidth === w && Math.abs(box.clientHeight - h) < 120 && !moved) return;
      floor = text?.offsetTop ?? 0;
      w = box.clientWidth;
      h = box.clientHeight;
      layout();
    });
    ro.observe(box);
    if (text) ro.observe(text);
    return () => ro.disconnect();
  }, [layout]);

  useStage(
    root,
    ({ p, t, dt, w, h, reduced }) => {
      const f = field.current;
      const g = canvas.current?.getContext("2d");
      if (!f || !g) return;
      const stage = p < 0.2 ? 0 : p < 0.68 ? 1 : 2;
      if (stage !== shown.current) {
        shown.current = stage;
        setBeat(stage);
      }
      const target = f.shapes[stage];

      const top = canvas.current!.getBoundingClientRect().top;
      const m = mouse.current;
      const mx = pointer.x;
      const my = pointer.y - top;
      if (m.x > -999 && mx > -999) {
        m.vx = (mx - m.x) / Math.max(dt, 0.001);
        m.vy = (my - m.y) / Math.max(dt, 0.001);
      } else m.vx = m.vy = 0;
      m.x = mx;
      m.y = my;
      const speed = Math.min(Math.hypot(m.vx, m.vy), 3000);
      const R = 70 + speed * 0.035;
      const R2 = R * R;

      g.clearRect(0, 0, w, Math.max(h, canvas.current!.height));
      const drag = Math.exp(-(stage === 0 ? 2.2 : 6.5) * dt);
      const pull = stage === 0 ? 5 : 46;
      for (let pass = 0; pass < 2; pass++) {
        g.fillStyle = pass ? RED : TEAL;
        for (let i = 0; i < f.n; i++) {
          if (f.red[i] !== pass) continue;
          let tx = target[i * 2];
          let ty = target[i * 2 + 1];
          if (stage === 0) {
            tx += Math.sin(t * 0.5 + i) * 26;
            ty += Math.cos(t * 0.43 + i * 1.7) * 26;
          }
          if (reduced) {
            f.x[i] = tx;
            f.y[i] = ty;
          } else {
            const k = pull * f.ease[i];
            f.vx[i] = (f.vx[i] + (tx - f.x[i]) * k * dt) * drag;
            f.vy[i] = (f.vy[i] + (ty - f.y[i]) * k * dt) * drag;
            const dx = f.x[i] - mx;
            const dy = f.y[i] - my;
            const d2 = dx * dx + dy * dy;
            if (d2 < R2) {
              const d = Math.sqrt(d2) || 1;
              const push = (1 - d / R) * (500 + speed * 1.6);
              f.vx[i] += (dx / d) * push * dt * 9 + m.vx * dt * 1.6 * (1 - d / R);
              f.vy[i] += (dy / d) * push * dt * 9 + m.vy * dt * 1.6 * (1 - d / R);
            }
            f.x[i] += f.vx[i] * dt;
            f.y[i] += f.vy[i] * dt;
          }
          const s = f.size[i];
          g.fillRect(f.x[i] - s / 2, f.y[i] - s / 2, s, s);
        }
      }

      if (axis.current) {
        const o = Number(axis.current.style.opacity || 0);
        axis.current.style.opacity = String(o + ((stage === 1 ? 1 : 0) - o) * (reduced ? 1 : damp(5, dt)));
      }

      /* read a value off the curve */
      const el = tip.current;
      if (el) {
        const b = f.plot;
        const inside = stage === 1 && mx > b.x && mx < b.x + b.w && my > b.y - 20 && my < b.y + b.h + 20;
        el.style.opacity = inside ? "1" : "0";
        if (rule.current) {
          rule.current.style.opacity = inside ? "1" : "0";
          rule.current.style.transform = `translateX(${mx - b.x}px)`;
        }
        if (inside) {
          const u = clamp((mx - b.x) / b.w);
          const i = Math.round(u * LAST);
          const t0 = Date.parse(curveStart);
          const when = new Date(t0 + u * (Date.parse(curveEnd) - t0));
          el.style.transform = `translate(${clamp(mx - b.x + 14, 0, b.w - 165)}px, ${b.h - 92}px)`;
          el.children[0].textContent = when.toLocaleDateString("en-GB", { month: "short", year: "numeric" });
          el.children[1].textContent = `Hansei ${percent(mine[i])}`;
          el.children[2].textContent = `Holding ${percent(theirs[i])}`;
        }
      }
    },
    { still: 0.45, smooth: 14 },
  );

  return (
    <section ref={root} className={css.stage} style={{ "--len": 420 } as React.CSSProperties} data-nav-bg="#eee7dd" data-nav-ink="#0f4049" id="hansei" aria-labelledby="hansei-title">
      <div
        className={`${css.pin} ${css.hansei}`}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a")) return;
          const f = field.current;
          if (!f) return;
          const r = e.currentTarget.getBoundingClientRect();
          const x = e.clientX - r.left;
          const y = e.clientY - r.top;
          for (let i = 0; i < f.n; i++) {
            const dx = f.x[i] - x;
            const dy = f.y[i] - y;
            const d = Math.hypot(dx, dy) || 1;
            const k = 260000 / (d + 130);
            f.vx[i] += (dx / d) * k;
            f.vy[i] += (dy / d) * k;
          }
        }}
      >
        <canvas ref={canvas} className={css.canvas} aria-hidden />

        <div ref={axis} className={css.axis} role="img" aria-label="How far below its own best day each strategy sat, week by week, from January 2020 to December 2026. At worst Hansei was 27 percent down and holding was 39 percent down.">
          {[0, -0.1, -0.2, -0.3, -0.4].map((v) => (
            <span key={v} className={css.tick} style={{ top: `${(v / FLOOR) * 100}%` }}>
              <b>{percent(v)}</b>
            </span>
          ))}
          <span className={css.worst} style={{ top: `${(worst.hansei / FLOOR) * 100}%`, color: TEAL }}>
            <b>Hansei’s worst day, {percent(worst.hansei)}</b>
          </span>
          <span className={css.worst} style={{ top: `${(worst.hold / FLOOR) * 100}%`, color: RED }}>
            <b>Holding’s worst day, {percent(worst.hold)}</b>
          </span>
          <span className={css.year} style={{ left: 0 }}>
            2020
          </span>
          <span className={css.year} style={{ left: 0, right: 0, textAlign: "center" }}>
            Drawn week by week
          </span>
          <span className={css.year} style={{ right: 0 }}>
            Dec 2026
          </span>
          <span className={css.legend}>
            <i style={{ background: TEAL }} /> Hansei <i style={{ background: RED }} /> Just holding
          </span>
          <div ref={rule} className={css.rule} aria-hidden />
          <div ref={tip} className={css.tip} aria-hidden>
            <b />
            <span />
            <span />
          </div>
        </div>

        <div ref={words} className={css.hanseiText}>
          <h2 id="hansei-title" className={css.display} data-fall>
            {hansei.name}
          </h2>
          <p className={css.lead} data-fall>
            {hansei.lead}
          </p>
          <div className={css.beats}>
            {hansei.beats.map((b, i) => (
              <div key={b.title} className={css.beat} data-on={beat === i} data-fall={beat === i ? "" : undefined}>
                <h3 className={css.title}>{b.title}</h3>
                <p>{b.body}</p>
              </div>
            ))}
          </div>
          <p className={css.small} data-fall>
            {hansei.award}. {hansei.note}
          </p>
          <Links items={hansei.links} />
        </div>
      </div>
    </section>
  );
}
