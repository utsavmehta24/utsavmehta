import * as THREE from 'three';
import { PROJECTS, SKILL_DOMAINS, SKILLS, type Skill, type SkillDomain } from '@/data/profile';
import { ANCHOR_U, pipelineTangentAt } from '../world';

export const DOMAIN_ORDER: readonly SkillDomain[] = ['ml', 'data', 'mlops', 'cloud', 'web'];

const RING_RADIUS = 4.5;
const CLUSTER_RADIUS = 1.3;
const CORRIDOR_RADIUS = 2.1;

/** Domain star colors within the palette, scaled for controlled luminance under bloom. */
const DOMAIN_RGB: Record<SkillDomain, { hex: string; base: number; core: number }> = {
  ml: { hex: '#F2F6F4', base: 0.68, core: 1.04 },
  data: { hex: '#8CC7B5', base: 0.78, core: 1.15 },
  mlops: { hex: '#B8E0D2', base: 0.74, core: 1.08 },
  cloud: { hex: '#C9D3D0', base: 0.44, core: 0.7 },
  web: { hex: '#9FB6B0', base: 0.62, core: 0.95 },
};

/**
 * Ring angle per cluster (degrees). The bottom-right sector is left empty on purpose: that is where
 * the sodium ingest plume pours through the validation plane, and labels there would sit in the stream.
 */
const CLUSTER_ANGLE_DEG: Record<SkillDomain, number> = {
  ml: 45,
  data: 92,
  mlops: 135,
  cloud: 175,
  web: 215,
};

export interface ClusterLayout {
  domain: SkillDomain;
  label: string;
  center: THREE.Vector3;
  labelPosition: THREE.Vector3;
  color: THREE.Color;
}

export interface StarNode {
  index: number;
  skill: Skill;
  basePosition: THREE.Vector3;
  color: THREE.Color;
  size: number;
  core: number;
  phase: number;
  usedInLine: string;
}

export interface ConstellationLayout {
  alignQuaternion: THREE.Quaternion;
  clusters: ClusterLayout[];
  stars: StarNode[];
  edgePairs: Uint16Array;
  edgeColors: Float32Array;
  projectSkillIndices: Map<string, Set<number>>;
}

