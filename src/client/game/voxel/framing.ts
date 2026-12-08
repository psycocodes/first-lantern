export function camera(width: number, height: number) {
  const scale = Math.max(
    width / 800,
    Math.min(width / 725, height / 272),
    Math.min(height / 360, width / 460),
    0.01
  );
  const w = Math.max(1, Math.round(width / scale)),
    h = Math.max(1, Math.round(height / scale));
  return {
    w,
    h,
    x: Math.round((800 - w) * 0.605),
    y: Math.max(Math.round((360 - h) * (h > 360 ? 0.67 : 0.58)), 330 - h),
  };
}
export function signalX(frame: ReturnType<typeof camera>, value: number) {
  return Math.round(frame.x + 10 + ((frame.w - 24) * value) / 100);
}
export function signalAt(frame: ReturnType<typeof camera>, fraction: number) {
  const normalized = (fraction * frame.w - 10) / Math.max(1, frame.w - 24);
  return 10 * Math.round(10 * Math.min(1, Math.max(0, normalized)));
}
