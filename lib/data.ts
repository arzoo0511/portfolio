// ============================================================================
// ARZOO RAI — PORTFOLIO CONTENT
// Single source of truth. Edit values here; the UI reads from this file.
// PLACEHOLDER markers show where to drop your own assets (photos, demos, links).
// ============================================================================

export const profile = {
  name: "Arzoo Rai",
  first: "Arzoo",
  last: "Rai",
  title: "AI / ML Engineer",
  // Rotating roles shown in the hero
  roles: [
    "AI / ML Engineer",
    "Autonomous Systems",
    "Agentic Architectures",
    "RL & Deep Learning",
    "Applied Researcher",
  ],
  tagline:
    "I build intelligent systems that see, listen and decide: from traffic-jam assist for lane-free Indian roads to offline voice assistants and trading agents.",
  location: "Delhi, India",
  status: "Available for opportunities",
  currently: "AI Technology Intern @ Deloitte",
  avatar: "/avatar.jpg" as string | null,
  email: "arzoorai0207@gmail.com",
  phone: "+91 70109 24877",
};

export const socials = {
  github: "https://github.com/arzoo0511",
  linkedin: "https://www.linkedin.com/in/arzoo-rai/",
  codolio: "https://codolio.com/profile/arzoo0511",
  leetcode: "https://leetcode.com/u/e23cseu2419/",
  medium: "https://medium.com/@arzoorai26",
  email: "mailto:arzoorai0207@gmail.com",
};

// GitHub username used for the live contribution graph
export const github = {
  username: "arzoo0511",
};

// This portfolio's own source repo (for the "star this repo" banner)
export const repo = {
  url: "https://github.com/arzoo0511/portfolio",
  label: "Star this portfolio on GitHub",
};

export const education = {
  school: "Bennett University",
  degree: "B.Tech, Computer Science (AI Specialization)",
  window: "Aug 2023 — May 2027",
  cgpa: "8.68 / 10",
  cert: "AWS Certified Machine Learning Engineer (Associate)",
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
  companyUrl?: string;
  // domain used to fetch the company's favicon/logo — see logoUrl() below
  logoDomain?: string;
  window: string;
  location?: string;
  current?: boolean;
  summary: string;
  highlights: { title: string; body: string; stack: string[] }[];
};

// Small company logo, fetched live from Google's public favicon service —
// no local asset to maintain. Swap logoDomain for the real employer's domain.
export function logoUrl(domain: string, size: number = 128) {
  return `https://www.google.com/s2/favicons?domain=${domain}&sz=${size}`;
}

