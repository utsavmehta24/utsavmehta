import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useStore, type Quality } from '@/state/store';
import { cameraPath, STAGE_ANCHORS } from '../world';
import particlesVert from '@/shaders/contactParticles.vert.glsl?raw';
import particlesFrag from '@/shaders/contactParticles.frag.glsl?raw';
import pulseVert from '@/shaders/contactPulse.vert.glsl?raw';
import pulseFrag from '@/shaders/contactPulse.frag.glsl?raw';

const HIDE_BEFORE = 0.84;
const FADE_END = 0.88;
const RING_RADIUS = 2.4;
const RING_TUBE = 0.02;
const PULSE_SIZE = 6.2;

const PARTICLE_COUNT: Record<Quality, number> = { high: 420, medium: 320, low: 200 };
const RING_SEGMENTS: Record<Quality, number> = { high: 128, medium: 96, low: 64 };

const SODIUM = '#FF9F43';
const CRYO = '#F2F6F4';

/** Orient the local XY plane so its +Z normal faces back along the arriving camera path. */
const PLANE_QUATERNION = new THREE.Quaternion().setFromUnitVectors(
  new THREE.Vector3(0, 0, 1),
  cameraPath.getTangent(1).negate().normalize(),
);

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

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function buildParticlesGeometry(count: number): THREE.BufferGeometry {
  const rnd = mulberry32(0xc07ac7);
  const positions = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);
  const drift = new Float32Array(count * 4);

  for (let i = 0; i < count; i++) {
    const angle0 = rnd() * Math.PI * 2;
    const bandRadius = RING_RADIUS + (rnd() - 0.5) * 0.34;
    const zOffset = (rnd() - 0.5) * 0.12;

    positions[i * 3] = Math.cos(angle0) * bandRadius;
    positions[i * 3 + 1] = Math.sin(angle0) * bandRadius;
    positions[i * 3 + 2] = zOffset;

    params[i * 4] = angle0;
    params[i * 4 + 1] = bandRadius;
    params[i * 4 + 2] = zOffset;
    params[i * 4 + 3] = rnd();

    drift[i * 4] = rnd();
    drift[i * 4 + 1] = rnd();
    drift[i * 4 + 2] = rnd();
    drift[i * 4 + 3] = rnd();
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aParams', new THREE.BufferAttribute(params, 4));
  geometry.setAttribute('aDrift', new THREE.BufferAttribute(drift, 4));
  return geometry;
}

/**
 * Calm closing scene at STAGE_ANCHORS.contact: a breathing sodium ring, ~400 orbiting
 * sodium/cryo particles with occasional inward drift, and a soft "served" pulse every ~4s.
 */
export default function Contact() {
  const quality = useStore((s) => s.quality);
  const particleCount = PARTICLE_COUNT[quality];
  const ringSegments = RING_SEGMENTS[quality];

  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const pulseRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const particlesMatRef = useRef<THREE.ShaderMaterial>(null);
  const pulseMatRef = useRef<THREE.ShaderMaterial>(null);
  const clockRef = useRef(0);

  const ringGeometry = useMemo(
    () => new THREE.TorusGeometry(RING_RADIUS, RING_TUBE, 16, ringSegments),
    [ringSegments],
  );
  const particlesGeometry = useMemo(() => buildParticlesGeometry(particleCount), [particleCount]);
  const pulseGeometry = useMemo(() => new THREE.PlaneGeometry(PULSE_SIZE, PULSE_SIZE), []);

  const ringMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(SODIUM).multiplyScalar(1.22),
        toneMapped: false,
        transparent: true,
        opacity: 0.85,
      }),
    [],
  );

  const particlesMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: particlesVert,
        fragmentShader: particlesFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uReduced: { value: 0 },
          uBreath: { value: 1 },
          uViewH: { value: 1 },
          uDpr: { value: 1 },
          uSize: { value: 0.08 },
          uFade: { value: 1 },
          uSodium: { value: new THREE.Color(SODIUM) },
          uCryo: { value: new THREE.Color(CRYO) },
        },
      }),
    [],
  );

  const pulseMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: pulseVert,
        fragmentShader: pulseFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uReduced: { value: 0 },
          uFade: { value: 1 },
          uSodium: { value: new THREE.Color(SODIUM) },
          uCryo: { value: new THREE.Color(CRYO) },
        },
      }),
    [],
  );

  useEffect(() => () => ringGeometry.dispose(), [ringGeometry]);
  useEffect(() => () => particlesGeometry.dispose(), [particlesGeometry]);
  useEffect(
    () => () => {
      pulseGeometry.dispose();
      ringMaterial.dispose();
      particlesMaterial.dispose();
      pulseMaterial.dispose();
    },
    [pulseGeometry, ringMaterial, particlesMaterial, pulseMaterial],
  );

  useFrame((state, delta) => {
    const group = groupRef.current;
    const ring = ringRef.current;
    const pulse = pulseRef.current;
    const ringMat = ringMatRef.current;
    const particlesMat = particlesMatRef.current;
    const pulseMat = pulseMatRef.current;
    if (!group || !ring || !pulse || !ringMat || !particlesMat || !pulseMat) return;

    const { progress, reducedMotion } = useStore.getState();
    const visible = progress >= HIDE_BEFORE;
    group.visible = visible;
    if (!visible) return;

    const dt = Math.min(delta, 0.1);
    if (!reducedMotion) clockRef.current += dt;
    const t = clockRef.current;
    const fade = smoothstep(HIDE_BEFORE, FADE_END, progress);
    const breathWave = 0.5 + 0.5 * Math.sin(t * 1.05);
    const breath = reducedMotion ? 1 : 1 + 0.015 * Math.sin(t * 1.05);

    ring.scale.setScalar(breath);
    ringMat.opacity = (reducedMotion ? 0.85 : 0.76 + 0.16 * breathWave) * fade;

    const dpr = state.gl.getPixelRatio();
    const pu = particlesMat.uniforms;
    pu.uTime.value = t;
    pu.uReduced.value = reducedMotion ? 1 : 0;
    pu.uBreath.value = breath;
    pu.uViewH.value = state.size.height * dpr;
    pu.uDpr.value = dpr;
    pu.uFade.value = fade;

    pulse.visible = !reducedMotion;
    if (!reducedMotion) {
      const lu = pulseMat.uniforms;
      lu.uTime.value = t;
      lu.uReduced.value = 0;
      lu.uFade.value = fade;
    }
  });

  return (
    <group
      ref={groupRef}
      position={STAGE_ANCHORS.contact}
      quaternion={PLANE_QUATERNION}
      visible={false}
    >
      <mesh ref={ringRef} geometry={ringGeometry}>
        <primitive object={ringMaterial} attach="material" ref={ringMatRef} />
      </mesh>
      <points geometry={particlesGeometry} frustumCulled={false}>
        <primitive object={particlesMaterial} attach="material" ref={particlesMatRef} />
      </points>
      <mesh ref={pulseRef} geometry={pulseGeometry}>
        <primitive object={pulseMaterial} attach="material" ref={pulseMatRef} />
      </mesh>
    </group>
  );
}
