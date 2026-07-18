"use client";

import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";

const SECTIONS = [
  { id: "top", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Experience" },
  { id: "lab", label: "Projects" },
  { id: "research", label: "Research" },
  { id: "arsenal", label: "Skills" },
  { id: "connect", label: "Contact" },
];

/** ScrollProgress — top progress bar + right-side section rail with active dot. */
export default function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const width = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    mass: 0.4,
  });
  const [active, setActive] = useState("top");

  useEffect(() => {
    const els = SECTIONS.map((s) => document.getElementById(s.id)).filter(
      Boolean
    ) as HTMLElement[];
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id);
        });
      },
      { rootMargin: "-45% 0px -45% 0px" }
    );
    els.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, []);

  return (
    <>
      <motion.div
        className="fixed left-0 top-0 z-[60] h-[2px] w-full origin-left bg-gradient-to-r from-gold via-violet to-cyan"
        style={{ scaleX: width }}
      />

      <div className="fixed right-6 top-1/2 z-[55] hidden -translate-y-1/2 flex-col items-end gap-4 lg:flex">
        {SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className="group flex items-center gap-3"
            data-cursor=""
          >
            <span
              className={`font-mono text-[10px] uppercase tracking-[0.2em] transition-all duration-300 ${
                active === s.id
                  ? "text-white opacity-100"
                  : "text-white/40 opacity-0 group-hover:opacity-100"
              }`}
            >
              {s.label}
            </span>
            <span
              className={`h-[6px] w-[6px] rounded-full transition-all duration-300 ${
                active === s.id
                  ? "scale-150 bg-gold shadow-[0_0_10px_2px_rgba(232,200,138,0.6)]"
                  : "bg-white/30 group-hover:bg-white/60"
              }`}
            />
          </a>
        ))}
      </div>
    </>
  );
}