function hashString(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function formatUsedInLine(skillId: string): string {
  const titles: string[] = [];
  for (const project of PROJECTS) {
    if (project.skillIds.includes(skillId)) {
      titles.push(project.title);
    }
  }
  if (titles.length === 0) {
    return 'Listed skill, no portfolio project yet';
  }
  const shown = titles.slice(0, 3).join(', ');
  const remaining = titles.length - 3;
  return remaining > 0 ? `Used in: ${shown}, +${remaining} more` : `Used in: ${shown}`;
}

export function buildConstellationLayout(): ConstellationLayout {
  // Align local -Z with the pipeline tangent at TRANSFORM, +X screen-right, +Y local up.
  const tangent = pipelineTangentAt(ANCHOR_U.transform, new THREE.Vector3()).normalize();
  const worldUp = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(tangent, worldUp).normalize();
  const up = new THREE.Vector3().crossVectors(right, tangent).normalize();
  const back = tangent.clone().negate();
  const alignMatrix = new THREE.Matrix4().makeBasis(right, up, back);
  const alignQuaternion = new THREE.Quaternion().setFromRotationMatrix(alignMatrix);

  // Place the 5 domain clusters on a tilted 3D ring of radius ~7, shifted slightly screen-right.
  const pitch = (56 * Math.PI) / 180;
  const yaw = (-22 * Math.PI) / 180;
  const cosP = Math.cos(pitch);
  const sinP = Math.sin(pitch);
  const cosY = Math.cos(yaw);
  const sinY = Math.sin(yaw);
  const xShift = 0;

  const clusters: ClusterLayout[] = DOMAIN_ORDER.map((domain) => {
    const domainRng = mulberry32(hashString(`cluster:${domain}`));
    const theta = (CLUSTER_ANGLE_DEG[domain] * Math.PI) / 180 + (domainRng() - 0.5) * 0.14;
    const radius = RING_RADIUS + (domainRng() - 0.5) * 0.5;
    const u = Math.cos(theta) * radius;
    const v = Math.sin(theta) * radius;

    const y1 = v * cosP;
    const z1 = -v * sinP;
    const cx = u * cosY + z1 * sinY + xShift;
    const cy = y1;
    const cz = -u * sinY + z1 * cosY;

    const center = new THREE.Vector3(cx, cy, cz);
    const spec = DOMAIN_RGB[domain];
    const color = new THREE.Color(spec.hex).multiplyScalar(spec.base);

    return {
      domain,
      label: SKILL_DOMAINS[domain].label,
      center,
      labelPosition: center.clone(),
      color,
    };
  });

  const clusterByDomain = new Map<SkillDomain, ClusterLayout>();
  for (const cluster of clusters) {
    clusterByDomain.set(cluster.domain, cluster);
  }

  // Deterministic star positions seeded per skill id.
  const stars: StarNode[] = [];
  const clusterStarIndices = new Map<SkillDomain, number[]>();
  for (const domain of DOMAIN_ORDER) {
    clusterStarIndices.set(domain, []);
  }

  const localOffsets: THREE.Vector3[] = [];
  for (let idx = 0; idx < SKILLS.length; idx++) {
    const skill = SKILLS[idx];
    const rng = mulberry32(hashString(skill.id));
    const u = rng() * 2 - 1;
    const phi = rng() * Math.PI * 2;
    const r = CLUSTER_RADIUS * (0.28 + 0.72 * Math.cbrt(rng()));
    const s = Math.sqrt(Math.max(0, 1 - u * u));
    const offset = new THREE.Vector3(
      Math.cos(phi) * s * r,
      u * r * 0.9,
      Math.sin(phi) * s * r * 0.82,
    );
    localOffsets.push(offset);
    clusterStarIndices.get(skill.domain)?.push(idx);
  }

  // Gentle deterministic relaxation within each cluster so stars stay legible and separable.
  const minSep = 0.48;
  const delta = new THREE.Vector3();
  for (const indices of clusterStarIndices.values()) {
    for (let iter = 0; iter < 8; iter++) {
      for (let a = 0; a < indices.length; a++) {
        for (let b = a + 1; b < indices.length; b++) {
          const ia = indices[a];
          const ib = indices[b];
          delta.subVectors(localOffsets[ib], localOffsets[ia]);
          const d = delta.length();
          if (d < minSep) {
            if (d > 1e-4) {
              delta.multiplyScalar(((minSep - d) * 0.5) / d);
            } else {
              delta.set(0.24, 0.1, 0);
            }
            localOffsets[ia].sub(delta);
            localOffsets[ib].add(delta);
          }
        }
      }
      for (const idIdx of indices) {
        if (localOffsets[idIdx].length() > CLUSTER_RADIUS) {
          localOffsets[idIdx].setLength(CLUSTER_RADIUS);
        }
      }
    }
  }

  // Finalize star nodes with corridor guard and cluster label tops.
  const maxYByDomain = new Map<SkillDomain, number>();
  for (let idx = 0; idx < SKILLS.length; idx++) {
    const skill = SKILLS[idx];
    const cluster = clusterByDomain.get(skill.domain)!;
    const pos = cluster.center.clone().add(localOffsets[idx]);

    // Enforce the 2-unit empty corridor along the local pipelinePath direction (local Z axis).
    const perpDist = Math.hypot(pos.x, pos.y);
    if (perpDist < CORRIDOR_RADIUS) {
      if (perpDist > 1e-4) {
        const scale = CORRIDOR_RADIUS / perpDist;
        pos.x *= scale;
        pos.y *= scale;
      } else {
        pos.x = CORRIDOR_RADIUS;
      }
    }

    const prevMaxY = maxYByDomain.get(skill.domain);
    if (prevMaxY === undefined || pos.y > prevMaxY) {
      maxYByDomain.set(skill.domain, pos.y);
    }

    const spec = DOMAIN_RGB[skill.domain];
    const isCore = Boolean(skill.core);
    const color = new THREE.Color(spec.hex).multiplyScalar(isCore ? spec.core : spec.base);
    const phaseRng = mulberry32(hashString(`phase:${skill.id}`));

    stars.push({
      index: idx,
      skill,
      basePosition: pos,
      color,
      size: isCore ? 1.8 : 1.0,
      core: isCore ? 1.0 : 0.0,
      phase: phaseRng() * Math.PI * 2,
      usedInLine: formatUsedInLine(skill.id),
    });
  }

  for (const cluster of clusters) {
    const topY = maxYByDomain.get(cluster.domain) ?? cluster.center.y;
    // Push the label radially outward from the ring centre so it clears the ring perimeter.
    const dir = cluster.center.clone().normalize();
    cluster.labelPosition.copy(cluster.center).addScaledVector(dir, 1.8);
    cluster.labelPosition.y = Math.max(cluster.labelPosition.y, topY + 0.55);
  }

  // Connect each star to its 2 nearest neighbours within its domain cluster (deduplicated).
  const seenEdges = new Set<string>();
  const edgeList: [number, number][] = [];

  for (const indices of clusterStarIndices.values()) {
    for (const ia of indices) {
      let best1 = -1;
      let best2 = -1;
      let dist1 = Infinity;
      let dist2 = Infinity;
      const posA = stars[ia].basePosition;

      for (const ib of indices) {
        if (ia === ib) continue;
        const dSq = posA.distanceToSquared(stars[ib].basePosition);
        if (dSq < dist1) {
          dist2 = dist1;
          best2 = best1;
          dist1 = dSq;
          best1 = ib;
        } else if (dSq < dist2) {
          dist2 = dSq;
          best2 = ib;
        }
      }

      for (const target of [best1, best2]) {
        if (target < 0) continue;
        const lo = Math.min(ia, target);
        const hi = Math.max(ia, target);
        const key = `${lo}:${hi}`;
        if (!seenEdges.has(key)) {
          seenEdges.add(key);
          edgeList.push([lo, hi]);
        }
      }
    }
  }

  const edgePairs = new Uint16Array(edgeList.length * 2);
  const edgeColors = new Float32Array(edgeList.length * 6);
  for (let e = 0; e < edgeList.length; e++) {
    const [a, b] = edgeList[e];
    edgePairs[e * 2] = a;
    edgePairs[e * 2 + 1] = b;

    const colA = clusterByDomain.get(stars[a].skill.domain)!.color;
    const colB = clusterByDomain.get(stars[b].skill.domain)!.color;
    edgeColors[e * 6] = colA.r;
    edgeColors[e * 6 + 1] = colA.g;
    edgeColors[e * 6 + 2] = colA.b;
    edgeColors[e * 6 + 3] = colB.r;
    edgeColors[e * 6 + 4] = colB.g;
    edgeColors[e * 6 + 5] = colB.b;
  }

  // Map project ids to star indices for upstream lineage highlighting.
  const indexBySkillId = new Map<string, number>();
  for (const star of stars) {
    indexBySkillId.set(star.skill.id, star.index);
  }
  const projectSkillIndices = new Map<string, Set<number>>();
  for (const project of PROJECTS) {
    const set = new Set<number>();
    for (const sid of project.skillIds) {
      const idx = indexBySkillId.get(sid);
      if (idx !== undefined) set.add(idx);
    }
    projectSkillIndices.set(project.id, set);
  }

  return {
    alignQuaternion,
    clusters,
    stars,
    edgePairs,
    edgeColors,
    projectSkillIndices,
  };
}
