// Renders an SVG to PNG with Playwright: node scripts/render-svg.mjs <in.svg> <out.png> <width> <height>
import { chromium } from 'playwright';
import { pathToFileURL } from 'node:url';
import { findChromium } from './find-chromium.mjs';
const [, , svg, out, w, h] = process.argv;
const browser = await chromium.launch({ executablePath: findChromium() });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) } });
await page.goto(pathToFileURL(svg).href);
await page.waitForTimeout(800);
await page.screenshot({ path: out });
await browser.close();
