import * as THREE from 'three';
import type { Stage } from '@/state/store';

/**
 * Single source of world-space layout. Everything that lives in the 3D world (camera, streams,
 * graph, skills, timeline) positions itself relative to these anchors.
 *
 * The pipeline winds mostly down -Z with some X/Y drift so it reads as a pipe in space.
 */
export const STAGE_ANCHORS: Record<Stage, THREE.Vector3> = {
  hero: new THREE.Vector3(0, 0, 0),
  ingest: new THREE.Vector3(6, -2, -30),
  transform: new THREE.Vector3(-4, 1, -62),
  model: new THREE.Vector3(0, 0, -100),
  serve: new THREE.Vector3(8, 3, -140),
  contact: new THREE.Vector3(2, 0, -170),
};

export const STAGE_ORDER: Stage[] = ['hero', 'ingest', 'transform', 'model', 'serve', 'contact'];

/** Scroll progress range owned by each stage. */
export const STAGE_PROGRESS: Record<Stage, readonly [number, number]> = {
  hero: [0, 0.08],
  ingest: [0.08, 0.25],
  transform: [0.25, 0.45],
  model: [0.45, 0.72],
  serve: [0.72, 0.88],
  contact: [0.88, 1],
};

/** Total scrollable length in viewport heights; section heights are derived from STAGE_PROGRESS. */
export const SCROLL_LENGTH_VH = 1250;

/** Camera sits behind the anchor (+Z) and a little above it. */
const CAMERA_OFFSET = new THREE.Vector3(0, 3.6, 16);
/**
 * Looking at a point left of the anchor pushes the anchor to the right of screen,
 * leaving the left third free for DOM text. Camera right is roughly +X as the path runs -Z.
 */
const LOOK_OFFSET = new THREE.Vector3(-3.6, 0, 0);

/**
 * MODEL pulls the camera well back and looks almost at the graph centre, so the labelled
 * project map fills the whole viewport instead of a corner of it.
 */
const STAGE_CAMERA_OFFSET: Partial<Record<Stage, THREE.Vector3>> = {
  model: new THREE.Vector3(0, 1.2, 25),
};
const STAGE_LOOK_OFFSET: Partial<Record<Stage, THREE.Vector3>> = {
  model: new THREE.Vector3(-0.6, -0.8, 0),
};

const anchorList = STAGE_ORDER.map((s) => STAGE_ANCHORS[s]);

export const cameraPath = new THREE.CatmullRomCurve3(
  STAGE_ORDER.map((s) => STAGE_ANCHORS[s].clone().add(STAGE_CAMERA_OFFSET[s] ?? CAMERA_OFFSET)),
  false,
  'centripetal',
);

export const lookPath = new THREE.CatmullRomCurve3(
  STAGE_ORDER.map((s) => STAGE_ANCHORS[s].clone().add(STAGE_LOOK_OFFSET[s] ?? LOOK_OFFSET)),
  false,
  'centripetal',
);

/** The pipe itself. Stream particles will follow this later. */
export const pipelinePath = new THREE.CatmullRomCurve3(
  anchorList.map((a) => a.clone()),
  false,
  'centripetal',
);

/** Scroll progress at which the camera is exactly at each anchor (the middle of the stage). */
const ANCHOR_PROGRESS: number[] = STAGE_ORDER.map((s, i) => {
  const [a, b] = STAGE_PROGRESS[s];
  if (i === 0) return 0;
  if (i === STAGE_ORDER.length - 1) return a + (b - a) * 0.4;
  return (a + b) / 2;
});

/**
 * How long (in scroll progress) the camera holds still at each anchor. The holds give every stage
 * a calm moment to be read; without them the camera never stops between stages.
 */
const ANCHOR_HOLD: Record<Stage, number> = {
  hero: 0.02,
  ingest: 0.035,
  transform: 0.05,
  model: 0.08,
  serve: 0.035,
  contact: 0.05,
};

