import { useEffect, useMemo, useRef, useState } from 'react';
import {
  chance, deliver, distribution, legs, optimum, parseGuess, passes, quote, sampleTrips, schedule, score,
  type Flight, type Move, type Receipt,
} from '@/lib/summit-pact';
import Scene, { valleys } from './summit-scene';
import s from './summit.module.css';

function feedback({ guess, expected, payout, move, double, odds }:Receipt) {
  if (guess===expected) return null;
  if (!odds) return 'The rival is certain to steal, so every possible trip pays you zero on this leg.';
  if (guess===payout) return 'That is the payout if your rival shares. Weight it by the chance of a share.';
  if (move==='Share' && guess===2*expected) return 'Sharing splits the load in half before you apply the probability.';
  if (double && guess*2===expected) return 'Doubling the load also doubles the expected payout. The probability stays the same.';
  if (move==='Steal' && guess*2===expected) return 'If the rival shares, stealing takes the whole load.';
  return `Use ${odds/100} as the probability. Multiply by ${payout}, the amount you get if your rival shares.`;
}

function Calculation({ flight }: { flight:Receipt }) {
  return <>
    <p><b>You chose {flight.move} · Rival chose {flight.shared?'Share':'Steal'}</b></p>
    <p>{flight.load} points {flight.double && '(doubled)'} · {flight.odds}% chance of a rival share</p>
    <p>Your expected points<br/>
      <strong>{flight.odds}% × {flight.payout} + {100-flight.odds}% × 0 = {flight.expected}</strong>
    </p>
    <p>Your answer · {flight.guess} {flight.guess===flight.expected?'✓ Correct':'· Incorrect'}</p>
    {flight.guess!==flight.expected && <p>{feedback(flight)}</p>}
    <p>Simulated payout · {flight.earned} points</p>
  </>;
}

function Experiment({ log, earned }: { log:Receipt[]; earned:number }) {
  const [trips,setTrips] = useState<number[]>([]);
  const mean = trips.length ? trips.reduce((a,b)=>a+b,0)/trips.length : null;
  const outcomes = distribution(log).map(o=>({
    ...o, observed:trips.length ? trips.filter(t=>t===o.total).length*100/trips.length : 0,
  }));
  const peak = Math.max(...outcomes.map(o=>Math.max(o.percent,o.observed)));

  function run() {
    if (trips.length===1000) return setTrips([]);
    const batch = sampleTrips(log);
    setTrips(prev=>prev.length<1000 ? [...prev,...batch] : prev);
  }

  return <>
    <button className={s.boost} onClick={run}>
      {trips.length===1000?'Reset experiment':'Simulate 100 '+(trips.length?'more ':'')+'trips'}
    </button>
    <p role="status">{mean===null ? 'Repeat the same moves with new rival choices. Your score stays fixed.' :
      `Average after ${trips.length} trips · ${mean.toFixed(2)} points. The sample average can move closer to or further from the expected value.`}</p>
    <table aria-label="Payout probabilities and simulated frequencies" className={s.chart}>
      <thead><tr><th>Payout</th><th aria-hidden="true"/><th>Chance</th><th>Sample</th></tr></thead>
      <tbody>{outcomes.map(o=><tr key={o.total}>
        <th scope="row">{o.total===earned?'★ ':''}{o.total}</th>
        <td aria-hidden="true">
          <i style={{width:o.percent*100/peak+'%'}}/>
          {mean!==null && <i style={{width:o.observed*100/peak+'%'}}/>}
        </td>
        <td>{Number(o.percent.toFixed(2))}%</td>
        <td>{mean===null?'—':Number(o.observed.toFixed(2))+'%'}</td>
      </tr>)}</tbody>
    </table>
    <p>★ Your original trip. Chance combines all ways to reach each total. Sample shows how often it happened in the experiment.</p>
  </>;
}

