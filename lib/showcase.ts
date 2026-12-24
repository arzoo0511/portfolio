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
  lead: "A voice assistant for the car that never touches the cloud, and a 12 cm robot to carry it. The voice works. The robot is still a CAD model.",
  credit: "AI Technology Intern, Deloitte, 2026",
  facts: [
    { k: "Under 5 ms", v: "to understand a common command, once it is written down. Asking the language model takes 10.2 s on average." },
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
      body: "Each one’s distance below its own best day, backtested from 2020. At worst Hansei was down 27%, holding 39%. Holding finished slightly ahead. From 2007 it is 42% against 58%, and both make about 15% a year.",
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

/* 3b. A hundred calls ----------------------------------------------------- */
export const nova = {
  name: "NOVA",
  stack: "PyTorch, ONNX Runtime, Android",
  rooms: [
    {
      label: "Quiet room",
      heard: 98,
      unit: "of 100 English commands right",
      title: "In a quiet room, it gets them right.",
      body: "NOVA is a voice assistant for Android that runs on the phone itself. I ran 2,880 tests on its hearing: three denoiser settings, two speech engines, four levels of noise.",
    },
    {
      label: "Noisy room",
      heard: 92,
      unit: "of 100 wake words caught in noise",
      title: "Turn up the noise, and it still wakes.",
      body: "I trained the wake word it listens for. Each bar is one call in a hundred, and the dots are the ones it missed.",
    },
    {
      label: "New denoiser",
      heard: 16,
      unit: "of 100 wake words caught in noise",
      title: "Swap the denoiser, and it goes deaf.",
      body: "The swap had been proposed. My wake-word tests stopped it. Then I tested the tests, found 12 faults in the setup, and advised against release because it still woke up by mistake.",
    },
  ],
};

/* 4. Redaction ------------------------------------------------------------ */
// Every number below is made up.
export const redaction = {
  name: "Say it, and it’s gone",
  lead: "People read ID and phone numbers out loud to voice agents. Text filters look for digits, so they miss every word of it. Drag across the calls.",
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
    { title: "104", lines: ["unsafe plans thrown", "at it. None of them", "got through."] },
  ],
  beats: [
    {
      name: "PATHS",
      body: "Vehicle detection, traffic forecasting and violation analytics from CCTV. Ranked 26th of 500+ teams at Smart India Hackathon.",
      links: [{ label: "Code", href: "https://github.com/arzoo0511/paths-predictive-ai-traffic-handling-systems" }] as LinkItem[],
      count: null,
    },
    {
      name: "SA-TJA",
      body: "A traffic-jam assist for roads without lanes, in simulation. A safety supervisor checks every path before the car takes it. Planning takes 27 ms or less on a CPU, 95 times out of 100.",
      links: [{ label: "Repository", href: "https://github.com/arzoo0511/sa-tja" }] as LinkItem[],
      count: { to: 104, label: "unsafe plans blocked" },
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
    { name: "Open source", body: "I made it, and 45 people have added to it. They are all out for a walk up there. 52 forks, and I run it as project admin for GirlScript Summer of Code 2026.", bg: "#ff8a6b", ink: "#330b02" },
  ],
};

/* 6b. Two models, one road ------------------------------------------------ */
export const delta = {
  name: "Delta Motors",
  stack: "TypeScript, llama.cpp, Docker",
  beats: [
    {
      big: 49,
      unit: "questions, the same for both",
      title: "One small model, one enormous one.",
      body: "A voice agent for a demo car brand, in English, Hindi and Hinglish. The search behind it puts the right section first for 86 of 88 questions.",
    },
    {
      big: 48,
      unit: "of 49 right, both of them",
      title: "It’s a tie.",
      body: "Gemma 4 E4B, running offline, gets 48 of 49. So does a 120B model in the cloud. One miss each.",
    },
    {
      big: 6,
      unit: "of 6 trick questions spotted",
      title: "Then six trick questions.",
      body: "Each one is there to tempt it into making something up. It never does.",
    },
  ],
};

/* 7. Jelly shelf ---------------------------------------------------------- */
export type JellyItem = { name: string; body: string; stack: string; color: string; ink: string; links: LinkItem[] };
export const jelly: JellyItem[] = [
  {
    name: "UniBot",
    body: "I led and built UniBot, the retrieval assistant inside Univest’s live fintech app.",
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
/** What sits next to each credential: a picture of the work, or its number drawn as dots. */
export type Proof =
  | { photo: string }
  | { big: string; note: string }
  | { dots: [across: number, down: number]; lit: number; only?: boolean; note: string }
  | { candles: true; note: string };
export type Credential = { title: string; org: string; kind: string; back: string; proof: Proof; href?: string };
export const credentials: Credential[] = [
  { kind: "Certification", title: "Machine Learning Engineer, Associate", org: "AWS Certified", back: "AWS", proof: { big: "Apr 2026", note: "Passed" } },
  {
    kind: "Paper, accepted",
    title: "SCAATA, a self-critiquing trading agent",
    org: "IEEE FMLDS 2026, Japan",
    back: "IEEE",
    proof: { photo: "/projects/tunnel/scaata.jpg" },
    href: "https://www.overleaf.com/read/pdpqzkdmvfzr#bf66fe",
  },
  { kind: "Paper, published", title: "Volatility-adaptive candlestick patterns", org: "ICCET 2026", back: "ICCET", proof: { candles: true, note: "Bands that widen when the market does" } },
  { kind: "Hackathon", title: "26th of 500+ teams, with PATHS", org: "Smart India Hackathon", back: "26th", proof: { dots: [25, 20], lit: 26, only: true, note: "500 teams. We’re the yellow one." } },
  { kind: "Coursework", title: "Four certifications, one of them Elite", org: "NPTEL", back: "NPTEL", proof: { dots: [99, 85], lit: 421, note: "8,415 people. Top 5% in yellow." } },
  { kind: "Mentoring", title: "Top 50 of 300+ mentors", org: "GirlScript Summer of Code 2025", back: "Top 50", proof: { dots: [25, 12], lit: 50, note: "300 mentors, top 50 in yellow" } },
  { kind: "Open source", title: "Made and maintains EcoPlay", org: "Project admin, GirlScript Summer of Code 2026", back: "EcoPlay", proof: { photo: "/projects/tunnel/ecoplay.jpg" } },
  { kind: "Community", title: "Ran an n8n workshop for 150+ people", org: "Open Source Lead, Google Developer Group", back: "150+", proof: { dots: [15, 10], lit: 150, note: "150 people, one workshop" } },
  { kind: "Degree", title: "B.Tech, Computer Science and AI", org: "Bennett University", back: "B.Tech", proof: { big: "May 2027", note: "Graduating" } },
];

/* 9. The tunnel: results first, then the pictures ------------------------- */
export type Result = { big: string; small: string; color: string; ink: string };
export const results: Result[] = [
  { big: "3,000+", small: "tests on Dino", color: "#8fd0ee", ink: "#0b2433" },
  { big: "1%", small: "leaked by Indic Voice PII Guard, on 1,639 synthetic cases", color: "#ffe45c", ink: "#0b0b0c" },
  { big: "92% to 16%", small: "what a new denoiser did to NOVA, before I stopped it", color: "#ff9fbd", ink: "#3a0116" },
  { big: "104 of 104", small: "unsafe plans blocked by SA-TJA", color: "#ffb067", ink: "#2a1450" },
  { big: "48 of 49", small: "Delta Motors, running offline", color: "#d8f34e", ink: "#16240a" },
  { big: "26th", small: "of 500+ teams, with PATHS", color: "#ff7a45", ink: "#2a1450" },
  { big: "−27%", small: "Hansei’s worst fall since 2020. Holding fell 39%", color: "#eee7dd", ink: "#0f4049" },
  { big: "Under 5 ms", small: "for Dino to understand a command, once transcribed", color: "#8fd0ee", ink: "#0b2433" },
  { big: "588,000", small: "samples tested for SA-TJA. The simpler model won", color: "#ffb067", ink: "#2a1450" },
  { big: "86 of 88", small: "right section first, Delta Motors", color: "#d8f34e", ink: "#16240a" },
  { big: "12", small: "faults found in NOVA’s own tests", color: "#ff9fbd", ink: "#3a0116" },
  { big: "45", small: "people building EcoPlay", color: "#7fe0c0", ink: "#04291f" },
  { big: "27 ms", small: "or less for SA-TJA to plan, 95 times in 100", color: "#ffb067", ink: "#2a1450" },
  { big: "2,880", small: "speech tests run on NOVA", color: "#ff9fbd", ink: "#3a0116" },
];
// Drop your own photos into public/projects/tunnel and add them here.
export const photos: { src: string; alt: string }[] = [
  { src: "/projects/tunnel/dino-day.jpg", alt: "Dino on a car dashboard by day" },
  { src: "/projects/tunnel/nomly.jpg", alt: "Nomly home page" },
  { src: "/projects/tunnel/dino-pet.jpg", alt: "Dino smiling while being petted" },
  { src: "/projects/tunnel/ecoplay.jpg", alt: "EcoPlay home page" },
  { src: "/projects/tunnel/dino-night.jpg", alt: "Dino on a car dashboard at night" },
  { src: "/projects/tunnel/redactly.jpg", alt: "Redactly home page" },
  { src: "/projects/tunnel/scaata.jpg", alt: "SCAATA system diagram" },
];

/* 10. The end, and gravity ------------------------------------------------ */
export const finale = {
  title: "That’s everything. Now break it.",
  body: "Turn gravity on, then pick up the pieces and throw them.",
  chips: ["PyTorch", "llama.cpp", "YOLOv8", "RAG", "FastAPI", "Next.js", "TensorFlow", "Whisper", "XGBoost", "Docker", "PostgreSQL", "TypeScript", "LangChain", "FAISS", "AWS", "ONNX Runtime"],
  links: [
    { label: "Email me", href: socials.email },
    { label: "GitHub", href: socials.github },
    { label: "LinkedIn", href: socials.linkedin },
  ] as LinkItem[],
};
