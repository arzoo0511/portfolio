"use client";

import { useEffect } from "react";

/**
 * StillMode — when the URL carries `?still=1`, freeze all motion (adds a
 * `.still` class to <html>). Used for screenshots / snapshot capture; the
 * animated canvases read the same flag and render a single frame.
 */
export default function StillMode() {
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("still")) {
      document.documentElement.classList.add("still");
    }
  }, []);
  return null;
}
