/** Mutable per-frame state shared by the pipeline layers. Written once per frame by Pipeline. */
export const pipelineState = {
  /** Damped scroll backpressure, 0..1. */
  pressure: 0,
  /** Accumulated flow time (speed-modulated by backpressure). */
  flow: 0,
  /** Accumulated visual clock for noise, orbits and pulses. */
  clock: 0,
};

/** Deterministic PRNG so screenshots and reloads look identical. */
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
