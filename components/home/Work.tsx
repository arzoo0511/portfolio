"use client";

// A station departures board. Scrolling flips it from one job to the next, and the
// page's sun becomes the station clock, set to Delhi.

import { useEffect, useRef, useState } from "react";
import { work } from "@/lib/home";
import { clamp, span, useStage } from "@/components/showcase/stage";
import { css as paint, ink, type RGB } from "./ink";
import s from "./home.module.css";
import c from "./work.module.css";

const COLS = 21;
const ROWS = 4;
const SET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&–/.";
const FLIP = 0.062;
const mix = (a: RGB, b: RGB, k: number) => a.map((v, i) => v + (b[i] - v) * k) as RGB;

type Cell = { now: number; next: number; goal: number; left: number; u: number; wait: number };

function createBoard(canvas: HTMLCanvasElement) {
  const g = canvas.getContext("2d")!;
  const cells: Cell[] = Array.from({ length: COLS * ROWS }, () => ({ now: 0, next: 0, goal: 0, left: 0, u: 0, wait: 0 }));
  let W = 0;
  let cw = 0;
  let ch = 0;
  let dpr = 1;
  let tint = "";
  // Every letter drawn once, in two colourings: dark flaps, and the bright bottom row.
  const sheet = document.createElement("canvas");
  const print = () => {
    const w = Math.round(cw * dpr);
    const h = Math.round(ch * dpr);
    sheet.width = w * SET.length;
    sheet.height = h * 2;
    const x = sheet.getContext("2d")!;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.font = `700 ${Math.min(h * 0.74, w * 1.2)}px Archivo`;
    for (let k = 0; k < 2; k++) {
      x.fillStyle = paint(k ? ink.hi : mix(ink.lo, ink.paper, 0.13));
      for (let i = 0; i < SET.length; i++) {
        x.beginPath();
        x.roundRect(i * w + w * 0.035, k * h + h * 0.025, w * 0.93, h * 0.95, w * 0.07);
        x.fill();
      }
      x.fillStyle = paint(k ? ink.lo : ink.hi);
      for (let i = 0; i < SET.length; i++) x.fillText(SET[i], (i + 0.5) * w, (k + 0.54) * h);
    }
  };
  return {
    resize(room: number) {
      W = canvas.parentElement!.clientWidth;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cw = W / COLS;
      ch = Math.min(cw * (W < 700 ? 2 : 1.32), room / ROWS);
      canvas.style.height = `${ch * ROWS}px`;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(ch * ROWS * dpr);
      tint = "";
    },
    show(lines: string[], instant: boolean) {
      cells.forEach((cell, i) => {
        const col = i % COLS;
        const goal = Math.max(0, SET.indexOf(lines[Math.floor(i / COLS)][col] ?? " "));
        if (goal === cell.goal && !instant) return;
        cell.goal = goal;
        if (instant) Object.assign(cell, { now: goal, next: goal, left: 0, u: 0 });
        else {
          cell.left = 3 + Math.floor(Math.random() * 6);
          cell.wait = col * 0.022 + Math.floor(i / COLS) * 0.05;
        }
      });
    },
    frame(dt: number) {
      if (cw * dpr < 1) return; // hidden, as it is with reduced motion
      const key = paint(ink.hi) + paint(ink.lo);
      if (key !== tint) {
        tint = key;
        print();
      }
      const w = Math.round(cw * dpr);
      const h = Math.round(ch * dpr);
      const half = h / 2;
      g.clearRect(0, 0, canvas.width, canvas.height);
      cells.forEach((cell, i) => {
        const x = Math.round((i % COLS) * cw * dpr);
        const y = Math.floor(i / COLS) * h;
        const v = Math.floor(i / COLS) === ROWS - 1 ? h : 0;
        if (cell.wait > 0) cell.wait -= dt;
        else if (cell.left > 0) {
          if (cell.u === 0) cell.next = cell.left === 1 ? cell.goal : 1 + Math.floor(Math.random() * 36);
          cell.u += dt / FLIP;
          if (cell.u >= 1) {
            cell.u = 0;
            cell.now = cell.next;
            cell.left--;
          }
        }
        const top = (n: number, k: number) => g.drawImage(sheet, n * w, v, w, half, x, y + half * (1 - k), w, half * k);
        const low = (n: number, k: number) => g.drawImage(sheet, n * w, v + half, w, half, x, y + half, w, half * k);
        if (cell.u === 0) {
          g.drawImage(sheet, cell.now * w, v, w, h, x, y, w, h);
        } else {
          top(cell.next, 1);
          low(cell.now, 1);
          if (cell.u < 0.5) top(cell.now, 1 - cell.u * 2);
          else low(cell.next, cell.u * 2 - 1);
        }
        g.fillStyle = paint(ink.lo, 0.75);
        g.fillRect(x, y + half - 0.75 * dpr, w, 1.5 * dpr);
      });
    },
  };
}

