"use client";

import { useCallback, useEffect, useState, useSyncExternalStore } from "react";

type TiltState = { x: number; y: number };
type PermissionState = "not-needed" | "prompt" | "granted" | "denied";

const SENSITIVITY_DEG = 22; // degrees of tilt from the calibrated baseline that map to -1..1

let currentTilt: TiltState = { x: 0, y: 0 };
const SERVER_SNAPSHOT: TiltState = { x: 0, y: 0 };
let baseline: { beta: number; gamma: number } | null = null;
let listening = false;
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((l) => l());
}

function handleOrientation(e: DeviceOrientationEvent) {
  if (e.beta == null || e.gamma == null) return;
  if (!baseline) baseline = { beta: e.beta, gamma: e.gamma };
  const dGamma = e.gamma - baseline.gamma; // left/right tilt
  const dBeta = e.beta - baseline.beta; // front/back tilt
  const next = {
    x: Math.max(-1, Math.min(1, dGamma / SENSITIVITY_DEG)),
    y: Math.max(-1, Math.min(1, dBeta / SENSITIVITY_DEG)),
  };
  if (next.x !== currentTilt.x || next.y !== currentTilt.y) {
    currentTilt = next;
    notify();
  }
}

function startListening() {
  if (listening || typeof window === "undefined") return;
  listening = true;
  window.addEventListener("deviceorientation", handleOrientation);
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

function getSnapshot() {
  return currentTilt;
}

function getServerSnapshot(): TiltState {
  return SERVER_SNAPSHOT;
}

type DOEWithPermission = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

/**
 * useDeviceTilt — a shared device-orientation reader: one native listener
 * and one calibration baseline for every consumer on the page, no matter
 * how many components call this hook. Calibrates against whatever angle the
 * phone is held at on first reading, then reports *relative* tilt in
 * [-1, 1] per axis. iOS requires an explicit `requestPermission()` call
 * from within a user gesture; everywhere else there's no gate and
 * listening starts as soon as any consumer mounts.
 */
export function useDeviceTilt() {
  const tilt = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [permission, setPermission] = useState<PermissionState>("not-needed");

  useEffect(() => {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) return;
    const DOE = DeviceOrientationEvent as DOEWithPermission;
    if (typeof DOE.requestPermission === "function") {
      setPermission("prompt");
    } else {
      setPermission("granted");
      startListening();
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<PermissionState> => {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      return "not-needed";
    }
    const DOE = DeviceOrientationEvent as DOEWithPermission;
    if (typeof DOE.requestPermission === "function") {
      try {
        const result = await DOE.requestPermission();
        const resolved: PermissionState = result === "granted" ? "granted" : "denied";
        setPermission(resolved);
        if (resolved === "granted") startListening();
        return resolved;
      } catch {
        setPermission("denied");
        return "denied";
      }
    }
    setPermission("granted");
    startListening();
    return "granted";
  }, []);

  return { tilt, permission, requestPermission };
}
