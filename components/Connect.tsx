import { Github, Linkedin, Mail, FileText, Code2, ArrowUpRight } from "lucide-react";
import { profile, socials } from "@/lib/data";
import SectionHeading from "./SectionHeading";

const links = [
  { label: "GitHub", handle: "@arzoo0511", href: socials.github, icon: Github },
  { label: "LinkedIn", handle: "arzoo-rai", href: socials.linkedin, icon: Linkedin },
  { label: "LeetCode", handle: "e23cseu2419", href: socials.leetcode, icon: Code2 },
  { label: "Codolio", handle: "arzoo0511", href: socials.codolio, icon: Code2 },
  { label: "Medium", handle: "@arzoorai26", href: socials.medium, icon: FileText },
  { label: "Email", handle: profile.email, href: socials.email, icon: Mail },
];

export default function Connect() {
  return (
    <section
      id="connect"
      className="border-t border-[var(--color-border)] bg-[var(--color-bg-alt)] px-6 py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Get in touch"
          title="Let's Connect"
          subtitle="Feel free to reach out through any of these platforms."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {links.map(({ label, handle, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="card-dashed group flex items-center gap-3 p-4 transition-colors hover:border-[var(--color-accent-line)] hover:bg-[var(--color-accent-tint)]/40"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--color-accent-tint)] text-[var(--color-accent-deep)]">
                <Icon className="h-[18px] w-[18px]" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-[var(--color-heading)]">
                  {label}
                </span>
                <span className="block truncate font-mono text-xs text-[var(--color-muted)]">
                  {handle}
                </span>
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[var(--color-muted)] transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[var(--color-accent-deep)]" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
