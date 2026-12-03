import { describe, expect, it } from 'vitest';
import { localMatch } from './localMatch';

describe('localMatch', () => {
  it('finds PlacementRisk AI for MLOps work', () => {
    const r = localMatch('show me your MLOps work');
    expect(r.focusNodeIds).toContain('placementrisk-ai');
  });

  it('is honest about Kafka (listed skill, no project)', () => {
    const r = localMatch('what did you build with Kafka?');
    expect(r.focusNodeIds).toEqual([]);
    expect(r.answer).toMatch(/none of .* projects uses/i);
  });

  it('finds RetailFlow for data engineering', () => {
    const r = localMatch('data engineering');
    expect(r.focusNodeIds).toContain('retailflow');
  });

  it('admits when nothing matches', () => {
    const r = localMatch('what is the weather on mars');
    expect(r.focusNodeIds).toEqual([]);
    expect(r.answer).toMatch(/don't have anything/);
  });
});
