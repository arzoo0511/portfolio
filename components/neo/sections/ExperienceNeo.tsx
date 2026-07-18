"use client";

import { useRef } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { experience } from "../data";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

export default function ExperienceNeo() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 60%", "end 60%"],
  });
  const spine = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    mass: 0.4,
  });

  return (
    <section
      id="work"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28 md:px-16"
    >
      <SectionHeading
        index="01"
        kicker="Experience"
        title="Where I've shipped"
        className="mb-16"
      />

      <div ref={ref} className="relative pl-8 md:pl-16">
        {/* spine track */}
        <div className="absolute left-0 top-2 h-full w-px bg-white/10 md:left-6" />
        {/* spine fill */}
        <motion.div
          style={{ scaleY: spine }}
          className="absolute left-0 top-2 h-full w-px origin-top bg-gradient-to-b from-gold via-violet to-cyan shadow-[0_0_12px_rgba(232,200,138,0.5)] md:left-6"
        />

        <div className="space-y-20">
          {experience.map((exp, i) => (
            <div key={i} className="relative">
              {/* node */}
              <div className="absolute -left-8 top-1.5 md:-left-16">
                <span className="relative flex h-4 w-4 items-center justify-center">
                  {exp.current && (
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-gold/60" />
                  )}
                  <span className="relative h-3 w-3 rounded-full border-2 border-gold bg-[#050308]" />
                </span>
              </div>

              <Reveal>
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h3 className="font-display text-2xl font-bold text-heading md:text-3xl">
                    {exp.company}
                  </h3>
                  <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                    {exp.role}
                  </span>
                  {exp.current && (
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-emerald-300">
                      now
                    </span>
                  )}
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-[0.15em] text-white/40">
                  <span>{exp.window}</span>
                  {exp.location && (
                    <>
                      <span className="text-white/20">·</span>
                      <span>{exp.location}</span>
                    </>
                  )}
                </div>
                <p className="mt-4 max-w-2xl leading-relaxed text-white/60">
                  {exp.summary}
                </p>
              </Reveal>

              {/* highlight cards */}
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {exp.highlights.map((h, j) => (
                  <Reveal key={j} delay={0.06 * j}>
                    <div
                      onTouchStart={() => {}}
                      className="group glass-soft h-full rounded-2xl p-5 transition-all duration-300 hover:-translate-y-1 hover:border-gold/30 active:-translate-y-0.5 active:border-gold/30"
                    >
                      <h4 className="mb-2 font-heading text-sm font-bold text-white/90">
                        {h.title}
                      </h4>
                      <p className="mb-4 text-[13px] leading-relaxed text-white/55">
                        {h.body}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {h.stack.map((s) => (
                          <span
                            key={s}
                            className="rounded-md border border-white/8 bg-white/5 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-white/50"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
