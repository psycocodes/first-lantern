import { useLayoutEffect, useRef, type PointerEvent } from 'react';
import type { Goal } from '../../shared/types';
import { camera, signalX, signalAt } from './voxel/framing';
import { prepareScene, cssColor, type Mode, type VisualState } from './voxel/scene';
import { useLight, usePreference } from './townTime';
import { eventFor } from './rendering/events';

type HarborProps = {
  goal?: Goal | undefined;
  mode?: Mode;
  joined: number;
  players: number;
  tipped?: boolean;
  personal?: boolean;
  threshold?: number | undefined;
  paused?: boolean;
  critical?: boolean;
  onPick?: ((threshold: number) => void) | undefined;
};

export function Harbor({
  goal,
  mode,
  joined,
  players,
  tipped = false,
  personal = false,
  threshold,
  paused = false,
  critical = false,
  onPick,
}: HarborProps) {
  const chosenLight = useLight();
  const preference = usePreference();
  const archive = mode === 'final' || mode === 'replay';
  const time = archive && preference === 'auto' ? 'night' : chosenLight;
  const aimArea = useRef<HTMLDivElement>(null);
  const element = useRef<HTMLCanvasElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const frame = useRef(camera(800, 360));
  const invalidate = useRef<() => void>(() => {});
  // Unmigrated shell callers supply ambiguous numbers. Neither ambient mode
  // nor a Threshold flag is allowed to activate the community's landmark.
  const kind = mode ?? (threshold === undefined ? 'ambient' : 'preview');
  const visual: VisualState = {
    mode: kind,
    joined,
    players,
    tipped,
    target: goal?.tipBarPct ?? 50,
    threshold,
    personal,
  };
  const latest = useRef({ visual, paused, critical });
  const [landmark, weather] = eventFor(goal);
  const day = goal?.day ?? 0;
  useLayoutEffect(() => {
    latest.current = { visual, paused, critical };
    invalidate.current();
  }, [kind, joined, players, tipped, visual.target, threshold, personal, paused, critical]);
  useLayoutEffect(() => {
    const canvas = element.current;
    if (!canvas) return;
    const c = canvas.getContext('2d');
    if (!c) return;
    const miniature = prepareScene(weather, day, landmark, time);
    let drawCost = 6;
    let clock = 0,
      lastTime = 0,
      focus = 0;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let intersecting = true,
      timer = 0,
      shown = 0,
      previousMode: Mode | undefined;
    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    function paint(advance = false) {
      stop();
      if (document.hidden || !intersecting) return;
      const { visual: s, paused: held, critical: hold } = latest.current;
      const f = frame.current;
      if (previousMode !== s.mode || motion.matches || held || s.joined < shown) shown = s.joined;
      else if (advance && shown < s.joined) shown += Math.max(1, Math.ceil((s.joined - shown) / 3));
      if (s.tipped) shown = Math.max(shown, Math.ceil((s.players * s.target) / 100));
      const now = performance.now();
      if (advance && !held && !motion.matches) clock += Math.min(0.18, (now - lastTime) / 1000);
      lastTime = now;
      previousMode = s.mode;
      const aim = s.mode === 'replay' && (hold || s.tipped) ? 1 : 0;
      focus = motion.matches || s.mode !== 'replay' ? 0 : focus + (aim - focus) * 0.2;
      const board = miniature.draw(
        { ...s, joined: shown },
        motion.matches ? 0 : clock,
        s.threshold === undefined ? undefined : signalX(f, s.threshold)
      );
      const ctx = c!;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = cssColor(miniature.sky);
      ctx.fillRect(0, 0, f.w, f.h);
      const zoom = 1 + focus * 0.032;
      const sx = f.x + focus * 9,
        sy = f.y + focus * 2;
      ctx.translate(-sx * zoom, -sy * zoom);
      ctx.scale(zoom, zoom);
      ctx.fillStyle = cssColor(miniature.sea);
      ctx.fillRect(sx, 359, f.w, Math.max(0, sy + f.h - 358));
      ctx.drawImage(board, 0, 0);
      const pin = marker.current;
      if (pin && s.threshold !== undefined) {
        // The buoy flag stands about 30 board pixels above the waterline at y 314.
        pin.style.left = `${((signalX(f, s.threshold) - f.x) / f.w) * 100}%`;
        const box = pin.offsetParent;
        const strip = pin.closest('.tp-scene')?.querySelector('.tp-scene-strip span');
        let top = ((282 - f.y) / f.h) * (box?.clientHeight ?? 0);
        // Short screens crop the harbor so the buoy sits under the strip text; keep the pin's arrow above it.
        if (box && strip) top = Math.min(top, strip.getBoundingClientRect().top - box.getBoundingClientRect().top - 10);
        pin.style.top = `${top}px`;
      }
      drawCost = drawCost * 0.75 + (performance.now() - now) * 0.25;
      if (!held && !motion.matches)
        timer = window.setTimeout(() => paint(true), drawCost > 16 ? 148 : drawCost > 9 ? 110 : 84);
    }
    function resize(width: number, height: number) {
      if (width <= 0 || height <= 0) return;
      const field = aimArea.current?.getBoundingClientRect();
      const rect = canvas!.getBoundingClientRect();
      const f = camera(width, field?.height || height);
      if (field && field.height > 0) {
        const scale = width / f.w;
        f.y = Math.round(209 - (field.top - rect.top + field.height * 0.5) / scale);
        f.h = Math.max(1, Math.round(height / scale));
      }
      frame.current = f;
      if (canvas!.width !== f.w || canvas!.height !== f.h) {
        canvas!.width = f.w;
        canvas!.height = f.h;
      }
      c!.imageSmoothingEnabled = false;
      paint();
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) resize(canvas!.clientWidth, canvas!.clientHeight);
    });
    const visible = new IntersectionObserver(([entry]) => {
      intersecting = !!entry?.isIntersecting;
      paint();
    });
    const refresh = () => paint();
    observer.observe(canvas);
    if (aimArea.current) observer.observe(aimArea.current);
    visible.observe(canvas);
    document.addEventListener('visibilitychange', refresh);
    motion.addEventListener('change', refresh);
    invalidate.current = refresh;
    resize(canvas.clientWidth, canvas.clientHeight);
    return () => {
      stop();
      invalidate.current = () => {};
      observer.disconnect();
      visible.disconnect();
      document.removeEventListener('visibilitychange', refresh);
      motion.removeEventListener('change', refresh);
    };
  }, [landmark, weather, day, time]);

  const gesture = useRef<{
    id: number;
    x: number;
    y: number;
    left: number;
    width: number;
    drag: boolean;
  } | null>(null);
  function down(e: PointerEvent<HTMLCanvasElement>) {
    if (!onPick || !e.isPrimary || e.button !== 0) return;
    const r = e.currentTarget.getBoundingClientRect();
    gesture.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      left: r.left,
      width: r.width,
      drag: false,
    };
  }
  function move(e: PointerEvent<HTMLCanvasElement>) {
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = Math.abs(e.clientX - g.x),
      dy = Math.abs(e.clientY - g.y);
    if (!g.drag) {
      if (dy > 6 && dy > dx) {
        gesture.current = null;
        return;
      }
      if (dx < 5) return;
      g.drag = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    onPick?.(signalAt(frame.current, (e.clientX - g.left) / g.width));
  }
  function up(e: PointerEvent<HTMLCanvasElement>) {
    const g = gesture.current;
    if (g?.id === e.pointerId) onPick?.(signalAt(frame.current, (e.clientX - g.left) / g.width));
    gesture.current = null;
  }
  return (
    <>
      <div className="harbor-aim" ref={aimArea} aria-hidden="true" />
      {(kind === 'preview' || kind === 'forecast') && threshold !== undefined && (
        <span className="harbor-you" ref={marker} aria-hidden="true">
          You · {threshold}%
        </span>
      )}
      <canvas
        ref={element}
        className={onPick ? 'tp-harbor tp-interactive' : 'tp-harbor'}
        aria-hidden="true"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={() => {
          gesture.current = null;
        }}
        onLostPointerCapture={() => {
          gesture.current = null;
        }}
        onPointerLeave={() => {
          if (!gesture.current?.drag) gesture.current = null;
        }}
      />
    </>
  );
}
