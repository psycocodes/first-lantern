import { derrick, smack, stonework } from './shipyard';
import { disk, layer, line, noise, poly, rect, HEIGHT, WIDTH, type Ink } from './pixel';
import { boat, clock, figure, house, lamp, lighthouse, props, tree, windowAt } from './sprites';
import { paintEvent, type Landmark, type Weather } from './events';

const skies: Record<Weather, readonly [string, string, string, string]> = {
  clear: ['#142e42', '#516f75', '#e8a77a', '#ffdda3'],
  mist: ['#203c48', '#69817e', '#beb79a', '#e9d7ac'],
  autumn: ['#324954', '#a98066', '#e7ac70', '#ffdb98'],
  night: ['#192f40', '#355361', '#82928d', '#dadbc0'],
  storm: ['#344850', '#677f7a', '#ada993', '#d4c29e'],
  snow: ['#475c67', '#92a4a4', '#cbcdc0', '#e9ddc2'],
};
export type Mode = 'ambient' | 'preview' | 'forecast' | 'replay' | 'final';
export type VisualState = {
  mode: Mode;
  joined: number;
  players: number;
  tipped: boolean;
  target: number;
  threshold?: number | undefined;
  personal?: boolean | undefined;
};
const leftRidge = [
  [0, 86],
  [28, 73],
  [53, 82],
  [77, 59],
  [103, 75],
  [125, 79],
  [146, 64],
  [170, 74],
  [192, 81],
  [218, 65],
  [243, 78],
  [273, 72],
  [300, 86],
  [330, 69],
  [349, 61],
  [376, 70],
  [403, 52],
  [430, 65],
  [453, 77],
  [486, 65],
  [512, 74],
] as const;
const backHomes = [
  [5, 116],
  [39, 113],
  [69, 115],
  [105, 111],
  [137, 107],
  [165, 109],
  [199, 103],
  [364, 108],
  [390, 107],
  [465, 119],
  [492, 113],
] as const;
const street = [
  [0, 142, 'workshop'],
  [38, 138, 'cottage'],
  [69, 140, 'bakery'],
  [108, 133, 'townhouse'],
  [131, 132, 'cottage'],
  [159, 130, 'master'],
  [198, 126, 'market'],
  [311, 138, 'cottage'],
  [352, 130, 'townhouse'],
  [377, 132, 'workshop'],
  [419, 141, 'bakery'],
  [463, 142, 'cottage'],
  [491, 140, 'townhouse'],
] as const;
const windows = street.map(
  ([x, y, kind]) =>
    [
      x + 4,
      y - { workshop: 16, cottage: 13, bakery: 19, townhouse: 25, master: 27, market: 18 }[kind] + 4,
    ] as const
);
export const shore = (x: number) => Math.round(151 + 2 * Math.sin(x / 39) + 3 * Math.cos(x / 82));
function dock(c: Ink, x: number, y: number, w: number) {
  rect(c, x, y, w, 3, '#aa8b67');
  rect(c, x - 1, y + 3, w + 2, 2, '#584c40');
  for (let i = 2; i < w; i += 7) {
    rect(c, x + i, y, 1, 2, '#726658');
    if (i % 3 === 2) {
      rect(c, x + i, y + 4, 3, 8, '#4d5148');
      rect(c, x + i, y + 4, 1, 5, '#817258');
    }
  }
}
function sky(c: Ink, weather: Weather, day: number) {
  const [zenith, middle, low, sun] = skies[weather];
  const grad = c.createLinearGradient(0, 0, 0, 108);
  grad.addColorStop(0, zenith);
  grad.addColorStop(0.4, middle);
  grad.addColorStop(1, low);
  c.fillStyle = grad;
  c.fillRect(0, 0, WIDTH, HEIGHT);
  const mx = 365 + (day % 13);
  disk(c, mx, 47, 15, sun);
  rect(c, mx - 13, 49, 10, 1, low);
  // Three cloud banks leave open sky behind the title and a window around the moon.
  for (const [x, y, w] of [
    [6, 54, 45],
    [95, 38, 27],
    [205, 51, 52],
    [308, 63, 34],
    [449, 39, 39],
  ] as const) {
    rect(c, x, y, w, 2, middle);
    rect(c, x + w / 3, y - 2, w / 2, 2, middle);
    rect(c, x + 6, y + 2, w / 2, 1, low);
  }
  if (weather === 'night' || weather === 'clear')
    for (let i = 1; i < 38; i++)
      rect(c, noise(i * 41 + day) * WIDTH, noise(i * 83) * 53, 1, 1, i % 4 ? middle : sun);
  poly(c, [...leftRidge, [512, 122], [0, 122]], '#738980');
  poly(
    c,
    [
      [0, 103],
      [33, 93],
      [54, 94],
      [91, 77],
      [109, 79],
      [132, 91],
      [163, 94],
      [192, 71],
      [207, 68],
      [226, 84],
      [252, 97],
      [284, 92],
      [310, 74],
      [325, 75],
      [341, 88],
      [379, 86],
      [394, 65],
      [412, 68],
      [440, 88],
      [467, 85],
      [492, 90],
      [512, 85],
      [512, 134],
      [0, 134],
    ],
    '#506d65'
  );
  for (const [x, y] of [
    [84, 78],
    [185, 73],
    [307, 75],
    [392, 68],
    [475, 86],
  ] as const) {
    for (let i = 0; i < 9; i++) {
      const h = 4 + ((i * 7) % 8);
      poly(
        c,
        [
          [x + i * 2 - 3, y + 10],
          [x + i * 2, y + 8 - h],
          [x + i * 2 + 3, y + 10],
        ],
        '#4a695f'
      );
    }
  }
  if (weather === 'mist' || weather === 'storm') {
    rect(c, 4, 91, 126, 2, '#91a298');
    rect(c, 238, 90, 65, 2, '#94a69a');
  }
}
function walls(c: Ink) {
  poly(
    c,
    [
      [0, 125],
      [64, 118],
      [119, 118],
      [165, 106],
      [205, 104],
      [250, 108],
      [291, 97],
      [314, 97],
      [334, 108],
      [389, 102],
      [433, 110],
      [474, 123],
      [512, 117],
      [512, 159],
      [0, 159],
    ],
    '#768373'
  );
  for (let x = 0; x < WIDTH; x += 4) {
    const y = shore(x);
    rect(c, x, y - 9, 4, 10, '#8d8c76');
    rect(c, x, y, 4, 7, '#566760');
    rect(c, x, y - 1, 4, 2, '#c1ae8d');
  }
  for (let i = 0; i < 85; i++) {
    const x = i * 6;
    rect(c, x, shore(x) + 2 + (i % 2) * 2, 3, 1, '#748276');
  }
  // The high causeway opens onto a dark millrace through five stone arches.
  rect(c, 230, 109, 90, 18, '#a09a80');
  rect(c, 228, 106, 94, 3, '#c3af8d');
  for (let i = 0; i < 5; i++) {
    const x = 233 + i * 18;
    disk(c, x + 6, 119, 6, '#415953');
    rect(c, x, 119, 13, 9, '#415953');
  }
}
function streetFurniture(c: Ink) {
  for (const [x, y] of [
    [23, 141],
    [122, 133],
    [227, 127],
    [373, 132],
    [450, 141],
  ] as const)
    props(c, x, y, 'steps');
  for (const x of [17, 198, 299, 431]) {
    rect(c, x, shore(x) - 14, 1, 13, '#4c5146');
    line(c, x, shore(x) - 13, x + 4, shore(x) - 13, '#5b6050');
    lamp(c, x + 4, shore(x) - 10, false);
  }
  props(c, 46, 143, 'net');
  props(c, 80, 145, 'barrel');
  props(c, 86, 145, 'crate');
  props(c, 91, 144, 'crate');
  props(c, 178, 140, 'bench');
  props(c, 304, 142, 'bench');
  props(c, 375, 143, 'fence');
  for (const x of [26, 147, 365, 480]) tree(c, x, 137, 8);
  for (let i = 0; i < 4; i++) tree(c, 242 + i * 10, 107 - i * 3, 6);
  line(c, 127, 114, 152, 117, '#746e62');
  for (let i = 0; i < 4; i++) rect(c, 132 + i * 5, 115 + (i % 2), 3, 4, i % 2 ? '#c9c3a5' : '#aa7d6c');
  dock(c, 37, 156, 65);
  dock(c, 328, 156, 60);
  props(c, 41, 156, 'barrel');
  props(c, 52, 156, 'crate');
  props(c, 363, 156, 'cat');
}
export function scenery(weather: Weather, day: number) {
  const c = layer();
  sky(c, weather, day);
  for (const [x, y] of backHomes) {
    rect(c, x, y - 7, 15, 8, '#9d9e88');
    poly(
      c,
      [
        [x - 2, y - 7],
        [x + 4, y - 13],
        [x + 12, y - 13],
        [x + 17, y - 7],
      ],
      '#69776d'
    );
    rect(c, x + 4, y - 5, 2, 3, '#65756f');
    rect(c, x + 10, y - 5, 2, 2, '#79857a');
  }
  walls(c);
  stonework(c);
  clock(c, 339, 113);
  lighthouse(c, 418, 109);
  street.forEach(([x, y, kind]) => {
    poly(
      c,
      [
        [x + 2, y],
        [x + 23, y - 1],
        [x + 33, y + 2],
        [x + 10, y + 3],
      ],
      '#637266'
    );
    house(c, x, y, kind);
  });
  for (let x = 0; x < WIDTH; x++) {
    const y = shore(x) + 7;
    rect(c, x, y, 1, HEIGHT - y, '#34575b');
  }
  for (let i = 0; i < 9; i++) {
    const y = 160 + i * 4;
    for (let j = 0; j < 12; j++)
      rect(c, (j * 47 + i * 17) % WIDTH, y, 7 + ((j + i) % 16), 1, i % 3 ? '#406368' : '#496c70');
  }
  // Rubbed-down distant colors and a cool low tide give the lit windows headroom.
  for (let j = 0; j < 5; j++) {
    const y = 161 + j * 7;
    for (let i = 0; i < 12; i++) {
      const x = (i * 47 + j * 17) % WIDTH,
        run = 10 + ((i * 7 + j) % 29);
      line(c, x, y, x + run, y + (i % 2), '#466967');
      rect(c, x + run, y + (i % 2), 3, 1, '#66837c');
    }
  }
  streetFurniture(c);
  derrick(c, 94, 158);
  c.fillStyle = weather === 'night' ? 'rgba(9,27,41,.32)' : 'rgba(15,39,45,.13)';
  c.fillRect(0, 87, WIDTH, HEIGHT - 87);
  return c.canvas;
}
function reflection(c: Ink, x: number, tick: number, rows: number) {
  for (let i = 0; i < rows; i++) {
    const y = shore(x) + 9 + i * 3,
      drift = [0, 1, 1, 0, -1, -1][(i + tick) % 6]!;
    const w = Math.max(1, 6 - i);
    rect(c, x + drift - w / 2, y, w, 1, i < 2 ? '#d0aa77' : '#9b926e');
  }
}
const wharfPeople = [
  [20, 143],
  [62, 144],
  [102, 143],
  [150, 139],
  [189, 140],
  [216, 138],
  [231, 139],
  [253, 140],
  [274, 141],
  [290, 140],
  [317, 144],
  [344, 145],
  [365, 140],
  [396, 141],
  [446, 145],
  [476, 145],
] as const;
export function waterfront(c: Ink, id: Landmark, state: VisualState, weather: Weather, tick: number) {
  const active = state.mode === 'forecast' || state.mode === 'replay' || state.mode === 'final';
  const ratio = active && state.players > 0 ? Math.max(0, Math.min(1, state.joined / state.players)) : 0;
  const lit = Math.floor(ratio * windows.length);
  smack(c, 98, 174 + (tick % 14 < 7 ? 0 : 1));
  for (let i = 0; i < lit; i++) {
    const [x, y] = windows[(i * 5) % windows.length]!;
    poly(
      c,
      [
        [x, y + 4],
        [x + 4, y + 4],
        [x + 11, y + 13],
        [x + 3, y + 13],
      ],
      'rgba(247,177,83,.21)'
    );
    rect(c, x - 2, y + 6, 8, 1, '#ad8861');
    windowAt(c, x, y, true);
    reflection(c, x, tick, 5);
  }
  for (let i = 0; i < wharfPeople.length; i++) {
    const [x, y] = wharfPeople[i]!;
    figure(c, x, y, i, i < Math.floor(ratio * wharfPeople.length), tick);
  }
  // Structural reflections under each hull remain cool. Only lit sources cast amber.
  for (const [x, y] of [
    [61, 170],
    [388, 179],
  ] as const) {
    rect(c, x + 3 + (tick % 2), y + 7, 12, 1, '#526d69');
    rect(c, x + 6, y + 9, 7, 1, '#416165');
    boat(c, x, y + (tick % 12 < 6 ? 0 : 1), x === 388);
  }
  for (let i = 0; i < 20; i++) {
    const x = (i * 29 + (tick % 12)) % WIDTH;
    rect(c, x, shore(x) + 7, 3, 1, '#84988a');
    rect(c, x + 7, 167 + ((i * 13) % 25), 3 + (i % 4), 1, '#678582');
  }
  const tipped = active && state.tipped;
  paintEvent(c, id, ratio, tipped, tick);
  if (tipped) {
    // A harbor-wide acknowledgment, secondary to the day's landmark.
    const lift = [0, 0, 1, 1, 2, 2, 2, 1, 1, 0][tick % 10]!;
    poly(
      c,
      [
        [419, 65],
        [510, 45 + lift],
        [510, 56 + lift],
        [419, 67],
      ],
      'rgba(255,220,147,.19)'
    );
    poly(
      c,
      [
        [419, 65],
        [493, 52 + lift],
        [493, 57 + lift],
        [419, 66],
      ],
      'rgba(255,225,158,.26)'
    );
    disk(c, 418, 66, 4, 'rgba(255,214,131,.30)');
    rect(c, 416, 65, 5, 3, '#ffe6a0');
    reflection(c, 418, tick, 8);
    for (const x of [17, 198, 299, 431]) {
      lamp(c, x + 4, shore(x) - 10, true);
      reflection(c, x + 4, tick, 4);
    }
  }
  if (weather === 'snow')
    for (let i = 0; i < 14; i++)
      rect(c, (i * 43 + tick) % WIDTH, 31 + ((i * 19 + tick) % 100), 1, 1, '#d4d7c2');
  if (weather === 'storm')
    for (let i = 0; i < 9; i++)
      line(
        c,
        (i * 59 + tick) % WIDTH,
        40 + ((i * 29 + tick * 2) % 92),
        ((i * 59 + tick) % WIDTH) - 1,
        43 + ((i * 29 + tick * 2) % 92),
        '#81968c'
      );
}
export const skyTop = (weather: Weather) => skies[weather][0];
