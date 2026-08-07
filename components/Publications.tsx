import { FileText } from "lucide-react";
import { publications } from "@/lib/data";
import SectionHeading from "./SectionHeading";

const statusStyle: Record<string, string> = {
  accepted: "bg-[var(--color-accent-tint)] text-[var(--color-accent-deep)] border-[var(--color-accent-line)]",
  review: "bg-[var(--color-bg-alt)] text-[var(--color-muted)] border-[var(--color-border)]",
  published: "bg-[var(--color-accent-tint)] text-[var(--color-accent-deep)] border-[var(--color-accent-line)]",
};

const statusLabel: Record<string, string> = {
  accepted: "Accepted",
  review: "Under Review",
  published: "Published",
};

export default function Publications() {
  return (
    <section id="publications" className="px-6 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Research" title="Publications" />

        <div className="space-y-3">
          {publications.map((pub) => (
            <a
              key={pub.title}
              href={pub.href}
              target="_blank"
              rel="noopener noreferrer"
              className="card-solid flex flex-col gap-3 p-5 transition-colors hover:border-[var(--color-accent-line)] hover:bg-[var(--color-accent-tint)]/30 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                <FileText className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent-deep)]" />
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                    {pub.title}
                  </h3>
                  <p className="mt-1 text-xs text-[var(--color-muted)]">
                    {pub.venue} · {pub.year}
                  </p>
                </div>
              </div>
              <span
                className={`w-fit shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium ${statusStyle[pub.status]}`}
              >
                {statusLabel[pub.status]}
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
