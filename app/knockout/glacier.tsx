'use client';

import { useEffect, useReducer, useRef, useState } from 'react';
import { begin, dose, label, left, measure, missions, mix, mmol, names, plan, reserveHint, unchanged, type Run } from '@/lib/glacier';
import GlacierScene, { bases } from './glacier-scene';
import css from './glacier.module.css';

function Working({ pours }: { pours: number[] }) {
  const total = measure(pours);
  const ml = pours.length * dose;
  const exact = (total * 100) % ml === 0;
  return <p className={css.math}>
    {pours.map(i => mmol[i]).join(' + ')} = {total} mmol<br/>
    {total} mmol ÷ {ml} mL {exact ? '=' : '≈'} {(total/ml).toFixed(exact ? 2 : 4)} M
  </p>;
}

function Report({ run }: { run: Run }) {
  const won = run.phase === 'won';
  const recipes = won ? run.sealed :
    [...run.sealed, ...(plan(run.stock, run.mission.targets.slice(run.sealed.length)) ?? [])];
  return <>
    <h2 className={css.head}>{won ? 'All samples sealed' : 'Knocked out'}</h2>
    <p className={css.copy}>{run.checks} tests · {run.misses} concentration misses · Practice only</p>
    {!won && <div className={css.box}>
      Last test · Target {label(run.mission.targets[run.sealed.length])}
      <Working pours={run.pours}/>
    </div>}
    <h3 className={css.head}>{won ? 'Your recipes' : 'One way to finish'}</h3>
    {recipes.map((recipe, i) => <details className={css.box} key={i}>
      <summary>{i+1}. {label(run.mission.targets[i])} · {i<run.sealed.length ? 'Sealed' : 'Solution'}</summary>
      <p>50 mL each · {recipe.map(n => names[n]).join(' · ')}</p>
      <Working pours={recipe}/>
    </details>)}
  </>;
}

