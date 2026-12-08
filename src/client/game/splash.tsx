import { requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import './preview.css';

createRoot(document.getElementById('root')!).render(
  <main>
    <h1>Tipping Point</h1>
    <p>How close to level can you get?</p>
    <button onClick={event => requestExpandedMode(event.nativeEvent, 'game')}>Try the beam</button>
  </main>
);
