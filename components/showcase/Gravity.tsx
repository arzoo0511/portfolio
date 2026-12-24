"use client";

// One click and whatever is on screen falls down. Pieces can be picked up and
// thrown. The real page never moves: copies fall while the originals wait, hidden.

import { useCallback, useEffect, useRef, useState } from "react";
import type { Body, Constraint } from "matter-js";
import { ArrowDownToLine, Undo2 } from "lucide-react";
import { onTick } from "./stage";
import css from "./showcase.module.css";

// A copy sits outside its section, so anything styled through a parent has to be carried over.
const COPY = [
  "font", "letterSpacing", "lineHeight", "color", "textAlign", "whiteSpace", "textDecoration", "textUnderlineOffset",
  "display", "gap", "alignItems", "gridTemplateColumns", "padding", "margin", "maxWidth",
  "backgroundColor", "backgroundImage", "borderRadius", "boxShadow", "listStyle",
] as const;
function carryStyles(from: Element, to: Element) {
  if (!(from instanceof HTMLElement) || !(to instanceof HTMLElement)) return;
  const cs = getComputedStyle(from);
  for (const k of COPY) to.style[k] = cs[k];
  for (let i = 0; i < from.children.length; i++) carryStyles(from.children[i], to.children[i]);
}
type Piece = { from: HTMLElement; el: HTMLElement; body: Body; x: number; y: number; w: number; h: number };

function visiblePieces() {
  const all = [...document.querySelectorAll<HTMLElement>("[data-fall]")];
  return all.filter((el) => {
    if (el.parentElement?.closest("[data-fall]")) return false;
    const r = el.getBoundingClientRect();
    if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > innerHeight || r.right < 0 || r.left > innerWidth) return false;
    for (let n: HTMLElement | null = el; n; n = n.parentElement) {
      const s = getComputedStyle(n);
      if (Number(s.opacity) < 0.1 || s.visibility === "hidden" || s.display === "none") return false;
    }
    return true;
  });
}

