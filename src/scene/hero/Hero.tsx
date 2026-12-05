import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { PERSON } from '@/data/profile';
import { useStore, type Quality } from '@/state/store';
import { useLoaderStore } from '@/ui/loader/loaderStore';
import { scrollState } from '@/lib/scroll';
import { STAGE_ANCHORS } from '../world';
import { loadHeroFont, sampleName, type NameSample } from './sampleName';
import vertexShader from '@/shaders/hero.vert.glsl?raw';
import fragmentShader from '@/shaders/hero.frag.glsl?raw';

const COUNT: Record<Quality, number> = { high: 36000, medium: 18000, low: 7000 };
const MOBILE_CAP = 9000;
/** Past this scroll progress the hero is hidden and costs nothing. */
const HIDE_AFTER = 0.14;
const DISSOLVE_END = 0.1;
const FADE_SECONDS = 0.4;
/** The camera looks down and to the left; tilt the name to face it so it reads square-on. */
const FACE_PITCH = 0.2;
const FACE_YAW = 0.22;
const TOUCH_RADIUS_WORLD = 0.85;

interface Built {
  geometry: THREE.BufferGeometry;
  sample: NameSample;
  narrow: boolean;
}

/** Group placement per layout. The camera looks 3.6 units left of the anchor on desktop. */
function layoutFor(narrow: boolean, aspect: number) {
  if (narrow) {
    const w = 5.2 * Math.min(1, aspect / 0.5);
    return { width: w, x: -3.6, y: 2.9 };
  }
  const w = 11 * Math.min(1, aspect / 1.6);
  return { width: w, x: 0.5, y: 0.3 };
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function buildGeometry(sample: NameSample): THREE.BufferGeometry {
  const n = sample.count;
  const random = new Float32Array(n * 4);
  const scatter = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    random[i * 4] = Math.random();
    random[i * 4 + 1] = Math.random();
    random[i * 4 + 2] = Math.random();
    random[i * 4 + 3] = Math.random();
    // Random direction in a shell, flattened in z so the cloud reads as a field around the stage.
    const u = Math.random() * 2 - 1;
    const phi = Math.random() * Math.PI * 2;
    const r = 9 + Math.random() * 16;
    const s = Math.sqrt(1 - u * u);
    scatter[i * 3] = Math.cos(phi) * s * r * 1.3;
    scatter[i * 3 + 1] = u * r * 0.8;
    scatter[i * 3 + 2] = Math.sin(phi) * s * r - 4;
  }
  const geometry = new THREE.BufferGeometry();
  const target = new THREE.BufferAttribute(sample.target, 3);
  geometry.setAttribute('position', target);
  geometry.setAttribute('aTarget', target);
  geometry.setAttribute('aRandom', new THREE.BufferAttribute(random, 4));
  geometry.setAttribute('aScatter', new THREE.BufferAttribute(scatter, 3));
  geometry.setAttribute('aEdge', new THREE.BufferAttribute(sample.edge, 1));
  return geometry;
}

/** "Name from entropy": the name is a single Points draw, animated entirely in the vertex shader. */
export default function Hero() {
  const quality = useStore((s) => s.quality);
  const reducedMotion = useStore((s) => s.reducedMotion);
  const size = useThree((s) => s.size);
  const dpr = useThree((s) => s.viewport.dpr);

  // Phones and portrait tablets stack the name above the copy.
  const narrow = size.width < 768 || (size.width < 1024 && size.width < size.height);
  const coarse =
    typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false);
  const count = narrow || coarse ? Math.min(MOBILE_CAP, COUNT[quality]) : COUNT[quality];

  const [built, setBuilt] = useState<Built | null>(null);

  // Build the geometry once per (layout, count) after the font is ready.
  useEffect(() => {
    let cancelled = false;
    let geometry: THREE.BufferGeometry | null = null;
    void loadHeroFont().then(() => {
      if (cancelled) return;
      const lines = narrow ? PERSON.name.split(' ') : [PERSON.name];
      const sample = sampleName(lines, count, 10);
      if (!sample) return;
      geometry = buildGeometry(sample);
      setBuilt({ geometry, sample, narrow });
    });
    return () => {
      cancelled = true;
      geometry?.dispose();
      setBuilt(null);
    };
  }, [narrow, count]);

  if (!built) return null;
  return (
    <HeroPoints
      key={built.geometry.uuid}
      built={built}
      dpr={dpr}
      aspect={size.width / size.height}
      reducedMotion={reducedMotion}
    />
  );
}

interface HeroPointsProps {
  built: Built;
  dpr: number;
  aspect: number;
  reducedMotion: boolean;
}

