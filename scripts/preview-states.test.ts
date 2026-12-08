import assert from 'node:assert/strict';
import { test } from 'node:test';
import { registerHooks } from 'node:module';
// Match Vite’s extensionless import resolution for this client fixture.
registerHooks({ resolve(specifier, context, next) {
  return next(specifier === '../shared/cascade' ? new URL('../src/shared/cascade.ts', import.meta.url).href : specifier, context);
} });
const { mockState, mockResponse, readScenario } = await import('../src/client/mockStates.ts');
test('preview results are coherent resolver outcomes, not fabricated badges', () => {
  for (const [state, tipped, joined, pivotal, delta] of [
    ['pivotal', true, true, true, 25], ['joined', true, true, false, 10],
    ['holdout-tip', true, false, false, -5], ['fizzle-joined', false, true, false, -10],
    ['fizzle-held', false, false, false, 5],
  ] as const) {
    const day = mockState(state).yesterday!;
    assert.equal(day.resolution.tipped, tipped, state);
    assert.equal(day.mine!.joined, joined, state);
    assert.equal(day.mine!.pivotal, pivotal, state);
    assert.equal(day.mine!.delta, delta, state);
    assert.equal(day.resolution.players, day.resolution.townsfolk + 1);
  }
  assert.equal(mockState('first').yesterday!.mine, null);
  assert.equal(mockState('no-history').yesterday, null);
  assert.equal(mockResponse('forecast-tip', 40).forecast.tipped, true);
  assert.equal(mockResponse('forecast-fizzle', 40).forecast.tipped, false);
  assert.deepEqual(mockResponse('forecast-tip', 40).forecast.thresholdHistogram, []);
  assert.equal(readScenario('?state=pivotal'), null);
  assert.equal(readScenario('?mock&state=pivotal'), 'pivotal');
  assert.equal(readScenario('?mock&state=unknown'), null);
});
