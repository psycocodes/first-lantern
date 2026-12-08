import { disk, line, poly, rect, type Ink } from './pixel';

const iron = '#293e40',
  tar = '#343d36',
  hemp = '#988974';
// A gaff-rigged fishing smack tied along the western jetty. Copper seams,
// a furled jib and two reef bands give the boat a distinct silhouette at rest.
export function smack(c: Ink, x: number, y: number) {
  poly(
    c,
    [
      [x - 2, y - 1],
      [x + 4, y],
      [x + 34, y - 1],
      [x + 48, y - 5],
      [x + 43, y + 2],
      [x + 36, y + 6],
      [x + 8, y + 6],
    ],
    tar
  );
  line(c, x, y, x + 37, y - 1, '#d7af83');
  line(c, x + 37, y - 1, x + 48, y - 5, '#cba980');
  line(c, x + 8, y + 3, x + 36, y + 3, '#965746');
  line(c, x + 12, y + 5, x + 34, y + 5, '#a57053');
  rect(c, x + 14, y - 40, 2, 39, '#514936');
  line(c, x + 15, y - 40, x + 15, y - 2, '#ad9770');
  line(c, x + 14, y - 38, x - 1, y - 1, hemp);
  line(c, x + 16, y - 37, x + 49, y - 5, '#737c71');
  poly(
    c,
    [
      [x + 17, y - 35],
      [x + 32, y - 27],
      [x + 39, y - 10],
      [x + 17, y - 7],
    ],
    '#ac6853'
  );
  poly(
    c,
    [
      [x + 17, y - 35],
      [x + 29, y - 26],
      [x + 31, y - 12],
      [x + 17, y - 8],
    ],
    '#cb8b68'
  );
  line(c, x + 17, y - 23, x + 32, y - 20, '#a76f52');
  line(c, x + 17, y - 16, x + 35, y - 15, '#ae7359');
  line(c, x + 15, y - 7, x + 40, y - 10, '#6d543d');
  poly(
    c,
    [
      [x + 12, y - 30],
      [x + 11, y - 8],
      [x + 2, y - 4],
    ],
    '#d6c6a8'
  );
  line(c, x + 11, y - 15, x + 6, y - 7, '#afaa94');
  line(c, x + 15, y - 40, x + 23, y - 38, '#c07a50');
  rect(c, x + 4, y - 4, 6, 4, iron);
  rect(c, x + 5, y - 4, 4, 1, '#b29c7f');
  for (let i = 0; i < 4; i++) rect(c, x + 15 + i * 6, y + 1, 2, 1, '#cfad79');
  line(c, x + 1, y - 1, x - 11, y - 8, hemp);
}
// Net-mender's derrick on timber piles. The pulley, folded net and ladder
// belong to the fixed quay; only the person and harbor water move.
export function derrick(c: Ink, x: number, y: number) {
  rect(c, x - 10, y - 2, 38, 3, '#b39970');
  rect(c, x - 10, y + 1, 38, 2, '#594f3e');
  for (const dx of [-7, 8, 22]) {
    rect(c, x + dx, y + 2, 3, 10, tar);
    rect(c, x + dx, y + 3, 1, 8, '#927b5b');
    line(c, x + dx, y + 8, x + dx + 6, y + 2, '#74664e');
  }
  rect(c, x + 19, y - 31, 3, 30, '#5c5443');
  rect(c, x + 19, y - 31, 1, 28, '#c6ab7c');
  line(c, x - 3, y - 19, x + 20, y - 32, tar);
  line(c, x - 4, y - 20, x + 20, y - 33, '#b89563');
  line(c, x + 20, y - 15, x + 2, y - 23, tar);
  line(c, x + 20, y - 32, x + 24, y - 2, '#86795f');
  disk(c, x - 3, y - 19, 2, iron);
  rect(c, x - 3, y - 16, 1, 10, hemp);
  line(c, x - 4, y - 6, x - 8, y - 3, '#7c8875');
  line(c, x - 4, y - 6, x + 2, y - 3, '#7c8875');
  rect(c, x + 6, y + 1, 1, 10, hemp);
  rect(c, x + 10, y + 1, 1, 10, hemp);
  for (let i = 0; i < 3; i++) rect(c, x + 6, y + 3 + i * 3, 5, 1, '#b89769');
}
export function roofDetails(c: Ink, x: number, y: number, w: number, pitch: number, type: string) {
  // A few ridge tiles and the sunny edge are enough at this scale.
  for (let i = 0; i < 3; i++)
    rect(c, x + Math.floor(w * 0.4) + i * 4, y - pitch + 3 + (i % 2), 3, 1, '#a08b72');
  if (type === 'bakery') {
    for (let i = 0; i < 3; i++) line(c, x + 14 + i * 5, y - 7, x + 16 + i * 5, y - 4, '#b98261');
    rect(c, x + 2, y + 1, 6, 1, '#e3bc8c');
  }
  if (type === 'townhouse') {
    poly(
      c,
      [
        [x - 3, y - 12],
        [x + 4, y - 17],
        [x + 10, y - 11],
      ],
      '#495d58'
    );
    rect(c, x + 1, y - 11, 7, 5, '#a89c82');
    rect(c, x + 3, y - 11, 3, 4, '#405454');
    line(c, x - 3, y - 11, x + 4, y - 17, '#c8b393');
  }
  if (type === 'market') {
    rect(c, x + 12, y - 18, 16, 5, '#737e6c');
    rect(c, x + 14, y - 17, 2, 3, '#344d49');
    rect(c, x + 19, y - 17, 2, 3, '#344d49');
    rect(c, x + 24, y - 17, 2, 3, '#344d49');
    poly(
      c,
      [
        [x + 9, y - 18],
        [x + 14, y - 22],
        [x + 25, y - 22],
        [x + 30, y - 18],
      ],
      '#597369'
    );
    line(c, x + 14, y - 22, x + 25, y - 22, '#b3af8b');
  }
}
export function stonework(c: Ink) {
  // A switchback lane and dry-stone terraces link the upper town and quay.
  poly(
    c,
    [
      [62, 140],
      [159, 123],
      [206, 118],
      [222, 121],
      [178, 129],
      [144, 136],
      [190, 134],
      [241, 126],
      [276, 126],
      [297, 132],
      [327, 134],
      [344, 141],
      [306, 140],
      [275, 132],
      [242, 131],
      [190, 140],
      [129, 145],
      [115, 142],
      [139, 135],
      [78, 145],
    ],
    '#a0987c'
  );
  line(c, 129, 146, 191, 141, '#616f61');
  line(c, 190, 141, 242, 132, '#707b69');
  for (const [x, y, w] of [
    [35, 137, 32],
    [112, 128, 36],
    [174, 119, 24],
    [356, 122, 35],
    [399, 135, 21],
  ] as const) {
    rect(c, x, y, w, 4, '#718072');
    rect(c, x, y, w, 1, '#b4a890');
    for (let i = 1; i < w - 3; i += 6) rect(c, x + i, y + 2, 3, 1, '#899082');
  }
  // Vary the stone hue under the viaduct's arch rings.
  for (let i = 0; i < 5; i++) {
    const x = 239 + i * 18;
    for (let j = 0; j < 7; j++) {
      const a = Math.PI + (j * Math.PI) / 6;
      rect(c, x + 7 * Math.cos(a), 119 + 7 * Math.sin(a), 2, 2, j % 2 ? '#c9b899' : '#aea58b');
    }
    rect(c, x + 7, 121, 2, 4, '#8b8e78');
  }
}
