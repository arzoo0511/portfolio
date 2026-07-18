"use client";

import { useEffect, useSyncExternalStore } from "react";

/**
 * Perf tier detection: a synchronous capability check (CPU core count,
 * device memory, reduced-motion) available immediately at mount, refined
 * downward (never back up) by a short, visibility-gated FPS probe if the
 * device turns out to be slower than its specs suggest. `getPerfTier()` is
 * a plain synchronous getter for imperative rAF render loops to check every
 * frame — cheap, always current, no React re-render/remount plumbing
 * needed to react to a late downgrade from the probe.
 */

export type PerfTier = "high" | "low";

function computeInitialTier(): PerfTier {
  if (typeof window === "undefined") return "high";
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return "low";
  const cores = navigator.hardwareConcurrency ?? 8;
  type NavigatorWithMemory = Navigator & { deviceMemory?: number };
  const memory = (navigator as NavigatorWithMemory).deviceMemory ?? 8;
  return cores <= 4 || memory <= 4 ? "low" : "high";
}

let tier: PerfTier = computeInitialTier();
const listeners = new Set<() => void>();
function notify() {
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
function getSnapshot() {
  return tier;
}
function getServerSnapshot(): PerfTier {
  return "high";
}

/** Plain synchronous read — safe to call every animation frame. */
export function getPerfTier(): PerfTier {
  return tier;
}

let probed = false;
function probeFps() {
  if (probed || typeof window === "undefined" || tier === "low") return;
  probed = true;

  let frames = 0;
  let start = 0;
  const deadline = performance.now() + 1800; // hard wall-clock cutoff

  const tick = (t: number) => {
    if (performance.now() > deadline) return; // give up, keep the initial guess
    if (document.visibilityState !== "visible") {
      requestAnimationFrame(tick); // don't count/measure while hidden
      return;
    }
    if (!start) start = t;
    frames++;
    const elapsed = t - start;
    if (elapsed >= 500 && frames >= 24) {
      const fps = (frames / elapsed) * 1000;
      if (fps < 40) {
        tier = "low";
        notify();
      }
      return;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

/** Reactive hook — for one-time mount decisions (geometry detail, DPR caps). */
export function usePerfTier(): PerfTier {
  const value = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  useEffect(() => {
    probeFps();
  }, []);
  return value;
}
