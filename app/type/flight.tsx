'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, Delete, Orbit as OrbitIcon, Star } from 'lucide-react';
import { accepts, balance, diagnosis, launch, missions, plan, stats, subscript, transmit, type Flight, type Ion } from '@/lib/ion-drive';
import { missionCover, Orbit } from './orbit';

const primary = 'rounded-xl min-h-12 bg-teal-200 text-slate-950 font-bold px-3 shadow-[0_3px_0_#26847d] enabled:active:translate-y-0.5 disabled:opacity-50';
const secondary = 'rounded-xl min-h-11 border border-white/30 font-bold px-2 hover:bg-white/10 enabled:active:translate-y-0.5';
const caption = 'text-xs font-bold uppercase tracking-wider text-teal-200';

function symbol(ion: Ion) {
  const sign = ion.charge > 0 ? '+' : '−';
  const magnitude = Math.abs(ion.charge);
  return <span role="img" aria-label={ion.name + ' charge ' + ion.charge}>{subscript(ion.symbol)}<sup>{magnitude===1?'':magnitude}{sign}</sup></span>;
}

function Explanation({ metal, ion, typed }: { metal: Ion; ion: Ion; typed: string }) {
  const { cations, anions, points, group, formula } = balance(metal,ion);
  const note = diagnosis(typed,formula);
  return <div className="space-y-1">
    {note && <p className="text-orange-200">{note}</p>}
    <p className="text-lg font-bold text-teal-200">{subscript(formula)} · {metal.name} {ion.name}</p>
    <p>{cations} × {symbol(metal)} gives +{points}. {anions} × {symbol(ion)} gives −{points}.</p>
    <p>{group ? `Enclose ${subscript(ion.symbol)} in brackets because the entire group occurs ${anions} times.` : 'Use the smallest whole-number ratio and leave out counts of one.'}</p>
  </div>;
}

function FormulaPad({ metal, ion, onSend }: { metal: Ion; ion: Ion; onSend: (input: string) => void }) {
  const [input, setInput] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const pendingCaret = useRef<number | null>(null);
  // Restore the insertion point during the commit. Waiting for another frame
  // can overwrite a newer selection made with a keyboard or a second tap.
  useLayoutEffect(() => {
    const cursor = pendingCaret.current;
    if (cursor !== null) field.current?.setSelectionRange(cursor,cursor);
    pendingCaret.current = null;
  }, [input]);
  const keys = [metal.symbol, ion.symbol, '2', '3', '(', ')', 'Clear', 'Delete'];
  function edit(key: string) {
    const el = field.current;
    if (!el) return;
    const start = el.selectionStart ?? input.length;
    const end = el.selectionEnd ?? start;
    const insert = key === 'Delete' ? '' : key;
    const offset = key === 'Delete' && start===end ? Math.max(0,start-1) : start;
    const next = key === 'Clear' ? '' : input.slice(0,offset) + insert + input.slice(end);
    if (next.length > 36) return;
    const cursor = key === 'Clear' ? 0 : offset + insert.length;
    if (next === input) {
      el.setSelectionRange(cursor,cursor);
      return;
    }
    pendingCaret.current = cursor;
    setInput(next);
  }
  return <form className="space-y-2" onSubmit={e => {
    e.preventDefault();
    if (input.trim()) onSend(input);
  }}>
    <div className="flex gap-2">
      <input ref={field} aria-label="Chemical formula" placeholder="Formula" autoComplete="off" autoCapitalize="none"
        autoCorrect="off" spellCheck={false} enterKeyHint="send" maxLength={36} value={input}
        onChange={e=>setInput(e.target.value)}
        className="rounded-xl bg-white px-3 text-xl font-semibold text-slate-950 min-w-0 flex-1"/>
      <button className={primary} disabled={!input.trim()}>Send</button>
    </div>
    <div className="grid grid-cols-4 gap-1.5">
      {keys.map(key => <button key={key} type="button" aria-label={key} className={`${secondary} ${key===metal.symbol || key===ion.symbol ? 'bg-teal-300/15 text-teal-100' : 'bg-white/5'}`}
        onClick={()=>edit(key)}>{key==='Delete'?<Delete aria-hidden size={20} className="mx-auto"/>:key.length===1?<span className="text-xl">{key}</span>:subscript(key)}</button>)}
    </div>
  </form>;
}

