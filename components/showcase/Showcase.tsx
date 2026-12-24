"use client";

import { useEffect, useRef } from "react";
import PortalDino from "./PortalDino";
import Hansei from "./Hansei";
import Nomly from "./Nomly";
import Nova from "./Nova";
import Redaction from "./Redaction";
import Road from "./Road";
import EcoPlanet from "./EcoPlanet";
import Delta from "./Delta";
import Jelly from "./Jelly";
import Spiral from "./Spiral";
import Tunnel from "./Tunnel";
import Finale from "./Finale";
import Gravity from "./Gravity";
import { onTick } from "./stage";
import css from "./showcase.module.css";

/** The navbar takes on the colours of whichever scene is underneath it. */
function useNavTint(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const html = document.documentElement;
    let was = "";
    let wait = 0;
    const off = onTick((_, dt) => {
      wait -= dt;
      if (wait > 0 || !root.current) return;
      wait = 0.1;
      let now: HTMLElement | null = null;
      for (const s of root.current.querySelectorAll<HTMLElement>("[data-nav-bg]")) {
        if (s.getBoundingClientRect().top <= 40) now = s;
        else break;
      }
      const bg = now?.dataset.navBg ?? "#fafaf8";
      const ink = now?.dataset.navInk ?? "#1b1e23";
      if (bg + ink === was) return;
      was = bg + ink;
      html.style.setProperty("--nav-bg", bg);
      html.style.setProperty("--nav-ink", ink);
    });
    return () => {
      off();
      html.style.removeProperty("--nav-bg");
      html.style.removeProperty("--nav-ink");
    };
  }, [root]);
}

export default function Showcase() {
  const root = useRef<HTMLDivElement>(null);
  useNavTint(root);
  // Read the code for the later 3D scenes while the visitor is still at the top.
  useEffect(() => {
    const idle = setTimeout(() => void import("./roadScene").then(() => import("./planetScene")).then(() => import("./tunnelScene")).catch(() => {}), 2500);
    return () => clearTimeout(idle);
  }, []);
  return (
    <div ref={root} className={css.showcase}>
      <PortalDino />
      <Hansei />
      <Nomly />
      <Nova />
      <Redaction />
      <Road />
      <EcoPlanet />
      <Delta />
      <Jelly />
      <Spiral />
      <Tunnel />
      <Finale />
      <Gravity />
    </div>
  );
}
