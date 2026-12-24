import { ArrowUpRight } from "lucide-react";
import type { LinkItem } from "@/lib/showcase";
import css from "./showcase.module.css";

/** First link is the main action, the rest are quieter. */
export function Links({ items }: { items: LinkItem[] }) {
  if (!items.length) return null;
  return (
    <div className={css.links}>
      {items.map((l) => (
        <a
          key={l.label}
          href={l.href}
          className={css.link}
          data-fall
          {...(l.href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
        >
          {l.label}
          <ArrowUpRight size={17} strokeWidth={2.2} aria-hidden />
        </a>
      ))}
    </div>
  );
}