export default function Gravity() {
  const [on, setOn] = useState(false);
  const layer = useRef<HTMLDivElement>(null);
  const stop = useRef<(() => void) | null>(null);
  const busy = useRef(false);

  const restore = useCallback(() => {
    stop.current?.();
    stop.current = null;
  }, []);

  const drop = useCallback(async () => {
    if (busy.current || stop.current) return;
    busy.current = true;
    const { default: Matter } = await import("matter-js");
    busy.current = false;
    const { Engine, Bodies, Body: B, Composite, Constraint: C, Query } = Matter;
    const box = layer.current;
    if (!box) return;

    const W = document.documentElement.clientWidth;
    const H = innerHeight;
    const engine = Engine.create({ gravity: { x: 0, y: 1.25, scale: 0.001 } });
    const wall = { isStatic: true, friction: 0.6 };
    Composite.add(engine.world, [
      Bodies.rectangle(W / 2, H + 100, W * 3, 200, wall),
      Bodies.rectangle(-100, H / 2 - 1000, 200, H * 2 + 2000, wall),
      Bodies.rectangle(W + 100, H / 2 - 1000, 200, H * 2 + 2000, wall),
    ]);

    const pieces: Piece[] = visiblePieces().map((from, i) => {
      const r = from.getBoundingClientRect();
      const el = from.cloneNode(true) as HTMLElement;
      const cs = getComputedStyle(from);
      carryStyles(from, el);
      for (const v of ["--ink", "--on-ink"]) el.style.setProperty(v, cs.getPropertyValue(v));
      Object.assign(el.style, {
        position: "absolute",
        left: "0",
        top: "0",
        right: "auto",
        bottom: "auto",
        margin: "0",
        width: `${r.width}px`,
        height: `${r.height}px`,
        maxWidth: "none",
        opacity: "1",
        visibility: "visible",
        transition: "none",
        animation: "none",
        pointerEvents: "none",
        willChange: "transform",
        transform: `translate(${r.left}px, ${r.top}px)`,
      });
      el.removeAttribute("id");
      el.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
      // Cloning a canvas loses its pixels, so carry them over.
      const src = from.querySelectorAll("canvas");
      el.querySelectorAll("canvas").forEach((c, k) => {
        const s = src[k];
        if (!s?.width) return;
        c.width = s.width;
        c.height = s.height;
        c.getContext("2d")?.drawImage(s, 0, 0);
      });
      box.appendChild(el);
      from.style.setProperty("visibility", "hidden", "important");

      const body = Bodies.rectangle(r.left + r.width / 2, r.top + r.height / 2, r.width, r.height, {
        restitution: 0.32,
        friction: 0.35,
        frictionAir: 0.008,
        density: 0.001,
        chamfer: { radius: Math.min(10, r.width / 4, r.height / 4) },
      });
      B.setAngularVelocity(body, (((i * 37) % 11) / 11 - 0.5) * 0.05);
      return { from, el, body, x: r.left, y: r.top, w: r.width, h: r.height };
    });
    Composite.add(engine.world, pieces.map((p) => p.body));
    setOn(true);

    const place = (p: Piece) => {
      p.el.style.transform = `translate(${p.body.position.x - p.w / 2}px, ${p.body.position.y - p.h / 2}px) rotate(${p.body.angle}rad)`;
    };
    const off = onTick((_, dt) => {
      Engine.update(engine, Math.min(dt * 1000, 16.7));
      pieces.forEach(place);
    });

    /* picking up and throwing */
    let hand: Constraint | null = null;
    const down = (e: PointerEvent) => {
      const at = { x: e.clientX, y: e.clientY };
      const hit = Query.point(pieces.map((p) => p.body), at).pop();
      if (!hit) return;
      box.setPointerCapture(e.pointerId);
      const grip = { x: at.x - hit.position.x, y: at.y - hit.position.y };
      hand = C.create({ pointA: at, bodyB: hit, pointB: grip, stiffness: 0.14, damping: 0.08, length: 0 });
      Composite.add(engine.world, hand);
      const piece = pieces.find((p) => p.body === hit);
      if (piece) box.appendChild(piece.el);
    };
    const move = (e: PointerEvent) => {
      if (hand) hand.pointA = { x: e.clientX, y: e.clientY };
    };
    const up = () => {
      if (hand) Composite.remove(engine.world, hand);
      hand = null;
    };
    box.addEventListener("pointerdown", down);
    box.addEventListener("pointermove", move);
    box.addEventListener("pointerup", up);
    box.addEventListener("pointercancel", up);

    const y0 = scrollY;
    const leave = () => Math.abs(scrollY - y0) > 40 && restore();
    const esc = (e: KeyboardEvent) => e.key === "Escape" && restore();
    addEventListener("scroll", leave, { passive: true });
    addEventListener("keydown", esc);
    addEventListener("resize", restore);

    stop.current = () => {
      off();
      box.removeEventListener("pointerdown", down);
      box.removeEventListener("pointermove", move);
      box.removeEventListener("pointerup", up);
      box.removeEventListener("pointercancel", up);
      removeEventListener("scroll", leave);
      removeEventListener("keydown", esc);
      removeEventListener("resize", restore);
      Engine.clear(engine);
      setOn(false);
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      for (const p of pieces) {
        const home = p.from.isConnected ? p.from.getBoundingClientRect() : { left: p.x, top: p.y };
        const done = () => {
          p.el.remove();
          p.from.style.removeProperty("visibility");
        };
        // Unwind the shortest way round.
        const turn = Math.atan2(Math.sin(p.body.angle), Math.cos(p.body.angle));
        const fly = p.el.animate(
          [
            { transform: `translate(${p.body.position.x - p.w / 2}px, ${p.body.position.y - p.h / 2}px) rotate(${turn}rad)` },
            { transform: `translate(${home.left}px, ${home.top}px) rotate(0rad)` },
          ],
          { duration: calm ? 1 : 620, easing: "cubic-bezier(.2,1.25,.4,1)", fill: "forwards" },
        );
        fly.onfinish = done;
        fly.oncancel = done;
      }
    };
  }, [restore]);

  useEffect(() => {
    const ask = () => void drop();
    addEventListener("showcase:gravity", ask);
    return () => {
      removeEventListener("showcase:gravity", ask);
      stop.current?.();
      stop.current = null;
    };
  }, [drop]);

  return (
    <>
      <div ref={layer} className={css.gravity} data-on={on} aria-hidden />
      <button type="button" className={css.gravityButton} data-on={on} onClick={() => (on ? restore() : void drop())}>
        {on ? <Undo2 size={17} aria-hidden /> : <ArrowDownToLine size={17} aria-hidden />}
        {on ? "Put it back" : "Drop the page"}
      </button>
    </>
  );
}
