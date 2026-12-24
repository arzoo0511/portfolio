"use client";

// Dino, small, in the corner of the home and résumé pages. Open it to talk or to be taken somewhere.

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { clamp, damp, lerp, onTick, pointer } from "@/components/showcase/stage";
import { Talk } from "@/components/dino/Talk";
import { useDino } from "@/components/dino/useDino";
import { mouth } from "@/components/dino/voice";
import c from "./dock.module.css";

const ASKS = ["Show me the projects", "Where has Arzoo worked?", "Take me to the papers", "Play the music", "Tell me a joke"];

export default function Dock({ always = false }: { /** For a page with no scrolling to do. */ always?: boolean }) {
  const d = useDino();
  const [open, setOpen] = useState(false);
  const [away, setAway] = useState(true);
  const face = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const phase = useRef(d.phase);
  const { phase: now, tell, turn } = d;
  useEffect(() => {
    phase.current = now;
  }, [now]);

  useEffect(() => {
    let blink = 3;
    let [x, y, h] = [0, 0, 1];
    return onTick((_, dt) => {
      const el = face.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const look = pointer.seen;
      x = lerp(x, look ? clamp((pointer.x - r.left - r.width / 2) / 420, -1, 1) : 0, damp(8, dt));
      y = lerp(y, look ? clamp((pointer.y - r.top - r.height / 2) / 420, -1, 1) : 0, damp(8, dt));
      blink -= dt;
      if (blink < -0.12) blink = 2 + Math.random() * 4;
      h = lerp(h, blink < 0 ? 0.08 : phase.current === "thinking" ? 0.45 : 1 + mouth.level * 0.5, damp(24, dt));
      el.style.setProperty("--x", `${(x * 6).toFixed(1)}px`);
      el.style.setProperty("--y", `${(y * 6).toFixed(1)}px`);
      el.style.setProperty("--h", h.toFixed(2));
    });
  }, []);

  /* Out of the way at the top of a long page, and while the big Dino is on screen. */
  useEffect(() => {
    let wait = 0;
    return onTick((_, dt) => {
      wait -= dt;
      if (wait > 0) return;
      wait = 0.2;
      const big = document.getElementById("dino");
      const after = big?.nextElementSibling;
      const H = window.innerHeight;
      const seen = !!big && !!after && big.getBoundingClientRect().top < H * 0.75 && after.getBoundingClientRect().bottom > H * 0.35;
      setAway((!always && window.scrollY < H * 0.6) || seen);
    });
  }, [always]);

  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      face.current?.focus();
    };
    window.addEventListener("keydown", key);
    panel.current?.querySelector("input")?.focus({ preventScroll: true });
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  return (
    <div className={c.dock} data-away={away && !open} data-open={open}>
      {open && (
        <div ref={panel} className={c.panel} role="dialog" aria-label="Talk to Dino">
          <p className={c.reply} aria-live="polite">
            {now === "thinking" ? "…" : turn ? turn.line.text : "Hi. I’m Dino. Say where you want to go."}
          </p>
          <Talk d={d} className={c.talk} />
          <div className={c.asks}>
            {ASKS.map((a) => (
              <button key={a} type="button" onClick={() => tell(a)}>
                {a}
              </button>
            ))}
          </div>
        </div>
      )}
      <button ref={face} type="button" className={c.face} onClick={() => setOpen(!open)} aria-expanded={open} aria-label={open ? "Close Dino" : "Talk to Dino"} tabIndex={away && !open ? -1 : 0}>
        <i />
        <i />
        {open && <X className={c.close} size={18} strokeWidth={3} aria-hidden />}
      </button>
    </div>
  );
}
