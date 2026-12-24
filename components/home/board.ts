// A departures board: four rows of 21 flaps, the bottom row bright.

import { css as paint, ink, type RGB } from "./ink";

const COLS = 21;
const ROWS = 4;
const SET = " ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&–/.,%";
const FLIP = 0.062;
const mix = (a: RGB, b: RGB, k: number) => a.map((v, i) => v + (b[i] - v) * k) as RGB;

type Cell = { now: number; next: number; goal: number; left: number; u: number; wait: number };

export function createBoard(canvas: HTMLCanvasElement) {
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
