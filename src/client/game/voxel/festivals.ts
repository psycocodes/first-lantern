import { Model, mat as m, type Point } from './volume';
import { fishingBoat, lantern, tree } from './models';
import type { Landmark } from '../rendering/events';
import { square, clockSite, bridgeSite, bridgeRise } from './terrain';
import type { Surface } from './volume';
function cloth(a: Model, x: number, z: number, h: number, w: number, d: number, color: string) {
  a.plane(
    [
      [x, z, h],
      [x + w, z, h - 0.6],
      [x + w - 0.35, z + 0.8, h - d + 1],
      [x + 0.3, z + 0.8, h - d],
    ],
    color
  );
  a.rod([x + w * 0.5, z + 0.9, h - 1], [x + w * 0.5, z + 0.9, h - d + 2], 0.85, m.amber);
}
function paper(a: Model, k: number) {
  a.plane(
    [
      [-6 * k, 0, 2 * k],
      [5 * k, 0, 2 * k],
      [3 * k, 2 * k, 0],
      [-3 * k, 2 * k, 0],
    ],
    m.linen
  );
  a.plane(
    [
      [-4 * k, 0, 2 * k],
      [0, 0, 6 * k],
      [2 * k, 2 * k, 2 * k],
    ],
    m.plaster
  );
  a.plane(
    [
      [0, 0, 6 * k],
      [4 * k, 0, 2 * k],
      [2 * k, 2 * k, 2 * k],
    ],
    m.linen,
    0.84
  );
}
function kite(a: Model, x: number, h: number, size: number, t: number) {
  const z = Math.sin(t * 0.7 + x) * 1.7;
  a.rod([0, 0, 4], [x, z, h], 0.65, m.linen);
  a.plane(
    [
      [x, z, h + size],
      [x + size, z, h],
      [x, z + 2, h - size * 1.45],
    ],
    m.tile
  );
  a.plane(
    [
      [x, z, h + size],
      [x, z + 2, h - size * 1.45],
      [x - size, z, h],
    ],
    m.amber
  );
  a.rod([x, z + 2, h - size * 1.45], [x + 2, z, h - size * 1.45 - 5], 0.8, m.linen);
}
export function festival(
  s: Surface,
  id: Landmark,
  ratio: number,
  on: boolean,
  t: number,
  reveal: number
) {
  const a = new Model(s, ...square),
    n = (max: number) => Math.floor(ratio * max);
  switch (id) {
    case 'lantern':
    case 'orchard': {
      for (let i = 0; i < 8; i++) {
        const p = new Model(s, 360 + i * 5.3, 224 - i * 3.45, 18);
        p.box(-2, -1, 0, 5.7, 3.6, 0.9, i < n(8) ? m.lime : m.stone);
        if (id === 'lantern') {
          p.box(-1, -1, 1, 1.3, 1.3, 7, m.oak);
          lantern(p, -0.4, -0.3, 7, 0.78, i < n(8));
        } else if (i % 3 === 0) tree(p.child(-4, -3, 0), 12, i, true);
      }
      const p = new Model(s, 402, 195, 18);
      if (id === 'lantern') {
        p.box(-4, -4, 0, 8, 8, 2.6, m.stone);
        p.box(-1.4, -1.4, 2.5, 2.8, 2.8, 14, m.oak);
        lantern(p, 0, 0, 16, 2.1, on);
        p.box(-4, -4, 26.1, 8, 8, 1, m.tile);
      } else if (on) {
        p.box(-5, 0, 0, 2, 2, 8, m.oak);
        p.box(5, 0, 0, 2, 2, 8, m.oak);
        p.box(-5, 0, 8, 12, 2, 1.8, m.lime);
      }
      break;
    }
    case 'barn': {
      a.box(-15, -7, 0, 33, 17, 2, m.stone);
      for (let i = 0; i < 4; i++) {
        const x = -13 + i * 9;
        for (const z of [-6, 7]) a.box(x, z, 2, 1.7, 1.7, 12, m.oak);
        if (i < n(4) || on) {
          a.rod([x, -6, 14], [x, 1, 22], 2, m.oak);
          a.rod([x, 1, 22], [x, 8, 14], 2, m.oak);
        }
      }
      if (on) {
        for (let i = 0; i < 4; i++)
          for (const side of [-1, 1])
            a.box(
              -15,
              side * 2.25 * i - 1.7,
              21 - i * 2.1 - (1 - reveal) * 5,
              33,
              3,
              2.3,
              m.tile,
              1 + i * 0.02
            );
        a.box(-12, 7, 2, 9, 1.5, 12, m.tile);
        a.box(6, 7, 2, 9, 1.5, 12, m.tile);
        a.rod([-11, 9, 3], [-5, 9, 12], 1.2, m.lime);
      }
      break;
    }
    case 'bell':
    case 'clock': {
      const b = new Model(s, ...clockSite);
      if (id === 'bell') {
        const swing = on ? Math.sin(t * 4) * 2.6 : 0;
        b.rod([0, 0, 45], [swing, 0.2, 41], 1.5, m.oak);
        for (let i = 0; i < 4; i++) {
          const w = 3.2 + i * 0.85;
          b.box(swing - w / 2, -w / 2, 40 - i * 1.3, w, w, 1.7, i === 3 ? m.amber : '#b0884d');
        }
        b.box(swing - 0.6, -0.6, 34.9, 1.2, 1.2, 2, m.iron);
        b.rod([swing, 0, 37], [7 + Math.abs(swing), 7, 3], 0.7, m.oak);
        if (on)
          for (let i = 0; i < 3; i++) {
            const h = 51 + i * 3 + Math.sin(t + i) * 2,
              x = -10 - i * 5;
            b.rod([x - 2, 0, h + 1.2], [x, 0, h], 0.7, m.iron);
            b.rod([x, 0, h], [x + 1.8, 0, h + 1.2], 0.7, m.iron);
          }
      } else {
        const v = on ? t * 1.1 : 0;
        b.rod([0, 9, 31], [Math.sin(v) * 3.5, 9, 31 + Math.cos(v) * 3.5], 1.15, m.iron);
        b.rod([0, 9.1, 31], [-1.8, 9.1, 30], 1, m.iron);
      }
      for (let i = 0; i < 5; i++) lantern(b, -9 + i * 4, 9, 2, 0.58, i < n(5) || on);
      break;
    }
    case 'market':
    case 'table': {
      for (let i = 0; i < 4; i++) {
        const x = -18 + i * 11;
        a.box(x, 1, 0, 1.2, 1.2, 5, m.oak);
        a.box(x + 8, 5, 0, 1.2, 1.2, 5, m.oak);
        a.box(x, 0, 5, 10, 7, 1, m.oak);
        if (id === 'market') {
          a.box(x, 0, 5, 1.1, 1.1, 8, m.oak);
          a.box(x + 8, 0, 5, 1, 1, 8, m.oak);
          for (let j = 0; j < 4; j++)
            a.box(
              x + j * 2.5,
              0,
              12 - (j % 2) * 0.3,
              2.6,
              i < n(4) || on ? 9 : 2,
              1.3,
              j % 2 ? m.linen : i % 2 ? m.tile : m.moss
            );
          if (i < n(4) || on) lantern(a, x + 7, 6, 8, 0.73, true);
        } else if (i < n(4) || on) {
          a.box(x + 3, 2, 6.1, 3, 2.4, 0.4, m.plaster);
          a.box(x + 7, 2, 6.2, 1.4, 1.4, 2, m.amber);
          a.box(x + 2, 8, 2.8, 4.6, 3, 1, m.oak);
          a.box(x + 2, 10, 1, 4.6, 1.2, 5, m.oak);
        }
      }
      if (on) lantern(a, 1, 2, id === 'table' ? 6.6 : 14, 1.3, true);
      break;
    }
    case 'fleet': {
      const count = on ? 14 : n(11);
      for (let i = 0; i < count; i++) {
        const phase = (i * 37 + (on ? t * 2.5 : 0)) % 111;
        paper(
          new Model(s, 377 + phase + (i % 3) * 12, 262 + ((i * 19) % 49) + Math.sin(t + i) * 0.6),
          i === 0 && on ? 1.35 : 0.54 + (i % 3) * 0.18
        );
      }
      break;
    }
    case 'banner':
    case 'garland': {
      const b = id === 'banner' ? new Model(s, ...bridgeSite) : new Model(s, 271, 248, 18);
      const max = id === 'banner' ? 105 : 91;
      for (let i = 0; i <= 10; i++) {
        const x = (i * max) / 10,
          h =
            (id === 'banner' ? 18 + Math.sin((Math.PI * i) / 10) * 13 : 16) + (2 * Math.abs(i - 5)) / 5;
        if (i % 5 === 0) {
          const foot = id === 'banner' ? 12.3 + bridgeRise(x) : 0;
          b.box(x, 7, foot, 1.5, 1.5, h - foot, m.oak);
        }
        if (i < 10) {
          const nh =
            (id === 'banner' ? 18 + Math.sin((Math.PI * (i + 1)) / 10) * 13 : 16) +
            (2 * Math.abs(i - 4)) / 5;
          b.rod([x, 7, h], [x + max / 10, 7, nh], 0.7, m.oak);
        }
        if (i < n(11) || on) {
          if (id === 'banner')
            cloth(b, x + 1, 7, h, 4.7, i === 5 && on ? 5 + 6 * reveal : 5, i % 2 ? m.tile : m.moss);
          else lantern(b, x, 7, h - 3, 0.65, true);
        }
      }
      break;
    }
    case 'wheel': {
      const b = new Model(s, 400, 253, 2),
        r = 12;
      b.box(-12, -8, -4, 4, 13, 26, m.oak);
      const points: Point[] = Array.from({ length: 12 }, (_, i) => {
        const angle = (i * Math.PI) / 6 + (on ? t * 0.65 : 0);
        return [r * Math.cos(angle), 7, 15 + r * Math.sin(angle)];
      });
      points.forEach((p, i) => {
        const q = points[(i + 1) % 12]!;
        b.rod(p, q, 2.15, m.oak);
        b.rod([0, 7, 15], p, 1.2, m.lime);
        b.box(p[0] - 1, 3, p[2] - 1, 2.5, 7, 2.5, m.oak);
      });
      b.box(-1.5, 6, 13.5, 3, 3, 3, m.iron);
      break;
    }
    case 'ferry': {
      const x = on ? 514 - 99 * reveal + Math.sin(t * 0.36) * 1.3 : 532 - n(6) * 3;
      const b = new Model(s, x, 258 + 8 * reveal, Math.sin(t) * 0.5);
      fishingBoat(b, false);
      b.box(-10, -4, 7, 19, 8, 7, m.linen);
      b.box(-12, -5, 14, 22, 10, 1.7, m.tile);
      if (on) {
        lantern(b, 3, 4, 8, 1, true);
        b.rod([-17, 2, 7], [-26, 0, 12], 0.8, m.linen);
      }
      for (let i = 0; i < 6; i++)
        lantern(new Model(s, 365 + i * 11, 249 - i * 1.8, 18), 0, 0, 2, 0.7, i < n(6) || on);
      break;
    }
    case 'observatory': {
      a.box(-10, -8, 0, 21, 18, 9, m.stone);
      for (let j = 0; j < 4; j++) {
        const size = 21 - j * 4.1;
        const shift = on ? 3.2 * reveal : 0;
        a.box(-size / 2 - shift, -size / 2, 9 + j * 2.1, size / 2, size, 2.2, m.slate);
        a.box(shift, -size / 2, 9 + j * 2.1, size / 2, size, 2.2, m.slate);
      }
      if (on) {
        a.rod([0, 0, 14], [7, 1, 24], 3.1, m.oak);
        a.box(6, 0, 23, 4.4, 3.8, 2.6, m.amber);
      }
      break;
    }
    case 'kite': {
      const b = new Model(s, 418, 230, 18);
      for (let i = 0; i < n(6); i++) kite(b, -12 + i * 7, 32 + (i % 3) * 8, 2.7, t);
      if (on) kite(b, 24, 28 + 40 * reveal + Math.sin(t * 0.6) * 1.5, 7.4, t);
      break;
    }
  }
}
