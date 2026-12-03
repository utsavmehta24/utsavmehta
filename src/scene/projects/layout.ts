import * as THREE from 'three';
import {
  forceCenter,
  forceCollide,
  forceLink,
  forceManyBody,
  forceSimulation,
  forceX,
  forceY,
  forceZ,
} from 'd3-force-3d';
import type { SimNode } from 'd3-force-3d';
import { PROJECTS, SKILLS, type ProjectDomain, type SkillDomain } from '@/data/profile';
import { STAGE_ANCHORS } from '../world';
import type { Vec3Tuple } from '@/state/store';

/** Seeded PRNG so d3's Math.random-based jiggle gives the same layout on every load. */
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

export const GRAPH_RADIUS = 5.2;
const Z_FLATTEN = 0.6;
const TICKS = 300;
/** Nudge right so the left nodes stay clear of the DOM text column (the camera looks left of the anchor). */
const X_BIAS = 1.2;

/** Loose neighbourhood centres for each domain (before scaling). */
const DOMAIN_ANCHOR: Record<ProjectDomain, [number, number, number]> = {
  ml: [-5, 2.5, 0],
  data: [4.5, 3, 0],
  analytics: [5.5, -3, 0],
  devops: [-3, -4, 0],
  fullstack: [0, 0.5, -3],
};

export interface GraphNode {
  id: string;
  index: number;
  domain: ProjectDomain;
  featured: boolean;
  position: Vec3Tuple;
  skillIds: string[];
}

export interface GraphEdge {
  a: number;
  b: number;
}

export interface GraphLayout {
  nodes: GraphNode[];
  edges: GraphEdge[];
  indexById: Record<string, number>;
  /** Largest distance from the centre, after scaling. */
  radius: number;
}

let cached: GraphLayout | null = null;

export function getLayout(): GraphLayout {
  if (cached) return cached;

  const indexById: Record<string, number> = {};
  PROJECTS.forEach((p, i) => (indexById[p.id] = i));

  // Dedupe links in both directions.
  const seen = new Set<string>();
  const edges: GraphEdge[] = [];
  PROJECTS.forEach((p, i) => {
    for (const rel of p.related) {
      const j = indexById[rel];
      if (j === undefined || j === i) continue;
      const key = i < j ? `${i}|${j}` : `${j}|${i}`;
      if (seen.has(key)) continue;
      seen.add(key);
      edges.push({ a: Math.min(i, j), b: Math.max(i, j) });
    }
  });

  const simNodes: SimNode[] = PROJECTS.map((p) => ({ id: p.id, domain: p.domain }));
  const links = edges.map((e) => ({ source: e.a, target: e.b }));

  const realRandom = Math.random;
  Math.random = mulberry32(0x5eed5);
  try {
    const sim = forceSimulation(simNodes, 3)
      .force('link', forceLink(links).distance(5).strength(0.4))
      .force('charge', forceManyBody().strength(-110))
      .force('center', forceCenter(0, 0, 0))
      .force('collide', forceCollide(2.6))
      .force(
        'dx',
        forceX()
          .x((d: SimNode) => DOMAIN_ANCHOR[d.domain as ProjectDomain][0])
          .strength(0.07),
      )
      .force(
        'dy',
        forceY()
          .y((d: SimNode) => DOMAIN_ANCHOR[d.domain as ProjectDomain][1])
          .strength(0.07),
      )
      .force(
        'dz',
        forceZ()
          .z((d: SimNode) => DOMAIN_ANCHOR[d.domain as ProjectDomain][2])
          .strength(0.07),
      )
      .stop();
    for (let i = 0; i < TICKS; i++) sim.tick();
  } finally {
    Math.random = realRandom;
  }

  // ~9 units wide (GRAPH_RADIUS), never taller than the frame allows (an ellipsoid); Z is flattened (x0.6) so it reads from the camera.
  let mx = 0.0001;
  let my = 0.0001;
  for (const n of simNodes) {
    mx = Math.max(mx, Math.abs(n.x ?? 0));
    my = Math.max(my, Math.abs(n.y ?? 0));
  }
  const sx = GRAPH_RADIUS / mx;
  const sy = Math.min(sx, (GRAPH_RADIUS * 0.62) / my);
  const anchor = STAGE_ANCHORS.model;

  let radius = 0;
  const nodes: GraphNode[] = PROJECTS.map((p, i) => {
    const s = simNodes[i];
    const x = (s.x ?? 0) * sx;
    const y = (s.y ?? 0) * sy;
    const z = (s.z ?? 0) * sy * Z_FLATTEN;
    radius = Math.max(radius, Math.hypot(x, y, z));
    return {
      id: p.id,
      index: i,
      domain: p.domain,
      featured: p.featured,
      position: [x + anchor.x + X_BIAS, y + anchor.y, z + anchor.z] as Vec3Tuple,
      skillIds: p.skillIds,
    };
  });

  cached = { nodes, edges, indexById, radius };
  return cached;
}

/* ------------------------------------------------------------------ colours */

export const DOMAIN_COLOR: Record<ProjectDomain, THREE.Color> = {
  ml: new THREE.Color('#F2F6F4'),
  data: new THREE.Color('#8CC7B5'),
  analytics: new THREE.Color('#B8E0D2'),
  devops: new THREE.Color('#FF9F43'),
  fullstack: new THREE.Color('#D9823A'),
};

export const SODIUM = new THREE.Color('#FF9F43');

const SKILL_DOMAIN_COLOR: Record<SkillDomain, THREE.Color> = {
  ml: new THREE.Color('#F2F6F4'),
  data: new THREE.Color('#8CC7B5'),
  mlops: new THREE.Color('#FF9F43'),
  cloud: new THREE.Color('#B8E0D2'),
  web: new THREE.Color('#C9D3D0'),
};

const skillById = new Map(SKILLS.map((s) => [s.id, s]));

export function skillName(id: string): string {
  return skillById.get(id)?.name ?? id;
}

export function skillColor(id: string): THREE.Color {
  const s = skillById.get(id);
  return s ? SKILL_DOMAIN_COLOR[s.domain] : SKILL_DOMAIN_COLOR.web;
}

/** Camera fly-in for a single node. Narrow screens keep the node high so the bottom sheet does not cover it. */
export function selectionFocus(
  pos: Vec3Tuple,
  narrow: boolean,
): { position: Vec3Tuple; lookAt: Vec3Tuple } {
  if (narrow) {
    return {
      position: [pos[0], pos[1] + 1.4, pos[2] + 9],
      lookAt: [pos[0], pos[1] - 1.5, pos[2]],
    };
  }
  return {
    // Node lands ~36% right of centre (clear of the left panel), about 150px across at 1440x900.
    position: [pos[0] - 1.9, pos[1] + 1.1, pos[2] + 10],
    lookAt: [pos[0] - 2.4, pos[1] + 0.1, pos[2]],
  };
}
