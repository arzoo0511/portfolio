"use client";

// The finished site sits under its own blueprint. The cursor is an eraser, and
// scrolling sweeps across too, so touch and keyboard visitors get there as well.

import Image from "next/image";
import { useCallback, useEffect, useRef } from "react";
import { nomly } from "@/lib/showcase";
import { clamp, pointer, useStage } from "./stage";
import { Links } from "./ui";
import css from "./showcase.module.css";

const SHOT = { w: 1859, h: 945 }; // the size nomly.png was captured at
const PAPER = "#1d50b8";

function drawBlueprint(g: CanvasRenderingContext2D, w: number, h: number) {
  const k = Math.max(w / SHOT.w, h / SHOT.h);
  const ox = (w - SHOT.w * k) / 2;
  const X = (v: number) => ox + v * k;
  const Y = (v: number) => v * k;
  g.globalCompositeOperation = "source-over";
  g.fillStyle = PAPER;
  g.fillRect(0, 0, w, h);

  g.lineWidth = 1;
  for (let i = 0, x = 0; x <= w; x += 16, i++) {
    g.strokeStyle = i % 5 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.13)";
    g.beginPath();
    g.moveTo(x + 0.5, 0);
    g.lineTo(x + 0.5, h);
    g.stroke();
  }
  for (let i = 0, y = 0; y <= h; y += 16, i++) {
    g.strokeStyle = i % 5 ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.13)";
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(w, y + 0.5);
    g.stroke();
  }

  const line = "rgba(255,255,255,0.92)";
  g.strokeStyle = line;
  g.fillStyle = line;
  g.lineWidth = Math.max(1.2, 1.8 * k);
  const box = (x: number, y: number, bw: number, bh: number, r = 0) => {
    g.beginPath();
    g.roundRect(X(x), Y(y), bw * k, bh * k, r * k);
    g.stroke();
  };
  const seg = (...p: number[]) => {
    g.beginPath();
    g.moveTo(X(p[0]), Y(p[1]));
    for (let i = 2; i < p.length; i += 2) g.lineTo(X(p[i]), Y(p[i + 1]));
    g.stroke();
  };
  const size = Math.max(11, 17 * k);
  const note = (text: string, x: number, y: number, align: CanvasTextAlign = "left") => {
    g.font = `500 ${size}px "JetBrains Mono", monospace`;
    g.textAlign = align;
    const m = g.measureText(text);
    const x0 = align === "center" ? X(x) - m.width / 2 : align === "right" ? X(x) - m.width : X(x);
    g.fillStyle = PAPER;
    g.fillRect(x0 - 5, Y(y) - size, m.width + 10, size * 1.4);
    g.fillStyle = line;
    g.fillText(text, X(x), Y(y));
  };
  const dim = (x1: number, x2: number, y: number, text: string) => {
    seg(x1, y, x2, y);
    for (const x of [x1, x2]) seg(x, y - 9, x, y + 9);
    note(text, (x1 + x2) / 2, y + 6, "center");
  };

  /* header */
  seg(0, 82, SHOT.w, 82);
  seg(346, 50, 346, 38, 358, 29, 370, 38, 370, 50, 346, 50);
  box(378, 30, 60, 22, 4);
  box(844, 32, 104, 20, 4);
  box(1479, 24, 82, 36, 9);
  box(1415, 32, 40, 20, 4);

  /* search */
  box(569, 139, 768, 70, 35);
  seg(824, 152, 824, 196);
  seg(1080, 152, 1080, 196);
  g.beginPath();
  g.arc(X(1290), Y(174), 22 * k, 0, 7);
  g.stroke();
  note("where", 594, 180);
  note("when", 850, 180);
  note("who", 1106, 180);

  /* categories and filters */
  for (const x of [375, 451, 532, 609, 686]) {
    box(x - 11, 286, 22, 20, 4);
    seg(x - 26, 344, x + 26, 344);
  }
  seg(345, 345, 1398, 345);
  box(1112, 284, 171, 39, 20);
  box(1299, 284, 99, 39, 20);
  box(1411, 289, 150, 42, 20);

  /* cards */
  for (const x of [345, 655, 965, 1275]) {
    for (const y of [370, 775]) {
      box(x, y, 286, 286, 12);
      g.globalAlpha = 0.4;
      seg(x, y, x + 286, y + 286);
      seg(x + 286, y, x, y + 286);
      g.globalAlpha = 1;
      g.beginPath();
      g.arc(X(x + 257), Y(y + 30), 9 * k, 0, 7);
      g.stroke();
    }
    seg(x, 675, x + 90, 675);
    seg(x, 699, x + 230, 699);
    seg(x, 725, x + 70, 725);
  }

  /* the engineering */
  dim(345, 631, 758, "286");
  dim(655, 941, 758, "286");
  note("a.check_in < b.check_out", 798, 502, "center");
  note("AND b.check_in < a.check_out", 798, 530, "center");
  note("one lock: check, then insert", 1108, 516, "center");
  note("index (listing_id, check_in, check_out)", 953, 240, "center");
  note("JWT + bcrypt", 1520, 108, "center");
}

