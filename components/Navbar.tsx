"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/lib/data";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/resume", label: "Resume" },
];

export default function Navbar() {
  const pathname = usePathname();
  // On these pages the bar takes its colours from whatever is behind it
  // (see showcase/Showcase.tsx and home/ground.ts).
  const home = pathname === "/" || pathname === "/resume"; // printed in the three inks
  const immersive = home || pathname === "/projects";

  return (
    <header className={
        immersive
          ? "sticky top-0 z-40 bg-[var(--nav-bg,var(--color-bg))] text-[var(--nav-ink,var(--color-heading))] transition-colors duration-500"
          : "sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-bg)]/85 backdrop-blur-md"
      }
      style={home ? { fontFamily: "Archivo, sans-serif", transition: "none", background: "var(--nav-bg, var(--hi))", color: "var(--nav-ink, var(--lo))" } : undefined}
    >
      <nav
        className={`mx-auto flex items-center justify-between py-4 ${
          immersive ? "px-[clamp(1.25rem,4.5vw,4.5rem)]" : "max-w-6xl px-6"
        }`}
      >
        <Link
          href="/"
          className={`${home ? "font-bold" : "font-heading font-semibold"} whitespace-nowrap text-base tracking-tight ${immersive ? "" : "text-[var(--color-heading)]"}`}
          data-fall={immersive ? "" : undefined}
        >
          {profile.first} <span className={immersive ? "" : "text-[var(--color-accent-deep)]"}>{profile.last}</span>
        </Link>

        <div className={`flex items-center sm:gap-2 ${home ? "" : "gap-1"}`}>
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`rounded-full ${home ? "px-2.5" : "px-3"} py-1.5 text-sm font-medium transition-colors sm:px-4 ${
                  immersive
                    ? active
                      ? "underline decoration-2 underline-offset-8"
                      : "hover:underline hover:decoration-2 hover:underline-offset-8"
                    : active
                      ? "bg-[var(--color-accent-tint)] text-[var(--color-accent-deep)]"
                      : "text-[var(--color-muted)] hover:text-[var(--color-ink)]"
                }`}
                data-fall={immersive ? "" : undefined}
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
          {home && (
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event("home:ink"))}
              className="-my-1.5 ml-1 flex h-11 w-9 cursor-pointer items-center justify-center sm:ml-3"
              aria-label="Swap the page colours"
              title="Swap the page colours"
            >
              <span aria-hidden className="grid h-6 w-6 rotate-45 grid-cols-3 overflow-hidden rounded-full outline outline-2 outline-current transition-transform duration-500 hover:rotate-[225deg]">
                <i className="bg-[var(--hi)]" />
                <i className="bg-[var(--hot)]" />
                <i className="bg-[var(--lo)]" />
              </span>
            </button>
          )}
        </div>
      </nav>
    </header>
  );
}
