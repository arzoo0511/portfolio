// Words on the home page. This page is about the person; what each project does and how it
// scored belongs to /projects (lib/showcase.ts). Papers and links still come from lib/data.ts.

import { publications } from "@/lib/data";

export const hero = {
  role: "AI and machine learning engineer",
  line: "I build voice assistants that run offline, agents that look things up before they answer, and the tests that catch them out.",
  proof: ["AI intern at Deloitte", "AWS Certified ML Engineer", "Paper at IEEE FMLDS 2026", "Graduating May 2027"],
};

export const skillsCopy = {
  title: "The toolbox",
  kanji: "技術",
  hint: "Point at a word, or tap it, to see where I used it.",
};

/* Dino, asked about its maker. */
export const host = {
  title: "Ask Dino",
  kanji: "声",
  body: "This is Dino, the car assistant I’m building at Deloitte. Today it answers for me. Talk to it, type, or press a question.",
  asks: ["Who is Arzoo?", "What did Arzoo study?", "Any prizes?", "How do I reach Arzoo?", "Tell me a joke"],
};

/* Four decisions from real work. The visitor goes first. `sent` is what I did. */
export type Parcel = { from: string; ask: string; sent: boolean; did: string };
export const decisions = {
  title: "Would you ship it?",
  kanji: "判断",
  lead: "Four real decisions from my work. You go first, then the parcel tells you what I did.",
  ship: "Ship it",
  hold: "Hold it",
  next: "Next parcel",
  parcels: [
    {
      from: "SCAATA",
      ask: "This trading agent has studied 245,000 examples. Put it to work?",
      sent: false,
      did: "I ran it 405 times first. It lost to simply holding the shares, so I replaced it with one that explains itself.",
    },
    {
      from: "SA-TJA",
      ask: "The new model predicts traffic with 4.9% less error than the simple one. Switch to it?",
      sent: false,
      did: "It missed the driving test I had set in advance. I kept the simple one.",
    },
    {
      from: "EcoPlay",
      ask: "45 people want to change your code. Let them?",
      sent: true,
      did: "That is how EcoPlay got its 45 contributors, and 52 forks.",
    },
    {
      from: "NOVA",
      ask: "This phone assistant gets 98% of commands right in a quiet room. Release it?",
      sent: false,
      did: "It also woke up when nobody had called it. I advised against release.",
    },
  ] as Parcel[],
  end: "I test things hard before I trust them.",
  again: "Start again",
};

/* The departures board: my route, newest first. 21 letters a line at most; capitals, digits
   and . , % & / – only. The bottom row is the bright one. */
export const work = {
  title: "The route so far",
  kanji: "経歴",
  stops: [
    {
      board: ["DELOITTE", "AI TECHNOLOGY INTERN", "FROM JUNE 2026", "ON BOARD NOW"],
      said: "since June 2026",
      title: "AI Technology Intern, Deloitte",
      body: "I lead work on two voice assistants, one for cars and one for Android phones, and on a traffic-jam assist for roads without lanes, in simulation.",
      link: { label: "See what I’m building", href: "/projects" },
    },
    {
      board: ["AWS CERTIFIED", "ML ENGINEER ASSOCIATE", "APRIL 2026", "PASSED"],
      said: "April 2026",
      title: "Machine Learning Engineer, Associate",
      body: "I also have four from NPTEL. One is Elite, in the top 5% of 8,415 people.",
      link: null,
    },
    {
      board: ["UNIVEST", "TECHNOLOGY INTERN", "FROM JUNE 2025", "TO AUGUST 2025"],
      said: "June to August 2025",
      title: "Technology Intern, Univest",
      body: "I led and built the assistant inside their live fintech app. It looks things up before it answers.",
      link: null,
    },
    {
      board: ["BENNETT UNIVERSITY", "B.TECH, CS AND AI", "FROM AUGUST 2023", "ARRIVING MAY 2027"],
      said: "August 2023 to May 2027",
      title: "Computer Science and Engineering, specialising in AI",
      body: "Final year. 8.68 out of 10 so far.",
      link: null,
    },
    {
      board: ["NEXT DEPARTURE", "AFTER MAY 2027", "PLATFORM –", "DESTINATION OPEN"],
      said: "after May 2027",
      title: "Not decided yet",
      body: "I graduate in May 2027. If you know where this goes next, tell me.",
      link: { label: "Write to me", href: "#connect" },
    },
  ],
};

