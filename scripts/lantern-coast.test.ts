import test from 'node:test';
import assert from 'node:assert/strict';
import { camera, signalAt, signalX } from '../src/client/game/rendering/pixel.ts';
import { score } from '../src/client/game/rendering/choreography.ts';
import { resolveCascade } from '../src/shared/cascade.ts';

test('flags stay on screen and map back to the same threshold at every crop', () => {
  for (const [w, h] of [
    [288, 190],
    [360, 420],
    [390, 250],
    [880, 410],
    [1024, 238],
  ]) {
    const frame = camera(w, h);
    for (let value = 0; value <= 100; value += 10) {
      const position = (signalX(frame, value) - frame.x) / frame.w;
      assert.ok(position > 0 && position < 1);
      assert.equal(signalAt(frame, position), value);
    }
    assert.equal(signalAt(frame, -1), 0);
    assert.equal(signalAt(frame, 2), 100);
  }
});

test('replay follows recorded waves and pauses only at the real crossing', () => {
  for (const thresholds of [[], [100, 100], [0], [0, 10, 30, 40, 50, 70], [0, 100, 100, 100]]) {
    const r = resolveCascade({ day: 1, tipBarPct: 60 }, thresholds, []);
    const beats = score(r);
    assert.deepEqual(
      beats.filter((b) => b.kind === 'wave').map(({ step, joined }) => ({ step, joined })),
      r.steps
    );
    assert.equal(beats.at(-1)?.joined, r.joined);
    const holds = beats.filter((b) => b.kind === 'hold');
    assert.equal(holds.length, Number(r.tipped));
    if (r.tipped) {
      const i = beats.indexOf(holds[0]!);
      assert.ok(beats[i]!.joined * 100 < 60 * r.players);
      assert.ok(beats[i + 1]!.joined * 100 >= 60 * r.players);
    }
    if (r.steps.length) assert.ok(beats.reduce((total, b) => total + b.ms, 0) >= 5000);
  }
});
