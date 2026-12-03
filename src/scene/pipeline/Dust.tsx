import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { pipelineAt } from '../world';
import { useStore, type Quality } from '@/state/store';
import { mulberry32, pipelineState } from './state';
import vert from '@/shaders/streamdust.vert.glsl?raw';
import frag from '@/shaders/streamdust.frag.glsl?raw';

const COUNT: Record<Quality, number> = { high: 2000, medium: 800, low: 0 };

/** Sparse, very dim drifting dust around the pipe so the night-slate world is never empty. */
export default function Dust() {
  const quality = useStore((s) => s.quality);
  const count = COUNT[quality];

  const geometry = useMemo(() => {
    const rnd = mulberry32(0xd057);
    const pos = new Float32Array(count * 3);
    const phase = new Float32Array(count * 2);
    const p = new THREE.Vector3();
    for (let i = 0; i < count; i++) {
      pipelineAt(rnd(), p);
      const r = 6 + 34 * Math.pow(rnd(), 1.4);
      const a = rnd() * Math.PI * 2;
      const cz = rnd() * 2 - 1;
      const k = Math.sqrt(1 - cz * cz);
      pos[i * 3] = p.x + Math.cos(a) * k * r;
      pos[i * 3 + 1] = p.y + Math.sin(a) * k * r * 0.7;
      pos[i * 3 + 2] = p.z + cz * r;
      phase[i * 2] = rnd();
      phase[i * 2 + 1] = rnd();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aPhase', new THREE.BufferAttribute(phase, 2));
    return g;
  }, [count]);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uClock: { value: 0 },
          uScale: { value: 1000 },
          uDpr: { value: 1 },
          uSize: { value: 0.07 },
          uColor: { value: new THREE.Color('#C9D3D0') },
        },
      }),
    [],
  );

  const matRef = useRef<THREE.ShaderMaterial>(null);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    const u = mat.uniforms;
    u.uClock.value = pipelineState.clock;
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
    u.uScale.value = gl.domElement.height / (2 * Math.tan((fov * Math.PI) / 360));
    u.uDpr.value = gl.getPixelRatio();
  });

  if (count === 0) return null;
  return (
    <points geometry={geometry} frustumCulled={false}>
      <primitive object={material} attach="material" ref={matRef} />
    </points>
  );
}
