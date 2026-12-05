import * as THREE from 'three';
import { TIMELINE, type Milestone } from '@/data/profile';
import type { Quality } from '@/state/store';
import { STAGE_PROGRESS, cameraPath, lookPath, progressToCurveT } from '@/scene/world';

export const COLOR_MINERAL = '#2DE2E6';
export const COLOR_SODIUM = '#3D6BFF';
export const COLOR_CRYO = '#3B2F8F';
export const COLOR_PAPER = '#5B5790';
export const HIDE_BEFORE = STAGE_PROGRESS.serve[0] - 0.08;

const LINE_SAMPLES = 15;
/** Screen-plane extent of the line, in world units from the camera's look target (right, up). */
const X0 = 2.6;
const X1 = 4.7;
const Y0 = -4.4;
const Y1 = 4.4;

const TUBE_SEGMENTS: Record<Quality, { tubular: number; radial: number }> = {
  high: { tubular: 96, radial: 12 },
  medium: { tubular: 64, radial: 8 },
  low: { tubular: 40, radial: 6 },
};

const SHAPE_SEGMENTS: Record<
  Quality,
  { sphereW: number; sphereH: number; torusR: number; torusT: number }
> = {
  high: { sphereW: 24, sphereH: 16, torusR: 16, torusT: 32 },
  medium: { sphereW: 16, sphereH: 12, torusR: 12, torusT: 24 },
  low: { sphereW: 12, sphereH: 8, torusR: 8, torusT: 16 },
};

export interface MilestoneLayout {
  milestone: Milestone;
  /** Arc-length parameter along the output curve (0..1). */
  curveT: number;
  position: [number, number, number];
  /** Target world-space uniform scale (0.7 for highlight, 0.35 otherwise). */
  baseScale: number;
  /** Global scroll progress at which this marker begins appearing. */
  revealStart: number;
  /** Progress span over which this marker finishes appearing. */
  revealWidth: number;
}

export interface TimelineLayout {
  curve: THREE.CatmullRomCurve3;
  milestones: MilestoneLayout[];
  highlightU: number;
}

export type KindGeometryMap = Record<Milestone['kind'], THREE.BufferGeometry>;

export function clamp01(x: number): number {
  return x < 0 ? 0 : x > 1 ? 1 : x;
}

export function smoothstep01(x: number): number {
  const t = clamp01(x);
  return t * t * (3 - 2 * t);
}

/** 1 while the serve stage is on screen, fading to 0 as the camera moves on to contact (so it never flies through markers). */
export function outFade(progress: number): number {
  return 1 - smoothstep01((progress - (STAGE_PROGRESS.serve[1] - 0.065)) / 0.035);
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  return smoothstep01((x - edge0) / (edge1 - edge0));
}

/**
 * Builds the ~30-unit output line around STAGE_ANCHORS.serve following pipelinePath's
 * local direction, and places every TIMELINE milestone along it in sortKey order.
 */
export function buildTimelineLayout(): TimelineLayout {
  // The line lives on a plane facing the SERVE camera (no depth along the view, so labels never stack):
  // a gentle rising diagonal across the right half of the frame, left of the milestone labels' reach.
  const t = progressToCurveT((STAGE_PROGRESS.serve[0] + STAGE_PROGRESS.serve[1]) / 2);
  const cam = cameraPath.getPoint(t, new THREE.Vector3());
  const look = lookPath.getPoint(t, new THREE.Vector3());
  const forward = look.clone().sub(cam).normalize();
  const right = new THREE.Vector3().crossVectors(forward, new THREE.Vector3(0, 1, 0)).normalize();
  const up = new THREE.Vector3().crossVectors(right, forward).normalize();

  const points: THREE.Vector3[] = [];
  for (let i = 0; i < LINE_SAMPLES; i++) {
    const f = i / (LINE_SAMPLES - 1);
    const sx = X0 + (X1 - X0) * f + Math.sin(f * Math.PI) * 0.5;
    const sy = Y0 + (Y1 - Y0) * f;
    points.push(look.clone().addScaledVector(right, sx).addScaledVector(up, sy));
  }

  const curve = new THREE.CatmullRomCurve3(points, false, 'centripetal');
  const sorted = [...TIMELINE].sort((a, b) => a.sortKey.localeCompare(b.sortKey));

  const [serveStart, serveEnd] = STAGE_PROGRESS.serve;
  const span = serveEnd - serveStart;
  const count = sorted.length;
  const revealFirst = serveStart - 0.02;
  const revealLast = serveEnd - 0.09;
  const revealWidth = Math.max(0.025, span * 0.22);

  let highlightU = 0.92;
  const tmp = new THREE.Vector3();

  const milestones: MilestoneLayout[] = sorted.map((milestone, index) => {
    const frac = count > 1 ? index / (count - 1) : 0.5;
    const curveT = 0.04 + frac * 0.92;
    curve.getPointAt(curveT, tmp);
    if (milestone.highlight) highlightU = curveT;

    return {
      milestone,
      curveT,
      position: [tmp.x, tmp.y, tmp.z],
      baseScale: milestone.highlight ? 0.7 : 0.35,
      revealStart: revealFirst + frac * (revealLast - revealFirst),
      revealWidth,
    };
  });

  return { curve, milestones, highlightU };
}

export function createTubeGeometry(
  curve: THREE.CatmullRomCurve3,
  quality: Quality,
): THREE.TubeGeometry {
  const { tubular, radial } = TUBE_SEGMENTS[quality];
  return new THREE.TubeGeometry(curve, tubular, 0.052, radial, false);
}

export function createKindGeometries(quality: Quality): KindGeometryMap {
  const seg = SHAPE_SEGMENTS[quality];
  return {
    education: new THREE.TorusGeometry(0.72, 0.24, seg.torusR, seg.torusT),
    work: new THREE.BoxGeometry(1.25, 1.25, 1.25),
    award: new THREE.OctahedronGeometry(0.95, 0),
    patent: new THREE.TetrahedronGeometry(1.0, 0),
    leadership: new THREE.SphereGeometry(0.75, seg.sphereW, seg.sphereH),
  };
}
