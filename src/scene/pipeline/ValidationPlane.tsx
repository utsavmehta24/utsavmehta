import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { ANCHOR_U, pipelineAt, pipelineTangentAt } from '../world';
import { pipelineState } from './state';
import { useStore } from '@/state/store';
import vert from '@/shaders/streamplane.vert.glsl?raw';
import frag from '@/shaders/streamplane.frag.glsl?raw';

const RADIUS = 3.6;
const LANE_RADIUS = 1.15;

/** Thin glowing disc perpendicular to the pipe where entropy becomes order. One draw call. */
export default function ValidationPlane() {
  const { position, quaternion } = useMemo(() => {
    const p = pipelineAt(ANCHOR_U.transform, new THREE.Vector3());
    const t = pipelineTangentAt(ANCHOR_U.transform, new THREE.Vector3());
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), t);
    return { position: p, quaternion: q };
  }, []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uClock: { value: 0 },
          uPressure: { value: 0 },
          uGate: { value: LANE_RADIUS / RADIUS },
          uColor: { value: new THREE.Color('#8CC7B5') },
          uFade: { value: 0 },
        },
      }),
    [],
  );
  const geometry = useMemo(() => new THREE.CircleGeometry(RADIUS, 64), []);

  useEffect(() => () => material.dispose(), [material]);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  useEffect(() => () => geometry.dispose(), [geometry]);

  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    mat.uniforms.uClock.value = pipelineState.clock;
    mat.uniforms.uPressure.value = pipelineState.pressure;
    // Hidden behind the hero name; the gate fades in once the letters start to dissolve.
    const p = useStore.getState().progress;
    mat.uniforms.uFade.value = THREE.MathUtils.smoothstep(p, 0.05, 0.14);
  });

  return (
    <mesh geometry={geometry} position={position} quaternion={quaternion} frustumCulled={false}>
      <primitive object={material} attach="material" ref={matRef} />
    </mesh>
  );
}
