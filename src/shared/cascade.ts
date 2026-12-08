import type { Goal, Mood, MyOutcome, Resolution } from './types';

export function isThreshold(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value <= 100 && value % 10 === 0;
}

export function distribution(values: readonly number[]) {
  const bins = Array<number>(11).fill(0);
  for (const threshold of values) {
    if (!isThreshold(threshold)) throw new RangeError('Expected a Threshold in steps of ten');
    bins[threshold / 10]!++;
  }
  return bins;
}

// All players in a wave see the same previous joined count.
function waves(bins: readonly number[], players: number) {
  const steps: Resolution['steps'] = [];
  let joined = 0;
  let bucket = 0;
  while (bucket < bins.length) {
    const before = joined;
    while (bucket < bins.length && bucket * 10 * Math.max(1, players - 1) <= 100 * before) {
      joined += bins[bucket++]!;
    }
    if (joined === before) break;
    steps.push({ step: steps.length + 1, joined });
  }
  return { steps, joined };
}

export function resolveCascade(goal: Pick<Goal, 'day' | 'tipBarPct'>, townsfolk: number[], commitments: number[]): Resolution {
  const players = townsfolk.length + commitments.length;
  const bins = distribution([...townsfolk, ...commitments]);
  const result = waves(bins, players);
  return { day: goal.day, players, townsfolk: townsfolk.length, tipBarPct: goal.tipBarPct,
    ...result, tipped: players > 0 && result.joined * 100 >= goal.tipBarPct * players, thresholdHistogram: bins };
}

export function outcomeFor(resolution: Resolution, threshold: number): MyOutcome {
  const { steps, tipped, players, thresholdHistogram, tipBarPct } = resolution;
  const wave = steps.find((_, i) => threshold * Math.max(1, players - 1) <= 100 * (steps[i - 1]?.joined ?? 0));
  const joined = wave !== undefined;
  let pivotal = false;
  if (tipped && joined) {
    const without = [...thresholdHistogram];
    without[threshold / 10]!--;
    const others = players - 1;
    pivotal = others === 0 || waves(without, others).joined * 100 < tipBarPct * others;
  }
  const payoff = joined ? (tipped ? 10 : -10) : (tipped ? -5 : 5);
  return { threshold, joined, joinStep: wave?.step ?? null, pivotal, delta: payoff + (pivotal ? 15 : 0) };
}

export function crowdMood(thresholds: number[]): Mood {
  const mean = thresholds.reduce((sum, value) => sum + value, 0) / Math.max(1, thresholds.length);
  return mean < 40 ? 'bold' : mean > 50 ? 'cautious' : 'split';
}
