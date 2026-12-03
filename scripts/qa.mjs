import { access, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { findChromium } from './find-chromium.mjs';

const DEFAULT_PROGRESS = [0, 0.15, 0.35, 0.6, 0.8, 1];
const VIEWPORTS = [
  {
    name: 'desktop',
    contextOptions: {
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    },
  },
  {
    name: 'mobile',
    contextOptions: {
      viewport: { width: 390, height: 844 },
      isMobile: true,
      hasTouch: true,
      deviceScaleFactor: 1,
    },
  },
];

/**
 * Tiny zero-dependency CLI argument parser.
 * Supports `--flag`, `--key value`, and `--key=value`.
 */
function parseArgs(argv) {
  const opts = {
    url: '',
    out: '',
    progress: [...DEFAULT_PROGRESS],
    fps: false,
    a11y: false,
    reducedMotion: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith('--')) continue;

    const eqIdx = token.indexOf('=');
    const key = eqIdx === -1 ? token.slice(2) : token.slice(2, eqIdx);
    const nextVal = eqIdx === -1 ? argv[i + 1] : token.slice(eqIdx + 1);
    const consumeNext = () => {
      if (eqIdx === -1) i += 1;
      return nextVal;
    };

    switch (key) {
      case 'url':
        opts.url = consumeNext() ?? '';
        break;
      case 'out':
        opts.out = consumeNext() ?? '';
        break;
      case 'progress': {
        const raw = consumeNext() ?? '';
        const parsed = raw
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
          .map(Number);
        if (parsed.length === 0 || parsed.some((n) => Number.isNaN(n) || n < 0 || n > 1)) {
          throw new Error(
            `Invalid --progress values: "${raw}". Expected comma-separated numbers in [0, 1].`,
          );
        }
        opts.progress = parsed;
        break;
      }
      case 'fps':
        opts.fps = true;
        break;
      case 'a11y':
        opts.a11y = true;
        break;
      case 'reduced-motion':
        opts.reducedMotion = true;
        break;
      default:
        throw new Error(`Unknown CLI flag: --${key}`);
    }
  }

  if (!opts.url) {
    throw new Error('Missing required --url argument.');
  }
  if (!opts.out) {
    throw new Error('Missing required --out argument.');
  }

  return opts;
}

async function fileExists(filePath) {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Measure frame deltas over 4 seconds while smoothly auto-scrolling from top to bottom.
 */
async function measureFps(page) {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(200);

  return page.evaluate(
    () =>
      new Promise((resolve) => {
        const durationMs = 4000;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        const deltas = [];
        let startTime = null;
        let prevTime = null;

        function step(now) {
          if (startTime === null) {
            startTime = now;
            prevTime = now;
            requestAnimationFrame(step);
            return;
          }

          deltas.push(now - prevTime);
          prevTime = now;

          const elapsed = now - startTime;
          const progress = Math.min(1, elapsed / durationMs);
          const targetY = progress * maxScroll;
          const dy = targetY - window.scrollY;
          if (dy !== 0) {
            window.scrollBy({ top: dy, left: 0, behavior: 'instant' });
          }

          if (elapsed < durationMs) {
            requestAnimationFrame(step);
          } else {
            const sorted = [...deltas].sort((a, b) => a - b);
            const sum = deltas.reduce((acc, d) => acc + d, 0);
            const avgFrameMs = deltas.length > 0 ? sum / deltas.length : 0;
            const p95Idx =
              sorted.length > 0 ? Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95)) : 0;
            const p95FrameMs = sorted.length > 0 ? sorted[p95Idx] : 0;
            const estimatedFps = avgFrameMs > 0 ? 1000 / avgFrameMs : 0;

            resolve({
              durationMs,
              frameCount: deltas.length,
              avgFrameMs: Number(avgFrameMs.toFixed(2)),
              p95FrameMs: Number(p95FrameMs.toFixed(2)),
              estimatedFps: Number(estimatedFps.toFixed(1)),
            });
          }
        }

        requestAnimationFrame(step);
      }),
  );
}

/**
 * Tab through the page 40 times and record tag + accessible name for each focused element.
 */
async function collectKeyboardOrder(page, tabCount = 40) {
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  });

  const sequence = [];
  for (let step = 1; step <= tabCount; step += 1) {
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => {
      const el = document.activeElement;
      if (!el || el === document.body || el === document.documentElement) {
        return { tag: el ? el.tagName.toLowerCase() : 'none', accessibleName: '(document)' };
      }

      const tag = el.tagName.toLowerCase();
      const labelledBy = el.getAttribute('aria-labelledby');
      let accessibleName = el.getAttribute('aria-label')?.trim() || '';

      if (!accessibleName && labelledBy) {
        accessibleName = labelledBy
          .split(/\s+/)
          .map((id) => document.getElementById(id)?.textContent?.trim() || '')
          .filter(Boolean)
          .join(' ');
      }

      if (!accessibleName && 'labels' in el && el.labels?.length) {
        accessibleName = Array.from(el.labels)
          .map((label) => label.textContent?.trim() || '')
          .filter(Boolean)
          .join(' ');
      }

      if (!accessibleName) {
        accessibleName =
          el.getAttribute('alt')?.trim() ||
          el.getAttribute('title')?.trim() ||
          el.getAttribute('placeholder')?.trim() ||
          (tag === 'input' ? el.getAttribute('value')?.trim() || '' : '') ||
          (el.textContent || '').replace(/\s+/g, ' ').trim();
      }

      return {
        tag,
        accessibleName: accessibleName.slice(0, 120) || '(unnamed)',
      };
    });

    sequence.push({ step, ...focused });
  }

  return sequence;
}

