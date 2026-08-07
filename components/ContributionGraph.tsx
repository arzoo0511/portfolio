import { github } from "@/lib/data";

// Live GitHub contribution heatmap, colorized to match the baby-blue theme.
// Renders as a plain <img> (SVG) — no API key, no client JS needed.
export default function ContributionGraph() {
  const src = `https://ghchart.rshah.org/2f7ea6/${github.username}`;

  return (
    <div className="card-dashed overflow-x-auto p-5">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-heading text-sm font-semibold text-[var(--color-ink)]">
          GitHub Activity
        </h3>
        <a
          href={`https://github.com/${github.username}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-xs text-[var(--color-accent-deep)] hover:underline"
        >
          @{github.username}
        </a>
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={`${github.username}'s GitHub contribution graph`}
        className="min-w-[640px]"
        loading="lazy"
      />
    </div>
  );
}
