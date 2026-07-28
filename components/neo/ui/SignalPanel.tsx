"use client";

import { useEffect, useRef } from "react";

/**
 * SignalPanel — a small live "telemetry" readout: one calm, gradient
 * waveform trace that amplitude-modulates gently toward the cursor's
 * horizontal position. Built from the same instrumentation language as the
 * site's boot log and identity panel, but tied to what she actually builds
 * — a training signal, not a mascot. Deliberately restrained: a single
 * line, low amplitude, slow motion.
 */
export function SignalPanel() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      new URLSearchParams(window.location.search).has("still");

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      // measure the canvas element's own box — not an ancestor's, which
      // previously included the label row + padding and made the drawing
      // buffer (and therefore the line) balloon past the visible card
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let targetMx = 0.5;
    let mx = 0.5;
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      targetMx = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    const grad = () => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "#e8c88a");
      g.addColorStop(0.5, "#a78bfa");
      g.addColorStop(1, "#4fe0e6");
      return g;
    };

    let raf = 0;
    const start = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      mx += (targetMx - mx) * 0.04;
      const t = (now - start) / 1000;
      ctx.clearRect(0, 0, w, h);

      const amp = h * 0.18 * (0.7 + mx * 0.5);
      ctx.beginPath();
      ctx.strokeStyle = grad();
      ctx.globalAlpha = 0.85;
      ctx.lineWidth = 1.5;
      ctx.lineJoin = "round";
      for (let x = 0; x <= w; x += 3) {
        const envelope = Math.sin((x / w) * Math.PI); // tapers to 0 at both edges
        const y =
          h / 2 +
          (Math.sin(x * 0.045 + t * 0.7) * 0.7 +
            Math.sin(x * 0.02 + t * 1.1 + 1.5) * 0.3) *
            amp *
            envelope;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.globalAlpha = 1;

      if (reduced) cancelAnimationFrame(raf);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <div className="glass-soft w-full max-w-[15rem] overflow-hidden rounded-2xl px-4 py-3.5">
      <div className="flex items-center justify-between font-mono text-[9px] uppercase tracking-[0.2em] text-white/40">
        <span className="flex items-center gap-1.5">
          <span className="h-1 w-1 animate-pulse rounded-full bg-emerald-400" />
          live signal
        </span>
        <span className="text-white/25">policy / reward</span>
      </div>
      <canvas ref={canvasRef} className="mt-2.5 block h-8 w-full" aria-hidden />
    </div>
  );
}
