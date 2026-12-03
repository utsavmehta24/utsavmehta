import { useEffect, useRef } from 'react';
import { STAGES } from '@/data/profile';
import { useStore, type Stage } from '@/state/store';
import { scrollToStage } from '@/lib/scroll';

type RailStage = 'ingest' | 'transform' | 'model' | 'serve';
const RAIL: RailStage[] = ['ingest', 'transform', 'model', 'serve'];

/** The contact section is the tail of Serve, so Serve stays current there. */
function railStageFor(stage: Stage): RailStage | null {
  if (stage === 'hero') return null;
  return stage === 'contact' ? 'serve' : stage;
}

export default function ProgressRail() {
  const stage = useStore((s) => s.stage);
  const fill = useRef<HTMLDivElement>(null);
  const current = railStageFor(stage);

  useEffect(() => {
    const write = (p: number) => {
      if (fill.current) fill.current.style.transform = `scaleX(${p})`;
    };
    write(useStore.getState().progress);
    return useStore.subscribe((s) => write(s.progress));
  }, []);

  return (
    <nav aria-label="Pipeline stages" className="progress-rail">
      <ol>
        {RAIL.map((s, i) => (
          <li key={s}>
            <button
              type="button"
              onClick={() => scrollToStage(s)}
              aria-current={current === s ? 'step' : undefined}
            >
              <span className="progress-rail__num">{i + 1}</span> {STAGES[s].label}
            </button>
          </li>
        ))}
      </ol>
      <div className="progress-rail__track" aria-hidden="true">
        <div ref={fill} className="progress-rail__fill" />
      </div>
    </nav>
  );
}
