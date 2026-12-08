import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { isThreshold, outcomeFor, resolveCascade } from '../src/shared/cascade.ts';
import { goalFor, townsfolkFor, utcDay } from '../src/server/days.ts';

test('simultaneous waves, exact boundaries and counterfactual scoring', () => {
  const goal = { day: 7, tipBarPct: 50 };
  const result = resolveCascade(goal, [50, 100], [0]);
  assert.deepEqual(result.steps.map(step => step.joined), [1, 2, 3]);
  assert.deepEqual(outcomeFor(result, 0), { threshold: 0, joined: true, joinStep: 1, pivotal: true, delta: 25 });
  assert.equal(outcomeFor(resolveCascade(goal, [0, 0], [100]), 100).delta, 10);
  assert.equal(outcomeFor(resolveCascade(goal, [100, 100], [0]), 0).delta, -10);
  assert.equal(outcomeFor(resolveCascade(goal, [100], [100]), 100).delta, 5);
  assert.equal(outcomeFor(resolveCascade(goal, [0, 0, 100], [100]), 100).delta, -5);
  assert.equal(resolveCascade(goal, [], []).tipped, false);
  assert.equal(resolveCascade(goal, [], [0]).joined, 1);
  assert.equal(resolveCascade(goal, [], [100]).joined, 0);
  assert.equal(isThreshold(15), false);
  assert.equal(isThreshold('0'), false);
  assert.equal(utcDay(Date.parse('2026-12-09T00:00:00Z')) - utcDay(Date.parse('2026-12-08T23:59:59Z')), 1);
});

test('60 UTC days with one real First Domino; verify the crowd and target rates', () => {
  let tipped = 0;
  let pivotal = 0;
  for (let day = 1; day <= 60; day++) {
    const goal = goalFor(day);
    const crowd = townsfolkFor(goal);
    assert.equal(crowd.length, 40);
    assert.deepEqual(crowd, townsfolkFor(goal));
    const starterCount = crowd.filter(t => t === 0).length;
    assert.ok(starterCount >= 2 && starterCount <= 4);
    const result = resolveCascade(goal, crowd, [0]);
    tipped += Number(result.tipped);
    pivotal += Number(outcomeFor(result, 0).pivotal);
  }
  console.log(`60 days, one 0% real Commitment: ${tipped} Tipped, ${pivotal} pivotal`);
  assert.ok(tipped / 60 >= 0.4 && tipped / 60 <= 0.7);
  assert.ok(pivotal / 60 >= 0.35 && pivotal / 60 <= 0.65);
});
