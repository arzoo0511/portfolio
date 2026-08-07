"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronDown } from "lucide-react";
import { experience, logoUrl } from "@/lib/data";
import SectionHeading from "./SectionHeading";
import ContributionGraph from "./ContributionGraph";

export default function Experience() {
  const [open, setOpen] = useState<number>(0);

  return (
    <section id="experience" className="px-6 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Career" title="Work Experience" />

        <div className="space-y-4">
          {experience.map((job, i) => {
            const isOpen = open === i;
            return (
              <div key={job.company} className="card-solid overflow-hidden">
                <button
                  onClick={() => setOpen(isOpen ? -1 : i)}
                  className="flex w-full items-center gap-4 p-5 text-left"
                >
                  {job.logoDomain && (
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                      <Image
                        src={logoUrl(job.logoDomain, 64)}
                        alt={`${job.company} logo`}
                        width={24}
                        height={24}
                        unoptimized
                        className="h-6 w-6 object-contain"
                      />
                    </span>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-heading text-base font-semibold text-[var(--color-heading)]">
                        {job.role}
                      </h3>
                      <span className="text-[var(--color-muted)]">·</span>
                      <span className="text-sm font-medium text-[var(--color-accent-deep)]">
                        {job.company}
                      </span>
                      {job.current && (
                        <span className="pill px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide">
                          Active
                        </span>
                      )}
                    </div>
                    <p className="mt-1 font-mono text-xs text-[var(--color-muted)]">
                      {job.window}
                      {job.location ? ` · ${job.location}` : ""}
                    </p>
                  </div>
                  <ChevronDown
                    className={`h-5 w-5 shrink-0 text-[var(--color-muted)] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="border-t border-dashed border-[var(--color-accent-line)] px-5 pb-5 pt-4">
                    <p className="text-sm leading-relaxed text-[var(--color-foreground)]">
                      {job.summary}
                    </p>
                    <div className="mt-4 space-y-4">
                      {job.highlights.map((h) => (
                        <div key={h.title}>
                          <h4 className="text-sm font-semibold text-[var(--color-ink)]">
                            {h.title}
                          </h4>
                          <p className="mt-1 text-sm leading-relaxed text-[var(--color-foreground)]">
                            {h.body}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {h.stack.map((s) => (
                              <span
                                key={s}
                                className="rounded-full border border-[var(--color-border)] bg-[var(--color-bg-alt)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]"
                              >
                                {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-6">
          <ContributionGraph />
        </div>
      </div>
    </section>
  );
}
