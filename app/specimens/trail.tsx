import { useEffect, useRef, useState } from 'react';
import { Check, ChevronLeft, Lightbulb } from 'lucide-react';
import { specimenImageSrc } from '@/lib/specimens.mjs';
import { exhibits, investigate, startTrail, type Exhibit, type Track, type Trail } from '@/lib/specimen-evidence';
import Glasshouse from './glasshouse';
import styles from './glasshouse.module.css';

const primary = 'mt-3 min-h-12 w-full rounded-xl bg-amber-200 px-3 py-3 font-display font-bold text-slate-950 shadow-[0_3px_0_#af753f] active:translate-y-0.5 disabled:bg-slate-700 disabled:text-slate-200 disabled:shadow-none';
const namePair = (items: Exhibit[]) => items.map(i=>exhibits[i]).join(' + ');

function Sample({ image }: { image: Exhibit }) {
  return <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={specimenImageSrc(image)} alt="" className="h-20 w-full object-contain p-1 max-[359px]:h-16 sm:h-28"/>
    <span className="block px-2 pb-2 text-xs font-bold leading-snug sm:text-sm">{exhibits[image]}</span>
  </>;
}

function Pair({ images }: { images: Exhibit[] }) {
  return (
    <div className="mt-3 grid grid-cols-2 gap-2 text-center text-ink">
      {images.map(image => <div key={image} className="rounded-xl bg-[#fff6de]"><Sample image={image}/></div>)}
    </div>
  );
}

