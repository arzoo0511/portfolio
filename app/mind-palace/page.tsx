import type { Metadata } from "next";
import MindPalaceApp from "@/mind_palace/App";

export const metadata: Metadata = {
  title: "Arzoo Rai — Mind Palace",
  description: "An interactive, explorable version of the portfolio.",
};

/**
 * The original interactive "Mind Palace" experience, kept as an easter-egg
 * route linked from the footer of the main neural interface.
 */
export default function MindPalacePage() {
  return (
    <main className="min-h-screen bg-[#050510]">
      <a
        href="/"
        className="fixed left-5 top-5 z-[100] rounded-full border border-white/15 bg-black/50 px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white/70 backdrop-blur transition-colors hover:text-white"
      >
        ← back to interface
      </a>
      <MindPalaceApp />
    </main>
  );
}
