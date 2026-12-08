import type { Resolution } from '../../../shared/types';
type Beat = {
  kind: 'quiet' | 'wave' | 'hold' | 'final';
  joined: number;
  step: number | null;
  ms: number;
};
export function score(resolution: Resolution): Beat[] {
  const { steps, players, tipBarPct, tipped, joined } = resolution;
  const target = Math.ceil((players * tipBarPct) / 100);
  const beats: Beat[] = [{ kind: 'quiet', joined: 0, step: null, ms: 650 }];
  const weight = steps.reduce((sum, _, i) => sum + 1 / (1 + i * 0.1), 0);
  steps.forEach((s, i) => {
    const prior = beats[beats.length - 1]!;
    if (tipped && prior.joined < target && s.joined >= target)
      beats.push({ kind: 'hold', joined: prior.joined, step: prior.step, ms: 650 });
    beats.push({
      kind: 'wave',
      joined: s.joined,
      step: s.step,
      ms: Math.round(4500 / (weight * (1 + i * 0.1))),
    });
  });
  beats.push({ kind: 'final', joined, step: null, ms: 0 });
  return beats;
}
