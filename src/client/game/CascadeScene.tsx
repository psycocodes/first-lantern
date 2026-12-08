import { useState } from 'react';
import type { CascadeSceneProps } from '../../shared/types';

export function CascadeScene(props: CascadeSceneProps) {
  return <Replay key={props.resolution.day} {...props} />;
}

function Replay({ resolution, mine, onDone }: CascadeSceneProps) {
  const [wave, setWave] = useState(0);
  const step = resolution.steps[wave - 1];
  const finished = wave >= resolution.steps.length;
  const joined = finished ? resolution.joined : (step?.joined ?? 0);

  return (
    <section className="cascade" aria-label="Cascade replay">
      <progress value={joined} max={Math.max(1, resolution.players)} aria-label="Joiners" />
      <p aria-live="polite">
        {finished ? (resolution.tipped ? 'Tipped' : 'Fizzled') : step ? `Wave ${step.step}` : 'Before the Cascade'}
        {' · '}{joined} of {resolution.players} joined
        {mine?.joined && step && mine.joinStep === step.step && ' · You joined this wave'}
      </p>
      {!finished && <button onClick={() => {
        const next = wave + 1;
        setWave(next);
        if (next === resolution.steps.length) onDone?.();
      }}>{wave === 0 ? 'Start Cascade' : 'Next wave'}</button>}
      {finished && resolution.steps.length > 0 && <button onClick={() => setWave(0)}>Replay</button>}
    </section>
  );
}
