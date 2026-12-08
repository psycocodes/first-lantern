import { goals } from '../../content/goals.ts';
import type { Goal } from '../shared/types';

const epoch = Date.UTC(2026, 11, 1);
const dayLength = 86_400_000;

export function utcDay(time = Date.now()) {
  return Math.floor((time - epoch) / dayLength) + 1;
}

export function startsAt(day: number) {
  return new Date(epoch + (day - 1) * dayLength).toISOString();
}

export function goalFor(day: number): Goal {
  const index = ((day - 1) % goals.length + goals.length) % goals.length;
  return { ...goals[index]!, day, dateISO: startsAt(day).slice(0, 10) };
}

function noise(seed: number) {
  let value = Math.imul(seed ^ 0x7ed55d16, 0x85ebca6b);
  value = Math.imul(value ^ (value >>> 13), 0xc2b2ae35);
  return (value ^ (value >>> 16)) >>> 0;
}

export function townsfolkFor(goal: Goal): number[] {
  // Shuffle ten daily profiles per block: five close calls, one natural tip,
  // four slower crowds. A new block changes the order without long dry spells.
  const block = Math.floor(goal.day / 10);
  const profiles = Array.from({ length: 10 }, (_, i) => i)
    .sort((a, b) => noise(block * 10 + a) - noise(block * 10 + b));
  const profile = profiles[((goal.day % 10) + 10) % 10]!;
  const gate = goal.tipBarPct / 10 - 1;
  const bins = Array<number>(11).fill(0);
  for (let i = 0; i < gate; i++) bins[i] = 4;
  if (profile < 5) bins[gate - 1] = 3;
  if (profile > 5) {
    bins[0] = 2 + (noise(goal.day) % 2);
    bins[1] = 2;
  }
  // A single extra starter unlocks the close-call gate. Later townsfolk
  // cluster at the harder thresholds with a few deliberately late holdouts.
  bins[gate] = 6;
  bins[10] = 2 + (noise(goal.day + 47) % 2);
  bins[9] = 2;
  let remaining = 40 - bins.reduce((a, b) => a + b, 0);
  for (let i = 0; remaining > 0; i++, remaining--) {
    const lower = Math.max(gate + 1, 4);
    bins[lower + (noise(goal.day * 61 + i) % (8 - lower))]!++;
  }
  return bins.flatMap((count, bucket) => Array<number>(count).fill(bucket * 10));
}
