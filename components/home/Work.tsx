"use client";

// A station departures board. Scrolling flips it from one stop of the route to the next, and the
// page's sun becomes the station clock, set to Delhi.

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { work } from "@/lib/home";
import { clamp, span, useStage } from "@/components/showcase/stage";
import { createBoard } from "./board";
import s from "./home.module.css";
import c from "./work.module.css";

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
    const size = () => b.resize(window.innerHeight * 0.44);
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
                <span className={`${s.hidden} ${c.said}`}>, {x.said}</span>
              </h3>
              <p>{x.body}</p>
              {x.link && (
                <Link href={x.link.href} className={`${s.link} ${c.go}`}>
                  {x.link.label}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
