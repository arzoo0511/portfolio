"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TerminalSquare, CornerDownLeft, ArrowUp, ArrowDown } from "lucide-react";
import { profile, socials } from "./data";
import { useSound } from "./useSound";

type Command = {
  id: string;
  label: string;
  hint: string;
  keywords: string;
  run: (ctx: { scrollTo: (id: string) => void; open: (href: string) => void; respond: (text: string) => void }) => void;
};

const COMMANDS: Command[] = [
  {
    id: "cd-work",
    label: "cd experience",
    hint: "jump to work history",
    keywords: "experience deloitte univest job career",
    run: ({ scrollTo }) => scrollTo("#work"),
  },
  {
    id: "cd-projects",
    label: "cd projects",
    hint: "jump to the project lab",
    keywords: "projects lab scaat paths ecoplay build",
    run: ({ scrollTo }) => scrollTo("#lab"),
  },
  {
    id: "ls-skills",
    label: "ls skills",
    hint: "list the tech arsenal",
    keywords: "skills arsenal stack tools",
    run: ({ scrollTo }) => scrollTo("#arsenal"),
  },
  {
    id: "cd-research",
    label: "cd research",
    hint: "jump to papers & writing",
    keywords: "research papers publications blog ieee",
    run: ({ scrollTo }) => scrollTo("#research"),
  },
  {
    id: "cat-resume",
    label: "cat resume.txt",
    hint: "open the résumé",
    keywords: "resume cv pdf",
    run: ({ open }) => open(profile.resumeUrl),
  },
  {
    id: "open-github",
    label: "open github",
    hint: "visit the GitHub profile",
    keywords: "github code repo source",
    run: ({ open }) => open(socials.github),
  },
  {
    id: "open-linkedin",
    label: "open linkedin",
    hint: "visit the LinkedIn profile",
    keywords: "linkedin profile network",
    run: ({ open }) => open(socials.linkedin),
  },
  {
    id: "mail",
    label: "mail arzoo",
    hint: "compose an email",
    keywords: "email contact mail reach hire",
    run: ({ open }) => open(socials.email),
  },
  {
    id: "whoami",
    label: "whoami",
    hint: "print a one-line bio",
    keywords: "who identity about",
    run: ({ respond }) =>
      respond(
        "arzoo_rai — ai/ml engineer. perception, on-device inference, reinforcement learning. currently at deloitte."
      ),
  },
  {
    id: "sudo-hire",
    label: "sudo hire-me",
    hint: "requires elevated privileges",
    keywords: "hire job offer sudo",
    run: ({ scrollTo, respond }) => {
      respond("permission granted. redirecting to /connect ...");
      setTimeout(() => scrollTo("#connect"), 700);
    },
  },
];

function fuzzyMatch(query: string, cmd: Command) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = `${cmd.label} ${cmd.keywords}`.toLowerCase();
  return haystack.includes(q);
}

export default function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(0);
  const [response, setResponse] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const { playOpen, playClose, playHover, playClick } = useSound();

  const results = useMemo(() => COMMANDS.filter((c) => fuzzyMatch(query, c)), [query]);

  const openPalette = () => {
    playOpen();
    setOpen(true);
    setTimeout(() => inputRef.current?.focus(), 10);
  };

  const close = () => {
    playClose();
    setOpen(false);
    setQuery("");
    setResponse(null);
    setSelected(0);
  };

  const ctx = useMemo(
    () => ({
      scrollTo: (id: string) => {
        close();
        document.querySelector(id)?.scrollIntoView({ behavior: "smooth" });
      },
      open: (href: string) => {
        close();
        window.open(href, "_blank", "noopener,noreferrer");
      },
      respond: (text: string) => setResponse(text),
    }),
    []
  );

  useEffect(() => {
    const onKeydown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);

      if (e.key === "/" && !typing && !open) {
        e.preventDefault();
        openPalette();
        return;
      }
      if (!open) return;
      if (e.key === "Escape") {
        close();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelected((s) => Math.min(s + 1, results.length - 1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelected((s) => Math.max(s - 1, 0));
      } else if (e.key === "Enter") {
        e.preventDefault();
        const cmd = results[selected];
        if (cmd) {
          playClick();
          cmd.run(ctx);
        }
      }
    };
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, results, selected, ctx]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  return (
    <>
      {/* floating trigger — the discoverable affordance for touch/no-keyboard visitors */}
      <button
        onClick={openPalette}
        data-cursor="/"
        aria-label="Open command palette"
        className="glass fixed bottom-5 right-5 z-[85] flex h-12 w-12 items-center justify-center rounded-full text-white/70 shadow-2xl transition-colors hover:text-gold"
      >
        <TerminalSquare className="h-5 w-5" />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[95] flex items-start justify-center bg-black/60 px-4 pt-[14vh] backdrop-blur-md"
            onClick={close}
          >
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.98 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass w-full max-w-xl overflow-hidden rounded-2xl shadow-2xl"
            >
              <div className="flex items-center gap-3 border-b border-white/10 px-5 py-4">
                <span className="font-mono text-sm text-gold">{"/"}</span>
                <input
                  ref={inputRef}
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="type a command…"
                  className="flex-1 bg-transparent font-mono text-sm text-white/90 placeholder:text-white/30 focus:outline-none"
                  autoComplete="off"
                  spellCheck={false}
                />
                <kbd className="hidden rounded border border-white/15 px-1.5 py-0.5 font-mono text-[10px] text-white/40 sm:block">
                  esc
                </kbd>
              </div>

              {response && (
                <div className="border-b border-white/10 bg-gold/5 px-5 py-3 font-mono text-[13px] text-gold/90">
                  {response}
                </div>
              )}

              <div className="max-h-[50vh] overflow-y-auto py-2">
                {results.length === 0 && (
                  <div className="px-5 py-6 text-center font-mono text-xs text-white/35">
                    no matching command
                  </div>
                )}
                {results.map((cmd, i) => (
                  <button
                    key={cmd.id}
                    onClick={() => {
                      playClick();
                      cmd.run(ctx);
                    }}
                    onMouseEnter={() => {
                      if (i !== selected) playHover();
                      setSelected(i);
                    }}
                    className={`flex w-full items-center justify-between px-5 py-2.5 text-left transition-colors ${
                      i === selected ? "bg-white/8" : ""
                    }`}
                  >
                    <span className="font-mono text-[13px] text-white/85">{cmd.label}</span>
                    <span className="font-mono text-[10px] uppercase tracking-wide text-white/35">
                      {cmd.hint}
                    </span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-4 border-t border-white/10 px-5 py-2.5 font-mono text-[10px] uppercase tracking-wide text-white/30">
                <span className="flex items-center gap-1.5">
                  <ArrowUp className="h-3 w-3" />
                  <ArrowDown className="h-3 w-3" /> navigate
                </span>
                <span className="flex items-center gap-1.5">
                  <CornerDownLeft className="h-3 w-3" /> run
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
