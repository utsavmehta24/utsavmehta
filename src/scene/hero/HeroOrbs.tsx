/* eslint-disable react-hooks/immutability -- three.js objects are mutated imperatively inside useFrame */
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { useStore } from '@/state/store';
import { useLoaderStore } from '@/ui/loader/loaderStore';
import { mulberry32 } from '../projects/layout';

/**
 * Floating colour orbs that circle the particle name, drift away from the cursor and, as the
 * visitor starts to scroll, rush past the camera as the pipeline opens up. Each orb is one of the
 * project-type colours, so the hero already previews the palette the project map uses.
 */
const PAIRS: [string, string][] = [
  ['#3D6BFF', '#A78BFA'],
  ['#2DE2E6', '#7AA2FF'],
  ['#FFC24B', '#3D6BFF'],
  ['#B8F35A', '#2DE2E6'],
  ['#A78BFA', '#2DE2E6'],
  ['#7FA0FF', '#FFC24B'],
];
const COUNT = 34;
const HIDE_AFTER = 0.14;

const vert = /* glsl */ `
  attribute vec3 aColA;
  attribute vec3 aColB;
  attribute float aAlpha;
  varying vec2 vUv;
  varying vec3 vA;
  varying vec3 vB;
  varying float vAlpha;
  void main() {
    vUv = uv;
    vA = aColA;
    vB = aColB;
    vAlpha = aAlpha;
    gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0);
  }
`;
const frag = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vA;
  varying vec3 vB;
  varying float vAlpha;
  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float d = length(p);
    if (d > 1.0) discard;
    // Hot core, coloured body, a darker rim: a lit glass bead rather than a flat dot.
    vec3 col = mix(vec3(1.0), vA, smoothstep(0.0, 0.35, d));
    col = mix(col, vB, smoothstep(0.35, 0.95, d));
    col *= 0.78;
    float edge = 1.0 - smoothstep(0.9, 1.0, d);
    float spec = smoothstep(0.32, 0.0, length(p - vec2(-0.32, 0.36))) * 0.35;
    gl_FragColor = vec4(col + spec, edge * vAlpha);
    #include <colorspace_fragment>
  }
