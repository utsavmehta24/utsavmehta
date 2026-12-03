/* eslint-disable react-hooks/immutability -- three.js objects and typed arrays are mutated imperatively inside useFrame */
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { Text } from '@react-three/drei';
import { TEXT_FONT } from '../fonts';
import { PROJECTS } from '@/data/profile';
import { useStore } from '@/state/store';
import { getLayout, skillColor, skillName } from './layout';
import { graphState } from './state';
import vert from '@/shaders/graph-lineage.vert.glsl?raw';
import frag from '@/shaders/graph-lineage.frag.glsl?raw';

const MAX_SLOTS = Math.min(8, Math.max(1, ...PROJECTS.map((p) => p.skillIds.length)));
const PULSES = 3;
const VERTS_PER_SLOT = 1 + PULSES;

/** Orbit of satellite `slot` around the centre. Must match orbit() in graph-lineage.vert.glsl. */
function orbit(out: THREE.Vector3, slot: number, n: number, r: number, c: THREE.Vector3): void {
  const a = graphState.clock * 0.2 * graphState.motion + (slot / n) * Math.PI * 2;
  // Screen-facing ellipse, evenly spaced by angle, alternate slots on an inner ring so labels do not collide.
  const rr = r * (slot % 2 === 0 ? 1 : 0.7);
  out.set(c.x + Math.cos(a) * rr * 1.7, c.y + Math.sin(a) * rr * 0.85, c.z + Math.sin(a) * 0.3);
}

/**
 * Signature moment: hovering a project sends a pulse from each skill that built it into the node.
 * Satellites + pulses are one Points object driven by the shader; the labels are a pooled set of
 * drei Text meshes positioned with the same orbit function.
 */
export default function Lineage() {
  const quality = useStore((s) => s.quality);
  const camera = useThree((s) => s.camera);
  const gl = useThree((s) => s.gl);
  const showLabels = quality !== 'low';

  const { geometry, material, colors } = useMemo(() => {
    const total = MAX_SLOTS * VERTS_PER_SLOT;
    const slot = new Float32Array(total * 2);
    const colors = new Float32Array(total * 3);
    for (let s = 0; s < MAX_SLOTS; s++) {
      for (let k = 0; k < VERTS_PER_SLOT; k++) {
        const v = s * VERTS_PER_SLOT + k;
        slot[v * 2] = s;
        slot[v * 2 + 1] = k;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(total * 3), 3));
    g.setAttribute('aSlot', new THREE.BufferAttribute(slot, 2));
    g.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));
    g.setDrawRange(0, 0);
    const m = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1000 },
        uDpr: { value: 1 },
        uN: { value: 1 },
        uR: { value: 1.7 },
        uFade: { value: 0 },
        uMotion: { value: 1 },
        uCenter: { value: new THREE.Vector3() },
      },
    });
    return { geometry: g, material: m, colors };
  }, []);

  useEffect(() => () => geometry.dispose(), [geometry]);
  useEffect(() => () => material.dispose(), [material]);

  const shown = useRef<{ id: string | null; fade: number }>({ id: null, fade: 0 });
  const [skillIds, setSkillIds] = useState<string[]>([]);
  const [more, setMore] = useState(0);
  const moreRef = useRef<THREE.Object3D | null>(null);
  const center = useMemo(() => new THREE.Vector3(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const labelRefs = useRef<(THREE.Object3D | null)[]>([]);
  const nShown = useRef(1);

  useFrame((_, delta) => {
    const st = shown.current;
    const hovered = graphState.visible ? useStore.getState().hoveredNodeId : null;

    if (hovered && hovered !== st.id) {
      const layout = getLayout();
      const idx = layout.indexById[hovered];
      if (idx !== undefined) {
        const node = layout.nodes[idx];
        st.id = hovered;
        st.fade = Math.min(st.fade, 0.25);
        center.fromArray(node.position);
        const ids = node.skillIds.slice(0, MAX_SLOTS);
        nShown.current = Math.max(1, ids.length);
        ids.forEach((sid, s) => {
          const c = skillColor(sid);
          for (let k = 0; k < VERTS_PER_SLOT; k++) {
            colors.set([c.r, c.g, c.b], (s * VERTS_PER_SLOT + k) * 3);
          }
        });
        geometry.attributes.aColor.needsUpdate = true;
        geometry.setDrawRange(0, ids.length * VERTS_PER_SLOT);
        const u = material.uniforms;
        (u.uCenter.value as THREE.Vector3).copy(center);
        u.uN.value = nShown.current;
        u.uR.value = (node.featured ? 0.72 : 0.45) + 1.15;
        setSkillIds(ids);
        setMore(Math.max(0, node.skillIds.length - ids.length));
      }
    }

    const target = hovered && hovered === st.id ? 1 : 0;
    st.fade += (target - st.fade) * (1 - Math.exp(-delta * (target ? 9 : 6)));
    if (st.fade < 0.01 && target === 0 && st.id !== null) {
      st.id = null;
      st.fade = 0;
      geometry.setDrawRange(0, 0);
      setSkillIds([]);
      setMore(0);
    }
    if (st.id === null) return;

    const u = material.uniforms;
    u.uTime.value = graphState.clock;
    u.uMotion.value = graphState.motion;
    u.uFade.value = st.fade;
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
    u.uScale.value = gl.domElement.height / (2 * Math.tan((fov * Math.PI) / 360));
    u.uDpr.value = gl.getPixelRatio();

    const r = u.uR.value as number;
    const more = moreRef.current;
    if (more) {
      more.position.set(center.x, center.y - r * 0.85 - 0.45, center.z);
      more.quaternion.copy(camera.quaternion);
      (more as THREE.Mesh & { fillOpacity: number }).fillOpacity = st.fade * 0.7;
    }
    for (let s = 0; s < skillIds.length; s++) {
      const label = labelRefs.current[s];
      if (!label) continue;
      orbit(tmp, s, nShown.current, r, center);
      label.position.set(tmp.x, tmp.y + 0.3, tmp.z);
      label.quaternion.copy(camera.quaternion);
      const m = (label as THREE.Mesh & { fillOpacity?: number }).fillOpacity;
      if (m !== undefined)
        (label as THREE.Mesh & { fillOpacity: number }).fillOpacity = st.fade * 0.9;
    }
  });

  return (
    <>
      <points geometry={geometry} material={material} frustumCulled={false} renderOrder={5} />
      {showLabels &&
        skillIds.map((sid, s) => (
          <Text
            font={TEXT_FONT}
            key={sid}
            ref={(o) => {
              labelRefs.current[s] = o;
            }}
            fontSize={0.2}
            color={`#${skillColor(sid).getHexString()}`}
            anchorX="center"
            anchorY="bottom"
            renderOrder={6}
            material-depthWrite={false}
            material-toneMapped={false}
            fillOpacity={0}
          >
            {skillName(sid)}
          </Text>
        ))}
      {showLabels && more > 0 && (
        <Text
          font={TEXT_FONT}
          ref={moreRef}
          fontSize={0.2}
          color="#C9D3D0"
          anchorX="center"
          anchorY="top"
          renderOrder={6}
          material-depthWrite={false}
          material-toneMapped={false}
          fillOpacity={0}
        >{`+${more} more`}</Text>
      )}
    </>
  );
}
