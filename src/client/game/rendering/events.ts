import type { Goal } from '../../../shared/types';
import { disk, line, poly, rect, type Ink } from './pixel';
import { boat, lamp, tree } from './sprites';

const events = [
  ['lantern', 'clear'],
  ['barn', 'storm'],
  ['bell', 'mist'],
  ['market', 'clear'],
  ['fleet', 'mist'],
  ['clock', 'night'],
  ['orchard', 'autumn'],
  ['banner', 'clear'],
  ['table', 'autumn'],
  ['wheel', 'mist'],
  ['ferry', 'night'],
  ['observatory', 'night'],
  ['garland', 'snow'],
  ['kite', 'clear'],
] as const;
export type Landmark = (typeof events)[number][0];
export type Weather = (typeof events)[number][1];
export function eventFor(goal?: Pick<Goal, 'day' | 'title'>) {
  const title = goal?.title.toLowerCase() ?? '';
  const tags = [
    'lantern',
    'barn',
    'bell',
    'market',
    'paper',
    'clock',
    'orchard',
    'banner',
    'table',
    'wheel',
    'ferry',
    'observatory',
    'garland',
    'kite',
  ];
  const match = tags.findIndex((tag) => title.includes(tag));
  const day = goal?.day ?? Math.floor((Date.now() - Date.UTC(2026, 11, 1)) / 86400000) + 1;
  return events[match >= 0 ? match : (((day - 1) % 14) + 14) % 14]!;
}
const gold = '#e3aa65',
  pale = '#ffe6a8',
  red = '#af5a44',
  rope = '#6c6252',
  pine = '#4f7465';
