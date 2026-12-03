import { create } from 'zustand';

export type Stage = 'hero' | 'ingest' | 'transform' | 'model' | 'serve' | 'contact';
export type Mode = 'immersive' | 'recruiter';
export type Quality = 'high' | 'medium' | 'low';

export type Vec3Tuple = [number, number, number];

export interface FocusTarget {
  position: Vec3Tuple;
  lookAt: Vec3Tuple;
}

export interface AppState {
  /** Global scroll progress, 0..1. */
  progress: number;
  stage: Stage;
  focusNodeIds: string[];
  hoveredNodeId: string | null;
  /** Skill star under the pointer in the constellation (M6); projects using it light up. */
  hoveredSkillId: string | null;
  selectedProjectId: string | null;
  mode: Mode;
  quality: Quality;
  reducedMotion: boolean;
  /** True while the hero particle name is built and rendering (the DOM h1 then goes visually hidden). */
  heroParticlesReady: boolean;
  soundOn: boolean;
  /** When set, the camera flies here instead of following the scroll path. */
  focusTarget: FocusTarget | null;
  /** World positions of graph nodes, by node id (the projects graph registers these). */
  nodePositions: Record<string, Vec3Tuple>;

  setFocusTarget: (target: FocusTarget | null) => void;
  registerNodePosition: (id: string, pos: Vec3Tuple) => void;
  setProgress: (progress: number) => void;
  setStage: (stage: Stage) => void;
  setFocusNodeIds: (ids: string[]) => void;
  setHoveredNodeId: (id: string | null) => void;
  setHoveredSkillId: (id: string | null) => void;
  setSelectedProjectId: (id: string | null) => void;
  setMode: (mode: Mode) => void;
  setQuality: (quality: Quality) => void;
  setReducedMotion: (reduced: boolean) => void;
  setHeroParticlesReady: (ready: boolean) => void;
  setSoundOn: (on: boolean) => void;
}

export const useStore = create<AppState>()((set) => ({
  progress: 0,
  stage: 'hero',
  focusNodeIds: [],
  hoveredNodeId: null,
  hoveredSkillId: null,
  selectedProjectId: null,
  mode: 'immersive',
  quality: 'high',
  reducedMotion: false,
  heroParticlesReady: false,
  soundOn: false,
  focusTarget: null,
  nodePositions: {},

  setFocusTarget: (focusTarget) => set({ focusTarget }),
  registerNodePosition: (id, pos) =>
    set((s) => ({ nodePositions: { ...s.nodePositions, [id]: pos } })),
  setProgress: (progress) => set({ progress: Math.min(1, Math.max(0, progress)) }),
  setStage: (stage) => set({ stage }),
  setFocusNodeIds: (focusNodeIds) => set({ focusNodeIds }),
  setHoveredNodeId: (hoveredNodeId) => set({ hoveredNodeId }),
  setHoveredSkillId: (hoveredSkillId) => set({ hoveredSkillId }),
  setSelectedProjectId: (selectedProjectId) => set({ selectedProjectId }),
  setMode: (mode) => set({ mode }),
  setQuality: (quality) => set({ quality }),
  setReducedMotion: (reducedMotion) => set({ reducedMotion }),
  setHeroParticlesReady: (heroParticlesReady) => set({ heroParticlesReady }),
  setSoundOn: (soundOn) => set({ soundOn }),
}));
