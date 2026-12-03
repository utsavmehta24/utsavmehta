export interface NameSample {
  /** xyz per particle in world units, centred on the origin. */
  target: Float32Array;
  /** 0..1, 1 on the outline of the glyphs. */
  edge: Float32Array;
  count: number;
  /** Half extents (x, y) of the sampled name, world units. */
  halfW: number;
  halfH: number;
}

const FONT_PX = 200;
const ALPHA_THRESHOLD = 128;

/** Waits for Archivo, but never longer than `ms` (offline / blocked font hosts). */
export async function loadHeroFont(ms = 3000): Promise<void> {
  if (!document.fonts) return;
  const load = document.fonts.load(`800 ${FONT_PX}px Archivo`).then(() => undefined);
  const timeout = new Promise<void>((resolve) => setTimeout(resolve, ms));
  await Promise.race([load, timeout]);
}

/**
 * Draws the lines to an offscreen canvas and returns `count` random points inside the glyphs,
 * scaled so the widest line is `worldWidth` units across.
 */
export function sampleName(lines: string[], count: number, worldWidth: number): NameSample | null {
  const lineH = FONT_PX * 1.05;
  const pad = 20;

  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  const setFont = (ctx: CanvasRenderingContext2D) => {
    ctx.font = `800 ${FONT_PX}px Archivo, "Arial Narrow", sans-serif`;
    // Reset by setting `font`, so stretch comes after. Ignored where unsupported.
    if ('fontStretch' in ctx)
      (ctx as CanvasRenderingContext2D & { fontStretch: string }).fontStretch = 'condensed';
  };
  setFont(probe);
  const widest = Math.max(...lines.map((l) => probe.measureText(l).width));

  const cw = Math.ceil(widest + pad * 2);
  const ch = Math.ceil(lineH * lines.length + pad * 2);
  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  setFont(ctx);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  lines.forEach((line, i) => ctx.fillText(line, cw / 2, pad + lineH * (i + 0.5)));

  const { data } = ctx.getImageData(0, 0, cw, ch);
  const solid = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < cw && y < ch && data[(y * cw + x) * 4 + 3] > ALPHA_THRESHOLD;

  // Candidate pixel indices plus their bounding box.
  const candidates: number[] = [];
  let minX = cw;
  let maxX = 0;
  let minY = ch;
  let maxY = 0;
  for (let y = 0; y < ch; y++) {
    for (let x = 0; x < cw; x++) {
      if (!solid(x, y)) continue;
      candidates.push(y * cw + x);
      if (x < minX) minX = x;
      if (x > maxX) maxX = x;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }
  if (candidates.length === 0) return null;

  const bw = maxX - minX + 1;
  const bh = maxY - minY + 1;
  const cx = (minX + maxX + 1) / 2;
  const cy = (minY + maxY + 1) / 2;
  const s = worldWidth / bw;

  // Partial Fisher-Yates: first `n` entries are a uniform random subset.
  const n = Math.min(count, candidates.length);
  for (let i = 0; i < n; i++) {
    const j = i + Math.floor(Math.random() * (candidates.length - i));
    const tmp = candidates[i];
    candidates[i] = candidates[j];
    candidates[j] = tmp;
  }

  const target = new Float32Array(count * 3);
  const edge = new Float32Array(count);
  const rim = Math.max(2, Math.round(FONT_PX * 0.02));
  for (let i = 0; i < count; i++) {
    // If the glyphs have fewer pixels than particles, reuse pixels (sub-pixel jitter hides it).
    const idx = candidates[i < n ? i : Math.floor(Math.random() * n)];
    const px = idx % cw;
    const py = (idx - px) / cw;
    target[i * 3] = (px + Math.random() - cx) * s;
    target[i * 3 + 1] = -(py + Math.random() - cy) * s;
    target[i * 3 + 2] = (Math.random() - 0.5) * 0.08;
    edge[i] =
      solid(px - rim, py) && solid(px + rim, py) && solid(px, py - rim) && solid(px, py + rim)
        ? 0
        : 1;
  }

  return { target, edge, count, halfW: (bw * s) / 2, halfH: (bh * s) / 2 };
}
