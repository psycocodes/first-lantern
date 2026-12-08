import type { redis } from '@devvit/web/server';
import type { CommitResponse, InitResponse, MyOutcome, Resolution, UserStats } from '../shared/types';
import { crowdMood, isThreshold, outcomeFor, resolveCascade } from '../shared/cascade.ts';
import { goalFor, startsAt, townsfolkFor, utcDay } from './days.ts';

type Storage = Pick<typeof redis, 'get' | 'set' | 'hGet' | 'hGetAll' | 'hSet' | 'watch'>;
type Participation = { threshold: number; outcome?: MyOutcome };
export class GameError extends Error {
  readonly status: 400 | 401 | 409 | 503;
  constructor(status: GameError['status'], message: string) {
    super(message);
    this.status = status;
  }
}

export function gameStore(db: Storage, currentDay = utcDay, prefix = '') {
  async function crowd(day: number) {
    const goal = goalFor(day);
    const humans = await db.hGetAll(`${prefix}commit:${day}`);
    const townsfolk = townsfolkFor(goal);
    const thresholds = Object.values(humans).map(Number);
    return { goal, humans, townsfolk, thresholds };
  }

  async function snapshot(day: number) {
    const { goal, humans, townsfolk, thresholds } = await crowd(day);
    return { resolution: resolveCascade(goal, townsfolk, thresholds), humans };
  }

  async function resolvePast(day: number): Promise<Resolution> {
    if (day >= currentDay()) throw new GameError(409, 'This Goal is still open.');
    const key = `${prefix}resolved:${day}`;
    const saved = await db.get(key);
    if (saved) return JSON.parse(saved);
    // A durable closing fence conflicts with in-flight Commit transactions.
    // Any reader can finish a paused Reset after the fence is in place.
    await db.set(`${prefix}closed:${day}`, '1', { nx: true });
    const { resolution } = await snapshot(day);
    await db.set(key, JSON.stringify(resolution), { nx: true });
    return resolution; // The fenced inputs are immutable for all contenders.
  }

  async function statsFor(user: string | undefined, today: number): Promise<UserStats> {
    if (!user) return { streak: 0, played: 0, points: 0 };
    // One field per participating day is also the scoring receipt. Re-running a
    // settlement replaces that field with the same award, including after a crash.
    const key = `${prefix}stats:${user}`;
    const days = await db.hGetAll(key);
    let points = 0;
    for (const [date, raw] of Object.entries(days)) {
      const day = Number(date);
      if (day >= today) continue;
      const entry: Participation = JSON.parse(raw);
      if (!entry.outcome) {
        const resolution = await resolvePast(day);
        const final = await thresholdFor(day, user);
        if (final === null) throw new Error('Missing Commitment for a participation record');
        entry.threshold = final;
        entry.outcome = outcomeFor(resolution, final);
        await db.set(`${prefix}outcome:${day}:${user}`, JSON.stringify(entry.outcome), { nx: true });
        await db.hSet(key, { [date]: JSON.stringify(entry) });
      }
      points += entry.outcome.delta;
    }
    let streak = 0;
    let cursor = days[today] ? today : today - 1;
    while (days[cursor--]) streak++;
    return { points, played: Object.keys(days).length, streak };
  }

  async function commit(user: string, day: number, threshold: number): Promise<CommitResponse> {
    if (!isThreshold(threshold)) throw new GameError(400, 'Choose a Threshold in steps of 10%.');
    const fence = `${prefix}closed:${day}`;
    const tx = await db.watch(fence);
    let queued = false;
    try {
      if (day !== currentDay() || await db.get(fence)) throw new GameError(409, 'Reset has passed. Refresh for today’s Goal.');
      await tx.multi();
      queued = true;
      await tx.hSet(`${prefix}commit:${day}`, { [user]: String(threshold) });
      await tx.hSet(`${prefix}stats:${user}`, { [day]: JSON.stringify({ threshold }) });
      const results = await tx.exec();
      if (!results?.length) throw new GameError(409, 'This Goal closed during your Commitment.');
    } catch (err) {
      if (queued) await tx.discard().catch(() => {});
      else await tx.unwatch().catch(() => {});
      throw err;
    }
    const { resolution, humans } = await snapshot(day);
    const actual = Number(humans[user]);
    const mine = outcomeFor(resolution, actual);
    // The exact Threshold distribution and per-wave counts are revealed at Reset.
    const forecast = { ...resolution, steps: [], thresholdHistogram: [] };
    return { commitments: Object.keys(humans).length, forecast, mine, stats: await statsFor(user, day) };
  }

  async function init(user: string | undefined, username: string | undefined): Promise<InitResponse> {
    const day = currentDay();
    const [current, yesterday, stats] = await Promise.all([
      crowd(day), resolvePast(day - 1), statsFor(user, day),
    ]);
    const previous = user ? await thresholdFor(day - 1, user) : null;
    const myThreshold = user && current.humans[user] !== undefined ? Number(current.humans[user]) : null;
    let currentForecast: InitResponse['currentForecast'];
    if (myThreshold !== null) {
      const result = resolveCascade(current.goal, current.townsfolk, current.thresholds);
      currentForecast = { mine: outcomeFor(result, myThreshold), forecast: { ...result, steps: [], thresholdHistogram: [] } };
    }
    return {
      ...(currentForecast && { currentForecast }), townsfolk: current.townsfolk.length,
      today: current.goal, commitments: current.thresholds.length,
      mood: crowdMood([...current.townsfolk, ...current.thresholds]),
      myThreshold,
      resetAtISO: startsAt(day + 1), username: username ?? null, stats,
      yesterday: { goal: goalFor(day - 1), resolution: yesterday,
        mine: previous == null ? null : outcomeFor(yesterday, Number(previous)) },
    };
  }

  async function seedHistory(day = currentDay()) {
    for (let offset = 3; offset > 0; offset--) await resolvePast(day - offset);
  }

  async function thresholdFor(day: number, user: string) {
    const raw = await db.hGet(`${prefix}commit:${day}`, user);
    return raw == null ? null : Number(raw);
  }

  return { init, commit, snapshot, resolvePast, seedHistory, thresholdFor };
}
