"use client";

// The home page prints in three inks. There are two sets: butter, raspberry and
// eggplant, or lime, fuchsia and forest. Swapping them fades every canvas and
// every CSS colour together.

import { useSyncExternalStore } from "react";
import { clamp, ease, onTick } from "@/components/showcase/stage";

export type RGB = [number, number, number];
export type InkName = "dusk" | "neon";
type Inks = { hi: RGB; mid: RGB; hot: RGB; lo: RGB; paper: RGB };

const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as RGB;
/** `hi` light, `mid` strong (safe behind text), `hot` its brighter version for shapes, `lo` dark. */
export const SETS: Record<InkName, Inks> = {
  dusk: { hi: rgb("#ffe59a"), mid: rgb("#c4124f"), hot: rgb("#e8265f"), lo: rgb("#2f0f39"), paper: rgb("#fff5d6") },
  neon: { hi: rgb("#c9f73c"), mid: rgb("#c4007c"), hot: rgb("#ff1fa3"), lo: rgb("#0b3a29"), paper: rgb("#f2ffcf") },
};
const KEYS = ["hi", "mid", "hot", "lo", "paper"] as const;

/** The colours on screen right now. `hard` is 0 for soft grain, 1 for printed lines. */
export const ink: Inks & { hard: number } = { ...structuredClone(SETS.dusk), hard: 0 };
export const css = (c: RGB, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;

let name: InkName = "dusk";
let stop: (() => void) | null = null;
const subs = new Set<() => void>();

function paint(el: HTMLElement) {
  for (const k of KEYS) el.style.setProperty(`--${k}`, css(ink[k]));
}

export function setInk(next: InkName, now = false) {
  if (next === name && !now) return;
  name = next;
  try {
    localStorage.setItem("ink", next);
  } catch {}
  subs.forEach((f) => f());
  const el = document.documentElement;
  const from = structuredClone(ink);
  const to = SETS[next];
  let u = now ? 1 : 0;
  stop?.();
  const step = (dt: number) => {
    u = clamp(u + dt / 0.8);
    const k = ease(u);
    for (const key of KEYS) for (let i = 0; i < 3; i++) ink[key][i] = from[key][i] + (to[key][i] - from[key][i]) * k;
    ink.hard = from.hard + ((next === "neon" ? 1 : 0) - from.hard) * k;
    paint(el);
    if (u >= 1) {
      stop?.();
      stop = null;
    }
  };
  if (now) step(0);
  else stop = onTick((_, dt) => step(dt));
}
export const flipInk = () => setInk(name === "dusk" ? "neon" : "dusk");

/** Puts the last choice back, and clears the variables when the page is left. */
export function mountInk() {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem("ink");
  } catch {}
  setInk(saved === "neon" ? "neon" : "dusk", true);
  return () => {
    stop?.();
    stop = null;
    for (const k of KEYS) document.documentElement.style.removeProperty(`--${k}`);
  };
}

export const useInk = () =>
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => name,
    () => "dusk" as InkName,
  );
