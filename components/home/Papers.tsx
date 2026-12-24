"use client";

// Each paper is LaTeX until the scroll compiles it. Then somebody annotates it in
// pencil, and it gets its stamp.

import { useRef, useState } from "react";
import { papers } from "@/lib/home";
import { ease, lerp, span, useStage } from "@/components/showcase/stage";
import s from "./home.module.css";
import c from "./papers.module.css";

type Paper = (typeof papers.list)[number];

/* ---------------------------------------------------------------- formulas */
function Formula({ kind }: { kind: Paper["formula"] }) {
  if (kind === "clip")
    return (
      <math display="block" aria-label="L of theta equals the expected value of the minimum of r times A, and r clipped to one plus or minus epsilon, times A">
        <mi>L</mi><mo>(</mo><mi>θ</mi><mo>)</mo><mo>=</mo>
        <msub><mover><mi mathvariant="normal">𝔼</mi><mo>^</mo></mover><mi>t</mi></msub>
        <mo>[</mo><mi mathvariant="normal">min</mi><mo>(</mo>
        <msub><mi>r</mi><mi>t</mi></msub><msub><mover><mi>A</mi><mo>^</mo></mover><mi>t</mi></msub><mo>,</mo>
        <mi mathvariant="normal">clip</mi><mo>(</mo><msub><mi>r</mi><mi>t</mi></msub><mo>,</mo><mn>1</mn><mo>−</mo><mi>ε</mi><mo>,</mo><mn>1</mn><mo>+</mo><mi>ε</mi><mo>)</mo>
        <msub><mover><mi>A</mi><mo>^</mo></mover><mi>t</mi></msub><mo>)</mo><mo>]</mo>
      </math>
    );
  return (
    <math display="block" aria-label="The smoothed close is the average of open, high, low and close">
      <msubsup><mi>C</mi><mi>t</mi><mi mathvariant="normal">HA</mi></msubsup><mo>=</mo>
      <mfrac>
        <mrow><msub><mi>O</mi><mi>t</mi></msub><mo>+</mo><msub><mi>H</mi><mi>t</mi></msub><mo>+</mo><msub><mi>L</mi><mi>t</mi></msub><mo>+</mo><msub><mi>C</mi><mi>t</mi></msub></mrow>
        <mn>4</mn>
      </mfrac>
    </math>
  );
}

/* ----------------------------------------------------------------- figures */
function Flow() {
  const steps = [["79", "strategies"], ["245K", "examples"], ["1", "head start"], ["6", "stocks"]];
  return (
    <svg viewBox="0 0 520 84" className={c.figure} aria-hidden>
      {steps.map(([n, l], i) => (
        <g key={l} transform={`translate(${i * 137} 0)`}>
          <rect x="1" y="1" width="106" height="82" className={i === 2 ? c.inkFill : c.inkLine} />
          <text x="54" y="42" textAnchor="middle" className={`${c.figBig} ${i === 2 ? c.onInk : ""}`}>{n}</text>
          <text x="54" y="65" textAnchor="middle" className={`${c.figSmall} ${i === 2 ? c.onInk : ""}`}>{l}</text>
          {i < 3 && <path d="M112 42h19m-7-6 7 6-7 6" className={c.arrow} />}
        </g>
      ))}
    </svg>
  );
}

// Invented prices, and their real Heikin-Ashi version.
const RAW = (() => {
  let seed = 9;
  const r = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  let p = 40;
  return Array.from({ length: 22 }, (_, i) => {
    const o = p;
    const close = o + (r() - 0.46 + Math.sin(i / 3.4) * 0.34) * 15;
    p = close;
    return { o, c: close, h: Math.max(o, close) + r() * 6, l: Math.min(o, close) - r() * 6 };
  });
})();
const SMOOTH = RAW.reduce<typeof RAW>((out, k, i) => {
  const close = (k.o + k.h + k.l + k.c) / 4;
  const o = i ? (out[i - 1].o + out[i - 1].c) / 2 : (k.o + k.c) / 2;
  out.push({ o, c: close, h: Math.max(k.h, o, close), l: Math.min(k.l, o, close) });
  return out;
}, []);
function Candles() {
  const all = [...RAW, ...SMOOTH];
  const [lo, hi] = [Math.min(...all.map((k) => k.l)), Math.max(...all.map((k) => k.h))];
  const y = (v: number) => (82 - ((v - lo) / (hi - lo)) * 80).toFixed(1);
  return (
    <svg viewBox="0 0 520 84" className={c.figure} aria-hidden>
      {[RAW, SMOOTH].map((set, s2) =>
        set.map((k, i) => {
          const x = s2 * 276 + i * 11.2 + 4;
          const top = Math.max(k.o, k.c);
          const low = Math.min(k.o, k.c);
          return (
            <g key={`${s2}-${i}`} className={k.c >= k.o ? c.up : c.down}>
              <path d={`M${x} ${y(k.h)}V${y(k.l)}`} />
              <rect x={x - 3.4} y={y(top)} width="6.8" height={Math.max(1.5, +y(low) - +y(top))} />
            </g>
          );
        }),
      )}
    </svg>
  );
}