function pennant(c: Ink, x: number, y: number, w: number, h: number, color: string) {
  poly(
    c,
    [
      [x, y],
      [x + w, y + 1],
      [x + w - 2, y + h],
      [x + 1, y + h - 2],
    ],
    color
  );
  rect(c, x + 2, y + 2, 1, Math.max(1, h - 4), gold);
}
function paperBoat(c: Ink, x: number, y: number, w: number) {
  poly(
    c,
    [
      [x, y],
      [x + w, y],
      [x + w - 3, y + 3],
      [x + 3, y + 3],
    ],
    '#d1bc95'
  );
  poly(
    c,
    [
      [x + 2, y],
      [x + w / 2, y - 5],
      [x + w - 3, y],
    ],
    '#fbe4ad'
  );
  line(c, x + w / 2, y - 4, x + w - 3, y, '#b6a787');
}
function kite(c: Ink, x: number, y: number, r: number, tick: number) {
  line(c, x, y, 285, 139, '#8d8c79');
  poly(
    c,
    [
      [x, y - r],
      [x + r, y],
      [x, y + r + 2],
      [x - r, y],
    ],
    red
  );
  poly(
    c,
    [
      [x, y - r],
      [x + r, y],
      [x, y + r + 2],
    ],
    gold
  );
  line(c, x, y + r + 1, x + 3, y + r + 7, '#dcc39a');
  rect(c, x + 2 + (tick % 2), y + r + 7, 4, 2, '#aa6551');
}
// The common square, viaduct, hillside and docks are physical anchors. Props
// build toward those sites. Only a confirmed result can unveil the finale.
export function paintEvent(c: Ink, id: Landmark, ratio: number, tipped: boolean, tick: number) {
  const pieces = (n: number) => Math.floor(Math.min(1, Math.max(0, ratio)) * n);
  switch (id) {
    case 'lantern':
    case 'orchard': {
      for (let i = 0; i < 10; i++) {
        const x = 245 + i * 7,
          y = 124 - i * 4 + Math.round(Math.sin(i) * 2);
        rect(c, x, y, 7, 2, i < pieces(10) ? '#d5c298' : '#7f8b77');
        if (id === 'lantern' && i % 2 === 0) {
          rect(c, x + 1, y - 7, 1, 7, rope);
          lamp(c, x + 2, y - 7, i < pieces(10));
        }
        if (id === 'orchard' && i % 3 === 0) tree(c, x - 2, y, 5);
      }
      if (tipped && id === 'orchard') {
        // Open the orchard gate at the end of the stone path.
        rect(c, 305, 78, 3, 11, rope);
        rect(c, 320, 76, 3, 12, rope);
        line(c, 305, 79, 321, 76, gold);
        line(c, 306, 82, 300, 85, rope);
        for (const [ax, ay] of [
          [295, 81],
          [298, 77],
          [322, 75],
          [326, 78],
        ] as const)
          disk(c, ax, ay, 2, red);
        rect(c, 306, 88, 16, 2, '#e0c79c');
      }
      if (tipped && id === 'lantern') {
        // Crown lantern on the ridge, with a hexagonal cage and a beaten copper cap.
        disk(c, 311, 67, 9, 'rgba(236,182,98,.15)');
        disk(c, 311, 67, 6, 'rgba(242,192,108,.24)');
        poly(
          c,
          [
            [306, 64],
            [311, 60],
            [317, 64],
          ],
          rope
        );
        rect(c, 306, 65, 11, 6, gold);
        rect(c, 307, 65, 8, 4, pale);
        rect(c, 309, 65, 1, 6, rope);
        rect(c, 314, 65, 1, 6, rope);
        rect(c, 305, 71, 13, 2, rope);
        rect(c, 310, 72, 2, 14, rope);
        lamp(c, 311, 70, true);
        disk(c, 311, 68, 3, gold);
        rect(c, 310, 65, 2, 3, pale);
      }
      break;
    }
    case 'barn': {
      for (let i = 0; i < 4; i++) {
        const x = 247 + i * 12;
        rect(c, x, 127, 2, 12, rope);
        if (i < pieces(4) || tipped) {
          line(c, x, 126, x + 7, 115, gold);
          line(c, x + 7, 115, x + 13, 126, rope);
          line(c, x, 137, x + 10, 126, rope);
        }
      }
      if (tipped) {
        poly(
          c,
          [
            [244, 127],
            [251, 113],
            [291, 113],
            [299, 127],
          ],
          red
        );
        for (let ridge = 254; ridge < 291; ridge += 5) line(c, ridge, 115, ridge - 4, 125, '#ca7754');
        poly(
          c,
          [
            [254, 123],
            [260, 118],
            [267, 123],
          ],
          '#674d3e'
        );
        rect(c, 255, 123, 10, 5, '#b78c61');
        rect(c, 258, 122, 4, 4, '#494d43');
        rect(c, 248, 129, 45, 10, '#945e49');
        rect(c, 264, 127, 15, 12, '#443e36');
        line(c, 265, 129, 276, 138, gold);
        line(c, 277, 129, 266, 138, gold);
        rect(c, 248, 137, 16, 2, rope);
        rect(c, 280, 136, 14, 2, rope);
        line(c, 252, 113, 291, 113, '#e49c6c');
        rect(c, 243, 127, 55, 2, rope);
      }
      break;
    }
    case 'bell':
    case 'clock': {
      for (let i = 0; i < 6; i++) lamp(c, 315 + i * 5, 117, i < pieces(6));
      if (id === 'bell') {
        const sway = tipped ? [0, 1, 2, 1, 0, -1, -2, -1][tick % 8]! : 0;
        line(c, 339, 62, 339 + sway, 66, rope);
        poly(
          c,
          [
            [336 + sway, 65],
            [341 + sway, 65],
            [344 + sway, 71],
            [333 + sway, 71],
          ],
          tipped ? gold : '#85765e'
        );
        rect(c, 338 + sway, 71, 2, 2, tipped ? pale : rope);
        if (tipped) {
          const cordY = 92 + Math.abs(sway);
          line(c, 338 + sway, 73, 334, cordY, rope);
          line(c, 334, cordY, 322, 119, gold);
          for (const side of [-1, 1]) {
            line(c, 339 + side * 10, 63, 339 + side * 13, 67, pale);
            line(c, 339 + side * 13, 67, 339 + side * 13, 71, gold);
          }
          line(c, 331, 65, 329, 68, gold);
          line(c, 346, 65, 348, 68, gold);
        }
      } else if (tipped) {
        disk(c, 339, 83, 5, '#ffdfa0');
        const a = (tick * Math.PI) / 12;
        line(c, 339, 83, 339 + Math.round(4 * Math.sin(a)), 83 - Math.round(4 * Math.cos(a)), rope);
        line(c, 339, 83, 337, 84, rope);
      }
      break;
    }
    case 'market':
    case 'table': {
      for (let i = 0; i < 5; i++) {
        const x = 242 + i * 11;
        if (id === 'market') {
          rect(c, x, 128, 1, 11, rope);
          rect(c, x + 9, 128, 1, 11, rope);
          rect(c, x, 135, 10, 2, rope);
          rect(c, x, 127, 10, i < pieces(5) || tipped ? 4 : 1, i % 2 ? red : pine);
          if (i < pieces(5) || tipped) {
            rect(c, x + 3, 128, 2, 3, '#e6c18b');
            lamp(c, x + 8, 131, true);
          }
        } else {
          rect(c, x, 134, 12, 2, '#b99166');
          rect(c, x + 1, 136, 1, 5, rope);
          if (i < pieces(5) || tipped) {
            rect(c, x + 2, 132, 4, 1, '#ebe0ba');
            rect(c, x + 6, 137, 4, 3, red);
          }
        }
      }
      if (tipped) {
        line(c, 242, 119, 296, 119, rope);
        for (let i = 0; i < 7; i++) lamp(c, 245 + i * 8, 121, true);
        if (id === 'table') {
          rect(c, 267, 123, 2, 10, gold);
          disk(c, 268, 122, 2, pale);
        } else pennant(c, 258, 113, 20, 8, red);
      }
      break;
    }
    case 'fleet': {
      const n = tipped ? 16 : pieces(12);
      for (let i = 0; i < n; i++)
        paperBoat(
          c,
          170 + ((i * 31 + (tipped ? tick % 42 : 0)) % 175),
          163 + ((i * 11) % 26),
          8 + (i % 4)
        );
      if (tipped) paperBoat(c, 302 + (tick % 16), 177, 18);
      break;
    }
    case 'banner':
    case 'garland': {
      const festive = id === 'banner',
        x0 = festive ? 234 : 182,
        y0 = festive ? 104 : 119;
      for (let i = 0; i < 11; i++) {
        const x = x0 + i * 8,
          y = y0 + Math.round(Math.sin((i * Math.PI) / 10) * 5);
        if (i % 5 === 0) rect(c, x, y - 1, 2, 15, rope);
        if (i < 10) line(c, x, y, x + 8, y0 + Math.round(Math.sin(((i + 1) * Math.PI) / 10) * 5), rope);
        if (i < pieces(11) || tipped) {
          if (festive) pennant(c, x + 1, y, 5, 6, i % 2 ? pine : red);
          else lamp(c, x + 2, y + 2, tipped || i < pieces(11));
        }
      }
      if (tipped && festive) {
        pennant(c, 263, 103, 19, 16, red);
        poly(
          c,
          [
            [272, 106],
            [276, 111],
            [272, 115],
            [268, 111],
          ],
          pale
        );
      }
      break;
    }
    case 'wheel': {
      const x = 285,
        y = 141;
      disk(c, x, y, 10, rope);
      disk(c, x, y, 8, '#6d827b');
      for (let i = 0; i < 8; i++) {
        const a = ((i + (tipped ? (tick % 6) / 6 : 0)) * Math.PI) / 4;
        line(c, x, y, x + Math.round(9 * Math.cos(a)), y + Math.round(9 * Math.sin(a)), '#c29968');
      }
      disk(c, x, y, 2, rope);
      for (let i = 0; i < pieces(5); i++) lamp(c, 248 + i * 7, 136, true);
      break;
    }
    case 'ferry': {
      for (let i = 0; i < 8; i++) lamp(c, 172 + i * 17, 149, i < pieces(8) || tipped);
      const x = tipped ? 270 : 366 - pieces(7) * 5;
      boat(c, x, 171, true);
      if (tipped) {
        lamp(c, x + 13, 164, true);
        line(c, x + 1, 173, x - 8, 154, rope);
      }
      break;
    }
    case 'observatory': {
      rect(c, 288, 93, 24, 12, '#99a498');
      disk(c, 300, 94, 12, '#476b66');
      rect(c, 286, 94, 28, 3, '#384f4a');
      if (tipped) {
        poly(
          c,
          [
            [294, 84],
            [302, 81],
            [305, 92],
            [298, 93],
          ],
          '#273d42'
        );
        line(c, 299, 91, 309, 80, brassColor);
        rect(c, 307, 79, 5, 3, gold);
      }
      for (let i = 0; i < pieces(6); i++) lamp(c, 260 + i * 6, 112 - i * 2, true);
      break;
    }
    case 'kite': {
      for (let i = 0; i < pieces(7); i++) kite(c, 250 + i * 11, 74 - ((i * 7) % 25), 3, tick);
      if (tipped) kite(c, 312, 39, 10, tick);
      break;
    }
  }
}
const brassColor = '#c1a273';
