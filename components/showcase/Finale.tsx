"use client";

import { finale } from "@/lib/showcase";
import { Links } from "./ui";
import css from "./showcase.module.css";

export default function Finale() {
  return (
    <section className={css.finale} data-nav-bg="#fafaf8" data-nav-ink="#1b1e23" id="finale" aria-labelledby="finale-title">
      <h2 id="finale-title" className={css.display} data-fall>
        {finale.title}
      </h2>
      <p className={css.lead} data-fall>
        {finale.body}
      </p>
      <button type="button" className={css.bigButton} data-fall onClick={() => dispatchEvent(new Event("showcase:gravity"))}>
        Turn gravity on
      </button>
      <ul className={css.chips}>
        {finale.chips.map((c) => (
          <li key={c} data-fall>
            {c}
          </li>
        ))}
      </ul>
      <Links items={finale.links} />
    </section>
  );
}
