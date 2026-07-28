"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, FileDown, Github, Linkedin } from "lucide-react";
import { profile, socials } from "../data";
import { Magnetic } from "../ui/Magnetic";
import { FitText } from "../ui/FitText";
import { SignalPanel } from "../ui/SignalPanel";

/** Splits a word into individually-animated, hover-reactive letters. */
function KineticWord({
  word,
  className,
  delay = 0,
}: {
  word: string;
  className?: string;
  delay?: number;
}) {
  const reduce = useReducedMotion();
  return (
    <span className={`inline-flex ${className ?? ""}`}>
      {word.split("").map((ch, i) => (
        <motion.span
          key={i}
          initial={reduce ? { opacity: 0 } : { y: "110%", opacity: 0 }}
          animate={reduce ? { opacity: 1 } : { y: "0%", opacity: 1 }}
          transition={{
            duration: 0.9,
            delay: delay + i * 0.05,
            ease: [0.22, 1, 0.36, 1],
          }}
          whileHover={reduce ? undefined : { y: -14, scale: 1.04 }}
          className="inline-block cursor-default"
          style={{ willChange: "transform" }}
        >
          {ch}
        </motion.span>
      ))}
    </span>
  );
}

export default function HeroNeo() {
  const [role, setRole] = useState(0);
  useEffect(() => {
    const t = setInterval(
      () => setRole((r) => (r + 1) % profile.roles.length),
      2600
    );
    return () => clearInterval(t);
  }, []);

  return (
    <section
      id="top"
      className="relative flex min-h-[100svh] flex-col justify-center px-6 pb-24 pt-32 md:px-16"
    >
      {/* vertical scroll marker */}
      <div className="pointer-events-none absolute bottom-10 right-8 hidden items-center gap-3 md:flex">
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-white/35 [writing-mode:vertical-rl]">
          scroll to explore
        </span>
        <motion.span
          animate={{ height: [8, 40, 8] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="w-px bg-gradient-to-b from-gold to-transparent"
        />
      </div>

      <div className="mx-auto w-full max-w-6xl">
        {/* status chip */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15 }}
          className="mb-8 inline-flex items-center gap-3 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 backdrop-blur-sm"
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-70" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/70">
            {profile.status}
          </span>
          <span className="h-3 w-px bg-white/15" />
          <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-white/50">
            {profile.location}
          </span>
        </motion.div>

        {/* name */}
        <h1 className="font-display font-extrabold leading-[0.82] tracking-[-0.02em]">
          <FitText className="text-[18vw] text-heading sm:text-[15vw] md:text-[12rem] lg:text-[13rem]">
            <KineticWord word="ARZOO" />
          </FitText>
          <FitText className="text-[18vw] sm:text-[15vw] md:text-[12rem] lg:text-[13rem]">
            {/* single element so background-clip:text has direct text to clip */}
            <motion.span
              initial={{ y: "110%" }}
              animate={{ y: "0%" }}
              transition={{ duration: 0.9, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
              whileHover={{ scale: 1.03 }}
              className="text-aurora inline-block cursor-default"
            >
              RAI
            </motion.span>
            <motion.span
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.9, type: "spring", stiffness: 200 }}
              className="ml-2 inline-block text-gold"
            >
              .
            </motion.span>
          </FitText>
        </h1>

        {/* rotating role + tagline + CTAs */}
        <div className="mt-8 flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="max-w-xl">
            <div className="mb-4 flex h-8 items-center gap-3 font-mono text-sm uppercase tracking-[0.2em] text-gold">
              <span className="text-white/40">{"//"}</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={role}
                  initial={{ y: 14, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: -14, opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  {profile.roles[role]}
                </motion.span>
              </AnimatePresence>
            </div>
            <p className="text-base leading-relaxed text-white/65 md:text-lg">
              {profile.tagline}
            </p>
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.55 }}
              className="mt-6"
            >
              <SignalPanel />
            </motion.div>
          </div>

          {/* CTAs */}
          <div className="flex flex-col items-start gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <Magnetic strength={0.4}>
                <a
                  href="#lab"
                  data-cursor="explore"
                  className="group inline-flex items-center gap-2 rounded-full bg-heading px-7 py-3.5 font-mono text-xs font-medium uppercase tracking-[0.2em] text-[#050308] transition-transform"
                >
                  View Work
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </a>
              </Magnetic>
              <Magnetic strength={0.4}>
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="open"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 font-mono text-xs uppercase tracking-[0.2em] text-white/80 transition-colors hover:bg-white/10"
                >
                  <FileDown className="h-4 w-4" /> Résumé
                </a>
              </Magnetic>
            </div>
            <div className="flex items-center gap-4 pl-1">
              {[
                { Icon: Github, href: socials.github, label: "GitHub" },
                { Icon: Linkedin, href: socials.linkedin, label: "LinkedIn" },
              ].map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  data-cursor=""
                  className="text-white/45 transition-colors hover:text-gold"
                >
                  <Icon className="h-5 w-5" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
