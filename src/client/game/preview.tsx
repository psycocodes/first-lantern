import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import './preview.css';

function BeamPreview() {
  const [position, setPosition] = useState(40);
  const tilt = position * 0.18;
  return (
    <main>
      <h1>Tipping Point</h1>
      <label htmlFor="position">Slide the weight until the beam is level.</label>
      <div className="rig" aria-hidden="true">
        <div className="beam" style={{ transform: `rotate(${tilt}deg)` }}>
          <span className="weight" style={{ left: `${50 + position * 0.45}%` }} />
        </div>
      </div>
      <input id="position" type="range" min="-100" max="100" value={position}
        onChange={event => setPosition(Number(event.target.value))} />
      <output htmlFor="position">{position === 0 ? 'Level!' : `${Math.abs(tilt).toFixed(1)}° ${position < 0 ? 'left' : 'right'}`}</output>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<BeamPreview />);
