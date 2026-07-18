"use client";

import { ArrowUpRight, FileText } from "lucide-react";
import { publications, blog, type Publication } from "../data";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

const STATUS: Record<
  Publication["status"],
  { label: string; color: string }
> = {
  accepted: { label: "Accepted", color: "#4fe0e6" },
  review: { label: "Under review", color: "#e8c88a" },
  published: { label: "Published", color: "#34d399" },
};

export default function ResearchNeo() {
  return (
    <section
      id="research"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28 md:px-16"
    >
      <SectionHeading
        index="03"
        kicker="Research"
        title="Papers & signals"
        className="mb-16"
      />

      {/* publications */}
      <div className="space-y-3">
        {publications.map((p, i) => {
          const s = STATUS[p.status];
          return (
            <Reveal key={i} delay={i * 0.05}>
              <a
                href={p.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="read"
                className="group grid grid-cols-[auto_1fr_auto] items-center gap-5 rounded-2xl border border-white/8 bg-white/[0.02] px-5 py-5 transition-all duration-300 hover:border-white/20 hover:bg-white/[0.05] md:px-7"
              >
                <FileText className="h-5 w-5 text-white/30 transition-colors group-hover:text-gold" />
                <div>
                  <h3 className="font-heading text-base font-semibold text-white/90 transition-colors group-hover:text-white md:text-lg">
                    {p.title}
                  </h3>
                  <div className="mt-1.5 flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.15em] text-white/40">
                    <span>{p.venue}</span>
                    <span className="text-white/20">·</span>
                    <span>{p.year}</span>
                    <span
                      className="inline-flex items-center gap-1.5 rounded-full px-2 py-0.5"
                      style={{ color: s.color, background: `${s.color}14` }}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ background: s.color }}
                      />
                      {s.label}
                    </span>
                  </div>
                </div>
                <ArrowUpRight className="h-5 w-5 text-white/25 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-white" />
              </a>
            </Reveal>
          );
        })}
      </div>

      {/* writing */}
      <div className="mt-16">
        <Reveal>
          <div className="mb-6 flex items-center gap-4">
            <span className="font-mono text-xs uppercase tracking-[0.3em] text-white/45">
              Field notes
            </span>
            <span className="h-px flex-1 bg-white/10" />
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/30">
              medium.com/@arzoorai26
            </span>
          </div>
        </Reveal>

        <div className="grid gap-4 md:grid-cols-3">
          {blog.map((b, i) => (
            <Reveal key={i} delay={i * 0.06}>
              <a
                href={b.href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="read"
                className="group flex h-full flex-col rounded-2xl border border-white/8 bg-white/[0.02] p-6 transition-all duration-300 hover:-translate-y-1 hover:border-violet/30 hover:bg-white/[0.05]"
              >
                <div className="mb-4 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.15em] text-white/40">
                  <span className="rounded-full border border-white/10 px-2 py-0.5">
                    {b.category}
                  </span>
                  <span>{b.readTime}</span>
                </div>
                <h3 className="font-heading text-base font-semibold leading-snug text-white/90 transition-colors group-hover:text-white">
                  {b.title}
                </h3>
                <p className="mt-3 flex-1 text-[13px] leading-relaxed text-white/50">
                  {b.excerpt}
                </p>
                <div className="mt-5 flex items-center justify-between">
                  <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/35">
                    {b.date}
                  </span>
                  <ArrowUpRight className="h-4 w-4 text-white/30 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-violet" />
                </div>
              </a>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
