import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { InitResponse } from '../../shared/types';
import { CascadeScene } from './CascadeScene';
import './preview.css';

function LatestCascade() {
  const [data, setData] = useState<InitResponse>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch('/api/init', { signal: controller.signal });
        if (!response.ok) throw new Error('Could not load the daily Cascade');
        const state: InitResponse = await response.json();
        if (!controller.signal.aborted) setData(state);
      } catch {
        if (!controller.signal.aborted) setFailed(true);
      }
    }
    void load();
    return () => controller.abort();
  }, [attempt]);

  if (failed) return <main><p>The Cascade could not load.</p>
    <button onClick={() => { setFailed(false); setAttempt(a => a + 1); }}>Try again</button></main>;
  if (!data) return <main aria-busy="true"><p>Loading the daily Cascade…</p></main>;
  const reveal = data.yesterday;
  return (
    <main>
      <h1>{reveal?.goal.title ?? data.today.title}</h1>
      {reveal ? <>
        <p>{reveal.goal.dateISO} · Cascade at Reset</p>
        <CascadeScene resolution={reveal.resolution} mine={reveal.mine} />
      </> : <p>The first Cascade arrives at Reset.</p>}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<LatestCascade />);
