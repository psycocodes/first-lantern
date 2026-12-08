import { gulls, workCrane, washing, chimneySmoke } from './dockwork';
import { beacon, groundAt } from './terrain';
import type { Light } from '../townTime';
import { makeHarbor, sunPosition } from './harbor';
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
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => v / 16);
function spill(s: Surface, x: number, y: number, r: number, depth: number) {
  r *= 1.3;
  const warm = tint(m.amber);
  for (let j = Math.max(0, Math.floor(y - r)); j < Math.min(H, y + r); j++)
    for (let i = Math.max(0, Math.floor(x - r)); i < Math.min(W, x + r); i++) {
      const d = ((i - x) ** 2 + (j - y) ** 2) / (r * r),
        k = j * W + i;
      // Stepped, ordered-dither bands read as pixel light instead of a smooth airbrush.
      if (d < 1 && Math.abs(s.depth[k]! - depth) < 39)
        s.color[k] = mix(s.color[k]!, warm, (Math.floor((1 - d) ** 1.4 * 4 + bayer[(j & 3) * 4 + (i & 3)]!) / 4) * 0.58);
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
        ? ['#43a5a9', '#32848d', '#9bd9c3', '#267987']
        : time === 'sunset'
        ? ['#7c81a1', '#726f94', '#c19498', '#4a6188']
        : ['#375783', '#264568', '#7288a9', '#2b4b75']
    ).map((c) => tint(c));
  for (let i = 0; i < 440; i++) {
    const y = 168 + ((i * 29) % 190),
      scale = (y - 145) / 160,
      x = ((i * 127 + Math.floor(i / 17) * 13 + phase * ((i % 3) + 1)) % 821) - 12;
    const w = (2 + (i % 9)) * scale;
    water(s, x, y, w, inks[i % 4]!);
    if (i % 6 === 0) water(s, x + w, y + 1, 3 * scale, inks[(i + 1) % 4]!);
  }
  // Long, broken light paths share the horizontal position of the sun or moon.
  // Ripple pairs rock about a fixed center rather than marching across the bay.
  const sourceX = sunPosition(time);
  const glints = time === 'night'
    ? ['#7295b3', '#a4c4cb', '#d5ddc0']
    : time === 'sunset' ? ['#bb7980', '#f3a16e', '#ffe49e'] : ['#76c7b7', '#b5e3c4', '#fff0ba'];
  const gleam = glints.map(c => tint(c));
  for (let i = 0; i < 92; i++) {
    const y = 169 + (i * 37) % 186;
    const drift = (y - farWater) / 190;
    const distance = ((i * 67) % 101) / 50 - 1;
    const x = sourceX + distance * (5 + 43 * drift) + Math.sin(t * 0.8 + i * 3) * (1 + 3 * drift);
    const width = 2 + drift * (2 + (i % 8)) * (1.2 - Math.abs(distance) * 0.4);
    water(s, x, y, width, gleam[Math.abs(distance) < 0.32 ? 2 : i % 2]!);
  }
}
export function prepareScene(weather: Weather, day: number, id: Landmark, time: Light) {
  const harbor = makeHarbor(weather, day, time);
  const lit = surface(),
    frame = surface();
  frame.grade = lit.grade = harbor.grade;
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
  const shutters = harbor.lamps
    .filter((site) => site.model.v >= 205 && site.w >= 6)
    .map((site) => ({
      site,
      rank:
        (harbor.lamps.indexOf(site) - Math.floor(harbor.lamps.length * 0.5) + harbor.lamps.length) %
        harbor.lamps.length,
      angle: 0.16,
    }));
  let previousTime = 0;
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
    const elapsed = Math.min(0.2, Math.max(0, t - previousTime));
    previousTime = t;
    for (const shutter of shutters) {
      const { site } = shutter,
        target = shutter.rank < lastCount ? 2.66 : 0.16;
      shutter.angle =
        s.mode === 'replay' && t > 0
          ? shutter.angle + (target - shutter.angle) * (1 - Math.exp(-elapsed * 6))
          : target;
      const a = new Model(frame, site.model.u, site.model.v, site.model.base, site.model.scale);
      const hinge = site.x - 0.55,
        z = site.z + 2.7,
        h = site.h,
        dx = Math.cos(shutter.angle) * site.w * 0.36,
        dz = Math.sin(shutter.angle) * site.w * 0.36;
      a.plane(
        [
          [hinge, z, h],
          [hinge + dx, z + dz, h],
          [hinge + dx, z + dz, h + site.w * 1.35],
          [hinge, z, h + site.w * 1.35],
        ],
        '#54736a'
      );
      for (const f of [0.28, 0.75])
        a.rod(
          [hinge, z + 0.1, h + site.w * f],
          [hinge + dx, z + dz + 0.1, h + site.w * f],
          0.65,
          '#889585'
        );
    }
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
    fishingBoat(boat, true, Math.sin(t * 1.3) * 1.6 + 1.7);
    // The pilot follows a sheltered channel that clears the exposed jetty pilings.
    const skiffX = 349 - 38 * Math.cos(t * 0.23),
      skiffY = 296 + 2 * Math.sin(t * 0.46);
    const skiff = new Model(frame, skiffX, skiffY, 0.55 * Math.sin(t * 1.6), 1.13);
    fishingBoat(skiff, false);
    const stroke = Math.sin(t * 2.7),
      dip = 1.4 * (1 + Math.cos(t * 2.7));
    for (const side of [-1, 1]) {
      const tip: readonly [number, number, number] = [stroke * 6, side * 14, 1.3 + dip];
      skiff.rod([-stroke * 1.4, side * 2.2, 8.8], tip, 1.0, m.oak);
      skiff.rod([stroke * 5, side * 11, 2.8 + dip], tip, 2.1, m.lime);
    }
    const pilot = skiff.child(1, 0, 6.5);
    pilot.box(-2, -2, 0, 4, 3.7, 4.6, '#52717c');
    pilot.box(-1.6, -1.7, 4.5, 3.3, 3.4, 3.5, '#cd9c76');
    pilot.box(-2.2, -2, 7.5, 4.4, 4.2, 1.4, m.moss);
    for (let i = 0; i < 4; i++)
      water(frame, skiffX - 12 + 4 * i, skiffY + 4 + i, 6 - i, tint('#82a7ad'));
    chimneySmoke(frame, harbor.vents, t);
    washing(frame, t);
    workCrane(frame, t);
    gulls(frame, t, time);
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
      const [u, v] = sites[i]!,
        litActor = i < Math.ceil(ratio * sites.length);
      const walking = i === 2 || i === 5 || i === 7,
        travel = walking
          ? (1 - Math.cos(t * (time === 'day' ? 0.65 : time === 'night' ? 0.3 : 0.47) + i)) * 2
          : 0;
      const x = u + travel + (i === 7 ? reveal * 37 : 0),
        y = v - travel * 0.18 + (i === 7 ? reveal * 3 : 0);
      const a = new Model(frame, x, y, groundAt(x, y), i === 1 || i === 2 ? 1.2 : 1.05);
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
