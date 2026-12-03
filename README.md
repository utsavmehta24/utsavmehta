# Utsav Mehta portfolio

Utsav Mehta — Analyst at dentsu, building toward AI, data engineering and MLOps.
Live site: https://utsavmehta24.github.io/utsavmehta/

## What's inside

An interactive portfolio structured as a continuous 3D data pipeline world across four scroll-driven stages:

- **Ingest**: Education and foundational background.
- **Transform**: Domain-clustered skills constellation.
- **Model**: Projects rendered as a 3D force-directed graph.
- **Serve**: Career timeline and contact details.

Key capabilities:

- Hero name sampled into GPU particles (`src/scene/hero/Hero.tsx`) that scatter from cursor or touch input and dissolve into curl-noise streams on scroll.
- GPU particle streams passing through a validation plane with a quarantine eddy and scroll-velocity backpressure (`src/scene/pipeline/`).
- Upstream lineage pulse lighting the path from project nodes in Model to the skill stars in Transform (`src/scene/projects/`, `src/scene/skills/`).
- "Ask my AI" chat dock (`src/ui/chat/ChatDock.tsx`) that answers from site content using an in-browser keyword matcher (`src/ai/localMatch.ts`) and can fly the camera to matching projects.
- Recruiter mode (`?mode=recruiter`) serving a fast 2D layout without mounting WebGL, alongside reduced-motion support, keyboard navigation, and semantic HTML behind the canvas.

Stack: Vite, React 19, TypeScript, three, `@react-three/fiber` 9, `@react-three/drei` 10, `@react-three/postprocessing`, `d3-force-3d`, GSAP ScrollTrigger, Lenis, Zustand 5, Motion, Tailwind CSS 4, and custom GLSL.

## Edit the content

All portfolio copy, education, skills, projects, timeline entries, certifications, and links live in `src/data/profile.ts`. The AI knowledge chunks in `src/ai/knowledge.ts` are derived from `src/data/profile.ts` at load time.

Search `src/data/profile.ts` for `[TODO: confirm]` (`TODO_CONFIRM`) to find unverified entries that need confirmation before publishing.

### Add a project

Add a `Project` object to `PROJECTS` in `src/data/profile.ts`. Required fields:

- `id`: Stable string identifier used by the 3D graph, AI `focusNodeIds`, and URLs.
- `title`: Project title.
- `tagline`: One-line summary shown under the title.
- `domain`: `'ml' | 'data' | 'analytics' | 'devops' | 'fullstack'` (sets node color along the sodium-mineral-cryo ramp).
- `featured`: `boolean` (prioritized in Recruiter mode and sized larger in the graph).
- `problem`: Short problem statement.
- `built`: `string[]` describing what was built.
- `impact`: `string[]` summarizing outcomes.
- `metrics`: Array of `{ label, value }` pairs.
- `stack`: `string[]` of technology labels.
- `skillIds`: `string[]` referencing ids in `SKILLS` (drives the upstream lineage pulse).
- `related`: `string[]` referencing other project ids in `PROJECTS` for graph edges.
- `source`: Where the facts came from.

Optional fields: `github`, `demo`, and `image`.

## Setup

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

The chat works entirely in the browser and does not require an API key or serverless function.

## Scripts

| Script | Command | Purpose |
|---|---|---|
| `dev` | `vite` | Start the local Vite development server |
| `build` | `tsc --noEmit && vite build` | Typecheck the app and build into `dist/` |
| `preview` | `vite preview` | Preview the production build locally |
| `lint` | `eslint .` | Run ESLint across the repository |
| `test` | `vitest run` | Run Vitest unit tests |
| `format` | `prettier --write .` | Format files with Prettier |
| `check` | `tsc --noEmit && eslint . && prettier --check .` | Run TypeScript, ESLint, and Prettier checks |
| `build:ghpages` | `tsc --noEmit && vite build --mode gh-pages` | Build static assets with `/utsavmehta/` base path |

## Build configuration

`vite.config.ts` uses `base: '/utsavmehta/'` for `npm run build:ghpages` so asset URLs work on GitHub Pages.

## Architecture