`;

interface Orb {
  base: THREE.Vector3;
  offset: THREE.Vector3;
  vel: THREE.Vector3;
  size: number;
  speed: number;
  phase: number;
  rush: number;
}

export default function HeroOrbs() {
  const camera = useThree((s) => s.camera);
  const narrow = useThree((s) => s.size.width < 768);

  const { mesh, orbs, alpha } = useMemo(() => {
    const rnd = mulberry32(0x0b5);
    const geometry = new THREE.PlaneGeometry(1, 1);
    const colA = new Float32Array(COUNT * 3);
    const colB = new Float32Array(COUNT * 3);
    const alphaArr = new Float32Array(COUNT);
    const orbs: Orb[] = [];
    const ca = new THREE.Color();
    const cb = new THREE.Color();
    for (let i = 0; i < COUNT; i++) {
      const [a, b] = PAIRS[i % PAIRS.length];
      ca.set(a);
      cb.set(b);
      colA.set([ca.r, ca.g, ca.b], i * 3);
      colB.set([cb.r, cb.g, cb.b], i * 3);
      // A loose ring around the name, thicker at the sides, with some orbs in front.
      const ang = (i / COUNT) * Math.PI * 2 + rnd() * 0.3;
      const r = 0.78 + rnd() * 0.42;
      orbs.push({
        base: new THREE.Vector3(Math.cos(ang) * r, Math.sin(ang) * r, (rnd() - 0.5) * 4),
        offset: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        size: 0.35 + Math.pow(rnd(), 1.8) * 1.45,
        speed: (0.04 + rnd() * 0.05) * (i % 2 ? 1 : -1),
        phase: rnd() * Math.PI * 2,
        rush: 0.4 + rnd() * 0.9,
      });
    }
    geometry.setAttribute('aColA', new THREE.InstancedBufferAttribute(colA, 3));
    geometry.setAttribute('aColB', new THREE.InstancedBufferAttribute(colB, 3));
    const alpha = new THREE.InstancedBufferAttribute(alphaArr, 1);
    alpha.setUsage(THREE.DynamicDrawUsage);
    geometry.setAttribute('aAlpha', alpha);
    const material = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
    });
    const mesh = new THREE.InstancedMesh(geometry, material, COUNT);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    mesh.frustumCulled = false;
    mesh.renderOrder = 1;
    return { mesh, orbs, alpha };
  }, []);

  useEffect(
    () => () => {
      mesh.geometry.dispose();
      (mesh.material as THREE.Material).dispose();
      mesh.dispose();
    },
    [mesh],
  );

  const scratch = useMemo(
    () => ({
      dummy: new THREE.Object3D(),
      p: new THREE.Vector3(),
      ndc: new THREE.Vector3(),
      pointer: new THREE.Vector2(9, 9),
      intro: 0,
    }),
    [],
  );

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      scratch.pointer.set(
        (e.clientX / window.innerWidth) * 2 - 1,
        -((e.clientY / window.innerHeight) * 2 - 1),
      );
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [scratch]);

  useFrame((state, delta) => {
    const st = useStore.getState();
    const vis = st.progress < HIDE_AFTER && st.mode === 'immersive';
    mesh.visible = vis;
    if (!vis) return;
    const dt = Math.min(delta, 0.05);
    if (useLoaderStore.getState().done) scratch.intro = Math.min(1, scratch.intro + dt * 0.8);
    const intro = scratch.intro * scratch.intro * (3 - 2 * scratch.intro);
    const reduced = st.reducedMotion;
    const t = reduced ? 0 : state.clock.elapsedTime;
    const e = Math.min(1, st.progress / 0.1);
    const explode = e * e;

    const cx = narrow ? -3.6 : 1.1;
    const cy = narrow ? 2.9 : 0.3;
    const rx = narrow ? 3.4 : 6.6;
    const ry = narrow ? 4.2 : 3.9;
    const { dummy, p, ndc, pointer } = scratch;
    const arr = alpha.array as Float32Array;

    for (let i = 0; i < COUNT; i++) {
      const o = orbs[i];
      const a = Math.atan2(o.base.y, o.base.x) + t * o.speed;
      const r = Math.hypot(o.base.x, o.base.y) * (0.55 + 0.45 * intro);
      p.set(
        cx + Math.cos(a) * r * rx,
        cy + Math.sin(a) * r * ry + Math.sin(t * 0.6 + o.phase) * 0.25,
        o.base.z - 1,
      );
      // Keep the left side clear for the headline and buttons.
      if (!narrow) p.x = Math.max(p.x, cx - 6.1);
      // Cursor pushes orbs away; a spring brings them home.
      ndc.copy(p).add(o.offset).project(camera);
      const dx = ndc.x - pointer.x;
      const dy = (ndc.y - pointer.y) / ((camera as THREE.PerspectiveCamera).aspect || 1.6);
      const d2 = dx * dx + dy * dy;
      if (!reduced && d2 < 0.05) {
        const f = (0.05 - d2) * 60 * dt;
        o.vel.x += dx * f * 12;
        o.vel.y += dy * f * 12;
      }
      o.vel.addScaledVector(o.offset, -6 * dt);
      o.vel.multiplyScalar(Math.exp(-dt * 4));
      o.offset.addScaledVector(o.vel, dt);
      p.add(o.offset);

      // Scroll: the ring opens and the orbs rush past the camera.
      p.x = cx + (p.x - cx) * (1 + explode * 1.8);
      p.y = cy + (p.y - cy) * (1 + explode * 1.4);
      p.z += explode * 14 * o.rush;

      dummy.position.copy(p);
      dummy.quaternion.copy(camera.quaternion);
      dummy.scale.setScalar(o.size * (narrow ? 0.7 : 1) * (0.3 + 0.7 * intro));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      arr[i] = intro * (1 - Math.max(0, (st.progress - 0.09) / 0.05));
    }
    mesh.instanceMatrix.needsUpdate = true;
    alpha.needsUpdate = true;
  });

  return <primitive object={mesh} />;
}
