# Arzoo Rai — Portfolio

A clean, resume-style portfolio built with **Next.js 16 + Tailwind v4**, in a light baby-blue/pastel theme. Structure is inspired by [manixh.vercel.app](https://manixh.vercel.app/): a home page plus separate `/projects` and `/resume` routes.

- **Home** — hero, skills, work experience (with a live GitHub contribution graph), featured projects, publications, leadership, blog, and a connect/footer section
- **`/projects`** — the full project list
- **`/resume`** — an embedded live preview of the actual resume PDF, plus the same content rendered as skimmable text
- A thin top banner links to this repo ("star this portfolio")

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

## Editing content

All text/data lives in **`lib/data.ts`** — profile, roles, socials, education, experience, projects, publications, blog posts, leadership, skills. Edit that one file; the UI updates everywhere (home, `/projects`, `/resume`).

### Placeholders to check

- **Headshot** — `public/avatar.jpg`, referenced via `profile.avatar` in `lib/data.ts`
- **Résumé link** — `profile.resumeUrl` (Google Drive link; the `/resume` page embeds a live preview of it and links "Download PDF" to it)
- **GitHub contribution graph** — pulled live for `github.username` in `lib/data.ts` (no API key needed)
- **"Star this repo" banner** — points at `repo.url` in `lib/data.ts`; only makes sense while that repo is public

## Structure

```
app/
  layout.tsx        → global shell: fonts, StarBanner, Navbar
  page.tsx           → home page (Hero → Skills → Experience → Projects → Publications → Leadership → Blog → Connect → Footer)
  projects/page.tsx → full project list
  resume/page.tsx    → embedded resume PDF + text resume
lib/
  data.ts            → ALL content (single source of truth)
components/
  Navbar, StarBanner, Hero, Skills, Experience, ContributionGraph,
  ProjectCard, Projects, Publications, Leadership, Blog, Connect,
  Footer, SectionHeading
```

Design tokens (colors, fonts) live in `app/globals.css` under `@theme` — a light background with a single baby-blue accent, dashed-border cards, and pill-shaped tags.

## Deploy

Builds fully static — deploys anywhere (Vercel recommended): `next build` then push to Vercel.

## Note

`mind_palace/` is a standalone, unrelated side project (separate Vite app) that used to be linked at `/mind-palace`. That route was removed as part of the rebuild; the folder is no longer referenced by the Next.js app but was left untouched in the repo.