export default function Nomly() {
  const root = useRef<HTMLElement>(null);
  const frame = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const eraser = useRef<HTMLDivElement>(null);
  const prev = useRef({ x: -1, y: -1, sx: 0, sy: 0, swept: 0 });

  const draw = useCallback(() => {
    const c = canvas.current;
    const box = frame.current;
    if (!c || !box) return;
    const w = box.clientWidth;
    const h = box.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = w * dpr;
    c.height = h * dpr;
    const g = c.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawBlueprint(g, w, h);
    prev.current.swept = 0;
  }, []);

  useEffect(() => {
    let alive = true;
    draw();
    document.fonts.load('500 16px "JetBrains Mono"').then(() => alive && prev.current.swept === 0 && draw(), () => {});
    const box = frame.current;
    if (!box) return;
    let w = box.clientWidth;
    const ro = new ResizeObserver(() => {
      if (box.clientWidth === w) return;
      w = box.clientWidth;
      draw();
    });
    ro.observe(box);
    return () => {
      alive = false;
      ro.disconnect();
    };
  }, [draw]);

  const wipe = (x0: number, y0: number, x1: number, y1: number, r: number) => {
    const g = canvas.current?.getContext("2d");
    if (!g) return;
    g.globalCompositeOperation = "destination-out";
    g.lineCap = "round";
    g.lineJoin = "round";
    g.lineWidth = r * 2;
    g.strokeStyle = "#000";
    g.beginPath();
    g.moveTo(x0, y0);
    g.lineTo(x1, y1 + 0.01);
    g.stroke();
  };

  useStage(
    root,
    ({ p, w, reduced }) => {
      const box = frame.current;
      if (!box) return;
      const r = box.getBoundingClientRect();
      const s = prev.current;
      const R = w < 768 ? 34 : 62;

      /* the cursor */
      const x = pointer.x - r.left;
      const y = pointer.y - r.top;
      const over = pointer.x > -999 && x > -R && y > -R && x < r.width + R && y < r.height + R;
      if (over && s.x >= 0) wipe(s.x, s.y, x, y, R);
      s.x = over ? x : -1;
      s.y = y;
      if (eraser.current) {
        eraser.current.style.opacity = over && w >= 768 ? "1" : "0";
        eraser.current.style.transform = `translate(${x - R}px, ${y - R}px)`;
      }

      /* the scroll: one zigzag, top to bottom */
      const goal = reduced ? 1 : clamp((p - 0.42) / 0.5);
      const rows = 5;
      const at = (q: number): [number, number] => {
        const f = q * rows;
        const i = Math.min(Math.floor(f), rows - 1);
        const u = f - i;
        return [(i % 2 ? 1 - u : u) * r.width, ((i + 0.5 + (u - 0.5) * 0.5) / rows) * r.height];
      };
      while (s.swept < goal) {
        const next = Math.min(goal, s.swept + 0.008);
        const [ax, ay] = at(s.swept);
        const [bx, by] = at(next);
        wipe(ax, ay, bx, by, (r.height / rows) * 0.85);
        s.swept = next;
      }
      // Going back up redraws the plan, ready to be wiped again.
      if (p < 0.03 && s.swept > 0) draw();
    },
    { still: 1, smooth: 12 },
  );

  return (
    <section ref={root} className={css.stage} style={{ "--len": 280 } as React.CSSProperties} data-nav-bg={PAPER} data-nav-ink="#ffffff" id="nomly" aria-labelledby="nomly-title">
      <div className={`${css.pin} ${css.nomly}`}>
        <div className={css.nomlyText}>
          <div>
            <h2 id="nomly-title" className={css.display} data-fall>
              {nomly.name}
            </h2>
            <p className={css.lead} data-fall>
              {nomly.lead}
            </p>
          </div>
          <div>
            <p data-fall>{nomly.body}</p>
            <p className={css.small} data-fall>
              {nomly.stack}
            </p>
            <Links items={nomly.links} />
          </div>
        </div>
        <div ref={frame} className={css.sheet} data-fall>
          <Image src="/projects/nomly.png" alt="The Nomly home page: a search bar above a grid of places to stay" fill sizes="(min-width: 1300px) 1240px, 94vw" className={css.sheetImg} />
          <canvas ref={canvas} className={css.canvas} aria-hidden />
          <div ref={eraser} className={css.eraser} aria-hidden />
        </div>
      </div>
    </section>
  );
}
