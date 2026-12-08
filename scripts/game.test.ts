import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gameStore } from '../src/server/game.ts';

// An in-memory adapter for the Redis operations used by gameStore. The
// gated exec test below interleaves a Reset with a pending Commitment.
function storage() {
  const strings = new Map<string, string>();
  const hashes = new Map<string, Record<string, string>>();
  let beforeExec: (() => Promise<void>) | undefined;
  const storage = {
    get: async (key: string) => strings.get(key),
    set: async (key: string, value: string, options: { nx?: boolean } = {}) => {
      if (options.nx && strings.has(key)) return '';
      strings.set(key, value);
      return 'OK';
    },
    hGetAll: async (key: string) => ({ ...hashes.get(key) }),
    hGet: async (key: string, field: string) => hashes.get(key)?.[field],
    hSet: async (key: string, data: Record<string, string>) => {
      hashes.set(key, { ...hashes.get(key), ...data });
      return Object.keys(data).length;
    },
    watch: async (key: string) => {
      const expected = strings.get(key);
      const writes: Array<() => Promise<number>> = [];
      return {
        multi: async () => {}, discard: async () => {}, unwatch: async () => {},
        hSet: async (key: string, data: Record<string, string>) => { writes.push(() => storage.hSet(key, data)); },
        exec: async () => {
          await beforeExec?.();
          return expected === strings.get(key) ? Promise.all(writes.map(fn => fn())) : [];
        },
      };
    },
  };
  return { db: storage, intercept: (fn: () => Promise<void>) => { beforeExec = fn; } };
}

test('commit, edit, Reset, score once and recover after missing multiple days', async () => {
  let day = 10;
  const { db } = storage();
  const game = gameStore(db, () => day);
  await game.seedHistory();
  const loggedOut = await game.init(undefined, undefined);
  assert.equal(loggedOut.yesterday?.resolution.townsfolk, 40);
  assert.equal(loggedOut.myThreshold, null);
  assert.equal(loggedOut.currentForecast, undefined);
  assert.deepEqual(loggedOut.stats, { streak: 0, played: 0, points: 0 });
  await game.commit('a', day, 100);
  const edit = await game.commit('a', day, 0);
  assert.equal(edit.commitments, 1);
  assert.equal(edit.forecast.players, 41);
  assert.deepEqual(edit.forecast.thresholdHistogram, []);
  assert.equal(edit.stats.streak, 1);
  const restored = await game.init('a', 'A');
  assert.deepEqual(restored.currentForecast, { mine: edit.mine, forecast: edit.forecast });
  assert.equal((await game.init('other', 'Other')).currentForecast, undefined);
  await game.commit('b', day, 60);
  day++;
  await assert.rejects(game.commit('b', day - 1, 10));
  await assert.rejects(game.commit('b', day, 11));
  const [left, right] = await Promise.all([game.init('a', 'A'), game.init('a', 'A')]);
  assert.deepEqual(left, right);
  assert.equal(left.stats.points, left.yesterday!.mine!.delta);
  assert.equal(left.yesterday?.resolution.players, 42);
  assert.equal(left.yesterday?.mine?.threshold, 0);
  assert.equal((await game.commit('a', day, 30)).stats.streak, 2);
  day += 3;
  const late = await game.init('a', 'A');
  assert.equal(late.stats.streak, 0);
  assert.equal(late.stats.played, 2);
  assert.equal((await game.init('a', 'A')).stats.points, late.stats.points);
  assert.equal((await game.init('b', 'B')).stats.played, 1);
});

test('Reset fences a concurrent edit; isolated mod test can advance independently', async () => {
  let day = 10;
  const { db, intercept } = storage();
  const live = gameStore(db, () => day);
  const testGame = gameStore(db, () => day, 'test:post:');
  await live.commit('a', day, 10);
  await testGame.commit('a', day, 80);
  intercept(async () => { day++; await live.resolvePast(day - 1); });
  await assert.rejects(live.commit('a', day, 90), /closed/);
  assert.equal((await live.init('a', 'A')).yesterday?.mine?.threshold, 10);
  assert.equal((await testGame.init('a', 'A')).yesterday?.mine?.threshold, 80);
});
