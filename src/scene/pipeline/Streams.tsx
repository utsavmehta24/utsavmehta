import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { ANCHOR_U } from '../world';
import { useStore, type Quality } from '@/state/store';
import { createPathTexture } from './pathTexture';
import { mulberry32, pipelineState } from './state';
import vert from '@/shaders/stream.vert.glsl?raw';
import frag from '@/shaders/stream.frag.glsl?raw';

const COUNT: Record<Quality, number> = { high: 60000, medium: 30000, low: 10000 };
const MOBILE_CAP = 12000;

function isMobile(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia?.('(pointer: coarse)').matches || window.innerWidth < 768;
}

function streamCount(q: Quality): number {
  return isMobile() ? Math.min(COUNT[q], MOBILE_CAP) : COUNT[q];
}

function buildGeometry(count: number): THREE.BufferGeometry {
  const rnd = mulberry32(0x5eed1e);
  // position = (offset, speed, lane) packed; aRandom = per-particle noise.
  const pack = new Float32Array(count * 3);
  const rand = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    pack[i * 3] = rnd();
    pack[i * 3 + 1] = 0.8 + rnd() * 0.4;
    pack[i * 3 + 2] = rnd();
    rand[i * 4] = rnd();
    rand[i * 4 + 1] = rnd();
    rand[i * 4 + 2] = rnd();
    rand[i * 4 + 3] = rnd();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pack, 3));
  g.setAttribute('aRandom', new THREE.BufferAttribute(rand, 4));
  return g;
}

/** All pipeline particles: one THREE.Points, one draw call, motion fully in the vertex shader. */
export default function Streams() {
  const quality = useStore((s) => s.quality);
  const count = streamCount(quality);
  const geometry = useMemo(() => buildGeometry(count), [count]);
  const pathTex = useMemo(() => createPathTexture(), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uPath: { value: pathTex },
          uFlow: { value: 0 },
          uClock: { value: 0 },
          uPressure: { value: 0 },
          uScale: { value: 1000 },
          uDpr: { value: 1 },
          uSize: { value: 0.04 },
          uLuma: { value: 0.88 },
          uAnchors: {
            value: new THREE.Vector4(
              ANCHOR_U.ingest,
              ANCHOR_U.transform,
              ANCHOR_U.model,
              ANCHOR_U.serve,
            ),
          },
          uContact: { value: ANCHOR_U.contact },
          uSodium: { value: new THREE.Color('#FF9F43') },
          uMineral: { value: new THREE.Color('#8CC7B5') },
          uCryo: { value: new THREE.Color('#F2F6F4') },
        },
      }),
    [pathTex],
  );

  const matRef = useRef<THREE.ShaderMaterial>(null);
  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(
    () => () => {
      material.dispose();
      pathTex.dispose();
    },
    [material, pathTex],
  );

  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  useFrame(() => {
    const mat = matRef.current;
    if (!mat) return;
    const u = mat.uniforms;
    u.uFlow.value = pipelineState.flow;
    u.uClock.value = pipelineState.clock;
    u.uPressure.value = pipelineState.pressure;
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
    u.uScale.value = gl.domElement.height / (2 * Math.tan((fov * Math.PI) / 360));
    u.uDpr.value = gl.getPixelRatio();
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <primitive object={material} attach="material" ref={matRef} />
    </points>
  );
}
