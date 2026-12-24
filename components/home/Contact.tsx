"use client";

// Sunset, a letter, and a seal cut from the visitor's own name. The letter opens in
// their mail app; this page sends nothing.

import { useRef, useState } from "react";
import { profile, repo, socials } from "@/lib/data";
import { contact } from "@/lib/home";
import s from "./home.module.css";
import c from "./contact.module.css";

const LINKS = [
  { label: "GitHub", href: socials.github },
  { label: "LinkedIn", href: socials.linkedin },
  { label: "Medium", href: socials.medium },
  { label: "LeetCode", href: socials.leetcode },
  { label: "Codolio", href: socials.codolio },
];

/** Up to four letters: initials of a full name, or the start of a single one. */
function cut(name: string) {
  const words = name.trim().toUpperCase().split(/\s+/).filter(Boolean);
  if (!words.length) return ["?"];
  if (words.length === 1) return [...words[0]].slice(0, 4);
  return words.slice(0, 4).map((w) => [...w][0]);
}

export default function Contact() {
  const [name, setName] = useState("");
  const [topic, setTopic] = useState(contact.topics[0]);
  const [stamped, setStamped] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const mail = useRef<HTMLAnchorElement>(null);
  const letters = cut(name);
  // Seals are read down the right column first.
  const order = letters.length === 4 ? [2, 0, 3, 1] : letters.length === 2 ? [0, 1] : letters.map((_, i) => i);

  const [copied, setCopied] = useState(false);
  const copy = () =>
    navigator.clipboard?.writeText(profile.email).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });

  const who = name.trim();
  const subject = encodeURIComponent(`${who}, about ${topic}`);
  const body = encodeURIComponent(`Dear ${profile.first},\n\nI’m ${who}, and I’d like to talk about ${topic}.\n\n`);

  const send = () => {
    if (!who) {
      input.current?.focus();
      return;
    }
    setStamped(false);
    requestAnimationFrame(() => requestAnimationFrame(() => setStamped(true)));
    setTimeout(() => mail.current?.click(), 900); // after the seal has landed
  };

  return (
    <section id="connect" className={`${c.contact} ${s.onMid}`} data-ground="mid" aria-labelledby="contact-title">
      <i className={`${s.sun} ${c.sun}`} data-sun="hi,hot" />
      <div className={c.grid}>
        <div className={c.words}>
          <h2 id="contact-title" className={s.title}>
            {contact.title}
          </h2>
          <div className={c.mailRow}>
            <a className={c.mail} href={socials.email}>
              {profile.email}
            </a>
            <button type="button" className={c.copy} onClick={copy}>
              {copied ? "Copied" : "Copy"}
              <span className={s.hidden}> the address</span>
            </button>
          </div>
          <ul className={c.links}>
            {LINKS.map((l) => (
              <li key={l.label}>
                <a href={l.href} target="_blank" rel="noopener noreferrer">
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <form
          className={c.letter}
          data-stamped={stamped}
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <p className={c.text}>
            Dear {profile.first}, I’m{" "}
            <span>
            <label>
              <span className={s.hidden}>Your name</span>
              <input
                ref={input}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setStamped(false);
                }}
                placeholder="your name"
                autoComplete="name"
                maxLength={40}
                size={Math.max(9, name.length + 1)}
              />
            </label>
            ,
            </span>{" "}
            and I’d like to talk about{" "}
            <span>
            <label>
              <span className={s.hidden}>What about</span>
              <select value={topic} onChange={(e) => setTopic(e.target.value)}>
                {contact.topics.map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </label>
            .
            </span>
          </p>
          <div className={c.foot}>
            <div>
              <a ref={mail} href={`mailto:${profile.email}?subject=${subject}&body=${body}`} hidden />
              <button type="submit" className={s.solid}>
                {contact.send}
              </button>
              <p className={c.note}>{contact.note}</p>
            </div>
            <div className={c.seal} data-n={letters.length} aria-hidden>
              {order.map((i) => (
                <b key={i}>{letters[i]}</b>
              ))}
            </div>
          </div>
        </form>
      </div>
      <footer className={c.end}>
        <p suppressHydrationWarning>
          © {new Date().getFullYear()} {profile.name}
        </p>
        <button type="button" onClick={() => window.dispatchEvent(new Event("home:ink"))}>
          Swap the colours
        </button>
        <a href={repo.url} target="_blank" rel="noopener noreferrer">
          Star this site on GitHub
        </a>
      </footer>
    </section>
  );
}
