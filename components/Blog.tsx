import { ArrowUpRight } from "lucide-react";
import { blog } from "@/lib/data";
import SectionHeading from "./SectionHeading";

export default function Blog() {
  return (
    <section id="blog" className="px-6 py-16 md:py-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading eyebrow="Writing" title="From the Blog" />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {blog.map((post) => (
            <a
              key={post.title}
              href={post.href}
              target="_blank"
              rel="noopener noreferrer"
              className="card-solid group flex h-full flex-col p-5 transition-colors hover:border-[var(--color-accent-line)] hover:bg-[var(--color-accent-tint)]/30"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="pill px-2.5 py-0.5 text-[11px] font-medium">
                  {post.category}
                </span>
                <ArrowUpRight className="h-4 w-4 text-[var(--color-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent-deep)]" />
              </div>
              <h3 className="font-heading text-sm font-semibold leading-snug text-[var(--color-heading)]">
                {post.title}
              </h3>
              <p className="mt-2 flex-1 text-xs leading-relaxed text-[var(--color-muted)]">
                {post.excerpt}
              </p>
              <p className="mt-3 font-mono text-[11px] text-[var(--color-muted)]">
                {post.date} · {post.readTime} read
              </p>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
