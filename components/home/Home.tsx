"use client";

import { useGround } from "./useGround";
import Hero from "./Hero";
import Skills from "./Skills";
import Work from "./Work";
import Year from "./Year";
import Posters from "./Posters";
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

export default function Home() {
  const { root, canvas } = useGround();

  return (
    <main ref={root} className={s.home}>
      <canvas ref={canvas} className={s.ground} aria-hidden />
      <Hero />
      <Join kanji="技術" on="onHi" />
      <Skills />
      <Join kanji="経歴" on="onLo" />
      <Work />
      <Join kanji="音" on="onMid" />
      <Year />
      <Join kanji="作品" on="onLo" />
      <Posters />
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
