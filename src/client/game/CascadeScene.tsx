import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { CSSProperties } from 'react';
import type { CascadeSceneProps } from '../../shared/types';
import './cascade.css';

const motionQuery = '(prefers-reduced-motion: reduce)';
function subscribeMotion(change: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener('change', change);
  return () => query.removeEventListener('change', change);
}

export function CascadeScene(props: CascadeSceneProps) {
  return <Replay key={props.resolution.day} {...props} />;
}

function Replay({ resolution, mine, onDone }: CascadeSceneProps) {
  const reduced = useSyncExternalStore(subscribeMotion, () => window.matchMedia(motionQuery).matches, () => true);
  const [wave, setWave] = useState(0);
  const [paused, setPaused] = useState(false);
  const done = useRef(onDone);
  const notified = useRef(false);
  useEffect(() => { done.current = onDone; }, [onDone]);
  const { steps, players, townsfolk, tipBarPct } = resolution;
  const finished = reduced || wave > steps.length || steps.length === 0;
  const step = steps[wave - 1];
  const joined = finished ? resolution.joined : (step?.joined ?? 0);
  const target = Math.ceil(players * tipBarPct / 100);
  const realPlayers = players - townsfolk;
  useEffect(() => {
    if (finished) {
      if (!notified.current) { notified.current = true; done.current?.(); }
      return;
    }
    if (paused) return;
    const delay = wave === steps.length ? 650 : Math.max(290, 520 - wave * 36);
    const timer = window.setTimeout(() => setWave(w => w + 1), delay);
    return () => window.clearTimeout(timer);
  }, [wave, finished, steps.length, paused]);

  // Each mark represents an equal slice of the crowd. Totals and the tip line
  // use exact counts even when several hundred players share 48 marks.
  const marks = Math.min(48, players);
  const scaled = (count: number) => players ? Math.round(marks * count / players) : 0;
  const fallen = scaled(joined);
  const previous = scaled(steps[wave - 2]?.joined ?? 0);
  function controlReplay() {
    if (!finished) { setPaused(p => !p); return; }
    notified.current = false;
    setPaused(false);
    setWave(0);
  }
  return (
    <section className="tp-cascade" aria-label="Cascade replay">
      {reduced ? (
        <ol className="tp-wave-list" aria-label="Waves">
          {steps.map(s => <li key={s.step}>Wave {s.step} · {s.joined} joined{mine?.joinStep === s.step && ' · your wave'}</li>)}
        </ol>
      ) : (
        <div className="tp-dominoes" aria-hidden="true">
          {Array.from({ length: marks }, (_, i) => {
            const inWave = !finished && i >= previous && i < fallen;
            const delay = inWave ? (i - previous) * 140 / Math.max(1, fallen - previous) : 0;
            return <i key={i} className={i < fallen ? 'fallen' : ''}
              data-personal={inWave && mine?.joinStep === step?.step || undefined}
              style={{ '--fall-delay': `${delay}ms` } as CSSProperties} />;
          })}
        </div>
      )}
      <div className="tp-cascade-meter" aria-hidden="true">
        <span style={{ width: `${players ? joined * 100 / players : 0}%` }} />
        <i style={{ left: `${tipBarPct}%` }} />
      </div>
      <p aria-live="polite" aria-atomic="true">
        <strong>{finished ? (resolution.tipped ? 'Tipped' : 'Fizzled') : step ? `Wave ${step.step}` : 'At Reset'}</strong>
        {' · '}{joined} joined · {target} needed to tip
        {mine?.joined && step && mine.joinStep === step.step && ' · Your wave'}
      </p>
      <small>{townsfolk} Townsfolk · {realPlayers} real {realPlayers === 1 ? 'player' : 'players'}</small>
      {!reduced && steps.length > 0 && (
        <button className="tp-replay-control" type="button" onClick={controlReplay}>
          {finished ? 'Replay Cascade' : paused ? 'Resume' : 'Pause'}
        </button>
      )}
    </section>
  );
}
