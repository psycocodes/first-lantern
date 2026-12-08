import { requestExpandedMode } from '@devvit/web/client';
import { useInit } from '../useInit';
import './splash.css';

/** Inline post: today's Goal, live tension, yesterday's verdict, one button. */
export function Splash() {
  const { data, error, retry } = useInit();
  if (error) return <main className="tp-splash"><p className="tp-error">{error}</p><button className="tp-btn ghost" onClick={retry}>Try again</button></main>;
  if (!data) return <main className="tp-splash" aria-busy="true"><p className="tp-muted">Gathering the town…</p></main>;

  const { today, commitments, mood, myThreshold, yesterday, stats } = data;
  const y = yesterday?.resolution;
  return (
    <main className="tp-splash">
      <p className="tp-kicker">Tipping Point · Day {today.day}</p>
      <h1>{today.title}</h1>
      <p className="tp-splash-tension">{commitments} committed · the crowd is <b>{mood}</b></p>
      {y && yesterday && (
        <p className="tp-muted">
          Yesterday, “{yesterday.goal.title}” <b className={y.tipped ? 'tp-tipped' : 'tp-fizzled'}>{y.tipped ? 'tipped' : 'fizzled'}</b>: {y.joined} of {y.players} joined.
        </p>
      )}
      <button className="tp-btn" onClick={e => requestExpandedMode(e.nativeEvent, 'game')}>
        {myThreshold === null ? 'Set your threshold' : `You’re in at ${myThreshold}% · open`}
      </button>
      {stats.streak > 0 && <p className="tp-muted">🔥 {stats.streak}-day streak</p>}
    </main>
  );
}
