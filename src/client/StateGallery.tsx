import { useState } from 'react';
import { scenarios } from './mockStates';
import { detent, finale, hush, saved, toggleSound, useSound, wave } from './game/harborAudio';
import './state-gallery.css';

export function StateGallery() {
  const [state, setState] = useState<string>('replay');
  const [size, setSize] = useState('mobile');
  const [take, setTake] = useState(0);
  const sound = useSound();
  const current = scenarios.find(([id]) => id === state)!;
  async function audition(cue: () => void) {
    if (!sound) await toggleSound();
    hush();
    cue();
  }
  return <main className="state-gallery">
    <header><h1>First Lantern · state room</h1><p>Interactive previews of the real screens using sample Crowds. Nothing is saved or posted to Reddit.</p></header>
    <div className="state-workspace">
      <aside aria-label="Game states"><h2>Daily journey</h2>
        <nav>{scenarios.map(([id, title]) => <button key={id} aria-pressed={state === id} onClick={() => { hush(); setState(id); }}>{title}</button>)}</nav>
      </aside>
      <section className="state-stage">
        <div className="state-toolbar"><label>Viewport <select value={size} onChange={e => setSize(e.target.value)}><option value="mobile">Mobile · 390 × 844</option><option value="small">Small · 360 × 640</option><option value="desktop">Desktop · 1100 × 760</option></select></label>
          <button onClick={() => setTake(t => t + 1)}>Restart state</button>
          <a href={`game.html?mock&state=${state}`} target="_blank" rel="noreferrer">Open full screen ↗</a>
        </div>
        <h2>{current[1]}</h2><p>{current[2]}</p>
        <div className="state-frame-scroll"><iframe key={`${state}-${take}`} title={`${current[1]} preview`} src={`game.html?mock&state=${state}`} width={size === 'desktop' ? 1100 : size === 'small' ? 360 : 390} height={size === 'desktop' ? 760 : size === 'small' ? 640 : 844} allow="autoplay" /></div>
      </section>
    </div>
    <section className="state-sounds"><h2>Audition the sound palette</h2><p>Enable sound inside the game for synchronized playback. These buttons play individual cues; turn the game sound off before comparing.</p>
      <div><button onClick={() => void audition(() => detent(40))}>Threshold tick</button><button onClick={() => void audition(saved)}>Call saved</button><button onClick={() => void audition(() => wave(4, false, 'lantern'))}>Wave four</button><button onClick={() => void audition(() => wave(4, true, 'lantern'))}>Your lantern</button><button onClick={() => void audition(() => finale(true))}>Tipped ending</button><button onClick={() => void audition(() => finale(false))}>Fizzled ending</button><button onClick={hush}>Stop cues</button></div>
    </section>
  </main>;
}
