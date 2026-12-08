import { mockState, mockResponse, readScenario } from './mockStates';
import type { CommitResponse, InitResponse, ShareResponse } from '../shared/types';

// Add ?mock to the URL to run the screens without a Devvit server.
const mock = new URLSearchParams(location.search).has('mock');
export const mockScenario = readScenario(location.search);
let initialAttempts = 0;
let commitAttempts = 0;
let previewThreshold: number | null = null;
function previewInit(): Promise<InitResponse> {
  if (mockScenario === 'loading') return new Promise(() => {});
  if (mockScenario === 'error' && initialAttempts++ === 0) return Promise.reject(new Error('The harbor could not connect. Please try again.'));
  const state = mockScenario ?? 'first';
  const data = mockState(state);
  if (previewThreshold !== null) {
    data.myThreshold = previewThreshold;
    data.currentForecast = mockResponse(state, previewThreshold);
    data.commitments = 1;
  }
  return Promise.resolve(data);
}
function previewCommit(threshold: number): Promise<CommitResponse> {
  if (mockScenario === 'save-error' && commitAttempts++ === 0) return Promise.reject(new Error('Your call was not saved. Try again; your choice is still here.'));
  previewThreshold = threshold;
  return Promise.resolve(mockResponse(mockScenario ?? 'first', threshold));
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  const init: RequestInit = body === undefined ? {} : { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) };
  const res = await fetch(path, init);
  const data: unknown = await res.json().catch(() => null);
  if (!res.ok) throw new Error((data as { error?: string } | null)?.error ?? 'Please try again in a moment.');
  return data as T;
}

export const api = {
  init: () => (mock ? previewInit() : call<InitResponse>('/api/init')),
  commit: (day: number, threshold: number) =>
    mock ? previewCommit(threshold) : call<CommitResponse>('/api/commit', { day, threshold }),
  share: (day: number) => (mock ? Promise.resolve<ShareResponse>({ commentId: 't1_mock' }) : call<ShareResponse>('/api/share', { day })),
};

