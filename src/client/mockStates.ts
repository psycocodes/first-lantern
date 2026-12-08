import { crowdMood, outcomeFor, resolveCascade } from '../shared/cascade';
import type { Goal, InitResponse, CommitResponse } from '../shared/types.ts';

export const scenarios = [
  ['first', 'First visit', 'A seeded Cascade introduces the Crowd; today’s picker stays available.'],
  ['choose', 'Choose today', 'An unsaved Threshold. Move the flag or use the keyboard-friendly slider.'],
  ['forecast-tip', 'Saved · likely Tipped', 'A saved call and provisional outcome. Edit the Threshold to compare.'],
  ['forecast-fizzle', 'Saved · likely Fizzled', 'The Crowd currently stalls. This is a Forecast, not a final result.'],
  ['reset-soon', 'Reset approaches', 'A saved choice with one minute remaining.'],
  ['replay', 'Open your result', 'The real replay runs from its first Wave into a Pivotal result.'],
  ['paused', 'Paused Wave', 'Held at Wave 3. Resume to hear and see the rest of the Cascade.'],
  ['hold', 'The held beat', 'The moment before crossing the Goal’s tip mark. Resume to reveal.'],
  ['pivotal', 'Pivotal · +25', 'You joined, the Goal Tipped, and removing you makes it Fizzle.'],
  ['joined', 'Joiner · +10', 'The Goal Tipped and you joined, without a Pivotal bonus.'],
  ['holdout-tip', 'Holdout · −5', 'The Goal Tipped while you held out.'],
  ['fizzle-joined', 'Joiner · −10', 'You joined but the Crowd stopped short.'],
  ['fizzle-held', 'Holdout · +5', 'The Crowd Fizzled and your Threshold was never reached.'],
  ['no-history', 'No history yet', 'The first day with no resolved Cascade.'],
  ['loading', 'Loading', 'Waiting for the first response.'],
  ['error', 'Connection error', 'A failed initial load. Try again recovers to today.'],
  ['save-error', 'Save error', 'Commit fails once, preserves the choice, and succeeds on retry.'],
] as const;
export type Scenario = typeof scenarios[number][0];
export type PreviewBeat = 'start' | 'wave' | 'hold' | 'final';
export function readScenario(search: string): Scenario | null {
  const params = new URLSearchParams(search);
  const state = params.get('state');
  return params.has('mock') && scenarios.some(([id]) => id === state) ? state as Scenario : null;
}
export function previewBeat(state: Scenario | null): PreviewBeat | undefined {
  if (state === 'replay') return 'start';
  if (state === 'paused') return 'wave';
  if (state === 'hold') return 'hold';
  return state && ['pivotal', 'joined', 'holdout-tip', 'fizzle-joined', 'fizzle-held'].includes(state) ? 'final' : undefined;
}
export function resultScenario(state: Scenario | null) {
  return previewBeat(state) !== undefined;
}
const goal = (day: number): Goal => ({ day, dateISO: day === 12 ? '2026-12-09' : '2026-12-08',
  title: 'Light the lanterns on the hill', flavor: 'One light can bring the harbor together.', tipBarPct: 50 });
const cautious = [0, 0, 0, ...Array.from({ length: 9 }, (_, i) => Array(4).fill((i + 1) * 10)).flat(), 100];
const bold = [0, 0, 0, 0, ...Array.from({ length: 8 }, (_, i) => Array(4).fill((i + 1) * 10)).flat(), 100, 100, 100, 100];
function history(state: Scenario) {
  const threshold = state === 'holdout-tip' || state === 'fizzle-held' ? 100 : state === 'joined' ? 40 : 0;
  const town = state === 'joined' || state === 'holdout-tip' ? bold :
    state === 'fizzle-joined' ? Array(40).fill(50) : cautious;
  const resolution = resolveCascade(goal(11), town, [threshold]);
  return { goal: goal(11), resolution, mine: outcomeFor(resolution, threshold) };
}
export function mockResponse(state: Scenario, threshold: number): CommitResponse {
  const town = state === 'forecast-fizzle' ? cautious : bold;
  const result = resolveCascade(goal(12), town, [threshold]);
  return { commitments: 1, stats: { streak: 4, points: 35, played: 6 }, mine: outcomeFor(result, threshold),
    forecast: { ...result, steps: [], thresholdHistogram: [] } };
}
export function mockState(state: Scenario): InitResponse {
  const committed = ['forecast-tip', 'forecast-fizzle', 'reset-soon'].includes(state);
  const previous = history(state);
  const first = ['first', 'no-history'].includes(state);
  return { today: goal(12), myThreshold: committed ? 40 : null, commitments: committed ? 1 : 0,
    townsfolk: 40, mood: crowdMood(state === 'forecast-fizzle' ? cautious : bold),
    resetAtISO: new Date(Date.now() + (state === 'reset-soon' ? 60000 : 7 * 3600000)).toISOString(),
    username: 'preview_player', stats: { streak: first ? 0 : 3, points: first ? 0 : 35, played: first ? 0 : 5 },
    yesterday: state === 'no-history' ? null : { ...previous, mine: first ? null : previous.mine },
    ...(committed ? { currentForecast: mockResponse(state, 40) } : {}) };
}