function HeroPoints({ built, dpr, aspect, reducedMotion }: HeroPointsProps) {
  const { geometry, sample, narrow } = built;
  const camera = useThree((s) => s.camera);
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const layout = layoutFor(narrow, aspect);
  // The sample is normalised to width 10; scaling the group keeps the geometry reusable.
  const scale = layout.width / 10;
  const halfW = sample.halfW;
  const halfH = sample.halfH;

  // Touch texture sized to the name's aspect ratio.
  const touch = useMemo(() => {
    const w = 256;
    const h = Math.max(32, Math.round((w * halfH) / halfW));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#000';
      ctx.fillRect(0, 0, w, h);
    }
    const radius = (TOUCH_RADIUS_WORLD / (halfW * 2)) * w;
    const brush = document.createElement('canvas');
    brush.width = brush.height = Math.ceil(radius * 2);
    const bctx = brush.getContext('2d');
    if (bctx) {
      const g = bctx.createRadialGradient(radius, radius, 0, radius, radius, radius);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      bctx.fillStyle = g;
      bctx.fillRect(0, 0, brush.width, brush.height);
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.minFilter = THREE.LinearFilter;
    texture.magFilter = THREE.LinearFilter;
    texture.generateMipmaps = false;
    return { canvas, ctx, brush, radius, texture };
  }, [halfW, halfH]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntroT: { value: 0 },
      uDissolve: { value: 0 },
      uViewH: { value: 1 },
      uSize: { value: 0.055 },
      uReduced: { value: 0 },
      uVelocity: { value: 0 },
      uFade: { value: 1 },
      uIntensity: { value: 0.62 },
      uExtent: { value: new THREE.Vector2(halfW, halfH) },
      uDrift: { value: new THREE.Vector3() },
      uTouch: { value: touch.texture },
      uCryo: { value: new THREE.Color('#15132B') },
      uSodium: { value: new THREE.Color('#3D6BFF') },
    }),
    [halfW, halfH, touch.texture],
  );

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.NormalBlending,
      }),
    [uniforms],
  );

  // Scratch objects, allocated once.
  const scratch = useMemo(
    () => ({
      raycaster: new THREE.Raycaster(),
      plane: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0),
      ndc: new THREE.Vector2(),
      hit: new THREE.Vector3(),
      pointer: { x: 0, y: 0, moved: false },
      startTime: -1,
      energy: 0,
    }),
    [],
  );

  // Particles are live: hide the DOM h1 text (it stays in the DOM for SEO and screen readers).
  useEffect(() => {
    useStore.getState().setHeroParticlesReady(true);
    return () => useStore.getState().setHeroParticlesReady(false);
  }, []);

  // Pointer / touch, independent of what DOM element is under the finger.
  useEffect(() => {
    if (reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      scratch.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      scratch.pointer.y = -((e.clientY / window.innerHeight) * 2 - 1);
      scratch.pointer.moved = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onMove);
    };
  }, [reducedMotion, scratch]);

  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
      touch.texture.dispose();
    },
    [geometry, material, touch],
  );

  // Refs so the frame loop mutates plain objects, not render-scoped values.
  const live = useRef({ uniforms, scratch, touch });

  useFrame((state) => {
    const { uniforms, scratch, touch } = live.current;
    const points = pointsRef.current;
    const group = groupRef.current;
    if (!points || !group) return;

    const { progress } = useStore.getState();
    const visible = progress < HIDE_AFTER;
    points.visible = visible;
    if (!visible) return;

    // Hold the intro until the loader overlay is gone so the convergence is actually seen.
    if (!useLoaderStore.getState().done) {
      uniforms.uIntroT.value = 0;
      uniforms.uFade.value = 0;
      return;
    }
    if (scratch.startTime < 0) scratch.startTime = state.clock.elapsedTime;
    const introT = state.clock.elapsedTime - scratch.startTime;

    const u = uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uIntroT.value = reducedMotion ? 99 : introT;
    u.uFade.value =
      (reducedMotion ? Math.min(1, introT / FADE_SECONDS) : Math.min(1, introT / 0.25)) *
      (1 - smoothstep(0.02, 0.065, progress));
    u.uVelocity.value +=
      (Math.min(1, Math.abs(scrollState.velocity) / 40) - u.uVelocity.value) * 0.1;
    u.uReduced.value = reducedMotion ? 1 : 0;
    u.uDissolve.value = smoothstep(0, DISSOLVE_END, progress);
    u.uViewH.value = state.size.height * dpr;
    // Fewer particles need bigger sprites to keep the letters solid.
    u.uSize.value = 0.055 * Math.sqrt(36000 / sample.count) * (narrow ? 0.7 : 1) * scale;
    group.position.set(layout.x, layout.y, STAGE_ANCHORS.hero.z);
    group.scale.setScalar(scale);
    group.rotation.set(-FACE_PITCH, FACE_YAW, 0, 'YXZ');
    group.updateMatrixWorld();
    scratch.plane.normal.set(0, 0, 1).applyQuaternion(group.quaternion);
    scratch.plane.constant = -scratch.plane.normal.dot(group.position);
    u.uDrift.value.copy(STAGE_ANCHORS.ingest).sub(group.position).divideScalar(scale);

    // Touch texture: paint the pointer where it crosses the name plane, fade the trail.
    if (reducedMotion || !touch.ctx) return;
    const { ctx, canvas, brush, radius, texture } = touch;
    if (scratch.pointer.moved) {
      scratch.pointer.moved = false;
      scratch.ndc.set(scratch.pointer.x, scratch.pointer.y);
      scratch.raycaster.setFromCamera(scratch.ndc, camera);
      if (scratch.raycaster.ray.intersectPlane(scratch.plane, scratch.hit)) {
        group.worldToLocal(scratch.hit);
        const lx = scratch.hit.x;
        const ly = scratch.hit.y;
        const cu = (lx / (halfW * 2) + 0.5) * canvas.width;
        const cv = (0.5 - ly / (halfH * 2)) * canvas.height;
        if (
          cu > -radius &&
          cu < canvas.width + radius &&
          cv > -radius &&
          cv < canvas.height + radius
        ) {
          ctx.globalAlpha = 0.9;
          ctx.drawImage(brush, cu - radius, cv - radius);
          ctx.globalAlpha = 1;
          scratch.energy = 150;
        }
      }
    }
    if (scratch.energy > 0) {
      scratch.energy--;
      if (scratch.energy === 0) {
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      } else {
        ctx.fillStyle = 'rgba(0,0,0,0.07)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      texture.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} position={[layout.x, layout.y, STAGE_ANCHORS.hero.z]} scale={scale}>
      <points ref={pointsRef} geometry={geometry} material={material} frustumCulled={false} />
    </group>
  );
}
