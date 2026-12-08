import { outcomeFor, resolveCascade } from '../shared/cascade';
import type { CommitResponse, Goal, InitResponse, ShareResponse } from '../shared/types';

// Add ?mock to the URL to run the screens without a Devvit server.
const mock = new URLSearchParams(location.search).has('mock');

async function call<T>(path: string, body?: unknown): Promise<T> {
  const init: RequestInit = body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
  const res = await fetch(path, init);
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data as { error?: string } | null)?.error ?? 'Please try again in a moment.');
  return data as T;
}

export const api = {
  init: () => (mock ? Promise.resolve(mockInit()) : call<InitResponse>('/api/init')),
  commit: (day: number, threshold: number) =>
    mock ? Promise.resolve(mockCommit(threshold)) : call<CommitResponse>('/api/commit', { day, threshold }),
  share: (day: number) => (mock ? Promise.resolve<ShareResponse>({ commentId: 't1_mock' }) : call<ShareResponse>('/api/share', { day })),
};

const town = [0, 0, 0, 10, 20, 30, 40, 40, 40, 50, 50, 50, 50, 60, 60, 60, 70, 70, 90, 100];
const goal = (day: number, title: string): Goal => ({ day, dateISO: '2026-12-09', title, flavor: 'When enough of the town lifts a lantern, the hill glows until dawn.', tipBarPct: 50 });

function mockInit(): InitResponse {
  const yesterday = resolveCascade(goal(11, 'Raise the barn'), town, [30]);
  return {
    today: goal(12, 'Light the lanterns on the hill'), myThreshold: null, commitments: 17, mood: 'cautious',
    resetAtISO: new Date(Date.now() + 7 * 36e5).toISOString(), username: 'mock_player',
    yesterday: { goal: goal(11, 'Raise the barn'), resolution: yesterday, mine: outcomeFor(yesterday, 30) },
    stats: { streak: 3, points: 25, played: 4 },
  };
}

function mockCommit(threshold: number): CommitResponse {
  const forecast = resolveCascade(goal(12, ''), town, [threshold]);
  return { commitments: 18, stats: { streak: 4, points: 25, played: 5 }, forecast, mine: outcomeFor(forecast, threshold) };
}
