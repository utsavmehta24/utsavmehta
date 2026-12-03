import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { useStore, type Quality } from '@/state/store';
import { STAGE_PROGRESS } from '@/scene/world';
import lineVert from '@/shaders/timelineLine.vert.glsl?raw';
import lineFrag from '@/shaders/timelineLine.frag.glsl?raw';
import {
  COLOR_MINERAL,
  COLOR_SODIUM,
  HIDE_BEFORE,
  outFade,
  buildTimelineLayout,
  createKindGeometries,
  createTubeGeometry,
  smoothstep,
} from './curve';
import MilestoneNode from './MilestoneNode';

const SDF_SIZE: Record<Quality, number> = { high: 64, medium: 64, low: 32 };

/**
 * M7 SERVE-stage timeline: a ~30-unit output line following pipelinePath through the serve
 * anchor, with mineral-to-sodium gradient, sequential milestone markers, and the dentsu flare.
 */
export default function Timeline() {
  const quality = useStore((s) => s.quality);

  const layout = useMemo(() => buildTimelineLayout(), []);
  const tubeGeometry = useMemo(() => createTubeGeometry(layout.curve, quality), [layout, quality]);
  const kindGeometries = useMemo(() => createKindGeometries(quality), [quality]);
  const haloGeometry = useMemo(() => new THREE.PlaneGeometry(3.2, 3.2), []);

  const lineMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: lineVert,
        fragmentShader: lineFrag,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uMineral: { value: new THREE.Color(COLOR_MINERAL) },
          uSodium: { value: new THREE.Color(COLOR_SODIUM) },
          uTime: { value: 0 },
          uReveal: { value: 0 },
          uLineFade: { value: 0 },
          uHighlightU: { value: layout.highlightU },
          uReduced: { value: 0 },
        },
      }),
    [layout.highlightU],
  );

  useEffect(() => () => tubeGeometry.dispose(), [tubeGeometry]);
  useEffect(
    () => () => {
      Object.values(kindGeometries).forEach((g) => g.dispose());
    },
    [kindGeometries],
  );
  useEffect(() => () => haloGeometry.dispose(), [haloGeometry]);
  useEffect(() => () => lineMaterial.dispose(), [lineMaterial]);

  const groupRef = useRef<THREE.Group>(null);
  const lineMatRef = useRef<THREE.ShaderMaterial>(null);

  useFrame((state) => {
    const group = groupRef.current;
    const lineMat = lineMatRef.current;
    if (!group || !lineMat) return;

    const { progress, reducedMotion } = useStore.getState();
    const visible = progress >= HIDE_BEFORE && progress <= 1.0;
    group.visible = visible;
    if (!visible) return;

    const [serveStart, serveEnd] = STAGE_PROGRESS.serve;
    const lineFade = reducedMotion ? 1 : smoothstep(HIDE_BEFORE, serveStart - 0.02, progress);
    const lineReveal = reducedMotion
      ? 1
      : smoothstep(serveStart - 0.03, serveEnd - 0.015, progress);

    lineMat.uniforms.uTime.value = state.clock.elapsedTime;
    lineMat.uniforms.uReveal.value = lineReveal;
    lineMat.uniforms.uLineFade.value = lineFade * outFade(progress);
    if (outFade(progress) < 0.002) group.visible = false;
    lineMat.uniforms.uReduced.value = reducedMotion ? 1 : 0;
  });

  const sdfGlyphSize = SDF_SIZE[quality];

  return (
    <group ref={groupRef} visible={false}>
      <mesh geometry={tubeGeometry} frustumCulled={false}>
        <primitive object={lineMaterial} attach="material" ref={lineMatRef} />
      </mesh>
      {layout.milestones.map((item) => (
        <MilestoneNode
          key={item.milestone.id}
          layout={item}
          geometry={kindGeometries[item.milestone.kind]}
          haloGeometry={haloGeometry}
          sdfGlyphSize={sdfGlyphSize}
        />
      ))}
    </group>
  );
}
