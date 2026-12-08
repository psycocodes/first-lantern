import { useEffect, useRef, useState } from 'react';
import type { CascadeSceneProps, Goal } from '../../shared/types';
import { Harbor } from './Harbor';
import './cascade.css';

export function goalDate(iso: string) {
  return new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', timeZone: 'UTC' }).format(new Date(iso));
}

export function StageTitle({ label, goal }: { label: string; goal: Goal }) {
  return <div className="tp-scene-title"><span>{label} / {goalDate(goal.dateISO)}</span><h1>{goal.title}</h1></div>;
}

type ReplayProps = CascadeSceneProps & { goal?: Goal };
export function CascadeScene(props: ReplayProps) {
  return <Replay key={props.resolution.day} {...props} />;
}

function Replay({ resolution, mine, goal, onDone }: ReplayProps) {
  const { steps, players, townsfolk } = resolution;
  const [wave, setWave] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const done = useRef(onDone);
  const notified = useRef(false);
  useEffect(() => { done.current = onDone; }, [onDone]);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  const finished = reduced || wave > steps.length || !steps.length;
  const step = steps[wave-1];
  const joined = finished ? resolution.joined : step?.joined ?? 0;
  useEffect(() => {
    if (finished) {
      if (!notified.current) { notified.current = true; done.current?.(); }
      return;
    }
    if (paused) return;
    const timer = window.setTimeout(() => setWave(w => w+1), wave === steps.length ? 630 : Math.max(280, 530-wave*35));
    return () => clearTimeout(timer);
  }, [finished, paused, wave, steps.length]);
  function replay() {
    if (!finished) { setPaused(!paused); return; }
    setWave(0); setPaused(false); notified.current=false;
  }
  return <section className="tp-scene" aria-label="Cascade replay">
    <div className="tp-illustration">
      <Harbor joined={joined} players={players} paused={paused} />
      {goal && <StageTitle label="Last night's goal" goal={goal}/>}
    </div>
    <div className="tp-scene-strip">
      <span className="tp-lamp" aria-hidden="true"/>
      <span aria-live="polite"><b>{finished ? resolution.tipped ? 'Tipped' : 'Fizzled' : step ? `Wave ${step.step}` : 'At Reset'}</b> · {joined}/{players} joined{mine?.joinStep === step?.step && mine?.joined && ' · your wave'}</span>
      {!reduced && steps.length > 0 && <button className="tp-text-button" onClick={replay}>{finished ? 'Replay Cascade' : paused ? 'Resume' : 'Pause'}</button>}
    </div>
    {reduced && <ol className="tp-wave-list" aria-label="Waves">{steps.map(s=><li key={s.step}>Wave {s.step} · {s.joined} joined</li>)}</ol>}
    <span className="tp-sr">{townsfolk} Townsfolk and {players-townsfolk} real {players-townsfolk===1?'player':'players'}.</span>
  </section>;
}
