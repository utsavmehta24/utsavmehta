/* eslint-disable react-hooks/immutability -- three.js objects and typed arrays are mutated imperatively inside useFrame */
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber';
import { Billboard, Html, Text } from '@react-three/drei';
import { TEXT_FONT } from '../fonts';
import { PROJECTS, type ProjectDomain } from '@/data/profile';
import { useStore, type FocusTarget } from '@/state/store';
import { STAGE_PROGRESS } from '../world';
import GraphEdges from './GraphEdges';
import Lineage from './Lineage';
import { DOMAIN_COLOR, SODIUM, getLayout, selectionFocus } from './layout';
import { graphState } from './state';
import vert from '@/shaders/graph-node.vert.glsl?raw';
import frag from '@/shaders/graph-node.frag.glsl?raw';
import edgeVert from '@/shaders/graph-node-edge.vert.glsl?raw';
import edgeFrag from '@/shaders/graph-node-edge.frag.glsl?raw';

const DOMAINS: ProjectDomain[] = ['ml', 'data', 'analytics', 'devops', 'fullstack'];
const SHOW_FROM = STAGE_PROGRESS.model[0] - 0.1;
const SHOW_TO = STAGE_PROGRESS.model[1] + 0.08;
const BASE_SIZE = 0.4;
const FEATURED_SIZE = BASE_SIZE * 1.5;
const DIM = 0.35;

function makeGeometry(domain: ProjectDomain): THREE.BufferGeometry {
  switch (domain) {
    case 'ml':
      return new THREE.IcosahedronGeometry(1, 0);
    case 'data':
      return new THREE.CylinderGeometry(0.85, 0.85, 1.0, 10, 1);
    case 'analytics':
      return new THREE.DodecahedronGeometry(1, 0);
    case 'devops':
      return new THREE.TorusKnotGeometry(0.62, 0.2, 48, 6);
    case 'fullstack':
      return new THREE.BoxGeometry(1.35, 1.35, 1.35);
  }
}

/** Featured projects use 1.5x size. */
const sizeOf = (featured: boolean) => (featured ? FEATURED_SIZE : BASE_SIZE);

interface DomainMesh {
  domain: ProjectDomain;
  mesh: THREE.InstancedMesh;
  geometry: THREE.BufferGeometry;
  material: THREE.ShaderMaterial;
  lines: THREE.LineSegments;
  lineGeometry: THREE.InstancedBufferGeometry;
  lineMaterial: THREE.ShaderMaterial;
  state: THREE.InstancedBufferAttribute;
  /** instanceId -> node index */
  nodes: number[];
}

interface FadeText extends THREE.Mesh {
  fillOpacity?: number;
  outlineOpacity?: number;
}

/** Small billboarded project title next to a node the AI is pointing at; fades in while focused. */
function FocusLabel({ title, position }: { title: string; position: [number, number, number] }) {
  const ref = useRef<FadeText>(null);
  useFrame((_, delta) => {
    const t = ref.current;
    if (!t) return;
    const cur = t.fillOpacity ?? 0;
    const next = Math.min(1, cur + Math.min(delta, 0.1) * 3.5);
    t.fillOpacity = next;
    t.outlineOpacity = next * 0.9;
  });
  return (
    <Billboard position={[position[0], position[1] - 0.95, position[2]]}>
      <Text
        ref={ref}
        font={TEXT_FONT}
        fontSize={0.3}
        color="#F2F6F4"
        anchorX="center"
        anchorY="top"
        fillOpacity={0}
        outlineWidth={0.03}
        outlineColor="#10161F"
        outlineOpacity={0}
        maxWidth={5}
        textAlign="center"
      >
        {title}
      </Text>
    </Billboard>
  );
}

