"use client";

import { useEffect, useRef } from "react";
import { useDeviceTilt } from "./useDeviceTilt";
import { getPerfTier } from "./usePerfTier";

/**
 * NeuralField — a Canvas 2D constellation of drifting nodes that link to their
 * neighbours and lean toward the cursor, forming a living neural graph over the
 * liquid background. Cheap, capped, and paused when the tab is hidden.
 */

type Node = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number;
};

const PALETTE = [
  [232, 200, 138], // gold
  [167, 139, 250], // violet
  [79, 224, 230], // cyan
  [244, 114, 182], // magenta
];

type MouseState = { x: number; y: number; active: boolean };

export default function NeuralField() {
  const ref = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef<MouseState | null>(null);
  const touchActiveRef = useRef(false);
  const { tilt } = useDeviceTilt();

  // Phone tilt substitutes for cursor gravity on touch devices — only once
  // tilted meaningfully past the calibrated flat baseline, so the field
  // isn't permanently "stuck" reacting at rest, and never while a real
  // touch-drag is in progress (that always takes priority).
  useEffect(() => {
    const m = mouseRef.current;
    if (!m || touchActiveRef.current) return;
    const mag = Math.hypot(tilt.x, tilt.y);
    if (mag < 0.08) {
      m.active = false;
      return;
    }
    m.x = (0.5 + tilt.x * 0.4) * window.innerWidth;
    m.y = (0.5 + tilt.y * 0.4) * window.innerHeight;
    m.active = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tilt.x, tilt.y]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      new URLSearchParams(window.location.search).has("still");

    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes: Node[] = [];
    const mouse: MouseState = { x: -9999, y: -9999, active: false };
    mouseRef.current = mouse;

    const build = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // density scales with area but is capped for perf — lower on low-end devices
      const low = getPerfTier() === "low";
      const count = Math.min(
        low ? 45 : 110,
        Math.floor((w * h) / (low ? 26000 : 16000))
      );
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.6 + 0.6,
        hue: Math.floor(Math.random() * PALETTE.length),
      }));
    };
    build();

    const onMove = (e: PointerEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      mouse.active = true;
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType === "touch") touchActiveRef.current = true;
      onMove(e);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === "touch") touchActiveRef.current = false;
    };
    const onLeave = () => {
      mouse.active = false;
      mouse.x = -9999;
      mouse.y = -9999;
    };

    window.addEventListener("resize", build);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("pointercancel", onUp, { passive: true });
    document.addEventListener("pointerleave", onLeave);

    const LINK = 128;
    const LINK2 = LINK * LINK;

    let raf = 0;
    let running = true;
    let frameCount = 0;

    const step = () => {
      if (!running) return;
      raf = requestAnimationFrame(step);

      frameCount++;
      if (getPerfTier() === "low" && frameCount % 2 === 0) return;

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];

        if (!reduced) {
          n.x += n.vx;
          n.y += n.vy;
        }

        // gentle cursor gravity
        if (mouse.active) {
          const dx = mouse.x - n.x;
          const dy = mouse.y - n.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 220 * 220 && d2 > 1) {
            const f = 26 / d2;
            n.vx += dx * f;
            n.vy += dy * f;
          }
        }

        // friction + speed clamp
        n.vx *= 0.985;
        n.vy *= 0.985;
        const sp = Math.hypot(n.vx, n.vy);
        if (sp > 1.4) {
          n.vx = (n.vx / sp) * 1.4;
          n.vy = (n.vy / sp) * 1.4;
        }

        // wrap
        if (n.x < -20) n.x = w + 20;
        if (n.x > w + 20) n.x = -20;
        if (n.y < -20) n.y = h + 20;
        if (n.y > h + 20) n.y = -20;
      }

      // links
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < LINK2) {
            const alpha = (1 - d2 / LINK2) * 0.5;
            const c = PALETTE[a.hue];
            ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${alpha * 0.4})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // link to cursor
      if (mouse.active) {
        for (let i = 0; i < nodes.length; i++) {
          const a = nodes[i];
          const dx = a.x - mouse.x;
          const dy = a.y - mouse.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 200 * 200) {
            const alpha = (1 - d2 / (200 * 200)) * 0.6;
            ctx.strokeStyle = `rgba(232,200,138,${alpha})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(mouse.x, mouse.y);
            ctx.stroke();
          }
        }
      }

      // nodes
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const c = PALETTE[n.hue];
        ctx.beginPath();
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},0.85)`;
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    if (reduced) {
      // draw a single static frame
      step();
      running = false;
      cancelAnimationFrame(raf);
    } else {
      raf = requestAnimationFrame(step);
    }

    const onVis = () => {
      if (document.hidden) {
        running = false;
        cancelAnimationFrame(raf);
      } else if (!reduced) {
        running = true;
        raf = requestAnimationFrame(step);
      }
    };
    document.addEventListener("visibilitychange", onVis);

    return () => {
      running = false;
      cancelAnimationFrame(raf);
      mouseRef.current = null;
      window.removeEventListener("resize", build);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[1] h-full w-full"
    />
  );
}
