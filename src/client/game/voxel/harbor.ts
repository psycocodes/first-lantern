import { craneBase } from './dockwork';
import { terraces, plots, groundAt, beacon, clockSite, bridgeSite, bridgeRise } from './terrain';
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
import {
  chimneyMouth,
  house,
  tree,
  tower,
  crate,
  lantern,
  type HouseKind,
  type LampSite,
} from './models';
import type { Weather } from '../rendering/events';

const tideLine = 166;
const skies = {
  day: { zenith: '#237aa7', horizon: '#ffdf9b', nearSea: '#07546d', farSea: '#36a59c', ridge: '#427f78', light: '#fff3c0', cloud: '#eff5d5', underside: '#9cc7cd', sunX: 521, sunY: 67 },
  sunset: { zenith: '#413a82', horizon: '#ffa554', nearSea: '#193a61', farSea: '#877079', ridge: '#6e5175', light: '#ffe398', cloud: '#ffc47c', underside: '#b46b85', sunX: 514, sunY: 120 },
  night: { zenith: '#101a48', horizon: '#677dab', nearSea: '#0b2444', farSea: '#38567a', ridge: '#324772', light: '#e5f4d1', cloud: '#8295be', underside: '#394b79', sunX: 499, sunY: 69 },
} as const;
export function sunPosition(time: Light) {
  return skies[time].sunX;
}
function skyAndSea(s: Surface, weather: Weather, day: number, time: Light) {
  const p = skies[time];
  const air = weather === 'storm' ? 0.29 : weather === 'mist' ? 0.21 : weather === 'snow' ? 0.15 : 0.035;
  const zenith = mix(tint(p.zenith), tint('#72758e'), air);
  const horizon = mix(tint(p.horizon), tint('#c3bcc0'), air);
  const near = tint(p.nearSea), far = mix(tint(p.farSea), horizon, air);
  const glow = tint(p.light), cx = p.sunX, cy = p.sunY, radius = time === 'sunset' ? 16 : 11;
  for (let y = 0; y < H; y++) {
    const base = y < tideLine
      ? mix(zenith, horizon, Math.pow(y / tideLine, time === 'night' ? 1.55 : 1.15))
      : mix(far, near, Math.min(1, (y - tideLine) / 165));
    s.color.fill(base, y * W, (y + 1) * W);
  }
  // Warm sky around the sun, cool pearl around the moon. The disc is stepped
  // in whole pixels and sits behind the mountain ridges and cloud banks.
  for (let y = Math.max(0, cy - 75); y < Math.min(tideLine, cy + 75); y++) {
    for (let x = cx - 150; x < cx + 150; x++) {
      const dx = x - cx, dy = y - cy, at = y * W + x;
      const halo = Math.max(0, 1 - dx * dx / 22500 - dy * dy / 5625);
      s.color[at] = mix(s.color[at]!, glow, halo * halo * (time === 'night' ? 0.10 : 0.31) * (1 - air));
      if (dx * dx + dy * dy <= radius * radius &&
          (time !== 'night' || (dx + 5) ** 2 + (dy + 3) ** 2 > (radius - 1) ** 2)) s.color[at] = glow;
    }
  }
  if (time === 'night') {
    for (let i = 0; i < 63; i++) {
      const x = (i * 149 + day * 13) % W, y = (i * 41 + 13) % 122;
      if (Math.abs(x - cx) + Math.abs(y - cy) < 27) continue;
      s.color[y * W + x] = mix(zenith, glow, i % 7 === 0 ? 0.91 : 0.48);
      if (i % 13 === 0 && x > 1 && x < W - 2 && y > 1) {
        for (const d of [-W, W, -1, 1]) s.color[y * W + x + d] = mix(zenith, glow, 0.33);
      }
    }
  }
  // Three differently lit lobes per cloud leave a scalloped silhouette and a
  // narrow sunlit rim. Large banks break up the skyline at either side.
  const cloudTop = mix(tint(p.cloud), horizon, air), cloudBase = tint(p.underside);
  for (let i = 0; i < 9; i++) {
    const x0 = ((i * 117 + day * 9) % 895) - 84;
    const y0 = 34 + (i * 37) % 75, unit = 6 + ((i * 5 + day) % 8);
    for (let dx = 0; dx < unit * 9; dx += 2) {
      const u = dx / unit;
      const body = Math.max(
        0, 1.04 - ((u - 1.9) / 2.0) ** 2,
        1.65 - ((u - 4.25) / 1.75) ** 2,
        0.93 - ((u - 6.55) / 1.8) ** 2,
        0.36 - ((u - 8.15) / 1.05) ** 2
      );
      if (!body) continue;
      const top = y0 - Math.round(body * unit / 2) * 2;
      const bottom = y0 + Math.round(body * unit * 0.17);
      for (let y = top; y < bottom; y++) {
        const dim = (y - top) / (bottom - top);
        const color = dim < 0.19 ? cloudTop : dim < 0.58 ? mix(cloudTop, cloudBase, 0.36) : cloudBase;
        const start = Math.max(0,x0 + dx), end = Math.min(W,x0 + dx + 2);
        if (start < end) s.color.fill(color, y * W + start, y * W + end);
      }
    }
  }
  for (let row = 0; row < 3; row++) {
    const ink = mix(tint(p.ridge), horizon, 0.60 - row * 0.22);
    for (let x = 0; x < W; x += 2) {
      const ridge = Math.sin(x * 0.014 + row * 1.3) + Math.cos(x * 0.031 + row) * 0.31;
      const detail = Math.sin(x * 0.063 + row) * 0.17;
      const y = 144 + row * 7 - Math.round((row === 0 ? 28 : 17) * Math.max(0, ridge + detail));
      for (let j = y; j <= tideLine; j++) {
        const k = j * W + x;
        s.color[k] = s.color[k + 1] = ink;
        s.depth[k] = s.depth[k + 1] = -900 + row;
      }
    }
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
  // A terrace may have two disjoint runs on a scanline beside a projecting retaining wall.
  // Fill each pair independently so what is drawn matches the footprint check.
  const ink = tint(top),
    topY = Math.max(0, Math.ceil(Math.min(...outline.map((p) => p[1])) - 0.91 * height - 0.5));
  const bottomY = Math.min(
    H - 1,
    Math.floor(Math.max(...outline.map((p) => p[1])) - 0.91 * height - 0.5)
  );
  for (let y = topY; y <= bottomY; y++) {
    const worldY = y + 0.5 + 0.91 * height,
      depth = 2 * worldY + 0.55 * height,
      hits: number[] = [];
    for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
      const [x0, y0] = outline[j]!,
        [x1, y1] = outline[i]!;
      if (y0 > worldY !== y1 > worldY) hits.push(x0 + ((worldY - y0) * (x1 - x0)) / (y1 - y0));
    }
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2) {
      const stop = Math.min(W, Math.ceil(hits[i + 1]! - 0.5));
      for (let x = Math.max(0, Math.ceil(hits[i]! - 0.5)); x < stop; x++) {
        const at = y * W + x;
        if (depth >= s.depth[at]!) {
          s.depth[at] = depth;
          s.color[at] = ink;
        }
      }
    }
  }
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
  // Both abutments extend into the bed below low tide.
  for (const x of [0, 97.5]) a.box(x, -5, -a.base / a.scale, 12.5, 13, a.base / a.scale + 0.3, m.slate);
  const n = 15,
    step = 7.5;
  for (let i = 0; i < n; i++) {
    const arch = bridgeRise(i * step) / 13,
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
function materialLight(time: Light) {
  const palette = new Map<number, number>();
  return (ink: number) => {
    const known = palette.get(ink);
    if (known !== undefined) return known;
    const r = ink & 255, g = (ink >>> 8) & 255, b = (ink >>> 16) & 255;
    const warm = Math.max(0, Math.min(1, (r + g + b - 195) / 430));
    const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
    let red: number, green: number, blue: number;
    if (r > 226 && g > 147 && b < g * 0.89 && r > g * 1.14) {
      red = r; green = g; blue = b;
    } else if (time === 'night') {
      red = r * (0.34 + 0.16 * warm) + 9;
      green = g * (0.44 + 0.18 * warm) + 11;
      blue = b * 0.75 + 28 + warm * 9;
    } else if (time === 'sunset') {
      red = r * (0.79 + warm * 0.48) + 11;
      green = g * (0.73 + warm * 0.30) + 4;
      blue = b * (0.88 - warm * 0.21) + 18;
    } else {
      red = r * (0.91 + warm * 0.23) - 4;
      green = g * (0.97 + warm * 0.11) + 1;
      blue = b * (0.97 - warm * 0.08) + 5;
    }
    const result = (0xff000000 | (clamp(blue) << 16) | (clamp(green) << 8) | clamp(red)) >>> 0;
    palette.set(ink, result);
    return result;
  };
}
function reflectShore(s: Surface, time: Light) {
  for (let x = 0; x < W; x++) {
    let shore = -100;
    for (let y = tideLine + 1; y < H; y++) {
      const k = y * W + x;
      if (s.depth[k]! >= 0) {
        shore = y;
        continue;
      }
      const dist = y - shore;
      if (dist >= 44 || s.depth[k]! > -999) continue;
      const bend = Math.round(Math.sin(dist * 1.84 + x * 0.008) * dist * 0.08);
      const from = (shore - dist * 2) * W + Math.max(0, Math.min(W - 1, x + bend));
      if (s.depth[from]! < 0) continue;
      const strength = (1 - dist / 44) * (dist % 5 === 0 ? 0.26 : 0.50);
      s.color[k] = mix(s.color[k]!, s.color[from]!, strength * (time === 'day' ? 0.72 : 1));
    }
  }
}
function shadeStone(s: Surface, weather: Weather, time: Light, grade: (ink: number) => number) {
  // Depth discontinuities store the occluder as well as the visible face. A short
  // screen-space sampling fan deepens real eaves, mortar joints and contact points.
  const cool = tint(time === 'sunset' ? '#493956' : time === 'night' ? '#182447' : '#264656');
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
        const other = s.depth[(y + dy) * W + Math.min(W - 1, Math.max(0, x - dx))]!,
          d = other - z;
        if (d > 1.5 && d < 62) shadow += weight * Math.min(1, (d - 1) / 6);
      }
      // Imperceptible block flecking on broad flats, independent of simulation.
      const grain = ((Math.imul(x + 13, y + 53) * 1597) >>> 3) % 9;
      s.color[k] = mix(
        grade(s.color[k]!),
        cool,
        shadow +
          0.012 +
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
  for (const terrace of terraces) slab(s, terrace.outline, terrace.height, terrace.top, terrace.side);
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
  const vents: Point[] = [];
  function building(
    u: number,
    v: number,
    base: number,
    k: HouseKind,
    w: number,
    d: number,
    h: number,
    i: number,
    scale = 1
  ) {
    const a = new Model(s, u, v, base, scale);
    // Rub a shadow into the existing terrace. A shadow cannot create a flying
    // plane over the quay edge, or cover a neighboring roof in front of it.
    const shade = tint(time === 'sunset' ? '#513b58' : '#253e50');
    const shadowLength = time === 'sunset' ? 12 : 6;
    for (let x = -shadowLength; x < w + 2; x++)
      for (let z = d; z < d + shadowLength; z++) {
        const [px, py, depth] = a.p(x, z, 0),
          at = Math.round(py) * W + Math.round(px);
        if (px >= 0 && px < W && Math.abs(s.depth[at]! - depth) < 1.2)
          s.color[at] = mix(s.color[at]!, shade, (0.27 - 0.17 * (z - d) / shadowLength));
      }
    lamps.push(...house(a, k, w, d, h, i));
    if (k === 'bakery' || k === 'inn') vents.push(a.p(...chimneyMouth(w, d, h, i)));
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
    tree(new Model(s, x, y, groundAt(x, y)), sz, x, weather === 'autumn');
  // A foreground gable and a terraced garden give the left edge a near plane.
  for (const plot of plots) building(...plot);
  for (let j = 0; j < 4; j++) {
    const a = new Model(s, 84 + j * 6.3, 263 + j * 0.8, 18);
    a.box(-2, -3, 0, 4.8, 4.4, 3.3, m.moss);
  }
  tower(new Model(s, ...beacon));
  clockTower(new Model(s, ...clockSite));
  breakwater(s);
  wharfDetails(s);
  craneBase(s);
  bridge(new Model(s, ...bridgeSite));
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
  const grade = materialLight(time);
  shadeStone(s, weather, time, grade);
  reflectShore(s, time);
  return { base: s, lamps, vents, weather, day, grade };
}
export type HarborWorld = ReturnType<typeof makeHarbor>;
