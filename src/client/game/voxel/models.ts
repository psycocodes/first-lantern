import type { Point } from './volume';
import { Model, mat as m, variation } from './volume';

export type HouseKind =
  | 'cottage'
  | 'inn'
  | 'bakery'
  | 'workshop'
  | 'keeper'
  | 'market'
  | 'store'
  | 'mill'
  | 'corner'
  | 'townhouse'
  | 'hillside';
export type LampSite = { model: Model; x: number; z: number; h: number; w: number };
export function lantern(a: Model, x: number, z: number, h: number, k = 1, lit = false) {
  a.box(x - k * 0.35, z - k * 0.35, h + k * 4, k * 0.7, k * 0.7, k * 1.7, m.iron);
  a.box(x - 2 * k, z - 1.75 * k, h, 4 * k, 3.5 * k, 0.9 * k, m.iron);
  a.box(x - 1.55 * k, z - 1.35 * k, h + 0.8 * k, 3.1 * k, 2.7 * k, 3 * k, lit ? m.amber : m.glass);
  if (lit) a.box(x - 0.7 * k, z + 1.35 * k, h + 1.2 * k, 1.2 * k, 0.2 * k, 2.2 * k, m.flame);
  for (const dx of [-1.8, 1.4])
    a.box(x + dx * k, z + 1.35 * k, h + 0.6 * k, 0.5 * k, 0.5 * k, 3.4 * k, m.iron);
  a.box(x - 2.15 * k, z - 1.9 * k, h + 3.9 * k, 4.3 * k, 3.8 * k, 0.85 * k, m.iron);
}
export function glazing(a: Model, x: number, z: number, h: number, w: number, lit: boolean) {
  const len = w * 1.35;
  a.box(x - 0.8, z - 0.2, h - 0.7, w + 1.6, 1.2, len + 1.4, m.dark);
  a.box(x, z + 0.9, h, w, 0.5, len, lit ? m.amber : m.glass);
  if (lit) a.box(x + 0.6, z + 1.42, h + 0.9, w * 0.38, 0.18, len * 0.76, m.flame);
  a.box(x + w * 0.46, z + 1.5, h, 0.85, 0.55, len, m.oak);
  a.box(x, z + 1.5, h + len * 0.53, w, 0.6, 0.85, m.oak);
  a.box(x - 1.6, z + 0.5, h - 1.8, w + 3.2, 2.4, 1.3, m.stone);
}
export function roof(
  a: Model,
  w: number,
  d: number,
  h: number,
  tile: string,
  seed: number,
  across = false
) {
  const span = across ? d : w,
    run = across ? w : d,
    rise = span * 0.43,
    half = span / 2 + 2.6;
  const pt = (s: number, r: number, y: number): readonly [number, number, number] =>
    across ? [r, s, h + y] : [s, r, h + y];
  for (const end of [0, run]) {
    a.plane(
      [pt(0, end, 0), pt(span, end, 0), pt(span / 2, end, rise)],
      m.plaster,
      end === run ? 0.88 : 0.77
    );
  }
  const courses = Math.max(3, Math.round(half / 4.6));
  for (const side of [-1, 1]) {
    const pos = (f: number) => span / 2 + side * half * (1 - f),
      height = (f: number) => -0.8 + (rise + 1) * f;
    const brightness = side === 1 ? (across ? 0.92 : 0.85) : across ? 1.16 : 1.09;
    a.plane(
      [
        pt(pos(0), -2.3, height(0)),
        pt(pos(0), run + 2.3, height(0)),
        pt(pos(1), run + 2.3, height(1)),
        pt(pos(1), -2.3, height(1)),
      ],
      tile,
      brightness * 0.71
    );
    for (let i = 0; i < courses; i++) {
      const low = i / courses,
        high = (i + 1) / courses;
      for (let r = -2.4, j = 0; r < run + 2.38; j++) {
        const dr = Math.min(run + 2.4 - r, j === 0 && i % 2 ? 3.7 : 7.5),
          r1 = r + 0.12,
          r2 = r + dr - 0.13;
        const y1 = height(low) + 1.15,
          y2 = height(high) + 0.2;
        const ink = variation(seed + i * 39 + j * 3) * brightness;
        a.plane(
          [pt(pos(low), r1, y1), pt(pos(low), r2, y1), pt(pos(high), r2, y2), pt(pos(high), r1, y2)],
          tile,
          ink
        );
        a.plane(
          [
            pt(pos(low), r1, y1 - 0.9),
            pt(pos(low), r2, y1 - 0.9),
            pt(pos(low), r2, y1),
            pt(pos(low), r1, y1),
          ],
          tile,
          ink * 0.73
        );
        a.plane(
          [
            pt(pos(low), r2, y1),
            pt(pos(high), r2, y2),
            pt(pos(high), r2, y2 - 0.7),
            pt(pos(low), r2, y1 - 0.9),
          ],
          tile,
          ink * 0.78
        );
        r += dr;
      }
    }
  }
  for (let r = -2.7; r < run + 2.7; r += 5.4) {
    const len = Math.min(5.25, run + 2.7 - r);
    if (across) a.box(r, span / 2 - 1.55, h + rise - 0.2, len, 3.1, 2.2, tile, variation(seed + r));
    else a.box(span / 2 - 1.55, r, h + rise - 0.2, 3.1, len, 2.2, tile, variation(seed + r));
  }
}
export function crate(a: Model, x: number, z: number, h: number, size = 6) {
  a.box(x, z, h, size, size, size, m.oak);
  a.box(x + 0.5, z + size, h + 0.7, size - 1, 0.45, 0.8, m.dark);
  a.rod(
    [x + 0.7, z + size + 0.3, h + 0.5],
    [x + size - 0.6, z + size + 0.3, h + size - 0.6],
    0.8,
    '#bc9565'
  );
  a.box(x + 0.5, z + size, h + size - 1.4, size - 1, 0.45, 0.8, m.dark);
}
function planter(a: Model, x: number, z: number, w: number) {
  a.box(x, z, 0, w, 3.8, 3.5, m.oak);
  for (let i = 1; i < w; i += 3) {
    a.box(x + i, z + 0.5, 3.3, 2.5, 2.3, 2.7, m.leaf);
    a.box(x + i + 0.2, z + 1, 5.6, 1.6, 1.4, 1.4, i % 2 ? m.tile : m.amber);
  }
}
export function chimneyMouth(w: number, d: number, h: number, seed: number): Point {
  return [w * (seed % 2 ? 0.24 : 0.72) + 2.4, d * 0.2 + 2.8, h + Math.max(12, w * 0.48) + 10.6];
}
export function house(
  a: Model,
  kind: HouseKind,
  w: number,
  d: number,
  h: number,
  seed: number
): LampSite[] {
  const sites: LampSite[] = [];
  const timber = kind === 'workshop' || kind === 'store',
    tile = kind === 'mill' || kind === 'store' ? '#626d70' : m.tile;
  a.box(-1.5, -1, 0, w + 3, d + 2, 3.2, m.slate);
  a.box(0, 0, 3, w, d, h - 3, timber ? '#a58f70' : m.lime);
  for (let z = 0; z < d; z += 8)
    a.box(w - 0.4, z + 0.2, 2, 1.2, Math.min(7.4, d - z), 3.8, m.stone, variation(seed + z));
  for (let x = 1; x < w; x += 7.4)
    a.box(x, d - 0.2, 2, Math.min(7, w - x), 1.3, 3.4, m.stone, variation(seed + x));
  // Sun-bleached blocks and quoins are individually cut only at the corners.
  for (let y = 7; y < h - 3; y += 5.3) {
    a.box(0.1, d - 0.2, y, 3.7, 1.0, 1.8, m.plaster, 0.98);
    a.box(w - 3.8, d - 0.1, y + 1, 3.7, 0.8, 2.3, m.plaster, 0.94);
  }
  a.box(-0.6, -0.5, h - 2, w + 1.5, d + 1.2, 2.1, m.dark);
  roof(
    a,
    w,
    d,
    h,
    tile,
    seed,
    kind === 'inn' || kind === 'market' || kind === 'keeper' || kind === 'townhouse'
  );
  // Small masonry repairs break up the broad sunlit wall without gridding every stone.
  for (let i = 0; i < 7; i++) {
    const fx = (i * 11 + seed * 3) % (w - 5),
      fy = 4 + ((i * 7 + seed) % (h - 8));
    a.box(fx, d + 0.05, fy, 3.2 + (i % 3), 0.25, 1.8, i % 2 ? '#c0a989' : '#d6c3a1');
  }
  if (kind === 'inn' || kind === 'townhouse') {
    const q = a.child(w * 0.62, d * 0.83, h + 3);
    q.box(0, 0, 0, 8, 6, 6, m.plaster);
    roof(q, 8, 6, 6, tile, seed + 1);
    glazing(q, 2.5, 6, 1, 2.6, false);
  }
  const mouth = chimneyMouth(w, d, h, seed),
    chimney = mouth[0] - 2.4,
    ch = mouth[2] - 10.6;
  a.box(chimney, d * 0.2, h - 1, 5.8, 6.5, ch - h + 9, m.lime);
  for (let i = 0; i < 3; i++)
    a.box(chimney + 0.6, d * 0.2 + 6.5, ch + 1 + i * 2.4, 2.5, 0.3, 0.7, m.stone);
  a.box(chimney - 0.6, d * 0.2 - 0.5, ch + 8, 7, 7.5, 2, m.brick);
  a.box(chimney + 0.6, d * 0.2 + 0.8, ch + 10, 3.5, 4, 0.6, m.dark);
  const doorAt = w * (kind === 'inn' ? 0.45 : 0.57),
    doorW = Math.min(9, w * 0.24);
  a.box(doorAt - 1, d, 3, doorW + 2, 1.2, 16, m.dark);
  a.box(doorAt, d + 0.8, 3, doorW, 1.2, 15, '#675440');
  a.box(doorAt + doorW * 0.79, d + 2, 10, 1.1, 0.8, 1, m.amber);
  for (let j = 0; j < 3; j++)
    a.box(doorAt - 2, d + 1 + j * 2.2, 0, doorW + 4, 2.4, 3 - j * 0.87, m.stone);
  const wx = w * 0.15,
    wy = Math.min(h - 13, 12),
    ww = Math.min(7, w * 0.23);
  glazing(a, wx, d, wy, ww, false);
  sites.push({ model: a, x: wx, z: d, h: wy, w: ww });
  if (h > 35) {
    for (const fx of [0.15, 0.64]) {
      glazing(a, w * fx, d, h - 14, ww, false);
      sites.push({ model: a, x: w * fx, z: d, h: h - 14, w: ww });
    }
    a.box(-0.4, d - 0.3, h - 17, w + 1, 1.5, 1.6, m.oak);
  }
  for (let j = 0; j < (d > 28 ? 2 : 1); j++) {
    const wz = d * (0.22 + j * 0.46);
    a.box(w + 0.05, wz, wy, 1, 5.8, 8, m.dark);
    a.box(w + 1, wz + 0.7, wy + 1, 0.25, 4.2, 6, m.glass);
    a.box(w + 1.2, wz + 2.5, wy + 0.8, 0.3, 0.7, 6.5, m.oak);
  }
  if (kind === 'bakery' || kind === 'market') {
    for (let j = 0; j < 5; j++)
      a.box(wx - 2 + j * 2.6, d + 0.4, wy + ww * 1.35 + 3, 2.6, 7, 1.6, j % 2 ? m.linen : m.tile);
    a.box(wx - 2, d + 5, wy - 2, 13, 3, 2, m.oak);
    for (let j = 0; j < 3; j++) a.box(wx + j * 3.4, d + 5, wy, 2.8, 2, 1.5, m.amber);
  }
  if (kind === 'inn' || kind === 'corner') {
    a.box(w - 0.6, d * 0.52, h * 0.55, 1.5, 10, 2, m.dark);
    a.box(w + 1, d * 0.52, h * 0.55, 6.6, 1, 1.5, m.dark);
    a.box(w + 5.3, d * 0.52, h * 0.55 - 7, 1.5, 5.7, 6, m.oak);
    for (let j = 0; j < 3; j++) a.box(w - 1 + j * 2.5, d - 1, h * 0.55 - 1, 1, 5, 5, m.dark);
  }
  planter(a, 2, d + 2, Math.max(7, w * 0.24));
  a.box(doorAt - 2, d + 1, 19, 1.1, 4.5, 1.2, m.iron);
  lantern(a, doorAt - 1.6, d + 5, 13.6, 0.8);
  if (timber) {
    for (const fx of [1, w * 0.47, w - 2]) a.box(fx, d + 0.2, 6, 1.5, 0.8, h - 7, m.oak);
    crate(a, w + 1, d * 0.92, 0);
  }
  if (kind === 'cottage' || kind === 'keeper') {
    for (let i = 0; i < 7; i++) {
      a.box(w - 4 - (i % 3) * 1.8, d + 0.5, 6 + i * 2.7, 2.5, 0.7, 3, m.moss, variation(seed + i));
    }
  }
  return sites;
}
export function tree(a: Model, size: number, seed: number, autumn = false) {
  const s = size / 20;
  a.box(-2 * s, -2 * s, 0, 4 * s, 4 * s, 16 * s, m.oak);
  a.rod([0, 0, 9 * s], [-6 * s, 0, 16 * s], 2.5 * s, m.oak);
  for (const [x, z, h, w, d, t] of [
    [-8, -5, 12, 10, 11, 8],
    [1, -5, 14, 8, 8, 9],
    [-4, 2, 15, 11, 8, 9],
    [-5, -3, 21, 10, 7, 6],
    [5, 0, 14, 5, 7, 5],
  ]) {
    a.box(
      x! * s,
      z! * s,
      h! * s,
      w! * s,
      d! * s,
      t! * s,
      autumn ? '#a48548' : m.moss,
      variation(seed + x! * 5)
    );
  }
}
export function tower(a: Model) {
  a.box(-14, -13, 0, 28, 26, 5, m.slate);
  for (const [w, h, b, col] of [
    [21, 13, 5, m.stone],
    [18, 17, 18, m.plaster],
    [16, 12, 35, m.tile],
    [14, 21, 47, m.plaster],
    [14, 4, 68, m.stone],
  ] as const)
    a.box(-w / 2, -w / 2, b, w, w, h, col);
  a.box(-10, -10, 72, 20, 20, 2.5, m.iron);
  a.box(-5.8, -5.8, 75, 11.6, 11.6, 10, m.glass);
  for (const x of [-7, 6]) for (const z of [-7, 6]) a.box(x, z, 74.5, 1.3, 1.3, 13, m.iron);
  for (const x of [-9.5, -3.4, 3, 9]) a.box(x, 9, 74.4, 0.8, 0.8, 4.6, m.iron);
  a.box(-10, 9, 78.4, 20, 1, 1, m.iron);
  a.box(9, -9, 78.4, 1, 19, 1, m.iron);
  a.box(-8.8, -8.8, 87, 17.6, 17.6, 2.6, m.iron);
  a.box(-6, -6, 89.5, 12, 12, 3, m.iron);
  a.box(-3, -3, 92, 6, 6, 2.7, m.iron);
  a.box(-0.5, -0.5, 94.5, 1, 1, 3, m.iron);
  for (const [h, z] of [
    [24, 9],
    [53, 7],
    [61, 7],
  ])
    a.box(-1.6, z!, h!, 3.2, 1, 4.3, m.glass);
}
export function resident(
  a: Model,
  id: number,
  t: number,
  active: boolean,
  role: 'lantern' | 'crate' | 'idle' = 'lantern'
) {
  const step = Math.sin(t),
    coat = ['#4e6978', '#a36547', '#68734c', '#48576a', '#ad9471'][id % 5]!,
    skin = ['#c5946f', '#d6a77c', '#ac7b5e'][id % 3]!;
  const lift = active ? 2.3 : 0;
  for (const sign of [-1, 1]) {
    const z = step * sign * 0.85;
    a.box(sign * 1.35 - 1, z, 0, 2.3, 2.9, 4.5, m.dark);
    a.box(sign * 1.35 - 1, z + 0.5, 0, 2.4, 3.5, 1.3, m.oak);
  }
  a.box(-2.8, -1, 4.3, 5.8, 3.8, 6, coat);
  a.box(-2.7, 2.8, 8.9, 5, 0.6, 1.2, id % 2 ? m.tile : m.linen);
  a.box(-2.3, -0.5, 10.2, 4.8, 4, 4.8, skin);
  a.box(-2.8, -0.8, 14.3, 5.8, 4.6, 2.6, coat);
  a.box(-2.7, 2.7, 14, 5.8, 2.3, 0.9, coat);
  a.box(0.4, 3.55, 12.4, 0.65, 0.2, 0.7, m.dark);
  a.box(-4.1, 0, 5.7, 1.8, 2.5, 4, coat);
  a.box(-4, 0.7, 4.8, 1.6, 1.9, 1.4, skin);
  a.box(2.7, 0.35, 6.8 + lift, 2, 2.6, 3.1, coat);
  a.box(3, 2, 6.6 + lift, 2.2, 2.6, 1.5, skin);
  if (role === 'crate') crate(a, 1, 3.4, 4.8, 4.5);
  if (role === 'lantern') lantern(a, 4.3, 5, 2.5 + lift, 0.74, active);
}
export function fishingBoat(a: Model, sail = true, wind = 0) {
  // Differently sized keel, strakes and gunwales taper the hull at bow and stern.
  for (let i = 0; i < 8; i++) {
    const half = [2.2, 4.4, 6.2, 7.3, 7.4, 6.8, 4.8, 2.1][i]!,
      x = i * 4.6 - 18;
    a.box(x, -half * 0.64, 0.5, 4.7, half * 1.28, 2.6, m.slate);
    a.box(x, -half, 2.8, 4.7, half * 2, 2.6, m.tile);
    a.box(x, -half, 5.3, 4.7, half * 2, 0.9, m.oak);
    for (const sign of [-1, 1]) a.box(x, sign * half - 0.6, 6, 4.8, 1.3, 1.6, m.lime);
  }
  for (const x of [-10, 4, 10]) a.box(x, -5, 6.3, 2, 10, 1.4, m.oak);
  if (!sail) return;
  a.box(-3, -0.8, 6, 1.5, 1.6, 32, m.oak);
  a.rod([-2, 0, 37], [-17, 0, 7], 0.65, m.linen);
  a.rod([-2, 0, 37], [17, 0, 7], 0.65, m.linen);
  const bands = 6;
  const belly = (i: number) => 1.1 + wind * Math.sin((i * Math.PI) / bands);
  for (let i = 0; i < bands; i++) {
    const h = 11 + i * 4,
      len = 16 - i * 2.25;
    a.plane(
      [
        [-1, 0, h],
        [len, belly(i), h + 1],
        [len - 2.2, belly(i + 1), h + 5],
        [-1, 0, h + 4],
      ],
      i === 2 ? m.tile : m.linen,
      1 - i * 0.015
    );
  }
  a.rod([-2, 0, 10], [17, 1, 11], 1.4, m.oak);
  a.plane(
    [
      [-4, 0, 31],
      [-4, 0, 13],
      [-13, 0, 12],
    ],
    m.linen,
    0.91
  );
}
