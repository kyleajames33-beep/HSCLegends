import { useEffect, useReducer, useRef } from 'react';
import { ChevronLeft, RadioTower, ScanLine, Waves } from 'lucide-react';
import { answerGrid } from '@/components/answer-grid';
import AnswerTile from '@/components/answer-tile';
import MathText from '@/components/math-text';
import {
  GOAL, LENGTH, PER_LEG, LEGS, bonus, contracts, equipment, expedition, hits, nextPay, price,
  type Expedition, type RecordEntry,
} from '@/lib/tycoon-expedition';
import Station from './station';

const primary = 'mt-4 w-full rounded-xl bg-teal-200 px-3 py-3 font-bold text-slate-950 shadow-[0_3px_0_#078682] active:translate-y-0.5';
const icons = [ScanLine, Waves, RadioTower];

function Explanation({ entry }: { entry: RecordEntry }) {
  const {q,choice} = entry;
  return <div className="space-y-2 text-sm [overflow-wrap:anywhere]">
    <p><MathText text={q.stem}/></p>
    {choice !== q.correct_index && <p className="text-orange-200">You chose <MathText text={q.options[choice]}/></p>}
    <p className="font-bold text-teal-200">Answer · <MathText text={q.options[q.correct_index]}/></p>
    {q.explanation && <p><MathText text={q.explanation}/></p>}
  </div>;
}

export function Review({ log }: { log: RecordEntry[] }) {
  if (!log.length) return null;
  return (
    <section className="mt-5 rounded-2xl bg-[#0d2942] p-3 text-white">
      <h2 className="text-lg font-bold">Review your answers</h2>
      {log.map((a,i) => {
        const correct = a.choice === a.q.correct_index;
        return <details key={i} className="border-b border-white/15 last:border-0">
          <summary className="cursor-pointer py-3 text-sm font-bold [overflow-wrap:anywhere]">
            {i+1}. {a.q.topic || 'Question'} · <span className={correct ? 'text-teal-200' : 'text-orange-200'}>{correct ? 'Correct' : 'Missed'}</span>
          </summary>
          <div className="pb-3"><Explanation entry={a}/></div>
        </details>;
      })}
    </section>
  );
}

