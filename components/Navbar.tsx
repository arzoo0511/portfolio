"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { profile } from "@/lib/data";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/resume", label: "Resume" },
  { href: "/#connect", label: "Contact" },
];

/** The bar takes its colours from whatever is behind it (see showcase/Showcase.tsx and home/ground.ts). */
export default function Navbar() {
  const pathname = usePathname();
  const printed = pathname !== "/projects"; // every other page is printed in the three inks

  return (
    <header
      className="sticky top-0 z-40 bg-[var(--nav-bg,var(--color-bg))] text-[var(--nav-ink,var(--color-heading))] transition-colors duration-500"
      style={printed ? { fontFamily: "Archivo, sans-serif", transition: "none", background: "var(--nav-bg, var(--hi))", color: "var(--nav-ink, var(--lo))" } : undefined}
    >
      <nav className="mx-auto flex items-center justify-between px-[clamp(1.25rem,4.5vw,4.5rem)] py-4" aria-label="Main">
        <Link href="/" className={`${printed ? "font-bold" : "font-heading font-semibold"} -my-2 py-2 whitespace-nowrap text-base tracking-tight`} data-fall="">
          {profile.name}
        </Link>
        <div className={`flex items-center sm:gap-2 ${printed ? "" : "gap-1"}`}>
          {links.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                // The name on the left already goes home, so a phone can do without the word.
                className={`rounded-full ${link.href === "/" ? "max-sm:hidden" : ""} px-2 py-1.5 text-sm font-medium sm:px-4 ${
                  active ? "underline decoration-2 underline-offset-8" : "hover:underline hover:decoration-2 hover:underline-offset-8"
                }`}
                data-fall=""
                aria-current={active ? "page" : undefined}
              >
                {link.label}
              </Link>
            );
          })}
          {printed && (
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
