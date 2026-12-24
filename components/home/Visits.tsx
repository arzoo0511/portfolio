"use client";

// The visit count, on a printer's numbering machine. If this visit is a new one, the
// last wheel clicks over as it is counted.

import { useEffect, useState } from "react";
import s from "./home.module.css";
import c from "./visits.module.css";

type Count = { n: number; fresh: boolean };

/** One browser counts once a day. Asked once per page load, however often this mounts. */
let asked: Promise<Count | null> | null = null;
const ask = () =>
  (asked ??= (async () => {
    const today = new Date().toDateString();
    let fresh = true;
    try {
      fresh = localStorage.getItem("visit") !== today;
    } catch {}
    try {
      const r = await fetch("/api/visits", { method: fresh ? "POST" : "GET" });
      const n = (await r.json()).visits;
      if (typeof n !== "number" || n < 1) return null;
      if (fresh) localStorage.setItem("visit", today);
      return { n, fresh };
    } catch {
      return null;
    }
  })());

export default function Visits() {
  const [count, setCount] = useState<Count | null>(null);
  const [turned, setTurned] = useState(false);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    let left = false;
    void ask().then((k) => {
      if (left || !k) return;
      setCount(k);
      timer = setTimeout(() => setTurned(true), 900);
    });
    return () => {
      left = true;
      clearTimeout(timer);
    };
  }, []);

  if (!count) return null; // no store, or no answer: show nothing rather than a made-up number
  const { n, fresh } = count;
  const now = String(n).padStart(5, "0");
  const before = String(fresh ? n - 1 : n).padStart(now.length, "0");
  return (
    <p className={c.visits}>
      <span className={c.wheels} aria-hidden>
        {[...now].map((d, i) => {
          const old = Number(before[i]);
          const to = Number(d) < old ? 10 : Number(d); // 9 rolls on to 0
          return (
            <span key={i} className={c.wheel}>
              <i style={{ "--d": turned ? to : old } as React.CSSProperties}>
                {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((x, k) => (
                  <b key={k}>{x}</b>
                ))}
              </i>
            </span>
          );
        })}
      </span>
      <span className={s.hidden}>{n.toLocaleString("en-US")} </span>
      <span>{n === 1 ? "visit so far" : "visits so far"}</span>
    </p>
  );
}