export default function Dive({ initial, exit, replay }: {
  initial: Expedition; exit: () => void; replay: () => void;
}) {
  const [s, act] = useReducer(expedition, initial);
  const { phase, log, jobs, levels, funds } = s;
  const plan = phase === 'plan';
  const done = phase === 'done';
  const feedback = phase === 'feedback';
  const leg = plan ? jobs.length : jobs.length - 1;
  const q = s.deck[log.length];
  const last = log.at(-1);
  const job = jobs[leg];
  const entries = log.slice(leg*PER_LEG);
  const completed = log.filter(entry => entry.bonus > 0).length;
  const target = plan ? 0 : contracts[job].quota;
  const remaining = PER_LEG - entries.length;
  const needed = target - hits(entries);
  const settled = entries.length === PER_LEG;
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }, [phase]);

  return (
    <main className="flex-1 bg-linear-to-b from-[#0e3652] to-[#06192f] text-white">
      <section className="mx-auto max-w-xl px-3 pb-10 sm:px-5">
        <div className="flex items-center justify-between text-sm font-bold">
          <button onClick={exit} className="flex min-h-11 items-center text-teal-100"><ChevronLeft size={16}/> Lab Tycoon</button>
          <span className="text-amber-200">Practice · {log.length}/{LENGTH}</span>
        </div>
        <Station levels={[...levels,completed]} progress={log.length/LENGTH} deep={leg} signal={hits(log)}/>
        <div className="my-2 flex items-center justify-between gap-2 font-bold tabular-nums">
          <span className="text-sm">Dive {leg+1}/{LEGS}</span>
          <span role="status" className="text-lg text-teal-200">${funds} <span className="text-sm text-white">/ ${GOAL} goal</span></span>
        </div>
        <h1 tabIndex={-1} ref={title} className="font-display text-lg font-bold leading-snug outline-none sm:text-xl [overflow-wrap:anywhere]">
          {plan ? 'Plan your dive' : done ? (funds >= GOAL ? 'Funding goal reached!' : 'Expedition complete') :
            feedback ? (last?.pay ? `Correct · +$${last.pay}` : 'Not quite · $0') : <MathText text={q.stem}/>}
        </h1>

        {plan && <>
          <p className="mt-1 text-sm text-slate-200">
            {leg === 0 ? 'Keep cash or buy equipment for all three dives. Accept a contract to lock in purchases.' :
              `${completed} of ${leg} contracts met. ${funds >= GOAL ? 'Protect your balance.' : 'You need $'+(GOAL-funds)+' more to reach the goal.'}`}
          </p>
          <div className="flex min-h-11 items-center justify-between gap-1">
            <h2 className="text-sm font-bold text-teal-100">Equipment · optional</h2>
            {!!s.orders.length && <button onClick={() => act({type:'undo'})} className="min-h-11 px-2 text-sm font-bold underline">Undo purchase</button>}
          </div>
          <div className="grid grid-cols-3 gap-2">
            {equipment.map((item,i) => {
              const Icon = icons[i];
              return <button key={i} disabled={funds < price(s,i)} onClick={() => act({type:'buy',index:i})}
                className="flex flex-col items-start rounded-xl border border-teal-300/60 bg-teal-400/10 p-2 text-left text-xs enabled:active:translate-y-0.5 disabled:border-white/15 disabled:bg-white/5">
                <Icon size={18} className="mb-1 text-teal-200"/>
                <b>{item.name} · L{levels[i]}</b>
                <span className="my-1 flex-1 text-slate-200">{item.effect}</span>
                <b className={funds >= price(s,i) ? 'text-amber-200' : 'text-slate-300'}>Buy ${price(s,i)}</b>
              </button>;
            })}
          </div>
          <h2 className="mt-3 font-bold">Choose a contract</h2>
          <p className="mt-1 text-sm text-slate-200">${4+levels[0]*3} per correct answer. Bonuses pay after four questions. Streaks reset each dive.</p>
          <details className="text-sm text-teal-100">
            <summary className="cursor-pointer py-3 font-bold">Preview topics</summary>
            <ol className="ml-5 list-decimal [overflow-wrap:anywhere]">
              {s.deck.slice(log.length,log.length+PER_LEG).map(a => <li key={a.id}>{a.topic || 'Mixed practice'}</li>)}
            </ol>
          </details>
          <div className="grid grid-cols-3 gap-2">
            {contracts.map((c,i) => <button key={i} onClick={() => act({type:'accept',index:i})}
              className="flex flex-col items-center justify-between gap-1 rounded-xl border border-white/20 bg-white/10 px-1 py-2 text-sm active:bg-white/20">
              <b className="flex-1">{c.name}</b><span className="text-xs text-slate-200">{c.quota} of 4 correct</span>
              <b className="text-amber-200">+${bonus(s,i)}</b>
            </button>)}
          </div>
        </>}

        {phase === 'question' && <>
          <p className="mt-2 flex flex-wrap justify-between gap-1 text-sm font-bold text-teal-200">
            <span>{contracts[job].name} · {hits(entries)}/{contracts[job].quota} target</span>
            <span>+${nextPay(s)} if correct</span>
          </p>
          <div className={answerGrid(q.options)}>
            {q.options.map((opt,i) => <AnswerTile key={i} index={i} onClick={() => act({type:'answer',index:i})}>
              <MathText text={opt}/>
            </AnswerTile>)}
          </div>
        </>}

        {feedback && last && <>
          <p role="status" className="mt-1 text-sm font-bold text-amber-200">
            {contracts[job].name} · {settled ? (last.bonus ? `+$${last.bonus} contract bonus` : 'No bonus') :
              needed <= 0 ? 'Bonus secured' : needed > remaining ? 'Bonus missed · Keep earning' :
              `Need ${needed} of the next ${remaining} for +$${bonus(s,job)}`}
          </p>
          <div className="mt-3 rounded-xl bg-white/10 p-4"><Explanation entry={last}/></div>
          <button className={primary} onClick={() => act({type:'next'})}>
            {log.length === LENGTH ? 'See results' : settled ? 'Plan next dive' : 'Next question'}
          </button>
        </>}

        {done && <>
          <p className="mt-1 text-sm">{hits(log)}/{LENGTH} correct · {completed}/{LEGS} contracts met</p>
          <p className="mt-1 text-sm text-teal-100">Practice only · No Sparks</p>
          <div className="mt-3 space-y-2 rounded-xl bg-white/10 p-3 text-sm">
            {jobs.map((j,i) => {
              const group = log.slice(i*PER_LEG,(i+1)*PER_LEG);
              return <div key={i} className="flex justify-between gap-2">
                <span>{contracts[j].name} · {hits(group)}/4</span>
                <b>+${group.at(-1)?.bonus} bonus</b>
              </div>;
            })}
          </div>
          <button className={primary} onClick={replay}>New expedition</button>
          <button onClick={exit} className="min-h-11 w-full text-teal-100 underline">Change subject</button>
          <Review log={log}/>
        </>}
      </section>
    </main>
  );
}
