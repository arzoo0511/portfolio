"use client";

// The real PDF, printed one ink at a time by three rollers when the page opens, and again
// when the colours are swapped. Each plate is a mask cut from the document by
// scripts/resume_plates.py, so it always takes the page's colours.

import { useEffect, useRef, type CSSProperties, type PointerEvent } from "react";
import { profile, repo } from "@/lib/data";
import { copy, pdf } from "@/lib/resume";
import { ease, lerp, onTick, span, useReducedMotion } from "@/components/showcase/stage";
import Dock from "@/components/home/Dock";
import { useGround } from "@/components/home/useGround";
import s from "@/components/home/home.module.css";
import c from "./resume.module.css";

/** When each roller runs, as a share of the whole print, and how far off it lands, as a share of the sheet's width. */
const PLATES = [
  { name: "rules", ink: "var(--hot)", from: 0, to: 0.4, off: [-0.006, 0.003] },
  { name: "heads", ink: "var(--mid)", from: 0.22, to: 0.64, off: [0.005, -0.004] },
  { name: "text", ink: "var(--lo)", from: 0.44, to: 0.88, off: [0.002, 0.005] },
] as const;
const SECONDS = 4.6;
const ZOOM = 2.7;
const TILT = 0.0262; // the sheet's 1.5 degrees

function Plates() {
  return PLATES.map((p) => <i key={p.name} className={c.plate} data-plate={p.name} style={{ background: p.ink, "--plate": `url(/resume/${p.name}.webp)` } as CSSProperties} />);
}

/** Runs the rollers over the sheet. */
function usePrint() {
  const sheet = useRef<HTMLAnchorElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = sheet.current!;
    if (reduced) {
      el.dataset.print = "done";
      return;
    }
    const plates = [...el.querySelectorAll<HTMLElement>(`:scope > .${c.plate}`)];
    const rollers = [...el.querySelectorAll<HTMLElement>(`:scope > .${c.roller}`)];
    let stop: (() => void) | null = null;

    const run = () => {
      stop?.();
      let p = 0;
      el.dataset.print = "on";
      const off = onTick((_, dt) => {
        p = Math.min(1, p + Math.min(dt, 0.034) / SECONDS);
        const [wide, tall] = [el.offsetWidth, el.offsetHeight];
        const snap = 1 - ease(span(p, 0.9, 1));
        PLATES.forEach((plate, i) => {
          const u = span(p, plate.from, plate.to);
          const y = lerp(-0.16, 1.16, u) * tall;
          plates[i].style.clipPath = `inset(0 0 ${Math.max(0, tall - y).toFixed(1)}px 0)`;
          plates[i].style.transform = `translate(${(plate.off[0] * wide * snap).toFixed(2)}px, ${(plate.off[1] * wide * snap).toFixed(2)}px)`;
          rollers[i].style.transform = `translateY(${y.toFixed(1)}px)`;
          rollers[i].style.opacity = u > 0 && u < 1 ? "1" : "0";
          rollers[i].style.setProperty("--spin", `${(y * 1.5).toFixed(1)}px`);
        });
        if (p < 1) return;
        el.dataset.print = "done";
        off();
      });
      stop = off;
    };

    // Start once the plates are here, or after a moment without them.
    let gone = false;
    const ready = PLATES.map((p) => {
      const img = new Image();
      img.src = `/resume/${p.name}.webp`;
      return img.decode().catch(() => {});
    });
    void Promise.race([Promise.all(ready), new Promise((r) => setTimeout(r, 3000))]).then(() => {
      if (!gone) run();
    });
    window.addEventListener("home:ink", run);
    return () => {
      gone = true;
      stop?.();
      window.removeEventListener("home:ink", run);
    };
  }, [reduced]);

  return sheet;
}

export default function Resume() {
  const { root, canvas } = useGround();
  const sheet = usePrint();
  const glass = useRef<HTMLSpanElement>(null);

  /* A printer's loupe, for a mouse. */
  const peer = (e: PointerEvent) => {
    const g = glass.current;
    const el = sheet.current;
    if (!g || !el || e.pointerType !== "mouse") return;
    // offsetX would jump between children, so undo the sheet's own small tilt instead
    const r = el.getBoundingClientRect();
    const [dx, dy] = [e.clientX - r.left - r.width / 2, e.clientY - r.top - r.height / 2];
    const x = dx * Math.cos(TILT) - dy * Math.sin(TILT) + el.offsetWidth / 2;
    const y = dx * Math.sin(TILT) + dy * Math.cos(TILT) + el.offsetHeight / 2;
    g.style.setProperty("--x", `${x}px`);
    g.style.setProperty("--y", `${y}px`);
    g.style.setProperty("--w", `${el.offsetWidth * ZOOM}px`);
    g.style.setProperty("--zoom", String(ZOOM));
  };

  return (
    <main ref={root} className={`${s.home} ${c.page}`}>
      <canvas ref={canvas} className={s.ground} aria-hidden />
      <section className={`${c.press} ${s.onLo}`} data-ground="lo" aria-labelledby="resume-title">
        <div className={c.take}>
          <h1 id="resume-title" className={s.title}>
            {copy.title}
          </h1>
          <p className={`${s.lead} ${c.lead}`}>{copy.lead}</p>
          <div className={c.get}>
            <a href={pdf.href} download className={c.button}>
              {copy.get}
            </a>
            <a href={pdf.href} target="_blank" rel="noopener noreferrer" className={s.link}>
              {copy.open}
            </a>
          </div>
          <p className={c.size}>{pdf.size}</p>
        </div>
        <div className={c.stand}>
          <i className={`${s.sun} ${c.sun}`} data-sun="hi,hot" />
          <a ref={sheet} className={c.sheet} href={pdf.href} target="_blank" rel="noopener noreferrer" aria-label="Open the résumé PDF" onPointerMove={peer} onPointerEnter={peer}>
            <Plates />
            {PLATES.map((p) => (
              <i key={p.name} className={c.roller} style={{ "--ink": p.ink } as CSSProperties} />
            ))}
            <span ref={glass} className={c.glass} aria-hidden>
              <span>
                <Plates />
              </span>
            </span>
          </a>
        </div>
      </section>
      <footer className={c.end}>
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <button type="button" onClick={() => window.dispatchEvent(new Event("home:ink"))}>
          Swap the colours
        </button>
        <a href={repo.url} target="_blank" rel="noopener noreferrer">
          Source on GitHub
        </a>
      </footer>
      <Dock always />
    </main>
  );
}
