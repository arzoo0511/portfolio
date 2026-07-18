"use client";

import { ArrowUp } from "lucide-react";
import { profile } from "../data";

export default function FooterNeo() {
  const year = new Date().getFullYear();
  return (
    <footer className="relative mx-auto max-w-6xl px-6 pb-12 pt-8 md:px-16">
      <div className="flex flex-col items-center justify-between gap-6 border-t border-white/8 pt-8 md:flex-row">
        <div className="flex items-center gap-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 font-display text-xs font-extrabold text-heading">
            AR
          </span>
          <div className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.2em] text-white/40">
            {profile.name}
            <br />
            <span className="text-white/25">
              designed & built in the neural interface
            </span>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1.5">
          <a
            href="/mind-palace"
            data-cursor="enter"
            className="group flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.25em] text-white/45 transition-colors hover:text-gold"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold/70" />
            enter the mind palace
            <span className="transition-transform group-hover:translate-x-0.5">
              ↗
            </span>
          </a>
          <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/30">
            © {year} · {profile.location}
          </div>
        </div>

        <a
          href="#top"
          data-cursor="top"
          className="group flex items-center gap-2 rounded-full border border-white/12 bg-white/5 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/60 transition-colors hover:text-white"
        >
          Back to top
          <ArrowUp className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
        </a>
      </div>
    </footer>
  );
}
