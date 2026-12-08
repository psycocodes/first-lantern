import { requestExpandedMode } from '@devvit/web/client';
import { Brand } from '../game/Brand';
import { Harbor } from '../game/Harbor';
import { StageTitle } from '../game/CascadeScene';
import { useInit } from '../useInit';
import './splash.css';
import '../game/playful.css';

import type { Goal, Resolution } from '../../shared/types';

function LastNight({ goal, resolution }: { goal: Goal; resolution: Resolution }) {
  const { steps, players, tipped } = resolution;
  return (
    <aside className="coast-mini" aria-label="Yesterday's Cascade">
      <span className="coast-mini-waves" aria-hidden="true">
        {steps.map((s, i) => (
          <i
            key={s.step}
            style={{
              height: `${Math.max(2, Math.round((17 * s.joined) / Math.max(players, 1)))}px`,
              animationDelay: `${i * 0.18}s`,
            }}
          />
        ))}
      </span>
      <span>
        <small>
          Yesterday · {tipped ? 'Tipped' : 'Fizzled'} · {resolution.joined}/{players} joined
        </small>
        <strong>{goal.title}</strong>
      </span>
    </aside>
  );
}

export function Splash() {
  const { data, error, retry } = useInit();
  if (!data || error)
    return (
      <main className="tp-status">
        {error || 'Opening the harbor…'}
        {error && (
          <button className="tp-primary" onClick={retry}>
            Try again
          </button>
        )}
      </main>
    );
  return (
    <main className="tp-splash">
      <header>
        <Brand />
        <span>DAY {String(data.today.day).padStart(3, '0')}</span>
      </header>
      <div className="tp-illustration">
        <Harbor
          goal={data.today}
          mode="ambient"
          joined={0}
          players={data.commitments + (data.townsfolk ?? 40)}
        />
        <StageTitle label="Today's goal" goal={data.today} />
      </div>
      {data.yesterday && <LastNight {...data.yesterday} />}
      <footer>
        <p>
          <span className="tp-invitation">Choose how many others must join before you do.</span>
          {data.commitments} committed · {data.mood} crowd
        </p>
        <button className="tp-primary" onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
          {data.myThreshold === null ? 'Set your threshold' : `Open your ${data.myThreshold}% call`} →
        </button>
      </footer>
    </main>
  );
}