function Report({ log,best }: { log:Receipt[]; best:Flight[] }) {
  const result = score(best,log);
  return <>
    <p>{result.won ? 'All targets met.' : 'Targets missed.'}
      {result.correct<3 && ' Get at least three calculations right.'}
      {result.offered<2 && ' Choose Share at least twice.'}
      {result.expected<result.target && ` Find ${result.target-result.expected} more expected points.`}</p>
    <h2>Best plan · {result.maximum} expected points</h2>
    <p>Of all plans with two or more shares and at most one double, this one maximises expected points.</p>
    <table aria-label="Compare expected points per crossing">
      <thead><tr><th>Leg</th><th>Your plan</th><th>Best plan</th></tr></thead>
      <tbody>{best.map((leg,i) => <tr key={i}>
        <th scope="row">{i+1}</th>
        {[log[i],leg].map((f,j) => <td key={j}>{f.move}{f.double?' ×2':''} · {f.expected}
          <small>{f.odds}% × {f.payout}</small>
        </td>)}
      </tr>)}</tbody>
    </table>
    <p>Each plan has its own odds. Sharing can make the next load more valuable. The target was {result.target} expected points.</p>
    <h2>Luck on this trip</h2>
    <p>You earned {result.earned} in one simulation. Repeating your four moves would average <strong>{result.expected} points</strong> in the long run.</p>
    <Experiment log={log} earned={result.earned}/>
    <h2>Check your maths</h2>
    {log.map((entry,i) => <details key={i}>
      <summary>Leg {i+1} · {entry.guess===entry.expected?'Correct':'Review'} · {entry.expected} expected</summary>
      <Calculation flight={entry}/>
    </details>)}
  </>;
}

function Progress({ label, count, goal }: { label:string; count:number; goal:number }) {
  return <span>{label} <b>{count}{count>=goal ?
    <><span aria-hidden="true"> ✓</span><span className="sr-only">, goal of {goal} met</span></> :
    '/'+goal}</b></span>;
}