export default function EvidenceTrail({ exit }: { exit: () => void }) {
  const [run,setRun] = useState<Trail | null>(null);
  const [track,setTrack] = useState<Track>('Mixed');
  const title = useRef<HTMLHeadingElement>(null);
  const phase = run?.phase;
  useEffect(() => {
    title.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }, [phase]);

  function panel(content: React.ReactNode) {
    return <main className="flex-1 bg-linear-to-b from-[#133b40] to-[#0b1d2c] text-white">
      <section className="mx-auto w-full max-w-xl px-3 pb-10 sm:px-5">
        <header className="flex items-center justify-between gap-1 text-sm font-bold">
          <button className="flex min-h-11 items-center text-teal-100" onClick={exit}><ChevronLeft size={16}/> Specimen Lab</button>
          <span className="text-xs tracking-widest text-amber-200">EVIDENCE TRAIL</span>
        </header>
        {content}
      </section>
    </main>;
  }

  if (!run) return panel(<>
    <Glasshouse lamps={[true,true,false,false]} progress={.42}/>
    <h1 tabIndex={-1} ref={title} className="mt-4 text-2xl font-bold outline-none">Find the link</h1>
    <p className="mt-2 text-sm text-slate-100">Pin two exhibits that fit the question. Then choose the science that connects them. Get both parts right to light a lantern.</p>
    <p className="mt-2 text-sm text-slate-200">Four cases per trail. Take your time and use a hint whenever you need one.</p>
    {(['Mixed','Biology','Chemistry'] as const).map((choice,i) =>
      <button key={choice}
        style={{background: 'linear-gradient(90deg,#092537cd,#092537a8,#092537ea), center / cover url(/art/field/'+['orchid','fern','moon'][i]+'.webp)'}}
        onClick={() => { setTrack(choice); setRun(startTrail(choice)); }}
        className="mt-3 flex w-full items-center justify-between gap-3 rounded-2xl border border-teal-100/30 bg-white/10 p-4 text-left active:bg-white/20">
        <b>{choice}</b>
        <span className="text-sm text-teal-100">{choice === 'Mixed' ? 'Two of each' : choice === 'Biology' ? 'Reproduction' : 'Equilibrium'}</span>
      </button>)}
    <p className="mt-4 text-center text-sm text-slate-200">Practice only · No card or quest rewards</p>
  </>);

  const move = (action: Parameters<typeof investigate>[1]) => setRun(s => s && investigate(s,action));
  const { boards, entries, selected, hint } = run;
  const solved = entries.filter(e => e.pairOK && e.reasonOK).length;
  const hints = entries.filter(e=>e.hint).length;
  const pairs = entries.filter(e=>e.pairOK).length;
  const reasons = entries.filter(e=>e.reasonOK).length;
  const feedback = phase === 'feedback';
  const index = entries.length - Number(feedback);
  const board = boards[index];
  const entry = entries.at(-1);
  const scene = <Glasshouse track={track} progress={entries.length/boards.length}
    lamps={boards.map((_,i) => !!entries[i]?.pairOK && entries[i].reasonOK)}/>;

  if (phase === 'results') return panel(<>
    {scene}
    <h1 ref={title} tabIndex={-1} className="mt-3 text-2xl font-bold outline-none">{solved}/{entries.length} {entries.length === 1 ? 'case' : 'cases'} solved</h1>
    <p className="mt-1 text-sm text-slate-200">
      Pairs {pairs}/{entries.length} · Reasons {reasons}/{entries.length} · {hints} {hints === 1 ? 'hint' : 'hints'} used
    </p>
    {solved < entries.length && <button className={primary} onClick={() => setRun(startTrail(track,run))}>Retry missed cases</button>}
    <button className="mt-3 min-h-12 w-full rounded-xl border border-white/30 font-bold" onClick={() => setRun(null)}>Choose another trail</button>
    <h2 className="mt-5 font-bold">Field notes</h2>
    {entries.map(e => <details key={e.puzzle.id} className="mt-2 rounded-xl bg-white/10 p-3 text-sm">
      <summary className="cursor-pointer font-bold">{e.pairOK && e.reasonOK ? '✓' : 'Review'} · {e.puzzle.prompt}</summary>
      {!e.pairOK && <p className="mt-2 text-orange-200">Your pair · {namePair(e.selected)}</p>}
      {!e.reasonOK && <p className="mt-2 text-orange-200">Your reason · {e.reason}</p>}
      <Pair images={e.puzzle.pair}/>
      <p className="mt-2 font-bold text-teal-200">{e.puzzle.reason}</p>
      <p className="mt-2">{e.puzzle.why}</p>
    </details>)}
  </>);

  const { puzzle, images, explanations } = board;
  return panel(<>
    {scene}
    <div className="mt-2 flex items-center justify-between text-xs font-bold text-teal-100">
      <span>{puzzle.subject} · Case {index+1}/{boards.length}</span>
      <span>{solved} solved</span>
    </div>
    <h1 ref={title} tabIndex={-1} className="mt-2 text-lg font-bold leading-snug outline-none max-[359px]:text-base">
      {feedback ? (entry?.pairOK && entry.reasonOK ? 'Case solved' : 'Check the evidence') : puzzle.prompt}
    </h1>
    {phase === 'pair' && <>
      <div className="flex items-center justify-between gap-2 text-sm">
        <span role="status">{selected.length}/2 pinned · {selected.length === 2 ? 'Tap to unpin' : 'Pick two'}</span>
        <button onClick={() => move({type:'hint'})} disabled={hint} className="flex min-h-11 items-center gap-1 px-2 font-bold text-amber-200">
          <Lightbulb size={16}/> Hint
        </button>
      </div>
      {hint && <p role="status" className="mb-2 rounded-xl bg-white/10 p-2 text-sm text-amber-100">{puzzle.hint}</p>}
      <div className="grid grid-cols-2 gap-2">
        {images.map(image => {
          const pinned = selected.includes(image);
          return <button key={image} aria-pressed={pinned} disabled={!pinned && selected.length===2}
            onClick={() => move({type:'pin', image})}
            className={`relative flex flex-col items-center justify-center rounded-xl border-[3px] text-ink active:scale-[.98] disabled:opacity-70 ${pinned ? 'border-teal-300 bg-teal-50' : 'border-transparent bg-[#fff6de]'}`}>
            <Sample image={image}/>
            {pinned && <span className={`absolute right-1 top-1 rounded-full bg-teal-800 p-1 text-white ${styles.pin}`}><Check size={16}/></span>}
          </button>;
        })}
      </div>
      <button disabled={selected.length !== 2} className={primary} onClick={() => move({type:'compare'})}>Compare pair</button>
    </>}
    {phase === 'explain' && <>
      <Pair images={selected}/>
      <h2 className="mt-4 font-bold text-teal-100">Which reason supports the link?</h2>
      {explanations.map((text,i) => <button key={text} onClick={() => move({type:'reason',index:i})}
        className="mt-2 min-h-12 w-full rounded-xl border border-white/30 bg-white/10 p-3 text-left text-sm font-semibold active:bg-white/20">{text}</button>)}
      <button className="mt-2 min-h-11 w-full text-sm text-teal-100 underline" onClick={() => move({type:'back'})}>Change pair</button>
    </>}
    {feedback && entry && <>
      <p role="status" className="mt-1 text-sm font-bold text-amber-200">
        Pair {entry.pairOK ? 'correct' : 'missed'} · Reason {entry.reasonOK ? 'correct' : 'missed'}
      </p>
      {!entry.pairOK && <p className="mt-2 text-sm text-orange-200">Your pair · {namePair(entry.selected)}</p>}
      {!entry.reasonOK && <p className="mt-2 text-sm text-orange-200">Your reason · {entry.reason}</p>}
      {!entry.pairOK && <h2 className="mt-3 text-sm font-bold text-teal-100">Matching evidence</h2>}
      <Pair images={puzzle.pair}/>
      <p className="mt-3 text-sm font-bold text-teal-200">{puzzle.reason}</p>
      <p className="mt-2 text-sm">{puzzle.why}</p>
      <button className={primary} onClick={() => move({type:'next'})}>{entries.length === boards.length ? 'See results' : 'Next case'}</button>
    </>}
  </>);
}
