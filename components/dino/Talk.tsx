"use client";

// The control for talking to Dino: a microphone and a text box in one bar.

import { useEffect, useId, useState } from "react";
import { CornerDownLeft, Mic, Square } from "lucide-react";
import { listensLocally } from "./voice";
import { TROUBLE, type useDino } from "./useDino";
import css from "./talk.module.css";

const HINTS = ["What can I ask?", "Tell me a joke", "What’s the best project?", "Show me the papers", "I’m freezing"];

export function Talk({ d, className = "" }: { d: ReturnType<typeof useDino>; className?: string }) {
  const [text, setText] = useState("");
  const [hint, setHint] = useState(0);
  const [local, setLocal] = useState(false);
  const id = useId();
  const listening = d.phase === "listening";

  useEffect(() => {
    void listensLocally().then(setLocal);
    const t = setInterval(() => setHint((h) => (h + 1) % HINTS.length), 3600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`${css.talk} ${className}`} data-listening={listening}>
      <form
        className={css.bar}
        onSubmit={(e) => {
          e.preventDefault();
          if (!text.trim()) return;
          d.tell(text);
          setText("");
        }}
      >
        {d.hasEars && (
          <button type="button" className={css.mic} onClick={d.toggleMic} aria-pressed={listening}>
            {listening ? <Square size={15} fill="currentColor" aria-hidden /> : <Mic size={18} strokeWidth={2.2} aria-hidden />}
            {listening ? "Listening" : "Talk to Dino"}
          </button>
        )}
        <label htmlFor={id} className={css.hidden}>
          Type to Dino
        </label>
        <input
          id={id}
          className={css.input}
          value={listening ? d.partial : text}
          readOnly={listening}
          onChange={(e) => setText(e.target.value)}
          placeholder={listening ? "Say something" : HINTS[hint]}
          autoComplete="off"
          enterKeyHint="send"
        />
        <button type="submit" className={css.send} aria-label="Send to Dino" disabled={listening}>
          <CornerDownLeft size={18} strokeWidth={2.2} aria-hidden />
        </button>
      </form>
      <p className={css.note} role={d.trouble ? "alert" : undefined}>
        {d.trouble && TROUBLE[d.trouble]
          ? TROUBLE[d.trouble]
          : d.hasEars && !local
            ? "Your browser does the listening here, and may use its maker’s servers. The real Dino never does."
            : null}
      </p>
    </div>
  );
}
