"use client";

import { useLayoutEffect, useRef, ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
  /** Fraction of the container's width the text may occupy (safety margin against sub-pixel rounding). */
  maxFill?: number;
};

/**
 * FitText — measures its content against the available container width and
 * scales font-size down just enough to prevent horizontal overflow, no
 * matter the word length, font, or viewport. Replaces manual vw/breakpoint
 * guessing, which can't account for actual glyph widths and clips long words
 * at odd viewport sizes.
 */
export function FitText({ children, className, maxFill = 0.98 }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const container = containerRef.current;
    const text = textRef.current;
    if (!container || !text) return;

    const measure = () => {
      // reset to the natural CSS-driven size before measuring
      text.style.fontSize = "";
      const containerWidth = container.clientWidth;
      const textWidth = text.scrollWidth;
      if (textWidth <= 0 || containerWidth <= 0) return;
      const natural = parseFloat(getComputedStyle(text).fontSize);
      const limit = containerWidth * maxFill;
      // clamp to <= 1 so this can only ever shrink text, never enlarge it —
      // guards against any transient/mismatched read across triggers
      const scale = Math.min(1, limit / textWidth);
      if (scale < 1) {
        text.style.fontSize = `${natural * scale}px`;
      }
    };

    measure();

    const ro = new ResizeObserver(measure);
    ro.observe(container);
    window.addEventListener("resize", measure);
    document.fonts?.ready?.then(measure).catch(() => {});

    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [maxFill]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden">
      <div
        ref={textRef}
        className={`inline-flex items-end whitespace-nowrap ${className ?? ""}`}
      >
        {children}
      </div>
    </div>
  );
}
