import { useLayoutEffect, useRef, type PointerEvent } from 'react';
import type { Goal } from '../../shared/types';
import { camera, rect, signalAt, signalX } from './rendering/pixel';
import { scenery, shore, skyTop, waterfront, type Mode, type VisualState } from './rendering/coast';
import { eventFor } from './rendering/events';
import { lamp } from './rendering/sprites';

type HarborProps = {
  goal?: Goal | undefined;
  mode?: Mode;
  joined: number;
  players: number;
  tipped?: boolean;
  personal?: boolean;
  threshold?: number | undefined;
  paused?: boolean;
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
  onPick,
}: HarborProps) {
  const element = useRef<HTMLCanvasElement>(null);
  const frame = useRef(camera(512, 194));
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
  const latest = useRef({ visual, paused });
  const [landmark, weather] = eventFor(goal);
  const day = goal?.day ?? 0;
  useLayoutEffect(() => {
    latest.current = { visual, paused };
    invalidate.current();
  }, [kind, joined, players, tipped, visual.target, threshold, personal, paused]);
  useLayoutEffect(() => {
    const canvas = element.current;
    if (!canvas) return;
    const c = canvas.getContext('2d');
    if (!c) return;
    const background = scenery(weather, day);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    let intersecting = true,
      timer = 0,
      tick = 0,
      shown = 0,
      previousMode: Mode | undefined;
    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    function paint(advance = false) {
      stop();
      if (document.hidden || !intersecting) return;
      const { visual: s, paused: held } = latest.current;
      const f = frame.current;
      if (previousMode !== s.mode || motion.matches || held || s.joined < shown) shown = s.joined;
      else if (advance && shown < s.joined) shown += Math.max(1, Math.ceil((s.joined - shown) / 3));
      if (s.tipped) shown = Math.max(shown, Math.ceil((s.players * s.target) / 100));
      if (advance && !held && !motion.matches) tick++;
      previousMode = s.mode;
      const ctx = c!;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      rect(ctx, 0, 0, f.w, f.h, skyTop(weather));
      ctx.translate(-f.x, -f.y);
      rect(ctx, f.x, 194, f.w, Math.max(0, f.y + f.h - 194), '#34575b');
      ctx.drawImage(background, 0, 0);
      waterfront(ctx, landmark, { ...s, joined: shown }, weather, motion.matches ? 0 : tick);
      if (s.threshold !== undefined) {
        const x = signalX(f, s.threshold),
          y = shore(x) - 1;
        rect(ctx, x, y - 18, 1, 18, '#f2dec0');
        rect(ctx, x + 1, y - 18, 9, 5, '#f6c779');
        rect(ctx, x + 1, y - 14, 6, 2, '#994e38');
        rect(ctx, x + 4, y - 17, 2, 3, '#784c36');
      }
      if (s.mode === 'replay' || s.mode === 'final' || s.mode === 'forecast') {
        // Painted tide staff. The brass collar is the exact Goal target;
        // a Fizzled result cannot fill the staff past that collar.
        const x = 309,
          y = 137,
          bar = 21,
          mark = Math.ceil((bar * s.target) / 100);
        const fraction = s.players ? shown / s.players : 0;
        const fill = s.tipped
          ? Math.max(mark, Math.floor(bar * fraction))
          : Math.min(mark - 1, Math.floor(bar * fraction));
        rect(ctx, x - 1, y - bar - 1, 5, bar + 3, '#354b47');
        rect(ctx, x, y - bar, 3, bar, '#958974');
        if (fill > 0) rect(ctx, x, y - fill, 2, fill, '#ead193');
        rect(ctx, x - 2, y - mark, 7, 1, '#e8945f');
        if (s.personal) lamp(ctx, x + 8, y - 8, true);
      }
      if (!held && !motion.matches) timer = window.setTimeout(() => paint(true), 135);
    }
    function resize(width: number, height: number) {
      if (width <= 0 || height <= 0) return;
      const f = camera(width, height);
      frame.current = f;
      if (canvas!.width !== f.w || canvas!.height !== f.h) {
        canvas!.width = f.w;
        canvas!.height = f.h;
      }
      c!.imageSmoothingEnabled = false;
      paint();
    }
    const observer = new ResizeObserver(([entry]) => {
      if (entry) resize(entry.contentRect.width, entry.contentRect.height);
    });
    const visible = new IntersectionObserver(([entry]) => {
      intersecting = !!entry?.isIntersecting;
      paint();
    });
    const refresh = () => paint();
    observer.observe(canvas);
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
  }, [landmark, weather, day]);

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
  );
}