function Report({ run, restart, change }: { run: Flight; restart: () => void; change: () => void }) {
  const { score, correct, stars, potential } = stats(run);
  const { metals } = missions[run.mission];
  const best = plan(metals,run.queue,metals.map(()=>2));
  const review = run.log.flatMap((e,i)=>e.correct && !e.helped ? [] : [i]);
  const [drill, setDrill] = useState<number | null>(null);
  const [attempt, setAttempt] = useState<string | null>(null);
  const [recovered, setRecovered] = useState(0);
  const retryHeading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (drill!==null) {
      window.scrollTo(0,0);
      retryHeading.current?.focus({ preventScroll:true });
    }
  }, [drill]);
  if (drill!==null && drill < review.length) {
    const i = review[drill];
    const ion = run.queue[i];
    const metal = metals[run.log[i].metal];
    const right = accepts(attempt ?? '',balance(metal,ion).formula);
    return <>
      <p className={caption}>Practice {drill+1}/{review.length} · Score locked</p>
      <h2 tabIndex={-1} ref={retryHeading} className="font-bold text-xl outline-none">Write the formula for {metal.name} {ion.name}</h2>
      {attempt===null ? <FormulaPad metal={metal} ion={ion} onSend={answer=>{
        setAttempt(answer);
        if (accepts(answer,balance(metal,ion).formula)) setRecovered(recovered+1);
      }}/> : <>
        <div role="status" className="text-sm space-y-2 break-words">
          <p>{right?'Correct':'Check your formula'} · You wrote {attempt}</p>
          <Explanation metal={metal} ion={ion} typed={attempt}/>
        </div>
        <button className={primary} onClick={()=>{ setAttempt(null); setDrill(drill+1); }}>{drill+1===review.length?'Back to report':'Next formula'}</button>
      </>}
    </>;
  }
  return <>
    <h2 tabIndex={-1} ref={retryHeading} className="flex gap-2 items-center flex-wrap text-2xl font-bold outline-none">Mission report
      <span className="sr-only">{stars} of 3 stars</span>
      {[1,2,3].map(n=><Star key={n} aria-hidden size={21} color="#ffcc73" fill={n<=stars?'#ffcc73':'none'}/>)}
    </h2>
    <div className="bg-white/10 p-3 rounded-xl space-y-1 text-sm">
      <p className="font-bold text-lg">{correct}/6 correct · {score}/{run.target} power</p>
      <p>{potential-score} lost to misses or hints · {run.target-potential} lost to ion choices</p>
      {drill!==null && <p role="status" className="text-teal-200">{recovered}/{review.length} correct on retry. Original score preserved.</p>}
    </div>
    {review.length>0 && <button className={primary} onClick={()=>{setDrill(0); setRecovered(0);}}>Retry missed or assisted ({review.length})</button>}
    <div className="grid grid-cols-2 gap-2">
      <button className={secondary} onClick={restart}>Fly again</button>
      <button className={secondary} onClick={change}>Missions</button>
    </div>
    <h3 className={caption}>Your flight · One optimal route</h3>
    {run.log.map((entry,i)=>{
      const ion = run.queue[i];
      const metal = metals[entry.metal];
      const optimal = balance(metals[best.path[i]],ion);
      return <details className="bg-white/10 px-3 rounded-xl text-sm pb-1" key={i}>
        <summary className="py-3 cursor-pointer font-bold">{i+1}. {entry.correct ? entry.helped?'Hint':'Correct' : 'Miss'} +{entry.earned} · Best route uses {subscript(optimal.formula)} +{optimal.points}</summary>
        <p className="break-words">You wrote {entry.typed || 'no answer'}.</p>
        <Explanation metal={metal} ion={ion} typed={entry.typed}/>
      </details>;
    })}
  </>;
}

