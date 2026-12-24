// Words on the home page. Names, jobs, papers and links still come from lib/data.ts;
// this file holds the lines written for each scene.

import { education, experience, publications } from "@/lib/data";

export const hero = {
  line: "I build systems that see, listen and decide: perception for self-driving cars, a voice assistant that never goes online, trading agents that argue with themselves.",
  now: "AI Technology Intern at Deloitte. Studying computer science at Bennett University, Delhi NCR.",
};

export const skillsCopy = {
  title: "The toolbox",
  kanji: "技術",
  hint: "Run your cursor along the wall, or pull one group forward.",
  hintTouch: "Tap a word, or pull one group forward.",
};

/* The departures board. 21 letters a line at most; capitals, digits and . & / – only. */
const [deloitte, univest] = experience;
export const work = {
  title: "Where I’ve worked",
  kanji: "経歴",
  stops: [
    { board: ["DELOITTE", "AI TECHNOLOGY INTERN", "JUN 2026 – PRESENT", "BEV PERCEPTION"], ...deloitte.highlights[0] },
    { board: ["DELOITTE", "AI TECHNOLOGY INTERN", "JUN 2026 – PRESENT", "DINO"], ...deloitte.highlights[1] },
    { board: ["DELOITTE", "AI TECHNOLOGY INTERN", "JUN 2026 – PRESENT", "NOVA"], ...deloitte.highlights[2] },
    { board: ["UNIVEST", "AI ENGINEERING INTERN", "JUN 2025 – AUG 2025", "UNIBOT"], ...univest.highlights[0] },
    {
      board: ["BENNETT UNIVERSITY", "B.TECH COMPUTER SCI.", "AUG 2023 – MAY 2027", "CGPA 8.68 / 10"],
      title: education.degree,
      body: `At ${education.school}. Also an ${education.cert}.`,
      stack: [] as string[],
    },
  ],
};

export const year = {
  title: "One year around the sun",
  kanji: "音",
  body: "Every dot is a day of my GitHub. Each spoke is a week, each ring a weekday, and busier days are bigger. Press the sun and it plays itself, tuned like a koto.",
  play: "Play the year",
  stop: "Stop",
};

/* Six posters. Links come from the project of the same name in lib/data.ts. */
export const works = {
  title: "Six projects",
  kanji: "作品",
  lead: "One poster each, printed as you scroll. All of them react to you.",
  all: "See every project, taken apart",
  dino: {
    body: "An offline voice assistant for the car, and the 12 cm robot built to carry it. Go on, say something. It answers out loud.",
    asks: ["Who made you?", "I’m freezing", "Tell me a joke", "Take me to the papers", "Change the colours"],
  },
  scaata: {
    body: "79 trading strategies became 245,000 lessons for one agent, so it began with 46% less policy loss than an agent starting cold.",
    note: "Accepted at IEEE FMLDS 2026, Japan",
  },
  paths: {
    body: "Reads CCTV from streets where nobody keeps to a lane. It finds vehicles, forecasts traffic and flags violations.",
    note: "Placed 26th of 500+ teams at Smart India Hackathon",
  },
  ecoplay: {
    body: "A game where cleaning up the planet is how you learn. I run it as project admin for GirlScript Summer of Code 2026.",
    note: "45 contributors so far. Move across the poster to plant more.",
  },
  nomly: {
    body: "A full booking site, built solo. Two guests can never hold the same night.",
    ask: "Click a dark window to book it. Then try to book a lit one.",
  },
  redactly: {
    body: "Finds personal details in a document and swaps each one for a believable fake. The same person gets the same fake on every page.",
    note: "Tested on a real SEBI IPO prospectus. The people on this poster are invented.",
    // [original, replacement]; plain strings are left alone
    text: [
      "The company allotted 4,200 shares to ",
      ["Meera Nair", "Kavya Rao"],
      ", reachable at ",
      ["meera.nair@example.com", "kavya.rao@example.org"],
      ". ",
      ["Meera Nair", "Kavya Rao"],
      " holds PAN ",
      ["ABCDE1234F", "PQRST6789K"],
      ". Witnessed by ",
      ["Rohan Iyer", "Dev Malik"],
      " of ",
      ["14 Lake Road, Pune", "92 Hill Lane, Agra"],
      ".",
    ] as (string | [string, string])[],
  },
};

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
      caption: "From strategies to agent. The head start cut initial policy loss by 46%.",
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
    { big: "150+", what: "people in one workshop", body: "I led an n8n automation workshop as Open Source Lead at Google Developer Group, May 2025 to May 2026, and contributed to 7+ open-source projects." },
    { big: "15+", what: "contributors mentored", body: "All on one multi-modal AI project at GirlScript Summer of Code, August to December 2025. I also reviewed and merged 30+ pull requests." },
    { big: "Top 50", what: "of 300+ mentors", body: "Where that season ended up in GirlScript Summer of Code’s ranking." },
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
