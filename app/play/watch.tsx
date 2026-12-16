import Flight from './flight';
import { capacity, current, stations } from '@/lib/night-watch';
import Coast from './coast';
import s from './watch.module.css';

export function WatchSetup({ enabled, toggle, loading }: {
  enabled: boolean; toggle: () => void; loading: boolean;
}) {
  return <div className={s.panel}>
    <div className={s.switch} role="group" aria-label="Quiz mode">
      <button type="button" aria-pressed={enabled} disabled={loading}
        onClick={() => !enabled && toggle()}>Night Watch</button>
      <button type="button" aria-pressed={!enabled} disabled={loading}
        onClick={() => enabled && toggle()}>Sky Voyage</button>
    </div>
    {!enabled && <>
      <Flight completed={0} total={10} best={0}/>
      <p className={s.note}>Every answer moves your airship. Streaks of 3 and 6 upgrade your ship for this flight.</p>
    </>}
    {enabled && <>
      <Coast power={[0, capacity, 0]}/>
      <p className={s.note}>Fill three beacons to guide the boat home. Pick a route each turn. Miss a surge and each unlit beacon loses one charge. Quiz rewards stay the same.</p>
    </>}
  </div>;
}

export function Watch({ power, route, turn, total, score, select, feedback }: {
  power: number[]; route: number; turn: number; total: number; score: number;
  select: (j: number) => void; feedback: { correct: boolean; change: number } | null;
}) {
  const full = power.every(n => n === capacity);
  const exposed = power.filter(n => n > 0 && n < capacity).length;
  const risk = !full && current(turn, route).surge ? exposed : 0;
  const message = full ? 'All lights on · Safe passage secured'
    : feedback && feedback.change < 0 ? 'Surge lost · −1 on ' + -feedback.change + (feedback.change === -1 ? ' beacon' : ' beacons')
    : feedback ? stations[route] + (power[route] === capacity ? ' lit!' :
      feedback.change === 0 ? ' · Charge held' :
      ' · +' + feedback.change + ' charge')
    : stations[route] + ' selected · ' + (risk ? 'Miss costs ' + risk + ' total' : 'No loss on a miss');

  return <section className={s.panel} aria-label="Night Watch">
    <div className={s.bar}><span>Night Watch</span>Q {turn+1}/{total} · {score} correct</div>
    <Coast power={power} route={route} signal={feedback && route >= 0 ? feedback.correct ? 'hit' : 'miss' : undefined}/>
    <div className={s.routes} role="group" aria-label="Route your answer to a beacon">
      {stations.map((name, j) => {
        const lit = power[j] === capacity;
        const { gain, surge } = current(turn, j);
        const loss = surge ? exposed : 0;
        return <button key={name} data-lit={lit} disabled={!!feedback || lit} aria-pressed={route === j}
          onClick={() => select(j)}>
          <span>{name} {lit ? '✓' : power[j] + '/' + capacity}</span>
          <span className={loss > 0 && !lit ? s.risk : undefined}>{lit ? 'Lit' :
            feedback ? (route === j ? 'Routed' : '—') :
            '+' + Math.min(gain,capacity-power[j]) + (surge ? ' surge' : ' safe')}</span>
        </button>;
      })}
    </div>
    <div role="status" className={s.status}>{message}</div>
  </section>;
}

export function WatchResult({ power }: { power: number[] }) {
  const lit = power.filter(n => n === capacity).length;
  return <section className={s.panel} aria-label="Night Watch result">
    <Coast power={power}/>
    <p className={s.note}>{lit === 3 ? 'Safe passage · All three beacons lit' : lit + '/3 lit · ' +
      stations.map((name,j) => name + ' ' + power[j] + '/' + capacity).join(' · ')}</p>
  </section>;
}
