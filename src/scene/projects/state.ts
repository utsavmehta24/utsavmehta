/** Non-reactive per-frame state shared between the graph's components (never triggers renders). */
export const graphState = {
  /** Seconds, advances while the graph is visible. */
  clock: 0,
  /** 1 normally, small under reduced motion (particles slow to near-static). */
  motion: 1,
  visible: false,
};

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
