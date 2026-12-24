import { Star } from "lucide-react";
import { repo } from "@/lib/data";

export default function StarBanner() {
  return (
    <a
      href={repo.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-center gap-2 border-b border-[var(--hi,var(--color-border))] bg-[var(--hi,var(--color-accent-tint))] px-4 py-2 text-center text-xs font-medium text-[var(--lo,var(--color-accent-deep))] transition-colors hover:underline"
    >
      <Star className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:scale-110 group-hover:rotate-12" />
      <span className="truncate">
        Open-source · {repo.label}
      </span>
      <span aria-hidden className="hidden sm:inline">→</span>
    </a>
  );
}
