// ============================================================================
// CONTENT FOR THE INTERACTIVE /projects PAGE
// The words and links for each scene live here; the scenes live in
// components/showcase. The home page grid still reads lib/data.ts.
// ============================================================================

import { socials } from "./data";

export type LinkItem = { label: string; href: string };

/* 1. Letter portal, then the exploded view ------------------------------- */
export const dino = {
  name: "Dino",
  lead: "A voice assistant for the car that never touches the cloud, and the 12 cm robot I designed to carry it.",
  credit: "AI Technology Intern, Deloitte, 2026",
  facts: [
    { k: "5 to 126 ms", v: "per turn on the fast path. Sending every turn to the language model averaged 10.2 s." },
    { k: "No cloud calls", v: "Wake word, speech recognition, intent, LLM and speech all run on the device." },
  ],
  stack: "openWakeWord, faster-whisper, Llama 3.2 3B on llama.cpp, Piper TTS",
  // `part` is the name of the 3D part the line points to (see dinoScene.ts).
  callouts: [
    { part: "camera", side: "left", title: "Camera under a tilt-up lid", body: "Lid down, and it can’t see" },
    { part: "face", side: "left", title: "Face screen", body: "Eyes, turn arrows, photos" },
    { part: "neck", side: "left", title: "Head-pan servo", body: "Turns to whoever is talking" },
    { part: "knee", side: "left", title: "Hip, knee and ankle servos", body: "Stop when they feel a pinch" },
    { part: "ridges", side: "right", title: "Touch ridges", body: "Pet it and it smiles" },
    { part: "speaker", side: "right", title: "Speaker", body: "Fires through the back grille" },
    { part: "battery", side: "right", title: "Heat-tolerant battery", body: "Dashboards get hot" },
    { part: "board", side: "right", title: "Compute, Wi-Fi and motion sensing", body: "One board behind the face" },
    { part: "wheel", side: "right", title: "A wheel in each foot", body: "Rolls at home, parks in the car" },
  ] as { part: string; side: "left" | "right"; title: string; body: string }[],
  conceptNote: "Concept design, drawn from my CAD model.",
  // A simplified illustration of the three-tier intent cascade. `id` is the line Dino speaks (lib/dino-lines.json).
  asks: [
    {
      id: "lock",
      say: "Lock the doors",
      tier: "Rule match",
      why: "Plain commands never wake a model.",
      reply: "Doors locked.",
      mood: "happy",
    },
    {
      id: "warm",
      say: "It’s freezing in here",
      tier: "Embedding match",
      why: "Close enough in meaning to a command it already knows.",
      reply: "Turning the heat up.",
      mood: "happy",
    },
    {
      id: "chai",
      say: "Chai now, or push on to Jaipur?",
      tier: "Llama 3.2 3B, on the device",
      why: "Only open questions get this far, and a grammar keeps the output valid.",
      reply: "Chai. Always chai.",
      mood: "think",
    },
  ] as { id: string; say: string; tier: string; why: string; reply: string; mood: "happy" | "think" }[],
};

/* 2. Particle scatter ----------------------------------------------------- */
export const hansei = {
  name: "Hansei",
  lead: "A trading agent that keeps score of its own mistakes.",
  beats: [
    {
      title: "Markets are mostly noise.",
      body: "Four advisors read it every day: trend, volatility, momentum, and an LLM on the news.",
    },
    {
      title: "It falls less than holding does.",
      body: "₹10,000 since January 2020, backtested. Holding ends slightly ahead. Hansei gets there with a worst fall of 27% instead of 39%.",
    },
    {
      title: "反省 means looking back at your own mistakes.",
      body: "Advisors that were right earn trust. The wrong ones lose it. It has been paper trading five NSE stocks since September 2026.",
    },
  ],
  note: "Paper trading only. Not investment advice.",
  award: "Grew out of SCAATA, accepted at IEEE FMLDS 2026, Japan",
  links: [
    { label: "Open the live dashboard", href: "https://hansei.streamlit.app/" },
    { label: "Read the paper", href: "https://www.overleaf.com/read/pdpqzkdmvfzr#bf66fe" },
  ] as LinkItem[],
};

/* 3. Blueprint wipe ------------------------------------------------------- */
export const nomly = {
  name: "Nomly",
  lead: "A booking platform I designed and built alone. Wipe the drawing to see the real thing.",
  body: "Two guests can’t book the same night: the check and the insert sit behind one lock, and the overlap test runs in SQL.",
  stack: "Next.js, TypeScript, FastAPI, SQLAlchemy",
  links: [
    { label: "Visit Nomly", href: "https://nomly-kohl.vercel.app" },
    { label: "Code", href: "https://github.com/arzoo0511/nomly" },
  ] as LinkItem[],
};

