// ============================================================================
// ARZOO RAI — PORTFOLIO CONTENT
// Single source of truth. Edit values here; the UI reads from this file.
// PLACEHOLDER markers show where to drop your own assets (photos, demos, links).
// ============================================================================

export const profile = {
  name: "Arzoo Rai",
  first: "ARZOO",
  last: "RAI",
  // Rotating roles shown in the hero
  roles: [
    "AI / ML Engineer",
    "Autonomous Systems",
    "Agentic Architectures",
    "RL & deep learning AI",
    "Applied Researcher",
  ],
  tagline:
    "I build intelligent systems that see, listen and decide ,from BEV perception for self-driving to fully offline in-cabin voice assistants and self-critiquing trading agents.",
  location: "Delhi, India",
  status: "Available for opportunities",
  // PLACEHOLDER: drop a square headshot at /public/avatar.jpg and set this to "/avatar.jpg"
  avatar: null as string | null,
  email: "arzoorai26@gmail.com",
  phone: "+91 70109 24877",
  // PLACEHOLDER: swap for your hosted resume if you like; this is your current Drive link
  resumeUrl:
    "https://drive.google.com/file/d/1Eha-ilrtOC7ZUtgOe7txIuATQn42wwrl/view?usp=sharing",
};

export const socials = {
  github: "https://github.com/arzoo0511",
  linkedin: "https://www.linkedin.com/in/arzoo-rai/",
  codolio: "https://codolio.com/profile/arzoo0511",
  leetcode: "https://leetcode.com/u/e23cseu2419/",
  medium: "https://medium.com/@arzoorai26",
  email: "mailto:arzoorai26@gmail.com",
};

export const education = {
  school: "Bennett University",
  degree: "B.Tech, Computer Science — AI Specialization",
  window: "Aug 2023 — May 2027",
  cgpa: "8.68 / 10",
  cert: "AWS Certified Machine Learning Engineer — Associate",
};

// Big animated numbers — the "signal" band
export const stats = [
  { value: 46, suffix: "%", label: "Initial policy loss cut", sub: "RecurrentPPO warm-start vs cold baseline" },
  { value: 245, suffix: "K", label: "Expert samples curated", sub: "LLM-normalised from 79 algo strategies" },
  { value: 26, prefix: "#", label: "of 500+ teams", sub: "Smart India Hackathon" },
  { value: 150, suffix: "+", label: "Workshop participants", sub: "n8n automation, led solo" },
  { value: 30, suffix: "+", label: "Pull requests merged", sub: "as GSSoC mentor" },
  { value: 50, prefix: "TOP ", label: "of 300+ mentors", sub: "GirlScript Summer of Code" },
];

export type Experience = {
  role: string;
  company: string;
  window: string;
  location?: string;
  current?: boolean;
  summary: string;
  highlights: { title: string; body: string; stack: string[] }[];
};

export const experience: Experience[] = [
  {
    role: "AI Technology Intern",
    company: "Deloitte",
    window: "Jun 2026 — Present",
    location: "India",
    current: true,
    summary:
      "Building a scalable autonomous-driving stack adapted to unstructured, laneless Indian traffic — inside an Agile pod alongside senior engineers.",
    highlights: [
      {
        title: "BEV Perception & Object Detection",
        body: "Developing bird's-eye-view perception and detection modules for a self-driving stack tuned to chaotic, laneless Indian roads. Validated end-to-end in CARLA simulation.",
        stack: ["PyTorch", "BEVFormer", "YOLOv8", "CARLA"],
      },
      {
        title: "Dino — Offline In-Vehicle Voice Assistant",
        body: "Built a fully offline cabin-control assistant: openWakeWord detection → faster-whisper ASR → Gemma intent classification → Piper TTS, running entirely on-device via llama.cpp on an NVIDIA Jetson Orin Nano Super. Zero cloud dependency.",
        stack: ["openWakeWord", "faster-whisper", "Gemma", "Piper TTS", "llama.cpp", "Jetson Orin"],
      },
      {
        title: "NOVA — Successor In-Cabin Assistant",
        body: "Extending the stack as NOVA, a next-gen in-cabin assistant handling in-car support queries.",
        stack: ["LLMs", "On-device"],
      },
    ],
  },
  {
    role: "AI Engineering Intern",
    company: "Univest",
    window: "Jun 2025 — Aug 2025",
    location: "Gurgaon",
    summary:
      "Shipped UniBot, a production RAG assistant for a high-velocity fintech application — from retrieval pipeline to production scale.",
    highlights: [
      {
        title: "UniBot — Production RAG Assistant",
        body: "Built the LangChain + Hugging Face retrieval pipeline, the PostgreSQL data layer, and the Node.js interface — improving response reliability and scaling the system to production.",
        stack: ["LangChain", "Hugging Face", "PostgreSQL", "Node.js", "FAISS", "RAG"],
      },
    ],
  },
];

