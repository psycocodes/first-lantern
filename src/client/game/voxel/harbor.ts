import type { Light } from '../townTime';
import {
  W,
  H,
  Model,
  face,
  mat as m,
  mix,
  surface,
  tint,
  variation,
  type Point,
  type Spot,
  type Surface,
} from './volume';
import { house, tree, tower, crate, lantern, type HouseKind, type LampSite } from './models';
import type { Weather } from '../rendering/events';

export const beacon = [627, 215, 27, 1.16] as const;
export const square = [385, 225, 18] as const;
const tideLine = 166;
const atmospheres: Record<Weather, [string, string, string]> = {
  clear: ['#344866', '#9aa1a8', '#7b8d9c'],
  mist: ['#435773', '#abb1b0', '#82949d'],
  storm: ['#3c536a', '#91a0a3', '#64818d'],
  autumn: ['#536c80', '#ccaa8b', '#8e9b98'],
  night: ['#273950', '#7e909e', '#587789'],
  snow: ['#62768a', '#c1c7c2', '#809da4'],
};
function skyAndSea(s: Surface, weather: Weather, day: number, time: Light) {
  const [upper, haze, far] = atmospheres[weather],
    a = mix(
      tint(upper),
      tint(time === 'day' ? '#83c6db' : time === 'sunset' ? '#b98583' : '#152840'),
      0.83
    ),
    b = mix(
      tint(haze),
      tint(time === 'day' ? '#f5e8bd' : time === 'sunset' ? '#ffc483' : '#657e95'),
      0.83
    ),
    sea = tint(time === 'day' ? '#488b9a' : time === 'sunset' ? '#446c74' : '#203e54'),
    shallows = tint(time === 'day' ? '#83bcc1' : time === 'sunset' ? '#aa9b8c' : '#506781');
  let seed = (day + 45) * 65539;
  for (let y = 0; y < H; y++) {
    const water = y >= tideLine,
      base = water
        ? mix(shallows, sea, Math.min(1, 0.25 + (y - tideLine) / 165))
        : mix(a, b, Math.min(1, y / 175));
    const colors = [mix(base, 0xffffffff, 0.016), base, mix(base, 0xff000000, 0.018)];
    for (let x = 0; x < W; x++) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      s.color[y * W + x] = colors[(seed >>> 29) % 3]!;
    }
  }

  for (let row = 0; row < 3; row++) {
    const ink = mix(tint(far, 1.05 - row * 0.09), b, 0.38 - row * 0.06);
    for (let x = 0; x < W; x += 4) {
      const fade = Math.sin(x * 0.014 + row * 1.3),
        notch = Math.cos(x * 0.031 + row) * 0.31 + Math.sin(x * 0.055 - row) * 0.11;
      const relief = (row === 0 ? 16 : row === 1 ? 15 : 10) * Math.max(0, fade + notch);
      const y = 140 + row * 9 - Math.floor(relief / 2) * 2;
      for (let j = y; j < tideLine + 1; j++)
        for (let i = x; i < x + 4; i++) {
          const k = j * W + i;
          s.color[k] = ink;
          s.depth[k] = -900 + row;
        }
    }
  }
  for (let i = 0; i < 11; i++) {
    const x = ((i * 89 + day * 7) % 840) - 18,
      y = 27 + ((i * 23) % 68),
      w = 12 + (i % 4) * 7;
    const ink = mix(a, b, (time === 'day' ? 0.55 : 0.25) + y / 300);
    face(
      s,
      [
        [x, y, -988],
        [x + w, y, -988],
        [x + w, y + 3, -988],
        [x, y + 3, -988],
      ],
      ink
    );
    face(
      s,
      [
        [x + 7, y - 3, -988],
        [x + w - 3, y - 3, -988],
        [x + w - 3, y, -988],
        [x + 7, y, -988],
      ],
      ink
    );
  }
  if (time === 'night')
    for (let i = 0; i < 35; i++) {
      const x = (i * 73 + day * 13) % W,
        y = (i * 41 + 13) % 85;
      s.color[y * W + x] = tint('#b3bec2');
    }
}
function slab(s: Surface, outline: readonly Spot[], height: number, top: string, side: string) {
  const vertex = ([x, y]: Spot, h: number): Point => [x, y - 0.91 * h, 2 * y + 0.55 * h];
  for (let i = 0; i < outline.length; i++) {
    const a = outline[i]!,
      b = outline[(i + 1) % outline.length]!;
    face(
      s,
      [vertex(a, 0), vertex(b, 0), vertex(b, height), vertex(a, height)],
      tint(side, i % 2 ? 0.83 : 0.92)
    );
  }
  // All authored beaches are convex or monotone along the horizontal scanline.
  face(
    s,
    outline.map((p) => vertex(p, height)),
    tint(top)
  );
}
function quay(s: Surface, x: number, y: number, n: number, dx: number, dy: number, height: number) {
  for (let i = 0; i < n; i++) {
    const a = new Model(s, x + i * dx, y + i * dy);
    for (let j = 0; j < 3; j++)
      a.box(
        (j % 2) * 1.5,
        0,
        (j * height) / 3,
        12.1,
        7,
        height / 3 - 0.3,
        m.slate,
        variation(i * 13 + j * 5)
      );
    a.box(-0.5, -0.5, height, 13.2, 8, 0.95, m.stone, variation(i));
  }
}
export function bridge(a: Model) {
  const n = 15,
    step = 7.5;
  for (let i = 0; i < n; i++) {
    const arch = Math.sin((Math.PI * i) / (n - 1)),
      deck = 8 + arch * 13,
      clear = i > 2 && i < n - 3 ? arch * 19 : 0;
    a.box(i * step, -5, clear, step - 0.16, 13, Math.max(3, deck - clear + 3), m.slate, variation(i));
    a.box(i * step, 8, clear + 0.4, step - 0.35, 1.1, 3.8, m.stone, variation(i));
    if (i < 3 || i > 11)
      for (let h = 2; h < deck - 1; h += 4)
        a.box(i * step + 0.6, 8.2, h, step - 1.4, 0.7, 0.7, '#8b9290');
    a.box(i * step - 0.1, -5.5, deck + 2.7, step + 0.05, 14, 1.6, m.stone);
    for (const z of [-5.4, 7.3])
      a.box(
        i * step,
        z,
        deck + 4.2,
        step - 0.35,
        1.8,
        i % 4 === 0 ? 4.2 : 2.4,
        m.stone,
        variation(2 * i)
      );
  }
}
function pier(a: Model, len: number) {
  for (let x = 0; x < len; x += 4.7) {
    a.box(x, -4, 7, 4.5, 13, 2.1, m.oak, variation(Math.floor(x * 3)));
    if (Math.round(x / 4.7) % 3 === 0) {
      a.box(x, 7.8, 0, 2.4, 2.6, 13, m.oak, 0.9);
      a.box(x, -4, 0, 2.2, 2.2, 12, m.oak, 0.82);
    }
  }
  for (let i = 0; i < len - 15; i += 14.1) a.rod([i + 0.7, 9, 12], [i + 14.6, 9, 12], 0.7, '#a38f72');
}