/* 4. Redaction ------------------------------------------------------------ */
// Every number below is made up.
export const redaction = {
  name: "Say it, and it’s gone",
  lead: "People read card numbers out loud to voice agents. Text filters look for digits, so they miss every word of it. Drag across the calls.",
  // `pii` runs are what the marker can strike out.
  lines: [
    ["my mobile number is ", { pii: "nine eight double four zero triple nine five zero", tag: "PHONE" }],
    ["mera PAN number ", { pii: "A B C D E one two three four F", tag: "PAN" }, " hai"],
    ["haan, OTP hai ", { pii: "char aath do nau ek saat", tag: "OTP" }, ", jaldi kijiye"],
    ["UPI bhej do, ", { pii: "rahul ninety two at the rate oksbi", tag: "UPI" }],
  ] as (string | { pii: string; tag: string })[][],
  tools: [
    {
      name: "Indic Voice PII Guard",
      body: "Catches Indian IDs and numbers spoken in Hindi, Hinglish and English, offline. In my synthetic benchmark 1% leaked through; the text tools I compared leaked 86% or more.",
      links: [
        { label: "Try the demo", href: "https://arzoo0511-indic-voice-pii.hf.space" },
        { label: "Code", href: "https://github.com/arzoo0511/indic-voice-pii" },
      ],
    },
    {
      name: "Redactly",
      body: "Does the same for PDFs, swapping each detail for a consistent, realistic fake. Tested on a real SEBI IPO prospectus.",
      links: [
        { label: "Open Redactly", href: "https://redactly-delta.vercel.app" },
        { label: "Code", href: "https://github.com/arzoo0511/redactly" },
      ],
    },
  ] as { name: string; body: string; links: LinkItem[] }[],
};

/* 5. The page becomes a road ---------------------------------------------- */
export const road = {
  // Painted on the road surface, nearest first.
  sheets: [
    { title: "PATHS", lines: ["Traffic cameras that", "count, predict and", "flag violations."] },
    { title: "SEE", lines: ["YOLOv8 finds every", "car, auto and bus", "in the frame."] },
    { title: "GUESS", lines: ["TensorFlow forecasts", "where the jam", "builds next."] },
    { title: "SA-TJA", lines: ["Then I moved from the", "camera pole into", "the car."] },
    { title: "SLOW", lines: ["62.9 ms per frame", "became 41.7 ms.", ""] },
  ],
  beats: [
    {
      name: "PATHS",
      body: "Vehicle detection, traffic forecasting and violation analytics from CCTV. Ranked 26th of 500+ teams at Smart India Hackathon.",
      links: [{ label: "Code", href: "https://github.com/arzoo0511/paths-predictive-ai-traffic-handling-systems" }] as LinkItem[],
    },
    {
      name: "SA-TJA",
      body: "A traffic-jam assist for roads without lanes. It scores how chaotic the traffic is and gets more cautious as the score climbs. Simulated drives caught 10 bugs the unit tests missed.",
      links: [{ label: "Repository", href: "https://github.com/arzoo0511/sa-tja" }] as LinkItem[],
    },
  ],
};

/* 6. The planet heals ------------------------------------------------------ */
export const ecoplay = {
  name: "EcoPlay",
  lead: "A learning platform where cleaning up the planet is the game.",
  links: [
    { label: "Play it", href: "https://ecoplay-gamma.vercel.app" },
    { label: "Code", href: "https://github.com/arzoo0511/ecoplay" },
  ] as LinkItem[],
  // One step of the scroll each. The planet in planetScene.ts follows the same order.
  levels: [
    { name: "Ocean Cleanup", body: "Scoop up the trash, chain combos, climb the levels. Go on, sweep this one clean.", bg: "#c9b78f", ink: "#2b1f08" },
    { name: "Eco Village", body: "It starts as a polluted wasteland. Your points buy the trees, solar panels and water filters.", bg: "#7fe0c0", ink: "#04291f" },
    { name: "Leaderboards", body: "Points, badges and daily challenges, saved in PostgreSQL and updated live.", bg: "#ffc83d", ink: "#2e2000" },
    { name: "Open source", body: "45 contributors, all out for a walk up there, and 52 forks. I run it as project admin for GirlScript Summer of Code 2026.", bg: "#ff8a6b", ink: "#330b02" },
  ],
};

