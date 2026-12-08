import test from 'node:test';
import assert from 'node:assert/strict';
import { beacon, clockSite, groundAt, plots, square } from '../src/client/game/voxel/terrain.ts';
import { project } from '../src/client/game/voxel/volume.ts';

test('every permanent building and square event stands on its full declared terrace', () => {
  function check(
    name: string,
    u: number,
    v: number,
    elevation: number,
    left: number,
    back: number,
    w: number,
    d: number,
    scale = 1
  ) {
    // Include both exact perimeter edges and sub-voxel samples throughout the interior.
    const nx = Math.ceil(w * scale * 2),
      nz = Math.ceil(d * scale * 2);
    for (let i = 0; i <= nx; i++)
      for (let j = 0; j <= nz; j++) {
        const [x, y] = project(u, v, (left + (w * i) / nx) * scale, (back + (d * j) / nz) * scale, 0);
        const actual = groundAt(x, y);
        if (actual !== elevation)
          assert.fail(
            `${name} at ${x.toFixed(2)}, ${y.toFixed(
              2
            )} has ground ${actual}; its footing is ${elevation}`
          );
      }
  }
  for (const [u, v, base, k, w, d, , , scale = 1] of plots)
    check(k, u, v, base, -1.5, -1, w + 3, d + 2, scale);
  check('lighthouse', beacon[0], beacon[1], beacon[2], -14, -13, 28, 26, beacon[3]);
  check('clock and bell tower', ...clockSite, -7, -7, 14, 14);
  check('barn', ...square, -15, -7, 33, 17);
  check('market and table', ...square, -18, 0, 43, 12);
  check('observatory', ...square, -10, -8, 21, 18);
});

test('permanent house foundations do not intersect each other', () => {
  const det = 0.86 * 0.43 + 0.5 * 0.25;
  const rectangles = plots.map(([u, v, , kind, w, d, , , s = 1]) => ({
    x: (0.43 * u + 0.5 * v) / det - 1.5 * s,
    z: (-0.25 * u + 0.86 * v) / det - s,
    w: (w + 3) * s,
    d: (d + 2) * s,
    name: kind + ' at ' + u,
  }));
  for (const [i, a] of rectangles.entries())
    for (const b of rectangles.slice(i + 1)) {
      assert.ok(
        a.x + a.w <= b.x || b.x + b.w <= a.x || a.z + a.d <= b.z || b.z + b.d <= a.z,
        `${a.name} overlaps ${b.name}`
      );
    }
});
