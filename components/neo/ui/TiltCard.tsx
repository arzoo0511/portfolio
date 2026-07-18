"use client";

import { useEffect, useRef, ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useMotionTemplate,
  useSpring,
  useTransform,
  useReducedMotion,
} from "framer-motion";
import { useDeviceTilt } from "../useDeviceTilt";

type Props = {
  children: ReactNode;
  className?: string;
  max?: number;
  glare?: boolean;
};

/**
 * TiltCard — 3D parallax tilt toward the cursor with a moving holographic
 * glare. On touch devices, phone tilt drives the same effect ambiently
 * (previously this only reacted to an active finger-drag across the card,
 * which visitors rarely do) — a real drag on the card still takes priority
 * while it's happening.
 */
export function TiltCard({ children, className, max = 10, glare = true }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const isTouchRef = useRef(false);
  const draggingRef = useRef(false);
  const { tilt } = useDeviceTilt();
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);

  useEffect(() => {
    isTouchRef.current = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  }, []);

  useEffect(() => {
    if (reduce || !isTouchRef.current || draggingRef.current) return;
    px.set(Math.min(1, Math.max(0, 0.5 + tilt.x * 0.45)));
    py.set(Math.min(1, Math.max(0, 0.5 + tilt.y * 0.45)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tilt.x, tilt.y, reduce]);

  const rx = useSpring(useTransform(py, [0, 1], [max, -max]), {
    stiffness: 200,
    damping: 18,
  });
  const ry = useSpring(useTransform(px, [0, 1], [-max, max]), {
    stiffness: 200,
    damping: 18,
  });

  // glare position as a percentage — computed unconditionally (hook safety)
  const glareX = useTransform(px, [0, 1], ["0%", "100%"]);
  const glareY = useTransform(py, [0, 1], ["0%", "100%"]);
  const glareBg = useMotionTemplate`radial-gradient(220px circle at ${glareX} ${glareY}, rgba(255,255,255,0.14), transparent 60%)`;

  const onMove = (e: React.PointerEvent) => {
    if (reduce || !ref.current) return;
    if (e.pointerType === "touch") draggingRef.current = true;
    const r = ref.current.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const reset = () => {
    draggingRef.current = false;
    if (isTouchRef.current) {
      px.set(Math.min(1, Math.max(0, 0.5 + tilt.x * 0.45)));
      py.set(Math.min(1, Math.max(0, 0.5 + tilt.y * 0.45)));
    } else {
      px.set(0.5);
      py.set(0.5);
    }
  };

  return (
    <motion.div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onPointerUp={reset}
      whileTap={reduce ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      style={{
        rotateX: reduce ? 0 : rx,
        rotateY: reduce ? 0 : ry,
        transformPerspective: 1000,
        transformStyle: "preserve-3d",
      }}
      className={className}
    >
      {children}
      {glare && !reduce && (
        <motion.div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[inherit]"
          style={{ background: glareBg }}
        />
      )}
    </motion.div>
  );
}
