import { useEffect, useRef, useState } from 'react';
import { arenas, costs, outcome, resolve, retry, start, type Move, type Turn } from '@/lib/eclipse';
import Sky, { skies } from './eclipse-sky';
import s from './eclipse.module.css';

const moves = Object.keys(costs) as Move[];

function Battle({ site, back }: { site:number; back:()=>void }) {
  const [arena,setArena] = useState(arenas[site]);
  const [log,setLog] = useState<Turn[]>([]);
  const [pick,setPick] = useState<number|null>(null);
  const [choice,setChoice] = useState<Move|null>(null);
  const [attempt,setAttempt] = useState(0);
  const focus = useRef<HTMLHeadingElement>(null);
  const last = log.at(-1);
  const state = last?.next ?? start(arena);
  const { hull,core,energy,turn } = state;
  const end = outcome(arena,state);
  const card = arena.cards[turn];
  const wave = arena.wave[turn];
  const preview = pick !== null && choice ? resolve(arena,state,pick,choice) : null;
  const descriptions = { Pulse:'Deal 2', Mirror:'Reflect '+wave, Nova:'Deal 6', Hold:'Save energy' };
  const available = pick === null ? energy : resolve(arena,state,pick,'Hold')!.available;
  const heading = end ?? (pick === null ? card.stem : pick === card.key ? 'Correct' : 'Incorrect');

  useEffect(() => {
    focus.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[turn,pick]);

  function commit() {
    if (!preview) return;
    setLog([...log,preview]);
    setPick(null);
    setChoice(null);
  }

  return <>
    <header><button onClick={back}>← Arenas</button><b>{arena.name}</b></header>
    <div className={s.stats}>
      <b>Hull {hull}/6</b><b>Energy {available}/5</b><b>Core {core}/{arena.hp}</b>
    </div>
    <Sky key={turn} site={site} last={last} preview={choice}/>
    {!end && <div className={s.timeline}>
      <span>Wave {turn+1}/{arena.wave.length}<br/><b>Incoming {wave}</b></span>
      {arena.wave.map((value,i) => <span key={i} role="img" aria-label={`Wave ${i+1}, ${value} damage`}
        aria-current={i===turn ? 'step' : undefined}>{i<turn ? '✓' : value}</span>)}
    </div>}
    {last && pick===null && <p className={s.receipt} role="status">{last.move} · Dealt {last.damage} · Took {last.hit} · Saved {energy} energy</p>}
    <h1 tabIndex={-1} ref={focus}>{heading}</h1>
    {end ? <>
      <p>{log.filter(t => t.correct).length}/{log.length} correct on first try · {hull} hull left</p>
      {core>0 && <p>{hull ? 'Save energy on quiet waves for a Nova.' : 'Mirror a heavy wave to block and return all its damage.'}</p>}
      <div className={s.grid}>
        <button onClick={() => {setArena(retry(arena,log)); setLog([]); setAttempt(attempt+1);}}>Retry arena</button>
        <button className={s.gold} onClick={back}>Choose arena</button>
      </div>
      <p>Retries put missed and unseen questions first.</p>
      <h2>Battle review</h2>
      {log.map((entry,i) => {
        const q = arena.cards[i];
        return <article key={i}>
          <b>{i+1} · {entry.correct ? 'Correct' : 'Incorrect'} · {entry.move}</b>
          <p>{q.stem}</p>
          {!entry.correct && <p>Your answer · {q.options[entry.picked]}</p>}
          <strong>{q.options[q.key]}</strong>
          <p>{q.why}</p>
        </article>;
      })}
    </> : pick === null ? <>
      {card.options.map((_,i) => {
        const index = (i+attempt)%card.options.length;
        return <button className={s.option} key={index} onClick={() => setPick(index)}>
          <b>{String.fromCharCode(65+i)}</b> {card.options[index]}
        </button>;
      })}
      <p>Correct answers add 2 energy, up to 5. You move first. Bring the core to zero in six waves.</p>
    </> : <>
      <p>{pick!==card.key && <>You chose {card.options[pick]}<br/></>}<strong>Answer · {card.options[card.key]}</strong> · +{available-energy} energy</p>
      <p>{card.why}</p>
      <div className={s.grid}>
        {moves.map(move => <button key={move} disabled={!resolve(arena,state,pick,move)}
          aria-pressed={choice===move} onClick={() => setChoice(move)}>
          {move} · {costs[move]}<small>{descriptions[move]}</small>
        </button>)}
      </div>
      <p role="status">{preview ? `After move · Hull ${preview.next.hull} · Energy ${preview.next.energy} · Core ${preview.next.core}` : 'Choose a move. The number is its energy cost.'}</p>
      <button className={s.gold} disabled={!preview} onClick={commit}>
        {preview ? `Use ${preview.move}${outcome(arena,preview.next) ? ' · ' + outcome(arena,preview.next) : ''}` : 'Confirm move'}
      </button>
    </>}
  </>;
}

export default function Eclipse({ exit }: { exit:()=>void }) {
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
        <header><button onClick={exit}>← Campaign</button><b>Biology · Solo</b></header>
        <Sky site={1}/>
        <h1 ref={title} tabIndex={-1}>Eclipse Siege</h1>
        <p>Break the guardian’s core before the sixth wave ends. Each correct answer adds 2 energy. Spend it now or save up to 5.</p>
        <p>Each wave costs its number in hull points. You move first. Mirror turns the wave back on the guardian. A finishing blow cancels its reply.</p>
        {arenas.map((a,i) => <button key={a.name} className={`${s.option} ${s.site}`} onClick={() => setSite(i)}>
          <span aria-hidden className={s.view} style={{backgroundImage: `url(/art/campaign/${skies[i]}.webp)`}}/>
          <b>0{i+1}</b><span>{a.name}<small>{a.topic} · {a.hp} core</small></span>
        </button>)}
        <p>Untimed practice · No rewards or campaign unlocks</p>
      </> : <Battle site={site} back={() => setSite(null)}/>}
    </section>
  </main>;
}
