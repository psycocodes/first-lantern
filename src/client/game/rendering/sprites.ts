import { roofDetails } from './shipyard';
import { disk, line, poly, rect, stamp, type Ink } from './pixel';
const wood = '#523f37',
  timber = '#3c3831',
  stone = '#9a9984',
  eave = '#39433f';
const brass = '#cb9b57',
  flame = '#ffe3a1';
export function lamp(c: Ink, x: number, y: number, on: boolean) {
  rect(c, x - 1, y - 3, 3, 4, '#36443f');
  rect(c, x, y - 4, 1, 1, brass);
  rect(c, x, y - 2, 1, 2, on ? flame : '#897a5c');
  if (on) {
    rect(c, x - 2, y + 1, 5, 1, '#aa7945');
    rect(c, x, y - 1, 2, 1, '#fff0bd');
  }
}
export function windowAt(c: Ink, x: number, y: number, on = false) {
  rect(c, x - 1, y - 1, 6, 7, '#62554b');
  rect(c, x, y, 4, 5, on ? '#e6ac64' : '#374e51');
  rect(c, x + 2, y, 1, 5, on ? '#ac774b' : '#65716b');
  rect(c, x, y + 2, 4, 1, on ? '#a87446' : '#58615c');
  rect(c, x - 1, y + 5, 6, 1, on ? '#e7bb7a' : '#aba08b');
}
type Building = 'cottage' | 'townhouse' | 'bakery' | 'workshop' | 'master' | 'market';
const kit = {
  cottage: { w: 25, h: 13, pitch: 10, wall: '#bbab88', side: '#908574', roof: '#73544b' },
  townhouse: { w: 20, h: 25, pitch: 12, wall: '#c2a182', side: '#8e776b', roof: '#4c5b58' },
  bakery: { w: 32, h: 19, pitch: 10, wall: '#d1a77a', side: '#9e795d', roof: '#965e48' },
  workshop: { w: 34, h: 16, pitch: 8, wall: '#8a9a87', side: '#65796e', roof: '#536665' },
  master: { w: 33, h: 27, pitch: 13, wall: '#b1b5a0', side: '#818f82', roof: '#47726c' },
  market: { w: 40, h: 18, pitch: 14, wall: '#bb9979', side: '#856d5d', roof: '#815747' },
};
export function house(c: Ink, x: number, g: number, type: Building) {
  const { w, h, pitch, wall, side, roof } = kit[type];
  const y = g - h,
    peak = x + Math.floor(w * 0.32);
  rect(c, x + 1, y, w - 1, h, wall);
  rect(c, x + w - 7, y, 7, h, side);
  rect(c, x + w - 10, y - pitch, 3, 10, '#78655a');
  rect(c, x + w - 11, y - pitch - 1, 5, 2, '#514c48');
  poly(
    c,
    [
      [x - 3, y],
      [peak, y - pitch],
      [x + w - 8, y - pitch],
      [x + w + 2, y],
    ],
    roof
  );
  poly(
    c,
    [
      [x - 2, y],
      [peak, y - pitch],
      [peak + 9, y],
    ],
    '#67594d'
  );
  line(c, peak, y - pitch, x + w - 8, y - pitch, '#cba383');
  line(c, x - 3, y, peak, y - pitch, '#b6997a');
  roofDetails(c, x, y, w, pitch, type);
  rect(c, x - 2, y, w + 4, 2, eave);
  rect(c, x + 2, g - 2, w - 1, 2, '#6e7166');
  rect(c, x + w - 11, g - 10, 5, 10, wood);
  rect(c, x + w - 10, g - 9, 3, 8, '#735f4c');
  for (let wx = x + 4; wx < x + w - 12; wx += 8) windowAt(c, wx, y + 4);
  if (type === 'townhouse' || type === 'master') {
    rect(c, x, y + 13, w, 2, timber);
    windowAt(c, x + 4, g - 9);
    line(c, x + 1, y + 3, x + 6, y + 12, timber);
    rect(c, x + 1, y + 2, 1, h - 3, timber);
  }
  if (type === 'master') {
    rect(c, x + 19, y - 9, 8, 9, wall);
    poly(
      c,
      [
        [x + 17, y - 9],
        [x + 23, y - 15],
        [x + 29, y - 9],
      ],
      '#375751'
    );
    windowAt(c, x + 21, y - 8);
    rect(c, x - 2, g - 4, 14, 1, timber);
    for (let i = 0; i < 4; i++) rect(c, x + i * 4 - 1, g - 4, 1, 5, wood);
  }
  if (type === 'bakery') {
    rect(c, x + 3, g - 6, 14, 4, '#815345');
    for (let i = 0; i < 4; i++) rect(c, x + 3 + i * 4, g - 7, 2, 4, '#ead2a8');
    line(c, x + w - 3, y + 4, x + w + 4, y + 4, timber);
    rect(c, x + w + 1, y + 5, 5, 5, wood);
    rect(c, x + w + 2, y + 7, 3, 1, '#f1c67e');
  }
  if (type === 'workshop') {
    for (let i = 0; i < 4; i++) rect(c, x + 2 + i * 7, g - 5, 5, 1, '#758573');
    rect(c, x + 1, g - 10, 12, 10, timber);
    line(c, x + 2, g - 1, x + 11, g - 9, '#8a745a');
  }
  if (type === 'market') {
    for (let i = 0; i < 4; i++) {
      rect(c, x + i * 10, g - 12, 2, 12, timber);
      rect(c, x + i * 10 + 2, g - 6, 8, 4, '#76614a');
    }
  }
}
export function tree(c: Ink, x: number, y: number, s: number) {
  rect(c, x - 1, y - s, 3, s, '#584f40');
  disk(c, x - 3, y - s, s - 2, '#364f4a');
  disk(c, x + 3, y - s - 2, s - 3, '#466459');
  disk(c, x, y - s - 5, s - 4, '#607b60');
  rect(c, x - 3, y - s - 6, 3, 1, '#839172');
}
export function clock(c: Ink, x: number, g: number) {
  rect(c, x - 7, g - 39, 15, 39, '#c1ae8c');
  rect(c, x + 4, g - 39, 4, 39, '#928574');
  for (let i = 0; i < 6; i++) rect(c, x - 7 + (i % 2) * 3, g - 3 - i * 6, 3, 1, '#a29880');
  rect(c, x - 9, g - 40, 19, 2, '#54574d');
  rect(c, x - 6, g - 47, 13, 8, '#596660');
  for (const i of [-4, 0, 4]) rect(c, x + i, g - 46, 2, 5, '#253a38');
  poly(
    c,
    [
      [x - 9, g - 47],
      [x, g - 61],
      [x + 9, g - 47],
    ],
    '#4e7469'
  );
  line(c, x - 9, g - 47, x, g - 61, '#9eb6a0');
  rect(c, x, g - 65, 1, 6, brass);
  disk(c, x, g - 30, 5, '#746c54');
  disk(c, x, g - 30, 4, '#e0cfa6');
  line(c, x, g - 30, x + 2, g - 31, wood);
  line(c, x, g - 30, x - 1, g - 33, wood);
  rect(c, x - 3, g - 10, 6, 10, timber);
}
export function lighthouse(c: Ink, x: number, y: number) {
  poly(
    c,
    [
      [x - 3, y - 37],
      [x + 4, y - 37],
      [x + 7, y],
      [x - 7, y],
    ],
    '#d6c5a1'
  );
  poly(
    c,
    [
      [x + 2, y - 37],
      [x + 4, y - 37],
      [x + 7, y],
      [x + 3, y],
    ],
    '#a59a86'
  );
  rect(c, x - 4, y - 27, 9, 6, '#a35c47');
  rect(c, x, y - 17, 2, 3, '#455958');
  rect(c, x - 6, y - 39, 13, 2, timber);
  rect(c, x - 4, y - 45, 9, 6, '#394e50');
  rect(c, x - 2, y - 44, 4, 4, '#637571');
  poly(
    c,
    [
      [x - 6, y - 45],
      [x, y - 51],
      [x + 7, y - 45],
    ],
    '#78564a'
  );
}
export function props(
  c: Ink,
  x: number,
  y: number,
  kind: 'barrel' | 'crate' | 'bench' | 'net' | 'cat' | 'steps' | 'fence'
) {
  if (kind === 'barrel') {
    rect(c, x + 1, y - 6, 5, 6, wood);
    rect(c, x, y - 5, 7, 4, '#9c7953');
    rect(c, x, y - 4, 7, 1, '#5c6156');
    rect(c, x, y - 1, 7, 1, '#494c42');
  }
  if (kind === 'crate') {
    rect(c, x, y - 6, 7, 6, '#97764f');
    rect(c, x + 1, y - 5, 5, 4, '#685640');
    line(c, x, y - 1, x + 6, y - 6, '#bb9967');
  }
  if (kind === 'bench') {
    rect(c, x, y - 4, 10, 2, wood);
    rect(c, x, y - 6, 10, 1, '#ac8158');
    rect(c, x + 1, y - 3, 1, 3, timber);
    rect(c, x + 8, y - 3, 1, 3, timber);
  }
  if (kind === 'steps')
    for (let i = 0; i < 5; i++) {
      rect(c, x + i * 3, y - i * 2, 4, 2, stone);
      rect(c, x + i * 3, y - i * 2 + 1, 4, 1, '#646d63');
    }
  if (kind === 'fence')
    for (let i = 0; i < 7; i++) {
      rect(c, x + i * 4, y - 4, 1, 5, wood);
      rect(c, x, y - 3, 25, 1, '#b49b79');
    }
  if (kind === 'net') {
    rect(c, x, y - 10, 1, 10, timber);
    rect(c, x + 16, y - 10, 1, 10, timber);
    for (let i = 1; i < 15; i += 3) {
      line(c, x + i, y - 8, x + Math.min(i + 5, 15), y - 3, '#8b9681');
      line(c, x + i, y - 3, x + Math.min(i + 5, 15), y - 8, '#788778');
    }
  }
  if (kind === 'cat')
    stamp(c, x, y - 5, ['a.a..', 'aaa..', '.aa.a', 'aaa.a', 'aaaa.'], { a: '#403c34' });
}
export function boat(c: Ink, x: number, y: number, large = false) {
  const w = large ? 32 : 19;
  poly(
    c,
    [
      [x, y],
      [x + w, y - 1],
      [x + w - 4, y + 4],
      [x + 4, y + 4],
    ],
    '#513f36'
  );
  line(c, x, y, x + w, y - 1, '#d8a674');
  rect(c, x + 4, y + 1, w - 9, 1, '#924f40');
  rect(c, x + 5, y - 5, large ? 14 : 7, 5, '#c6b79b');
  rect(c, x + 6, y - 4, 3, 2, '#4d6769');
  if (large) {
    rect(c, x + 11, y - 4, 4, 2, '#4d6769');
    rect(c, x + 4, y - 6, 16, 1, '#45574e');
  }
  rect(c, x + w - 6, y - 15, 1, 15, wood);
  line(c, x + w - 6, y - 14, x + 3, y - 1, '#919182');
  rect(c, x + w - 5, y - 14, 4, 2, '#b16a50');
}
export function figure(c: Ink, x: number, y: number, id: number, active: boolean, tick: number) {
  const coats = ['#4b6b67', '#a35e4e', '#907a4e', '#6b7583'];
  const colors = {
    h: id % 3 ? '#54493d' : '#a99b73',
    s: '#c5a180',
    c: coats[id % 4]!,
    b: '#364442',
    l: flame,
  };
  const raised = active && tick % 6 !== 0;
  stamp(
    c,
    x,
    y - 8,
    [
      '.hh..',
      'hhhs.',
      '.ss..',
      raised ? 'cccs.' : '.cc..',
      '.ccc.',
      '.cc..',
      '.bb..',
      tick % 8 === id % 8 ? 'b..b.' : '.b.b.',
    ],
    colors
  );
  if (active) lamp(c, x + 4, y - (raised ? 5 : 3), true);
}
