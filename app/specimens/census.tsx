import { useEffect, useRef, useState } from 'react';
import { allocations, assess, dives, findings, habitats, inspect, itinerary, parseEstimate, species, spread, survey,
  type Plan, type RecordSheet, type Reef } from '@/lib/reef-census';
import { Animal, Habitat } from './reef-art';
import s from './reef.module.css';

const features = ['five broad tapered arms','fan with radial ribs','round body with straight spines','five thin curling arms'];

function Quadrat({ reef, entry, checked, toggle }: {
  reef:Reef; entry:RecordSheet; checked:boolean; toggle:(i:number)=>void;
}) {
  const cells = reef.zones[entry.zone].plots[entry.plot];
  return <div className={s.scene}>
    <Habitat zone={entry.zone}/>
    <div className={s.frame}>
      {cells.map((kind,i) => {
        const picked = entry.selected.includes(i);
        const match = kind===reef.target;
        const status = checked ? match ? picked?'Found':'Missed' : picked?'Extra':'' : '';
        return <button key={i} type="button" aria-pressed={picked}
          aria-label={`Row ${1+Math.floor(i/4)}, column ${i%4+1}, ${features[kind]} ${status}`}
          aria-disabled={checked} data-status={status} onClick={() => { if (!checked) toggle(i); }}>
          <Animal kind={kind} variant={i+entry.zone}/>
          {(picked || status) && <span>{status==='Missed'?'!':status==='Extra'?'×':'✓'}</span>}
        </button>;
      })}
    </div>
  </div>;
}

function Notebook({ reef, log, reveal=false }: { reef:Reef; log:RecordSheet[]; reveal?:boolean }) {
  return <table aria-label="Verified counts from one square metre plots">
    <thead><tr><th>Habitat</th><th>Area</th><th>Counts</th>{reveal && <th>Estimate</th>}</tr></thead>
    <tbody>{findings(reef,log).map((row,i) => <tr key={i}>
      <th scope="row">{habitats[i]}</th><td>{row.area} m²</td><td>{row.counts.join(', ')}</td>
      {reveal && <td>{row.estimate}</td>}
    </tr>)}</tbody>
  </table>;
}

function Compare({ reef, plan, resample }: { reef:Reef; plan:Plan; resample:(plan:Plan)=>void }) {
  const plans = allocations.map(p => ({ p, sd:spread(reef,p) })).sort((a,b) => a.sd-b.sd);
  const widest = plans[plans.length-1].sd;
  const [chosen,setChosen] = useState(plans[0].p);
  return <>
    <h2>Which plan is more precise?</h2>
    <p>Shorter bars mean less variation in the estimated total across repeated surveys. A single sample can still miss the true count.</p>
    <div className={s.order}>Lagoon · Kelp · Ledge <span>Spread</span></div>
    <div role="group" aria-label="Choose the next sampling plan">
      {plans.map(({p,sd}) => {
        const yours = p.every((n,i) => n===plan[i]);
        return <button key={p.join()} className={s.compare} aria-pressed={p===chosen} onClick={()=>setChosen(p)}
          aria-label={p.map((n,i) => habitats[i]+' '+n).join(', ')+', spread '+sd.toFixed(1)+(yours?', your plan':'')}>
          <b>{p.join(' · ')} {yours && '✓'}</b>
          <span><i style={{width:100*sd/widest+'%'}}/></span>
          {sd.toFixed(1)}
        </button>;
      })}
    </div>
    <p>✓ Your last plan. Spread is the standard deviation of the estimated population, in animals. We can calculate it here because the simulation knows every plot.</p>
    <button className={s.primary} onClick={()=>resample(chosen)}>Try selected plan</button>
  </>;
}

