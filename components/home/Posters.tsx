"use client";

// Six silkscreen posters. Each arrives with its ink plates out of line, and scrolling
// slides them into register. The drawing underneath is live.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { projects } from "@/lib/data";
import { works } from "@/lib/home";
import { line } from "@/lib/dino-brain";
import { clamp, easeOut, isNarrow, onTick, pointer, span, useReducedMotion } from "@/components/showcase/stage";
import { Talk } from "@/components/dino/Talk";
import { useDino } from "@/components/dino/useDino";
import { dinoArt, gardenArt, hotelArt, linesArt, trafficArt, type Art, type Env, type Face } from "./art";
import type { InkKey } from "./ground";
import s from "./home.module.css";
import c from "./posters.module.css";

const links = (name: string) => projects.find((p) => p.name === name)?.links ?? [];

function Links({ of }: { of: string }) {
  return (
    <div className={s.links}>
      {links(of).map((l) =>
        l.href.startsWith("/") ? (
          <Link key={l.label} href={l.href} className={s.link}>
            {l.label}
          </Link>
        ) : (
          <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className={s.link} aria-label={`${of}: ${l.label}`}>
            {l.label}
          </a>
        ),
      )}
    </div>
  );
}

type PosterProps = { cover: InkKey; /** Let the page show through. */ open?: boolean; name: string; art?: Art; className?: string; children: ReactNode; onStep?: (e: Env) => void; id?: string };

function Poster({ cover, open = false, name, art, className = "", children, onStep, id }: PosterProps) {
  const root = useRef<HTMLElement>(null);
  const hold = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const step = useRef(onStep);
  useEffect(() => {
    step.current = onStep;
  });

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current;
    const g = cv?.getContext("2d");
    let off: (() => void) | null = null;
    const env: Env = { w: 1, h: 1, t: 0, dt: 0, p: 0, mx: 0, my: 0, live: false, narrow: false, still: reduced };
    const size = () => {
      env.w = el.clientWidth;
      env.h = el.clientHeight;
      env.narrow = isNarrow(env.w, window.innerHeight);
      if (!cv) return;
      const dpr = Math.min(window.devicePixelRatio || 1, env.w < 768 ? 2 : 1.5);
      cv.width = Math.round(env.w * dpr);
      cv.height = Math.round(env.h * dpr);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(el);
    let shown = -1;
    const tick = (t: number, dt: number) => {
      if (!hold.current) return; // the page is being left
      const r = el.getBoundingClientRect();
      const H = window.innerHeight;
      const rest = hold.current.getBoundingClientRect();
      if (rest.bottom <= 0) return; // the next poster covers this one
      env.t = reduced ? 3 : t;
      env.dt = dt;
      env.p = reduced ? 1 : clamp((H - rest.top) / Math.max(1, rest.height));
      env.live = pointer.seen && !reduced;
      env.mx = env.live ? pointer.x - r.left : env.w * (0.55 + 0.33 * Math.sin(env.t * 0.53));
      env.my = env.live ? pointer.y - r.top : env.h * (0.42 + 0.22 * Math.sin(env.t * 0.81 + 1));
      const slip = reduced ? 0 : 1 - easeOut(span(1 - r.top / H, 0.3, 1));
      if (Math.abs(slip - shown) > 0.001) {
        shown = slip;
        el.style.setProperty("--slip", slip.toFixed(3));
      }
      // Pushed up a little as the next one slides over it.
      const under = reduced ? 0 : clamp(1 - (rest.bottom - 0) / H);
      (el.firstElementChild as HTMLElement).style.transform = under > 0 && under < 1 ? `translateY(${-under * 14}vh)` : "";
      step.current?.(env);
      if (!art || !g || !cv) return;
      art.step?.(env);
      const dpr = cv.width / env.w;
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, env.w, env.h);
      for (let i = 0; i < art.plates; i++) {
        const a = [2.6, -0.5, 1.1][i];
        g.save();
        g.translate(Math.cos(a) * slip * env.w * 0.085, Math.sin(a) * slip * env.w * 0.06);
        art.draw(g, i, env);
        g.restore();
      }
    };
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !off) off = onTick(tick);
      else if (!e.isIntersecting && off) {
        off();
        off = null;
      }
    });
    io.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
      off?.();
      art?.dispose?.();
    };
  }, [art, reduced]);

  return (
    <>
      <article
        ref={root}
        id={id}
        className={`${c.poster} ${c[cover]} ${className}`}
        data-cover={open ? undefined : cover}
        data-open={open}
        aria-label={name}
        onClick={(e) => {
          if (!art?.click || (e.target as HTMLElement).closest("a,button,input")) return;
          const r = e.currentTarget.getBoundingClientRect();
          art.click(e.clientX - r.left, e.clientY - r.top);
        }}
      >
        <div className={c.sheet}>
          {art && <canvas ref={canvas} className={c.canvas} aria-hidden />}
          {children}
        </div>
      </article>
      <div ref={hold} className={c.hold} aria-hidden />
    </>
  );
}

const Name = ({ children }: { children: string }) => <h3 className={c.name}>{children}</h3>;

// What the big face is doing. There is only one, so it can live out here.
const face: { current: Face } = { current: { mood: "", phase: "idle" } };

