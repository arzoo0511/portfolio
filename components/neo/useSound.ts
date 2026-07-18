"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * useSound — tiny oscillator-synthesized interaction sounds (no external
 * audio assets to source or license). Muted by default and persisted in
 * localStorage; the AudioContext is only created/resumed from inside the
 * user's own toggle tap, satisfying browser autoplay restrictions.
 */

const STORAGE_KEY = "sound-muted";

let muted = true;
let audioCtx: AudioContext | null = null;
const listeners = new Set<() => void>();

if (typeof window !== "undefined") {
  try {
    muted = localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    /* ignore */
  }
}

function notify() {
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function getSnapshot() {
  return muted;
}
function getServerSnapshot() {
  return true;
}

function ensureContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    type WindowWithWebkitAudio = typeof window & { webkitAudioContext?: typeof AudioContext };
    const Ctor = window.AudioContext || (window as WindowWithWebkitAudio).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === "suspended") audioCtx.resume();
  return audioCtx;
}

function tone(freq: number, duration: number, type: OscillatorType = "sine", peak = 0.05) {
  if (muted) return;
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime);
  gain.gain.setValueAtTime(0, ctx.currentTime);
  gain.gain.linearRampToValueAtTime(peak, ctx.currentTime + 0.006);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + duration + 0.02);
}

export function playHover() {
  tone(880, 0.05, "sine", 0.02);
}
export function playClick() {
  tone(220, 0.09, "square", 0.045);
}
export function playReveal() {
  tone(440, 0.22, "sine", 0.03);
  setTimeout(() => tone(660, 0.18, "sine", 0.02), 70);
}
export function playOpen() {
  tone(520, 0.06, "sine", 0.04);
  setTimeout(() => tone(780, 0.09, "sine", 0.032), 60);
}
export function playClose() {
  tone(780, 0.06, "sine", 0.032);
  setTimeout(() => tone(420, 0.09, "sine", 0.028), 50);
}

export function useSound() {
  const isMuted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = useCallback(() => {
    muted = !muted;
    if (!muted) {
      ensureContext();
      playClick();
    }
    try {
      localStorage.setItem(STORAGE_KEY, muted ? "1" : "0");
    } catch {
      /* ignore */
    }
    notify();
  }, []);

  return { muted: isMuted, toggle, playHover, playClick, playReveal, playOpen, playClose };
}
