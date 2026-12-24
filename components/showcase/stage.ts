"use client";

// Shared engine for the home page and /projects scenes: one animation loop, one pointer, and a
// hook that turns "how far have I scrolled through this section" into 0..1.

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Progress of p through the window [a, b], clamped to 0..1. */
export const span = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
export const ease = (t: number) => t * t * (3 - 2 * t);
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/** Frame-rate independent smoothing factor. */
export const damp = (rate: number, dt: number) => 1 - Math.exp(-rate * dt);

/* ------------------------------------------------------------------ ticker */

type Tick = (t: number, dt: number) => void;
const subs = new Set<Tick>();
let raf = 0;
let last = 0;

function loop(now: number) {
  const dt = Math.min((now - last) / 1000, 0.05);
  last = now;
  subs.forEach((fn) => {
    try {
      fn(now / 1000, dt);
    } catch (err) {
      // One broken scene must not freeze all the others.
      subs.delete(fn);
      console.error("A scene stopped.", err);
    }
  });
  raf = requestAnimationFrame(loop);
}

export function onTick(fn: Tick) {
  subs.add(fn);
  if (subs.size === 1) {
    last = performance.now();
    raf = requestAnimationFrame(loop);
  }
  return () => {
    subs.delete(fn);
    if (subs.size === 0) cancelAnimationFrame(raf);
  };
}

/* ----------------------------------------------------------------- pointer */

export const pointer = { x: -9999, y: -9999, seen: false };

if (typeof window !== "undefined") {
  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.seen = true;
    },
    { passive: true },
  );
  // A lifted finger is not a cursor: stop scenes reacting to where it last was.
  const clear = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") {
      pointer.x = -9999;
      pointer.y = -9999;
      pointer.seen = false;
    }
  };
  window.addEventListener("pointerup", clear, { passive: true });
  window.addEventListener("pointercancel", clear, { passive: true });
}

/** Phones and upright tablets: text sits under the object, not beside it. Matches the CSS. */
export const isNarrow = (w: number, h: number) => w < 768 || (w <= 1100 && h > w);
export const NAV = 68;

/* ---------------------------------------------------------- reduced motion */

const QUERY = "(prefers-reduced-motion: reduce)";
export function useReducedMotion() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(QUERY).matches,
    () => false,
  );
}

/* ------------------------------------------------------------------- stage */

export type Frame = {
  /** Smoothed scroll progress through the section, 0..1. */
  p: number;
  t: number;
  dt: number;
  /** Viewport size of the pinned stage. */
  w: number;
  h: number;
  reduced: boolean;
};

/**
 * Calls `cb` every frame while the section is on screen. With reduced motion the
 * section is not pinned, so progress is held at `still`: a pose worth looking at.
 */
export function useStage(
  ref: RefObject<HTMLElement | null>,
  cb: (f: Frame) => void,
  { still = 0.5, smooth = 9 }: { still?: number; smooth?: number } = {},
) {
  const reduced = useReducedMotion();
  const saved = useRef(cb);
  useEffect(() => {
    saved.current = cb;
  });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let p = -1;
    let stop: (() => void) | null = null;

    const tick: Tick = (t, dt) => {
      if (!el.isConnected) return; // the page is being left
      const r = el.getBoundingClientRect();
      const h = window.innerHeight;
      const target = reduced ? still : clamp(-r.top / Math.max(1, r.height - h));
      p = p < 0 ? target : lerp(p, target, damp(smooth, dt));
      if (Math.abs(p - target) < 0.00005) p = target;
      saved.current({ p, t, dt, w: r.width, h, reduced });
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !stop) stop = onTick(tick);
        else if (!entry.isIntersecting && stop) {
          stop();
          stop = null;
          p = -1;
        }
      },
      { rootMargin: "5% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      stop?.();
    };
  }, [ref, reduced, still, smooth]);
}

/* ------------------------------------------------------------- 3D scenes */

/**
 * Loads a three.js scene only when its section is about a screen away, keeps it
 * sized to its canvas, and tears it down on unmount. Returns null until ready,
 * and stays null if WebGL is unavailable (the page text still stands on its own).
 */
export function useScene<T extends { resize: (w: number, h: number, dpr: number) => void; warm: () => Promise<unknown>; dispose: () => void }>(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  load: () => Promise<(canvas: HTMLCanvasElement) => T | Promise<T>>,
) {
  const scene = useRef<T | null>(null);
  const loader = useRef(load);

  useEffect(() => {
    const slot = canvasRef.current?.parentElement;
    const template = canvasRef.current;
    if (!slot || !template) return;
    let dead = false;
    let live: T | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let warm: Promise<unknown> = Promise.resolve();

    const size = () => {
      if (!live || !canvas) return;
      const w = slot.clientWidth;
      const h = slot.clientHeight;
      const cap = w < 768 ? 1.75 : 1.5;
      if (w && h) live.resize(w, h, Math.min(window.devicePixelRatio || 1, cap));
    };
    const ro = new ResizeObserver(size);

    const io = new IntersectionObserver(
      async ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        try {
          const create = await loader.current();
          if (dead) return;
          // A fresh canvas per mount: a WebGL context cannot be revived once lost.
          canvas = template.cloneNode() as HTMLCanvasElement;
          template.style.display = "none";
          slot.insertBefore(canvas, template);
          live = await create(canvas); // big scenes build themselves over several frames
          if (dead) return live.dispose();
          size();
          ro.observe(slot);
          // Shaders compile in the background, so the first frame does not stall the scroll.
          warm = live.warm();
          await warm;
          if (!dead) scene.current = live;
        } catch (err) {
          console.warn("3D scene unavailable, showing the text version.", err);
          canvas?.remove();
        }
      },
      { rootMargin: "120% 0px" },
    );
    io.observe(slot);

    return () => {
      dead = true;
      io.disconnect();
      ro.disconnect();
      warm.catch(() => {}).then(() => live?.dispose());
      canvas?.remove();
      template.style.display = "";
      scene.current = null;
    };
  }, [canvasRef]);

  return scene;
}
