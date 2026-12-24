"use client";

// Credentials on one long spiral, each followed by the thing that backs it up: a
// picture of the work, or its number drawn as dots. Scroll winds it, dragging spins it.

import Image from "next/image";
import { useRef } from "react";
import { credentials, type Proof } from "@/lib/showcase";
import { clamp, damp, lerp, useStage } from "./stage";
import css from "./showcase.module.css";

const PANELS = credentials.length * 2; // each credential, then what backs it up
const STEP = 360 / 7;

/** Dots in rows, the best ones lit. `only` lights a single place, not everyone up to it. */
function Dots({ dots: [across, down], lit, only }: { dots: [number, number]; lit: number; only?: boolean }) {
  const id = `d${across}x${down}`;
  const r = across > 60 ? 0.36 : 0.32;
  const last = { x: (lit - 1) % across, y: Math.floor((lit - 1) / across) };
  return (
    <svg viewBox={`0 0 ${across} ${down}`} className={css.dots}>
      <pattern id={id} width="1" height="1" patternUnits="userSpaceOnUse">
        <circle cx="0.5" cy="0.5" r={r} />
      </pattern>
      <rect width={across} height={down} fill={`url(#${id})`} opacity={only || lit < across * down ? 0.34 : 1} />
      {only ? (
        <circle cx={last.x + 0.5} cy={last.y + 0.5} r="0.85" className={css.lit} />
      ) : (
        lit < across * down &&
        Array.from({ length: lit }, (_, i) => i)
          .map((i) => <circle key={i} cx={(i % across) + 0.5} cy={Math.floor(i / across) + 0.5} r={r + 0.06} className={css.lit} />)
      )}
    </svg>
  );
}

/** Candles inside bands that breathe with the size of the moves. A drawing, not data. */
const cut = (v: number) => Math.round(v * 100) / 100; // the server and the browser round sines differently
const CANDLES = Array.from({ length: 17 }, (_, i) => {
  const wild = 5 + 13 * Math.exp(-(((i - 9.5) / 3.4) ** 2));
  const mid = 34 - i * 0.7 + Math.sin(i * 1.1) * wild * 0.42;
  return { x: cut(6 + i * 6.8), mid: cut(mid), wild: cut(wild), up: Math.sin(i * 2.3 + 1) > -0.1, body: cut(wild * (0.35 + 0.3 * Math.abs(Math.sin(i * 1.7)))) };
});
function Candles() {
  const edge = (s: number) => CANDLES.map((k) => `${k.x},${cut(34 - (k.x - 6) * 0.1 + s * k.wild * 1.55)}`);
  return (
    <svg viewBox="0 0 121 66" className={css.dots}>
      <polygon points={[...edge(-1), ...edge(1).reverse()].join(" ")} opacity="0.16" />
      {CANDLES.map((k) => (
        <g key={k.x} className={k.up ? css.lit : undefined}>
          <rect x={cut(k.x - 0.4)} y={cut(k.mid - k.body * 1.25)} width="0.8" height={cut(k.body * 2.5)} />
          <rect x={cut(k.x - 2)} y={cut(k.mid - k.body * 0.7)} width="4" height={cut(k.body * 1.4)} rx="0.6" />
        </g>
      ))}
    </svg>
  );
}

function Evidence({ proof }: { proof: Proof }) {
  if ("photo" in proof) return <Image src={proof.photo} alt="" fill sizes="320px" draggable={false} />;
  if ("big" in proof)
    return (
      <>
        <span>{proof.note}</span>
        <strong className={css.bigProof}>{proof.big}</strong>
      </>
    );
  return (
    <>
      {"dots" in proof ? <Dots {...proof} /> : <Candles />}
      <em>{proof.note}</em>
    </>
  );
}

export default function Spiral() {
  const root = useRef<HTMLElement>(null);
  const helix = useRef<HTMLDivElement>(null);
  const d = useRef({ on: false, x: 0, goal: 0, now: 0, v: 0, base: 0 });

  useStage(
    root,
    ({ p, dt, w, h, reduced }) => {
      const s = d.current;
      s.base = p * (PANELS - 2);
      if (!s.on) {
        s.goal += s.v * dt;
        s.v *= Math.exp(-2.4 * dt);
        // Never let a hard throw spin the last card out of reach.
        const over = clamp(s.base + s.goal, 0, PANELS - 1) - (s.base + s.goal);
        s.goal += over * damp(5, dt);
      }
      s.now = reduced ? s.goal : lerp(s.now, s.goal, damp(14, dt));
      const at = s.base + s.now;
      const el = helix.current;
      if (!el) return;
      const narrow = w < 768;
      const R = narrow ? Math.min(w * 0.62, 260) : Math.min(w * 0.33, 500);
      const rise = Math.min(h * 0.085, 70);
      for (let i = 0; i < el.children.length; i++) {
        const c = el.children[i] as HTMLElement;
        const a = (i - at) * STEP;
        const front = Math.cos((a * Math.PI) / 180);
        const y = (i - at) * rise;
        c.style.transform = `translate(-50%, -50%) translateY(${y}px) rotateY(${a}deg) translateZ(${R}px)`;
        c.style.setProperty("--shade", String(clamp(0.62 - front * 0.62, 0, 0.8)));
        c.style.visibility = Math.abs(y) < h * 0.9 ? "visible" : "hidden";
        c.style.pointerEvents = front > 0.4 ? "auto" : "none";
      }
    },
    { still: 0 },
  );

  const bring = (i: number) => {
    d.current.goal = i - d.current.base;
    d.current.v = 0;
  };

  return (
    <section ref={root} className={css.stage} style={{ "--len": 330 } as React.CSSProperties} data-nav-bg="#0c3b36" data-nav-ink="#f3ffe9" aria-labelledby="credentials">
      <div
        className={`${css.pin} ${css.spiral}`}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a")) return;
          Object.assign(d.current, { on: true, x: e.clientX, v: 0 });
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          const s = d.current;
          if (!s.on) return;
          const step = -(e.clientX - s.x) / 130;
          s.goal += step;
          s.v = lerp(s.v, step * 60, 0.35);
          s.x = e.clientX;
        }}
        onPointerUp={() => (d.current.on = false)}
        onPointerCancel={() => (d.current.on = false)}
      >
        <div className={css.spiralHead}>
          <h2 id="credentials" className={css.displaySm} data-fall>
            Certified, published, ranked
          </h2>
          <p className={`${css.lead} ${css.dragHint}`} data-fall>
            Drag to spin it.
          </p>
        </div>
        <div className={css.scene3d}>
          <div ref={helix} className={css.helix}>
            {credentials.flatMap((c, i) => {
              const inner = (
                <>
                  <span>{c.kind}</span>
                  <strong>{c.title}</strong>
                  <em>{c.org}</em>
                </>
              );
              const rear = (
                <div className={css.rear} aria-hidden>
                  {c.back}
                </div>
              );
              return [
                <div key={c.title} className={css.panel} data-kind={i === 0 ? "star" : "cred"}>
                  {c.href ? (
                    <a className={css.front} href={c.href} target="_blank" rel="noopener noreferrer" onFocus={() => bring(i * 2)} draggable={false}>
                      {inner}
                    </a>
                  ) : (
                    <div className={css.front}>{inner}</div>
                  )}
                  {rear}
                </div>,
                <div key={`${c.title}, proof`} className={css.panel} data-kind="proof">
                  <div className={css.front} aria-hidden>
                    <Evidence proof={c.proof} />
                  </div>
                  {rear}
                </div>,
              ];
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