function breakwater(s: Surface) {
  // An exposed granite shelf runs below the keeper's garden. Broad rocks below,
  // smaller joints and moss caps above follow the shape of the promontory.
  const lips: readonly Spot[] = [
    [515, 217],
    [531, 225],
    [556, 233],
    [581, 238],
    [611, 242],
    [642, 243],
    [674, 239],
    [700, 233],
    [722, 225],
    [738, 216],
  ];
  for (let i = 0; i < lips.length - 1; i++) {
    const [x, y] = lips[i]!,
      [xx, yy] = lips[i + 1]!;
    for (let j = 0; j < 4; j++) {
      const u = x + ((xx - x) * j) / 4,
        v = y + ((yy - y) * j) / 4,
        seed = i * 17 + j;
      const a = new Model(s, u, v),
        height = 4 + ((seed * 3) % 7);
      a.box(-3, -4, 0, 8 + (seed % 4), 8 + (seed % 3), height, m.slate, variation(seed));
      if (seed % 3 !== 0)
        a.box(-4, -8, height - 1, 7 + (seed % 3), 7, 4 + (seed % 3), m.stone, variation(seed + 4));
      if (i > 2 && i < 7 && j % 2 === 0) a.box(-6, -10, height + 2, 7.5, 6, 2.7, m.moss);
    }
  }
  for (let i = 0; i < 9; i++) {
    const a = new Model(s, 656 + i * 6.6, 200 + i * 0.72, 14);
    a.box(-3, -2, 0, 8, 8, 5 + (i % 3) * 2.6, m.slate, variation(i));
    a.box(-3, -2, 5 + (i % 3) * 2.6, 7, 7, 1.7, m.moss, variation(i));
  }
}
function shadeStone(s: Surface, weather: Weather, time: Light) {
  // Depth discontinuities store the occluder as well as the visible face. A short
  // screen-space sampling fan deepens real eaves, mortar joints and contact points.
  const cool = tint('#263a4b');
  const fan = [
    [1, -2, 0.085],
    [-2, -2, 0.09],
    [-4, -5, 0.085],
    [-5, -9, 0.075],
    [-9, -14, 0.045],
    [-12, -19, 0.04],
  ] as const;
  for (let y = 25; y < H - 1; y++)
    for (let x = 1; x < W - 1; x++) {
      const k = y * W + x,
        z = s.depth[k]!;
      if (z < 0) continue;
      let shadow = 0;
      for (const [dx, dy, weight] of fan) {
        const other = s.depth[k + dy * W + dx]!,
          d = other - z;
        if (d > 1.5 && d < 62) shadow += weight * Math.min(1, (d - 1) / 6);
      }
      // Imperceptible block flecking on broad flats, independent of simulation.
      const grain = ((Math.imul(x + 13, y + 53) * 1597) >>> 3) % 9;
      s.color[k] = mix(
        s.color[k]!,
        cool,
        shadow +
          (time === 'night' ? 0.34 : time === 'sunset' ? 0.12 : 0.015) +
          (weather === 'storm' ? 0.05 : 0) +
          grain * 0.0018
      );
    }
}
function wharfDetails(s: Surface) {
  for (let i = 0; i < 3; i++) {
    const a = new Model(s, 180 + i * 9, 273 + i * 0.5, 18);
    crate(a, 0, 0, 0, 6);
    if (i === 1) crate(a, 1, 1, 6, 4.8);
  }
  const rack = new Model(s, 246, 269, 18);
  for (const x of [-3, 11]) rack.box(x, 1, 0, 1.4, 1.4, 12, m.oak);
  rack.rod([-3, 1, 11], [12, 1, 11], 1, m.oak);
  for (let i = 0; i < 7; i++) {
    rack.rod([-2 + i * 2, 1, 10], [-3 + i * 2, 2, 4 + (i % 3)], 0.55, m.linen);
  }
  for (let i = 0; i < 3; i++) rack.rod([-2, 2, 5 + i * 2], [10, 2, 5 + i * 2], 0.5, m.linen);
  const ladder = new Model(s, 270, 275);
  for (const x of [0, 5]) ladder.rod([x, 4, 1], [x, 1, 20], 1, m.oak);
  for (let h = 3; h < 20; h += 3) ladder.rod([0, 4 - h * 0.15, h], [5, 4 - h * 0.15, h], 0.85, m.lime);
  const laundry = new Model(s, 245, 220, 18);
  laundry.rod([-5, 0, 19], [30, 0, 16], 0.7, m.oak);
  for (let i = 0; i < 4; i++)
    laundry.plane(
      [
        [i * 5, 0, 18.5 - i * 0.4],
        [i * 5 + 3, 0, 18.3 - i * 0.4],
        [i * 5 + 3, 1, 14.7 - i * 0.4],
        [i * 5, 1, 14.4 - i * 0.4],
      ],
      i % 2 ? m.linen : m.tile
    );
  const bench = new Model(s, 345, 251, 18);
  bench.box(0, 0, 1, 1.5, 3, 3, m.iron);
  bench.box(8, 0, 1, 1.5, 3, 3, m.iron);
  bench.box(-1, -0.5, 4, 12, 4, 1.3, m.oak);
  bench.box(-1, -1, 5, 12, 1, 3, m.oak);
  for (const [x, y] of [
    [276, 264],
    [345, 252],
    [414, 226],
    [567, 222],
    [659, 213],
  ] as const) {
    const a = new Model(s, x, y, x > 500 ? 27 : 18);
    for (let j = 0; j < 4; j++) a.box(j * 1.4, j % 2, 0, 1.2, 1.5, 2 + (j % 3), m.moss);
  }
}

