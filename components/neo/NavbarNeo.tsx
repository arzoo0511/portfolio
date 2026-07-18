"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { Magnetic } from "./ui/Magnetic";
import { profile } from "./data";
import SoundToggle from "./SoundToggle";

const LINKS = [
  { href: "#about", label: "About" },
  { href: "#work", label: "Experience" },
  { href: "#lab", label: "Projects" },
  { href: "#research", label: "Research" },
  { href: "#arsenal", label: "Skills" },
];

export default function NavbarNeo() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-x-0 top-0 z-[70] flex justify-center px-4 pt-4"
      >
        <div
          className={`flex w-full max-w-6xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-500 ${
            scrolled ? "glass shadow-2xl" : "bg-transparent"
          }`}
        >
          {/* logo */}
          <a href="#top" className="group flex items-center gap-3" data-cursor="">
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-white/15">
              <span className="font-display text-sm font-extrabold text-heading">
                AR
              </span>
              <span className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/25 to-transparent transition-transform duration-700 group-hover:translate-x-full" />
            </span>
            <span className="hidden flex-col sm:flex">
              <span className="font-heading text-sm font-bold tracking-wide text-heading">
                {profile.name}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.3em] text-white/40">
                AI / ML Engineer
              </span>
            </span>
          </a>

          {/* desktop links */}
          <div className="hidden items-center gap-1 md:flex">
            {LINKS.map((l) => (
              <Magnetic key={l.href} strength={0.25}>
                <a
                  href={l.href}
                  data-cursor=""
                  className="rounded-lg px-3 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55 transition-colors hover:text-white"
                >
                  {l.label}
                </a>
              </Magnetic>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Magnetic strength={0.3}>
              <a
                href="#connect"
                data-cursor="say hi"
                className="hidden rounded-full border border-gold/40 bg-gold/10 px-5 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-gold transition-colors hover:bg-gold/20 sm:block"
              >
                Contact
              </a>
            </Magnetic>
            <SoundToggle />
            <button
              onClick={() => setOpen(true)}
              className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white/70 md:hidden"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </motion.nav>

      {/* mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex flex-col bg-[#050308]/95 backdrop-blur-2xl md:hidden"
          >
            <div className="flex items-center justify-between px-6 py-6">
              <span className="font-display text-lg font-extrabold text-heading">
                AR
              </span>
              <button
                onClick={() => setOpen(false)}
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-white/70"
                aria-label="Close menu"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="flex flex-1 flex-col justify-center gap-2 px-8">
              {[...LINKS, { href: "#connect", label: "Contact" }].map((l, i) => (
                <motion.a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.05 * i }}
                  className="border-b border-white/5 py-4 font-display text-3xl font-bold text-heading"
                >
                  <span className="mr-3 font-mono text-xs text-gold/60">
                    0{i + 1}
                  </span>
                  {l.label}
                </motion.a>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
