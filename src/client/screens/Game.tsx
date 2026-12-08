import { useEffect, useState } from 'react';
import { api } from '../api';
import { CascadeScene, StageTitle } from '../game/CascadeScene';
import { Harbor } from '../game/Harbor';
import { useCountdown, useInit } from '../useInit';
import type { CommitResponse, Resolution } from '../../shared/types';
import { TownControls } from '../game/TownControls';
import { detent,saved } from '../game/harborAudio';
import './game.css';
import '../game/playful.css';

function WavePrint({ resolution }: { resolution: Resolution }) {
  const [wave, setWave] = useState(0);
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (media.matches) { setWave(resolution.steps.length); return; }
    let n = 0;
    const timer = setInterval(() => {
      setWave(++n);
      if (n >= resolution.steps.length) clearInterval(timer);
    }, 330);
    return () => clearInterval(timer);
  }, [resolution]);
  return <span className="tp-wave-print" aria-hidden="true">{resolution.steps.map((s,i) =>
    <i key={s.step} style={{ height: `${Math.max(12,100*s.joined/resolution.players)}%`, opacity:i<wave?1:.25 }} />)}</span>;
}

export function Game() {
  const { data, setData, error, retry } = useInit();
  const [view,setView] = useState<'entry'|'today'|'yesterday'>('entry');
  const [pick,setPick] = useState<number|null>(null);
  const [sent,setSent] = useState<CommitResponse|null>(null);
  const [busy,setBusy] = useState(false);
  const [note,setNote] = useState('');
  const countdown = useCountdown(data?.resetAtISO);
  if (error || !data) return <main className="tp-status">{error || 'Opening the harbor…'}{error && <button className="tp-primary" onClick={retry}>Try again</button>}</main>;

  const { today, yesterday, myThreshold, commitments } = data;
  const value = pick ?? myThreshold ?? 50;
  const forecast = sent ?? data.currentForecast;
  const showingForecast = forecast && value === myThreshold;
  const townsfolk = data.townsfolk ?? yesterday?.resolution.townsfolk ?? 40;
  const others = townsfolk + commitments - (myThreshold === null ? 0 : 1);
  const waitFor = Math.ceil(others*value/100);
  const history = (view==='yesterday' || (view==='entry' && myThreshold===null)) && yesterday;
  const stats = sent?.stats ?? data.stats;
  const shareDay = history ? (history.mine ? history.goal.day : null) : myThreshold !== null ? today.day : null;
  function choose(next: number) { if(next!==value)detent();setPick(Math.max(0, Math.min(100,next)));setNote('');setView('today'); }
  async function commit() {
    setBusy(true); setNote('');
    try {
      const res = await api.commit(today.day,value);
      saved();setNote('Call saved. You can change it until Reset.');setSent(res); setData({...data!,myThreshold:value,commitments:res.commitments,stats:res.stats});
      setView('today'); setPick(null);
    } catch (e) {setNote((e as Error).message);}
    finally {setBusy(false);}
  }
  async function share() {
    if (shareDay === null) return;
    setBusy(true);
    try { await api.share(shareDay); setNote('Shared to the comments.'); }
    catch (e) { setNote((e as Error).message); }
    finally {setBusy(false);}
  }
  return <main className="tp-game">
    <header className="tp-mast"><div className="tp-brand"><i className="tp-brand-mark" aria-hidden="true"/>First Lantern</div>
      <div className="tp-day">DAY <b>{String(today.day).padStart(3,'0')}</b><span> / </span> Reset in {countdown}</div><TownControls/></header>
    <div className="tp-board">
      <nav className="tp-nav" aria-label="Game day">
        <button aria-pressed={!history} onClick={()=>{setView('today');setNote('');}}>Today’s call</button>
        {yesterday && <button aria-pressed={!!history} onClick={()=>{setView('yesterday');setNote('');}}>Last night</button>}
        <span className="tp-pop">{commitments} committed</span>
      </nav>
      {history ? <CascadeScene resolution={history.resolution} mine={history.mine} goal={history.goal}/> :
        <section aria-label="Today’s goal" className="tp-scene">
          <div className="tp-illustration"><Harbor goal={today} mode={showingForecast ? 'forecast' : 'preview'}
              players={showingForecast ? forecast.forecast.players : others+1}
              tipped={!!showingForecast && forecast.forecast.tipped} joined={showingForecast ? forecast.forecast.joined : 0} threshold={value} onPick={busy ? undefined : choose}/>
            <StageTitle label="Today's goal" goal={today}/></div>
          <div className="tp-scene-strip"><span className="tp-lamp" aria-hidden="true"/>
            <span>{showingForecast ? <><b>Forecast · {forecast.forecast.tipped?'Tipped':'Fizzled'}</b> · If Reset happened now, {forecast.forecast.joined} of {forecast.forecast.players} would join</> :
              <><b>Your signal</b> · Tap the harbor to move your flag</>}</span>
            <small className="tp-cap">Goal tips at {today.tipBarPct}%</small></div>
        </section>}
      <div className="tp-console">
        <section className="tp-choice">
          <div className="tp-choice-head"><div><p className="tp-label">{history ? `Today · ${today.title}` : 'Your threshold'}</p><h2>When do you join?</h2></div>
            <output htmlFor="threshold">{value}<em>%</em></output></div>
          <div className="tp-rail" style={{'--position':`${value}%`} as React.CSSProperties}>
            <div className="tp-rail-ticks" aria-hidden="true">{Array.from({length:11},(_,i)=><i key={i} className={i*10===value?'on selected':i*10<value?'on':''}/>)}</div>
            <input id="threshold" aria-label="Your threshold" aria-valuetext={`${value} percent, wait for ${waitFor} others`} type="range" min="0" max="100" step="10" value={value} disabled={busy} onChange={e=>choose(Number(e.target.value))}/>
          </div>
          <div className="tp-ends"><span>0 · Go first</span><span>Wait for everyone · 100</span></div>
        </section>
        <section className="tp-order">
          <p className="tp-label">{myThreshold===null ? 'Make your call' : value===myThreshold ? `Cascade in ${countdown}` : 'Change your call'}</p>
          <p className="tp-explain">{showingForecast ? (forecast.mine.joined ? `You’d join at wave ${forecast.mine.joinStep}.` : 'You’d hold out through Reset.') : value===0 ? 'I’ll go first.' : value===100 ? 'I’ll join after everyone else.' : `I’ll join once ${value/10} in 10 others have joined.`}</p>
          <button className="tp-primary" disabled={busy || value===myThreshold} onClick={commit}>
            {busy?'Sending…':value===myThreshold?`Committed at ${value}%`:myThreshold===null?`Commit at ${value}%  →`:`Change to ${value}%  →`}</button>
        </section>
      </div>
      {yesterday && !history && <button className="tp-recap" onClick={()=>{setView('yesterday');setNote('');}}>
        <WavePrint resolution={yesterday.resolution}/><span><small>LAST NIGHT · {yesterday.resolution.tipped?'TIPPED':'FIZZLED'}</small><b>{yesterday.goal.title}</b></span>
        <strong>Replay ▸</strong></button>}
    </div>
    <footer className="tp-foot"><span>{townsfolk} Townsfolk · {data.mood} crowd</span><span>{stats.streak}d streak / {stats.points} pts</span>
      {shareDay!==null && <button className="tp-text-button" disabled={busy} onClick={share}>{history?'Post result comment':'Post commitment comment'}</button>}</footer>
    {note && <p role="status" className="tp-note">{note}</p>}
  </main>;
}
