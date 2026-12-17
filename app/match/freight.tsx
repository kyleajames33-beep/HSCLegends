'use client';

import { useEffect, useRef, useState } from 'react';
import { ArrowRight, Lightbulb, Star, TrainFront } from 'lucide-react';
import { createRun, dispatch, lines, position, stops, totals, type Run } from '@/lib/match-freight';
import { lineCover, Railway } from './railway';

const action = 'rounded-xl bg-amber-200 text-[#17263b] font-display font-bold py-3 px-4 shadow-[0_3px_0_#b87946] active:translate-y-0.5';
const caption = 'font-bold text-xs uppercase tracking-widest text-amber-200';

export default function Freight({ exit }: { exit: () => void }) {
  const [run, setRun] = useState<Run | null>(null);
  const [selected, select] = useState<number | null>(null);
  const [arrived, setArrived] = useState(false);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    panel.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [run?.line, arrived]);

  function start(line: number) {
    setRun(createRun(line));
    setArrived(false);
    select(null);
  }

  const last = run?.log.at(-1);
  const job = run && last ? run.jobs[last.job] : null;
  const pickup = job?.from ?? run?.path[0] ?? 0;
  const previous = run && run.log.length > 1 ? run.jobs[run.log[run.log.length-2].job].to : run?.path[0] ?? 0;
  const at = run ? position(run) : 1;
  const misses = run && selected !== null ? run.misses[selected] : [];
  const stats = run && totals(run);
  const unit = run ? lines[run.line].unit : '';
  const active = run && selected !== null ? run.jobs[selected] : null;
  const empty = active ? Math.abs(at-active.from) : 0;
  const assisted = run && selected !== null && run.hints.includes(selected);

  return <main className="flex-1 bg-linear-to-b from-[#101f32] to-[#233b4a] text-white">
    <div ref={panel} tabIndex={-1} className="mx-auto max-w-xl px-3 pb-8 outline-none space-y-3 max-[360px]:space-y-1.5">
      <header className="flex items-center justify-between sm:pt-2">
        <h1 className="text-lg font-bold flex items-center gap-2"><TrainFront size={21} aria-hidden/> {run ? lines[run.line].name + ' line' : 'Freight run'}</h1>
        <button className="text-sm underline min-h-11 px-2" onClick={exit}>Exit to Match</button>
      </header>
      <Railway at={at} previous={previous} pickup={pickup} step={run?.log.length} error={!!misses.length && !arrived} line={run?.line} preview={arrived ? null : active}/>
      {!run && <>
        <h2 className="text-2xl font-black">Pick a physics line</h2>
        <p className="text-sm text-slate-200">Match five loads to their answers. The train goes to the pickup first, then delivers. Plan the order so your next load starts where you finish.</p>
        <div className="space-y-2">
          {lines.map((line,i) => <button key={line.name} style={{background:lineCover(i)}} className="w-full text-left flex items-center gap-3 p-3 rounded-2xl bg-white/10 border border-white/20 hover:bg-white/15" onClick={() => start(i)}>
            <span className="w-12 h-12 grid place-items-center rounded-xl bg-amber-200 text-slate-900 font-black">{line.unit}</span>
            <span className="flex-1"><b className="block text-lg">{line.name}</b><span className="text-sm text-slate-200">{line.description}</span></span>
            <ArrowRight size={18} aria-hidden/>
          </button>)}
        </div>
        <p className="text-sm text-slate-200">Earn one star each for finishing, avoiding empty travel and getting all five right first try without hints.</p>
        <p className="text-sm text-teal-200">Untimed practice · No Sparks or account required</p>
      </>}
      {run && stats && <>
        <div className="flex flex-wrap justify-between text-sm font-bold text-teal-100">
          <span>At {stops[at]}</span><span>{run.log.length}/5 delivered</span><span>{stats.empty} empty stops</span>
        </div>
        {arrived && job && last ? <>
          <div role="status" className="rounded-2xl border border-teal-200/30 bg-teal-200/10 p-4">
            <p className={caption}>{last.empty ? `Ran empty for ${last.empty} stop${last.empty===1?'':'s'}` : 'Direct pickup'}</p>
            <h2 className="text-xl font-bold mt-1">Delivered {stops[job.from]} → {stops[job.to]}</h2>
            <p className="mt-2 text-sm text-teal-50">{job.prompt}</p>
            <p className="text-xl font-bold text-teal-200 mt-1">{job.working}</p>
            <p className="text-sm mt-1">{job.hint}</p>
          </div>
          {!stats.done ? <button className={`${action} w-full`} onClick={() => { select(null); setArrived(false); }}>Next load →</button> : <>
            <section>
              <h2 className="text-2xl font-bold flex flex-wrap items-center gap-2">Line complete
                <span className="sr-only">{stats.stars} of 3 stars</span>
                {[1,2,3].map(n => <Star key={n} aria-hidden size={20} className="text-amber-200" fill={stats.stars>=n?'currentColor':'none'}/>)}
              </h2>
              <p className="text-sm mt-2">{stats.clean}/5 first try without help · {stats.empty ? 'Try this direct route' : 'No empty travel'}</p>
              <p className="mt-1 font-bold text-teal-200">{run.path.map(i=>stops[i]).join(' → ')}</p>
            </section>
            <div className="grid grid-cols-2 gap-3">
              <button className={action} onClick={() => start(run.line)}>New route</button>
              <button className="rounded-xl border border-white/40 font-bold" onClick={()=>{ setRun(null); select(null); setArrived(false); }}>Change line</button>
            </div>
            <h3 className={caption}>Delivery log</h3>
            {run.log.map(({job:i,empty:cost})=>{
              const item = run.jobs[i];
              return <details key={i} className="rounded-xl bg-white/10 px-3 py-2 text-sm">
                <summary className="cursor-pointer font-bold py-2">{stops[item.from]} → {stops[item.to]} · {cost} empty · {run.misses[i].length || run.hints.includes(i) ? 'Review' : 'First try'}</summary>
                <p>{item.prompt}</p>
                {!!run.misses[i].length && <p className="text-orange-200">Tried {run.misses[i].join(', ')} {unit}</p>}
                <p className="text-teal-200">{item.working}</p>
                <p>{item.hint}</p>
              </details>;
            })}
          </>}
        </> : <>
          <h2 className={caption}>1 · Choose a pickup → delivery</h2>
          <div className="grid grid-cols-5 gap-1.5">
            {run.jobs.map(({from,to},i) => {
              const locked = run.log.some(entry => entry.job === i);
              return <button key={i} disabled={locked} aria-pressed={selected===i}
                aria-label={`${stops[from]} to ${stops[to]}${locked?', delivered':''}`}
                className={`min-h-11 rounded-xl font-bold text-sm border sm:text-base ${selected===i ? 'bg-amber-200 text-slate-900 border-amber-200' : from===at ? 'bg-teal-300/15 border-teal-300' : 'border-white/25 bg-white/10'} disabled:opacity-50`}
                onClick={()=>select(i)}>{locked ? '✓' : stops[from]+'→'+stops[to]}</button>;
            })}
          </div>
          {active && selected !== null ? <>
            <div aria-live="polite" aria-atomic="true" className="bg-white/10 p-3 max-[360px]:p-2 rounded-2xl">
              <p className="text-sm text-amber-200 font-bold">{empty ? `Pickup costs ${empty} empty stop${empty===1?'':'s'}` : 'Direct pickup'} · Arrive at {stops[active.to]}</p>
              <h3 className="mt-1 font-bold max-[360px]:text-sm">{active.prompt}</h3>
            </div>
            <div className="flex justify-between items-center min-h-11">
              <h2 className={caption}>2 · Match in <span className="normal-case">{unit}</span></h2>
              {!assisted && <button className="flex gap-1 items-center min-h-11 px-2 text-sm underline" onClick={()=>setRun(dispatch(run,selected,'hint'))}>
                <Lightbulb size={16} aria-hidden/>Hint
              </button>}
            </div>
            <div className="grid grid-cols-4 gap-2 max-[360px]:gap-1.5">
              {run.options.map(n => <button key={n} aria-label={`${n} ${unit}`} disabled={misses.includes(n)}
                className="rounded-xl text-lg font-bold min-h-11 bg-[#f6eee2] text-[#15263c] border-b-4 border-[#c4aa91] active:translate-y-0.5 disabled:bg-orange-200 disabled:line-through"
                onClick={() => {
                  const next = dispatch(run,selected,n);
                  setRun(next);
                  if (next.log.length > run.log.length) setArrived(true);
                }}>{n}</button>)}
            </div>
            <div role="status" className="text-sm empty:hidden">
              {!!misses.length && <p className="text-orange-200">{misses.at(-1)} {unit} doesn’t fit. Try again.</p>}
              {assisted && <p className="text-teal-200">{active.hint}</p>}
            </div>
          </> : <div className="bg-white/10 text-sm p-4 rounded-xl space-y-2">
            <p>{run.jobs.some((j,i) => j.from===at && !run.log.some(r => r.job===i))
              ? <>Pick a load starting at <b>{stops[at]}</b> to avoid empty travel.</>
              : <>No loads start at <b>{stops[at]}</b>. Try the nearest pickup.</>} Dashed lines show empty travel. The solid arrow shows the delivery.</p>
            <p>Two answers are spares. Match all five on the first try without hints for the accuracy star.</p>
          </div>}
        </>}
      </>}
    </div>
  </main>;
}
