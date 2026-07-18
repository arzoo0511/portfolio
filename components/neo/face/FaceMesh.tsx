"use client";

import { RefObject, useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { FACE_VERT, FACE_FRAG } from "./shaders";
import type { GazeTarget } from "./useGaze";

type Props = {
  gazeRef: RefObject<GazeTarget>;
  /** icosahedron subdivision level — lower on low-end devices for fewer vertices */
  detail?: number;
};

/** FaceMesh — the morphing liquid-metal head: gaze-tracks by default, orbits on drag. */
export function FaceMesh({ gazeRef, detail = 4 }: Props) {
  const group = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.ShaderMaterial>(null);
  const dragging = useRef(false);
  const dragStart = useRef({ px: 0, py: 0, ry: 0, rx: 0 });
  const dragCleanup = useRef<(() => void) | null>(null);

  // safety net: if this unmounts mid-drag, don't leak the window listeners
  useEffect(() => () => dragCleanup.current?.(), []);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uGlow: { value: 0 },
    }),
    []
  );

  useFrame((state, delta) => {
    if (materialRef.current) {
      materialRef.current.uniforms.uTime.value = state.clock.elapsedTime;
      const g = gazeRef.current;
      const magnitude = g ? Math.min(1, Math.hypot(g.x, g.y)) : 0;
      const targetGlow = magnitude * 0.8;
      materialRef.current.uniforms.uGlow.value +=
        (targetGlow - materialRef.current.uniforms.uGlow.value) * Math.min(1, delta * 4);
    }

    const g = group.current;
    if (!g) return;

    if (dragging.current) return; // manual orbit owns rotation while active

    const target = gazeRef.current ?? { x: 0, y: 0 };
    const targetYaw = target.x * 0.65;
    const targetPitch = -target.y * 0.42;
    const ease = Math.min(1, delta * 3.4);
    g.rotation.y += (targetYaw - g.rotation.y) * ease;
    g.rotation.x += (targetPitch - g.rotation.x) * ease;
  });

  // Drag-to-orbit tracked at the window level once grabbed — R3F's
  // pointermove on the mesh is raycast-hit-tested, so it stops firing the
  // moment the cursor leaves the sphere's on-screen silhouette mid-drag.
  // Window listeners keep the gesture going for the full drag regardless.
  const onPointerDown = (e: ThreeEvent<PointerEvent>) => {
    dragging.current = true;
    dragStart.current = {
      px: e.clientX,
      py: e.clientY,
      ry: group.current?.rotation.y ?? 0,
      rx: group.current?.rotation.x ?? 0,
    };

    const onMove = (ev: PointerEvent) => {
      if (!group.current) return;
      const dx = ev.clientX - dragStart.current.px;
      const dy = ev.clientY - dragStart.current.py;
      group.current.rotation.y = dragStart.current.ry + dx * 0.01;
      group.current.rotation.x = dragStart.current.rx + dy * 0.01;
    };
    const onUp = () => {
      dragging.current = false;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      dragCleanup.current = null;
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    dragCleanup.current = onUp;
  };

  return (
    <group ref={group} onPointerDown={onPointerDown}>
      <mesh>
        <icosahedronGeometry args={[1, detail]} />
        <shaderMaterial
          ref={materialRef}
          vertexShader={FACE_VERT}
          fragmentShader={FACE_FRAG}
          uniforms={uniforms}
        />
      </mesh>
    </group>
  );
}
