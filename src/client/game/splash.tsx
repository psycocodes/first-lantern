import { requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
import './preview.css';

createRoot(document.getElementById('root')!).render(
  <main>
    <h1>Tipping Point</h1>
    <p>How many others have to join before you will?</p>
    <button onClick={event => requestExpandedMode(event.nativeEvent, 'game')}>Watch an example Cascade</button>
  </main>
);
