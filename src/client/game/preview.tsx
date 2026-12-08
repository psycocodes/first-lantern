import { createRoot } from 'react-dom/client';
import type { Resolution } from '../../shared/types';
import { CascadeScene } from './CascadeScene';
import './preview.css';

// Example Thresholds: 0%, 20%, 40%, 60%, 80%, 100%.
const example: Resolution = {
  day: 1, players: 6, townsfolk: 6, tipBarPct: 50, joined: 6, tipped: true,
  steps: Array.from({ length: 6 }, (_, index) => ({ step: index + 1, joined: index + 1 })),
  thresholdHistogram: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
};

createRoot(document.getElementById('root')!).render(
  <main>
    <h1>Light the lanterns</h1>
    <p>Example Cascade · Six players chose when to join.</p>
    <CascadeScene resolution={example} mine={null} />
  </main>
);
