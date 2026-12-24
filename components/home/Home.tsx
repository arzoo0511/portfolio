"use client";

import { useEffect } from "react";
import { useGround } from "./useGround";
import Hero from "./Hero";
import Host from "./Host";
import Decisions from "./Decisions";
import Work from "./Work";
import Skills from "./Skills";
import ProjectIndex from "./ProjectIndex";
import Papers from "./Papers";
import Crowd from "./Crowd";
import Writing from "./Writing";
import Contact from "./Contact";
import Dock from "./Dock";
import s from "./home.module.css";

function Join({ kanji, on }: { kanji: string; on: "onHi" | "onMid" | "onLo" }) {
  return (
    <div className={`${s.join} ${s[on]}`} aria-hidden>
      <span lang="ja">{kanji}</span>
    </div>
  );
}

/** Sections settle to their real height after the browser has jumped to a #link, so hold on to
    the target until they have, or until the visitor moves. */
function useLanding(root: React.RefObject<HTMLElement | null>) {
  useEffect(() => {
    const to = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!to || !root.current) return;
    const ro = new ResizeObserver(() => to.scrollIntoView({ behavior: "instant" }));
    ro.observe(root.current);
    const moves = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
    const stop = () => {
      ro.disconnect();
      clearTimeout(timer);
      moves.forEach((m) => window.removeEventListener(m, stop));
    };
    const timer = setTimeout(stop, 4000);
    moves.forEach((m) => window.addEventListener(m, stop, { passive: true }));
    return stop;
  }, [root]);
}

export default function Home() {
  const { root, canvas } = useGround();
  useLanding(root);

  return (
    <main ref={root} className={s.home}>
      <canvas ref={canvas} className={s.ground} aria-hidden />
      <Hero />
      <Join kanji="声" on="onLo" />
      <Host />
      <Join kanji="判断" on="onMid" />
      <Decisions />
      <Join kanji="経歴" on="onLo" />
      <Work />
      <Join kanji="技術" on="onHi" />
      <Skills />
      <Join kanji="作品" on="onLo" />
      <ProjectIndex />
      <Join kanji="論文" on="onMid" />
      <Papers />
      <Join kanji="活動" on="onLo" />
      <Crowd />
      <Join kanji="読物" on="onHi" />
      <Writing />
      <Join kanji="連絡" on="onMid" />
      <Contact />
      <Dock />
    </main>
  );
}
