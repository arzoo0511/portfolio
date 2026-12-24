"use client";

// The page starts inside a letter. "Arzoo" ends in two o's, and Dino is looking
// out through them. Scroll into the last one, meet the robot, take it apart.

import { useCallback, useEffect, useRef, useState } from "react";
import { Talk } from "@/components/dino/Talk";
import { useDino } from "@/components/dino/useDino";
import { mouth } from "@/components/dino/voice";
import { dino } from "@/lib/showcase";
import type { DinoScene, DinoState, Mood } from "./dinoScene";
import { clamp, damp, ease, isNarrow, lerp, span, useScene, useStage } from "./stage";
import css from "./showcase.module.css";

/* Lettering drawn from the same rounded rectangle as Dino's face. ---------- */
const S = 46; // stroke
const WORD_W = 1108;
const O1 = 642;
const O2 = 888;
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r},${y}h${w - 2 * r}a${r},${r} 0 0 1 ${r},${r}v${h - 2 * r}a${r},${r} 0 0 1 ${-r},${r}h${-(w - 2 * r)}a${r},${r} 0 0 1 ${-r},${-r}v${-(h - 2 * r)}a${r},${r} 0 0 1 ${r},${-r}z`;
const counter = (x: number) => rr(x + S, S, 220 - 2 * S, 200 - 2 * S, 40);
const PAPER = `M-9000,-9000h19000v19000h-19000z${counter(O1)}${counter(O2)}`;
const O_RINGS = [O1, O2].map((x) => rr(x, 0, 220, 200, 84) + counter(x)).join("");
const STROKES = [
  "M23,200V38a85,85 0 0 1 85,-85h14a85,85 0 0 1 85,85V200M23,112H207", // A
  "M279,200V95a72,72 0 0 1 72,-72h38", // r
  "M422,23H594L432,177H606", // z
];

const TIER = { rule: "Rule match", close: "Closest phrase", model: "No match" };

/* Where things happen, as fractions of the section's scroll length. -------- */
const T = { portal: 0.15, hero: [0.14, 0.19, 0.27, 0.31], open: [0.29, 0.5], labels: 0.47, snap: 0.76, ask: [0.79, 0.84] };

export default function PortalDino() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const paper = useRef<SVGSVGElement>(null);
  const word = useRef<SVGGElement>(null);
  const standIn = useRef<SVGGElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const hero = useRef<HTMLDivElement>(null);
  const ask = useRef<HTMLDivElement>(null);
  const calls = useRef<HTMLDivElement>(null);
  const lines = useRef<SVGSVGElement>(null);

  const talk = useDino();
  const phase = useRef(talk.phase);
  const [asked, setAsked] = useState<number | null>(null);
  const mood = useRef<{ mood: Mood; until: number }>({ mood: "calm", until: 0 });
  const hot = useRef<string | null>(null);
  const drag = useRef({ on: false, x: 0, x0: 0, yaw: 0, goal: 0 });

  const load = useCallback(() => import("./dinoScene").then((m) => m.createDino), []);
  const scene = useScene<DinoScene>(canvas, load);

  useStage(
    root,
    ({ p, t, dt, w, h, reduced: still }) => {
      /* the letter */
      const u = Math.min((0.86 * w) / WORD_W, (0.46 * h) / 270);
      const ox = (w - WORD_W * u) / 2;
      const oy = h * 0.47 - 65 * u;
      const fx = O2 + 110;
      const fy = 100;
      const q = still ? 1 : span(p, 0, T.portal);
      const maxScale = 1.25 * Math.max(w / (88 * u), h / (70 * u));
      const k = Math.exp(Math.log(maxScale) * Math.pow(q, 1.35));
      const c = ease(clamp(q * 1.7));
      const px = lerp(ox + fx * u, w / 2, c);
      const py = lerp(oy + fy * u, h / 2, c);
      const open = q >= 1;
      if (paper.current && word.current) {
        paper.current.style.display = open ? "none" : "";
        word.current.setAttribute("transform", `translate(${px - fx * u * k} ${py - fy * u * k}) scale(${u * k})`);
      }
      if (root.current) {
        // paper, then the ink of the letter, then the sky inside it
        const [bg, ink] = q > 0.9 ? ["#8fd0ee", "#0b2433"] : q > 0.5 ? ["#1b1e23", "#ffffff"] : ["#fafaf8", "#1b1e23"];
        root.current.dataset.navBg = bg;
        root.current.dataset.navInk = ink;
      }
      if (standIn.current) standIn.current.style.display = scene.current ? "none" : "";
      if (intro.current) {
        const o = still ? 1 : 1 - span(q, 0.02, 0.22);
        intro.current.style.opacity = String(o);
        intro.current.style.visibility = o > 0 ? "visible" : "hidden";
      }

      /* the robot */
      const d = drag.current;
      if (!d.on) d.goal = lerp(d.goal, 0, damp(1.2, dt));
      d.yaw = lerp(d.yaw, d.goal, damp(12, dt));

      const snapping = !still && p > T.snap;
      const explode = still ? 1 : span(p, T.open[0], T.open[1]);
      const now = mood.current;
      const state: DinoState = {
        portal: still ? 1 : span(p, 0.06, T.portal + 0.035),
        explode,
        snapping,
        orbit: span(p, T.open[0], T.snap),
        aside: still ? 0 : ease(span(p, 0.1, 0.18)) * (1 - ease(span(p, T.open[0], T.open[0] + 0.08))) + ease(span(p, T.snap, T.snap + 0.05)),
        mood: t < now.until ? now.mood : phase.current === "listening" ? "wide" : phase.current === "thinking" ? "think" : !snapping && explode > 0.25 ? "wide" : snapping && p < T.ask[0] + 0.02 ? "happy" : "calm",
        voice: mouth.level,
        drag: d.yaw,
        eyes: { x: px, y: py, pitch: (O2 - O1) * u },
        hot: hot.current,
      };
      scene.current?.frame({ p, t, dt, w, h, reduced: still }, state);

      /* the text */
      const show = (el: HTMLElement | null, o: number, dy = 0) => {
        if (!el) return;
        el.style.opacity = String(o);
        el.style.transform = `translateY(${dy}px)`;
        el.style.visibility = o > 0.01 ? "visible" : "hidden";
      };
      const inHero = ease(span(p, T.hero[0], T.hero[1]));
      const outHero = ease(span(p, T.hero[2], T.hero[3]));
      show(hero.current, still ? 1 : inHero * (1 - outHero), still ? 0 : (1 - inHero) * 40 - outHero * 40);
      const inAsk = still ? 1 : ease(span(p, T.ask[0], T.ask[1]));
      show(ask.current, inAsk, (1 - inAsk) * 40);

      /* the lines from each label to its part */
      const list = calls.current;
      const svg = lines.current;
      if (!list || !svg) return;
      const apart = scene.current ? scene.current.spread() : 0;
      const narrow = isNarrow(w, h);
      const live = (still ? 1 : span(p, T.labels, T.labels + 0.05) * (1 - span(p, T.snap - 0.02, T.snap))) * span(apart, 0.6, 0.9);
      list.style.visibility = live > 0.01 ? "visible" : "hidden";
      const n = dino.callouts.length;
      const active = clamp(Math.floor(span(p, T.labels + 0.03, T.snap - 0.02) * n), 0, n - 1);
      for (let i = 0; i < n; i++) {
        const el = list.children[i] as HTMLElement;
        const path = svg.children[i] as SVGPathElement;
        const on = narrow && !still ? (i === active ? live : 0) : clamp(live * (1 + n * 0.12) - i * 0.12);
        el.style.opacity = String(on);
        el.style.pointerEvents = on > 0.5 ? "auto" : "none";
        path.style.opacity = String(on);
        if (on < 0.01) continue;
        const a = scene.current?.anchor(dino.callouts[i].part);
        if (!a) continue;
        const left = dino.callouts[i].side === "left";
        const x0 = narrow ? w / 2 : left ? el.offsetLeft + el.offsetWidth + 10 : el.offsetLeft - 10;
        const y0 = narrow ? el.offsetTop - 8 : el.offsetTop + 13;
        const x1 = lerp(x0, a.x, on);
        const y1 = lerp(y0, a.y, on);
        const mx = narrow ? x0 : x0 + (left ? 1 : -1) * Math.min(28, Math.abs(a.x - x0) * 0.3) * on;
        path.setAttribute("d", narrow ? `M${x0},${y0}L${x1},${y1}` : `M${x0},${y0}H${mx}L${x1},${y1}`);
      }
    },
    { still: 0.62 },
  );

  /* The part under a hovered label lights up. */
  const point = (part: string | null) => () => {
    hot.current = part;
  };

  // The scene reads the conversation every frame without re-rendering for it.
  useEffect(() => {
    phase.current = talk.phase;
    if (talk.phase !== "talking" || !talk.turn) return;
    mood.current = { mood: talk.turn.line.mood === "calm" ? "calm" : "happy", until: performance.now() / 1000 + 1.1 };
    if (talk.turn.line.mood !== "calm") scene.current?.pet();
  }, [talk.phase, talk.turn, scene]);

  const spoken = talk.phase === "talking" || talk.phase === "idle";
  const example = asked !== null && talk.turn?.line.id === dino.asks[asked].id && !talk.turn.heard ? dino.asks[asked] : null;

  return (
    <section ref={root} className={css.stage} style={{ "--len": 820 } as React.CSSProperties} data-nav-bg="#fafaf8" data-nav-ink="#1b1e23" aria-label="Dino">
      {/* Halfway through the scroll, where the robot is in pieces, and near its end, where it talks. */}
      <span id="apart" className={css.mark} style={{ top: "50%" }} />
      <span id="talk" className={css.mark} style={{ top: "79%" }} />
      <div
        className={`${css.pin} ${css.dino}`}
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest("a,button")) return;
          drag.current = { ...drag.current, on: true, x: e.clientX, x0: e.clientX };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d.on) return;
          d.goal += (e.clientX - d.x) * 0.008;
          d.x = e.clientX;
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d.on && Math.abs(e.clientX - d.x0) < 5) {
            mood.current = { mood: "happy", until: performance.now() / 1000 + 1.8 };
            scene.current?.pet();
            if (phase.current === "idle") talk.say("pet");
          }
          d.on = false;
        }}
        onPointerLeave={() => {
          drag.current.on = false;
        }}
        onPointerCancel={() => {
          drag.current.on = false;
        }}
      >
        <div className={css.fill} aria-hidden>
          <canvas ref={canvas} className={css.canvas} />
        </div>

        <div ref={intro} className={css.intro}>
          <h1>Projects you can take apart</h1>
          <p>Scroll. You&rsquo;re going in through the last letter.</p>
        </div>

        <div ref={hero} className={css.dinoHero}>
          <h2 className={css.display} data-fall>
            {dino.name}
          </h2>
          <p className={css.lead} data-fall>
            {dino.lead}
          </p>
          <p className={css.small} data-fall>
            {dino.credit}
          </p>
        </div>

        <svg ref={lines} className={css.lines} aria-hidden>
          {dino.callouts.map((c) => (
            <path key={c.part} />
          ))}
        </svg>
        <div ref={calls} className={css.callouts}>
          {dino.callouts.map((c, i) => {
            const col = dino.callouts.filter((o) => o.side === c.side);
            const row = col.indexOf(c);
            return (
              <div
                key={c.part}
                className={css.callout}
                data-side={c.side}
                data-fall
                style={{ "--y": `${15 + (row * 60) / Math.max(1, col.length - 1)}%`, zIndex: i } as React.CSSProperties}
                onPointerEnter={point(c.part)}
                onPointerLeave={point(null)}
              >
                <strong>{c.title}</strong>
                <span>{c.body}</span>
              </div>
            );
          })}
          <p className={css.conceptNote}>{dino.conceptNote}</p>
        </div>

        <div ref={ask} className={css.dinoAsk}>
          <h3 className={css.title} data-fall>
            Back in one piece. Say something.
          </h3>
          <Talk d={talk} className={css.talk} />
          <div className={css.asks}>
            {dino.asks.map((a, i) => (
              <button
                key={a.id}
                type="button"
                className={css.ask}
                aria-pressed={example === a}
                onClick={() => {
                  setAsked(i);
                  talk.say(a.id);
                }}
                data-fall
              >
                {a.say}
              </button>
            ))}
          </div>
          <div className={css.answer} aria-live="polite" data-fall>
            {!talk.turn ? (
              <p>Three kinds of sentence, three routes to an answer. The slow one is the last resort.</p>
            ) : (
              <>
                <p className={css.reply}>{spoken ? `“${talk.turn.line.text}”` : "…"}</p>
                {example ? (
                  <p>
                    <strong>{example.tier}.</strong> {example.why}
                  </p>
                ) : (
                  talk.turn.heard && (
                    <p>
                      <strong>{TIER[talk.turn.tier]}</strong> for “{talk.turn.heard}”, in {Math.max(0.1, talk.turn.ms).toFixed(1)} ms.
                    </p>
                  )
                )}
              </>
            )}
          </div>
          <dl className={css.facts}>
            {dino.facts.map((f) => (
              <div key={f.k} data-fall>
                <dt>{f.k}</dt>
                <dd>{f.v}</dd>
              </div>
            ))}
          </dl>
          <p className={css.small} data-fall>
            {dino.stack}. Dino&rsquo;s voice here is Piper too, recorded in advance; the language model isn&rsquo;t running on this page.
          </p>
        </div>

        <svg ref={paper} className={css.paper} aria-hidden>
          <g ref={word}>
            <g ref={standIn}>
              <rect x={O1} y={0} width={O2 + 220 - O1} height={200} fill="#07080a" />
              {[O1, O2].map((x) => (
                <rect key={x} x={x + 80} y={68} width={60} height={64} rx={17} fill="#ffb03b" />
              ))}
            </g>
            <path d={PAPER} fillRule="evenodd" fill="#fafaf8" />
            <path d={O_RINGS} fillRule="evenodd" fill="#1b1e23" />
            {STROKES.map((d) => (
              <path key={d} d={d} fill="none" stroke="#1b1e23" strokeWidth={S} strokeLinejoin="round" />
            ))}
          </g>
        </svg>
      </div>
    </section>
  );
}
