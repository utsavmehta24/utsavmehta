# Deployment guide

The site is a static Vite app. Its portfolio chat runs in the browser, so no API keys or serverless functions are required.

## GitHub Pages

1. In the repository settings, open **Pages** and set the build and deployment source to **GitHub Actions**.
2. Push changes to `main`. `.github/workflows/pages.yml` builds the site with the `/utsavmehta/` base path and deploys it automatically.
3. The site URL is `https://utsavmehta24.github.io/utsavmehta/`.

## Vercel

1. Import the GitHub repository in Vercel.
2. Set the framework preset to **Vite**.
3. Confirm the build command is `npm run build` and the output directory is `dist`.
4. Deploy. No environment variables are required.

## Custom domain

If you configure a custom domain, update the canonical and social URLs in `index.html`, plus the sitemap and robots URLs in:

- `index.html` (`canonical`, `og:url`, `og:image`, `twitter:image`, and JSON-LD `url`)
- `public/sitemap.xml`
- `public/robots.txt`

Commit and redeploy so search engines and social previews point to the live domain.

## Pre-deploy checklist

- [ ] Resolve every `[TODO: confirm]` entry in `src/data/profile.ts`.
- [ ] Run `npm run check` (`tsc --noEmit && eslint . && prettier --check .`).
- [ ] Run `npm test` (`vitest run`).
- [ ] Run `npm run build` (`tsc --noEmit && vite build`).
- [ ] Start a preview server (`npm run preview`) and run `node scripts/qa.mjs --url http://localhost:4173 --out docs/qa/predeploy --fps --a11y`, then inspect desktop/mobile screenshots and `report.json`.
- [ ] Verify the Open Graph preview image exists and renders cleanly at `public/og-image.png`.
