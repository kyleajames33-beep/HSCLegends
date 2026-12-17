import { useEffect, useRef, useState } from 'react';
import { arenas, costs, outcome, fireMove, retry, start, type Move, type Shot } from '@/lib/eclipse';
import { FullScreen, Recharge } from '@/components/game-screen';
import Sky, { skies } from './eclipse-sky';
import s from './eclipse.module.css';

const moves = Object.keys(costs) as Move[];
const distress=[
  'The lighthouse is out. Six fishing boats are still at sea.',
  'The city mirrors have gone black. Free the solar towers.',
  'The last heater in the polar shelter is dying.',
];
const cleared=[
  'The beam sweeps across six white sails on their way home.',
  'Sunlight runs down the towers and the city stirs.',
  'The ice on the shelter windows begins to melt.',
];

function Battle({ site, back }: { site:number; back:()=>void }) {
  const [arena,setArena] = useState(arenas[site]);
  const [log,setLog] = useState<{correct:boolean;picked:number}[]>([]);
  const [last,shoot]=useState<Shot>();
  const [bank,setBank]=useState(1);
  const [charging,charge]=useState(false);
  const [index,setIndex]=useState(0);
  const [second,setSecond]=useState(false);
  const [choice,setChoice] = useState<Move|null>(null);
  const [attempt,setAttempt] = useState(0);
  const focus = useRef<HTMLHeadingElement>(null);
  const state = {...(last?.next ?? start(arena)),energy:bank};
  const { hull,core,turn } = state;
  const end = outcome(arena,state);
  const wave = arena.wave[turn];
  const preview = choice ? fireMove(arena,state,choice) : null;
  const descriptions = { Pulse:'Deal 2', Mirror:'Reflect '+wave, Nova:'Deal 6', Hold:'Save energy' };
  const cards=arena.cards.map(q=>({
    stem:q.stem, explanation:q.why, options:q.options.map((_,i)=>q.options[(i+attempt)%q.options.length]),
    correct_index:(q.key+q.options.length-attempt%q.options.length)%q.options.length,
  }));

  useEffect(() => {
    focus.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  },[turn]);

  return <>
    <header><button onClick={back}>← Arenas</button><b>{arena.name}</b><FullScreen/></header>
    <div className={s.stats}>
      <b>Hull {hull}/6</b><b>Energy {bank}/5</b><b>Core {core}/{arena.hp}</b>
    </div>
    <Sky key={turn} site={site} last={last} preview={choice}/>
    {!end && <div className={s.timeline}>
      <span>Wave {turn+1}/{arena.wave.length}<br/><b>Incoming {wave}</b></span>
      {arena.wave.map((value,i) => <span key={i} role="img" aria-label={`Wave ${i+1}, ${value} damage`}
        aria-current={i===turn ? 'step' : undefined}>{i<turn ? '✓' : value}</span>)}
    </div>}
    <h1 tabIndex={-1} ref={focus}>{end || (last ? last.move+' · Dealt '+last.damage+' · Took '+last.hit : distress[site])}</h1>
    {end ? <>
      <p>{log.filter(t => t.correct).length}/{log.length} correct · {hull} hull left</p>
      <p>{!core ? cleared[site] : hull ? 'Save energy on quiet waves for a Nova.' : 'Mirror a heavy wave to block and return all its damage.'}</p>
      <div className={s.grid}>
        <button onClick={()=>{setArena(retry(arena,log)); setLog([]); setIndex(0); shoot(undefined); setBank(1); setAttempt(attempt+1);}}>Retry arena</button>
        <button className={s.gold} onClick={back}>Choose arena</button>
      </div>
      <p>Retries put missed and unseen questions first.</p>
      <h2>Battle review</h2>
      {log.map((entry,i) => {
        const q = cards[i];
        return <article key={i}>
          <b>{i+1} · {entry.correct ? 'Correct' : 'Incorrect'}</b>
          <p>{q.stem}</p>
          {!entry.correct && <p>Your answer · {q.options[entry.picked]}</p>}
          <strong>{q.options[q.correct_index]}</strong>
          <p>{q.explanation}</p>
        </article>;
      })}
    </> : <>
      <div className={s.grid}>
        {moves.map(move => <button key={move} disabled={!fireMove(arena,state,move)}
          aria-pressed={choice===move} onClick={() => setChoice(move)}>
          {move} · {costs[move]}<small>{descriptions[move]}</small>
        </button>)}
      </div>
      <p role="status">{preview ? `After move · Hull ${preview.next.hull} · Energy ${preview.next.energy} · Core ${preview.next.core}` : 'Choose a move. The number is its energy cost.'}</p>
      <div className={s.grid}>
        <button disabled={index>=cards.length||bank>=5} onClick={()=>{setSecond(false); charge(true);}}>Recharge · {cards.length-index} left</button>
        <button className={s.gold} disabled={!preview} onClick={()=>{
          if (!preview) return;
          shoot(preview); setBank(preview.next.energy); setChoice(null);
        }}>{preview ? 'Use '+preview.move : 'Confirm move'}</button>
      </div>
      {charging && <Recharge key={index} cards={cards} index={index} title={arena.topic}
        second={second} last={second||index===cards.length-1||bank===5} gain={Math.min(2,5-bank)}
        onAnswer={(correct,picked)=>{
          setLog([...log,{correct,picked}]);
          if (correct) setBank(Math.min(5,bank+2));
        }}
        onClose={(answered,more)=>{
          if (answered) setIndex(index+1);
          setSecond(more); charge(more);
        }}/>}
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
        <header><button onClick={exit}>← Campaign</button><b>Biology · Solo</b><FullScreen/></header>
        <Sky site={1}/>
        <h1 ref={title} tabIndex={-1}>Eclipse Siege</h1>
        <p>A guardian is draining the light from three settlements. Break its core within six waves. Start with one Pulse. Recharge with six Biology questions, up to two at a time.</p>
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
