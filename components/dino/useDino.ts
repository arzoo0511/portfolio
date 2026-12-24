"use client";

// One conversation with Dino: what it heard, what it says back, and where it takes you.

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { line, understand, type Line, type Match } from "@/lib/dino-brain";
import { canListen, chirp, hush, listen, speak, wakeAudio, type ListenError } from "./voice";

export type Phase = "idle" | "listening" | "thinking" | "talking";
export type Turn = { heard: string; line: Line; tier: Match["tier"]; ms: number };

// Section ids, by page. Everything else is a plain path.
const HOME = ["connect", "publications", "experience", "skills", "leadership", "blog", "music"];
const SCENES = ["apart", "hansei", "nomly", "redaction", "paths", "ecoplay"];

const nothing = () => () => {};

export function useDino() {
  const router = useRouter();
  const path = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [turn, setTurn] = useState<Turn | null>(null);
  const [partial, setPartial] = useState("");
  const [trouble, setTrouble] = useState<ListenError | null>(null);
  const hasEars = useSyncExternalStore(nothing, canListen, () => false);
  const stop = useRef<(() => void) | null>(null);
  const alive = useRef(0);

  useEffect(
    () => () => {
      alive.current++;
      stop.current?.();
    },
    [],
  );

  const go = useCallback(
    (to: string) => {
      const jump = (page: string, id: string) => {
        if (path === page) document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
        else router.push(`${page}#${id}`);
      };
      if (to.startsWith("/")) router.push(to);
      else if (to === "top") window.scrollTo({ top: 0, behavior: "smooth" });
      else if (to === "projects") {
        if (path !== "/projects") jump("/", "projects");
        else window.scrollTo({ top: 0, behavior: "smooth" });
      } else if (to === "gravity") {
        if (path === "/projects") window.dispatchEvent(new Event("showcase:gravity"));
        else router.push("/projects#finale");
      } else if (to === "ink") {
        window.dispatchEvent(new Event("home:ink"));
        if (path === "/projects") router.push("/");
      } else if (HOME.includes(to)) {
        jump("/", to);
        if (to === "music") setTimeout(() => window.dispatchEvent(new Event("home:music")), 1200);
      } else if (SCENES.includes(to)) jump("/projects", to);
    },
    [path, router],
  );

  const answer = useCallback(
    async (next: Turn) => {
      const mine = ++alive.current;
      setPartial("");
      setTrouble(null);
      setTurn(next);
      if (next.line.mood === "think") {
        setPhase("thinking");
        await new Promise((r) => setTimeout(r, 1300));
        if (mine !== alive.current) return;
      }
      setPhase("talking");
      if (next.line.go) setTimeout(() => mine === alive.current && go(next.line.go!), 700);
      await speak(next.line.id);
      if (mine === alive.current) setPhase("idle");
    },
    [go],
  );

  /** Something typed, or a button with a phrase on it. */
  const tell = useCallback(
    (said: string) => {
      wakeAudio();
      stop.current?.();
      stop.current = null;
      const m = understand(said);
      void answer({ heard: said, line: m.line, tier: m.tier, ms: m.ms });
    },
    [answer],
  );

  const say = useCallback(
    (id: string) => {
      wakeAudio();
      void answer({ heard: "", line: line(id), tier: "rule", ms: 0 });
    },
    [answer],
  );

  const toggleMic = useCallback(() => {
    if (stop.current) {
      stop.current();
      return;
    }
    alive.current++;
    hush();
    chirp(true);
    setTrouble(null);
    setTurn(null);
    setPartial("");
    setPhase("listening");
    stop.current = listen({
      partial: setPartial,
      done: (s) => {
        stop.current = null;
        chirp(false);
        tell(s);
      },
      fail: (e) => {
        stop.current = null;
        setPhase("idle");
        setTrouble(e);
        if (e === "nothing") say("again");
      },
    });
  }, [say, tell]);

  return { phase, turn, partial, trouble, hasEars, tell, say, toggleMic };
}

export const TROUBLE: Record<ListenError, string> = {
  blocked: "The microphone is blocked for this site. Allow it in the address bar, or type instead.",
  offline: "This browser can’t turn speech into text right now. Type instead.",
  nothing: "",
};
