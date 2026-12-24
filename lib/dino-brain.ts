// What Dino understands on this site. Same shape as the real thing: plain commands
// match a rule, odd ones go to the closest phrase it knows, and anything left over
// is where the real Dino would wake its language model.

import lines from "./dino-lines.json";

export type Mood = "calm" | "happy" | "wide" | "think";
export type Line = {
  id: string;
  /** What Dino says. The recording is public/dino/<id>.mp3 (see scripts/dino_voice.py). */
  text: string;
  mood: Mood;
  rule?: string;
  like?: string[];
  /** Where to take the visitor afterwards. */
  go?: string;
};
export type Match = { line: Line; tier: "rule" | "close" | "model"; ms: number };

export const LINES = lines as Line[];
const byId = new Map(LINES.map((l) => [l.id, l]));
export const line = (id: string) => byId.get(id)!;

const clean = (s: string) =>
  s
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/^(hey|ok|okay|hi|hello)?[, ]*dino[,!. ]+/, "")
    .trim();

const rules = LINES.filter((l) => l.rule).map((l) => ({ l, r: new RegExp(l.rule!, "i") }));

/** Letter triples, so "freezing here" still lands near "it's freezing in here". */
function triples(s: string) {
  const m = new Map<string, number>();
  const t = `  ${s.replace(/[^a-z0-9 ]/g, "")}  `;
  for (let i = 0; i < t.length - 2; i++) m.set(t.slice(i, i + 3), (m.get(t.slice(i, i + 3)) ?? 0) + 1);
  return m;
}
function likeness(a: Map<string, number>, b: Map<string, number>) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (const [k, v] of a) {
    dot += v * (b.get(k) ?? 0);
    na += v * v;
  }
  for (const v of b.values()) nb += v * v;
  return dot / Math.sqrt(na * nb || 1);
}
const phrases = LINES.flatMap((l) => (l.like ?? []).map((p) => ({ l, v: triples(p) })));

export function understand(said: string): Match {
  const t0 = performance.now();
  const done = (l: Line, tier: Match["tier"]): Match => ({ line: l, tier, ms: performance.now() - t0 });
  const s = clean(said);
  if (!s) return done(line(/dino/i.test(said) ? "hello" : "again"), "rule");
  const hit = rules.find(({ r }) => r.test(s));
  if (hit) return done(hit.l, "rule");
  const v = triples(s);
  let best = phrases[0];
  let score = 0;
  for (const p of phrases) {
    const k = likeness(v, p.v);
    if (k > score) [best, score] = [p, k];
  }
  return score > 0.45 ? done(best.l, "close") : done(line("open"), "model");
}
