# Arzoo Rai — Neural Interface Portfolio

A cinematic, animation-heavy portfolio built with **Next.js 16 + Tailwind v4 + Framer Motion**, featuring:

- **Liquid aurora background** — hand-written WebGL fragment shader (domain-warped fractal noise) that flows like liquid marble and warms toward your cursor
- **Neural constellation** — a canvas particle graph that links nodes and leans toward the pointer
- **Terminal boot preloader** (once per session, click to skip)
- **Custom magnetic cursor** with contextual labels (desktop only)
- **Kinetic hero type**, decode/scramble headings, count-up stats, holographic tilt cards, scroll-driven timeline spine, orbital skills map, infinite marquee
- The original **Mind Palace** experience preserved at [`/mind-palace`](http://localhost:3000/mind-palace) (linked from the footer)

## Running locally

> ⚠️ **Node on this machine:** the `node`/`npm` on PATH is an ancient v6 from Brackets and will fail.
> Use a modern Node (≥ 18). A working v22 binary exists at
> `C:\Users\ICG\AppData\Local\ms-playwright-go\1.50.1\node.exe`.
> Best fix: install Node LTS from https://nodejs.org and remove `C:\Program Files (x86)\Brackets` from PATH.

```powershell
# with a proper Node install:
npm run dev

# or, using the existing Playwright-bundled Node directly:
& "C:\Users\ICG\AppData\Local\ms-playwright-go\1.50.1\node.exe" node_modules\next\dist\bin\next dev
```

Then open http://localhost:3000.

`?still=1` on any URL freezes all animation (useful for screenshots).

## Editing content

All text/data lives in **`components/neo/data.ts`** — profile, roles, experience, projects, publications, blog posts, skills, stats. Edit that one file; the UI updates everywhere.

### Placeholders to fill in

- **Headshot** — drop a square photo at `public/avatar.jpg`, then set `profile.avatar = "/avatar.jpg"` in `components/neo/data.ts`
- **SCAAT / PATHS repo links** — currently point at your GitHub profile; swap in the real repo URLs in `projects[]`
- **Résumé link** — `profile.resumeUrl` (currently your Drive link)

## Structure

```
app/
  page.tsx            → the neural interface (main site)
  mind-palace/        → the original Mind Palace, kept as an easter egg
components/neo/
  data.ts             → ALL content (single source of truth)
  LiquidBackground    → WebGL shader background
  NeuralField         → particle constellation
  CustomCursor, Preloader, ScrollProgress, NavbarNeo
  ui/                 → Reveal, TiltCard, Magnetic, Counter, ScrambleText, Marquee, SectionHeading
  sections/           → Hero, About, Experience, Projects, Research, Arsenal, Leadership, Connect, Footer
```

## Deploy

Builds fully static — deploys anywhere (Vercel recommended): `next build` then push to Vercel.
