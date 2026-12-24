"use client";

// Four real decisions, as parcels on a belt. The visitor ships or holds each one, then it
// says what I did. Ship something I held, and it comes back.

import { useRef, useState } from "react";
import Link from "next/link";
import { decisions as copy } from "@/lib/home";
import { clamp, easeOut, useStage } from "@/components/showcase/stage";
import { css as paint, ink } from "./ink";
import s from "./home.module.css";
import c from "./decisions.module.css";

const N = copy.parcels.length;
/** `wait` before it has been seen, `in` arriving, `ask` waiting for an answer, `gone` sent off by
    mistake, `back` coming back, `told` answered, `off` leaving to make room for the next. */
type Act = "wait" | "in" | "ask" | "gone" | "back" | "told" | "off";
const TIME: Partial<Record<Act, number>> = { in: 1.15, gone: 1.25, back: 1.3, off: 0.7 };

export default function Decisions() {
  const root = useRef<HTMLElement>(null);
  const belt = useRef<HTMLCanvasElement>(null);
  const parcel = useRef<HTMLDivElement>(null);
  const main = useRef<HTMLButtonElement>(null);
  const [at, setAt] = useState(0); // N is the parcel with the score on it
  const [act, setAct] = useState<Act>("wait");
  const [picks, setPicks] = useState<boolean[]>([]);
  const st = useRef({ act: "wait" as Act, t: 0, x: 0, roll: 0, still: false });

  const go = (next: Act) => {
    Object.assign(st.current, { act: next, t: 0 });
    setAct(next);
  };
  const now = copy.parcels[at];
  const told = act === "told" || act === "back" || act === "off";
  const asking = at < N && !told;
  const busy = act !== (told && at < N ? "told" : "ask");

  const cameBack = picks[at] === true && at < N && !now.sent;

  const pick = (ship: boolean) => {
    if (act !== "ask") return;
    setPicks([...picks.slice(0, at), ship]);
    go(ship && !now.sent && !st.current.still ? "gone" : "told");
  };
  const next = () => {
    if (act !== (at === N ? "ask" : "told")) return;
    // A double press must not skip an answer that has only just appeared.
    if (st.current.t < 0.6 && (!cameBack || st.current.still)) return;
    if (at === N) setPicks([]);
    if (st.current.still) {
      setAt(at === N ? 0 : at + 1);
      go("ask");
    } else go("off");
  };

  useStage(root, (f) => {
    const q = st.current;
    const box = parcel.current!;
    const cv = belt.current!;
    q.still = f.reduced;
    q.t += f.dt;
    if (q.act === "wait") {
      if (f.reduced) go("ask");
      else if (box.getBoundingClientRect().top < f.h * 0.62) go("in");
    }
    const long = TIME[q.act];
    if (long && q.t >= long) {
      if (q.act === "in") go("ask");
      else if (q.act === "gone") go("back");
      else if (q.act === "back") go("told");
      else if (q.act === "off") {
        setAt(at === N ? 0 : at + 1);
        go("in");
      }
    }
    /* where the parcel is */
    const w = cv.clientWidth;
    const seat = box.offsetLeft;
    const right = w - seat + 80;
    const left = -(seat + box.offsetWidth + 80);
    const u = clamp(q.t / (TIME[q.act] ?? 1));
    const lift = at < N && !now.sent; // held ones are taken off the belt
    let [x, y, turn] = [0, 0, 0];
    if (q.act === "wait") x = left;
    else if (q.act === "in") x = left * (1 - easeOut(u));
    else if (q.act === "gone") x = right * clamp(q.t / 0.85) ** 2;
    else if (q.act === "back") {
      x = right * (1 - easeOut(u));
      turn = -2.2 * easeOut(u) + Math.sin(u * 16) * (1 - u) * 1.6;
    } else if (q.act === "told" && picks[at] && lift && !f.reduced) turn = -2.2;
    else if (q.act === "off") {
      if (lift) y = -(f.h + 200) * u ** 2;
      else x = right * u ** 2;
    }
    if (f.reduced) x = y = 0;
    box.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${turn.toFixed(2)}deg)`;
    if (y === 0 && Math.abs(x - q.x) < w / 2) q.roll += x - q.x;
    q.x = x;

    /* the belt moves exactly as far as the parcel does */
    const h = cv.clientHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const g = cv.getContext("2d")!;
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, w, h);
    const band = h * 0.2;
    g.fillStyle = paint(ink.lo);
    g.fillRect(0, 0, w, h);
    g.fillStyle = paint(ink.hot);
    const tread = 46;
    for (let i = -1; i < w / tread + 1; i++) g.fillRect(i * tread + (((q.roll % tread) + tread) % tread), 0, 5, band);
    g.fillStyle = paint(ink.hi, 0.9);
    g.fillRect(0, band, w, 3);
    const r = h * 0.27;
    const gap = r * 2.7;
    const mid = band + 3 + r + h * 0.07;
    for (let i = 0; i < w / gap + 1; i++) {
      g.save();
      g.translate(i * gap + r * 0.6, mid);
      g.beginPath();
      g.arc(0, 0, r, 0, 7);
      g.fillStyle = paint(ink.hi);
      g.fill();
      g.rotate(q.roll / r);
      g.fillStyle = paint(ink.lo);
      for (let k = 0; k < 3; k++) {
        g.rotate((Math.PI * 2) / 3);
        g.beginPath();
        g.arc(r * 0.5, 0, r * 0.17, 0, 7);
        g.fill();
      }
      g.restore();
    }
  });

  const agreed = picks.filter((x, i) => x === copy.parcels[i].sent).length;
  const stamp = !told || at === N ? null : now.sent ? { text: "Sent", kanji: "可" } : picks[at] ? { text: "Return to sender", kanji: "否" } : { text: "Held", kanji: "否" };

  return (
    <section ref={root} id="decisions" className={`${c.decisions} ${s.onMid}`} data-ground="mid" aria-labelledby="decisions-title">
      <i className={`${s.sun} ${c.sun}`} data-sun="hi,hot" />
      <div className={c.words}>
        <h2 id="decisions-title" className={`${s.title} ${c.title}`}>
          {copy.title}
        </h2>
        <p className={s.lead}>{copy.lead}</p>
        <div className={c.keys}>
          {/* One button that changes its words, and is never `disabled`, so the keyboard keeps its place. */}
          <button ref={main} type="button" className={s.solid} onClick={asking ? () => pick(true) : next} aria-disabled={busy}>
            {at === N ? copy.again : asking ? copy.ship : at === N - 1 ? "See your score" : copy.next}
          </button>
          {asking && (
            <button
              type="button"
              className={s.solid}
              onClick={() => {
                if (busy) return;
                pick(false);
                main.current?.focus({ preventScroll: true }); // this one is about to go
              }}
              aria-disabled={busy}
            >
              {copy.hold}
            </button>
          )}
          {at === N && (
            <Link href="/projects" className={s.link}>
              See the projects
            </Link>
          )}
        </div>
      </div>
      <div ref={parcel} className={c.parcel} data-start={act === "wait"}>
        <i className={c.lid} aria-hidden />
        <i className={c.end} aria-hidden />
        <div className={c.front}>
          <i className={c.tape} aria-hidden />
          <div className={c.label} aria-live="polite">
            {at === N ? (
              <>
                <p className={c.from}>Delivered</p>
                <p className={c.ask}>
                  You agreed with me {agreed} {agreed === 1 ? "time" : "times"} out of {N}.
                </p>
                <p className={c.did}>{copy.end}</p>
              </>
            ) : (
              <>
                <p className={c.from}>
                  <span>From {now.from}</span>
                  <span>
                    {at + 1} of {N}
                  </span>
                </p>
                <p className={told ? c.asked : c.ask}>{now.ask}</p>
                {told && (
                  <p className={c.did}>
                    <b>{now.sent ? "I said yes." : "I said no."}</b> {now.did}
                  </p>
                )}
              </>
            )}
          </div>
          {stamp && (
            <p key={at} className={c.stamp} data-slam={!cameBack}>
              <span lang="ja" aria-hidden>
                {stamp.kanji}
              </span>
              {stamp.text}
            </p>
          )}
        </div>
      </div>
      <canvas ref={belt} className={c.belt} aria-hidden />
      <noscript>
        <ul className={c.plain}>
          {copy.parcels.map((x) => (
            <li key={x.from}>
              {x.from}: {x.ask} {x.sent ? "I said yes." : "I said no."} {x.did}
            </li>
          ))}
        </ul>
      </noscript>
    </section>
  );
}