/* 7. Jelly shelf ---------------------------------------------------------- */
export type JellyItem = { name: string; body: string; stack: string; color: string; ink: string; links: LinkItem[] };
export const jelly: JellyItem[] = [
  {
    name: "NOVA",
    body: "Release testing for an in-car voice agent: 600 clips, 47 voices, 12 intents. I audited my own framework and found 12 defects in it.",
    stack: "Android, on-device speech, pytest",
    color: "#ff5d8f",
    ink: "#3a0116",
    links: [],
  },
  {
    name: "RAG voice agent",
    body: "Self-hosted, with search results re-ranked in about 20 ms. It answered 43 of 44 test questions and refused all 6 trick ones.",
    stack: "llama.cpp, Qwen, Gemma, Docker",
    color: "#ff9d3b",
    ink: "#351a00",
    links: [],
  },
  {
    name: "UniBot",
    body: "The support assistant I built for Univest, a live fintech app, from retrieval to interface.",
    stack: "LangChain, Hugging Face, PostgreSQL, Node.js",
    color: "#ffd43b",
    ink: "#2f2400",
    links: [{ label: "Code", href: "https://github.com/arzoo0511/chatbot_univest" }],
  },
  {
    name: "Founder of Founders",
    body: "Founders report once. Their funds get the filings and investor packs, built around SEBI rules.",
    stack: "Firebase, TypeScript, Kotlin",
    color: "#7ddf64",
    ink: "#0c2a03",
    links: [],
  },
  {
    name: "Volatility candlesticks",
    body: "Do candlestick patterns predict anything once you allow for volatility? Published at ICCET 2026.",
    stack: "Heikin-Ashi, random forest, scikit-learn",
    color: "#4cc9f0",
    ink: "#02293a",
    links: [],
  },
  {
    name: "Pavement forecasting",
    body: "A transformer written from scratch that predicts when a road will overheat, freeze or crack.",
    stack: "PyTorch, time series",
    color: "#8f8bff",
    ink: "#100d45",
    links: [{ label: "Code", href: "https://github.com/arzoo0511/CRRI_PROJECT" }],
  },
  {
    name: "Fake news detection",
    body: "Four classic models on the same articles, compared to find the one worth keeping.",
    stack: "NLP, SVM, naive Bayes, random forest",
    color: "#d77bff",
    ink: "#2c0542",
    links: [{ label: "Code", href: "https://github.com/arzoo0511/fake-news-detection" }],
  },
];

/* 8. Spiral of credentials ------------------------------------------------ */
export type Credential = { title: string; org: string; kind: string; href?: string };
export const credentials: Credential[] = [
  { kind: "Certification", title: "Machine Learning Engineer, Associate", org: "AWS Certified" },
  { kind: "Paper, accepted", title: "SCAATA, a self-critiquing trading agent", org: "IEEE FMLDS 2026, Japan", href: "https://www.overleaf.com/read/pdpqzkdmvfzr#bf66fe" },
  { kind: "Paper, published", title: "Volatility-adaptive candlestick patterns", org: "ICCET 2026" },
  { kind: "Hackathon", title: "26th of 500+ teams", org: "Smart India Hackathon" },
  { kind: "Mentoring", title: "Top 50 of 300+ mentors", org: "GirlScript Summer of Code 2025" },
  { kind: "Open source", title: "Project admin, EcoPlay", org: "GirlScript Summer of Code 2026" },
  { kind: "Community", title: "Open source lead, 150+ at my n8n workshop", org: "Google Developer Group" },
  { kind: "Degree", title: "B.Tech, Computer Science and AI", org: "Bennett University, 2027" },
];

/* 9. Photo tunnel (also used between the credentials on the spiral) -------- */
// Drop your own photos into public/projects/tunnel and add them here.
export const photos: { src: string; alt: string }[] = [
  { src: "/projects/tunnel/dino-day.jpg", alt: "Dino on a car dashboard by day" },
  { src: "/projects/tunnel/nomly.jpg", alt: "Nomly home page" },
  { src: "/projects/tunnel/dino-pet.jpg", alt: "Dino smiling while being petted" },
  { src: "/projects/tunnel/ecoplay.jpg", alt: "EcoPlay home page" },
  { src: "/projects/tunnel/dino-night.jpg", alt: "Dino on a car dashboard at night" },
  { src: "/projects/tunnel/redactly.jpg", alt: "Redactly home page" },
  { src: "/projects/tunnel/dino-photo.jpg", alt: "Dino counting down to a photo" },
  { src: "/projects/tunnel/scaata.jpg", alt: "SCAATA system diagram" },
];

/* 10. The end, and gravity ------------------------------------------------ */
export const finale = {
  title: "That’s everything. Now break it.",
  body: "Turn gravity on, then pick up the pieces and throw them.",
  chips: ["PyTorch", "llama.cpp", "YOLOv8", "RAG", "FastAPI", "Next.js", "TensorFlow", "Whisper", "XGBoost", "Docker", "PostgreSQL", "TypeScript", "LangChain", "FAISS", "AWS", "C++"],
  links: [
    { label: "Email me", href: socials.email },
    { label: "GitHub", href: socials.github },
    { label: "LinkedIn", href: socials.linkedin },
  ] as LinkItem[],
};
