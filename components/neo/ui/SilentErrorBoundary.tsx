"use client";

import { Component, ReactNode } from "react";

/**
 * SilentErrorBoundary — for purely decorative subtrees (WebGL/3D scenes):
 * if something throws on some obscure device or browser, fail invisibly
 * rather than taking the rest of the page down with it.
 */
export class SilentErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: unknown) {
    console.warn("Decorative scene failed, hiding silently:", error);
  }

  render() {
    if (this.state.failed) return null;
    return this.props.children;
  }
}