/** MODEL stage: projects as a force-directed 3D graph with upstream lineage. */
export default function ProjectsGraph() {
  const layout = useMemo(() => getLayout(), []);
  const hoveredNodeId = useStore((s) => s.hoveredNodeId);
  const selectedProjectId = useStore((s) => s.selectedProjectId);
  const focusNodeIds = useStore((s) => s.focusNodeIds);
  const camera = useThree((s) => s.camera);
  const size = useThree((s) => s.size);

  const groupRef = useRef<THREE.Group>(null);
  const tipRef = useRef<THREE.Group>(null);
  const tipDivRef = useRef<HTMLDivElement>(null);
  const tipProj = useMemo(() => new THREE.Vector3(), []);
  const interactive = useRef(false);

  // ---- instanced meshes, one per domain (distinct geometry + colour each)
  const timeUniform = useMemo(() => ({ value: 0 }), []);
  const domainMeshes = useMemo<DomainMesh[]>(() => {
    const out: DomainMesh[] = [];
    for (const domain of DOMAINS) {
      const nodes = layout.nodes.filter((n) => n.domain === domain).map((n) => n.index);
      if (nodes.length === 0) continue;
      const geometry = makeGeometry(domain);
      const stateArr = new Float32Array(nodes.length * 2);
      for (let i = 0; i < nodes.length; i++) stateArr[i * 2] = 1;
      const state = new THREE.InstancedBufferAttribute(stateArr, 2);
      state.setUsage(THREE.DynamicDrawUsage);
      geometry.setAttribute('aState', state);
      const material = new THREE.ShaderMaterial({
        vertexShader: vert,
        fragmentShader: frag,
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: DOMAIN_COLOR[domain] },
          uRim: { value: SODIUM },
          uTime: timeUniform,
        },
      });
      const mesh = new THREE.InstancedMesh(geometry, material, nodes.length);
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      mesh.frustumCulled = false;
      mesh.renderOrder = 2;

      // Crease lines: the same instance matrices and state drive an instanced LineSegments.
      const edges = new THREE.EdgesGeometry(geometry, 30);
      const lineGeometry = new THREE.InstancedBufferGeometry();
      lineGeometry.setAttribute('position', edges.getAttribute('position'));
      lineGeometry.setAttribute('instanceMatrix', mesh.instanceMatrix);
      lineGeometry.setAttribute('aState', state);
      lineGeometry.instanceCount = nodes.length;
      edges.dispose();
      const lineMaterial = new THREE.ShaderMaterial({
        vertexShader: edgeVert,
        fragmentShader: edgeFrag,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uColor: { value: DOMAIN_COLOR[domain] },
          uRim: { value: SODIUM },
          uTime: timeUniform,
        },
      });
      const lines = new THREE.LineSegments(lineGeometry, lineMaterial);
      lines.frustumCulled = false;
      lines.renderOrder = 3;
      lines.raycast = () => {}; // picking uses the solid mesh
      out.push({
        domain,
        mesh,
        geometry,
        material,
        lines,
        lineGeometry,
        lineMaterial,
        state,
        nodes,
      });
    }
    return out;
  }, [layout, timeUniform]);

  /** node index -> where it lives */
  const slotOf = useMemo(() => {
    const m: { dm: number; inst: number }[] = new Array(layout.nodes.length);
    domainMeshes.forEach((d, di) => d.nodes.forEach((ni, inst) => (m[ni] = { dm: di, inst })));
    return m;
  }, [domainMeshes, layout]);

  useEffect(
    () => () => {
      for (const d of domainMeshes) {
        d.geometry.dispose();
        d.material.dispose();
        d.lineGeometry.dispose();
        d.lineMaterial.dispose();
        d.mesh.dispose();
      }
    },
    [domainMeshes],
  );

  // ---- per-node animated values (preallocated)
  const anim = useMemo(() => {
    const n = layout.nodes.length;
    return {
      scale: new Float32Array(n).fill(1),
      scaleT: new Float32Array(n).fill(1),
      bri: new Float32Array(n).fill(1),
      briT: new Float32Array(n).fill(1),
      rim: new Float32Array(n),
      rimT: new Float32Array(n),
      spin: Float32Array.from({ length: n }, (_, i) => 0.15 + ((i * 0.37) % 0.25)),
      phase: Float32Array.from({ length: n }, (_, i) => i * 1.31),
      edgeGlow: new Float32Array(Math.max(1, layout.edges.length)).fill(0.7),
      edgeGlowT: new Float32Array(Math.max(1, layout.edges.length)).fill(0.7),
      dirty: true,
      key: '',
      skillSets: PROJECTS.map((p) => new Set(p.skillIds)),
    };
  }, [layout]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Register positions so the camera, the AI agent and the skills constellation can find nodes.
  useEffect(() => {
    const { registerNodePosition } = useStore.getState();
    for (const n of layout.nodes) registerNodePosition(n.id, n.position);
  }, [layout]);

  // Initial matrices + bounding spheres so raycasting works before the first animated frame.
  useLayoutEffect(() => {
    domainMeshes.forEach((d) => {
      d.nodes.forEach((ni, inst) => {
        const node = layout.nodes[ni];
        dummy.position.fromArray(node.position);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.setScalar(sizeOf(node.featured));
        dummy.updateMatrix();
        d.mesh.setMatrixAt(inst, dummy.matrix);
      });
      d.mesh.instanceMatrix.needsUpdate = true;
      d.mesh.computeBoundingSphere();
    });
  }, [domainMeshes, layout, dummy]);

  // ---- camera: selection and AI focus both drive the store's focusTarget
  const ownedTarget = useRef<FocusTarget | null>(null);
  useEffect(() => {
    const { setFocusTarget } = useStore.getState();
    const narrow = window.innerWidth < 1024;
    let target: FocusTarget | null = null;

    if (selectedProjectId && layout.indexById[selectedProjectId] !== undefined) {
      target = selectionFocus(layout.nodes[layout.indexById[selectedProjectId]].position, narrow);
    } else if (focusNodeIds.length > 0) {
      const pts = focusNodeIds
        .map((id) => layout.indexById[id])
        .filter((i): i is number => i !== undefined)
        .map((i) => layout.nodes[i].position);
      if (pts.length > 0) {
        const c = new THREE.Vector3();
        pts.forEach((p) => c.add(new THREE.Vector3().fromArray(p)));
        c.multiplyScalar(1 / pts.length);
        let r = 1.5;
        const tmp = new THREE.Vector3();
        pts.forEach((p) => (r = Math.max(r, tmp.fromArray(p).distanceTo(c))));
        const fov = (camera as THREE.PerspectiveCamera).fov ?? 45;
        const tanHalf = Math.tan((fov * Math.PI) / 360);
        const aspect = Math.max(0.4, window.innerWidth / window.innerHeight);
        // Frame inside the part of the screen the chat dock leaves free:
        // phones: the top ~35% (bottom sheet); desktop: the left of the 380px right dock.
        const sheet = window.innerWidth < 768;
        const freeX = sheet ? 1 : Math.max(0.5, 1 - 400 / window.innerWidth);
        const freeY = sheet ? 0.35 : 1;
        const need = r + (sheet ? 1.2 : 2);
        const dFit = Math.max(need / (tanHalf * freeY), need / (tanHalf * aspect * freeX));
        const d = THREE.MathUtils.clamp(dFit, 12, 36);
        const halfH = d * tanHalf;
        const halfW = halfH * aspect;
        // Move the look target so the cluster centre lands mid-way through the free region.
        const lx = c.x + (1 - freeX) * halfW; // free region centre is left of screen centre
        const ly = c.y - (1 - freeY) * halfH; // free region centre is above screen centre
        target = {
          position: [lx + r * 0.15, ly + r * 0.2 + 0.8, c.z + d],
          lookAt: [lx, ly, c.z],
        };
      }
    }

    if (target) {
      ownedTarget.current = target;
      setFocusTarget(target);
    } else if (ownedTarget.current) {
      // Only clear a target we set ourselves.
      if (useStore.getState().focusTarget === ownedTarget.current) setFocusTarget(null);
      ownedTarget.current = null;
    }
  }, [selectedProjectId, focusNodeIds, layout, camera]);

  useEffect(
    () => () => {
      document.body.style.cursor = '';
      const { focusTarget, setFocusTarget } = useStore.getState();
      if (ownedTarget.current && focusTarget === ownedTarget.current) setFocusTarget(null);
    },
    [],
  );

  // ---- dev/preview-only debug hook for QA scripts
  useEffect(() => {
    if (!(import.meta.env.DEV || window.location.search.includes('debug'))) return;
    const v = new THREE.Vector3();
    (window as unknown as { __graphDebug?: unknown }).__graphDebug = {
      nodes: layout.nodes.map((n) => ({ id: n.id, p: n.position })),
      setFocus: (ids: string[]) => useStore.getState().setFocusNodeIds(ids),
      project(id: string): { x: number; y: number } | null {
        const i = layout.indexById[id];
        if (i === undefined) return null;
        v.fromArray(layout.nodes[i].position).project(camera);
        return { x: ((v.x + 1) / 2) * size.width, y: ((1 - v.y) / 2) * size.height };
      },
    };
    return () => {
      delete (window as unknown as { __graphDebug?: unknown }).__graphDebug;
    };
  }, [layout, camera, size]);

  // ---- per frame
  useFrame((_, delta) => {
    const group = groupRef.current;
    if (!group) return;
    const st = useStore.getState();
    const p = st.progress;
    const inRange = p >= SHOW_FROM && p <= SHOW_TO;
    const vis = inRange || st.selectedProjectId !== null || st.focusNodeIds.length > 0;
    group.visible = vis;
    graphState.visible = vis;
    interactive.current = vis && (inRange || st.stage === 'model');
    if (!vis) {
      if (st.hoveredNodeId) st.setHoveredNodeId(null); // no stale tooltip once the graph is gone
      return;
    }

    const reduced = st.reducedMotion;
    graphState.motion = reduced ? 0.12 : 1;
    graphState.clock += delta;
    timeUniform.value = graphState.clock;

    // Recompute targets only when an input changed.
    const key = `${st.hoveredNodeId}|${st.hoveredSkillId}|${st.selectedProjectId}|${st.focusNodeIds.join(',')}`;
    if (key !== anim.key) {
      anim.key = key;
      const hi = st.hoveredNodeId ? layout.indexById[st.hoveredNodeId] : undefined;
      const si = st.selectedProjectId ? layout.indexById[st.selectedProjectId] : undefined;
      const skill = st.hoveredSkillId;
      const focusSet = st.focusNodeIds.length > 0 ? new Set(st.focusNodeIds) : null;
      const n = layout.nodes.length;
      for (let i = 0; i < n; i++) {
        let b = 1;
        let s = 1;
        let r = 0;
        if (hi !== undefined) {
          if (i === hi) {
            b = 1.3;
            s = 1.15;
          } else {
            let shared = false;
            for (const sk of layout.nodes[i].skillIds) {
              if (anim.skillSets[hi].has(sk)) {
                shared = true;
                break;
              }
            }
            b = shared ? 1 : DIM;
          }
        } else if (skill) {
          if (anim.skillSets[i].has(skill)) {
            b = 1.3;
            s = 1.1;
          } else b = 0.5;
        } else if (focusSet) {
          if (focusSet.has(layout.nodes[i].id)) {
            b = 1.12;
            r = 1;
            s = 1.1;
          } else b = DIM;
        }
        if (si === i) {
          b = Math.max(b, 1.25);
          s = Math.max(s, 1.15);
        }
        anim.briT[i] = b;
        anim.scaleT[i] = s;
        anim.rimT[i] = r;
      }
      for (let e = 0; e < layout.edges.length; e++) {
        const { a, b } = layout.edges[e];
        let g = 0.7;
        if (hi !== undefined) g = a === hi || b === hi ? 1.6 : 0.2;
        else if (skill)
          g = anim.skillSets[a].has(skill) && anim.skillSets[b].has(skill) ? 1.4 : 0.25;
        else if (focusSet)
          g = focusSet.has(layout.nodes[a].id) && focusSet.has(layout.nodes[b].id) ? 1.5 : 0.25;
        else if (si !== undefined) g = a === si || b === si ? 1.3 : 0.6;
        anim.edgeGlowT[e] = g;
      }
      anim.dirty = true;
    }

    // Damp toward targets.
    const k = reduced ? 1 : 1 - Math.exp(-delta * 9);
    let moving = false;
    const n = layout.nodes.length;
    const pulse = 0.65 + 0.35 * Math.sin(graphState.clock * 5);
    for (let i = 0; i < n; i++) {
      const ds = anim.scaleT[i] - anim.scale[i];
      const db = anim.briT[i] - anim.bri[i];
      const dr = anim.rimT[i] - anim.rim[i];
      if (Math.abs(ds) > 0.0005 || Math.abs(db) > 0.002 || Math.abs(dr) > 0.002) {
        anim.scale[i] += ds * k;
        anim.bri[i] += db * k;
        anim.rim[i] += dr * k;
        moving = true;
      }
    }
    for (let e = 0; e < layout.edges.length; e++) {
      anim.edgeGlow[e] += (anim.edgeGlowT[e] - anim.edgeGlow[e]) * k;
    }

    // Matrices change every frame while rotating; state attribute only while animating.
    const spinning = !reduced;
    if (spinning || moving || anim.dirty) {
      const t = graphState.clock;
      for (let i = 0; i < n; i++) {
        const node = layout.nodes[i];
        const slot = slotOf[i];
        const dm = domainMeshes[slot.dm];
        dummy.position.fromArray(node.position);
        if (spinning) {
          dummy.rotation.set(
            t * anim.spin[i] * 0.6 + anim.phase[i],
            t * anim.spin[i] + anim.phase[i] * 0.5,
            0,
          );
        } else {
          dummy.rotation.set(anim.phase[i], anim.phase[i] * 0.5, 0);
        }
        dummy.scale.setScalar(sizeOf(node.featured) * anim.scale[i]);
        dummy.updateMatrix();
        dm.mesh.setMatrixAt(slot.inst, dummy.matrix);
        const arr = dm.state.array as Float32Array;
        arr[slot.inst * 2] = anim.bri[i];
        arr[slot.inst * 2 + 1] = anim.rim[i] * pulse;
      }
      for (const dm of domainMeshes) {
        dm.mesh.instanceMatrix.needsUpdate = true;
        dm.state.needsUpdate = true;
      }
      anim.dirty = moving;
    }

    // Tooltip follows the hovered node.
    const tip = tipRef.current;
    if (tip && st.hoveredNodeId) {
      const hi = layout.indexById[st.hoveredNodeId];
      if (hi !== undefined) {
        const node = layout.nodes[hi];
        tip.position.set(node.position[0], node.position[1], node.position[2]);
        // Flip to the left of the node when it sits in the right ~30% of the screen.
        const div = tipDivRef.current;
        if (div) {
          tipProj.fromArray(node.position).project(camera);
          const flip = tipProj.x > 0.4;
          div.style.transform = flip
            ? 'translate(calc(-100% - 44px), -50%)'
            : 'translate(-50%, calc(-100% - 44px))';
        }
      }
    }
  });

  // ---- pointer handlers (one factory per domain mesh)
  const handlers = useMemo(
    () =>
      domainMeshes.map((dm) => ({
        onPointerMove: (e: ThreeEvent<PointerEvent>) => {
          if (!interactive.current || e.instanceId === undefined) return;
          e.stopPropagation();
          const ni = dm.nodes[e.instanceId];
          if (ni === undefined) return;
          const id = layout.nodes[ni].id;
          const s = useStore.getState();
          if (s.hoveredNodeId !== id) s.setHoveredNodeId(id);
          document.body.style.cursor = 'pointer';
        },
        onPointerOut: (e: ThreeEvent<PointerEvent>) => {
          if (e.instanceId === undefined) return;
          const ni = dm.nodes[e.instanceId];
          const s = useStore.getState();
          if (ni !== undefined && s.hoveredNodeId === layout.nodes[ni].id) s.setHoveredNodeId(null);
          document.body.style.cursor = '';
        },
        onClick: (e: ThreeEvent<MouseEvent>) => {
          if (!interactive.current || e.instanceId === undefined) return;
          e.stopPropagation();
          const ni = dm.nodes[e.instanceId];
          if (ni === undefined) return;
          useStore.getState().setSelectedProjectId(layout.nodes[ni].id);
        },
      })),
    [domainMeshes, layout],
  );

  const [tipProject, tipVisible] = useMemo(() => {
    const p = PROJECTS.find((x) => x.id === hoveredNodeId);
    return [p, !!p && selectedProjectId !== hoveredNodeId] as const;
  }, [hoveredNodeId, selectedProjectId]);

  return (
    <group ref={groupRef} visible={false}>
      {domainMeshes.map((dm, i) => (
        <primitive key={dm.domain} object={dm.mesh} {...handlers[i]} />
      ))}
      {domainMeshes.map((dm) => (
        <primitive key={`${dm.domain}-lines`} object={dm.lines} />
      ))}
      <GraphEdges glow={anim.edgeGlow} />
      <Lineage />
      {focusNodeIds.map((id) => {
        const i = layout.indexById[id];
        const project = PROJECTS.find((x) => x.id === id);
        if (i === undefined || !project) return null;
        return (
          <Suspense key={id} fallback={null}>
            <FocusLabel title={project.title} position={layout.nodes[i].position} />
          </Suspense>
        );
      })}
      <group ref={tipRef}>
        {tipProject && tipVisible && (
          <Html pointerEvents="none" zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
            <div ref={tipDivRef} className="graph-tip" role="presentation">
              <strong>{tipProject.title}</strong>
              <span>{tipProject.tagline}</span>
            </div>
          </Html>
        )}
      </group>
    </group>
  );
}
