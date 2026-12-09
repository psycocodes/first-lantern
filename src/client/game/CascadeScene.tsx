import { useEffect, useMemo, useRef, useState } from 'react';
import type { CascadeSceneProps, Goal, MyOutcome, UserStats } from '../../shared/types';
import { score } from './rendering/choreography';
import { eventFor } from './rendering/events';
import { useChimes } from './useChimes';
import { Harbor } from './Harbor';
import { coin, heartbeat, skipAhead } from './harborAudio';
import './cascade.css';

export function goalDate(iso: string) {
  return new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(
    new Date(iso)
  );
}
export function StageTitle({ label, goal, result }: { label: string; goal: Goal; result?: 'tipped' | 'fizzled' | null }) {
  return (
    <div className="tp-scene-title" data-result={result ?? undefined}>
      {result && <b className="title-ribbon">{result === 'tipped' ? 'Tipped' : 'Fizzled'}</b>}
      <span>
        {label} / {goalDate(goal.dateISO)}
      </span>
      <h1>{goal.title}</h1>
    </div>
  );
}

type ReplayProps = CascadeSceneProps & { goal?: Goal; stats?: UserStats; previewBeat?: 'start' | 'wave' | 'hold' | 'final' | undefined };
// Points tick up once the stamp has landed, one coin note per step.
function CountUp({ to }: { to: number }) {
  const [shown, setShown] = useState(() => (matchMedia('(prefers-reduced-motion: reduce)').matches ? to : 0));
  useEffect(() => {
    if (shown === to) return;
    const step = Math.sign(to - shown) * Math.max(1, Math.round(Math.abs(to) / 12));
    const timer = window.setTimeout(() => {
      const next = Math.abs(to - shown) <= Math.abs(step) ? to : shown + step;
      coin(Math.abs(next));
      setShown(next);
    }, shown === 0 ? 650 : 55);
    return () => clearTimeout(timer);
  }, [shown, to]);
  return (
    <strong data-done={shown === to}>
      {to > 0 ? '+' : ''}
      {shown} pts
    </strong>
  );
}
const FLAME = ['    #', '   ##', '   ###  #', '  #### ##', '  #######', ' ########', ' ###  ###', ' ##    ##', ' ##    ##', '  ##  ##', '   ####'];
// Rows fill in after the stamp lands; reduced motion shows the finished card at once.
function ScoreCard({ mine, tipped, streak }: { mine: MyOutcome; tipped: boolean; streak: number | undefined }) {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rows: [string, number][] = [
    [mine.joined ? `Joined in Wave ${mine.joinStep}` : 'Held out', mine.joined ? (tipped ? 10 : -10) : tipped ? -5 : 5],
  ];
  if (mine.pivotal) rows.push(['Pivotal bonus', 15]);
  const total = rows.length + 2;
  const [shown, setShown] = useState(reduced ? total : 0);
  useEffect(() => {
    if (shown >= total) return;
    const timer = window.setTimeout(() => {
      if (shown > 0 && shown <= rows.length) coin(shown + 2);
      setShown(shown + 1);
    }, shown === 0 ? 1000 : shown === rows.length + 1 ? 900 : 180);
    return () => clearTimeout(timer);
  }, [shown, total, rows.length]);
  const sign = (n: number) => (n > 0 ? '+' : '') + n;
  return (
    <div className="score-card" data-done={shown >= total} data-open={shown > 0}>
      <ul>
        {rows.map(([label, pts], i) => (
          <li key={label} data-in={shown > i}>
            <span>{label}</span>
            <b>{sign(pts)}</b>
          </li>
        ))}
      </ul>
      <div className="score-total" data-in={shown > rows.length}>
        <span>Total</span>
        {shown > rows.length ? <CountUp to={mine.delta} /> : <strong>0 pts</strong>}
        {streak !== undefined && (
          <small className="score-streak" data-in={shown >= total}>
            <svg width="12" height="12" viewBox="0 0 11 11" shapeRendering="crispEdges" aria-hidden="true" fill="currentColor">
              {FLAME.flatMap((row, y) => [...row].map((c, x) => (c === '#' ? <rect key={x + '-' + y} x={x} y={y} width="1" height="1" /> : null)))}
            </svg>
            {streak}d streak
          </small>
        )}
      </div>
    </div>
  );
}
export function CascadeScene(props: ReplayProps) {
  return <Replay key={props.resolution.day} {...props} />;
}
function Replay({ resolution, mine, goal, stats, onDone, previewBeat }: ReplayProps) {
  const beats = useMemo(() => score(resolution), [resolution]);
  const [index, setIndex] = useState(() => previewBeat === 'final' ? beats.length - 1 :
    previewBeat === 'hold' ? Math.max(0, beats.findIndex(b => b.kind === 'hold')) :
    previewBeat === 'wave' ? Math.max(0, beats.findIndex(b => b.kind === 'wave' && b.step === 3)) : 0),
    [paused, setPaused] = useState(previewBeat === 'wave' || previewBeat === 'hold');
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [hidden, setHidden] = useState(document.hidden);
  const remaining = useRef({ index: -1, ms: 0 });
  const notified = useRef(false);
  const last = beats.length - 1;
  const beat = beats[reduced ? last : Math.min(index, last)]!;
  const final = beat.kind === 'final';
  const { players, townsfolk, tipBarPct } = resolution;
  const target = Math.ceil((players * tipBarPct) / 100);
  const personal = !!mine?.joined && mine.joinStep === beat.step && beat.kind === 'wave';
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    const visibility = () => setHidden(document.hidden);
    media.addEventListener('change', update);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      media.removeEventListener('change', update);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, []);
  useEffect(() => {
    if (final) {
      if (!notified.current) {
        notified.current = true;
        onDone?.();
      }
      return;
    }
    if (paused || hidden) return;
    if (remaining.current.index !== index) remaining.current = { index, ms: beat.ms };
    const began = performance.now();
    const timer = window.setTimeout(() => setIndex((i) => Math.min(last, i + 1)), remaining.current.ms);
    return () => {
      clearTimeout(timer);
      remaining.current.ms = Math.max(0, remaining.current.ms - (performance.now() - began));
    };
  }, [beat, final, index, last, paused, hidden, onDone]);
  const holding = beat.kind === 'hold' && !paused && !hidden && !reduced;
  useEffect(() => {
    if (holding) heartbeat();
  }, [holding, index]);
  const crossed = resolution.tipped && beat.joined >= target && players > 0;
  useChimes(
    beat.kind === 'wave' ? beat.step : null,
    final ? resolution.tipped : null,
    personal,
    paused || hidden || reduced,
    eventFor(goal)[0]
  );
  const label = final
    ? resolution.tipped
      ? 'Tipped'
      : 'Fizzled'
    : beat.kind === 'hold'
    ? 'At the tipping point'
    : beat.kind === 'wave'
    ? `Wave ${beat.step}`
    : 'Before the first wave';
  function restart() {
    remaining.current.index = -1;
    notified.current = false;
    setPaused(false);
    setIndex(0);
  }
  return (
    <section
      className="tp-scene coast-replay"
      aria-label="Cascade replay"
      data-final={final}
      data-tipped={resolution.tipped}
      onClick={(e) => {
        // Tapping the harbor itself skips straight to the result.
        if (!final && !reduced && !(e.target as HTMLElement).closest('button')) {
          skipAhead();
          setPaused(false);
          setIndex(last);
        }
      }}
    >
      <div className="tp-illustration">
        <Harbor
          goal={goal}
          mode={final ? 'final' : 'replay'}
          joined={beat.joined}
          players={players}
          tipped={crossed}
          critical={beat.kind === 'hold'}
          personal={personal}
          paused={paused || reduced || hidden}
        />
        {beat.kind === 'hold' && !reduced && <i className="coast-vignette" aria-hidden="true" />}
        {personal && !reduced && <b className="coast-yours" key={index}>Your lantern</b>}
        {goal && <StageTitle label="Last night's goal" goal={goal} result={final ? (resolution.tipped ? 'tipped' : 'fizzled') : null} />}
        <span className="coast-tide" aria-label={`Goal target: ${target} of ${players}`}>
          Tip mark · {target}/{players}
        </span>
      </div>
      <div className="coast-outcome" data-finished={final}>
        {final && (
          <strong className={resolution.tipped ? 'coast-stamp is-tip' : 'coast-stamp is-fizzle'}>
            <i aria-hidden="true" />
            {resolution.tipped ? 'Tipped!' : 'Fizzled'}
            {mine?.pivotal && <small>You tipped it</small>}
          </strong>
        )}
      <div className="archive-waves" aria-hidden="true">
        {resolution.steps.map((s) => (
          <i
            key={s.step}
            data-lit={final || s.step <= (beat.step ?? 0)}
            style={{ height: `${4 + Math.round((16 * s.joined) / Math.max(1, players))}px`, "--i": s.step } as React.CSSProperties}
          />
        ))}
      </div>
      <div className="tp-scene-strip">
        <span className="tp-lamp" aria-hidden="true" />
        <span aria-live="polite">
          <b>{label}</b> · {beat.joined}/{players} joined
          {final && !resolution.tipped && target > beat.joined ? ` · ${target - beat.joined} short` : ''}
          {personal ? ' · Your lantern' : ''}
        </span>
        {!reduced && (
          <div className="coast-controls">
            {final ? (
              <button className="tp-text-button" onClick={restart}>
                Replay Cascade
              </button>
            ) : (
              <>
                <button className="tp-text-button" onClick={() => setPaused((p) => !p)}>
                  {paused ? 'Resume' : 'Pause'}
                </button>
                <button
                  className="tp-text-button"
                  onClick={() => {
                    skipAhead();
                    setPaused(false);
                    setIndex(last);
                  }}
                >
                  Skip
                </button>
              </>
            )}
          </div>
        )}
      </div>
      {final && mine && <ScoreCard mine={mine} tipped={resolution.tipped} streak={stats?.streak} />}
      <div className="coast-ledger">
        <span>
          {townsfolk} Townsfolk · {players - townsfolk} real{' '}
          {players - townsfolk === 1 ? 'player' : 'players'}
        </span>

      </div>
      {reduced && (
        <ol className="tp-wave-list" aria-label="Waves">
          {resolution.steps.length ? (
            resolution.steps.map((s) => (
              <li key={s.step}>
                Wave {s.step} · {s.joined} joined{mine?.joinStep === s.step ? ' · your wave' : ''}
              </li>
            ))
          ) : (
            <li>No one joined.</li>
          )}
        </ol>
      )}
      </div>
    </section>
  );
}