function clockTower(a: Model) {
  a.box(-7, -7, 0, 14, 14, 36, m.lime);
  a.box(-8, -8, 21, 16, 16, 2, m.stone);
  for (const h of [9, 16]) a.box(-1, 7, h, 2, 1, 4, m.glass);
  a.box(-6, 6.8, 26, 12, 1.1, 10, m.dark);
  a.box(-4.7, 8, 26.8, 9.4, 0.4, 8.6, m.linen);
  a.box(-1, 8.5, 30, 0.8, 0.35, 3, m.iron);
  for (const x of [-6.5, 5]) for (const z of [-6.5, 5]) a.box(x, z, 36, 1.8, 1.8, 10, m.oak);
  a.box(-8, -8, 45, 16, 16, 2.4, m.oak);
  for (let i = 0; i < 4; i++)
    a.box(-7 + i * 1.6, -7 + i * 1.6, 47 + i * 2, 14 - i * 3.2, 14 - i * 3.2, 2.1, m.slate);
}
export function makeHarbor(weather: Weather, day: number, time: Light) {
  const s = surface();
  skyAndSea(s, weather, day, time);
  const left: Spot[] = [
    [-100, 160],
    [97, 154],
    [197, 162],
    [327, 181],
    [407, 183],
    [477, 204],
    [466, 226],
    [352, 259],
    [245, 283],
    [88, 277],
    [-100, 246],
  ];
  slab(s, left, 18, '#a8a38f', '#666e73');
  slab(
    s,
    [
      [-60, 168],
      [118, 145],
      [251, 163],
      [358, 181],
      [291, 211],
      [100, 231],
      [-60, 212],
    ],
    32,
    '#838768',
    '#758077'
  );
  slab(
    s,
    [
      [-40, 150],
      [23, 125],
      [123, 132],
      [163, 157],
      [114, 171],
      [0, 180],
    ],
    41,
    '#808666',
    '#788078'
  );
  slab(
    s,
    [
      [515, 212],
      [582, 180],
      [662, 179],
      [735, 194],
      [747, 215],
      [693, 237],
      [608, 242],
      [545, 229],
    ],
    14,
    '#879171',
    '#75838a'
  );
  slab(
    s,
    [
      [554, 208],
      [598, 188],
      [653, 186],
      [698, 201],
      [675, 221],
      [607, 230],
      [565, 218],
    ],
    27,
    '#82885f',
    '#798281'
  );
  for (const [x, y, n] of [
    [543, 223, 5],
    [680, 224, 4],
    [701, 210, 4],
  ] as const)
    for (let i = 0; i < n; i++) {
      const a = new Model(s, x + i * 7, y + Math.sin(i * 2) * 4);
      a.box(-2, -3, 0, 9 + (i % 3) * 2, 6 + (i % 2) * 3, 3 + (i % 3) * 2, m.slate, variation(i));
    }
  quay(s, -15, 253, 17, 10.5, 1.65, 18);
  quay(s, 159, 279, 8, 10.9, 0.28, 18);
  // East edge of the quay follows the harbor inlet.
  for (let j = 0; j < 19; j++) {
    const x = 248 + j * 10.7,
      v = 280 - j * 2.65,
      a = new Model(s, x, v);
    for (let r = 0; r < 3; r++) a.box(0, -4, r * 5.8, 10.8, 5.5, 5.6, m.slate, variation(j * 19 + r));
    a.box(-0.5, -5, 17.2, 12, 7, 1.7, m.stone);
  }
  for (let i = 0; i < 105; i++) {
    const x = 78 + ((i * 67) % 340),
      v = 225 + ((i * 37) % 42);
    if (v > 274 - Math.max(0, x - 250) * 0.24) continue;
    const a = new Model(s, x, v, 18.1);
    a.box(0, 0, 0, 3 + (i % 4), 2.7, 0.55, i % 3 ? '#b5ae9b' : '#9d9d91');
  }
  const lamps: LampSite[] = [];
  function building(
    u: number,
    v: number,
    base: number,
    k: HouseKind,
    w: number,
    d: number,
    h: number,
    i: number
  ) {
    const a = new Model(s, u, v, base);
    a.plane(
      [
        [-2, -2, 0.15],
        [w + 8, -2, 0.15],
        [w + 11, d + 2, 0.15],
        [2, d + 5, 0.15],
      ],
      '#898a78'
    );
    lamps.push(...house(a, k, w, d, h, i));
  }
  for (const [x, y, sz] of [
    [14, 166, 49],
    [46, 167, 50],
    [92, 172, 44],
    [145, 174, 38],
    [180, 167, 27],
    [260, 181, 28],
    [373, 191, 26],
    [572, 207, 22],
    [666, 207, 17],
  ] as const)
    tree(new Model(s, x, y, x < 164 ? 35 : x > 530 ? 27 : 24), sz, x, weather === 'autumn');
  building(40, 175, 32, 'store', 38, 27, 27, 1);
  building(108, 177, 32, 'hillside', 32, 27, 38, 2);
  building(184, 177, 32, 'inn', 43, 29, 49, 4);
  building(274, 181, 32, 'corner', 33, 22, 39, 7);
  building(329, 189, 18, 'workshop', 29, 22, 24, 3);
  building(39, 194, 32, 'bakery', 41, 24, 32, 9);
  building(127, 224, 18, 'cottage', 51, 36, 39, 2);
  building(222, 205, 32, 'townhouse', 47, 31, 54, 7);
  building(320, 216, 18, 'bakery', 41, 28, 29, 4);
  // A foreground gable and a terraced garden give the left edge a near plane.
  const corner = new Model(s, 77, 250, 18, 1.3);
  lamps.push(...house(corner, 'cottage', 45, 28, 35, 6));
  for (let j = 0; j < 4; j++) {
    const a = new Model(s, 84 + j * 6.3, 263 + j * 0.8, 18);
    a.box(-2, -3, 0, 4.8, 4.4, 3.3, m.moss);
  }
  building(79, 221, 18, 'market', 37, 24, 26, 11);
  building(197, 245, 18, 'cottage', 57, 36, 37, 2);
  building(282, 236, 18, 'workshop', 31, 22, 21, 3);
  building(578, 209, 27, 'keeper', 23, 19, 18, 1);
  tower(new Model(s, ...beacon));
  clockTower(new Model(s, 418, 201, 18));
  breakwater(s);
  wharfDetails(s);
  bridge(new Model(s, 451, 203, 8, 1.05));
  pier(new Model(s, 206, 283), 68);
  pier(new Model(s, 378, 251), 39);
  for (const [x, v] of [
    [209, 271],
    [217, 270],
    [367, 254],
    [392, 247],
  ] as const)
    crate(new Model(s, x, v, 18), 0, 0, 0, 5.5);
  for (let i = 0; i < 6; i++) {
    const a = new Model(s, 291 + i * 3, 242 + i * 1.5, 18);
    a.box(-3, 0, 0, 11, 2.8, (6 - i) * 1.4, m.stone);
  }
  for (const [x, v] of [
    [184, 260],
    [288, 263],
    [363, 240],
    [444, 220],
    [574, 214],
  ] as const) {
    const a = new Model(s, x, v, x > 500 ? 27 : 18);
    a.box(-0.7, -0.7, 0, 1.4, 1.4, 13, m.oak);
    a.box(-0.7, -0.6, 12.3, 5, 1.2, 1, m.oak);
    lantern(a, 3.2, 0, 8.3, 0.8);
  }

  // Stepped paths lead from the street onto the masonry bridge and the keeper's lane.
  for (let j = 0; j < 8; j++) {
    const a = new Model(s, 544 + j * 5.6, 225 - j * 1.5, 14);
    a.box(-1, -2, 0, 7, 4.6, 2 + j * 0.8, m.stone, variation(j));
  }
  for (const [x, v] of [
    [544, 222],
    [550, 220],
    [559, 220],
    [672, 219],
    [682, 216],
    [691, 213],
    [707, 213],
  ] as const) {
    const a = new Model(s, x, v, 14);
    a.box(-3, -2, 0, 6.5, 4, 3.2, m.moss);
    a.box(-0.5, -1, 3, 3.5, 3.6, 2.8, m.leaf);
  }
  for (let i = 0; i < 11; i++) {
    const a = new Model(s, 596 + i * 4.8, 222 + i * 0.33, 27);
    if (i % 3 === 0) a.box(0, 0, 0, 1.5, 1.5, 5, m.oak);
    a.rod([0, 0.4, 3.7], [5.2, 0.4, 3.4], 1.1, m.oak);
  }
  shadeStone(s, weather, time);
  if (time === 'sunset')
    for (let i = 0; i < s.color.length; i++) {
      if (s.depth[i]! > 0) s.color[i] = mix(s.color[i]!, tint('#df985b'), 0.105);
    }
  return { base: s, lamps, weather, day };
}
export type HarborWorld = ReturnType<typeof makeHarbor>;
