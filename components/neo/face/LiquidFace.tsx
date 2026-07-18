"use client";

import { Suspense, useRef } from "react";
import { Canvas } from "@react-three/fiber";
import { FaceMesh } from "./FaceMesh";
import { useGaze } from "./useGaze";
import { FaceErrorBoundary } from "./FaceErrorBoundary";
import { usePerfTier } from "../usePerfTier";

type Props = {
  targetSelector?: string;
  className?: string;
};

/**
 * LiquidFace — the hero's signature centerpiece: a liquid-metal head that
 * morphs continuously and turns to look at the cursor (or, on touch, the
 * phone's tilt) — with a bias toward the real hero elements around it.
 * Drag to orbit it manually. Purely decorative (aria-hidden); loaded only
 * on the client via next/dynamic so Three.js never blocks initial paint.
 */
export default function LiquidFace({ targetSelector = "[data-gaze-target]", className }: Props) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const gazeRef = useGaze(wrapRef, targetSelector);
  const tier = usePerfTier();
  const low = tier === "low";

  return (
    <div ref={wrapRef} aria-hidden className={className}>
      <FaceErrorBoundary>
        <Canvas
          camera={{ position: [0, 0, 3.1], fov: 42 }}
          dpr={low ? 1 : [1, 1.5]}
          gl={{ antialias: !low, alpha: true, powerPreference: "high-performance" }}
          style={{ touchAction: "none" }}
        >
          <Suspense fallback={null}>
            <FaceMesh gazeRef={gazeRef} detail={low ? 2 : 4} />
          </Suspense>
        </Canvas>
      </FaceErrorBoundary>
    </div>
  );
}
