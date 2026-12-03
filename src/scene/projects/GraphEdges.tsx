/* eslint-disable react-hooks/immutability -- three.js objects and typed arrays are mutated imperatively inside useFrame */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useStore, type Quality } from '@/state/store';
import { DOMAIN_COLOR, getLayout } from './layout';
import { graphState, mulberry32 } from './state';
import vert from '@/shaders/graph-edge.vert.glsl?raw';
import frag from '@/shaders/graph-edge.frag.glsl?raw';

const PER_EDGE: Record<Quality, number> = { high: 24, medium: 12, low: 8 };

/**
 * Animated particle streams along every edge (one Points draw call) plus faint static lines.
 * `glow` holds a per-edge brightness the parent smooths and writes each frame.
 */
export default function GraphEdges({ glow }: { glow: Float32Array }) {
  const quality = useStore((s) => s.quality);
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);

  const { points, lines, material } = useMemo(() => {
    const { nodes, edges } = getLayout();
    const per = PER_EDGE[quality];
    const total = edges.length * per;
    const rnd = mulberry32(0xed9e5);
    const start = new Float32Array(total * 3);
    const end = new Float32Array(total * 3);
    const colA = new Float32Array(total * 3);
    const colB = new Float32Array(total * 3);
    const meta = new Float32Array(total * 4);

    let o = 0;
    edges.forEach((e, ei) => {
      const A = nodes[e.a];
      const B = nodes[e.b];
      for (let k = 0; k < per; k++) {
        // Half the particles travel the other way so the edge reads as two-way lineage.
        const flip = k % 2 === 1;
        const from = flip ? B : A;
        const to = flip ? A : B;
        const ca = DOMAIN_COLOR[from.domain];
        const cb = DOMAIN_COLOR[to.domain];
        start.set(from.position, o * 3);
        end.set(to.position, o * 3);
        colA.set([ca.r, ca.g, ca.b], o * 3);
        colB.set([cb.r, cb.g, cb.b], o * 3);
        meta[o * 4] = (k + rnd() * 0.8) / per;
        meta[o * 4 + 1] = 0.12 + rnd() * 0.1;
        meta[o * 4 + 2] = ei;
        meta[o * 4 + 3] = rnd();
        o++;
      }
    });

    const pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(start.slice(), 3));
    pg.setAttribute('aStart', new THREE.BufferAttribute(start, 3));
    pg.setAttribute('aEnd', new THREE.BufferAttribute(end, 3));
    pg.setAttribute('aColA', new THREE.BufferAttribute(colA, 3));
    pg.setAttribute('aColB', new THREE.BufferAttribute(colB, 3));
    pg.setAttribute('aMeta', new THREE.BufferAttribute(meta, 4));

    const lp = new Float32Array(edges.length * 6);
    edges.forEach((e, i) => {
      lp.set(nodes[e.a].position, i * 6);
      lp.set(nodes[e.b].position, i * 6 + 3);
    });
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3));

    const mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      defines: { EDGE_COUNT: Math.max(1, edges.length) },
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1000 },
        uDpr: { value: 1 },
        uSize: { value: 0.085 },
        uMotion: { value: 1 },
        uGlow: { value: glow },
      },
    });
    return { points: pg, lines: lg, material: mat };
  }, [quality, glow]);

  const lineMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: '#C9D3D0',
        transparent: true,
        opacity: 0.12,
        depthWrite: false,
      }),
    [],
  );

  useEffect(() => () => points.dispose(), [points]);
  useEffect(() => () => lines.dispose(), [lines]);
  useEffect(() => () => material.dispose(), [material]);
  useEffect(() => () => lineMaterial.dispose(), [lineMaterial]);

  useFrame(() => {
    if (!graphState.visible) return;
    const u = material.uniforms;
    u.uTime.value = graphState.clock;
    u.uMotion.value = graphState.motion;
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
    u.uScale.value = gl.domElement.height / (2 * Math.tan((fov * Math.PI) / 360));
    u.uDpr.value = gl.getPixelRatio();
  });

  return (
    <>
      <lineSegments geometry={lines} material={lineMaterial} frustumCulled={false} />
      <points geometry={points} material={material} frustumCulled={false} />
    </>
  );
}
