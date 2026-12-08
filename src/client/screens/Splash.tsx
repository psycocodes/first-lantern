import { requestExpandedMode } from '@devvit/web/client';
import { Harbor } from '../game/Harbor';
import { StageTitle } from '../game/CascadeScene';
import { useInit } from '../useInit';
import './splash.css';

export function Splash() {
  const { data,error,retry }=useInit();
  if (!data || error) return <main className="tp-status">{error || 'Opening the harbor…'}{error && <button className="tp-primary" onClick={retry}>Try again</button>}</main>;
  const previous = data.yesterday?.resolution;
  return <main className="tp-splash"><header><div className="tp-brand"><i className="tp-brand-mark" aria-hidden="true"/>Tipping Point</div><span>DAY {String(data.today.day).padStart(3,'0')}</span></header>
    <div className="tp-illustration"><Harbor joined={previous?.joined??0} players={previous?.players??40}/><StageTitle label="Today's goal" goal={data.today}/></div>
    <footer><p>{data.commitments} committed · {data.mood} crowd</p><button className="tp-primary" onClick={e=>requestExpandedMode(e.nativeEvent,'game')}>
      {data.myThreshold===null?'Set your threshold':`Open your ${data.myThreshold}% call`} →</button></footer></main>;
}
