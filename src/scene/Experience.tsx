import { Canvas } from '@react-three/fiber';
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei';
import { useStore, type Quality } from '@/state/store';
import CameraRig from './CameraRig';
import Hero from './hero/Hero';
import HeroOrbs from './hero/HeroOrbs';
import Pipeline from './pipeline/Pipeline';
import ProjectsGraph from './projects/ProjectsGraph';
import Constellation from './skills/Constellation';
import Timeline from './timeline/Timeline';
import Contact from './contact/Contact';

const DPR: Record<Quality, number | [number, number]> = {
  high: [1, 2],
  medium: [1, 1.5],
  low: 1,
};

const DOWNGRADE: Record<Quality, Quality> = { high: 'medium', medium: 'low', low: 'low' };

export default function Experience() {
  const quality = useStore((s) => s.quality);
  const setQuality = useStore((s) => s.setQuality);

  return (
    <div aria-hidden="true" style={{ position: 'fixed', inset: 0, zIndex: 0 }}>
      <Canvas
        dpr={DPR[quality]}
        camera={{ fov: 45, near: 0.1, far: 200, position: [0, 1.2, 16] }}
        gl={{
          antialias: false,
          powerPreference: 'high-performance',
          alpha: true,
          premultipliedAlpha: false,
        }}
      >
        <PerformanceMonitor onDecline={() => setQuality(DOWNGRADE[useStore.getState().quality])} />
        <AdaptiveDpr pixelated={false} />
        <CameraRig />
        <Hero />
        <HeroOrbs />
        <Pipeline />
        <ProjectsGraph />
        <Constellation />
        <Timeline />
        <Contact />
      </Canvas>
    </div>
  );
}
