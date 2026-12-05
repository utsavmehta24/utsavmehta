import { Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Billboard, Text } from '@react-three/drei';
import { useStore } from '@/state/store';
import { TEXT_FONT } from '../fonts';
import markerVert from '@/shaders/timelineMarker.vert.glsl?raw';
import markerFrag from '@/shaders/timelineMarker.frag.glsl?raw';
import haloVert from '@/shaders/timelineHalo.vert.glsl?raw';
import haloFrag from '@/shaders/timelineHalo.frag.glsl?raw';
import {
  COLOR_MINERAL,
  COLOR_CRYO,
  COLOR_PAPER,
  COLOR_SODIUM,
  HIDE_BEFORE,
  outFade,
  clamp01,
  smoothstep01,
  type MilestoneLayout,
} from './curve';

const STATIC_TILT_X = 0.35;
const STATIC_TILT_Y = 0.5;
const STATIC_TILT_Z = 0.15;

interface TroikaTextMesh extends THREE.Mesh {
  fillOpacity?: number;
  textRenderInfo?: {
    blockBounds?: readonly [number, number, number, number];
  };
}

export interface MilestoneNodeProps {
  layout: MilestoneLayout;
  geometry: THREE.BufferGeometry;
  haloGeometry: THREE.BufferGeometry;
  sdfGlyphSize: number;
}

function setToneMappedFalse(mesh: TroikaTextMesh | null): void {
  if (!mesh) return;
  const mat = mesh.material;
  if (Array.isArray(mat)) {
    for (let i = 0; i < mat.length; i++) mat[i].toneMapped = false;
  } else if (mat) {
    mat.toneMapped = false;
  }
}

const nearScratch = new THREE.Vector3();

