"use client";

import { useState } from "react";
import { Check, Copy, Github, Linkedin, Code2, Trophy, PenLine } from "lucide-react";
import { profile, socials } from "../data";
import { Reveal } from "../ui/Reveal";
import { Magnetic } from "../ui/Magnetic";
import { ScrambleText } from "../ui/ScrambleText";

const CHANNELS = [
  { Icon: Github, label: "GitHub", handle: "arzoo0511", href: socials.github },
  { Icon: Linkedin, label: "LinkedIn", handle: "arzoo-rai", href: socials.linkedin },
  { Icon: Code2, label: "Codolio", handle: "arzoo0511", href: socials.codolio },
  { Icon: Trophy, label: "LeetCode", handle: "e23cseu2419", href: socials.leetcode },
  { Icon: PenLine, label: "Medium", handle: "@arzoorai26", href: socials.medium },
];

export default function ConnectNeo() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = socials.email;
    }
  };

  return (
    <section
      id="connect"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28 md:px-16"
    >
      <div className="glass relative overflow-hidden rounded-[2.5rem] px-6 py-16 text-center md:px-16 md:py-24">
        {/* glow */}
        <div className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-violet/20 blur-[100px]" />
        <div className="pointer-events-none absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-cyan/20 blur-[100px]" />

        <Reveal>
          <span className="font-mono text-xs uppercase tracking-[0.35em] text-gold">
            Let&apos;s build
          </span>
        </Reveal>
        <Reveal delay={0.05}>
          <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[0.95] tracking-tight text-heading sm:text-6xl md:text-7xl">
            <ScrambleText text="Have a hard problem?" />
            <span className="mt-2 block text-aurora">Let&apos;s make it think.</span>
          </h2>
        </Reveal>

        <Reveal delay={0.1}>
          <p className="mx-auto mt-6 max-w-xl leading-relaxed text-white/60">
            Open to AI/ML roles, research collaborations and ambitious builds.
            The fastest way to reach me is email — or take any channel below.
          </p>
        </Reveal>

        {/* email copy */}
        <Reveal delay={0.15}>
          <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row sm:justify-center">
            <Magnetic strength={0.35}>
              <button
                onClick={copy}
                data-cursor={copied ? "copied" : "copy"}
                className="group inline-flex items-center gap-3 rounded-full bg-heading px-7 py-4 font-mono text-sm text-[#050308] transition-colors"
              >
                {copied ? (
                  <Check className="h-4 w-4" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
                {profile.email}
              </button>
            </Magnetic>
            <Magnetic strength={0.35}>
              <a
                href={profile.resumeUrl}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor="open"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-7 py-4 font-mono text-sm uppercase tracking-[0.15em] text-white/80 transition-colors hover:bg-white/10"
              >
                Résumé
              </a>
            </Magnetic>
          </div>
        </Reveal>

        {/* channels */}
        <Reveal delay={0.2}>
          <div className="mx-auto mt-14 grid max-w-3xl grid-cols-2 gap-3 sm:grid-cols-5">
            {CHANNELS.map(({ Icon, label, handle, href }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                data-cursor=""
                className="group flex flex-col items-center gap-2 rounded-2xl border border-white/8 bg-white/[0.02] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-gold/30 hover:bg-white/[0.05]"
              >
                <Icon className="h-5 w-5 text-white/50 transition-colors group-hover:text-gold" />
                <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-white/70">
                  {label}
                </span>
                <span className="font-mono text-[9px] text-white/35">
                  {handle}
                </span>
              </a>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
