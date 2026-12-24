"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { profile, socials } from "@/lib/data";
import { hero as copy } from "@/lib/home";
import { damp, ease, isNarrow, lerp, pointer, span, useStage } from "@/components/showcase/stage";
import { hero } from "./ground";
import { SETS, useInk } from "./ink";
import Visits from "./Visits";
import s from "./home.module.css";

/** Draws the name exactly where the heading sits, so the glass can bend it. */
function drawName(h1: HTMLElement) {
  const W = document.documentElement.clientWidth;
  const H = window.innerHeight;
  const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
  const c = hero.text ?? document.createElement("canvas");
  c.width = Math.round(W * dpr);
  c.height = Math.round(H * dpr);
  const g = c.getContext("2d")!;
  g.fillStyle = "#000";
  g.fillRect(0, 0, c.width, c.height);
  g.scale(dpr, dpr);
  g.fillStyle = "#fff";
  const size = parseFloat(getComputedStyle(h1).fontSize);
  const pin = h1.parentElement!.getBoundingClientRect().top;
  g.font = `900 expanded ${size}px Archivo`;
  const lines = [...h1.querySelectorAll<HTMLElement>("span")];
  for (const l of lines) {
    const r = l.getBoundingClientRect();
    const base = l.querySelector("i")!.getBoundingClientRect().bottom - pin;
    const text = l.textContent ?? "";
    g.save();
    g.translate(r.left, base);
    g.scale(r.width / g.measureText(text).width, 1);
    g.fillText(text, 0, 0);
    g.restore();
  }
  // The bars grow out of the middle of the first line.
  hero.mid = lines[0].querySelector("i")!.getBoundingClientRect().bottom - pin - size * 0.3;
  hero.text = c;
  hero.dirty = true;
  h1.dataset.drawn = "true";
}

/** Shadows, midtones and highlights of the photo, each in one of the three inks. */
export function PrintFilter() {
  const { lo, mid, hi } = SETS[useInk()];
  const table = (i: 0 | 1 | 2) => [lo[i], mid[i], mid[i] + (hi[i] - mid[i]) * 0.62, hi[i], hi[i]].map((v) => (v / 255).toFixed(3)).join(" ");
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
      <filter id="three-inks" colorInterpolationFilters="sRGB">
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={table(0)} />
          <feFuncG type="table" tableValues={table(1)} />
          <feFuncB type="table" tableValues={table(2)} />
        </feComponentTransfer>
      </filter>
    </svg>
  );
}

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const name = useRef<HTMLHeadingElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = name.current!;
    let dead = false;
    const draw = () => !dead && el.isConnected && drawName(el);
    void document.fonts.load("900 100px Archivo", "Arzoo Rai").then(draw, draw);
    const ro = new ResizeObserver(draw);
    ro.observe(el.parentElement!);
    return () => {
      dead = true;
      ro.disconnect();
      hero.on = false;
      hero.text = null;
    };
  }, []);

  useStage(
    root,
    (f) => {
      const top = root.current!.getBoundingClientRect().top;
      const stuck = root.current!.offsetHeight - f.h;
      const narrow = isNarrow(f.w, f.h);
      hero.on = true;
      hero.top = Math.max(0, -top - stuck) > 0 ? -(-top - stuck) : Math.max(top, 0);
      const open = ease(span(f.p, 0.12, 0.62));
      const drift = f.w * (narrow ? 0.66 : 0.52) + Math.sin(f.t * 0.35) * f.w * (narrow ? 0.22 : 0.26);
      const goal = pointer.seen && !f.reduced ? pointer.x : f.reduced ? f.w * 0.57 : drift;
      hero.x = lerp(hero.x || goal, lerp(goal, f.w / 2, open), f.reduced ? 1 : damp(4.5, f.dt));
      hero.half = lerp(f.w * (narrow ? 0.19 : 0.12), f.w * 0.52, open);
      hero.rib = lerp(narrow ? 16 : 26, narrow ? 34 : 62, open);
      hero.bend = lerp(1.9, 3.2, open);
      hero.melt = ease(span(f.p, 0.42, 0.88));
      hero.fade = span(f.p, 0.86, 1);
      const out = span(f.p, 0.1, 0.34);
      for (const el of [text.current, count.current]) {
        if (!el) continue;
        el.style.opacity = String(1 - out);
        el.style.transform = `translateY(${-ease(out) * 60}px)`;
        el.style.visibility = out >= 1 ? "hidden" : "visible";
      }
    },
    { still: 0 },
  );

  return (
    <section ref={root} className={s.hero} data-ground="hi" aria-label="Introduction">
      <div className={s.pin}>
        <i className={`${s.sun} ${s.heroSun}`} data-sun="hot,hi" />
        <h1 ref={name} className={s.name} aria-label={profile.name}>
          <span>
            {profile.first}
            <i />
          </span>
          <span>
            {profile.last}
            <i />
          </span>
        </h1>
        <div ref={count} className={s.heroCount}>
          <Visits />
        </div>
        <div ref={text} className={s.heroText}>
          <p className={s.role}>{copy.role}</p>
          <div className={s.portrait}>
            <PrintFilter />
            <Image style={{ filter: "url(#three-inks)" }} src={profile.avatar!} alt="Arzoo Rai" width={512} height={768} sizes="(max-width: 767px) 34vw, 220px" priority />
          </div>
          <div>
            <p className={s.heroLine}>{copy.line}</p>
            <ul className={s.proof}>
              {copy.proof.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <div className={s.links}>
              <Link href="/projects" className={s.link}>
                Projects
              </Link>
              <Link href="/resume" className={s.link}>
                Résumé
              </Link>
              <a href={socials.email} className={s.link}>
                Email me
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