function Review({ reef, log, prediction, priority }: {
  reef:Reef; log:RecordSheet[]; prediction:number; priority:number;
}) {
  const result = assess(reef,log,prediction,priority);
  return <>
    <p>Perfect plots · {result.hits}/{dives} (need 4)</p>
    <Notebook reef={reef} log={log} reveal/>
    <h2>Estimated population · {result.estimate}</h2>
    <p>You entered {prediction} · {prediction===result.estimate?'Correct':'Check the calculation'}</p>
    {result.rows.map((row,i) => <p key={i}>{habitats[i]} · ({row.counts.join(' + ')}) ÷ {row.counts.length} × {row.area} = <b>{row.estimate}</b></p>)}
    <h2>Survey priority · {result.leaders.map(i => habitats[i]).join(' or ')}</h2>
    <p>You chose {habitats[priority]} · {result.leaders.includes(priority)?'Correct':'Compare totals, not densities.'}</p>
    <h2>Simulated census · {result.actual}</h2>
    <p>{result.estimate===result.actual ? 'This sample happened to match the full count.' :
      `The estimate was ${Math.abs(result.estimate-result.actual)} ${result.estimate>result.actual?'above':'below'} the full count.`} Sampling variation is expected. The calculation uses the sample, so this gap costs no points.</p>
    <p>Full counts · {result.rows.map((r,i) => habitats[i]+' '+r.actual).join(' · ')}</p>
  </>;
}

type Phase = 'plan'|'search'|'verify'|'estimate'|'report';

