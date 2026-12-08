export type Ink = CanvasRenderingContext2D;
export const WIDTH = 512,
  HEIGHT = 194;
export function rect(c: Ink, x: number, y: number, w: number, h: number, color: string) {
  c.fillStyle = color;
  c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
export function line(c: Ink, x: number, y: number, ex: number, ey: number, color: string) {
  const n = Math.max(1, Math.ceil(Math.max(Math.abs(ex - x), Math.abs(ey - y))));
  c.fillStyle = color;
  for (let i = 0; i <= n; i++)
    c.fillRect(Math.round(x + ((ex - x) * i) / n), Math.round(y + ((ey - y) * i) / n), 1, 1);
}
export function disk(c: Ink, x: number, y: number, r: number, color: string) {
  for (let j = -r; j <= r; j++) {
    const dx = Math.floor(Math.sqrt(r * r - j * j));
    rect(c, x - dx, y + j, dx * 2 + 1, 1, color);
  }
}
// Scan-convert polygons so every roof edge and scarf lands on whole pixels.
export function poly(c: Ink, points: readonly (readonly [number, number])[], color: string) {
  const ys = points.map((p) => p[1]);
  for (let y = Math.ceil(Math.min(...ys)); y <= Math.max(...ys); y++) {
    const hits: number[] = [];
    points.forEach(([x1, y1], i) => {
      const [x2, y2] = points[(i + 1) % points.length]!;
      if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) hits.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
    });
    hits.sort((a, b) => a - b);
    for (let i = 0; i + 1 < hits.length; i += 2)
      rect(c, Math.ceil(hits[i]!), y, Math.floor(hits[i + 1]!) - Math.ceil(hits[i]!) + 1, 1, color);
  }
}
export function stamp(
  c: Ink,
  x: number,
  y: number,
  rows: readonly string[],
  colors: Record<string, string>
) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const col = colors[row[i]!];
      if (col) rect(c, x + i, y + j, 1, 1, col);
    }
  });
}
export function noise(seed: number) {
  let h = Math.imul(seed ^ 0x6d2b79f5, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function layer(w = WIDTH, h = HEIGHT) {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return ctx;
}
export function camera(width: number, height: number) {
  const scale = Math.max(width / WIDTH, Math.min(height / HEIGHT, width / 260), 0.01);
  const w = Math.max(1, Math.round(width / scale)),
    h = Math.max(1, Math.round(height / scale));
  return {
    w,
    h,
    x: Math.round((WIDTH - w) * 0.6),
    y: Math.round((HEIGHT - h) * (h > HEIGHT ? 0.7 : 0.73)),
  };
}
export function signalX(frame: ReturnType<typeof camera>, value: number) {
  return Math.round(frame.x + 10 + ((frame.w - 24) * value) / 100);
}
export function signalAt(frame: ReturnType<typeof camera>, fraction: number) {
  const normalized = (fraction * frame.w - 10) / Math.max(1, frame.w - 24);
  return 10 * Math.round(10 * Math.min(1, Math.max(0, normalized)));
}