/** Hours, minutes and seconds in Delhi (UTC+5:30, no summer time). */
const delhi = () => (Date.now() / 1000 + 5.5 * 3600) % 86400;

export default function Work() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const hands = useRef<SVGSVGElement>(null);
  const clock = useRef<HTMLParagraphElement>(null);
  const board = useRef<ReturnType<typeof createBoard> | null>(null);
  const [step, setStep] = useState(0);
  const last = useRef(-1);

  useEffect(() => {
    const el = canvas.current!;
    const b = createBoard(el);
    const size = () => b.resize(window.innerHeight * 0.41);
    size();
    let dead = false;
    void document.fonts.load("700 60px Archivo", "AZ").then(() => !dead && size());
    board.current = b;
    const ro = new ResizeObserver(size);
    ro.observe(el.parentElement!);
    return () => {
      dead = true;
      ro.disconnect();
      board.current = null;
    };
  }, []);

  useStage(
    root,
    (f) => {
      const n = work.stops.length;
      const i = clamp(Math.floor(f.p * n), 0, n - 1);
      if (i !== last.current) {
        board.current?.show(work.stops[i].board, f.reduced);
        last.current = i;
        setStep(i);
      }
      board.current?.frame(f.dt);
      const now = delhi();
      const turn = [now / 43200, now / 3600, Math.floor(now) / 60 + (1 - Math.pow(1 - clamp((now % 1) * 4), 3)) / 60 - 1 / 60];
      if (hands.current) {
        hands.current.style.opacity = f.reduced ? "1" : String(span(f.p, 0, 0.025));
        hands.current.querySelectorAll<SVGElement>("[data-hand]").forEach((h, k) => h.setAttribute("transform", `rotate(${(turn[k] % 1) * 360} 50 50)`));
      }
      if (clock.current) {
        const text = `${String(Math.floor(now / 3600)).padStart(2, "0")}:${String(Math.floor(now / 60) % 60).padStart(2, "0")} in Delhi`;
        if (clock.current.textContent !== text) clock.current.textContent = text;
      }
    },
    { still: 0 },
  );

  return (
    <section ref={root} id="experience" className={`${c.work} ${s.onLo}`} data-ground="lo" aria-labelledby="work-title">
      <div className={`${s.pin} ${c.pin}`}>
        <div className={c.head}>
          <h2 id="work-title" className={`${s.title} ${c.title}`}>
            {work.title}
          </h2>
          <div className={c.clock}>
            <div className={c.face}>
              <i className={`${s.sun} ${c.sun}`} data-sun="hi,hot" data-solid />
              <svg ref={hands} viewBox="0 0 100 100" aria-hidden>
                {Array.from({ length: 12 }, (_, i) => (
                  <rect key={i} x="48.4" y="5" width="3.2" height={i % 3 ? 7 : 13} transform={`rotate(${i * 30} 50 50)`} />
                ))}
                <rect data-hand x="46.8" y="23" width="6.4" height="33" />
                <rect data-hand x="47.6" y="9" width="4.8" height="47" />
                <rect data-hand x="49.1" y="8" width="1.8" height="54" />
              </svg>
            </div>
            <p ref={clock} suppressHydrationWarning />
          </div>
        </div>
        <div className={c.board}>
          <canvas ref={canvas} aria-hidden />
        </div>
        <ol className={c.stops}>
          {work.stops.map((x, i) => (
            <li key={x.board[3]} data-on={i === step}>
              <h3>
                {x.title}
                <span className={s.hidden}>
                  , {x.board[0]}, {x.board[1]}, {x.board[2]}
                </span>
              </h3>
              <p>{x.body}</p>
              {x.stack.length > 0 && <p className={c.stack}>{x.stack.join(", ")}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
