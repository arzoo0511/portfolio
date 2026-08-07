import { repo } from "@/lib/data";

export default function Footer() {
  return (
    <footer className="border-t border-[var(--color-border)] px-6 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-2 text-center">
        <p className="text-sm italic text-[var(--color-muted)]">
          &ldquo;Nothing is perfect — but you can make it better.&rdquo;
        </p>
        <p className="font-mono text-xs text-[var(--color-muted)]">
          Designed &amp; built by Arzoo Rai · {new Date().getFullYear()}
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
