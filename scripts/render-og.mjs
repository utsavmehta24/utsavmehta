// Renders public/og-image.svg (1200x630) and public/favicon.svg (180x180 apple-touch-icon) to PNG
// with Playwright, using the Archivo and IBM Plex fonts from Google Fonts.
// Usage: node scripts/render-og.mjs
import { chromium } from 'playwright';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { findChromium } from './find-chromium.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

const FONT_LINK =
  'https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,100..900&family=IBM+Plex+Sans:wght@400;500;600&display=block';

function page(svgMarkup, { width, height, fit }) {
  const sized = fit
    ? svgMarkup.replace(/<svg([^>]*)>/, (_m, attrs) => {
        const cleaned = attrs.replace(/\s(width|height)="[^"]*"/g, '');
        return `<svg${cleaned} width="100%" height="100%" preserveAspectRatio="xMidYMid meet">`;
      })
    : svgMarkup;
  return `<!doctype html>
<html><head><meta charset="utf-8" />
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="${FONT_LINK}" rel="stylesheet" />
<style>
  html, body { margin: 0; padding: 0; background: #10161F; }
  .frame { width: ${width}px; height: ${height}px; overflow: hidden; }
  .frame svg { display: block; }
</style></head>
<body><div class="frame">${sized}</div></body></html>`;
}

async function render(browser, html, { width, height }, outPath) {
  const ctx = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  await ctx.setContent(html, { waitUntil: 'load', timeout: 60000 });
  await ctx.evaluate(() => document.fonts.ready);
  await ctx.waitForTimeout(500);
  await ctx.evaluate(() => document.fonts.ready);
  await ctx.screenshot({ path: outPath, clip: { x: 0, y: 0, width, height } });
  await ctx.close();
  console.log(`wrote ${outPath} (${width}x${height})`);
}

const browser = await chromium.launch({ executablePath: findChromium() });
try {
  const ogSvg = readFileSync(path.join(publicDir, 'og-image.svg'), 'utf8');
  await render(
    browser,
    page(ogSvg, { width: 1200, height: 630, fit: false }),
    { width: 1200, height: 630 },
    path.join(publicDir, 'og-image.png'),
  );

  const faviconSvg = readFileSync(path.join(publicDir, 'favicon.svg'), 'utf8');
  await render(
    browser,
    page(faviconSvg, { width: 180, height: 180, fit: true }),
    { width: 180, height: 180 },
    path.join(publicDir, 'apple-touch-icon.png'),
  );
} finally {
  await browser.close();
}
