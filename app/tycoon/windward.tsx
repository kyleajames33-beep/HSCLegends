import { useEffect, useMemo, useRef, useState } from 'react';
import { bestPlan, dispatch, forecast, islands, jobs, opportunity, readBalance, summary, type Entry, type Island } from '@/lib/windward';
import Coast from './coast';
import s from './windward.module.css';

function Forecast({ island, index }: { island:Island; index:number }) {
  return <table aria-label="Shift forecast and contract payments">
    <thead><tr><th>Shift</th><th>Wind</th><th>Time</th><th>Radar</th><th>Uplink</th></tr></thead>
    <tbody>{island.shifts.map((row,i) => <tr key={i} aria-current={i===index?'step':undefined}>
      <th scope="row">{i===index?'▸ ':''}{row.name}</th>
      <td>{row.wind} kW</td><td>{row.hours} h</td><td>${row.pay[1]}</td><td>${row.pay[2]}</td>
    </tr>)}</tbody>
  </table>;
}

function Working({ island, entry }: { island:Island; entry:Entry }) {
  const shift = island.shifts[entry.index];
  const job = jobs[entry.job];
  return <article>
    <b>{shift.name} · {job.name} · +${entry.revenue}</b>
    <p>Generated {shift.wind} × {shift.hours} = {entry.generated} kWh<br/>
      Required {job.load} × {shift.hours} = {entry.demand} kWh</p>
    <strong>{entry.stored} + {entry.generated} − {entry.demand} = {entry.balance} kWh</strong>
    <p>Your prediction · {entry.prediction} kWh {entry.balance===entry.prediction ? '✓ Correct' : '· Incorrect'}</p>
    {entry.failed && <p>Short by {-entry.balance} kWh. Contract cancelled before starting. All generation goes to storage.</p>}
    {entry.spill>0 && <p>Battery full. {entry.spill} kWh of excess generation lost.</p>}
    <b>Stored for later · {entry.after} kWh</b>
  </article>;
}

function Report({ island, log }: { island:Island; log:Entry[] }) {
  const best = bestPlan(island);
  const { cash,hits,faults } = summary(island,log);
  return <>
    <p>{hits}/4 correct · {faults} cancelled · ${cash} of ${island.target} target</p>
    {hits<3 && <p>At least 3 correct balances are required. Check the calculations below.</p>}
    {faults>0 && <p>Complete all four shifts without a cancelled contract. Choose Store if neither job can run.</p>}
    {cash<island.target && <p>You needed ${island.target-cash} more. Compare your choices with the schedule below.</p>}
    <h2>Best schedule · ${best.cash}</h2>
    <p>{cash===best.cash ? 'You matched the best income.' : `This schedule earns $${best.cash-cash} more.`}</p>
    <table aria-label="Best feasible schedule">
      <thead><tr><th>Shift</th><th>Choice</th><th>Stored after</th><th>Pay</th></tr></thead>
      <tbody>{best.route.map((row,i) => {
        return <tr key={i}><th scope="row">{island.shifts[i].name}</th><td>{jobs[row.job].name}</td>
          <td>{row.after} kWh</td><td>${row.revenue}</td></tr>;
      })}</tbody>
    </table>
    <h2>Your shifts</h2>
    {log.map(entry => {
      const { cost,alternative } = opportunity(island,entry);
      return <div key={entry.index}>
        <Working island={island} entry={entry}/>
        {cost>0 && <p>Choosing {jobs[alternative].name} at {island.shifts[entry.index].name.toLowerCase()} instead would raise your best possible total by ${cost}.</p>}
      </div>;
    })}
  </>;
}