/**
 * Maps scroll progress to the curve parameter t. The camera holds at each anchor for
 * ANCHOR_HOLD either side of the stage's middle, and eases (smoothstep) between holds.
 * Control points of a CatmullRomCurve3 sit at t = i / (n - 1).
 */
export function progressToCurveT(p: number): number {
  const n = ANCHOR_PROGRESS.length;
  const holdStart = (i: number) => (i === 0 ? 0 : ANCHOR_PROGRESS[i] - ANCHOR_HOLD[STAGE_ORDER[i]]);
  const holdEnd = (i: number) =>
    i === n - 1 ? 1 : ANCHOR_PROGRESS[i] + ANCHOR_HOLD[STAGE_ORDER[i]];
  for (let i = 0; i < n; i++) {
    if (p <= holdEnd(i)) {
      if (i === 0 || p >= holdStart(i)) return i / (n - 1);
      const a = holdEnd(i - 1);
      const b = holdStart(i);
      const local = Math.min(1, Math.max(0, (p - a) / (b - a)));
      const eased = local * local * (3 - 2 * local);
      return (i - 1 + eased) / (n - 1);
    }
  }
  return 1;
}

/* ---------------------------------------------------------------------------------------------
 * Arc-length parametrisation of the pipeline (additive, M4).
 * `u` in 0..1 is the fraction of the pipe's arc length (the parameter the particle streams use).
 * ------------------------------------------------------------------------------------------- */
const ARC_N = 8192;
const arcT = new Float32Array(ARC_N + 1);
const arcLen = new Float32Array(ARC_N + 1);
(() => {
  const prev = new THREE.Vector3();
  const cur = new THREE.Vector3();
  let acc = 0;
  pipelinePath.getPoint(0, prev);
  for (let i = 0; i <= ARC_N; i++) {
    const t = i / ARC_N;
    pipelinePath.getPoint(t, cur);
    if (i > 0) acc += cur.distanceTo(prev);
    arcT[i] = t;
    arcLen[i] = acc;
    prev.copy(cur);
  }
})();

/** Total world-space length of the pipeline. */
export const PIPELINE_LENGTH = arcLen[ARC_N];

/** Curve parameter t for an arc-length fraction u. */
export function pipelineUToT(u: number): number {
  const target = Math.min(1, Math.max(0, u)) * PIPELINE_LENGTH;
  let lo = 0;
  let hi = ARC_N;
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1;
    if (arcLen[mid] < target) lo = mid;
    else hi = mid;
  }
  const span = arcLen[hi] - arcLen[lo];
  const f = span > 0 ? (target - arcLen[lo]) / span : 0;
  return arcT[lo] + (arcT[hi] - arcT[lo]) * f;
}

/** Position on the pipeline at arc-length fraction u (writes into `target`). */
export function pipelineAt(u: number, target: THREE.Vector3): THREE.Vector3 {
  return pipelinePath.getPoint(pipelineUToT(u), target);
}

/** Unit tangent of the pipeline at arc-length fraction u (writes into `target`). */
export function pipelineTangentAt(u: number, target: THREE.Vector3): THREE.Vector3 {
  return pipelinePath.getTangent(pipelineUToT(u), target);
}

/** Arc-length fraction of the point on the pipeline closest to each stage anchor. */
export const ANCHOR_U: Record<Stage, number> = (() => {
  const out = {} as Record<Stage, number>;
  const p = new THREE.Vector3();
  for (const s of STAGE_ORDER) {
    let best = Infinity;
    let bestU = 0;
    for (let i = 0; i <= ARC_N; i += 1) {
      pipelinePath.getPoint(arcT[i], p);
      const d = p.distanceToSquared(STAGE_ANCHORS[s]);
      if (d < best) {
        best = d;
        bestU = arcLen[i] / PIPELINE_LENGTH;
      }
    }
    out[s] = bestU;
  }
  return out;
})();
