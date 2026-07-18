"use client";

import { RefObject, useEffect, useRef } from "react";
import { useDeviceTilt } from "../useDeviceTilt";

export type GazeTarget = { x: number; y: number };

/**
 * useGaze — computes where the liquid face should "look", as a ref (not
 * React state, since this updates far too often for re-renders and is read
 * once per animation frame by the mesh itself).
 *
 * Defaults to raw cursor position relative to the face's own element; when
 * the cursor is near an element matching `targetSelector`, the gaze eases
 * toward that element's center instead — so the figure reads as aware of
 * the page around it, not mechanically cursor-locked. On touch devices,
 * falls back to device tilt.
 */
export function useGaze(
  wrapRef: RefObject<HTMLElement | null>,
  targetSelector = "[data-gaze-target]",
  proximityPx = 260
) {
  const gaze = useRef<GazeTarget>({ x: 0, y: 0 });
  const isTouchRef = useRef(false);
  const { tilt } = useDeviceTilt();

  useEffect(() => {
    isTouchRef.current = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  }, []);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    const onMove = (e: PointerEvent) => {
      if (isTouchRef.current) return; // tilt drives touch instead, below
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      let targetX = e.clientX;
      let targetY = e.clientY;

      let bestDist = Infinity;
      document.querySelectorAll(targetSelector).forEach((node) => {
        const r = node.getBoundingClientRect();
        const tx = r.left + r.width / 2;
        const ty = r.top + r.height / 2;
        const d = Math.hypot(e.clientX - tx, e.clientY - ty);
        if (d < proximityPx && d < bestDist) {
          bestDist = d;
          targetX = tx;
          targetY = ty;
        }
      });

      const nx = (targetX - cx) / (window.innerWidth * 0.5);
      const ny = (targetY - cy) / (window.innerHeight * 0.5);
      gaze.current = {
        x: Math.max(-1, Math.min(1, nx)),
        y: Math.max(-1, Math.min(1, ny)),
      };
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [wrapRef, targetSelector, proximityPx]);

  // touch fallback: device tilt drives the gaze directly
  useEffect(() => {
    if (!isTouchRef.current) return;
    gaze.current = {
      x: Math.max(-1, Math.min(1, tilt.x * 1.5)),
      y: Math.max(-1, Math.min(1, tilt.y * 1.5)),
    };
  }, [tilt.x, tilt.y]);

  return gaze;
}