function Grid({ site, back }: { site:number; back:()=>void }) {
  const [offset,setOffset] = useState(0);
  const island = useMemo(() => forecast(site,offset),[site,offset]);
  const [log,setLog] = useState<Entry[]>([]);
  const [job,setJob] = useState<number|null>(null);
  const [text,setText] = useState('');
  const [phase,setPhase] = useState<'plan'|'result'|'report'>('plan');
  const title = useRef<HTMLHeadingElement>(null);
  const last = log.at(-1);
  const { cash,hits,stored,won } = summary(island,log);
  const index = phase==='plan' ? log.length : log.length-1;
  const shift = island.shifts[index];
  const prediction = readBalance(text);
  const final = log.length===island.shifts.length;
  const selected = job ?? 0;

  useEffect(() => {
    title.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[phase]);

  function run() {
    if (phase!=='plan' || job===null || prediction===null) return;
    const entry = dispatch(island,index,stored,job);
    setLog([...log,{ ...entry,prediction }]);
    setPhase('result');
  }

  function reset() {
    setLog([]);
    setText('');
    setJob(null);
    setPhase('plan');
  }

  return <>
    <header><button onClick={back}>← Islands</button><b>{island.name} · {hits}/4 correct</b></header>
    <Coast island={island} site={site} shift={index} job={selected} stored={stored} running={phase==='result'} failed={phase!=='plan' && last?.failed}/>
    <div className={s.stats}><strong>{stored}/{island.capacity} kWh stored</strong><b>${cash} / ${island.target}</b></div>
    <h1 ref={title} tabIndex={-1}>
      {phase==='report' ? won ? 'Target secured' : 'Shift report' : phase==='plan' ? shift.name+' · Choose a load' :
        last?.balance===last?.prediction ? 'Correct balance' : 'Check your balance'}
    </h1>
    {phase==='plan' && <>
      <Forecast island={island} index={index}/>
      <div className={s.jobs} role="group" aria-label="Load for this shift">
        {jobs.map((item,i) => <button key={item.name} aria-pressed={job===i} onClick={() => {
          if (job!==i) {setJob(i); setText('');}
        }}>{item.name}<small>{item.load} kW · ${shift.pay[i]}</small></button>)}
      </div>
      <form onSubmit={e => {e.preventDefault(); run();}}>
        <label htmlFor="balance">Energy balance before the storage cap (kWh)</label>
        <p id="formula">Stored + (wind − load) × hours. Use a minus sign for a shortfall.</p>
        <div className={s.entry}>
          <button type="button" aria-label="Toggle minus sign" disabled={job===null} aria-pressed={text.startsWith('-')}
            onClick={() => setText(text.startsWith('-') ? text.slice(1) : '-'+text)}>±</button>
          <input id="balance" inputMode="numeric" autoComplete="off" placeholder="kWh" aria-describedby="formula"
            disabled={job===null} value={text} onChange={e => setText(e.target.value)}/>
          <button className={s.primary} disabled={job===null || prediction===null}>Run shift</button>
        </div>
        {text && text!=='-' && prediction===null && <p role="alert">Enter a whole number from −99 to 99.</p>}
      </form>
      <p>Forecast {offset+1}/4 · Win with at least 3 correct balances, no cancellations and ${island.target}. If energy falls short, the job cancels and pays $0.</p>
    </>}
    {phase==='result' && last && <>
      <Working island={island} entry={last}/>
      <button className={s.primary} onClick={() => {
        if (final) {setPhase('report'); return;}
        setText(''); setJob(null); setPhase('plan');
      }}>{final ? 'See report' : 'Next shift →'}</button>
    </>}
    {phase==='report' && <>
      <div className={s.jobs}>
        <button onClick={reset}>Try again</button>
        <button className={s.primary} onClick={() => { setOffset((offset+1)%island.shifts.length); reset(); }}>
          Next forecast →
        </button>
      </div>
      <Report island={island} log={log}/>
    </>}
  </>;
}

export default function Windward({ exit }: { exit:()=>void }) {
  const [site,setSite] = useState<number|null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (site===null) {
      title.current?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  },[site]);
  return <main className={s.shell}>
    <section className={s.panel}>
      {site===null ? <>
        <header><button onClick={exit}>← Lab Tycoon</button><b>Physics · Solo</b></header>
        <Coast island={islands[2]} site={2} shift={1} job={1} stored={5}/>
        <h1 ref={title} tabIndex={-1}>Windward</h1>
        <p>Four forecasts per island. Power a lab for four shifts. Take a paid contract or store wind energy for a better deal later.</p>
        <p>Each shift has constant power. Multiply kW by hours to get kWh. The battery is lossless up to its capacity.</p>
        {islands.map((island,i) => <button key={island.name} className={s.island}
          style={{background:`linear-gradient(90deg,#092038ed,#09203899,#092038ee),url(/art/tides/${['dawn','day','night'][i]}.webp) center/cover`}} onClick={() => setSite(i)}>
          {island.name}<small>{island.capacity} kWh cap · ${island.target} goal →</small>
        </button>)}
        <p>Untimed practice · No Sparks or best balance changes</p>
      </> : <Grid site={site} back={() => setSite(null)}/>}
    </section>
  </main>;
}
