import * as THREE from 'three';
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

/**
 * The project map is laid out as labelled islands, one per domain, in three columns. Every node
 * carries a readable card to its right, so positions are chosen for legibility first: no card
 * overlaps another at 1280px and up. Depth (z) varies per node so the scene still reads as 3D.
 */
const COLUMNS: ProjectDomain[][] = [['ml', 'devops'], ['data', 'fullstack'], ['analytics']];
const COLUMN_X = [-2.9, 3.4, 9.7];
const TOP_Y = 6.4;
const REGION_GAP = 1.3;
const ISLAND_GAP = 1.1;
const ROW = 1.85;
const ROW_FEATURED = 2.5;

/** Where each domain's region label sits (world space). */
export const REGION_LABEL_POS: Partial<Record<ProjectDomain, Vec3Tuple>> = {};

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

  const anchor = STAGE_ANCHORS.model;
  const pos: Vec3Tuple[] = new Array(PROJECTS.length);
  COLUMNS.forEach((domains, ci) => {
    let y = TOP_Y;
    domains.forEach((domain, di) => {
      if (di > 0) y -= ISLAND_GAP;
      REGION_LABEL_POS[domain] = [anchor.x + COLUMN_X[ci] - 0.5, anchor.y + y, anchor.z];
      y -= REGION_GAP;
      // Featured first, then the rest, each in data order.
      const members = PROJECTS.map((p, i) => ({ p, i }))
        .filter(({ p }) => p.domain === domain)
        .sort((a, b) => Number(b.p.featured) - Number(a.p.featured));
      members.forEach(({ p, i }, k) => {
        const z = Math.sin(i * 2.3 + ci) * 0.45;
        const wobble = (k % 2 === 0 ? 0 : 0.35) * (ci === 2 ? 1 : 0.5);
        pos[i] = [anchor.x + COLUMN_X[ci] + wobble, anchor.y + y - 0.2, anchor.z + z];
        y -= p.featured ? ROW_FEATURED : ROW;
      });
    });
  });

  let radius = 0;
  const center = new THREE.Vector3(anchor.x + COLUMN_X[1], anchor.y, anchor.z);
  const nodes: GraphNode[] = PROJECTS.map((p, i) => {
    radius = Math.max(radius, center.distanceTo(new THREE.Vector3(...pos[i])));
    return {
      id: p.id,
      index: i,
      domain: p.domain,
      featured: p.featured,
      position: pos[i],
      skillIds: p.skillIds,
    };
  });

  cached = { nodes, edges, indexById, radius };
  return cached;
}

/* ------------------------------------------------------------------ colours */

export const DOMAIN_HEX: Record<ProjectDomain, string> = {
  ml: '#3D6BFF',
  data: '#2DE2E6',
  analytics: '#B8F35A',
  devops: '#FFC24B',
  fullstack: '#A78BFA',
};

export const DOMAIN_COLOR: Record<ProjectDomain, THREE.Color> = {
  ml: new THREE.Color(DOMAIN_HEX.ml),
  data: new THREE.Color(DOMAIN_HEX.data),
  analytics: new THREE.Color(DOMAIN_HEX.analytics),
  devops: new THREE.Color(DOMAIN_HEX.devops),
  fullstack: new THREE.Color(DOMAIN_HEX.fullstack),
};

export const SODIUM = new THREE.Color('#3D6BFF');

const SKILL_DOMAIN_COLOR: Record<SkillDomain, THREE.Color> = {
  ml: new THREE.Color('#3D6BFF'),
  data: new THREE.Color('#2DE2E6'),
  mlops: new THREE.Color('#FFC24B'),
  cloud: new THREE.Color('#7AA2FF'),
  web: new THREE.Color('#A78BFA'),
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
