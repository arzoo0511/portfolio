"use client";

import { useEffect, useRef } from "react";
import { useInView } from "framer-motion";
import { ScrambleText } from "./ScrambleText";
import { Reveal } from "./Reveal";
import { useSound } from "../useSound";

type Props = {
  index: string;
  kicker: string;
  title: string;
  className?: string;
};

/** SectionHeading — a numbered kicker + decoding display title on a hairline. */
export function SectionHeading({ index, kicker, title, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-20% 0px" });
  const { playReveal } = useSound();

  useEffect(() => {
    if (inView) playReveal();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView]);

  return (
    <div ref={ref} className={className}>
      <Reveal>
        <div className="mb-5 flex items-center gap-4">
          <span className="font-mono text-xs tracking-[0.3em] text-gold/80">
            {index}
          </span>
          <span className="h-px w-10 bg-gradient-to-r from-gold/60 to-transparent" />
          <span className="font-mono text-xs uppercase tracking-[0.35em] text-white/45">
            {kicker}
          </span>
        </div>
      </Reveal>
      <Reveal delay={0.05}>
        <h2 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight text-heading sm:text-5xl md:text-6xl">
          <ScrambleText text={title} />
        </h2>
      </Reveal>
    </div>
  );
}
