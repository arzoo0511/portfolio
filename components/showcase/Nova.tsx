"use client";

// A hundred calls to NOVA, one bar each. The ones it heard stand up and move like a
// voice; the ones it missed drop off the screen. Your own voice can drive them.

import { useCallback, useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { nova } from "@/lib/showcase";
import { clamp, damp, lerp, pointer, useStage } from "./stage";
import css from "./showcase.module.css";

const N = 100;
const BAR = "#3a0116";
const GONE = "#d9517b";
const NOISE = "#fb86a9";
const STOPS = [0.1, 0.46, 0.84]; // where each room sits in the scroll

const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
/** The order calls are lost in, so each room loses the ones the last room lost and more. */
const ORDER = (() => {
  const r = rng(17);
  const a = Array.from({ length: N }, (_, i) => i);
  for (let i = N - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  const rank = new Uint8Array(N);
  a.forEach((bar, n) => (rank[bar] = n));
  return rank;
})();
/** Loudness along a short sentence: a few words, with gaps between them. */
const WORDS = [[0.07, 0.05, 0.62], [0.19, 0.055, 1], [0.33, 0.04, 0.55], [0.47, 0.07, 0.92], [0.61, 0.035, 0.6], [0.74, 0.06, 1], [0.9, 0.05, 0.7]];
const SHAPE = Array.from({ length: N }, (_, i) => {
  const x = i / (N - 1);
  return 0.13 + WORDS.reduce((s, [at, wide, loud]) => s + loud * Math.exp(-(((x - at) / wide) ** 2)), 0) * (0.62 + 0.38 * Math.abs(Math.sin(i * 1.9)));
});

type Piece = { x: number; y: number; h: number; vx: number; vy: number; a: number; va: number };
type Ears = { ctx: AudioContext; stream: MediaStream; node: AnalyserNode; bins: Uint8Array<ArrayBuffer> };

export default function Nova() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const slot = useRef<HTMLDivElement>(null);
  const [room, setRoom] = useState(0);
  const [mic, setMic] = useState<"off" | "on" | "no">("off");
  const ears = useRef<Ears | null>(null);
  const asking = useRef(0); // goes up whenever an answer to "may I listen?" would come too late
  const q = useRef({ room: 0, picked: 2, noise: 0, h: new Float32Array(N), v: new Float32Array(N), up: new Uint8Array(N).fill(1), when: new Float32Array(N), pieces: [] as Piece[] });

  const deaf = useCallback(() => {
    const e = ears.current;
    asking.current++;
    ears.current = null;
    e?.stream.getTracks().forEach((t) => t.stop());
    void e?.ctx.close();
    setMic((m) => (m === "on" ? "off" : m));
  }, []);
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    // The microphone goes off once this scene is mostly gone, or the tab is hidden. Just
    // touching the edge of the screen still counts as visible, so the margin matters.
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && deaf(), { rootMargin: "-25% 0px" });
    const hide = () => document.hidden && deaf();
    io.observe(el);
    document.addEventListener("visibilitychange", hide);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", hide);
      deaf();
    };
  }, [deaf]);

  const listen = async () => {
    if (ears.current) return deaf();
    const ask = ++asking.current;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (ask !== asking.current) return stream.getTracks().forEach((t) => t.stop());
      const ctx = new AudioContext();
      const node = ctx.createAnalyser();
      node.fftSize = 512;
      node.smoothingTimeConstant = 0.72;
      ctx.createMediaStreamSource(stream).connect(node); // measured here, never played, kept or sent
      ears.current = { ctx, stream, node, bins: new Uint8Array(node.frequencyBinCount) };
      setMic("on");
    } catch {
      if (ask === asking.current) setMic("no");
    }
  };

  const enter = (i: number) => {
    const el = root.current!;
    q.current.picked = i;
    if (el.offsetHeight < window.innerHeight * 1.5) return; // not pinned
    window.scrollTo({ top: window.scrollY + el.getBoundingClientRect().top + (el.offsetHeight - window.innerHeight) * STOPS[i] });
  };

  useStage(
    root,
    ({ p, t, dt, w, h, reduced }) => {
      const s = q.current;
      const el = canvas.current;
      const g = el?.getContext("2d");
      const box = slot.current;
      if (!el || !g || !box) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      const H = el.clientHeight;
      if (el.width !== Math.round(w * dpr) || el.height !== Math.round(H * dpr)) {
        el.width = Math.round(w * dpr);
        el.height = Math.round(H * dpr);
      }
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, H);

      const now = reduced ? s.picked : p < 0.28 ? 0 : p < 0.64 ? 1 : 2;
      if (now !== s.room) {
        s.room = now;
        setRoom(now);
      }
      const heard = nova.rooms[now].heard;

      /* your voice, if you gave it one */
      const e = ears.current;
      if (e) e.node.getByteFrequencyData(e.bins);

      const left = box.offsetLeft;
      const wide = box.clientWidth;
      const mid = box.offsetTop + box.clientHeight / 2;
      const tall = box.clientHeight / 2;
      const pitch = wide / N;
      const thick = Math.max(2, pitch * 0.62);
      const top = el.getBoundingClientRect().top;
      const near = { x: pointer.x, y: pointer.y - top };

      s.noise = lerp(s.noise, now ? 1 : 0, reduced ? 1 : damp(4, dt));
      if (s.noise > 0.01) {
        g.fillStyle = NOISE;
        const beat = reduced ? 0 : Math.floor(t * 18);
        for (let i = 0; i < N * 2; i++) {
          const k = Math.abs(Math.sin((i + 1) * 12.9898 + beat * 78.233) * 43758.5453) % 1;
          const hh = (0.12 + k * 0.62) * tall * s.noise;
          g.fillRect(left + (i / 2) * pitch, mid - hh, pitch * 0.34, hh * 2);
        }
      }

      g.lineCap = "round";
      for (let i = 0; i < N; i++) {
        const x = left + (i + 0.5) * pitch;
        const up = ORDER[i] < heard ? 1 : 0;
        if (up !== s.up[i]) {
          // They go one after another, not all at once.
          s.up[i] = up;
          s.when[i] = reduced ? 0 : t + ((ORDER[i] * 37) % N) * 0.007;
        }
        const live = t >= s.when[i] ? up : 1 - up;
        let loud = SHAPE[i] * (reduced ? 1 : 0.72 + 0.28 * Math.sin(t * (5 + (i % 7) * 0.5) + i * 0.7) * Math.cos(t * 1.7 + i * 0.13));
        if (e) loud = 0.05 + (e.bins[Math.min(e.bins.length - 1, 2 + Math.round(Math.abs(i - N / 2) * 1.5))] / 255) * (0.7 + 0.5 * SHAPE[i]) * 1.15;
        const d = Math.abs(near.x - x);
        if (!e && Math.abs(near.y - mid) < tall * 1.2 && d < 90) loud += (1 - d / 90) * 0.35;
        const goal = live ? clamp(loud, 0.04, 1) * tall : 0;
        if (!live && s.h[i] > tall * 0.12 && !reduced) {
          s.pieces.push({ x, y: mid, h: s.h[i], vx: (Math.sin(i * 5.3) * 0.5) * 150, vy: -90 - Math.abs(Math.sin(i * 2.1)) * 180, a: 0, va: Math.sin(i * 3.7) * 5 });
          s.h[i] = 0;
          s.v[i] = 0;
        }
        if (reduced) s.h[i] = goal;
        else {
          s.v[i] += ((goal - s.h[i]) * 260 - s.v[i] * 24) * dt;
          s.h[i] = Math.max(0, s.h[i] + s.v[i] * dt);
        }
        if (s.h[i] > 1.5) {
          g.strokeStyle = BAR;
          g.lineWidth = thick;
          g.beginPath();
          g.moveTo(x, mid - s.h[i]);
          g.lineTo(x, mid + s.h[i]);
          g.stroke();
        } else {
          g.fillStyle = GONE;
          g.beginPath();
          g.arc(x, mid, thick * 0.55, 0, 7);
          g.fill();
        }
      }

      /* the calls nobody heard */
      g.strokeStyle = BAR;
      g.lineWidth = thick;
      for (const o of s.pieces) {
        o.vy += 1500 * dt;
        o.x += o.vx * dt;
        o.y += o.vy * dt;
        o.a += o.va * dt;
        const [cx, cy] = [Math.sin(o.a) * o.h, Math.cos(o.a) * o.h];
        g.beginPath();
        g.moveTo(o.x - cx, o.y - cy);
        g.lineTo(o.x + cx, o.y + cy);
        g.stroke();
      }
      if (s.pieces.length) s.pieces = s.pieces.filter((o) => o.y - o.h < h + 40);
    },
    { still: 0.84 },
  );

  return (
    <section ref={root} className={css.stage} style={{ "--len": 310 } as React.CSSProperties} data-nav-bg="#ff9fbd" data-nav-ink="#3a0116" id="nova" aria-labelledby="nova-title">
      <div className={`${css.pin} ${css.nova}`}>
        <canvas ref={canvas} className={css.canvas} aria-hidden />
        <div className={css.trialHead}>
          <div>
            <h2 id="nova-title" className={css.display} data-fall>
              {nova.name}
            </h2>
            <div className={css.beats}>
              {nova.rooms.map((r, i) => (
                <div key={r.title} className={css.beat} data-on={room === i} data-fall={room === i ? "" : undefined}>
                  <h3 className={css.title}>{r.title}</h3>
                  <p>{r.body}</p>
                </div>
              ))}
            </div>
          </div>
          <p className={css.tally} data-fall aria-live="polite" aria-label={`${nova.rooms[room].heard} ${nova.rooms[room].unit}`}>
            <span key={room}>{nova.rooms[room].heard}</span>
            <small>{nova.rooms[room].unit}</small>
          </p>
        </div>
        <div ref={slot} className={css.voices} />
        <div className={css.controls}>
          <div className={css.asks} role="group" aria-label="Which room">
            {nova.rooms.map((r, i) => (
              <button key={r.title} type="button" className={css.ask} aria-pressed={room === i} onClick={() => enter(i)} data-fall>
                {r.label}
              </button>
            ))}
          </div>
          <div className={css.micRow}>
            <button type="button" className={css.ask} aria-pressed={mic === "on"} onClick={listen} data-fall>
              {mic === "on" ? <MicOff size={17} aria-hidden /> : <Mic size={17} aria-hidden />}
              {mic === "on" ? "Stop listening" : "Try it with your voice"}
            </button>
            <p className={css.small} role="status">
              {mic === "on" ? "Talk, then switch rooms. Nothing is recorded or sent." : mic === "no" ? "No microphone, so these voices are drawn." : nova.stack}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
