import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { TEXT_FONT } from '../fonts';
import { useStore, type Quality } from '@/state/store';
import { STAGE_ANCHORS, STAGE_PROGRESS } from '../world';
import { buildConstellationLayout } from './layout';
import vertexShader from '@/shaders/skills.vert.glsl?raw';
import fragmentShader from '@/shaders/skills.frag.glsl?raw';

const ROTATE_SPEED = 0.02; // rad/s around the pipeline tangent (local Z)
const REACT_RADIUS = 2.5;
const MAX_PUSH = 0.38;
const HOVER_RADIUS_SQ = 0.5 * 0.5;
const BASE_LINE_OPACITY = 0.18;

const QUALITY_LEVEL: Record<Quality, number> = { high: 2, medium: 1, low: 0 };

interface LabelText extends THREE.Mesh {
  fillOpacity?: number;
  outlineOpacity?: number;
}

function smoothstep(a: number, b: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

/**
 * TRANSFORM-stage skills constellation (M6).
 * Five domain clusters on a loose ring around STAGE_ANCHORS.transform with a 2-unit
 * pipeline corridor, cursor push/brighten reaction, hover tooltips, and slow idle drift.
 */
export default function Constellation() {
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);

  const layout = useMemo(() => buildConstellationLayout(), []);

  const rootRef = useRef<THREE.Group>(null);
  const spinRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const tooltipRef = useRef<THREE.Group>(null);
  const labelRefs = useRef<(THREE.Group | null)[]>([]);
  const labelTextRefs = useRef<(LabelText | null)[]>([]);

  const [hoveredIndex, setHoveredIndex] = useState(-1);

  const { starsGeometry, linesGeometry } = useMemo(() => {
    const n = layout.stars.length;
    const positions = new Float32Array(n * 3);
    const colors = new Float32Array(n * 3);
    const sizes = new Float32Array(n);
    const phases = new Float32Array(n);
    const cores = new Float32Array(n);
    const boostArr = new Float32Array(n);

    for (let i = 0; i < n; i++) {
      const star = layout.stars[i];
      positions[i * 3] = star.basePosition.x;
      positions[i * 3 + 1] = star.basePosition.y;
      positions[i * 3 + 2] = star.basePosition.z;
      colors[i * 3] = star.color.r;
      colors[i * 3 + 1] = star.color.g;
      colors[i * 3 + 2] = star.color.b;
      sizes[i] = star.size;
      phases[i] = star.phase;
      cores[i] = star.core;
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    sGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    sGeo.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
    sGeo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    sGeo.setAttribute('aCore', new THREE.BufferAttribute(cores, 1));
    sGeo.setAttribute('aBoost', new THREE.BufferAttribute(boostArr, 1));

    const edgeCount = layout.edgePairs.length / 2;
    const linePositions = new Float32Array(edgeCount * 6);
    for (let e = 0; e < edgeCount; e++) {
      const a = layout.edgePairs[e * 2];
      const b = layout.edgePairs[e * 2 + 1];
      linePositions[e * 6] = positions[a * 3];
      linePositions[e * 6 + 1] = positions[a * 3 + 1];
      linePositions[e * 6 + 2] = positions[a * 3 + 2];
      linePositions[e * 6 + 3] = positions[b * 3];
      linePositions[e * 6 + 4] = positions[b * 3 + 1];
      linePositions[e * 6 + 5] = positions[b * 3 + 2];
    }

    const lGeo = new THREE.BufferGeometry();
    lGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));
    lGeo.setAttribute('color', new THREE.BufferAttribute(layout.edgeColors, 3));

    return { starsGeometry: sGeo, linesGeometry: lGeo };
  }, [layout]);

  const starsMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader,
        fragmentShader,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
        uniforms: {
          uTime: { value: 0 },
          uScale: { value: 1000 },
          uDpr: { value: 1 },
          uBaseSize: { value: 0.42 },
          uOpacity: { value: 1 },
          uReduced: { value: 0 },
          uQuality: { value: 2 },
        },
      }),
    [],
  );

  const linesMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        vertexColors: true,
        transparent: true,
        opacity: BASE_LINE_OPACITY,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );

  useEffect(
    () => () => {
      starsGeometry.dispose();
      linesGeometry.dispose();
      starsMaterial.dispose();
      linesMaterial.dispose();
      useStore.getState().setHoveredSkillId(null);
    },
    [starsGeometry, linesGeometry, starsMaterial, linesMaterial],
  );

  // Preallocated mutable state for the frame loop (zero allocations inside useFrame).
  const liveRef = useRef({
    hoverActive: false,
    pushActive: false,
    raycaster: new THREE.Raycaster(),
    plane: new THREE.Plane(),
    planeNormal: new THREE.Vector3(),
    camDir: new THREE.Vector3(),
    anchorWorld: new THREE.Vector3(),
    pointerWorld: new THREE.Vector3(),
    pointerLocal: new THREE.Vector3(),
    starWorld: new THREE.Vector3(),
    diff: new THREE.Vector3(),
    offsets: new Float32Array(layout.stars.length * 3),
    clock: 0,
    hoveredIndex: -1,
  });

  useEffect(() => {
    const dom = gl.domElement;
    const live = liveRef.current;
    const onMove = (e: PointerEvent) => {
      live.hoverActive = true;
      live.pushActive = e.pointerType !== 'touch';
    };
    const onDown = () => {
      live.hoverActive = true;
      live.pushActive = true;
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        live.pushActive = false;
      }
    };
    const onLeave = () => {
      live.hoverActive = false;
      live.pushActive = false;
    };
    dom.addEventListener('pointermove', onMove, { passive: true });
    dom.addEventListener('pointerdown', onDown, { passive: true });
    dom.addEventListener('pointerup', onUp, { passive: true });
    dom.addEventListener('pointerleave', onLeave, { passive: true });
    dom.addEventListener('pointercancel', onLeave, { passive: true });
    return () => {
      dom.removeEventListener('pointermove', onMove);
      dom.removeEventListener('pointerdown', onDown);
      dom.removeEventListener('pointerup', onUp);
      dom.removeEventListener('pointerleave', onLeave);
      dom.removeEventListener('pointercancel', onLeave);
    };
  }, [gl]);

  useLayoutEffect(() => {
    if (tooltipRef.current && hoveredIndex >= 0) {
      tooltipRef.current.lookAt(camera.position);
    }
  }, [hoveredIndex, camera]);

  useFrame((state, delta) => {
    const root = rootRef.current;
    const spin = spinRef.current;
    const points = pointsRef.current;
    const lines = linesRef.current;
    if (!root || !spin || !points || !lines) return;

    const live = liveRef.current;
    const { progress, reducedMotion, quality, hoveredNodeId, focusNodeIds } = useStore.getState();
    const minP = STAGE_PROGRESS.transform[0] - 0.06;
    const maxP = STAGE_PROGRESS.transform[1] - 0.04;
    const visible = progress >= minP && progress <= maxP;
    root.visible = visible;

    if (!visible) {
      if (live.hoveredIndex !== -1) {
        live.hoveredIndex = -1;
        useStore.getState().setHoveredSkillId(null);
        setHoveredIndex(-1);
      }
      return;
    }

    const dt = Math.min(delta, 0.1);
    if (!reducedMotion) {
      spin.rotation.z += dt * ROTATE_SPEED; // around the pipeline tangent (local Z) so the corridor stays clear
      live.clock += dt;
    }
    spin.updateMatrixWorld();

    const fade =
      smoothstep(minP, minP + 0.05, progress) * (1 - smoothstep(maxP - 0.05, maxP, progress));
    const sMat = points.material as THREE.ShaderMaterial;
    const lMat = lines.material as THREE.LineBasicMaterial;
    const u = sMat.uniforms;
    u.uTime.value = live.clock;
    u.uOpacity.value = fade;
    u.uReduced.value = reducedMotion ? 1 : 0;
    u.uQuality.value = QUALITY_LEVEL[quality];
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
    u.uScale.value = gl.domElement.height / (2 * Math.tan((fov * Math.PI) / 360));
    u.uDpr.value = gl.getPixelRatio();
    lMat.opacity = BASE_LINE_OPACITY * fade;

    // Raycast pointer onto a camera-facing plane passing through STAGE_ANCHORS.transform.
    root.getWorldPosition(live.anchorWorld);
    camera.getWorldDirection(live.camDir);
    live.planeNormal.copy(live.camDir).negate();
    live.plane.setFromNormalAndCoplanarPoint(live.planeNormal, live.anchorWorld);

    const pointerActive = live.hoverActive;
    let hasPlaneHit = false;
    if (pointerActive) {
      live.raycaster.setFromCamera(state.pointer, camera);
      hasPlaneHit = live.raycaster.ray.intersectPlane(live.plane, live.pointerWorld) !== null;
      if (hasPlaneHit) {
        live.pointerLocal.copy(live.pointerWorld);
        spin.worldToLocal(live.pointerLocal);
      }
    }

    const posAttr = points.geometry.getAttribute('position') as THREE.BufferAttribute;
    const boostAttr = points.geometry.getAttribute('aBoost') as THREE.BufferAttribute;
    const starPositions = posAttr.array as Float32Array;
    const boosts = boostAttr.array as Float32Array;
    const linePosAttr = lines.geometry.getAttribute('position') as THREE.BufferAttribute;
    const linePositions = linePosAttr.array as Float32Array;

    const ease = 1 - Math.exp(-dt * 10);
    const pushAllowed = live.pushActive && !reducedMotion && hasPlaneHit;
    const hoveredProjectSet = hoveredNodeId
      ? layout.projectSkillIndices.get(hoveredNodeId)
      : undefined;

    let nearestIdx = -1;
    let nearestDistSq = HOVER_RADIUS_SQ;
    let anyMoved = false;

    const stars = layout.stars;
    const offsets = live.offsets;
    for (let i = 0; i < stars.length; i++) {
      const base = stars[i].basePosition;
      let targetOx = 0;
      let targetOy = 0;
      let targetOz = 0;
      let targetBoost = 0;

      if (pushAllowed) {
        live.diff.subVectors(base, live.pointerLocal);
        const dist = live.diff.length();
        if (dist < REACT_RADIUS) {
          const falloff = 1 - dist / REACT_RADIUS;
          const smooth = falloff * falloff;
          if (dist > 1e-4) {
            live.diff.divideScalar(dist);
            targetOx = live.diff.x * MAX_PUSH * smooth;
            targetOy = live.diff.y * MAX_PUSH * smooth;
            targetOz = live.diff.z * MAX_PUSH * smooth;
          }
          targetBoost = 0.75 * smooth;
        }
      }

      if (hoveredProjectSet?.has(i)) {
        targetBoost = Math.max(targetBoost, 0.85);
      } else if (focusNodeIds.length > 0) {
        for (let k = 0; k < focusNodeIds.length; k++) {
          if (layout.projectSkillIndices.get(focusNodeIds[k])?.has(i)) {
            targetBoost = Math.max(targetBoost, 0.85);
            break;
          }
        }
      }

      const i3 = i * 3;
      if (reducedMotion) {
        offsets[i3] = 0;
        offsets[i3 + 1] = 0;
        offsets[i3 + 2] = 0;
      } else {
        offsets[i3] += (targetOx - offsets[i3]) * ease;
        offsets[i3 + 1] += (targetOy - offsets[i3 + 1]) * ease;
        offsets[i3 + 2] += (targetOz - offsets[i3 + 2]) * ease;
      }

      const curX = base.x + offsets[i3];
      const curY = base.y + offsets[i3 + 1];
      const curZ = base.z + offsets[i3 + 2];
      if (
        Math.abs(starPositions[i3] - curX) > 1e-5 ||
        Math.abs(starPositions[i3 + 1] - curY) > 1e-5 ||
        Math.abs(starPositions[i3 + 2] - curZ) > 1e-5
      ) {
        starPositions[i3] = curX;
        starPositions[i3 + 1] = curY;
        starPositions[i3 + 2] = curZ;
        anyMoved = true;
      }

      if (pointerActive) {
        live.starWorld.set(curX, curY, curZ).applyMatrix4(spin.matrixWorld);
        const rayDistSq = live.raycaster.ray.distanceSqToPoint(live.starWorld);
        if (rayDistSq <= nearestDistSq) {
          nearestDistSq = rayDistSq;
          nearestIdx = i;
        }
      }

      if (i === nearestIdx) {
        targetBoost = Math.max(targetBoost, 1.0);
      }
      boosts[i] += (targetBoost - boosts[i]) * ease;
    }

    if (nearestIdx >= 0) {
      boosts[nearestIdx] = Math.max(boosts[nearestIdx], 1.0);
    }

    if (anyMoved) {
      posAttr.needsUpdate = true;
      const edgeCount = layout.edgePairs.length / 2;
      for (let e = 0; e < edgeCount; e++) {
        const a = layout.edgePairs[e * 2] * 3;
        const b = layout.edgePairs[e * 2 + 1] * 3;
        const e6 = e * 6;
        linePositions[e6] = starPositions[a];
        linePositions[e6 + 1] = starPositions[a + 1];
        linePositions[e6 + 2] = starPositions[a + 2];
        linePositions[e6 + 3] = starPositions[b];
        linePositions[e6 + 4] = starPositions[b + 1];
        linePositions[e6 + 5] = starPositions[b + 2];
      }
      linePosAttr.needsUpdate = true;
    }
    boostAttr.needsUpdate = true;

    if (nearestIdx !== live.hoveredIndex) {
      live.hoveredIndex = nearestIdx;
      const nextId = nearestIdx >= 0 ? stars[nearestIdx].skill.id : null;
      useStore.getState().setHoveredSkillId(nextId);
      setHoveredIndex(nearestIdx);
    }

    // Domain labels step back once the MODEL stage copy takes over the screen.
    // On phones and tablets the skill list already names every group, and the 3D labels would sit on it.
    const labelFade = gl.domElement.clientWidth < 1024 ? 0 : 1 - smoothstep(0.43, 0.48, progress);
    for (let i = 0; i < labelRefs.current.length; i++) {
      const lbl = labelRefs.current[i];
      if (lbl) {
        lbl.visible = labelFade > 0.01;
        lbl.lookAt(camera.position);
      }
      const txt = labelTextRefs.current[i];
      if (txt) {
        txt.fillOpacity = labelFade;
        txt.outlineOpacity = labelFade;
      }
    }

    if (tooltipRef.current && live.hoveredIndex >= 0) {
      const i3 = live.hoveredIndex * 3;
      tooltipRef.current.position.set(
        starPositions[i3],
        starPositions[i3 + 1] + 0.45,
        starPositions[i3 + 2],
      );
      tooltipRef.current.lookAt(camera.position);
    }
  });

  const hoveredStar = hoveredIndex >= 0 ? layout.stars[hoveredIndex] : null;

  return (
    <group ref={rootRef} position={STAGE_ANCHORS.transform} quaternion={layout.alignQuaternion}>
      <group ref={spinRef}>
        <points
          ref={pointsRef}
          geometry={starsGeometry}
          material={starsMaterial}
          frustumCulled={false}
        />
        <lineSegments
          ref={linesRef}
          geometry={linesGeometry}
          material={linesMaterial}
          frustumCulled={false}
        />
        {layout.clusters.map((cluster, idx) => (
          <group
            key={cluster.domain}
            ref={(el) => {
              labelRefs.current[idx] = el;
            }}
            position={cluster.labelPosition}
          >
            <Text
              ref={(el: LabelText | null) => {
                labelTextRefs.current[idx] = el;
              }}
              font={TEXT_FONT}
              fontSize={0.3}
              color="#3A3858"
              anchorX="center"
              anchorY="bottom"
              outlineWidth={0.02}
              outlineColor="#F4F2FB"
            >
              {cluster.label}
            </Text>
          </group>
        ))}
        {hoveredStar && (
          <group
            ref={tooltipRef}
            position={[
              hoveredStar.basePosition.x,
              hoveredStar.basePosition.y + 0.45,
              hoveredStar.basePosition.z,
            ]}
          >
            <Text
              font={TEXT_FONT}
              fontSize={0.3}
              color="#15132B"
              anchorX="center"
              anchorY="bottom"
              position={[0, 0.08, 0]}
              outlineWidth={0.025}
              outlineColor="#F4F2FB"
            >
              {hoveredStar.skill.name}
            </Text>
            <Text
              font={TEXT_FONT}
              fontSize={0.21}
              color="#3A3858"
              anchorX="center"
              anchorY="top"
              position={[0, 0.02, 0]}
              maxWidth={5.2}
              textAlign="center"
              outlineWidth={0.02}
              outlineColor="#F4F2FB"
            >
              {hoveredStar.usedInLine}
            </Text>
          </group>
        )}
      </group>
    </group>
  );
}
