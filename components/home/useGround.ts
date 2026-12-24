"use client";

// Everything a printed page needs before its sections: the chosen inks, the worn
// texture for the seals, and the gradient with its sun. Used by / and /resume.

import { useEffect, useRef } from "react";
import { onTick, useReducedMotion } from "@/components/showcase/stage";
import { createGround } from "./ground";
import { flipInk, mountInk } from "./ink";
import { mountWear } from "./wear";

/** Put `root` on the page's <main> and `canvas` on the background inside it. */
export function useGround() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const undo = mountInk();
    mountWear(root.current!);
    window.addEventListener("home:ink", flipInk);
    return () => {
      window.removeEventListener("home:ink", flipInk);
      undo();
    };
  }, []);

  useEffect(() => {
    const main = root.current!;
    // A fresh canvas per mount: a lost WebGL context cannot be revived.
    const template = canvas.current!;
    const c = template.cloneNode() as HTMLCanvasElement;
    template.before(c);
    template.style.display = "none";
    const ground = createGround(c, main);
    main.dataset.gl = ground.ok ? "on" : "off";
    ground.resize();
    window.addEventListener("resize", ground.resize);
    const off = onTick((t) => ground.frame(t, reduced));
    return () => {
      off();
      window.removeEventListener("resize", ground.resize);
      ground.dispose();
      c.remove();
      template.style.display = ""; // or the next copy would start out hidden
    };
  }, [reduced]);

  return { root, canvas };
}
