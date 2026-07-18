"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useSound } from "./useSound";

/** SoundToggle — small navbar control for the ambient interaction sounds, muted by default. */
export default function SoundToggle() {
  const { muted, toggle } = useSound();

  return (
    <button
      onClick={toggle}
      data-cursor={muted ? "unmute" : "mute"}
      aria-label={muted ? "Enable sound" : "Disable sound"}
      aria-pressed={!muted}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 text-white/50 transition-colors hover:text-white"
    >
      {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
    </button>
  );
}
