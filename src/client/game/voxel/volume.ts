// World axes run along the quay (x), across it (z), and up (h).
// The fixed orthographic projection lets static and moving faces share a depth buffer.
export const W = 800,
  H = 360;
export type Point = readonly [number, number, number];
export type Spot = readonly [number, number];
export type Surface = { image: ImageData; color: Uint32Array; depth: Float32Array; grade?: (ink: number) => number };
export function surface(): Surface {
  const image = new ImageData(W, H);
  return { image, color: new Uint32Array(image.data.buffer), depth: new Float32Array(W * H).fill(-1e6) };
}
export function project(u: number, v: number, x: number, z: number, h: number): Point {
  return [
    u + 0.86 * x - 0.5 * z,
    v + 0.25 * x + 0.43 * z - 0.91 * h,
    2 * v + 0.5 * x + 0.86 * z + 0.55 * h,
  ];
}
const shades = new Map<string, number>();
export function tint(hex: string, f = 1) {
  const key = hex + ':' + f.toFixed(2);
  const old = shades.get(key);
  if (old !== undefined) return old;
  const n = parseInt(hex.slice(1), 16),
    ch = (a: number) => Math.min(255, Math.max(0, Math.round(a * f)));
  const value = (0xff000000 | (ch(n & 255) << 16) | (ch((n >> 8) & 255) << 8) | ch(n >> 16)) >>> 0;
  shades.set(key, value);
  return value;
}
export function mix(a: number, b: number, t: number) {
  const c = (s: number) => Math.round(((a >>> s) & 255) * (1 - t) + ((b >>> s) & 255) * t);
  return (0xff000000 | (c(16) << 16) | (c(8) << 8) | c(0)) >>> 0;
}
export function face(s: Surface, points: readonly Point[], ink: number) {
  if (s.grade) ink = s.grade(ink);
  const a = points[0]!,
    b = points[1]!,
    dx = b[0] - a[0],
    dy = b[1] - a[1];
  let c = points[2]!,
    ex = c[0] - a[0],
    ey = c[1] - a[1],
    det = dx * ey - ex * dy;
  for (let j = 3; Math.abs(det) < 0.005 && j < points.length; j++) {
    c = points[j]!;
    ex = c[0] - a[0];
    ey = c[1] - a[1];
    det = dx * ey - ex * dy;
  }
  if (Math.abs(det) < 0.005) return;
  const gx = ((b[2] - a[2]) * ey - (c[2] - a[2]) * dy) / det,
    gy = (dx * (c[2] - a[2]) - ex * (b[2] - a[2])) / det;
  const ymin = Math.max(0, Math.ceil(Math.min(...points.map((p) => p[1])) - 0.5));
  const ymax = Math.min(H - 1, Math.floor(Math.max(...points.map((p) => p[1])) - 0.5));
  for (let y = ymin; y <= ymax; y++) {
    const sy = y + 0.5;
    let left = Infinity,
      right = -Infinity;
    for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
      const p = points[j]!,
        q = points[i]!;
      if ((p[1] <= sy && q[1] > sy) || (q[1] <= sy && p[1] > sy)) {
        const x = p[0] + ((sy - p[1]) * (q[0] - p[0])) / (q[1] - p[1]);
        left = Math.min(left, x);
        right = Math.max(right, x);
      }
    }
    const start = Math.max(0, Math.ceil(left - 0.5)),
      end = Math.min(W - 1, Math.floor(right - 0.5));
    let depth = a[2] + (start + 0.5 - a[0]) * gx + (sy - a[1]) * gy,
      at = y * W + start;
    for (let x = start; x <= end; x++, at++, depth += gx)
      if (depth >= s.depth[at]! - 0.001) {
        s.depth[at] = depth;
        s.color[at] = ink;
      }
  }
}
export const mat = {
  lime: '#e5bb88',
  plaster: '#f2d5a6',
  tile: '#c05c41',
  slate: '#586d85',
  stone: '#929693',
  oak: '#896345',
  dark: '#463d38',
  iron: '#34424c',
  sea: '#466c82',
  moss: '#788f42',
  leaf: '#375d48',
  brick: '#a34c38',
  amber: '#ffd26e',
  flame: '#fff0bd',
  glass: '#354450',
  linen: '#decdb1',
};
export class Model {
  readonly s: Surface;
  readonly u: number;
  readonly v: number;
  readonly base: number;
  readonly scale: number;
  constructor(s: Surface, u: number, v: number, base = 0, scale = 1) {
    this.s = s;
    this.u = u;
    this.v = v;
    this.base = base;
    this.scale = scale;
  }
  p(x: number, z: number, h: number) {
    return project(this.u, this.v, x * this.scale, z * this.scale, this.base + h * this.scale);
  }
  box(x: number, z: number, h: number, w: number, d: number, t: number, color: string, light = 1) {
    if (w <= 0 || d <= 0 || t <= 0) return;
    const a = this.p(x, z, h + t),
      b = this.p(x + w, z, h + t),
      c = this.p(x + w, z + d, h + t),
      e = this.p(x, z + d, h + t);
    face(this.s, [b, c, this.p(x + w, z + d, h), this.p(x + w, z, h)], tint(color, light * 0.69));
    face(this.s, [e, c, this.p(x + w, z + d, h), this.p(x, z + d, h)], tint(color, light * 0.89));
    face(this.s, [a, b, c, e], tint(color, light * 1.12));
  }
  plane(pts: readonly Point[], color: string, brightness = 1) {
    face(
      this.s,
      pts.map(([x, z, h]) => this.p(x, z, h)),
      tint(color, brightness)
    );
  }
  child(x: number, z: number, h: number) {
    const [u, v] = project(this.u, this.v, x * this.scale, z * this.scale, 0);
    return new Model(this.s, u, v, this.base + h * this.scale, this.scale);
  }
  // Fine lines are projected from world endpoints and depth-tested against walls.
  rod(a: Point, b: Point, wide: number, color: string) {
    const p = this.p(...a),
      q = this.p(...b),
      dx = q[0] - p[0],
      dy = q[1] - p[1],
      length = Math.hypot(dx, dy) || 1;
    const ex = ((-dy * wide) / length) * 0.5,
      ey = ((dx * wide) / length) * 0.5;
    face(
      this.s,
      [
        [p[0] + ex, p[1] + ey, p[2] + 0.03],
        [q[0] + ex, q[1] + ey, q[2] + 0.03],
        [q[0] - ex, q[1] - ey, q[2] + 0.03],
        [p[0] - ex, p[1] - ey, p[2] + 0.03],
      ],
      tint(color)
    );
  }
}
export function variation(i: number) {
  const n = Math.imul(i + 131, 1103515245) >>> 0;
  return 0.95 + ((n >>> 12) % 12) / 100;
}
