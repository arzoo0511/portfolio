"use client";

import { skills, ACCENT } from "../data";
import { SectionHeading } from "../ui/SectionHeading";
import { Reveal } from "../ui/Reveal";
import { Magnetic } from "../ui/Magnetic";

// Core tools placed around the central node. Chips are statically positioned
// (always upright); only the dashed guide rings rotate — a circle looks the
// same when spun, so this gives motion with zero transform conflicts.
const RINGS = [
  { r: 74, spin: 34, items: ["PyTorch", "LangChain", "RAG"] },
  { r: 128, spin: 52, reverse: true, items: ["TensorFlow", "llama.cpp", "FAISS", "OpenCV"] },
  { r: 186, spin: 70, items: ["YOLOv8", "Docker", "FastAPI", "Ollama", "XGBoost"] },
];

function Orbit() {
  return (
    // Outer box owns the responsive layout footprint. The inner 420x420 stage
    // keeps its original geometry untouched and is scaled visually to fit —
    // this was previously hidden below `md`, losing the diagram entirely on
    // mobile even though it's cheap, pure-CSS animation with no perf cost.
    <div className="relative mx-auto flex h-[240px] w-[240px] shrink-0 items-center justify-center sm:h-[300px] sm:w-[300px] md:h-[420px] md:w-[420px]">
      <div
        className="relative h-[420px] w-[420px] shrink-0 [--orbit-scale:0.571] sm:[--orbit-scale:0.714] md:[--orbit-scale:1]"
        style={{ transform: "scale(var(--orbit-scale))" }}
      >
        {/* rotating dashed guide rings */}
        {RINGS.map((ring, i) => (
          <div
            key={`g${i}`}
            className="absolute rounded-full border border-dashed border-white/10"
            style={{
              width: ring.r * 2,
              height: ring.r * 2,
              left: `calc(50% - ${ring.r}px)`,
              top: `calc(50% - ${ring.r}px)`,
              animation: `orbit-spin ${ring.spin}s linear infinite`,
              animationDirection: ring.reverse ? "reverse" : "normal",
            }}
          />
        ))}

        {/* static, upright chips */}
        {RINGS.map((ring) =>
          ring.items.map((item, k) => {
            const angle = (360 / ring.items.length) * k - 90;
            return (
              <div
                key={item}
                className="absolute left-1/2 top-1/2"
                style={{
                  transform: `translate(-50%, -50%) rotate(${angle}deg) translateX(${ring.r}px) rotate(${-angle}deg)`,
                }}
              >
                <span className="orbit-chip inline-block whitespace-nowrap rounded-full border border-white/12 bg-[#0a0712]/85 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wide text-white/70 backdrop-blur transition-colors hover:border-gold/50 hover:text-gold">
                  {item}
                </span>
              </div>
            );
          })
        )}

        {/* core */}
        <div className="absolute left-1/2 top-1/2 z-10 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-gold/30 bg-gradient-to-br from-gold/20 to-violet/10 backdrop-blur">
          <div className="absolute inset-0 animate-ping rounded-full border border-gold/20" />
          <span className="font-display text-sm font-extrabold uppercase tracking-widest text-gold">
            AI
          </span>
        </div>
      </div>

      <style>{`
        @keyframes orbit-spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .orbit-chip { animation: float-slow 6s ease-in-out infinite; }
      `}</style>
    </div>
  );
}

export default function ArsenalNeo() {
  return (
    <section
      id="arsenal"
      className="relative mx-auto max-w-6xl scroll-mt-24 px-6 py-28 md:px-16"
    >
      <SectionHeading
        index="04"
        kicker="Skills"
        title="The arsenal"
        className="mb-16"
      />

      <div className="grid items-center gap-12 lg:grid-cols-[auto_1fr]">
        <Reveal>
          <Orbit />
        </Reveal>

        <div className="grid gap-8 sm:grid-cols-2">
          {skills.map((group, i) => {
            const c = ACCENT[group.accent];
            return (
              <Reveal key={group.group} delay={i * 0.06}>
                <div>
                  <div className="mb-4 flex items-center gap-3">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: c, boxShadow: `0 0 10px ${c}` }}
                    />
                    <h3 className="font-mono text-xs uppercase tracking-[0.25em] text-white/70">
                      {group.group}
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((s) => (
                      <Magnetic key={s} strength={0.25}>
                        <span
                          data-cursor=""
                          className="inline-block cursor-default rounded-lg border border-white/8 bg-white/[0.03] px-3 py-1.5 text-[13px] text-white/70 transition-all duration-200 hover:-translate-y-0.5 hover:text-white"
                          style={{ transitionProperty: "transform, color, border-color, background-color" }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.borderColor = `${c}66`;
                            e.currentTarget.style.background = `${c}12`;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.borderColor = "";
                            e.currentTarget.style.background = "";
                          }}
                        >
                          {s}
                        </span>
                      </Magnetic>
                    ))}
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
