import type { Spot } from './volume';
import type { HouseKind } from './models';
export type Terrace = { outline: readonly Spot[]; height: number; top: string; side: string };
export const terraces: Terrace[] = [
  {
    outline: [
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
    ],
    height: 18,
    top: '#a8a38f',
    side: '#666e73',
  },
  {
    outline: [
      [-60, 168],
      [118, 145],
      [251, 163],
      [358, 181],
      [291, 211],
      [271, 218],
      [253, 235],
      [231, 234],
      [199, 222],
      [183, 220],
      [107, 217],
      [76, 217],
      [38, 216],
      [-60, 212],
    ],
    height: 32,
    top: '#838768',
    side: '#758077',
  },
  {
    outline: [
      [-40, 150],
      [23, 125],
      [123, 132],
      [163, 157],
      [114, 171],
      [0, 180],
    ],
    height: 41,
    top: '#808666',
    side: '#788078',
  },
  {
    outline: [
      [515, 212],
      [582, 180],
      [662, 179],
      [735, 194],
      [747, 215],
      [693, 237],
      [608, 242],
      [545, 229],
    ],
    height: 14,
    top: '#879171',
    side: '#75838a',
  },
  {
    outline: [
      [554, 208],
      [598, 188],
      [653, 186],
      [698, 201],
      [675, 221],
      [607, 230],
      [565, 218],
    ],
    height: 27,
    top: '#82885f',
    side: '#798281',
  },
];
export type Plot = readonly [
  u: number,
  v: number,
  level: number,
  kind: HouseKind,
  width: number,
  depth: number,
  height: number,
  seed: number,
  scale?: number
];
export const plots: readonly Plot[] = [
  [6, 183, 32, 'store', 38, 27, 27, 1],
  [108, 177, 32, 'hillside', 32, 27, 38, 2],
  [184, 177, 32, 'inn', 43, 29, 49, 4],
  [274, 181, 32, 'corner', 33, 22, 39, 7],
  [332, 197, 18, 'workshop', 29, 22, 24, 3],
  [44, 194, 32, 'bakery', 41, 24, 32, 9],
  [129, 230, 18, 'cottage', 51, 36, 39, 2],
  [222, 205, 32, 'townhouse', 47, 31, 54, 7],
  [320, 216, 18, 'bakery', 41, 28, 29, 4],
  [77, 243, 18, 'cottage', 45, 28, 35, 6, 1.3],
  [85, 224, 18, 'market', 37, 24, 26, 11],
  [197, 245, 18, 'cottage', 57, 36, 37, 2],
  [282, 236, 18, 'workshop', 31, 22, 21, 3],
  [578, 209, 27, 'keeper', 23, 19, 18, 1],
];
// Sample the horizontal water plane before projecting elevation.
export function groundAt(u: number, v: number) {
  let height = 0;
  for (const t of terraces) {
    let inside = false;
    for (let i = 0, j = t.outline.length - 1; i < t.outline.length; j = i++) {
      const [x, y] = t.outline[i]!,
        [xx, yy] = t.outline[j]!;
      if (y > v !== yy > v && u < ((xx - x) * (v - y)) / (yy - y) + x) inside = !inside;
    }
    if (inside) height = Math.max(height, t.height);
  }
  return height;
}

export const beacon = [627, 215, 27, 1.16] as const;
export const clockSite = [418, 201, 18] as const;
export const square = [385, 225, 18] as const;

export const bridgeSite = [451, 203, 8, 1.05] as const;
export const bridgeRise = (x: number) =>
  13 * Math.sin((Math.PI * Math.min(14, Math.max(0, Math.floor(x / 7.5)))) / 14);
