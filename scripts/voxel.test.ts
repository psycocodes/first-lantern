import test from 'node:test';
import assert from 'node:assert/strict';
import { face, W, type Point, type Surface } from '../src/client/game/voxel/volume.ts';
import { camera } from '../src/client/game/voxel/framing.ts';

test('a nearer miniature surface occludes a farther one in either drawing order', () => {
  const sample = (order: number[]) => {
    const s = { color: new Uint32Array(W * 20), depth: new Float32Array(W * 20).fill(-1000) } as Surface;
    for (const depth of order) {
      const points: Point[] = [
        [2, 2, depth],
        [8, 2, depth],
        [12, 2, depth],
        [12, 12, depth],
        [2, 12, depth],
      ];
      face(s, points, depth);
    }
    return s.color[5 * W + 5];
  };
  assert.equal(sample([3, 7]), 7);
  assert.equal(sample([7, 3]), 7);
});
test('lighthouse glass and the main hull stay inside the authored camera', () => {
  for (const [width, height] of [
    [320, 260],
    [360, 307],
    [390, 242],
    [768, 305],
    [880, 360],
    [928, 316],
  ] as const) {
    const f = camera(width, height);
    for (const [x, y] of [
      [627, 104],
      [520, 321],
    ] as const) {
      assert.ok(
        x >= f.x && x < f.x + f.w && y >= f.y && y < f.y + f.h,
        `anchor ${x},${y} at ${width}×${height}`
      );
    }
  }
});