export default function IonDrive({ exit }: { exit: () => void }) {
  const [run, setRun] = useState<Flight | null>(null);
  const [metal, setMetal] = useState<number | null>(null);
  const [helped, setHelped] = useState(false);
  const [feedback, setFeedback] = useState(false);
  const panel = useRef<HTMLDivElement>(null);
  const index = (run?.log.length ?? 0) - Number(feedback);
  const ion = run?.queue[index];
  const config = missions[run?.mission ?? 0];
  const selected = metal===null ? null : config.metals[metal];
  const product = selected && ion ? balance(selected,ion) : null;
  const entry = run?.log[index];
  const { score,correct } = run ? stats(run) : {score:0,correct:0};

  useEffect(() => {
    panel.current?.focus({ preventScroll:true });
    window.scrollTo(0,0);
  }, [run?.mission, index, feedback]);

  function next() {
    setMetal(null);
    setHelped(false);
    setFeedback(false);
  }

  return <main className="flex-1 bg-linear-to-b from-[#061027] via-[#122945] to-[#0a1530] text-white">
    <div tabIndex={-1} ref={panel} className="mx-auto flex flex-col gap-3 max-[360px]:gap-2 px-3 pb-10 max-w-lg outline-none">
      <header className="flex items-center justify-between">
        <h1 className="flex items-center gap-2 text-lg font-bold"><OrbitIcon aria-hidden size={20}/> Ion Drive</h1>
        <button className="min-h-11 px-2 underline text-sm" onClick={exit}>Exit to Type it</button>
      </header>
      <Orbit mission={run?.mission} progress={run?.log.length} filled={correct}
        state={!entry?'idle':entry.correct?'right':'wrong'} compact={!!ion}/>
      {!run ? <>
        <h2 className="font-bold text-2xl">Choose a mission</h2>
        <p className="text-sm text-slate-100">Six formulas. Two uses per metal. Match each incoming ion with a metal and type the neutral formula. Larger balanced charges earn more power.</p>
        {missions.map((m,i)=><button key={m.name} style={{background:missionCover(i)}} onClick={()=>setRun(launch(i))}
          className="flex items-center justify-between rounded-2xl bg-white/10 border border-white/20 text-left p-3 hover:bg-white/15">
          <span><b className="block text-lg text-teal-200">{m.name}</b><span className="text-sm">{m.description}</span></span>
          <ArrowRight size={19} aria-hidden className="shrink-0"/>
        </button>)}
        <p className="text-sm text-slate-200">Earn a star for four correct, another for six and a third for maximum power. Hints cost one power on a correct answer.</p>
        <p className="text-sm text-teal-200">Untimed practice · No account or Sparks</p>
      </> : !ion ? <Report run={run} restart={()=>setRun(launch(run.mission))} change={()=>setRun(null)}/> : <>
        <div className="flex justify-between font-bold text-sm">
          <span>{config.name} · {index+1}/6</span><span className="text-teal-200">{score}/{run.target} power</span>
        </div>
        {feedback && selected && product && entry ? <>
          <div role="status" className="text-sm rounded-2xl bg-white/10 p-3 space-y-2">
            <h2 className={`text-xl font-bold ${entry.correct?'text-teal-200':'text-orange-200'}`}>{entry.correct?'Balanced':'Signal missed'} · +{entry.earned} power</h2>
            <p className="break-words">You wrote {entry.typed || 'no answer'}{helped?' · Hint used':''}</p>
            <Explanation metal={selected} ion={ion} typed={entry.typed}/>
          </div>
          <p className="text-sm text-slate-200">Balancing +{product.points} with −{product.points} is worth {product.points} power{helped?' before the hint cost':''}.</p>
          <button className={primary} onClick={next}>{index===5?'Mission report':'Next ion →'}</button>
        </> : <>
          <div className="grid grid-cols-6 gap-1" role="group" aria-label="Ion sequence">
            {run.queue.map((item,i)=><span key={i} className={`rounded-lg py-2 text-center font-bold text-sm ${i===index?'bg-amber-200 text-slate-950':'bg-white/10'}`}>
              {i<index ? run.log[i].correct?'✓':'×' : symbol(item)}
            </span>)}
          </div>
          <h2 className="text-lg font-bold">{selected ? `Formula for ${selected.name} ${ion.name}` : `Choose a metal for ${ion.name}`}</h2>
          <div className="grid grid-cols-3 gap-2">
            {config.metals.map((m,i)=><button key={m.symbol} disabled={!run.stock[i]} aria-pressed={metal===i}
              className={`rounded-xl border py-1.5 font-bold disabled:opacity-50 ${metal===i?'bg-teal-200 text-slate-950 border-teal-200':'bg-white/5 border-white/25'}`}
              onClick={()=>setMetal(i)}>
              {symbol(m)} · ×{run.stock[i]}
              <span className="block text-sm">{run.stock[i] ? '+'+(balance(m,ion).points-Number(helped))+' power' : 'Used up'}</span>
            </button>)}
          </div>
          {selected && metal!==null && product ? <>
            <FormulaPad key={metal} metal={selected} ion={ion} onSend={value=>{
              setRun(transmit(run,index,metal,value,helped));
              setFeedback(true);
            }}/>
            <div className="flex items-center gap-2 justify-between text-sm">
              {helped ? <p role="status">Ratio · {product.cations} × {symbol(selected)} and {product.anions} × {symbol(ion)} (−1)</p> :
                <button className="underline min-h-11" onClick={()=>setHelped(true)}>Ratio hint (−1)</button>}
              <button className="underline min-h-11 shrink-0" onClick={()=>{setRun(transmit(run,index,metal,'',helped));setFeedback(true);}}>Skip · 0</button>
            </div>
          </> : <div className="rounded-xl bg-white/10 p-3 space-y-2 text-sm">
            <p>The highlighted ion is next. Save metals for high-scoring pairs ahead. Each send or skip spends one use.</p>
            <p>Type or tap the keys. Use ordinary digits for subscripts and match capital letters exactly.</p>
          </div>}
        </>}
      </>}
    </div>
  </main>;
}
