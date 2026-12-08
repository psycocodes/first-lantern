import { useState } from 'react';
import type { CommitResponse, MyOutcome } from '../../shared/types';
import { api } from '../api';
import { CascadeScene } from '../game/CascadeScene';
import { useCountdown, useInit } from '../useInit';
import './game.css';

const RULE = 'Pick how many others must join before you do. Brave picks start avalanches.';

function outcomeLine(mine: MyOutcome, tipped: boolean) {
  const role = mine.joined ? `You joined at wave ${mine.joinStep}` : `You held out at ${mine.threshold}%`;
  const sign = mine.delta > 0 ? '+' : '';
  return `${role} · ${tipped ? 'Tipped' : 'Fizzled'} · ${sign}${mine.delta} pts${mine.pivotal ? ' · Tipped it!' : ''}`;
}

/** Expanded game: yesterday's Cascade, the Threshold picker, then the Forecast, all on one screen. */
export function Game() {
  const { data, setData, error, retry } = useInit();
  const [pick, setPick] = useState<number | null>(null);
  const [sent, setSent] = useState<CommitResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const countdown = useCountdown(data?.resetAtISO);

  if (error) return <main className="tp-game tp-center"><p className="tp-error">{error}</p><button className="tp-btn ghost" onClick={retry}>Try again</button></main>;
  if (!data) return <main className="tp-game tp-center" aria-busy="true"><p className="tp-muted">Gathering the town…</p></main>;

  const { today, yesterday, myThreshold, commitments, mood } = data;
  const value = pick ?? myThreshold ?? 50;
  const committed = sent ? sent.mine.threshold : myThreshold;
  const stats = sent?.stats ?? data.stats;
  const shareDay = yesterday?.mine ? yesterday.goal.day : committed !== null ? today.day : null;

  async function commit() {
    setBusy(true); setNote(null);
    try {
      const res = await api.commit(today.day, value);
      setSent(res);
      setData({ ...data!, myThreshold: value, commitments: res.commitments, stats: res.stats });
      setPick(null);
    } catch (e) { setNote((e as Error).message); }
    setBusy(false);
  }

  async function share() {
    if (shareDay === null) return;
    setBusy(true); setNote(null);
    try { await api.share(shareDay); setNote('Shared to the comments.'); } catch (e) { setNote((e as Error).message); }
    setBusy(false);
  }

  return (
    <main className="tp-game">
      <section className="tp-yesterday" aria-label="Yesterday">
        {yesterday ? (
          <>
            <p className="tp-kicker">Yesterday · {yesterday.goal.title}</p>
            <CascadeScene resolution={yesterday.resolution} mine={yesterday.mine} />
            {yesterday.mine && <p className="tp-outcome">{outcomeLine(yesterday.mine, yesterday.resolution.tipped)}</p>}
          </>
        ) : <p className="tp-muted">The first Reset happens tonight. Your Threshold sets the first chain.</p>}
      </section>

      <section className="tp-today" aria-label="Today">
        <p className="tp-kicker">Today · Day {today.day} · {commitments} committed · crowd is {mood}</p>
        <h1>{today.title}</h1>
        <p className="tp-muted">{today.flavor}</p>
        <p className="tp-rule">{RULE}</p>
        <label className="tp-picker">
          <span>I’ll join if at least <b>{value}%</b> of the others do</span>
          <input type="range" min={0} max={100} step={10} value={value}
            aria-valuetext={`${value} percent`} onChange={e => setPick(Number(e.target.value))} />
          <span className="tp-ticks" aria-hidden="true"><i>bold 0%</i><i>needs Tipped {today.tipBarPct}%</i><i>100% safe</i></span>
        </label>
        <button className="tp-btn" disabled={busy || value === committed} onClick={commit}>
          {committed === null ? 'Commit' : value === committed ? `Committed at ${committed}%` : `Change to ${value}%`}
        </button>
      </section>

      {(sent || committed !== null) && (
        <section className="tp-forecast" aria-live="polite">
          {sent && (
            <p><b className={sent.forecast.tipped ? 'tp-tipped' : 'tp-fizzled'}>If Reset were now: it would {sent.forecast.tipped ? 'TIP' : 'FIZZLE'}</b>
              {' · '}{sent.mine.joined ? `you’d join at wave ${sent.mine.joinStep}` : 'you’d hold out'}</p>
          )}
          <p className="tp-muted">Reset in {countdown}{stats.streak > 0 && ` · 🔥 ${stats.streak}-day streak`} · {stats.points} pts</p>
        </section>
      )}

      <footer className="tp-actions">
        {shareDay !== null && <button className="tp-btn ghost" disabled={busy} onClick={share}>Share result</button>}
        {note && <p className="tp-muted" role="status">{note}</p>}
      </footer>
    </main>
  );
}
