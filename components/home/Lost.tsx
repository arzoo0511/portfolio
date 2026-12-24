"use client";

// The 404 page: the station board from the work section, and no such platform.

import { useEffect, useRef } from "react";
import Link from "next/link";
import { onTick, useReducedMotion } from "@/components/showcase/stage";
import { createBoard } from "./board";
import { useGround } from "./useGround";
import s from "./home.module.css";
import c from "./lost.module.css";

const BOARD = ["ERROR 404", "NO SUCH PLATFORM", "NEXT DEPARTURE", "HOME"];

export default function Lost() {
  const { root, canvas } = useGround();
  const board = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const b = createBoard(board.current!);
    const size = () => b.resize(window.innerHeight * 0.44);
    size();
    let dead = false;
    void document.fonts.load("700 60px Archivo", "AZ").then(() => !dead && size());
    const ro = new ResizeObserver(size);
    ro.observe(board.current!.parentElement!);
    b.show(BOARD, reduced);
    const off = onTick((_, dt) => b.frame(dt));
    return () => {
      dead = true;
      ro.disconnect();
      off();
    };
  }, [reduced]);

  return (
    <main ref={root} className={s.home}>
      <canvas ref={canvas} className={s.ground} aria-hidden />
      <section className={`${c.lost} ${s.onLo}`} data-ground="lo">
        <i className={`${s.sun} ${c.sun}`} data-sun="hot,mid" />
        <span lang="ja" className={c.kanji} aria-hidden>
          迷子
        </span>
        <h1 className={s.title}>This page isn’t on the timetable</h1>
        <div className={c.board}>
          <canvas ref={board} aria-hidden />
        </div>
        <nav className={s.links} aria-label="Where to go instead">
          <Link href="/" className={s.solid}>
            Go home
          </Link>
          <Link href="/projects" className={s.link}>
            Projects
          </Link>
          <Link href="/resume" className={s.link}>
            Résumé
          </Link>
        </nav>
      </section>
    </main>
  );
}
