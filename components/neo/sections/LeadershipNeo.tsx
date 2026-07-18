"use client";

import { GitPullRequest, Users } from "lucide-react";
import { leadership } from "../data";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";

const ICONS = [Users, GitPullRequest];

export default function LeadershipNeo() {
  return (
    <section className="relative mx-auto max-w-6xl px-6 py-20 md:px-16">
      <SectionHeading
        index="05"
        kicker="Community"
        title="Open source & leading"
        className="mb-12"
      />
      <div className="grid gap-5 md:grid-cols-2">
        {leadership.map((l, i) => {
          const Icon = ICONS[i % ICONS.length];
          return (
            <Reveal key={i} delay={i * 0.08}>
              <div
                onTouchStart={() => {}}
                className="group relative overflow-hidden rounded-2xl border border-white/8 bg-white/[0.02] p-7 transition-all duration-300 hover:border-gold/25 hover:bg-white/[0.04] active:border-gold/25 active:bg-white/[0.04]"
              >
                <div className="pointer-events-none absolute -right-10 -top-10 text-white/[0.03] transition-colors group-hover:text-gold/10">
                  <Icon className="h-32 w-32" strokeWidth={1} />
                </div>
                <div className="relative">
                  <div className="flex items-baseline gap-3">
                    <h3 className="font-display text-xl font-bold text-heading">
                      {l.role}
                    </h3>
                    <span className="font-mono text-xs uppercase tracking-[0.2em] text-gold">
                      {l.org}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
                    {l.window}
                  </div>
                  <p className="mt-4 max-w-md leading-relaxed text-white/55">
                    {l.body}
                  </p>
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