export type Project = {
  name: string;
  tag: string;
  blurb: string;
  stack: string[];
  metrics?: { k: string; v: string }[];
  links: { label: string; href: string }[];
  accent: "gold" | "violet" | "cyan" | "magenta";
  featured?: boolean;
  award?: string;
};

export const projects: Project[] = [
  {
    name: "SCAATA",
    tag: "Self-Critiquing Autonomous Algorithmic Trading Agent",
    blurb:
      "An end-to-end reinforcement-learning trading pipeline across 6 equities. LLMs scraped and normalised 79 algorithmic strategies into a 245,000-sample expert dataset, then a RecurrentPPO agent was warm-started via imitation learning.",
    stack: ["Python", "RAG", "FAISS", "XGBoost", "RecurrentPPO", "NumPy", "Pandas"],
    metrics: [
      { k: "46%", v: "initial policy loss cut vs cold-start" },
      { k: "245K", v: "expert samples" },
      { k: "6", v: "equities" },
    ],
    links: [
      // PLACEHOLDER: point these at your real repo + paper when public
      { label: "GitHub", href: socials.github },
      { label: "Paper", href: "https://www.overleaf.com/read/pdpqzkdmvfzr#bf66fe" },
    ],
    accent: "gold",
    featured: true,
    award: "Accepted — IEEE FMLDS 2026, Japan",
  },
  {
    name: "PATHS",
    tag: "Predictive AI Traffic Handling System",
    blurb:
      "A real-time CCTV pipeline for vehicle detection, traffic forecasting and violation analytics ,built for chaotic urban roads.",
    stack: ["YOLOv8", "TensorFlow", "OpenCV", "Pandas", "Scikit-learn"],
    metrics: [{ k: "#26", v: "of 500+ teams · SIH" }],
    links: [
      { label: "GitHub", href: socials.github },
      { label: "Paper", href: "https://www.overleaf.com/read/fvzcjrhxqbqc#eb9094" },
    ],
    accent: "cyan",
  },
  {
    name: "EcoPlay",
    tag: "Gamified Environmental Learning Platform",
    blurb:
      "Project Admin for a GirlScript Summer of Code 2026 selected platform — mini-games, an Eco Village system, and SQL-backed dashboards.",
    stack: ["Python", "React", "Node.js", "SQL", "Tailwind"],
    metrics: [
      { k: "29", v: "contributors" },
      { k: "56", v: "forks" },
      { k: "7", v: "mentors" },
    ],
    links: [{ label: "GitHub", href: "https://github.com/arzoo0511/ecoplay.git" }],
    accent: "violet",
  },
  {
    name: "Volatility-Adaptive Candlesticks",
    tag: "Pattern Recognition under Volatility Regimes",
    blurb:
      "Heikin-Ashi preprocessing adapts to volatility regimes, then a Random Forest classifier evaluates candlestick-pattern predictiveness.",
    stack: ["Python", "Heikin-Ashi", "Random Forest", "Scikit-learn"],
    links: [{ label: "Paper", href: socials.github }],
    accent: "magenta",
    award: "Under review — ICCET 2026",
  },
];

export type Publication = {
  title: string;
  venue: string;
  status: "accepted" | "review" | "published";
  year: string;
  href: string;
};

