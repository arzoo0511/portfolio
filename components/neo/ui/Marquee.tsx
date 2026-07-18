"use client";

type Props = {
  items: string[];
  reverse?: boolean;
  className?: string;
};

/** Marquee — seamless infinite horizontal ticker (pure CSS animation). */
export function Marquee({ items, reverse = false, className }: Props) {
  const loop = [...items, ...items];
  return (
    <div
      className={`group relative flex overflow-hidden ${className ?? ""}`}
      style={{
        maskImage:
          "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(90deg, transparent, black 8%, black 92%, transparent)",
      }}
    >
      <div
        className="flex shrink-0 items-center gap-8 whitespace-nowrap pr-8"
        style={{
          animation: `marquee-x 34s linear infinite`,
          animationDirection: reverse ? "reverse" : "normal",
        }}
      >
        {loop.map((it, i) => (
          <span key={i} className="flex items-center gap-8">
            <span className="font-display text-2xl font-bold text-white/25 transition-colors hover:text-white/70 md:text-4xl">
              {it}
            </span>
            <span className="text-gold/40">✦</span>
          </span>
        ))}
      </div>
      <style>{`
        @keyframes marquee-x {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}