function Bench({ site, leave }: { site: number; leave: () => void }) {
  const [run, dispatch] = useReducer(mix, missions[site], begin);
  const { phase, pours, mission, sealed, stock, misses } = run;
  const top = useRef<HTMLHeadingElement>(null);
  const status = useRef<HTMLDivElement>(null);
  const end = phase === 'won' || phase === 'out';
  const batch = sealed.length - Number(phase === 'sealed');
  const goal = mission.targets[batch];
  const remaining = phase === 'sealed' ? stock : left(stock, pours);
  const full = !end && pours.length * dose === goal.ml;
  const repeated = unchanged(run);
  const editing = phase === 'mix';

  useEffect(() => {
    if (phase === 'mix' || phase === 'out' || phase === 'won') {
      top.current?.focus({preventScroll:true});
      window.scrollTo(0,0);
    } else {
      status.current?.focus({preventScroll:true});
      status.current?.scrollIntoView({block:'nearest'});
    }
  }, [phase]);

  return <>
    <div className={css.line}>
      <button className={css.link} onClick={leave}>← Missions</button>
      <span>{sealed.length}/3 sealed · {misses === 1 ? '1 life' : (2-misses) + ' lives'}</span>
    </div>
    <GlacierScene site={site} run={run}/>
    <h1 className={css.title} tabIndex={-1} ref={top}>
      {end ? mission.name + ' report' : `Sample ${batch+1} · ${label(goal)}`}
    </h1>
    {end ? <>
      <Report run={run}/>
      <button className={css.primary} onClick={leave}>Choose mission</button>
    </> : <>
      <p className={css.copy}>{mission.targets.slice(batch+1).length ?
        'Then ' + mission.targets.slice(batch+1).map(label).join(' → ') : 'Last sample · Use the remaining stock'}</p>
      {editing ? <>
        <div className={css.line}><h2 className={css.head}>Add 50 mL</h2><span>Shared stock</span></div>
        <div className={css.grid}>
          {names.map((name,i) => <button key={name} disabled={full || !remaining[i]}
            onClick={() => dispatch({type:'pour', source:i})}>
            <b>{name}</b><span>{remaining[i]} left</span>
          </button>)}
        </div>
        <div className={css.box}>
          <div aria-live="polite" aria-atomic="true">
            <b>{pours.length*dose} / {goal.ml} mL</b>
            <p>{pours.length ? '50 mL each · ' + pours.map(i => names[i]).join(' · ') : 'Select a stock to begin.'}</p>
          </div>
          <div className={css.row}>
            <button disabled={!pours.length} onClick={() => dispatch({type:'undo'})}>Undo last</button>
            <button disabled={!pours.length} onClick={() => dispatch({type:'clear'})}>Clear</button>
          </div>
        </div>
        <button className={css.primary} disabled={!full || repeated} onClick={() => dispatch({type:'test'})}>
          {repeated ? 'Change the mix to retest' : full ? 'Test concentration' : `Add ${goal.ml - pours.length*dose} mL to test`}
        </button>
        <details className={css.box}>
          <summary>Calculation help</summary>
          <p>M means mol/L, equivalent to mmol/mL. Multiply each concentration by 50 mL to find the mmol added. Add those amounts and divide by the combined volume in mL.</p>
          <p>For example, 50 mL of 0.20 M NaCl and 50 mL of water give 10 mmol ÷ 100 mL = 0.10 M.</p>
        </details>
      </> : <div ref={status} tabIndex={-1} className={css.box}>
        <h2 className={css.head}>{phase === 'miss' ? (measure(pours) < goal.amount ? 'Too dilute · One life left' : 'Too concentrated · One life left')
          : phase === 'reserve' ? 'Correct concentration · Stock conflict' : 'Sample sealed'}</h2>
        <p>50 mL each · {pours.map(n => names[n]).join(' · ')}</p>
        <Working pours={pours}/>
        <p>{phase === 'reserve' ? 'This recipe blocks a later sample. ' + reserveHint(run) + ' No life lost.'
          : phase === 'miss' ? 'Adjust the recipe before testing again. Another miss ends the expedition.'
          : 'These portions are now spent. The rest travel with you.'}</p>
        <button className={css.primary} onClick={() => dispatch({type:'next'})}>{phase === 'sealed' ? 'Next sample' : 'Edit recipe'}</button>
      </div>}
    </>}
  </>;
}

export default function Glacier({ exit }: { exit: () => void }) {
  const [site, setSite] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (site === null) {
      heading.current?.focus({preventScroll:true});
      window.scrollTo(0,0);
    }
  }, [site]);
  return <section className={css.lab}>
    {site !== null ? <Bench site={site} leave={() => setSite(null)}/> : <>
      <button className={css.link} onClick={exit}>← Knockout</button>
      <GlacierScene site={0} run={begin(missions[0])}/>
      <h1 className={css.title} tabIndex={-1} ref={heading}>Glacier Lab</h1>
      <p className={css.copy}>Prepare three NaCl solutions from one supply. Each pour adds 50 mL. Assume volumes add. Save enough stock for all three targets.</p>
      <p className={css.copy}>Edit freely before testing. Two wrong concentrations knock you out. A correct mix that blocks a later sample can be changed for free.</p>
      {missions.map((mission,i) => <button key={mission.name} className={css.mission}
        style={{backgroundImage:`linear-gradient(90deg,#0c1d37f5,#0c1d37b0 40%,#0c1d37e6),url(/art/alpine/${bases[i]}.webp)`,backgroundSize:'cover',backgroundPosition:'center'}} onClick={() => setSite(i)}>
        <b>{i+1} · {mission.name} →</b>
        <span>{mission.targets.map(t => t.ml+' mL').join(' / ')}</span>
      </button>)}
      <p className={css.copy}>Untimed practice · No XP or league points</p>
    </>}
  </section>;
}
