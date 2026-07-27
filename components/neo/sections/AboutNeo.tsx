"use client";

import { motion } from "framer-motion";
import { GraduationCap, MapPin, BadgeCheck, Sparkles } from "lucide-react";
import { profile, education, stats } from "../data";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";
import { Counter } from "../ui/Counter";
import { TiltCard } from "../ui/TiltCard";

export default function AboutNeo() {
  return (
    <section
      id="about"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28 md:px-16"
    >
      <SectionHeading
        index="00"
        kicker="Identity"
        title="Behind the models"
        className="mb-16"
      />

      <div className="grid gap-10 md:grid-cols-[0.9fr_1.1fr] md:gap-16">
        {/* photo placeholder + facts */}
        <Reveal>
          <TiltCard className="relative overflow-hidden rounded-3xl" max={6}>
            <div className="glass relative aspect-[4/5] overflow-hidden rounded-3xl">
              {profile.avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={profile.avatar}
                  alt={profile.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="marker-dot relative flex h-full w-full flex-col items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-br from-violet/10 via-transparent to-cyan/10" />
                  <motion.div
                    animate={{ y: ["-45%", "45%"] }}
                    transition={{
                      duration: 3.5,
                      repeat: Infinity,
                      repeatType: "reverse",
                      ease: "easeInOut",
                    }}
                    className="absolute inset-x-0 h-16 bg-gradient-to-b from-transparent via-gold/20 to-transparent blur-sm"
                  />

                  {/* radar scan rings */}
                  <motion.span
                    aria-hidden
                    animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut" }}
                    className="absolute h-28 w-28 rounded-full border border-cyan/40"
                  />
                  <motion.span
                    aria-hidden
                    animate={{ scale: [1, 1.9], opacity: [0.5, 0] }}
                    transition={{
                      duration: 2.6,
                      repeat: Infinity,
                      ease: "easeOut",
                      delay: 1.3,
                    }}
                    className="absolute h-28 w-28 rounded-full border border-gold/40"
                  />
                  <motion.span
                    aria-hidden
                    animate={{ rotate: 360 }}
                    transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                    className="absolute h-32 w-32 rounded-full border border-dashed border-white/10"
                  />

                  <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-white/15 bg-white/5 backdrop-blur-sm">
                    <span className="font-display text-3xl font-extrabold text-white/70">
                      AR
                    </span>
                  </div>

                  {/* telemetry readout, in place of a photo */}
                  <div className="relative mt-7 flex flex-col items-center gap-1.5 font-mono text-[9px] uppercase tracking-[0.25em] text-white/35">
                    <div className="flex items-center gap-2">
                      <span className="h-1 w-1 animate-pulse rounded-full bg-emerald-400" />
                      <span>identity · online</span>
                    </div>
                    <span className="text-white/25">{profile.location}</span>
                  </div>
                </div>
              )}
              <div className="absolute bottom-3 left-3 rounded-full border border-white/10 bg-black/40 px-3 py-1 font-mono text-[9px] uppercase tracking-[0.2em] text-white/50 backdrop-blur">
                subject · arzoo_rai
              </div>
            </div>
          </TiltCard>
        </Reveal>

        {/* bio + education */}
        <div className="flex flex-col justify-center">
          <Reveal delay={0.05}>
            <p className="text-lg leading-relaxed text-white/75 md:text-xl">
              I&apos;m an AI/ML engineer who likes the hard, physical end of
              intelligence — models that have to work in the messy real world.
            </p>
          </Reveal>
          <Reveal delay={0.12}>
            <p className="mt-5 leading-relaxed text-white/55">
              Right now I&apos;m at{" "}
              <span className="text-gold">Deloitte</span> building BEV perception
              for autonomous driving on laneless Indian roads and shipping{" "}
              <span className="text-violet">fully offline</span> in-cabin voice
              assistants that run on a Jetson with zero cloud. Before that I
              shipped a production RAG assistant at Univest, and on the side I
              research reinforcement learning for markets — one paper accepted at{" "}
              <span className="text-cyan">IEEE FMLDS 2026</span>.
            </p>
          </Reveal>

          <Reveal delay={0.18}>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {[
                { Icon: GraduationCap, k: education.degree, v: education.window },
                { Icon: Sparkles, k: "CGPA", v: education.cgpa },
                { Icon: BadgeCheck, k: "AWS ML Engineer", v: "Associate" },
                { Icon: MapPin, k: "Based in", v: profile.location },
              ].map((f, i) => (
                <div
                  key={i}
                  className="glass-soft flex items-start gap-3 rounded-xl p-4"
                >
                  <f.Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold/80" />
                  <div>
                    <div className="text-sm font-medium text-white/85">
                      {f.k}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/40">
                      {f.v}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </div>

      {/* stats band */}
      <div className="mt-20 grid grid-cols-2 gap-px overflow-hidden rounded-3xl border border-white/8 bg-white/5 md:grid-cols-3 lg:grid-cols-6">
        {stats.map((s, i) => (
          <Reveal key={i} delay={i * 0.05}>
            <div className="group relative h-full bg-[#0a0712]/60 p-6 transition-colors hover:bg-white/[0.04]">
              <div className="font-display text-3xl font-extrabold tracking-tight text-heading md:text-4xl">
                <Counter
                  to={s.value}
                  prefix={s.prefix ?? ""}
                  suffix={s.suffix ?? ""}
                />
              </div>
              <div className="mt-2 text-xs font-medium text-white/70">
                {s.label}
              </div>
              <div className="mt-1 font-mono text-[9px] uppercase leading-relaxed tracking-[0.12em] text-white/35">
                {s.sub}
              </div>
              <span className="absolute bottom-0 left-0 h-0.5 w-0 bg-gradient-to-r from-gold to-transparent transition-all duration-500 group-hover:w-full" />
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