function Dive({ reef, back, again, initial }: {
  reef:Reef; back:()=>void; again:(plan:Plan)=>void; initial:Plan;
}) {
  const [plan,setPlan] = useState(initial);
  const [phase,setPhase] = useState<Phase>('plan');
  const [selected,setSelected] = useState<number[]>([]);
  const [log,setLog] = useState<RecordSheet[]>([]);
  const [answer,setAnswer] = useState('');
  const [priority,setPriority] = useState<number|null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const remaining = dives-plan.reduce((a,b) => a+b,0);
  const verified = phase==='verify';
  const index = log.length-Number(verified);
  const visit = itinerary(plan)[index];
  const entry = verified ? log[index] : visit && { ...visit,selected };
  const audit = verified && inspect(reef,entry);
  const target = species[reef.target];
  const prediction = parseEstimate(answer);
  const done = log.length===dives;

  useEffect(() => {
    title.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[phase]);

  function step(i:number, delta:number) {
    setPlan(prev => prev.map((n,j) => j===i ? n+delta : n));
  }

  return <>
    <header><button onClick={back}>← Species</button><b>{target.name} · {log.length}/{dives} plots</b></header>
    {phase==='plan' && <>
      <div className={s.banner}><Habitat zone={reef.target%3}/><Animal kind={reef.target}/></div>
      <h1 tabIndex={-1} ref={title}>Plan five dives</h1>
      <p>Each dive samples a random 1 m² plot without replacement. Give each habitat at least one dive. Larger, patchier habitats may need more.</p>
      <p role="status"><strong>{remaining} dives left to assign</strong></p>
      {reef.zones.map((zone,i) => <div className={s.row} key={i}
        style={{backgroundImage:'linear-gradient(90deg,#081c31f2,#081c31a8 50%,#081c3111),url(/art/field/'+habitats[i].toLowerCase()+'.webp)'}}>
        <span><b>{habitats[i]}</b><small>{zone.area} m² · {zone.area===18?'Patchy':'More uniform'}</small></span>
        <button disabled={plan[i]===1} aria-label={'Remove dive from '+habitats[i]} onClick={() => step(i,-1)}>−</button>
        <b>{plan[i]}</b>
        <button disabled={!remaining} aria-label={'Add dive to '+habitats[i]} onClick={() => step(i,1)}>+</button>
      </div>)}
      <button className={s.primary} disabled={remaining!==0} onClick={() => setPhase('search')}>Lock plan and dive</button>
      <p>Win with four perfect plots, the correct estimate and the right survey priority.</p>
    </>}
    {(phase==='search' || verified) && <>
      <h1 tabIndex={-1} ref={title}>{habitats[entry.zone]} · {audit ? audit.exact?'Perfect plot':'Check the markers' : 'Plot '+(index+1)}</h1>
      <div className={s.guide}><Animal kind={reef.target}/><span><b>{target.name}</b><small>{target.clue}</small></span></div>
      <Quadrat key={index} reef={reef} entry={entry} checked={verified}
        toggle={i => setSelected(old => old.includes(i)?old.filter(n=>n!==i):[...old,i])}/>
      {audit ? <>
        <p role="status"><strong>Verified count · {audit.count}</strong> · {audit.missed} missed (!) · {audit.extra} extra (×)</p>
        <p>The verified count goes into your notebook. Your first selection stays scored.</p>
        <button className={s.primary} onClick={() => { setSelected([]); setPhase(done?'estimate':'search'); }}>
          {done?'Estimate population':'Next dive →'}
        </button>
      </> : <>
        <p role="status">Mark every match. <strong>{selected.length} marked</strong></p>
        <button className={s.primary} disabled={!selected.length} onClick={() => {
          setLog([...log,entry]); setPhase('verify');
        }}>Record plot</button>
      </>}
    </>}
    {phase==='estimate' && <>
      <h1 tabIndex={-1} ref={title}>Scale up your sample</h1>
      <Notebook reef={reef} log={log}/>
      <p>Each count covers 1 m². Multiply each habitat’s mean count by its area, then add the three estimates. Keep fractions until the end.</p>
      <label>Estimated total across the reef
        <input placeholder="Whole number" autoComplete="off" inputMode="numeric" value={answer} onChange={e=>setAnswer(e.target.value)}/>
      </label>
      {answer && prediction===null && <p role="alert">Use 0–999 with no decimal point or leading zeros.</p>}
      <h2>Where should the team focus?</h2>
      <p>Choose the habitat with the largest estimated number of target animals. Either leader counts in a tie.</p>
      <div className={s.choices}>{habitats.map((name,i) => <button key={i} aria-pressed={priority===i} onClick={()=>setPriority(i)}>{name}</button>)}</div>
      <button className={s.primary} disabled={prediction===null || priority===null} onClick={()=>setPhase('report')}>Submit survey</button>
    </>}
    {phase==='report' && prediction!==null && priority!==null && <>
      <h1 tabIndex={-1} ref={title}>{assess(reef,log,prediction,priority).won?'Survey passed':'Survey review'}</h1>
      <button className={s.primary} onClick={()=>again([1,1,1])}>Fresh sample</button>
      <Review reef={reef} log={log} prediction={prediction} priority={priority}/>
      <Compare reef={reef} plan={plan} resample={again}/>
    </>}
  </>;
}

export default function Census({ exit }: { exit:()=>void }) {
  const [reef,setReef] = useState<Reef|null>(null);
  const [initial,setInitial] = useState([1,1,1]);
  const [round,setRound] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!reef) {
      title.current?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  },[reef]);
  return <main className={s.shell}>
    <section className={s.panel}>
      {reef ? <Dive key={round} reef={reef} initial={initial} back={()=>setReef(null)} again={next=>{
        setInitial(next);
        setReef(survey(reef.target)); setRound(round+1);
      }}/> : <>
        <header><button onClick={exit}>← Specimen Lab</button><b>Biology · Ecology</b></header>
        <div className={s.banner}><Habitat zone={0}/></div>
        <h1 ref={title} tabIndex={-1}>Reef Census</h1>
        <p>Choose a target species. Plan your dives, identify animals in quadrats and estimate the population across three habitats.</p>
        {species.map((animal,i) => <button key={i} className={s.species} onClick={()=>{ setInitial([1,1,1]); setReef(survey(i)); }}>
          <Animal kind={i}/><b>{animal.name}</b> →
        </button>)}
        <p>Untimed simulation · No card or quest rewards</p>
      </>}
    </section>
  </main>;
}