function DinoPoster() {
  const d = useDino();
  const art = useMemo(() => dinoArt(face), []);
  useEffect(() => {
    face.current = { mood: d.turn?.line.mood ?? "", phase: d.phase };
  }, [d.phase, d.turn]);
  return (
    <Poster cover="lo" open name="Dino" art={art} className={c.dino} id="dino">
      <div className={c.talkSide}>
        <Name>Dino</Name>
        <p className={s.lead}>{works.dino.body}</p>
        <Talk d={d} className={c.talk} />
        <div className={c.asks}>
          {works.dino.asks.map((a) => (
            <button key={a} type="button" onClick={() => d.tell(a)}>
              {a}
            </button>
          ))}
        </div>
        <p className={c.reply} aria-live="polite">
          {d.phase === "thinking" ? "…" : d.turn ? `“${d.turn.line.text}”` : `“${line("hello").text}”`}
        </p>
        <Links of="Dino" />
      </div>
    </Poster>
  );
}

function ScaataPoster() {
  const art = useMemo(() => linesArt(), []);
  return (
    <Poster cover="hi" name="SCAATA" art={art}>
      <div className={c.foot}>
        <Name>SCAATA</Name>
        <div className={c.side}>
          <p className={s.lead}>{works.scaata.body}</p>
          <p>{works.scaata.note}</p>
          <Links of="SCAATA" />
        </div>
      </div>
    </Poster>
  );
}

function PathsPoster() {
  const art = useMemo(() => trafficArt(), []);
  return (
    <Poster cover="mid" name="PATHS" art={art}>
      <div className={c.foot}>
        <Name>PATHS</Name>
        <div className={c.side}>
          <p className={s.lead}>{works.paths.body}</p>
          <p>{works.paths.note}</p>
          <Links of="PATHS" />
        </div>
      </div>
    </Poster>
  );
}

function EcoPoster() {
  const art = useMemo(() => gardenArt(), []);
  return (
    <Poster cover="paper" name="EcoPlay" art={art}>
      <div className={c.top}>
        <Name>EcoPlay</Name>
        <div className={c.side}>
          <p className={s.lead}>{works.ecoplay.body}</p>
          <p>{works.ecoplay.note}</p>
          <Links of="EcoPlay" />
        </div>
      </div>
    </Poster>
  );
}

function NomlyPoster() {
  const [state, setState] = useState({ n: 0, all: 77, refused: false });
  const art = useMemo(() => hotelArt((n, all, refused) => setState({ n, all, refused })), []);
  return (
    <Poster cover="lo" name="Nomly" art={art} className={c.nomly}>
      <div className={c.left}>
        <Name>Nomly</Name>
        <p className={s.lead}>{works.nomly.body}</p>
        <p>{works.nomly.ask}</p>
        <p className={c.count} aria-live="polite" data-no={state.refused} key={state.refused ? "no" : "yes"}>
          {state.refused ? "Taken. Someone has that night." : `${state.n} of ${state.all} booked`}
        </p>
        <Links of="Nomly" />
      </div>
    </Poster>
  );
}

const LETTERS = "ABCDEFGHJKLMNPRSTUVWXYZ0123456789";
/** `from` turning into `to`, left to right, through noise. */
function swap(from: string, to: string, u: number) {
  if (u <= 0) return from;
  if (u >= 1) return to;
  const n = Math.round(from.length + (to.length - from.length) * u);
  let out = "";
  for (let i = 0; i < n; i++) {
    const k = u * 1.5 - i / n;
    out += k > 0.5 ? (to[i] ?? "") : k > 0 ? LETTERS[Math.floor(Math.random() * LETTERS.length)] : (from[i] ?? "");
  }
  return out;
}

function RedactlyPoster() {
  const box = useRef<HTMLParagraphElement>(null);
  const state = useRef<number[]>([]);
  const swaps = works.redactly.text.filter((x) => typeof x !== "string");
  const onStep = (e: Env) => {
    box.current?.querySelectorAll<HTMLElement>("[data-swap]").forEach((el, i) => {
      const go = e.p > 0.12 + (i / swaps.length) * 0.62;
      const u = clamp((state.current[i] ?? 0) + (go ? e.dt : -e.dt) / 0.7);
      if (e.still) {
        el.textContent = swaps[i][1];
        el.dataset.done = "true";
        return;
      }
      if (u === state.current[i]) return;
      state.current[i] = u;
      el.textContent = swap(swaps[i][0], swaps[i][1], u);
      el.dataset.done = String(u >= 1);
      el.style.setProperty("--u", String(u));
    });
  };
  let i = -1;
  return (
    <Poster cover="hi" name="Redactly" onStep={onStep} className={c.redactly}>
      <p ref={box} className={c.document}>
        {works.redactly.text.map((x, k) => {
          if (typeof x === "string") return <span key={k}>{x}</span>;
          i++;
          return (
            <mark key={k} data-swap={i}>
              {x[0]}
            </mark>
          );
        })}
      </p>
      <div className={c.foot}>
        <Name>Redactly</Name>
        <div className={c.side}>
          <p className={s.lead}>{works.redactly.body}</p>
          <p>{works.redactly.note}</p>
          <Links of="Redactly" />
        </div>
      </div>
    </Poster>
  );
}

export default function Posters() {
  return (
    <section id="projects" className={c.posters} data-ground="lo" data-ground-end="hi" aria-labelledby="projects-title">
      <div className={`${c.intro} ${s.onLo}`}>
        <h2 id="projects-title" className={s.title}>
          {works.title}
        </h2>
        <div>
          <p className={s.lead}>{works.lead}</p>
          <Link href="/projects" className={s.link}>
            {works.all}
          </Link>
        </div>
      </div>
      <div className={c.stack}>
        <DinoPoster />
        <ScaataPoster />
        <PathsPoster />
        <EcoPoster />
        <NomlyPoster />
        <RedactlyPoster />
      </div>
    </section>
  );
}