export const experience: Experience[] = [
  {
    role: "AI Technology Intern",
    company: "Deloitte",
    companyUrl: "https://www.deloitte.com",
    logoDomain: "deloitte.com",
    window: "Jun 2026 — Present",
    location: "India",
    current: true,
    summary:
      "Building voice assistants that run on the device, and a traffic-jam assist for lane-free Indian roads, in simulation.",
    highlights: [
      {
        title: "Dino",
        body: "Lead developer of an offline voice assistant for cars. I built most of its voice pipeline with no cloud APIs. Common commands skip the LLM and are understood in under 5 ms once transcribed.",
        stack: ["openWakeWord", "faster-whisper", "Piper TTS", "llama.cpp"],
      },
      {
        title: "NOVA",
        body: "Project lead of an on-device voice assistant for Android. I trained its wake-word classifier and ran a 2,880-run speech benchmark. English commands reached 98% accuracy in quiet, and the noise tests stopped a change that would have cut recall from 92% to 16%.",
        stack: ["PyTorch", "ONNX Runtime", "Android"],
      },
      {
        title: "SA-TJA",
        body: "Project lead of a traffic-jam assist for lane-free Indian roads, in simulation. I trained a trajectory-prediction model and built a safety supervisor that blocked all 104 unsafe plans injected in testing.",
        stack: ["PyTorch", "Trajectory prediction"],
      },
    ],
  },
  {
    role: "Technology Intern (fintech)",
    company: "Univest",
    companyUrl: "https://univest.in",
    logoDomain: "univest.in",
    window: "Jun 2025 — Aug 2025",
    location: "Gurgaon",
    summary:
      "Shipped UniBot, a production RAG assistant for a high-velocity fintech application, from retrieval pipeline to production scale.",
    highlights: [
      {
        title: "UniBot",
        body: "Led and built a production RAG assistant for a live fintech app: retrieval with LangChain, Hugging Face and FAISS, a PostgreSQL data layer and a Node.js interface.",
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
  featured?: boolean;
  award?: string;
  // PLACEHOLDER: drop a screenshot at public/projects/<file>.png and point this at it,
  // e.g. "/projects/scaata.png" — cards fall back to a generated cover when unset.
  image?: string;
};

export const projects: Project[] = [
  {
    name: "Dino",
    tag: "Offline In-Car Voice Assistant & Robot",
    blurb:
      "A voice assistant that runs entirely on the device, plus the 12 cm robot designed to carry it. A three-tier intent cascade answers most turns without waking the language model.",
    stack: ["openWakeWord", "faster-whisper", "Llama 3.2", "llama.cpp", "Piper TTS"],
    metrics: [
      { k: "5–126 ms", v: "per turn, fast path" },
      { k: "10.2 s", v: "average when every turn hits the LLM" },
      { k: "0", v: "cloud calls" },
    ],
    links: [{ label: "Take it apart", href: "/projects" }],
    featured: true,
    image: "/projects/dino.png",
  },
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
      { label: "Live", href: "https://hansei.streamlit.app/" },
      { label: "GitHub", href: "https://github.com/arzoo0511/SCAATA" },
      { label: "Paper", href: "https://www.overleaf.com/read/pdpqzkdmvfzr#bf66fe" },
    ],
    featured: true,
    award: "Accepted · IEEE FMLDS 2026, Japan",
    image: "/projects/scaata.png",
  },
  {
    name: "PATHS",
    tag: "Predictive AI Traffic Handling System",
    blurb:
      "A real-time CCTV pipeline for vehicle detection, traffic forecasting and violation analytics, built for chaotic urban roads.",
    stack: ["YOLOv8", "TensorFlow", "OpenCV", "Pandas", "Scikit-learn"],
    metrics: [{ k: "#26", v: "of 500+ teams · SIH" }],
    links: [
      { label: "GitHub", href: "https://github.com/arzoo0511/paths-predictive-ai-traffic-handling-systems" },
      { label: "Paper", href: "https://www.overleaf.com/read/fvzcjrhxqbqc#eb9094" },
    ],
    featured: true,
  },
  {
    name: "EcoPlay",
    tag: "Gamified Environmental Learning Platform",
    blurb:
      "Project Admin for a GirlScript Summer of Code 2026 selected platform, featuring mini-games, an Eco Village system, and SQL-backed dashboards.",
    stack: ["Python", "React", "Node.js", "SQL", "Tailwind"],
    metrics: [
      { k: "45", v: "contributors" },
      { k: "52", v: "forks" },
      { k: "7", v: "mentors" },
    ],
    links: [
      { label: "Play it", href: "https://ecoplay-gamma.vercel.app" },
      { label: "GitHub", href: "https://github.com/arzoo0511/ecoplay" },
    ],
    featured: true,
    image: "/projects/ecoplay.png",
  },
  {
    name: "Volatility-Adaptive Candlesticks",
    tag: "Pattern Recognition under Volatility Regimes",
    blurb:
      "Heikin-Ashi preprocessing adapts to volatility regimes, then a Random Forest classifier evaluates candlestick-pattern predictiveness.",
    stack: ["Python", "Heikin-Ashi", "Random Forest", "Scikit-learn"],
    links: [],
    award: "Published · ICCET 2026",
  },
  {
    name: "Nomly",
    tag: "Full-Stack Airbnb Clone",
    blurb:
      "A production-style booking platform built solo for a full-stack take-home assignment: real JWT auth with bcrypt-hashed passwords, a booking-overlap algorithm that guarantees zero double-bookings, and a full host CRUD dashboard alongside the guest-facing browse, search and book flow.",
    stack: ["Next.js", "TypeScript", "Tailwind CSS", "FastAPI", "SQLAlchemy", "SQLite", "JWT"],
    links: [
      { label: "GitHub", href: "https://github.com/arzoo0511/nomly" },
      { label: "Live", href: "https://nomly-kohl.vercel.app" },
    ],
    featured: true,
    image: "/projects/nomly.png",
  },
  {
    name: "Indic Voice PII Guard",
    tag: "Spoken PII Redaction for Indian Languages",
    blurb:
      "Catches Aadhaar, PAN, phone and OTP numbers spoken in Hindi, English or Hinglish. A library, a command-line tool and an MCP server.",
    stack: ["Python", "MCP"],
    links: [
      { label: "Try it", href: "https://huggingface.co/spaces/arzoo0511/indic-voice-pii" },
      { label: "GitHub", href: "https://github.com/arzoo0511/indic-voice-pii" },
    ],
  },
  {
    name: "Redactly",
    tag: "PII Redaction Tool",
    blurb:
      "A CLI and web tool that finds personally identifiable information in PDFs and text, then writes a redacted document with every PII value swapped for a consistent, realistic fake. Uses a hybrid regex + spaCy NER pipeline, evaluated end-to-end against a real SEBI IPO prospectus rather than synthetic data.",
    stack: ["Python", "spaCy", "NER", "Regex", "PDF Parsing"],
    links: [
      { label: "GitHub", href: "https://github.com/arzoo0511/redactly" },
      { label: "Live", href: "https://redactly-delta.vercel.app" },
    ],
    featured: true,
    image: "/projects/redactly.png",
  },
  {
    name: "Fake News Detection",
    tag: "NLP Misinformation Classifier",
    blurb:
      "An NLP pipeline that classifies news articles as real or fake, comparing Logistic Regression, SVM, Naive Bayes and Random Forest across accuracy, precision and recall to pick the strongest model.",
    stack: ["Python", "NLP", "Scikit-learn", "Logistic Regression", "SVM", "Random Forest"],
    links: [{ label: "GitHub", href: "https://github.com/arzoo0511/fake-news-detection" }],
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
    status: "published",
    year: "2026",
    href: "", // no link until there is one to the paper itself
  },
  // PATHS paper isn't submitted anywhere yet — add it back here once it's
  // actually under review/published at a venue.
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
      "What changes when a trading system can plan its own steps and adapt as the market does.",
  },
  {
    title: "From Regional to Global: Spherical Graph Neural Networks for Weather Forecasting",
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
      "Why financial forecasting is so hard: stochastic processes, chaos theory, probability distributions and market randomness.",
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
    role: "Mentor & Contributor",
    org: "GirlScript Summer of Code",
    window: "Aug — Dec 2025",
    body: "Reviewed and merged 30+ PRs and mentored 15+ contributors on a multi-modal AI project. Ranked top 50 of 300+ mentors.",
  },
];

