"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const LINES = [
  "> booting neural interface",
  "> loading perception modules ......... ok",
  "> mounting liquid renderer ........... ok",
  "> linking constellation graph ........ ok",
  "> arzoo.rai // online",
];

/** Preloader — a short terminal boot overlay that lifts to reveal the site. */
export default function Preloader() {
  const [done, setDone] = useState(false);
  const [pct, setPct] = useState(0);
  const [lineCount, setLineCount] = useState(0);
  const [show, setShow] = useState(true);

  useEffect(() => {
    // skip for snapshots, or if already greeted this browser session
    const still = new URLSearchParams(window.location.search).has("still");
    if (typeof window !== "undefined" && (still || sessionStorage.getItem("booted"))) {
      setShow(false);
      setDone(true);
      return;
    }
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduce ? 500 : 2100;

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min((now - start) / dur, 1);
      setPct(Math.round(p * 100));
      setLineCount(Math.floor(p * LINES.length + 0.4));
      if (p < 1) raf = requestAnimationFrame(tick);
      else finish();
    };
    raf = requestAnimationFrame(tick);

    const finish = () => {
      sessionStorage.setItem("booted", "1");
      setTimeout(() => setDone(true), 350);
    };

    const skip = () => {
      cancelAnimationFrame(raf);
      setPct(100);
      setLineCount(LINES.length);
      finish();
    };
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, []);

  useEffect(() => {
    if (done) {
      // release scroll lock
      document.body.style.overflow = "";
    } else if (show) {
      document.body.style.overflow = "hidden";
    }
  }, [done, show]);

  if (!show) return null;

  return (
    <AnimatePresence>
      {!done && (
        <motion.div
          className="fixed inset-0 z-[10000] flex flex-col items-center justify-center bg-[#050308]"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
        >
          {/* curtain split */}
          <motion.div
            className="absolute inset-x-0 top-0 h-1/2 bg-[#050308]"
            exit={{ y: "-100%" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          />
          <motion.div
            className="absolute inset-x-0 bottom-0 h-1/2 bg-[#050308]"
            exit={{ y: "100%" }}
            transition={{ duration: 0.8, ease: [0.76, 0, 0.24, 1] }}
          />

          <div className="relative z-10 w-[min(90vw,520px)] px-6">
            {/* monogram */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6 }}
              className="mb-8 flex items-center gap-4"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/15 font-display text-lg font-extrabold text-heading">
                AR
              </div>
              <div className="font-mono text-[11px] uppercase tracking-[0.4em] text-white/40">
                neural interface
              </div>
            </motion.div>

            {/* boot log */}
            <div className="min-h-[130px] space-y-1.5 font-mono text-[12px] leading-relaxed text-cyan/70">
              {LINES.slice(0, lineCount).map((l, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={i === LINES.length - 1 ? "text-gold" : ""}
                >
                  {l}
                </motion.div>
              ))}
            </div>

            {/* progress */}
            <div className="mt-8 flex items-center gap-4">
              <div className="h-px flex-1 overflow-hidden bg-white/10">
                <motion.div
                  className="h-full bg-gradient-to-r from-gold via-violet to-cyan"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="font-mono text-xs tabular-nums text-white/50">
                {String(pct).padStart(3, "0")}%
              </span>
            </div>

            <div className="mt-4 text-center font-mono text-[10px] uppercase tracking-[0.3em] text-white/25">
              click to skip
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
