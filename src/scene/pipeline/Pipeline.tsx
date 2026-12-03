import { useFrame } from '@react-three/fiber';
import { scrollState } from '@/lib/scroll';
import { useStore } from '@/state/store';
import Streams from './Streams';
import Dust from './Dust';
import ValidationPlane from './ValidationPlane';
import { pipelineState } from './state';

/** Velocity (Lenis px/frame-ish units) that counts as "full pressure". */
const VELOCITY_FULL = 40;
/** Damping rates (1/s): pressure builds quickly, relaxes slowly. */
const RISE = 6;
const FALL = 1.6;

/**
 * Particle streams along the pipeline (M4). Owns the per-frame shared state:
 * damped scroll backpressure (motion principle 3), flow time and the visual clock.
 */
export default function Pipeline() {
  // Negative priority: runs before the layers read the state, and never takes over rendering.
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const reduced = useStore.getState().reducedMotion;
    const target = reduced ? 0 : Math.min(1, Math.abs(scrollState.velocity) / VELOCITY_FULL);
    const k = 1 - Math.exp(-(target > pipelineState.pressure ? RISE : FALL) * dt);
    pipelineState.pressure += (target - pipelineState.pressure) * k;
    const slow = reduced ? 0.1 : 1;
    pipelineState.flow += dt * slow * (1 + 1.4 * pipelineState.pressure);
    pipelineState.clock += dt * slow;
  }, -10);

  return (
    <group>
      <Streams />
      <ValidationPlane />
      <Dust />
    </group>
  );
}
