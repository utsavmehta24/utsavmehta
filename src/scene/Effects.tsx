import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { useStore } from '@/state/store';

/**
 * Desktop-tier post effects only. Medium and low render straight to screen.
 * Depth of field is deliberately skipped: it needs a depth pass plus a blur pass at full
 * resolution, which is not worth risking 60fps on mid-range laptops. Bloom alone carries the glow.
 */
export default function Effects() {
  const quality = useStore((s) => s.quality);
  if (quality !== 'high') return null;
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        luminanceThreshold={0.6}
        luminanceSmoothing={0.2}
        mipmapBlur
        intensity={0.85}
        radius={0.7}
      />
      <Vignette offset={0.3} darkness={0.55} />
    </EffectComposer>
  );
}
