import { Users } from "lucide-react";
import { leadership } from "@/lib/data";
import SectionHeading from "./SectionHeading";

export default function Leadership() {
  return (
    <section
      id="leadership"
      className="border-t border-[var(--color-border)] bg-[var(--color-bg-alt)] px-6 py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Community" title="Leadership" />

        <div className="grid gap-5 sm:grid-cols-2">
          {leadership.map((item) => (
            <div key={item.role + item.org} className="card-dashed p-5">
              <div className="mb-2 flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-accent-tint)] text-[var(--color-accent-deep)]">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-sm font-semibold text-[var(--color-heading)]">
                    {item.role} · {item.org}
                  </h3>
                  <p className="font-mono text-xs text-[var(--color-muted)]">{item.window}</p>
                </div>
              </div>
              <p className="text-sm leading-relaxed text-[var(--color-foreground)]">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