export default function MilestoneNode({
  layout,
  geometry,
  haloGeometry,
  sdfGlyphSize,
}: MilestoneNodeProps) {
  const { milestone, position, baseScale, revealStart, revealWidth } = layout;
  const isHighlight = Boolean(milestone.highlight);

  const markerMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: markerVert,
        fragmentShader: markerFrag,
        transparent: true,
        depthWrite: true,
        toneMapped: false,
        uniforms: {
          uColor: { value: new THREE.Color(isHighlight ? COLOR_SODIUM : COLOR_MINERAL) },
          uEmissive: { value: isHighlight ? 1.38 : 0.92 },
          uOpacity: { value: 0 },
          uHighlight: { value: isHighlight ? 1 : 0 },
        },
      }),
    [isHighlight],
  );

  const haloMaterial = useMemo(
    () =>
      isHighlight
        ? new THREE.ShaderMaterial({
            vertexShader: haloVert,
            fragmentShader: haloFrag,
            transparent: true,
            depthWrite: false,
            blending: THREE.NormalBlending,
            toneMapped: false,
            uniforms: {
              uColor: { value: new THREE.Color(COLOR_SODIUM) },
              uTime: { value: 0 },
              uOpacity: { value: 0 },
              uReduced: { value: 0 },
            },
          })
        : null,
    [isHighlight],
  );

  // Subtle crease lines on the dentsu cube so it reads as a solid, not a flat block.
  const edgesGeometry = useMemo(
    () => (isHighlight ? new THREE.EdgesGeometry(geometry, 30) : null),
    [isHighlight, geometry],
  );
  const edgeMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: new THREE.Color('#FFD36E'),
        transparent: true,
        opacity: 0,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const edgeMatRef = useRef<THREE.LineBasicMaterial>(null);
  useEffect(() => () => edgesGeometry?.dispose(), [edgesGeometry]);
  useEffect(() => () => edgeMaterial.dispose(), [edgeMaterial]);

  useEffect(
    () => () => {
      markerMaterial.dispose();
      haloMaterial?.dispose();
    },
    [markerMaterial, haloMaterial],
  );

  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const haloMeshRef = useRef<THREE.Mesh>(null);
  const haloMatRef = useRef<THREE.ShaderMaterial>(null);
  const dateTextRef = useRef<TroikaTextMesh>(null);
  const titleTextRef = useRef<TroikaTextMesh>(null);

  const handleTitleSync = useCallback(() => {
    const titleMesh = titleTextRef.current;
    const dateMesh = dateTextRef.current;
    const maxY = titleMesh?.textRenderInfo?.blockBounds?.[3];
    if (dateMesh && typeof maxY === 'number' && Number.isFinite(maxY)) {
      dateMesh.position.y = maxY + 0.08;
    }
    if (isHighlight) setToneMappedFalse(titleMesh);
  }, [isHighlight]);

  const handleDateSync = useCallback(() => {
    if (isHighlight) setToneMappedFalse(dateTextRef.current);
  }, [isHighlight]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    const mesh = meshRef.current;
    const mat = matRef.current;
    if (!group || !mesh || !mat) return;

    const { progress, reducedMotion } = useStore.getState();
    if (progress < HIDE_BEFORE || progress > 1.0) {
      group.visible = false;
      return;
    }

    const raw = reducedMotion ? 1 : clamp01((progress - revealStart) / revealWidth);
    // Fade out before the camera gets close enough for the node to fill the screen.
    mesh.getWorldPosition(nearScratch);
    const near = smoothstep01((nearScratch.distanceTo(state.camera.position) - 5) / 5);
    const alpha = smoothstep01(raw) * outFade(progress) * near;
    const visible = alpha > 0.002;

    group.visible = visible;
    if (!visible) return;

    const easedScale = reducedMotion ? 1 : 1 - Math.pow(1 - raw, 3);
    mesh.scale.setScalar(baseScale * Math.max(0.001, easedScale));

    if (reducedMotion) {
      mesh.rotation.set(STATIC_TILT_X, STATIC_TILT_Y, STATIC_TILT_Z);
    } else {
      const dt = Math.min(delta, 0.1);
      mesh.rotation.y += dt * (isHighlight ? 0.42 : 0.28);
      mesh.rotation.x += dt * 0.1;
    }

    mat.uniforms.uOpacity.value = alpha;
    if (edgeMatRef.current) edgeMatRef.current.opacity = alpha * 0.55;

    const haloMat = haloMatRef.current;
    const haloMesh = haloMeshRef.current;
    if (haloMat && haloMesh) {
      haloMat.uniforms.uTime.value = state.clock.elapsedTime;
      haloMat.uniforms.uOpacity.value = alpha;
      haloMat.uniforms.uReduced.value = reducedMotion ? 1 : 0;
      haloMesh.scale.setScalar(Math.max(0.001, easedScale));
    }

    if (dateTextRef.current) {
      dateTextRef.current.fillOpacity = alpha * (isHighlight ? 1 : 0.9);
    }
    if (titleTextRef.current) {
      titleTextRef.current.fillOpacity = alpha;
    }
  });

  // The DOM list carries the full text; in 3D only dates stay, plus one full label for the dentsu milestone.
  const titleText =
    isHighlight && milestone.org ? `${milestone.title}, ${milestone.org}` : milestone.title;
  const dateText = isHighlight ? `Now, ${milestone.date}` : milestone.date;
  const labelY = isHighlight ? -0.2 : 0;

  return (
    <group ref={groupRef} position={position} visible={false}>
      <mesh
        ref={meshRef}
        geometry={geometry}
        rotation={[STATIC_TILT_X, STATIC_TILT_Y, STATIC_TILT_Z]}
      >
        <primitive object={markerMaterial} attach="material" ref={matRef} />
        {isHighlight && edgesGeometry && (
          <lineSegments geometry={edgesGeometry} frustumCulled={false}>
            <primitive object={edgeMaterial} attach="material" ref={edgeMatRef} />
          </lineSegments>
        )}
      </mesh>

      {isHighlight && haloMaterial && (
        <Billboard>
          <mesh ref={haloMeshRef} geometry={haloGeometry}>
            <primitive object={haloMaterial} attach="material" ref={haloMatRef} />
          </mesh>
        </Billboard>
      )}

      <Billboard position={[baseScale * 1.2 + 0.25, labelY, 0]}>
        <Suspense fallback={null}>
          <Text
            font={TEXT_FONT}
            ref={dateTextRef}
            position={[0, isHighlight ? 0.34 : 0, 0]}
            anchorX="left"
            anchorY={isHighlight ? 'bottom' : 'middle'}
            fontSize={isHighlight ? 0.2 : 0.17}
            maxWidth={3.6}
            color={isHighlight ? COLOR_SODIUM : COLOR_PAPER}
            fillOpacity={0}
            sdfGlyphSize={sdfGlyphSize}
            onSync={handleDateSync}
          >
            {dateText}
          </Text>
          {isHighlight && (
            <Text
              font={TEXT_FONT}
              ref={titleTextRef}
              position={[0, 0, 0]}
              anchorX="left"
              anchorY="bottom"
              fontSize={0.3}
              maxWidth={3.6}
              lineHeight={1.15}
              color={COLOR_CRYO}
              fillOpacity={0}
              sdfGlyphSize={sdfGlyphSize}
              onSync={handleTitleSync}
            >
              {titleText}
            </Text>
          )}
        </Suspense>
      </Billboard>
    </group>
  );
}
