"use client";

import { Component, ReactNode } from "react";

/**
 * FaceErrorBoundary — the liquid face is a purely decorative companion; if
 * WebGL/Three.js throws on some obscure device or browser, fail invisibly
 * rather than taking the hero section down with it.
 */
export class FaceErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("LiquidFace failed, hiding decoratively:", error);
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
