import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { PROJECTS, PROJECT_DOMAINS, type ProjectDomain } from '@/data/profile';
import { useStore } from '@/state/store';
import { REGION_LABEL_POS, getLayout } from './layout';
import { STAGE_ANCHORS, STAGE_PROGRESS } from '../world';

const SHOW_FROM = STAGE_PROGRESS.model[0] - 0.02;
const SHOW_TO = STAGE_PROGRESS.model[1] + 0.02;
/** Labels need the map to be close enough to read: about 1.15x the resting camera distance. */
const MAP_CENTRE = new THREE.Vector3().copy(STAGE_ANCHORS.model).add(new THREE.Vector3(3.4, 0, 0));

/**
 * Always-on labels for the project map: a card under every node (domain, title and, for featured
 * work, the one-line tagline) and a large region name over each domain cluster. Nothing about a
 * project is hidden behind a click any more; clicking a card still opens the full panel.
 */
export default function NodeLabels() {
  const layout = useMemo(() => getLayout(), []);
  const hoveredNodeId = useStore((s) => s.hoveredNodeId);
  const selectedProjectId = useStore((s) => s.selectedProjectId);
  const rootRef = useRef<THREE.Group>(null);
  const shown = useRef(false);

  const regions = useMemo(
    () =>
      (Object.keys(PROJECT_DOMAINS) as ProjectDomain[])
        .filter((d) => REGION_LABEL_POS[d])
        .map((domain) => ({
          domain,
          count: layout.nodes.filter((n) => n.domain === domain).length,
          position: REGION_LABEL_POS[domain] as [number, number, number],
        })),
    [layout],
  );

  // While the 3D map exists, the DOM project list (its fallback) stays out of the way on desktop.
  useEffect(() => {
    document.documentElement.classList.add('has-graph');
    return () => document.documentElement.classList.remove('has-graph');
  }, []);

  // Show/hide by toggling a class on the DOM layer rather than re-rendering 16 portals.
  useFrame((state) => {
    const st = useStore.getState();
    // Labels only appear once the camera has settled on the map, so cards never slide
    // over each other while it is still flying in or out.
    const d = state.camera.position.distanceTo(MAP_CENTRE);
    const settled = d < 29.5 && d > 19;
    const vis =
      st.mode === 'immersive' &&
      st.progress >= SHOW_FROM &&
      st.progress <= SHOW_TO &&
      (st.selectedProjectId !== null || (settled && st.stage === 'model')) &&
      st.focusNodeIds.length === 0;
    if (vis !== shown.current) {
      shown.current = vis;
      document.documentElement.classList.toggle('graph-labels-on', vis);
    }
  });

  const hoveredSkills = useMemo(() => {
    const p = PROJECTS.find((x) => x.id === hoveredNodeId);
    return p ? new Set(p.skillIds) : null;
  }, [hoveredNodeId]);

  return (
    <group ref={rootRef}>
      {regions.map((r) => (
        <Html key={r.domain} position={r.position} zIndexRange={[8, 0]} pointerEvents="none">
          <div className="region-label" data-domain={r.domain} aria-hidden="true">
            {PROJECT_DOMAINS[r.domain].label}
            <span>{r.count}</span>
          </div>
        </Html>
      ))}
      {layout.nodes.map((n) => {
        const p = PROJECTS[n.index];
        const related =
          hoveredSkills && hoveredNodeId !== p.id && p.skillIds.some((s) => hoveredSkills.has(s));
        const state =
          hoveredNodeId === p.id || selectedProjectId === p.id
            ? 'active'
            : selectedProjectId
              ? 'dim'
              : hoveredNodeId
                ? related
                  ? 'related'
                  : 'dim'
                : 'idle';
        return (
          <Html
            key={p.id}
            position={[n.position[0] + (p.featured ? 1.15 : 0.8), n.position[1], n.position[2]]}
            zIndexRange={[10, 0]}
          >
            <button
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              className={`node-card${p.featured ? ' node-card--featured' : ''}`}
              data-state={state}
              data-domain={p.domain}
              style={{ '--i': n.index } as React.CSSProperties}
              onPointerEnter={() => useStore.getState().setHoveredNodeId(p.id)}
              onPointerLeave={() => {
                if (useStore.getState().hoveredNodeId === p.id)
                  useStore.getState().setHoveredNodeId(null);
              }}
              onClick={() => useStore.getState().setSelectedProjectId(p.id)}
            >
              {p.featured && (
                <span className="node-card__domain">
                  <em>Featured</em>
                </span>
              )}
              <strong className="node-card__title">{p.title}</strong>
              <span className="node-card__tagline">{p.tagline}</span>
            </button>
          </Html>
        );
      })}
    </group>
  );
}
