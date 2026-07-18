"use client";

import { useEffect, useRef, useState } from "react";

/**
 * CustomCursor — a precise dot plus a smoothed, lagging ring. The ring swells
 * and the label appears over elements marked with [data-cursor] (or native
 * links/buttons). Only enabled on fine-pointer devices; native cursor is hidden
 * via the `cursor-hidden` body class so no-JS users keep a normal cursor.
 */
export default function CustomCursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState("");
  const [hovering, setHovering] = useState(false);
  const [down, setDown] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const still = new URLSearchParams(window.location.search).has("still");
    if (!fine || still) return;
    setEnabled(true);
    document.body.classList.add("cursor-hidden");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const ring = { x: pos.x, y: pos.y };

    const move = (e: PointerEvent) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) translate(-50%, -50%)`;
      }
      const el = (e.target as HTMLElement)?.closest(
        "a, button, [data-cursor], input, textarea"
      ) as HTMLElement | null;
      if (el) {
        setHovering(true);
        setLabel(el.getAttribute("data-cursor") || "");
      } else {
        setHovering(false);
        setLabel("");
      }
    };
    const dn = () => setDown(true);
    const up = () => setDown(false);

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", dn);
    window.addEventListener("pointerup", up);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      ring.x += (pos.x - ring.x) * 0.18;
      ring.y += (pos.y - ring.y) * 0.18;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x}px, ${ring.y}px, 0) translate(-50%, -50%)`;
      }
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", dn);
      window.removeEventListener("pointerup", up);
      document.body.classList.remove("cursor-hidden");
    };
  }, []);

  if (!enabled) return null;

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999]">
      {/* dot */}
      <div
        ref={dotRef}
        className="fixed left-0 top-0 h-1.5 w-1.5 rounded-full bg-white mix-blend-difference"
        style={{
          transition: "opacity .2s",
          opacity: hovering ? 0 : 1,
        }}
      />
      {/* ring */}
      <div
        ref={ringRef}
        className="fixed left-0 top-0 flex items-center justify-center rounded-full border border-white/70 mix-blend-difference"
        style={{
          width: hovering ? 64 : 30,
          height: hovering ? 64 : 30,
          transition:
            "width .25s cubic-bezier(.2,.8,.2,1), height .25s cubic-bezier(.2,.8,.2,1), background-color .25s, border-color .25s",
          transform: "translate(-50%,-50%)",
          backgroundColor: down
            ? "rgba(255,255,255,0.18)"
            : hovering
            ? "rgba(255,255,255,0.06)"
            : "transparent",
          scale: down ? "0.82" : "1",
        }}
      >
        {label && (
          <span className="select-none text-[8px] font-mono uppercase tracking-[0.2em] text-white">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
