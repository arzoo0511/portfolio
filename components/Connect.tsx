import { Github, Linkedin, Mail, FileText, Code2 } from "lucide-react";
import { profile, socials } from "@/lib/data";

const links = [
  { label: "GitHub", href: socials.github, icon: Github },
  { label: "LinkedIn", href: socials.linkedin, icon: Linkedin },
  { label: "LeetCode", href: socials.leetcode, icon: Code2 },
  { label: "Codolio", href: socials.codolio, icon: Code2 },
  { label: "Medium", href: socials.medium, icon: FileText },
  { label: "Email", href: socials.email, icon: Mail },
];

export default function Connect() {
  return (
    <section
      id="connect"
      className="border-t border-[var(--color-border)] bg-[var(--color-bg-alt)] px-6 py-16 md:py-20"
    >
      <div className="mx-auto max-w-6xl text-center">
        <h2 className="font-heading text-2xl font-bold tracking-tight text-[var(--color-heading)] sm:text-3xl">
          Let&apos;s Connect
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm text-[var(--color-muted)] sm:text-base">
          Feel free to reach out through any of these platforms
        </p>

        <div className="mx-auto mt-8 flex max-w-2xl flex-wrap justify-center gap-3">
          {links.map(({ label, href, icon: Icon }) => (
            <a
              key={label}
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition-colors hover:border-[var(--color-accent-line)] hover:bg-[var(--color-accent-tint)] hover:text-[var(--color-accent-deep)]"
            >
              <Icon className="h-4 w-4" /> {label}
            </a>
          ))}
        </div>

        <a
          href={socials.email}
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-[var(--color-accent)] px-6 py-3 text-sm font-semibold text-[#173444] transition-transform hover:scale-[1.03] hover:brightness-105"
        >
          <Mail className="h-4 w-4" /> Email Me
        </a>
        <p className="mt-3 font-mono text-xs text-[var(--color-muted)]">
          {profile.email}
        </p>
      </div>
    </section>
  );
}