/**
 * Inject local axe-core if installed and return formatted violations.
 */
async function runAxeAudit(page) {
  const axePath = path.resolve(process.cwd(), 'node_modules/axe-core/axe.min.js');
  if (!(await fileExists(axePath))) {
    return {
      skipped: true,
      note: 'Skipped: node_modules/axe-core/axe.min.js not found.',
      violations: [],
    };
  }

  await page.addScriptTag({ path: axePath });
  const violations = await page.evaluate(async () => {
    const results = await window.axe.run();
    return results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodesCount: v.nodes.length,
    }));
  });

  return {
    skipped: false,
    violations,
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const outDir = path.resolve(process.cwd(), opts.out);
  await mkdir(outDir, { recursive: true });

  const report = {
    url: opts.url,
    timestamp: new Date().toISOString(),
    options: {
      progress: opts.progress,
      fps: opts.fps,
      a11y: opts.a11y,
      reducedMotion: opts.reducedMotion,
    },
    screenshots: [],
    consoleWarnings: [],
    consoleErrors: [],
    pageErrors: [],
    failedRequests: [],
    fps: null,
    a11y: null,
    keyboardOrder: [],
  };

  const browser = await chromium.launch({
    executablePath: findChromium(),
    headless: true,
    args: ['--use-gl=angle', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'],
  });

  try {
    for (const vp of VIEWPORTS) {
      const context = await browser.newContext(vp.contextOptions);
      const page = await context.newPage();

      if (opts.reducedMotion) {
        await page.emulateMedia({ reducedMotion: 'reduce' });
      }

      page.on('console', (msg) => {
        const type = msg.type();
        if (type === 'error' || type === 'warning') {
          const entry = {
            viewport: vp.name,
            type,
            text: msg.text(),
            location: msg.location(),
          };
          if (type === 'error') {
            report.consoleErrors.push(entry);
          } else {
            report.consoleWarnings.push(entry);
          }
        }
      });

      page.on('pageerror', (err) => {
        report.pageErrors.push({
          viewport: vp.name,
          message: err.message,
          stack: err.stack || null,
        });
      });

      page.on('requestfailed', (req) => {
        report.failedRequests.push({
          viewport: vp.name,
          url: req.url(),
          method: req.method(),
          resourceType: req.resourceType(),
          failure: req.failure()?.errorText || 'unknown',
        });
      });

      await page.goto(opts.url, { waitUntil: 'load' });
      await page.waitForTimeout(2500);

      for (const p of opts.progress) {
        await page.evaluate((progress) => {
          const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
          window.scrollTo({ top: progress * maxScroll, left: 0, behavior: 'instant' });
        }, p);

        await page.waitForTimeout(1500);

        const filename = `${vp.name}-${String(Math.round(p * 100)).padStart(3, '0')}.png`;
        const screenshotPath = path.join(outDir, filename);
        await page.screenshot({ path: screenshotPath });
        report.screenshots.push(path.relative(process.cwd(), screenshotPath));
      }

      if (vp.name === 'desktop') {
        if (opts.fps) {
          report.fps = await measureFps(page);
        }
        if (opts.a11y) {
          report.a11y = await runAxeAudit(page);
        }
        report.keyboardOrder = await collectKeyboardOrder(page, 40);
      }

      await context.close();
    }
  } finally {
    await browser.close();
  }

  const reportPath = path.join(outDir, 'report.json');
  await writeFile(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');

  // Print concise human-readable summary.
  console.log(`QA Report written to ${path.relative(process.cwd(), reportPath)}`);
  console.log(`- Screenshots: ${report.screenshots.length}`);
  console.log(
    `- Console: ${report.consoleErrors.length} error(s), ${report.consoleWarnings.length} warning(s)`,
  );
  console.log(`- Page errors: ${report.pageErrors.length}`);
  console.log(`- Failed requests: ${report.failedRequests.length}`);
  if (report.fps) {
    console.log(
      `- FPS (desktop): ${report.fps.estimatedFps} fps (avg ${report.fps.avgFrameMs} ms, p95 ${report.fps.p95FrameMs} ms)`,
    );
  }
  if (report.a11y) {
    console.log(
      report.a11y.skipped
        ? `- A11y: ${report.a11y.note}`
        : `- A11y: ${report.a11y.violations.length} violation(s)`,
    );
  }
  console.log(`- Keyboard tab stops recorded: ${report.keyboardOrder.length}`);

  process.exitCode = report.pageErrors.length > 0 ? 1 : 0;
}

main().catch((err) => {
  console.error(`QA run failed: ${err.message}`);
  process.exitCode = 1;
});
