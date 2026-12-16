import { useEffect, useMemo, useRef, useState } from 'react';
import { chartCount, exits, fleet, links, makeChart, position, result, voyage, waters, type Chart, type Plan, type Voyage } from '@/lib/channel-race';
import ChannelMap, { bays } from './channel-map';
import css from './channel.module.css';

const start = { path:'A', boost:'' };
const trail = (path:string) => path.split('').join(' → ');

function Breakdown({ title, chart, race }: { title:string; chart:Chart; race:Voyage }) {
  return <div className={css.box}>
    <b>{title} · {race.total} min</b>
    <p>{trail(race.path)}</p>
    <p>{race.legs.map(l => (l.wait ? l.wait + ' wait + ' : '') +
      (l.edge === race.boost ? '(' + chart.times[l.edge] + ' ÷ 2)' : l.travel)).join(' + ')} = {race.total} min</p>
    {race.legs.filter(l => l.wait).map(l => <p key={l.edge}>Reach D at minute {l.start}. Wait {l.wait} min until the gate opens at {chart.gate}.</p>)}
    {race.boost && <p>Boost on {race.boost} halves that leg’s time.</p>}
  </div>;
}

function replayStatus(race:Voyage, minute:number) {
  const p = position(race, minute);
  if (p.waiting) return 'Waiting at D';
  return p.edge === 'GG' ? 'Home' : trail(p.edge);
}

