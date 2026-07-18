"use client";

import { ArrowUpRight, Award, Github, FileText } from "lucide-react";
import { projects, ACCENT, type Project } from "../data";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";
import { TiltCard } from "../ui/TiltCard";

function LinkPill({ label, href }: { label: string; href: string }) {
  const Icon = label === "GitHub" ? Github : FileText;
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      data-cursor="open"
      className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/5 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-white/70 transition-colors hover:bg-white/12 hover:text-white"
    >
      <Icon className="h-3 w-3" />
      {label}
    </a>
  );
}

function Featured({ p }: { p: Project }) {
  const c = ACCENT[p.accent];
  return (
    <Reveal>
      <TiltCard
        className="group relative overflow-hidden rounded-[2rem]"
        max={5}
      >
        <div
          className="glass relative overflow-hidden rounded-[2rem] p-8 md:p-12"
          style={{ boxShadow: `inset 0 0 120px -60px ${c}` }}
        >
          {/* glow blobs */}
          <div
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-30 blur-[90px]"
            style={{ background: c }}
          />
          <div className="relative grid gap-8 lg:grid-cols-[1.3fr_1fr]">
            <div>
              {p.award && (
                <div
                  className="mb-5 inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-[0.2em]"
                  style={{
                    borderColor: `${c}55`,
                    color: c,
                    background: `${c}12`,
                  }}
                >
                  <Award className="h-3 w-3" />
                  {p.award}
                </div>
              )}
              <div className="mb-1 flex items-center gap-3">
                <span className="font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">
                  featured
                </span>
                <span className="h-px w-8" style={{ background: `${c}88` }} />
              </div>
              <h3
                className="font-display text-5xl font-extrabold tracking-tight md:text-7xl"
                style={{ color: c }}
              >
                {p.name}
              </h3>
              <p className="mt-2 font-heading text-lg text-white/85">{p.tag}</p>
              <p className="mt-5 max-w-xl leading-relaxed text-white/60">
                {p.blurb}
              </p>
              <div className="mt-6 flex flex-wrap gap-1.5">
                {p.stack.map((s) => (
                  <span
                    key={s}
                    className="rounded-md border border-white/8 bg-white/5 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wide text-white/55"
                  >
                    {s}
                  </span>
                ))}
              </div>
              <div className="mt-7 flex flex-wrap gap-2">
                {p.links.map((l) => (
                  <LinkPill key={l.label} {...l} />
                ))}
              </div>
            </div>

            {/* metrics */}
            <div className="flex flex-col justify-center gap-3">
              {p.metrics?.map((m, i) => (
                <div
                  key={i}
                  className="glass-soft flex items-baseline gap-4 rounded-2xl p-5"
                >
                  <span
                    className="font-display text-4xl font-extrabold tracking-tight md:text-5xl"
                    style={{ color: c }}
                  >
                    {m.k}
                  </span>
                  <span className="text-sm leading-tight text-white/55">
                    {m.v}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </TiltCard>
    </Reveal>
  );
}

function Card({ p, index }: { p: Project; index: number }) {
  const c = ACCENT[p.accent];
  return (
    <Reveal delay={index * 0.06}>
      <TiltCard className="group relative h-full overflow-hidden rounded-3xl" max={9}>
        <div className="glass-soft relative flex h-full flex-col overflow-hidden rounded-3xl p-7 transition-colors duration-300 group-hover:border-white/15">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-0 blur-[70px] transition-opacity duration-500 group-hover:opacity-40"
            style={{ background: c }}
          />
          <div className="relative flex items-start justify-between">
            <div>
              <h3
                className="font-display text-3xl font-extrabold tracking-tight"
                style={{ color: c }}
              >
                {p.name}
              </h3>
              <p className="mt-1 text-sm font-medium text-white/80">{p.tag}</p>
            </div>
            <span
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/10 text-white/40 transition-all duration-300 group-hover:rotate-45"
              style={{ color: c }}
            >
              <ArrowUpRight className="h-4 w-4" />
            </span>
          </div>

          {p.award && (
            <div
              className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[9px] uppercase tracking-[0.15em]"
              style={{ color: c, background: `${c}12`, border: `1px solid ${c}33` }}
            >
              <Award className="h-3 w-3" /> {p.award}
            </div>
          )}

          <p className="mt-4 flex-1 text-[13px] leading-relaxed text-white/55">
            {p.blurb}
          </p>

          {p.metrics && (
            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
              {p.metrics.map((m, i) => (
                <div key={i}>
                  <span
                    className="font-display text-xl font-extrabold"
                    style={{ color: c }}
                  >
                    {m.k}
                  </span>{" "}
                  <span className="font-mono text-[9px] uppercase tracking-wide text-white/40">
                    {m.v}
                  </span>
                </div>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-wrap gap-1.5">
            {p.stack.slice(0, 5).map((s) => (
              <span
                key={s}
                className="rounded-md border border-white/8 bg-white/5 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wide text-white/50"
              >
                {s}
              </span>
            ))}
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {p.links.map((l) => (
              <LinkPill key={l.label} {...l} />
            ))}
          </div>
        </div>
      </TiltCard>
    </Reveal>
  );
}

export default function ProjectsNeo() {
  const featured = projects.find((p) => p.featured);
  const rest = projects.filter((p) => !p.featured);

  return (
    <section
      id="lab"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28 md:px-16"
    >
      <SectionHeading
        index="02"
        kicker="Projects"
        title="The lab"
        className="mb-16"
      />

      {featured && <Featured p={featured} />}

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((p, i) => (
          <Card key={p.name} p={p} index={i} />
        ))}
      </div>
    </section>
  );
}
