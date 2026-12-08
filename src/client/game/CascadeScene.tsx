import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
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
  const steps = resolution.steps;
  const finished = reduced || wave > steps.length || steps.length === 0;
  const step = steps[wave - 1];
  const joined = finished ? resolution.joined : (step?.joined ?? 0);
  useEffect(() => {
    if (finished) {
      if (!notified.current) { notified.current = true; done.current?.(); }
      return;
    }
    if (paused) return;
    const delay = wave === steps.length ? 620 : Math.max(200, 520 - wave * 44);
    const timer = window.setTimeout(() => setWave(w => w + 1), delay);
    return () => window.clearTimeout(timer);
  }, [wave, finished, steps.length, paused]);

  // Scale a large audience into at most 48 marks; the count always stays exact.
  const marks = Math.min(48, resolution.players);
  const fallen = resolution.players ? Math.round(marks * joined / resolution.players) : 0;
  function replay() {
    notified.current = false;
    setPaused(false);
    setWave(0);
  }

  return (
    <section className="tp-cascade" aria-label="Cascade replay">
      {reduced ? (
        <ol className="tp-wave-list" aria-label="Waves">
          {steps.map(s => <li key={s.step}>Wave {s.step} · {s.joined} joined</li>)}
        </ol>
      ) : (
        <div className="tp-dominoes" aria-hidden="true">
          {Array.from({ length: marks }, (_, i) => <i className={i < fallen ? 'fallen' : ''} key={i} />)}
        </div>
      )}
      <p aria-live="polite" aria-atomic="true">
        <strong>{finished ? (resolution.tipped ? 'Tipped' : 'Fizzled') : step ? `Wave ${step.step}` : 'At Reset'}</strong>
        {' · '}{joined} of {resolution.players} joined
        {mine?.joined && step && mine.joinStep === step.step && ' · Your wave'}
      </p>
      <small>{resolution.townsfolk} Townsfolk · {resolution.players - resolution.townsfolk} real players</small>
      {!reduced && steps.length > 0 && (finished
        ? <button type="button" onClick={replay}>Replay Cascade</button>
        : <button type="button" onClick={() => setPaused(p => !p)}>{paused ? 'Resume' : 'Pause'}</button>)}
    </section>
  );
}
