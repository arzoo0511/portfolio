"use client";

// A wall of words that always fills its width. Pull one word wide and the rest of
// its row gets narrower to make room. The line underneath says where that word was used.

import { useEffect, useRef, useState } from "react";
import { skills } from "@/lib/data";
import { skillsCopy as copy } from "@/lib/home";
import { clamp, damp, lerp, pointer, useReducedMotion, useStage } from "@/components/showcase/stage";
import s from "./home.module.css";

const WORDS = skills.flatMap((g, group) => g.items.map((x) => ({ ...x, group })));
const about = (i: number) => (WORDS[i].used ? `${WORDS[i].name}: used in ${WORDS[i].used}` : `${WORDS[i].name}: ${skills[WORDS[i].group].group}`);
/** One dial from thin and narrow (0) to black and wide (1). */
const vary = (k: number) => `"wdth" ${(62 + 63 * k).toFixed(1)}, "wght" ${(320 + 560 * k).toFixed(0)}`;
const STEPS = [0, 0.25, 0.5, 0.75, 1];
/** Letters come in this many cuts; a slight stretch covers the steps between. A new cut for every frame is far too slow. */
const CUTS = 20;

type Word = { el: HTMLElement; group: number; widths: number[]; k: number; pull: number; cut: number; set: string };

