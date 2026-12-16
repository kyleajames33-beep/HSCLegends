'use client';

import { useState } from 'react';
import AnswerTile from '@/components/answer-tile';
import { Stage, Decisions, RevealCard, History, primary } from '@/components/gamble-ui';
import { newRun, rivals, settle, stake, totals, type Run } from '@/lib/gamble-relay';
import { Relay } from './relay';
import styles from './relay.module.css';

function Portrait({ name }: { name: string }) {
  return <span aria-hidden className={styles.portrait}
    style={{backgroundImage:`url(/art/alpine/${name.toLowerCase()}.webp)`}}/>;
}

export default function Practice({ exit }: { exit: () => void }) {
  const [run, setRun] = useState<Run | null>(null);
  const [answer, setAnswer] = useState<number | null>(null);
  const [bank, setBank] = useState(false);
  const [step, setStep] = useState<'quiz' | 'choose' | 'reveal'>('quiz');

  if (!run) return <Stage title="Solo relay">
    <Relay />
    <h1 className="text-3xl font-black font-display">Choose a rival</h1>
    <p className="text-white/85 text-sm">Six untimed probability puzzles. Aim for <b>300 points</b>, <b>4 correct</b> and <b>2 mutual shares</b>. Practice stays on this device.</p>
    {rivals.map(({ name, tell },i)=><button key={name} onClick={()=>setRun(newRun(i))}
      className={styles.rival}>
      <Portrait name={name}/>
      <span>
        <span className="font-display font-bold text-xl text-gold">{name} →</span>
        <span className="block text-sm text-white/90">{tell}</span>
      </span>
    </button>)}
    <button className="py-3 underline" onClick={exit}>Back to Trust or Bust</button>
  </Stage>;

  const rival = rivals[run.rival];
  const { score, correct, splits, banks, won } = totals(run);
  const round = run.log.length;
  const q = run.deck[round];
  const last = run.log.at(-1);
  const goals = <div className="flex flex-wrap justify-between gap-1 text-sm font-semibold bg-white/10 py-2 px-3 rounded-xl">
    <span className="text-gold">{score >= 300 ? '✓' : ''}{score}{score < 300 && '/300'} pts</span>
    <span>{correct >= 4 ? '✓' : ''}{correct}{correct < 4 && '/4'} correct</span>
    <span>{splits >= 2 ? '✓' : ''}{splits}{splits < 2 && '/2'} splits</span>
  </div>;
  if (!q && step !== 'reveal') return <Stage title="Solo results">
    <Relay charged={won}/>
    <h1 className="text-3xl font-black font-display">{won ? 'Relay complete' : 'Relay report'}</h1>
    {goals}
    <p>{won ? `All three targets met against ${rival.name}.` : correct < 4 ? 'Review your missed questions below. Aim for four correct.' : splits < 2 ? 'Try sharing twice when your rival is likely to share.' : 'Try banking before a predicted steal or stealing on the final round.'}</p>
    <button className={primary} onClick={()=>setRun(null)}>Choose another rival</button>
    <button className="py-3 underline" onClick={exit}>Back to Trust or Bust</button>
    <h2 className="font-bold">Review your run</h2>
    {run.log.map(d=>{
      const card = run.deck[d.round];
      return <details key={d.round} className="rounded-xl bg-white/10 p-3 text-sm space-y-2">
        <summary className="cursor-pointer font-bold">{d.answer===card.correct?'Correct':'Review'} · {card.topic} · +{d.saved+d.earned}</summary>
        <p>{card.stem}</p><p>You picked {card.options[d.answer]}. {card.why}</p>
        <p className="text-teal-200">You chose {d.mine}. {rival.name} chose {d.theirs}. You banked {d.saved} and won {d.earned}.</p>
      </details>;
    })}
  </Stage>;

  const right = answer === q?.correct;
  const { pot, saved } = answer !== null && q ? stake(run, answer, bank) : { pot: 0, saved: 0 };
  const displayRound = step === 'reveal' ? round : round + 1;
  return <Stage title={`Round ${displayRound} ${step} ${answer!==null?'answered':''}`}>
    <div className="flex justify-between items-center font-bold">
      <span className="flex items-center gap-2 text-sm">
        <Portrait name={rival.name}/>{rival.name} · {displayRound} of {run.deck.length}
      </span>
      <button className="px-3 min-h-11 text-sm underline" onClick={exit}>Exit solo</button>
    </div>
    {goals}
    <Relay small charged={right || bank} banked={bank} deal={step==='reveal'?last:undefined}/>
    {step==='quiz' && <>
      <p className="font-bold text-teal-200 text-sm">{q.topic}</p>
      <h1 className="font-display text-lg font-bold leading-snug">{q.stem}</h1>
      {answer === null ? <div className="grid grid-cols-2 gap-3">
        {q.options.map((opt,i)=><AnswerTile key={i} index={i} onClick={()=>setAnswer(i)}>{opt}</AnswerTile>)}
      </div> : <>
        <div role="status" className="rounded-xl p-3 bg-white/10">
          <p className={right?'text-teal-200':'text-orange-200'}>{right?'Correct':'Incorrect'} · You picked {q.options[answer]}</p>
          <p className="mt-1">{q.why}</p>
        </div>
        <button className={primary} onClick={()=>setStep('choose')}>Play the {pot} point pot →</button>
      </>}
      <p className="text-sm text-white/75">The pot starts at 60. A correct answer adds 40 and lets you bank points.</p>
    </>}
    {step==='choose' && answer!==null && <>
      <p className="font-bold">{rival.name} · {rival.tell}</p>
      <History deals={run.log}/>
      {right && banks>0 && <button aria-pressed={bank} onClick={()=>setBank(!bank)}
        className={`rounded-xl p-3 font-semibold border ${bank?'border-gold bg-gold/20 text-gold':'border-white/30'}`}>
        {bank ? '✓ Keeping 30 safe · Undo' : `Bank 30 from the pot · ${banks} left`}
      </button>}
      <h1 className="text-xl font-display font-bold">{pot} in play · {saved} safe</h1>
      <Decisions pot={pot} onPick={move=>{
        setRun(prev=>prev && settle(prev,round,answer,bank,move));
        setStep('reveal');
        setBank(false);
        setAnswer(null);
      }}/>
      <p className="text-sm text-white/80">Both share and you split the pot. One thief takes it all. Two thieves lose it. Banked points are always yours.</p>
    </>}
    {step==='reveal' && last && <>
      <RevealCard deal={last} name={rival.name}/>
      <p className="text-center text-gold font-bold">+{last.saved} banked · +{last.saved+last.earned} this round</p>
      <p className="text-sm text-white/85">{rival.name} · {rival.tell}</p>
      <button className={primary} onClick={()=>setStep('quiz')}>{q?'Next puzzle':'See results'}</button>
    </>}
  </Stage>;
}
