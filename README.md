# Utsav Mehta — Portfolio Website

A personal portfolio website for Utsav Mehta, built with React, TypeScript, and Vite.

The site highlights skills, experience, projects, and a downloadable resume with an interactive modern UI.

## Live Demo
- https://utsavmehta24.github.io/utsavmehta/

## Features
- Responsive portfolio layout with hero, skills, experience, projects, and contact sections
- Smooth scroll navigation and custom cursor effects
- Animated counters, section reveal transitions, and motion interactions
- Chat assistant for quick site guidance
- Sound toggle support and polished visual styling
- Resume download via `UtsavMehta_Resume.pdf`

## Tech Stack
- React
- TypeScript
- Vite
- Framer Motion
- GSAP
- Lenis
- Lucide React
- Canvas Confetti

## Project Structure
- `src/`
  - `App.tsx` — main app wrapper
  - `main.tsx` — entry point
  - `components/` — reusable UI components
  - `sections/` — page section components
  - `ui/` — animation and interaction components
  - `data/` — portfolio content and metadata
  - `hooks/` — custom React hooks
  - `lib/` — utility functions
- `public/`
  - `UtsavMehta_Resume.pdf` — downloadable resume
  - `avatar.jpg`, `favicon.svg`

## Setup

### Requirements
- Node.js 18+ 
- npm

### Install dependencies
```bash
npm install
```

### Run locally
```bash
npm run dev
```

### Build for production
```bash
npm run build
```

### Preview production build
```bash
npm run preview
```

### Deploy to GitHub Pages
```bash
npm run deploy
```

## Notes
- The app is configured with `base: "/utsavmehta/"` in `vite.config.ts` for GitHub Pages deployment.
- Resume download links now point to `UtsavMehta_Resume.pdf` in the `public/` folder.
- `tsconfig.json` includes `ignoreDeprecations: "6.0"` to suppress the TypeScript 7.0 `baseUrl` warning.

## Contact
- Email: utsavmehta24072003@gmail.com
- LinkedIn: https://www.linkedin.com/in/utsav-mehta-462653258/
- GitHub: https://github.com/utsavmehta24

---

Thank you for visiting this portfolio repository.