export default function Skills() {
  const root = useRef<HTMLElement>(null);
  const wall = useRef<HTMLUListElement>(null);
  const [rows, setRows] = useState<number[][]>([WORDS.map((_, i) => i)]);
  const [scale, setScale] = useState<number[]>([]);
  const [ready, setReady] = useState(false);
  const [group, setGroup] = useState<number | null>(null);
  const [word, setWord] = useState(-1);
  const live = useRef<{ words: Word[]; rows: number[][]; scale: number[]; width: number; size: number; tapped: number }>({ words: [], rows: [], scale: [], width: 0, size: 0, tapped: -1 });
  const reduced = useReducedMotion();

  useEffect(() => {
    let dead = false;
    let was = 0;
    const box = wall.current!;
    const fit = () => {
      if (dead || !root.current || Math.abs(box.clientWidth - was) < 2) return;
      was = box.clientWidth;
      // Measure every word at five settings of the dial, at 100px.
      const probe = document.createElement("div");
      probe.className = s.wall;
      probe.style.cssText = "position:absolute;visibility:hidden;font-size:100px;letter-spacing:-0.035em;white-space:nowrap;padding:0";
      const spans = WORDS.map((w) => {
        const e = document.createElement("span");
        e.textContent = w.name;
        e.style.cssText = "display:inline-block;width:max-content";
        probe.append(e);
        return e;
      });
      box.append(probe);
      const widths = WORDS.map(() => [] as number[]);
      for (const k of STEPS) {
        probe.style.fontVariationSettings = vary(k);
        spans.forEach((e, i) => widths[i].push(e.getBoundingClientRect().width / 100));
      }
      probe.remove();

      const cs = getComputedStyle(box);
      const width = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      // On wide screens the last row stops above Dino, who sits in the corner.
      const above = box.getBoundingClientRect().top - root.current.getBoundingClientRect().top;
      const room = width < 700 ? window.innerHeight * 0.78 : Math.min(window.innerHeight * 0.7, window.innerHeight - above - 132);
      const pack = (size: number) => {
        const out: number[][] = [[]];
        let x = 0;
        WORDS.forEach((_, i) => {
          const w = (widths[i][2] * 0.96 + 0.22) * size;
          if (x + w > width && out[out.length - 1].length) {
            out.push([]);
            x = 0;
          }
          out[out.length - 1].push(i);
          x += w;
        });
        return out;
      };
      // The biggest size whose rows still fit the screen.
      let size = 20;
      while (size < 170 && pack(size + 1).length * (size + 1) * 0.98 < room) size++;
      // A row that is short even at full width gets bigger letters instead of holes.
      const grow = (rows: number[][], px: number) =>
        rows.map((ids) => (width - (ids.length - 1) * 0.22 * px) / (ids.reduce((a, i) => a + widths[i][3], 0) * px));
      // Step down a little if that would leave one or two words alone on a row.
      const best = size;
      while (size > best * 0.82 && Math.max(...grow(pack(size), size)) > 1.5) size--;
      if (Math.max(...grow(pack(size), size)) > 1.5) size = best;
      const next = pack(size);
      const scale = grow(next, size).map((k) => clamp(k, 1, 1.6));
      live.current = { ...live.current, scale, words: WORDS.map((w, i) => ({ el: null as never, group: w.group, widths: widths[i], k: 0.5, pull: 0, cut: -1, set: "" })), rows: next, width, size };
      box.style.setProperty("--size", `${size}px`);
      setRows(next);
      setScale(scale);
      setReady(true);
    };
    void document.fonts.load("400 100px Archivo", "Az").then(fit, fit);
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => {
      dead = true;
      ro.disconnect();
    };
  }, []);

  useStage(root, (f) => {
    const L = live.current;
    if (!ready || !L.words.length || !wall.current) return;
    if (!L.words[0].el?.isConnected) wall.current.querySelectorAll<HTMLElement>("[data-i]").forEach((el) => (L.words[+el.dataset.i!].el = el));
    let y = wall.current.getBoundingClientRect().top;
    const pad = parseFloat(getComputedStyle(wall.current).paddingLeft);
    const wPer = (w: Word, k: number, size: number) => {
      const x = clamp(k) * 4;
      const i = Math.min(3, Math.floor(x));
      return lerp(w.widths[i], w.widths[i + 1], x - i) * size;
    };
    const near = pointer.seen && !f.reduced;
    L.rows.forEach((ids, r) => {
      const size = L.size * L.scale[r];
      const cy = y + size * 0.49;
      y += size * 0.98;
      const items = ids.map((i) => L.words[i]);
      // Each word is pulled by the cursor, by its group, or by a slow swell when nobody is there.
      let x = pad;
      items.forEach((w, j) => {
        const cw = wPer(w, w.k, size);
        const cx = x + cw / 2;
        x += cw + size * 0.22;
        let pull = 0;
        if (group !== null) pull = w.group === group ? 1.2 : -0.6;
        else if (L.tapped === ids[j]) pull = 1.4;
        else if (near) {
          const dx = Math.max(0, Math.abs(pointer.x - cx) - cw / 2) / (f.w * 0.1);
          const dy = (pointer.y - cy) / (size * 1.15);
          pull = 1.5 * Math.exp(-(dx * dx + dy * dy));
        } else if (!f.reduced) pull = 0.5 + 0.5 * Math.sin(f.t * 0.9 + r * 1.1 + j * 1.9);
        else pull = ((r * 7 + j * 5) % 10) / 10;
        w.pull = lerp(w.pull, pull, f.reduced ? 1 : damp(9, f.dt));
      });
      // Find the setting that makes the row exactly as wide as the page.
      const goal = L.width - (ids.length - 1) * size * 0.22;
      let lo = -1.5;
      let hi = 1.5;
      for (let n = 0; n < 14; n++) {
        const m = (lo + hi) / 2;
        if (items.reduce((a, w) => a + wPer(w, m + w.pull * 0.8, size), 0) > goal) hi = m;
        else lo = m;
      }
      let left = 0;
      items.forEach((w) => {
        w.k = clamp(lo + w.pull * 0.8);
        const cut = Math.round(w.k * CUTS);
        const wide = wPer(w, w.k, size);
        const set = `translateX(${left.toFixed(1)}px) scaleX(${(wide / wPer(w, cut / CUTS, size)).toFixed(4)})`;
        left += wide + size * 0.22;
        if (cut !== w.cut) w.el.style.fontVariationSettings = vary((w.cut = cut) / CUTS);
        if (set !== w.set) w.el.style.transform = w.set = set;
      });
    });
  });

  return (
    <section ref={root} id="skills" className={s.skills} data-ground="hi" aria-labelledby="skills-title">
      <i className={`${s.sun} ${s.sunSkills}`} data-sun="hot,hi" />
      <div className={s.skillsHead}>
        <h2 id="skills-title" className={s.title}>
          {copy.title}
        </h2>
        <div className={s.groups} role="group" aria-label="Pull a group forward">
          {skills.map((g, i) => (
            <button key={g.group} type="button" aria-pressed={group === i} onClick={() => setGroup(group === i ? null : i)}>
              {g.group}
            </button>
          ))}
        </div>
      </div>
      <ul ref={wall} className={s.wall} data-ready={ready} data-reduced={reduced} style={{ position: "relative" }} onPointerLeave={() => setWord(-1)}>
        {rows.map((ids, r) => (
          <li key={r} className={s.row} style={{ fontSize: `calc(var(--size, 9vw) * ${scale[r] ?? 1})` }}>
            {ids.map((i) => (
              <span
                key={i}
                data-i={i}
                className={s.word}
                data-off={group !== null && WORDS[i].group !== group}
                onPointerEnter={(e) => e.pointerType === "mouse" && setWord(i)}
                onClick={() => {
                  live.current.tapped = live.current.tapped === i ? -1 : i;
                  setWord(live.current.tapped);
                }}
              >
                {WORDS[i].name}{" "}
              </span>
            ))}
          </li>
        ))}
      </ul>
      <p className={s.usedIn}>{word >= 0 ? about(word) : copy.hint}</p>
    </section>
  );
}