```text
index.html                 HTML entry point, SEO metadata, fonts, and Person JSON-LD
vite.config.ts             Vite config with GitHub Pages base switch and vendor chunking
public/                    Static assets (favicon.svg, robots.txt, sitemap.xml)
src/
  main.tsx                 React root entry point
  App.tsx                  Lazy 3D canvas loader, URL param overrides, and layout shell
  data/
    profile.ts             Typed single source of truth for all portfolio content
  ai/
    knowledge.ts           RAG chunks built from profile.ts
    localMatch.ts          Offline keyword matcher fallback
    useAsk.ts              React hook for the local keyword matcher
  state/
    store.ts               Zustand store for progress, stage, quality, mode, and focus targets
  lib/
    quality.ts             Device tier detection and reduced-motion helper
    scroll.ts              Lenis smooth scroll + GSAP ScrollTrigger sync
    webgl.ts               WebGL context availability check
  scene/
    world.ts               Stage anchors, scroll ranges, and Catmull-Rom pipeline spline
    Experience.tsx         Root React Three Fiber Canvas, DPR scaling, and PerformanceMonitor
    CameraRig.tsx          Damped spline camera rig and project/AI focus transitions
    Effects.tsx            Bloom and Vignette postprocessing (high tier only)
    hero/                  GPU particle hero name (Hero.tsx)
    pipeline/              GPU particle streams, validation plane, and quarantine eddy (Pipeline.tsx)
    skills/                Domain-clustered skills constellation (Constellation.tsx)
    projects/              Force-directed 3D project graph and lineage pulse (ProjectsGraph.tsx)
    timeline/              Career timeline track and highlight flare (Timeline.tsx)
    contact/               Contact stage particles and pulse (Contact.tsx)
  shaders/                 Custom GLSL vertex and fragment shaders
  ui/                      DOM sections, header, progress rail, project panel, chat dock, recruiter mode
scripts/
  qa.mjs                   Playwright QA script (screenshots, FPS, axe-core a11y)
docs/
  deploy.md                Deployment and verification guide
```

`.github/workflows/pages.yml` builds and deploys to GitHub Pages when changes are pushed to `main`.

## Performance tiers

Rendering scales across three quality tiers (`high`, `medium`, `low`) detected by `detectQuality()` in `src/lib/quality.ts` using WebGL renderer info (software renderers default to `low`), CPU core count, device memory, pointer coarseness, and viewport size.

- `src/scene/Experience.tsx` caps DPR (`[1, 2]` on `high`, `[1, 1.5]` on `medium`, `1` on `low`) and wires `@react-three/drei` `PerformanceMonitor` + `AdaptiveDpr` to step down quality if frame rate drops.
- Postprocessing (`Bloom` and `Vignette` in `src/scene/Effects.tsx`) runs on `high` tier only.
- On `low` tier in immersive mode, `ModeBanner.tsx` politely suggests switching to Recruiter mode without forcing it.

URL overrides for testing and direct linking:

- `?quality=high`, `?quality=medium`, or `?quality=low` overrides automatic tier detection.
- `?mode=recruiter` or `?mode=immersive` sets the initial mode before first render (`src/ui/recruiter/mode.ts`), preventing WebGL from mounting in Recruiter mode.

## Accessibility

- **Recruiter mode**: Renders a 2D semantic layout (`src/ui/recruiter/RecruiterView.tsx`) without mounting the 3D scene.
- **Reduced motion**: Honors `prefers-reduced-motion: reduce` to disable smooth-scroll interpolation, freeze Archivo variable width (`--wdth` at `100`), slow 3D motion, and cut camera transitions instead of flying.
- **Keyboard and focus**: Provides a skip-to-content link, keyboard-reachable stage rail and project controls, and moves focus to the main heading (`#recruiter-heading` or `#hero-heading`) when switching modes.
- **Semantic DOM**: Mirrors all content in `<main id="content">` while marking the `<Canvas>` container `aria-hidden="true"`.

## QA

Run the Playwright QA script against a running server (for example `npm run preview`):

```bash
node scripts/qa.mjs --url http://localhost:4173 --out docs/qa/local --fps --a11y
```

Supported CLI flags:

- `--url <target-url>` (required): Target URL to audit.
- `--out <dir>` (required): Output directory for screenshots and `report.json`.
- `--progress <0,0.15,...>`: Comma-separated scroll stops in `[0, 1]` (default `0,0.15,0.35,0.6,0.8,1`).
- `--fps`: Measure desktop FPS during a 4-second auto-scroll.
- `--a11y`: Run `axe-core` (if installed in `node_modules/axe-core/axe.min.js`) and record 40-step Tab order.
- `--reduced-motion`: Emulate `prefers-reduced-motion: reduce`.

The script captures desktop (`1440x900`) and mobile (`390x844`) viewports and logs console/page errors and failed requests.

## Deploy

The site is static and can be hosted on GitHub Pages or Vercel. The chat uses its local keyword matcher on either host. Pushing to `main` automatically builds and deploys the site to GitHub Pages. See [docs/deploy.md](docs/deploy.md) for setup steps and the pre-deploy checklist.