export const publications: Publication[] = [
  {
    title: "SCAATA: A Self-Critiquing Autonomous Algorithmic Trading Agent",
    venue: "IEEE FMLDS 2026 · Japan",
    status: "accepted",
    year: "2026",
    href: "https://www.overleaf.com/read/pdpqzkdmvfzr#bf66fe",
  },
  {
    title: "Volatility-Adaptive Candlestick Pattern Recognition",
    venue: "ICCET 2026",
    status: "review",
    year: "2026",
    href: socials.github,
  },
  {
    title: "PATHS: Predictive AI Traffic Handling System",
    venue: "International Conference on AI & Infrastructure",
    status: "published",
    year: "2025",
    href: "https://www.overleaf.com/read/fvzcjrhxqbqc#eb9094",
  },
];

export type BlogPost = {
  title: string;
  date: string;
  readTime: string;
  category: string;
  href: string;
  excerpt: string;
};

export const blog: BlogPost[] = [
  {
    title: "Agentic AI for Autonomous Algorithmic Trading Systems",
    date: "Mar 2026",
    readTime: "5 min",
    category: "Agents",
    href: "https://medium.com/@arzoorai26/agentic-ai-for-autonomous-algorithmic-trading-systems-46e9c3231496",
    excerpt:
      "The start of a research journey into how agentic architectures make trading systems smarter, more adaptive and more autonomous.",
  },
  {
    title:
      "From Regional to Global: Spherical Graph Neural Networks for Weather Forecasting",
    date: "Feb 2026",
    readTime: "8 min",
    category: "Deep Dive",
    href: "https://medium.com/@arzoorai26/from-regional-to-global-enabling-spherical-graph-neural-networks-for-weather-forecasting-c3c02a6f69cd",
    excerpt:
      "A system-oriented approach to global forecasting: spherical graph representations, geometry-aware features and boundary-free autoregressive modeling.",
  },
  {
    title: "The Mathematics Behind Market Prediction",
    date: "Apr 2026",
    readTime: "6 min",
    category: "Analysis",
    href: "https://medium.com/@arzoorai26",
    excerpt:
      "Why financial forecasting is so hard — stochastic processes, chaos theory, probability distributions and market randomness.",
  },
];

export const leadership = [
  {
    role: "Open Source Lead",
    org: "Google Developer Group",
    window: "May 2025 — May 2026",
    body: "Contributed to 7+ open-source projects and led an n8n automation workshop for 150+ participants.",
  },
  {
    role: "Mentor",
    org: "GirlScript Summer of Code",
    window: "Aug — Dec 2025",
    body: "Reviewed and merged 30+ PRs and mentored 15+ contributors on a multi-modal AI project. Ranked top 50 of 300+ mentors.",
  },
];

export const skills: { group: string; accent: Project["accent"]; items: string[] }[] = [
  {
    group: "Languages",
    accent: "cyan",
    items: ["Python", "Java", "C++", "JavaScript", "TypeScript", "SQL"],
  },
  {
    group: "ML / AI",
    accent: "gold",
    items: [
      "PyTorch",
      "TensorFlow",
      "Scikit-learn",
      "Hugging Face",
      "LangChain",
      "LLMs",
      "RAG",
      "Reinforcement Learning",
      "FAISS",
      "Chroma",
      "NumPy",
      "Pandas",
      "OpenCV",
    ],
  },
  {
    group: "Backend & Data",
    accent: "violet",
    items: ["FastAPI", "Flask", "Node.js", "React.js", "PostgreSQL", "MySQL", "SQLite"],
  },
  {
    group: "Tooling",
    accent: "magenta",
    items: [
      "Git",
      "Docker",
      "Ollama",
      "llama.cpp",
      "Selenium",
      "Postman",
      "pytest",
      "GitHub Copilot",
      "Claude Code",
    ],
  },
];

// Words for the infinite marquee strip
export const marquee = [
  "PyTorch",
  "BEVFormer",
  "YOLOv8",
  "Reinforcement Learning",
  "RAG",
  "LangChain",
  "llama.cpp",
  "Jetson Orin",
  "faster-whisper",
  "FAISS",
  "CARLA",
  "Agentic AI",
  "On-Device",
  "Piper TTS",
  "XGBoost",
];

// Accent hex map — kept in sync with globals.css
export const ACCENT: Record<Project["accent"], string> = {
  gold: "#e8c88a",
  violet: "#a78bfa",
  cyan: "#4fe0e6",
  magenta: "#f472b6",
};