function Trip({ site, back }: { site:number; back:()=>void }) {
  const [day,setDay] = useState(0);
  const [log,setLog] = useState<Receipt[]>([]);
  const [phase,setPhase] = useState<'plan'|'result'|'report'>('plan');
  const [move,setMove] = useState<Move|null>(null);
  const [double,setDouble] = useState(false);
  const [guess,setGuess] = useState('');
  const heading = useRef<HTMLHeadingElement>(null);
  const route = useMemo(()=>schedule(site,day),[site,day]);
  const best = useMemo(()=>optimum(route),[route]);
  const results = score(best,log);
  const planning = phase==='plan';
  const index = planning ? log.length : log.length-1;
  const last = log.at(-1);
  const leg = route[index];
  const next = route[index+1];
  const odds = chance(leg,log[index-1]?.move);
  const cargo = leg.load*(double?2:1);
  const flight = move && quote(route,log,{move,double});
  const used = log.some(f=>f.double);
  const valid = parseGuess(guess)!==null;
  const final = log.length===legs;

  useEffect(()=>{
    heading.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[phase]);

  function submit() {
    if (!planning || !move || !valid) return;
    const receipt = deliver(route,log,index,{move,double},guess);
    if (receipt===log) return;
    setLog(receipt);
    setPhase('result');
  }

  function plan(reset=false) {
    if (reset) setLog([]);
    setMove(null);
    setGuess('');
    setDouble(false);
    setPhase('plan');
  }

  return <>
    <header className={s.line}>
      <button onClick={back}>← Passes</button><b>{passes[site].name} · Day {day+1}/4</b>
    </header>
    {phase!=='report' && <Scene key={index} site={site} leg={index} delivery={planning?undefined:last} double={double}/>}
    <div className={s.stats}>
      <Progress label="Expected" count={results.expected} goal={results.target}/>
      <Progress label="Correct" count={results.correct} goal={3}/>
      <Progress label="Shares" count={results.offered} goal={2}/>
    </div>
    <h1 ref={heading} tabIndex={-1}>{planning ? `Leg ${index+1} · ${cargo} points` :
      phase==='report' ? results.won?'Pact fulfilled':'Trip report' :
        last?.guess===last?.expected?'Correct forecast':'Check your forecast'}</h1>
    {planning && <>
      <div className={s.route} aria-label="Four crossings">
        {route.map((row,i) => <div key={i} aria-current={index===i?'step':undefined}>
          <b>{row.load} pts</b><small>{row.base}% base</small>
        </div>)}
      </div>
      <p><strong>Rival shares now · {odds}%</strong>
        {index>0 && <small>Base {leg.base}% {log[index-1].move==='Share'?'+ 20':'− 30'} percentage points</small>}</p>
      <p>If they share, earn the amount below. If they steal, earn zero.</p>
      <div className={s.choices}>
        {(['Share','Steal'] as const).map(option => <button key={option} aria-pressed={move===option}
          onClick={()=>{if (move!==option) { setMove(option); setGuess(''); }}}>
          {option} · {option==='Share'?cargo/2:cargo} pts
          {next && <small>Next share chance {chance(next,option)}%</small>}
        </button>)}
      </div>
      <button disabled={used} aria-pressed={double} className={s.boost}
        onClick={()=>{setDouble(!double); setGuess('');}}>
        {used?'Double already used':double?'✓ Double load · Undo':'Double load · 1 left'}
      </button>
      <form onSubmit={e=>{e.preventDefault();submit();}}>
        <label htmlFor="forecast">Your expected points for this leg</label>
        <div className={s.entry}>
          <input id="forecast" value={guess} onChange={e=>setGuess(e.target.value)} inputMode="numeric"
            autoComplete="off" placeholder={move?'Points':'Pick a move'} disabled={!flight}/>
          <button className={s.primary} disabled={!flight || !valid}>Send car</button>
        </div>
        {guess && !valid && <p role="alert">Enter a whole number from 0 to 999 without leading zeros.</p>}
      </form>
      <details>
        <summary>Rules and worked example</summary>
        <p>Multiply each possible payout by its probability and add. For a 40% chance of 50 and 60% chance of zero, the expected value is 0.4 × 50 + 0.6 × 0 = 20.</p>
        <p>Share adds 20 percentage points to the next base chance. Steal subtracts 30. The change lasts one leg. Doubling affects only the current load.</p>
      </details>
    </>}
    {phase==='result' && last && <>
      <article><Calculation flight={last}/></article>
      {next && <p>Your move sets the next rival share chance to {chance(next,last.move)}%.</p>}
      <button className={s.primary} onClick={()=>final?setPhase('report'):plan()}>
        {final?'See trip report':'Next leg →'}
      </button>
    </>}
    {phase==='report' && <>
      <div className={s.choices}>
        <button onClick={()=>plan(true)}>Retry day</button>
        <button className={s.primary} onClick={()=>{setDay((day+1)%4); plan(true);}}>Next day →</button>
      </div>
      <Report log={log} best={best}/>
    </>}
  </>;
}

export default function Summit({ exit }: { exit:()=>void }) {
  const [site,setSite] = useState<number|null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(()=>{
    if (site===null) {
      heading.current?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  },[site]);
  return <main className={s.shell}>
    <section className={s.panel}>
      {site===null ? <>
        <header className={s.line}><button onClick={exit}>← Trust or Bust</button><b>Solo · Maths</b></header>
        <Scene site={0} leg={0}/>
        <h1 tabIndex={-1} ref={heading}>Summit Pact</h1>
        <p>Run four crossings in the teal car. If your rival shares, take half with Share or all with Steal. If they steal, you get nothing.</p>
        <p>Share raises their next chance of sharing by 20 percentage points. Steal lowers it by 30. Double one load per trip.</p>
        <p><strong>Win on expected points.</strong> Reach the target, share at least twice and calculate at least three expected payouts correctly. Random results never decide the win.</p>
        {passes.map((pass,i)=><button key={pass.name} className={s.pass}
          style={{backgroundImage:`linear-gradient(90deg,#111834f5,#111834aa 32%,#11183430 57%,#111834cc 87%,#111834ed),url(/art/alpine/${valleys[i]}.webp)`}} onClick={()=>setSite(i)}>
          <b>{pass.name}</b><small>4 days →</small>
        </button>)}
        <p>Untimed practice · No rewards or rating changes</p>
      </> : <Trip site={site} back={()=>setSite(null)}/>}
    </section>
  </main>;
}