/** The same six groups as the résumé. `used` is where the site or the résumé shows it at work. */
export const skills: { group: string; items: { name: string; used?: string }[] }[] = [
  {
    group: "LLMs and RAG",
    items: [
      { name: "RAG", used: "UniBot and Delta Motors" },
      { name: "Hybrid search", used: "Delta Motors" },
      { name: "Re-ranking", used: "Delta Motors" },
      { name: "Embeddings", used: "Dino and Delta Motors" },
      { name: "LangChain", used: "UniBot" },
      { name: "LangGraph" },
      { name: "Hugging Face", used: "UniBot" },
      { name: "AI agents", used: "Hansei" },
      { name: "Tool calling" },
      { name: "Structured output", used: "Dino" },
      { name: "MCP", used: "Indic Voice PII Guard" },
      { name: "LoRA" },
    ],
  },
  {
    group: "Model serving",
    items: [
      { name: "llama.cpp", used: "Dino and Delta Motors" },
      { name: "Ollama" },
      { name: "vLLM" },
      { name: "GGUF", used: "Delta Motors" },
      { name: "ONNX Runtime", used: "NOVA" },
      { name: "FAISS", used: "UniBot" },
      { name: "ChromaDB" },
    ],
  },
  {
    group: "Machine learning",
    items: [
      { name: "PyTorch", used: "NOVA and SA-TJA" },
      { name: "TensorFlow", used: "PATHS" },
      { name: "scikit-learn", used: "the candlestick paper" },
      { name: "XGBoost", used: "SCAATA" },
      { name: "pandas" },
      { name: "NumPy" },
      { name: "YOLOv8", used: "PATHS" },
      { name: "RT-DETR" },
      { name: "Reinforcement learning", used: "SCAATA" },
      { name: "Trajectory prediction", used: "SA-TJA" },
    ],
  },
  {
    group: "Evaluation",
    items: [
      { name: "RAG evaluation", used: "Delta Motors" },
      { name: "Hallucination testing", used: "Delta Motors" },
      { name: "PII redaction", used: "Indic Voice PII Guard and Redactly" },
      { name: "Walk-forward validation", used: "Hansei" },
      { name: "MLflow" },
      { name: "pytest" },
    ],
  },
  {
    group: "Speech",
    items: [
      { name: "faster-whisper", used: "Dino" },
      { name: "openWakeWord", used: "Dino" },
      { name: "Silero VAD" },
      { name: "Vosk" },
      { name: "Piper", used: "Dino" },
    ],
  },
  {
    group: "Engineering",
    items: [
      { name: "Python", used: "most of it" },
      { name: "SQL", used: "Nomly" },
      { name: "TypeScript", used: "Delta Motors and Nomly" },
      { name: "FastAPI", used: "Nomly" },
      { name: "PostgreSQL", used: "UniBot and EcoPlay" },
      { name: "Docker", used: "Delta Motors" },
      { name: "GitHub Actions", used: "Hansei" },
      { name: "Linux" },
      { name: "Git" },
      { name: "AWS", used: "my Machine Learning Engineer certification" },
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