/* Only names here. Each one prints a picture and opens its own scene on /projects. */
export const index = {
  title: "Ten projects, next door",
  kanji: "作品",
  lead: "This page is about me. The work has its own page, where you can take it apart.",
  all: "Open all the projects",
  list: [
    { name: "Dino", what: "voice, in a car", to: "apart" },
    { name: "NOVA", what: "voice, on a phone", to: "nova" },
    { name: "SA-TJA", what: "driving without lanes", to: "sa-tja" },
    { name: "Hansei", what: "trading on paper", to: "hansei" },
    { name: "Delta Motors", what: "voice, for a showroom", to: "delta" },
    { name: "PATHS", what: "traffic cameras", to: "paths" },
    { name: "EcoPlay", what: "a game", to: "ecoplay" },
    { name: "PII Guard", what: "privacy, by ear", to: "redaction" },
    { name: "Redactly", what: "privacy, on paper", to: "redaction" },
    { name: "Nomly", what: "bookings", to: "nomly" },
  ],
} as const;

/* Papers. `source` is what shows before the scroll "compiles" it. */
const [scaata, candles] = publications;
export const papers = {
  title: "Papers",
  kanji: "論文",
  lead: "Two so far. Scroll and they typeset themselves; the pencil notes are the short version.",
  list: [
    {
      ...scaata,
      stamp: "採択",
      stampSays: "Accepted",
      short:
        "Trading agents usually start knowing nothing. This one starts from 245,000 worked examples, which language models distilled from 79 trading strategies. Then it keeps learning on six stocks and critiques its own decisions.",
      shortSource: ["\\section{In short}", "Trading agents usually start knowing", "nothing. This one starts from $245{,}000$", "worked examples, distilled from $79$", "trading strategies \\dots"],
      ruleTitle: "The rule it learns by",
      formula: "clip" as const,
      ruleSource: ["\\begin{equation}", "  L(\\theta) = \\hat{\\mathbb{E}}_t \\bigl[ \\min(r_t \\hat{A}_t,", "  \\mathrm{clip}(r_t, 1-\\epsilon, 1+\\epsilon)", "  \\hat{A}_t) \\bigr]", "\\end{equation}"],
      notes: ["r: how far a", "lesson moved it", "clip: never too", "far at once"],
      figure: "flow" as const,
      caption: "From strategies to agent.",
    },
    {
      ...candles,
      stamp: "掲載",
      stampSays: "Published",
      short:
        "Chart patterns that work in a calm market fail in a wild one. This smooths the candles to match how wild the market is, then asks a random forest which patterns still predict anything.",
      shortSource: ["\\section{In short}", "Chart patterns that work in a calm", "market fail in a wild one. This smooths", "the candles to match, then asks a", "random forest \\dots"],
      ruleTitle: "The smoothing",
      formula: "heikin" as const,
      ruleSource: ["\\begin{equation}", "  C^{\\mathrm{HA}}_t =", "  \\tfrac{1}{4}(O_t + H_t + L_t + C_t)", "\\end{equation}"],
      notes: ["just the average", "of the candle’s", "four prices"],
      figure: "candles" as const,
      caption: "The same prices before and after. Invented for this page.",
    },
  ],
};

/* Leadership. One formation of the crowd per beat. */
export const crowd = {
  kanji: "活動",
  hint: "Walk your cursor through the crowd. Some will follow you.",
  beats: [
    { big: "150+", what: "people in one workshop", body: "They came to learn n8n automation. I ran it as Open Source Lead at Google Developer Group, a year in which I also contributed to 7+ open-source projects." },
    { big: "15+", what: "contributors mentored", body: "All on one multi-modal AI project at GirlScript Summer of Code, August to December 2025. I also reviewed and merged 30+ pull requests." },
    { big: "Top 50", what: "of 300+ mentors", body: "My rank as a mentor in GirlScript Summer of Code 2025." },
  ],
};

export const writing = {
  title: "Writing",
  kanji: "読物",
  lead: "Articles on Medium, folded like an old Japanese book. Scroll to open it.",
};

export const contact = {
  title: "Write to me",
  kanji: "連絡",
  topics: ["a job", "a research idea", "an open-source project", "a talk or workshop", "something else"],
  send: "Stamp it and open mail",
  note: "The seal is made from your name. Nothing leaves this page until you press send in your own mail app.",
};