function Source({ lines }: { lines: string[] }) {
  return (
    <pre className={c.source} aria-hidden>
      {lines.map((l, i) => (
        <span key={i} className={l.startsWith("%") ? c.comment : /^\s*\\/.test(l) ? c.command : undefined}>
          {l}
          {"\n"}
        </span>
      ))}
    </pre>
  );
}

function Sheet({ p, tilt }: { p: Paper; tilt: number }) {
  const root = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [stamped, setStamped] = useState(false);
  const [noted, setNoted] = useState(false);
  const was = useRef({ stamp: false, note: false });

  useStage(
    root,
    (f) => {
      const el = sheet.current!;
      const u = ease(span(f.p, 0.04, 0.72));
      // On phones the sheet stops clear of Dino, who sits in the corner.
      const room = f.h - 68 - (f.w < 768 ? 72 : 0);
      const tall = el.offsetHeight;
      // A sheet taller than the screen moves up as the line moves down it.
      const over = Math.max(0, tall - room + 40);
      const y = f.reduced ? 0 : over ? lerp(24, 16 - over, span(u, 0.15, 1)) : (room - tall) / 2;
      const land = f.reduced ? 1 : ease(span(f.p, 0, 0.05));
      el.style.transform = `translateY(${y}px) rotate(${tilt * (0.4 + 0.6 * land)}deg)`;
      el.style.setProperty("--cut", `${(u * 100).toFixed(2)}%`);
      if (line.current) {
        line.current.style.opacity = u > 0.002 && u < 0.998 ? "1" : "0";
        line.current.dataset.pct = `${Math.round(u * 100)}%`;
      }
      const note = f.reduced || f.p > 0.7;
      const stamp = f.reduced || f.p > 0.84;
      if (note !== was.current.note) setNoted((was.current.note = note));
      if (stamp !== was.current.stamp) setStamped((was.current.stamp = stamp));
    },
    { still: 1 },
  );

  const overleaf = p.href.includes("overleaf");
  return (
    <div ref={root} className={c.stage}>
      <div className={`${s.pin} ${c.pin}`}>
        <div ref={sheet} className={c.sheet} data-stamped={stamped} data-noted={noted}>
          <article className={c.set}>
            <header className={c.block}>
              <h3>{p.title}</h3>
              <p className={c.venue}>{p.venue.replace(" · ", ", ")}</p>
            </header>
            <section className={c.block}>
              <h4>1&ensp;In short</h4>
              <p>{p.short}</p>
            </section>
            <section className={`${c.block} ${c.rule}`}>
              <h4>2&ensp;{p.ruleTitle}</h4>
              <div className={c.formula}>
                <Formula kind={p.formula} />
                <svg className={c.ring} viewBox="0 0 200 70" preserveAspectRatio="none" aria-hidden>
                  <path pathLength={1} d="M150 7C98-2 18 4 6 30c-9 22 58 36 112 34 52-2 86-18 78-38C189 9 140 4 92 6" />
                </svg>
              </div>
              <p className={c.pencil}>
                {p.notes.map((n) => (
                  <span key={n}>{n}</span>
                ))}
              </p>
            </section>
            <figure className={c.block}>
              {p.figure === "flow" ? <Flow /> : <Candles />}
              <figcaption>
                <b>Figure 1.</b> {p.caption}
              </figcaption>
            </figure>
          </article>
          <div className={c.raw} aria-hidden>
            <div className={c.block}>
              <Source lines={["\\documentclass{article}", `\\title{${p.title}}`, `% ${p.venue.replace(" · ", ", ")}`, "\\maketitle"]} />
            </div>
            <div className={c.block}>
              <Source lines={p.shortSource} />
            </div>
            <div className={c.block}>
              <Source lines={[`\\section{${p.ruleTitle}}`, ...p.ruleSource]} />
            </div>
            <div className={c.block}>
              <Source lines={["\\begin{figure}", `  \\includegraphics{${p.figure}.pdf}`, "  \\caption{\\dots}", "\\end{figure}", "\\end{document}"]} />
            </div>
          </div>
          <div ref={line} className={c.line} aria-hidden />
          <div className={c.stamp} role="img" aria-label={p.stampSays}>
            <span lang="ja" aria-hidden>
              {p.stamp}
            </span>
          </div>
          <p className={c.after}>
            <b>{p.stampSays}</b>
            <a
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className={s.link}
              // Reached with Tab, the paper finishes typesetting so the link can be seen.
              onFocus={(e) => e.target.matches(":focus-visible") && root.current?.scrollIntoView({ block: "end", behavior: "instant" })}
            >
              {overleaf ? "Read it on Overleaf" : "See it on GitHub"}
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}

export default function Papers() {
  return (
    <section id="publications" className={`${c.papers} ${s.onMid}`} data-ground="mid" aria-labelledby="papers-title">
      <div className={c.intro}>
        <h2 id="papers-title" className={s.title}>
          {papers.title}
        </h2>
        <p className={s.lead}>{papers.lead}</p>
      </div>
      <div className={c.sunHold}>
        <i className={`${s.sun} ${c.sun}`} data-sun="hi,hot" />
      </div>
      {papers.list.map((p, i) => (
        <Sheet key={p.title} p={p} tilt={i ? 1.1 : -1.3} />
      ))}
    </section>
  );
}
