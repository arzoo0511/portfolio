"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

const GLYPHS = "アイウエオ01<>/[]{}*#%&ABCDEFXYZ".split("");

type Props = {
  text: string;
  className?: string;
  as?: keyof React.JSX.IntrinsicElements;
  /** ms per character reveal step */
  speed?: number;
  trigger?: "view" | "mount";
};

/** ScrambleText — decodes from random glyphs into the target text. */
export function ScrambleText({
  text,
  className,
  as = "span",
  speed = 34,
  trigger = "view",
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const [display, setDisplay] = useState(text);
  const started = useRef(false);

  useEffect(() => {
    const go = trigger === "mount" || inView;
    if (!go || started.current) return;
    started.current = true;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setDisplay(text);
      return;
    }

    let frame = 0;
    let raf = 0;
    const total = text.length;
    let last = 0;

    const tick = (now: number) => {
      if (now - last >= speed) {
        last = now;
        const revealed = Math.floor(frame);
        let out = "";
        for (let i = 0; i < total; i++) {
          if (text[i] === " ") {
            out += " ";
          } else if (i < revealed) {
            out += text[i];
          } else {
            out += GLYPHS[Math.floor(Math.random() * GLYPHS.length)];
          }
        }
        setDisplay(out);
        frame += 0.6;
      }
      if (frame < total) {
        raf = requestAnimationFrame(tick);
      } else {
        setDisplay(text);
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, text, speed, trigger]);

  const Tag = as as "span";
  return (
    <Tag ref={ref as never} className={className}>
      {display}
    </Tag>
  );
}