function Course({ site, back }: { site:number; back:()=>void }) {
  const [variant,setVariant] = useState(0);
  const [plan,setPlan] = useState<Plan>(start);
  const [estimate,setEstimate] = useState('');
  const [phase,setPhase] = useState<'plot'|'race'|'review'>('plot');
  const [minute,setMinute] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const chart = useMemo(() => makeChart(site,variant),[site,variant]);
  const { best, rival } = useMemo(() => fleet(chart),[chart]);
  const player = useMemo(() => voyage(chart,plan),[chart,plan]);
  const duration = Math.max(player.total,rival.total);
  const port = plan.path.slice(-1);
  const plotting = phase === 'plot';
  const complete = port === 'G';
  const validTime = /^[1-9][0-9]?$/.test(estimate);
  const ready = complete && (!chart.turbo || plan.boost) && validTime;

  useEffect(() => {
    heading.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[phase]);

  useEffect(() => {
    if (phase !== 'race') return;
    let frame = 0;
    const begin = performance.now();
    function tick(now:number) {
      const progress = Math.min(1, Math.max(0,now-begin)/4200);
      setMinute(progress*duration);
      if (progress === 1) setPhase('review');
      else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  },[phase,duration]);

  function edit(path:string, boost='') {
    setPlan({path,boost});
    setEstimate('');
  }

  function launch() {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    setMinute(reduced ? duration : 0);
    setPhase(reduced ? 'review' : 'race');
  }

  function reset(fresh:boolean) {
    if (fresh) setVariant(v => (v+1)%chartCount);
    edit('A');
    setPhase('plot');
  }

  return <>
    <div className={css.bar}>
      <button onClick={back}>← Courses</button>
      <span>{chart.name} · {variant+1}/{chartCount}</span>
    </div>
    <h1 tabIndex={-1} ref={heading} className={css.heading}>
      {plotting ? 'Beat ' + rival.total + ' min' : phase === 'race' ? 'Race in progress' : result(player,rival,Number(estimate))}
    </h1>
    {plotting && <p className={css.note}>
      {chart.gate ? 'Depart D at minute 13 or later. Include any wait in your time.' :
        chart.turbo ? 'Choose one leg to halve after plotting. Both boats get one boost.' :
        'Go left to right from A to G. Add the minutes and predict your time.'}
    </p>}
    <ChannelMap site={site} chart={chart} player={player} rival={plotting ? undefined : rival} minute={minute}
      onPick={plotting ? next => edit(plan.path + next) : undefined}/>
    {plotting && <>
      <div className={css.bar}>
        <strong aria-live="polite">Route · {trail(plan.path)}</strong>
        <button disabled={plan.path.length===1} onClick={() => edit(plan.path.slice(0,-1))}>Undo</button>
      </div>
      {!complete ? <>
        <p className={css.note}>Tap a port to the right of {port}</p>
        <div className={css.steps}>
          {exits(port).map(edge => <button key={edge} onClick={() => edit(plan.path + edge[1])}>
            {edge[1]} · {chart.times[edge]} min
          </button>)}
        </div>
      </> : <>
        {chart.turbo && <fieldset className={css.boost}>
          <legend>Halve one leg · Chart shows adjusted times</legend>
          <div className={css.steps}>
            {player.legs.map(({edge}) => <button key={edge} onClick={() => edit(plan.path,edge)} aria-pressed={plan.boost===edge}>
              {edge}<br/>{chart.times[edge]}→{chart.times[edge]/2}
            </button>)}
          </div>
        </fieldset>}
        <form className={css.entry} onSubmit={e => {e.preventDefault(); if (ready) launch();}}>
          <label>Your time (min)
            <input inputMode="numeric" autoComplete="off" placeholder="min" aria-invalid={!!estimate && !validTime}
              aria-describedby={estimate && !validTime ? 'time-error' : undefined}
              value={estimate} onChange={e => setEstimate(e.target.value)}/>
          </label>
          <button className={css.primary} disabled={!ready}>Race</button>
        </form>
        {estimate && !validTime && <p id="time-error" role="alert">Enter whole minutes from 1 to 99.</p>}
      </>}
      <details className={css.box}>
        <summary>All connections in minutes</summary>
        {links.map(edge => <p key={edge}>{trail(edge)} · {chart.times[edge]} min{edge===plan.boost && ' → ' + chart.times[edge]/2 + ' boosted'}</p>)}
      </details>
    </>}
    {phase === 'race' && <>
      <div className={css.bar}>
        <b>You · {replayStatus(player,minute)}</b>
        <span>{minute.toFixed(1)} min</span>
        <b className={css.rival}>Rival · {replayStatus(rival,minute)}</b>
      </div>
      <button className={css.primary} onClick={() => { setMinute(duration); setPhase('review'); }}>Skip replay</button>
    </>}
    {phase === 'review' && <>
      <div className={css.bar}><b>You · {player.total} min</b><b className={css.rival}>Rival · {rival.total} min</b></div>
      <p className={css.note}>{Number(estimate)===player.total ? 'Exact prediction.' : `You predicted ${estimate} min. An exact prediction is required to win.`}{' '}
        {player.total===best.total ? 'You found a fastest route.' : `You can save ${player.total-best.total} min.`}</p>
      <div className={css.steps}>
        <button onClick={() => reset(false)}>Try again</button>
        <button className={css.primary} onClick={() => reset(true)}>New chart</button>
      </div>
      <button onClick={launch} className={css.replay}>Replay race</button>
      <Breakdown title="Your course" race={player} chart={chart}/>
      <Breakdown title="Rival" race={rival} chart={chart}/>
      {player.total!==best.total && <Breakdown title="Fastest route" race={best} chart={chart}/>}
    </>}
  </>;
}

export default function Channel({ exit }: { exit:()=>void }) {
  const [site,setSite] = useState<number|null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (site===null) {
      heading.current?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  },[site]);
  return <main className={css.shell}>
    <section className={css.panel}>
      {site === null ? <>
        <button onClick={exit}>← Duel</button>
        <h1 className={css.heading} tabIndex={-1} ref={heading}>Channel Race</h1>
        <ChannelMap site={0} chart={makeChart(0,0)} player={voyage(makeChart(0,0),{path:'ACD',boost:''})} minute={0}/>
        <p className={css.note}>Plot a route from A to G using the numbered travel times. Predict your exact time and beat the rival boat to win. Equal times draw.</p>
        {waters.map((w,i) => <button key={w.name} className={css.course}
          style={{background:`linear-gradient(90deg,#071931e6,#07193175,#071931eb),url(/art/tides/${bays[i]}.webp) center/cover`}} onClick={() => setSite(i)}>
          <b>{w.name}</b><span>{w.rule} →</span>
        </button>)}
        <p className={css.note}>Maths Standard · Untimed solo practice · No XP or rating changes</p>
      </> : <Course site={site} back={() => setSite(null)}/>}
    </section>
  </main>;
}
