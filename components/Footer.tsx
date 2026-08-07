import { repo } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 text-center">
        <p className="font-mono text-xs text-[var(--color-muted)]">
          &copy; {new Date().getFullYear()} Arzoo Rai
        </p>
        <a
          href={repo.url}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-[var(--color-accent-deep)] hover:underline"
        >
          View source on GitHub
        </a>
      </div>
    </footer>
  );
}
