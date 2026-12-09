import { useEffect, useRef, useState } from 'react';
import { api, mockScenario } from '../api';
import { CascadeScene, StageTitle } from '../game/CascadeScene';
import { Harbor } from '../game/Harbor';
import { useCountdown, useInit } from '../useInit';
import type { CommitResponse } from '../../shared/types';
import { TownControls } from '../game/TownControls';
import { previewBeat, resultScenario } from '../mockStates';
import { Brand } from '../game/Brand';
import { HowToPlay } from '../game/HowToPlay';
import mark from '../game/lantern.svg';
import { detent, saved, navigateTo, pageTurn } from '../game/harborAudio';
import { flushSync } from 'react-dom';
import './game.css';
import '../game/playful.css';

export function Game() {
  const { data, setData, error, retry } = useInit();
  const [view, setView] = useState<'entry' | 'today' | 'yesterday'>(resultScenario(mockScenario) ? 'yesterday' : mockScenario && mockScenario !== 'first' ? 'today' : 'entry');
  const [pick, setPick] = useState<number | null>(null);
  const [sent, setSent] = useState<CommitResponse | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [hung, setHung] = useState<{ at: number; key: number } | null>(null);
  const help = useRef<HTMLDialogElement>(null);
  const firstVisit = !!data && data.stats.played === 0 && data.myThreshold === null;
  useEffect(() => {
    if (firstVisit) help.current?.showModal();
  }, [firstVisit]);
  const countdown = useCountdown(data?.resetAtISO);
  if (error || !data)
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

  const { today, yesterday, myThreshold, commitments } = data;
  const value = pick ?? myThreshold ?? 50;
  const forecast = sent ?? data.currentForecast;
  const showingForecast = forecast && value === myThreshold;
  const townsfolk = data.townsfolk ?? yesterday?.resolution.townsfolk ?? 40;
  const others = townsfolk + commitments - (myThreshold === null ? 0 : 1);
  const waitFor = Math.ceil((others * value) / 100);
  const history = (view === 'yesterday' || (view === 'entry' && myThreshold === null)) && yesterday;
  const stats = sent?.stats ?? data.stats;
  const shareDay = history
    ? history.mine
      ? history.goal.day
      : null
    : myThreshold !== null
    ? today.day
    : null;
  function choose(next: number) {
    if (next !== value) detent(next);
    setPick(Math.max(0, Math.min(100, next)));
    setNote('');
    setView('today');
  }
  async function commit() {
    setBusy(true);
    setNote('');
    try {
      const res = await api.commit(today.day, value);
      saved();
      navigator.vibrate?.([18, 40, 28]);
      setHung({ at: value, key: Date.now() });
      setNote('Lantern hung. You can move it until Reset.');
      setSent(res);
      setData({ ...data!, myThreshold: value, commitments: res.commitments, stats: res.stats });
      setView('today');
      setPick(null);
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function share() {
    if (shareDay === null) return;
    setBusy(true);
    try {
      await api.share(shareDay);
      setNote('Shared to the comments.');
    } catch (e) {
      setNote((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function switchView(previous: boolean) {
    navigateTo(previous);
    const go = () =>
      flushSync(() => {
        setView(previous ? 'yesterday' : 'today');
        setNote('');
      });
    // Cross-fade between tonight and last night where the browser supports it.
    const doc = document as Document & { startViewTransition?: (fn: () => void) => unknown };
    if (doc.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) doc.startViewTransition(go);
    else go();
  }
  const signalText =
    value === 0
      ? 'Go first. Your light can start the next wave.'
      : value === 100
      ? 'Wait for everyone else to light up first.'
      : `Wait for ${waitFor} of ${others} others to light up first.`;
  return (
    <main className="tp-game" data-view={history ? 'archive' : 'today'}>
      <header className="tp-mast">
        <Brand />
        <span className="tp-day">
          Day {String(today.day).padStart(3, '0')} <span>· Reset in {countdown}</span>
        </span>
        <TownControls />
        <button type="button" className="tp-help-button" aria-label="How to play" onClick={() => {
            pageTurn();
            help.current?.showModal();
          }}>
          ?
        </button>
      </header>
      <HowToPlay ref={help} />
      <nav className="tp-nav" aria-label="Game day">
        <button aria-pressed={!history} onClick={() => switchView(false)}>
          Today’s call
        </button>
        {yesterday && (
          <button aria-pressed={!!history} onClick={() => switchView(true)}>
            Last night
          </button>
        )}
        <span className="tp-reset">Reset in {countdown}</span>
      </nav>
      {history ? (
        <CascadeScene resolution={history.resolution} mine={history.mine} goal={history.goal} previewBeat={previewBeat(mockScenario)} />
      ) : (
        <section aria-label="Today’s goal" className="tp-scene">
          <div className="tp-illustration">
            <Harbor
              goal={today}
              mode={showingForecast ? 'forecast' : 'preview'}
              players={showingForecast ? forecast.forecast.players : others + 1}
              tipped={!!showingForecast && forecast.forecast.tipped}
              joined={showingForecast ? forecast.forecast.joined : 0}
              threshold={value}
              onPick={busy ? undefined : choose}
            />
            <StageTitle label="Today's goal" goal={today} />
            {hung && (
              <strong key={hung.key} className="tp-hung" aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && setHung(null)}>
                <img src={mark} alt="" />
                Lantern hung · {hung.at}%
              </strong>
            )}
          </div>
          <div className="tp-scene-strip">
            <span>
              {showingForecast ? (
                <>
                  <b>Forecast · {forecast.forecast.tipped ? 'Tipped' : 'Fizzled'}</b> ·{' '}
                  {forecast.forecast.joined} of {forecast.forecast.players} would join if Reset ran now.
                </>
              ) : (
                <>
                  <b>{commitments} committed</b> · Goal tips at {today.tipBarPct}%
                </>
              )}
            </span>
          </div>
        </section>
      )}
      {history && (view === 'yesterday' || !!history.mine) ? (
        <button className="tp-primary return-today" onClick={() => switchView(false)}>
          Set today’s threshold →
        </button>
      ) : (
        <div className="tp-console">
          <section className="tp-choice">
            <div className="tp-choice-head">
              <div>
                {history && <p className="tp-label">Today · {today.title}</p>}
                <h2>When do you join?</h2>
              </div>
              <output htmlFor="threshold" key={value}>
                {value}
                <em>%</em>
              </output>
            </div>
            <div className="tp-rail" style={{ '--position': `${value}%` } as React.CSSProperties}>
              <div className="tp-rail-ticks" aria-hidden="true">
                {Array.from({ length: 11 }, (_, i) => (
                  <i
                    key={i}
                    className={(i * 10 === value ? 'selected' : i * 10 < value ? 'on' : '') + (i * 10 === myThreshold && value !== myThreshold ? ' saved' : '')}
                  />
                ))}
              </div>
              <input
                id="threshold"
                aria-label="Your threshold"
                aria-describedby="signal-effect"
                aria-valuetext={`${value} percent, wait for ${waitFor} others`}
                type="range"
                min="0"
                max="100"
                step="10"
                value={value}
                disabled={busy}
                onChange={(e) => choose(Number(e.target.value))}
              />
            </div>
            <div className="tp-ends">
              <span>Go first</span>
              <span>Wait for everyone</span>
            </div>
          </section>
          <section className="tp-order">
            <p className="tp-explain" id="signal-effect">
              {showingForecast
                ? forecast.mine.joined
                  ? `You’d join in wave ${forecast.mine.joinStep}.`
                  : 'You’d hold out through Reset.'
                : signalText}
            </p>
            {myThreshold !== null && value !== myThreshold && (
              <button className="tp-text-button tp-keep" onClick={() => choose(myThreshold)}>
                Keep {myThreshold}%
              </button>
            )}
            <button className="tp-primary tp-commit" disabled={busy || value === myThreshold} onClick={commit}>
              {busy
                ? 'Sending…'
                : value === myThreshold
                ? `Lantern hung at ${value}%`
                : myThreshold === null
                ? `Commit at ${value}%  →`
                : `Move from ${myThreshold}% to ${value}%`}
            </button>
          </section>
        </div>
      )}
      <footer className="tp-foot">
        <span>
          {townsfolk} townsfolk · {data.mood} crowd
        </span>
        <span>
          {stats.streak}d streak / {stats.points} pts
        </span>
        {shareDay !== null && (
          <button className="tp-text-button" disabled={busy} onClick={share}>
            {history ? 'Post result comment' : 'Post commitment comment'}
          </button>
        )}
      </footer>
      <p role="status" className="tp-note">{note}</p>
    </main>
  );
}
