import { ExternalLink, Award } from "lucide-react";
import type { Project } from "@/lib/data";

export default function ProjectCard({ project }: { project: Project }) {
  return (
    <div className="card-dashed flex h-full flex-col p-5">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h3 className="font-heading text-lg font-semibold text-[var(--color-heading)]">
            {project.name}
          </h3>
          <p className="mt-0.5 text-xs font-medium text-[var(--color-accent-deep)]">
            {project.tag}
          </p>
        </div>
      </div>

      {project.award && (
        <span className="mb-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-[var(--color-accent-line)] bg-[var(--color-accent-tint)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-accent-deep)]">
          <Award className="h-3 w-3" /> {project.award}
        </span>
      )}

      <p className="text-sm leading-relaxed text-[var(--color-foreground)]">
        {project.blurb}
      </p>

      {project.metrics && project.metrics.length > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          {project.metrics.map((m) => (
            <div
              key={m.k}
              className="rounded-lg border border-[var(--color-border)] bg-[var(--color-bg-alt)] px-2 py-2 text-center"
            >
              <div className="font-heading text-sm font-bold text-[var(--color-accent-deep)]">
                {m.k}
              </div>
              <div className="mt-0.5 text-[10px] leading-tight text-[var(--color-muted)]">
                {m.v}
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="mt-4 flex flex-wrap gap-1.5">
        {project.stack.map((s) => (
          <span
            key={s}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2 py-0.5 font-mono text-[11px] text-[var(--color-muted)]"
          >
            {s}
          </span>
        ))}
      </div>

      <div className="mt-5 flex flex-wrap gap-2 pt-1">
        {project.links.map((link) => (
          <a
            key={link.label}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent-line)] hover:bg-[var(--color-accent-tint)] hover:text-[var(--color-accent-deep)]"
          >
            {link.label} <ExternalLink className="h-3 w-3" />
          </a>
        ))}
      </div>
    </div>
  );
}
