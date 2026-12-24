import { skills } from "@/lib/data";
import SectionHeading from "./SectionHeading";

export default function Skills() {
  return (
    <section className="border-t border-[var(--color-border)] bg-[var(--color-bg-alt)] px-6 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Toolbox" title="My Skills" />

        <div className="grid gap-5 sm:grid-cols-2">
          {skills.map((group) => (
            <div key={group.group} className="card-dashed p-5">
              <h3 className="mb-3 font-heading text-sm font-semibold uppercase tracking-wide text-[var(--color-accent-deep)]">
                {group.group}
              </h3>
              <div className="flex flex-wrap gap-2">
                {group.items.map(({ name: item }) => (
                  <span
                    key={item}
                    className="pill px-3 py-1 text-xs font-medium"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
