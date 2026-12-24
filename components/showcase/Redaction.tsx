"use client";

// Four overheard phone calls. Drag the marker across them: it only bites on
// personal details. Scrolling strikes them out one by one as well.

import { useRef, useState } from "react";
import { redaction } from "@/lib/showcase";
import { useStage } from "./stage";
import { Links } from "./ui";
import css from "./showcase.module.css";

// Number the strikeable runs once, in reading order.
let count = 0;
const LINES = redaction.lines.map((line) => line.map((run) => (typeof run === "string" ? run : { ...run, i: count++ })));
const TOTAL = count;

export default function Redaction() {
  const root = useRef<HTMLElement>(null);
  const pin = useRef<HTMLDivElement>(null);
  const [byHand, setByHand] = useState<number[]>([]);
  const [byScroll, setByScroll] = useState(0);
  const last = useRef(0);

  useStage(
    root,
    ({ p, h, reduced }) => {
      // Taller than the screen (phones): let it scroll to its end before it sticks.
      if (pin.current) pin.current.style.top = reduced ? "auto" : `${Math.min(0, h - pin.current.offsetHeight)}px`;
      const n = Math.max(0, Math.min(TOTAL, Math.floor((p - 0.22) / 0.14)));
      if (n !== last.current) {
        last.current = n;
        setByScroll(n);
      }
    },
    { still: 1 },
  );

  const gone = (i: number) => i < byScroll || byHand.includes(i);
  const strike = (i: number) => setByHand((s) => (s.includes(i) ? s : [...s, i]));
  const left = Array.from({ length: TOTAL }, (_, i) => i).filter((i) => !gone(i)).length;

  return (
    <section ref={root} className={css.stage} style={{ "--len": 260 } as React.CSSProperties} data-nav-bg="#ffffff" data-nav-ink="#0b0b0c" id="redaction" aria-labelledby="redaction-title">
      <div ref={pin} className={`${css.pin} ${css.redact}`}>
        <div className={css.redactHead}>
          <h2 id="redaction-title" className={css.displaySm} data-fall>
            {redaction.name}
          </h2>
          <p className={css.lead} data-fall>
            {redaction.lead}
          </p>
        </div>

        <div className={css.calls}>
          {LINES.map((line, li) => (
            <p key={li} className={css.call} data-fall>
              {line.map((run, ri) => {
                if (typeof run === "string") return <span key={ri}>{run}</span>;
                const { i } = run;
                return (
                  <button
                    key={ri}
                    type="button"
                    className={css.pii}
                    data-gone={gone(i)}
                    aria-label={gone(i) ? `Removed: ${run.tag}` : `Redact: ${run.pii}`}
                    onPointerEnter={() => strike(i)}
                    onFocus={() => strike(i)}
                    onClick={() => strike(i)}
                  >
                    <span className={css.piiText}>{run.pii}</span>
                    <span className={css.bar} aria-hidden>
                      {run.tag}
                    </span>
                  </button>
                );
              })}
            </p>
          ))}
          <p className={css.count} aria-live="polite" data-fall>
            {left === 0 ? "Nothing left to leak." : `${left} of ${TOTAL} still readable`}
            <span> All made-up numbers.</span>
          </p>
        </div>

        <div className={css.tools}>
          {redaction.tools.map((t) => (
            <div key={t.name}>
              <h3 className={css.title} data-fall>
                {t.name}
              </h3>
              <p data-fall>{t.body}</p>
              <Links items={t.links} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
