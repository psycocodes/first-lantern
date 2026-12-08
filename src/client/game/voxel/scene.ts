import type { Light } from '../townTime';
import { makeHarbor, beacon } from './harbor';
import { fishingBoat, glazing, lantern, resident } from './models';
import { festival } from './festivals';
import { W, H, Model, mat as m, mix, surface, tint, type Surface } from './volume';
import type { Landmark, Weather } from '../rendering/events';

export type Mode = 'ambient' | 'preview' | 'forecast' | 'replay' | 'final';
export type VisualState = {
  mode: Mode;
  players: number;
  joined: number;
  tipped: boolean;
  target: number;
  personal?: boolean | undefined;
  threshold?: number | undefined;
};
const farWater = 166;
function water(s: Surface, x: number, y: number, w: number, ink: number) {
  if (y < farWater || y >= H) return;
  const at = Math.round(y) * W;
  for (let i = Math.max(0, Math.round(x)); i < Math.min(W, x + w); i++)
    if (s.depth[at + i]! < -999) s.color[at + i] = ink;
}
function spill(s: Surface, x: number, y: number, r: number, depth: number) {
  const warm = tint(m.amber);
  for (let j = Math.max(0, Math.floor(y - r)); j < Math.min(H, y + r); j++)
    for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(W, x + r); i++) {
      const d = ((i - x) ** 2 + (j - y) ** 2) / (r * r),
        k = j * W + i;
      if (d < 1 && Math.abs(s.depth[k]! - depth) < 39)
        s.color[k] = mix(s.color[k]!, warm, (1 - d) ** 1.5 * 0.51);
    }
}
function reflect(s: Surface, x: number, y: number, t: number, size: number) {
  x = Math.round(x);
  if (x < 0 || x >= W) return;
  y = Math.max(farWater, Math.round(y));
  // Begin in the channel beyond the last foreground quay or jetty at this column.
  while (y < H - 2 && s.depth[y * W + x]! > -999) y++;
  for (let i = 0; i < size; i++) {
    const yy = y + 2 + i * 2,
      dx = Math.sin(i * 2.3 + t * 1.4) * 2.3,
      w = (size - i) * 0.62 + 2;
    water(s, x - w / 2 + dx, yy, w, i < 3 ? tint('#e7b878') : tint(i % 2 ? '#c0a078' : '#a49b83'));
  }
}
function stream(s: Surface, t: number, time: Light) {
  const phase = Math.floor(t * 3),
    inks = (
      time === 'day'
        ? ['#a7d7cf', '#7caeaf', '#c2dfd1', '#69a5aa']
        : time === 'sunset'
        ? ['#bfa898', '#b59f86', '#c9b49d', '#7d9699']
        : ['#597888', '#43627b', '#6a8895', '#436373']
    ).map((c) => tint(c));
  for (let i = 0; i < 440; i++) {
    const y = 168 + ((i * 29) % 190),
      scale = (y - 145) / 160,
      x = ((i * 127 + Math.floor(i / 17) * 13 + phase * ((i % 3) + 1)) % 821) - 12;
    const w = (2 + (i % 9)) * scale;
    water(s, x, y, w, inks[i % 4]!);
    if (i % 6 === 0) water(s, x + w, y + 1, 3 * scale, inks[(i + 1) % 4]!);
  }
}
export function prepareScene(weather: Weather, day: number, id: Landmark, time: Light) {
  const harbor = makeHarbor(weather, day, time);
  const lit = surface(),
    frame = surface();
  let lastCount = -1;
  const sheet = document.createElement('canvas');
  sheet.width = W;
  sheet.height = H;
  const ctx = sheet.getContext('2d')!;
  const lights: { x: number; y: number }[] = [];
  function lighting(count: number) {
    if (count === lastCount) return;
    lastCount = count;
    lit.color.set(harbor.base.color);
    lit.depth.set(harbor.base.depth);
    lights.length = 0;
    for (let i = 0; i < count; i++) {
      // Start at the harbor street and work out toward the upper terraces.
      const k = (i + Math.floor(harbor.lamps.length * 0.5)) % harbor.lamps.length,
        site = harbor.lamps[k]!;
      const a = new Model(lit, site.model.u, site.model.v, site.model.base, site.model.scale);
      glazing(a, site.x, site.z, site.h, site.w, true);
      const [x, y, depth] = a.p(site.x + site.w / 2, site.z + 2, site.h + site.w * 0.6);
      spill(lit, x, y, site.w * 2.65, depth);
      lights.push({ x, y: Math.max(site.model.v + 12, 214) });
    }
  }
  let crossingTime: number | null = null;
  function draw(s: VisualState, t: number, flagX?: number) {
    const active = s.mode !== 'preview' && s.mode !== 'ambient',
      ratio = active && s.players ? Math.min(1, s.joined / s.players) : 0,
      on = active && s.tipped;
    if (!on) crossingTime = null;
    if (on && crossingTime === null) crossingTime = t;
    const progress = on ? (s.mode === 'replay' ? Math.min(1, (t - (crossingTime ?? t)) / 0.78) : 1) : 0;
    const reveal = progress * progress * (3 - 2 * progress);
    const count = ratio > 0 ? Math.max(1, Math.round(ratio * harbor.lamps.length)) : 0;
    lighting(Math.min(harbor.lamps.length, count + (time === 'night' ? 2 : 0)));
    frame.color.set(lit.color);
    frame.depth.set(lit.depth);
    stream(frame, t, time);
    for (const l of lights) reflect(frame, l.x, l.y, t, 8);
    // Long reflected hull and a broken pair of wake lines share the sailboat's waterline.
    for (let i = 0; i < 16; i++) {
      const j = (i * 11) % 29;
      water(
        frame,
        472 + j + Math.sin(t + i) * 2,
        320 + (i % 7),
        4 + (i % 4),
        tint(i % 3 ? '#35556b' : '#647a81')
      );
    }
    const boat = new Model(frame, 503, 313, Math.sin(t * 1.1) * 0.7, 1.77);
    water(frame, 475, 320, 46, tint('#345469'));
    water(frame, 482, 323, 29, tint('#41677a'));
    fishingBoat(boat, true);
    fishingBoat(new Model(frame, 310, 295, Math.sin(t * 0.8 + 2) * 0.55, 1.17), false);
    for (const [cx, cy] of [
      [145, 152],
      [228, 150],
      [321, 188],
    ] as const) {
      for (let i = 0; i < 4; i++) {
        const age = (t * 0.38 + i * 0.25) % 1,
          x = cx + age * 8,
          y = cy - age * 11;
        const px = Math.round(x),
          py = Math.round(y);
        for (let dy = 0; dy < 2; dy++)
          for (let dx = 0; dx < 2 + Math.floor(age * 2); dx++) {
            const k = (py + dy) * W + px + dx;
            if (frame.depth[k]! < 0)
              frame.color[k] = mix(frame.color[k]!, tint('#b9b8ad'), 0.15 * (1 - age));
          }
      }
    }
    festival(frame, id, ratio, on, t, reveal);
    const sites = [
      [163, 260, 18],
      [246, 272, 18],
      [281, 263, 18],
      [318, 251, 18],
      [365, 242, 18],
      [397, 239, 18],
      [434, 225, 18],
      [577, 218, 27],
    ] as const;
    for (let i = 0; i < sites.length; i++) {
      const [u, v, base] = sites[i]!,
        litActor = i < Math.ceil(ratio * sites.length);
      const walking = i === 2 || i === 5 || i === 7,
        travel = walking
          ? (1 - Math.cos(t * (time === 'day' ? 0.65 : time === 'night' ? 0.3 : 0.47) + i)) * 2
          : 0;
      const a = new Model(
        frame,
        u + travel + (i === 7 ? reveal * 37 : 0),
        v - travel * 0.18 + (i === 7 ? reveal * 3 : 0),
        base,
        i === 1 || i === 2 ? 1.2 : 1.05
      );
      a.plane(
        [
          [-3, -0.7, 0.12],
          [3, -0.7, 0.12],
          [6, 4, 0.12],
          [-1, 4, 0.12],
        ],
        '#808375'
      );
      resident(a, i, walking ? t * 2.3 + i : 0, litActor, i === 1 ? 'crate' : 'lantern');
    }
    if (on) {
      const b = new Model(frame, ...beacon),
        [lx, ly, ld] = b.p(0, 0, 81);
      b.box(-3, -3, 76.5, 6, 6, 9, m.amber);
      const turn = Math.sin(t * 0.8);
      b.box(turn * 2 - 0.7, 3.1, 77.5, 1.8, 0.7, 7.2, m.flame);
      spill(frame, lx, ly, 17, ld);
      reflect(frame, lx, 240, t, 16);
      const endX = lx + 100 + turn * 36,
        endY = ly + turn * 8;
      for (let x = Math.ceil(lx + 2); x < Math.min(W, endX); x++) {
        const k = (x - lx) / (endX - lx),
          cy = ly + (endY - ly) * k,
          half = 1 + k * 4;
        for (let y = Math.max(0, Math.ceil(cy - half)); y < Math.min(H, cy + half); y++) {
          const n = y * W + x;
          if (frame.depth[n]! < ld)
            frame.color[n] = mix(
              frame.color[n]!,
              tint('#ffe2a0'),
              0.21 * (1 - k * 0.8) * (1 - (0.4 * Math.abs(y - cy)) / half)
            );
        }
      }
    }
    for (const [x, v] of [
      [184, 260],
      [288, 263],
      [363, 240],
      [444, 220],
      [574, 214],
    ].slice(0, Math.ceil(ratio * 5))) {
      const a = new Model(frame, x!, v!, x! > 500 ? 27 : 18);
      lantern(a, 3.2, 0, 8.3, 0.8, true);
      const [px, py, pd] = a.p(3.2, 0, 10);
      spill(frame, px, py, 8, pd);
      reflect(frame, px, v! + 12, t, 6);
    }
    if (flagX !== undefined) {
      const buoy = new Model(frame, flagX, 314 + Math.sin(flagX * 0.028) * 3, Math.sin(t) * 0.45);
      buoy.box(-2.7, -2, 0, 5.5, 4, 2.7, m.tile);
      buoy.box(-0.55, -0.5, 2.7, 1.1, 1.1, 20, m.linen);
      buoy.plane(
        [
          [0, 0, 22],
          [10, 0, 21],
          [8, 1, 16],
          [0, 0, 16],
        ],
        m.amber
      );
    }
    if (s.mode === 'preview' && s.threshold !== undefined) {
      const guide = new Model(frame, 374, 248, 18, 1.22);
      resident(guide, 3, s.threshold === 0 ? t : 0, s.threshold === 0, 'lantern');
      if (s.threshold >= 80) guide.box(-4, 1, 4, 2.2, 2.4, 2, m.oak);
    }
    if (s.personal) lantern(new Model(frame, 365, 242, 18), 5, 4, 10, 1.15, true);
    if (active) {
      const pole = new Model(frame, 384, 253, 2),
        mark = (26 * s.target) / 100;
      pole.box(0, 0, 0, 2.6, 3, 28, m.oak);
      if (ratio > 0) pole.box(0.1, 3, 0.1, 2.3, 0.6, 26 * ratio, m.linen);
      pole.box(-0.6, -0.2, mark, 4, 4.1, 1.2, m.amber);
    }
    if (weather === 'snow' || weather === 'storm')
      for (let i = 0; i < 28; i++) {
        const x = (i * 137 + Math.floor(t * 3)) % W,
          y = Math.floor(9 + ((i * 23 + t * (weather === 'snow' ? 4 : 13)) % 245));
        if (y < H) frame.color[y * W + x] = mix(frame.color[y * W + x]!, tint(m.linen), 0.45);
      }
    ctx.putImageData(frame.image, 0, 0);
    return sheet;
  }
  return { draw, sky: harbor.base.color[0]!, sea: harbor.base.color[(H - 1) * W]! };
}
export function cssColor(n: number) {
  return 'rgb(' + [n & 255, (n >>> 8) & 255, (n >>> 16) & 255].join(',') + ')';
}
