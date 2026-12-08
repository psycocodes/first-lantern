import { Model, mat as m, mix, tint, W, H, type Surface, type Point } from './volume';
import { groundAt } from './terrain';
import type { Light } from '../townTime';

export const craneSite = [327, 251] as const;
export function craneBase(s: Surface) {
  const a = new Model(s, ...craneSite, groundAt(...craneSite));
  a.box(-4, -4, 0, 8, 8, 2.8, m.slate);
  a.box(-1.6, -1.6, 2.8, 3.2, 3.2, 21, m.oak);
  a.box(-2.5, -2.5, 16.5, 5, 5, 1.4, m.iron);
  a.box(-2.4, -2.4, 23, 4.8, 4.8, 2, m.iron);
}
const ease = (x: number) => {
  const t = Math.max(0, Math.min(1, x));
  return t * t * (3 - 2 * t);
};
export function workCrane(s: Surface, t: number) {
  const a = new Model(s, ...craneSite, groundAt(...craneSite)),
    p = (t % 12) / 12;
  // Hoist over the water, swing inboard, lower to dock height and return.
  const swing = ease((p - 0.2) / 0.23) - ease((p - 0.72) / 0.21);
  const lift =
    ease(p / 0.18) - ease((p - 0.45) / 0.12) + ease((p - 0.59) / 0.1) - ease((p - 0.93) / 0.07);
  const angle = 0.28 + swing * 1.91,
    dx = Math.sin(angle),
    dz = Math.cos(angle);
  const tip: Point = [dx * 29, dz * 29, 23],
    tail: Point = [-dx * 6, -dz * 6, 21];
  a.rod(tail, tip, 2.7, m.oak);
  a.rod([0, 0, 14], tip, 1.6, '#b09263');
  a.rod([0, 0, 25], tip, 0.7, m.iron);
  a.box(tail[0] - 2, tail[1] - 2, 18, 4, 4, 4, m.slate);
  const bottom = 2 + lift * 11 + 4 * swing;
  a.rod(tip, [tip[0], tip[1], bottom + 6], 0.85, m.linen);
  const basket = a.child(tip[0], tip[1], bottom);
  for (const i of [-3, 3]) basket.rod([i, 0, 3.2], [0, 0, 6], 0.7, m.oak);
  basket.box(-3, -2, 0, 6.5, 4.5, 3.4, '#8c6944');
  for (const h of [0.45, 2.2]) basket.box(-3.2, -2.2, h, 7, 4.9, 0.55, '#c9a774');
}
export function washing(s: Surface, t: number) {
  const u = 151,
    v = 261,
    ground = groundAt(u, v),
    a = new Model(s, u, v, ground);
  for (const x of [-4, 27]) {
    a.box(x, -0.5, 0, 1.35, 1.35, 15, m.oak);
    a.box(x - 0.25, -0.7, 14.3, 1.85, 1.8, 1, m.iron);
  }
  const sag = (x: number) => 14.7 - 1.4 * Math.sin(((x + 3.4) * Math.PI) / 31);
  for (let i = 0; i < 5; i++) {
    const x = -3.4 + i * 6.2;
    a.rod([x, 0, sag(x)], [x + 6.2, 0, sag(x + 6.2)], 0.65, m.linen);
  }
  for (let i = 0; i < 4; i++) {
    const x = -1 + i * 6.3,
      h = sag(x),
      flutter = Math.sin(t * 2.8 - i * 0.8) * 1.6 + 1.8,
      drop = i % 2 ? 4.6 : 5.8;
    a.plane(
      [
        [x, 0, h],
        [x + 4.2, 0, sag(x + 4.2)],
        [x + 4.6, flutter, h - drop + 0.5],
        [x + 0.2, flutter * 0.75, h - drop],
      ],
      i % 2 ? m.tile : m.linen
    );
    a.box(x + 0.5, -0.2, h - 0.55, 0.53, 0.65, 1.1, m.oak);
  }
}
export function chimneySmoke(s: Surface, vents: readonly Point[], t: number) {
  for (const [i, [x, y, d]] of vents.entries()) {
    for (let j = 0; j < 4; j++) {
      const age = (t * 0.32 + i * 0.21 + j * 0.25) % 1,
        cx = x + age * (8 + 3 * Math.sin(t * 0.55 + i)),
        cy = y - age * 14;
      const radius = 1.2 + age * 2.2,
        ink = tint('#e3d4bb');
      for (let py = Math.max(0, Math.floor(cy - radius)); py < Math.min(H, cy + radius); py++)
        for (let px = Math.max(0, Math.floor(cx - radius)); px < Math.min(W, cx + radius); px++) {
          const k = py * W + px,
            r = ((px - cx) ** 2 + (py - cy) ** 2) / (radius * radius);
          if (r < 1 && s.depth[k]! < d + 4)
            s.color[k] = mix(s.color[k]!, ink, (1 - r) * (0.49 - 0.38 * age));
        }
    }
  }
}
export function gulls(s: Surface, t: number, time: Light) {
  if (time === 'night') return;
  for (let i = 0; i < 3; i++) {
    const progress = (t * 0.035 + i * 0.045 + 0.16) % 1,
      x = 850 - 930 * progress,
      y = 128 - 34 * Math.sin(progress * Math.PI) + i * 5;
    const flap = Math.sin(t * 4.1 + i) * 1.9;
    const a = new Model(s, x, y, 46);
    a.rod([-4, 0, 2 + flap], [-1.5, 0, 2], 1.05, '#e2e2ce');
    a.rod([-1.5, 0, 2], [0, 0, 0.6], 1.2, m.linen);
    a.rod([0, 0, 0.6], [2.5, 0, 2.5], 1.2, m.linen);
    a.rod([2.5, 0, 2.5], [5, 0, 3 + flap], 0.95, '#e2e2ce');
  }
}
