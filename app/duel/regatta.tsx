import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, Wind } from 'lucide-react';
import { gain, rivals, sail, startRace, total, type Race, type Trim } from '@/lib/duel-regatta';
import AnswerTile from '@/components/answer-tile';
import Harbour from './harbour';

const primary = 'mt-4 min-h-12 w-full rounded-xl bg-teal-200 px-3 py-3 font-display font-bold text-slate-950 shadow-[0_3px_0_#00867e] active:translate-y-0.5';
const modes: Trim[] = ['reef','cruise','fly'];

export default function Regatta({ exit }: { exit: () => void }) {
  const [race, setRace] = useState<Race | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const phase = race?.phase;
  useEffect(() => {
    heading.current?.focus({preventScroll:true});
    window.scrollTo(0,0);
  }, [phase]);

  function panel(content: React.ReactNode) {
    return (
      <main className="flex-1 bg-linear-to-b from-[#232441] to-[#051d32] text-white">
        <section className="mx-auto max-w-xl px-3 pb-10 sm:px-5">
          <div className="flex items-center justify-between gap-2">
            <button onClick={exit} className="flex min-h-11 items-center gap-1 text-sm font-bold text-teal-100"><ChevronLeft size={16}/> Duel</button>
            <span className="text-xs font-bold tracking-widest text-orange-200">HARBOUR RUN</span>
          </div>
          {content}
        </section>
      </main>
    );
  }

  if (!race) return panel(<>
    <Harbour rival={.62} fly/>
    <h1 tabIndex={-1} ref={heading} className="mt-4 text-2xl font-bold outline-none">Choose your rival</h1>
    <p className="mt-2 text-sm text-slate-200">Score more than the computer over five Maths Standard questions. Ties are draws. Take as long as you need.</p>
    <p className="mt-2 text-sm text-slate-200">You start with one spare sail. Check the wind before each answer. Reef to earn a sail, cruise for 2 points or fly a sail for a wind bonus. Only correct answers earn points.</p>
    {rivals.map(r =>
      <button key={r.name} onClick={() => setRace(startRace(r))}
        className="mt-3 flex w-full items-center gap-3 rounded-2xl border border-white/25 bg-white/10 px-3 py-2 text-left active:bg-white/20">
        <span aria-hidden className="size-12 shrink-0 bg-contain bg-center bg-no-repeat"
          style={{backgroundImage:`url(/art/tides/${r.name.toLowerCase()}.webp)`}}/><b className="flex-1">{r.name}</b>
        <span className="text-sm font-bold text-teal-100">Beat {total(r.pace)} pts</span>
      </button>
    )}
    <p className="mt-4 text-center text-sm text-slate-300">Solo practice · No XP or rating changes</p>
  </>);

  const { rival, course, trim, sails, log } = race;
  const player = total(log.map(a => a.gain));
  const opponent = total(rival.pace.slice(0, log.length));
  const leg = phase === 'question' ? log.length : log.length - 1;
  const q = course[leg];
  const last = log.at(-1);
  const done = phase === 'result';
  const action = (move: Parameters<typeof sail>[1]) => setRace(s => s && sail(s, move));
  const pointsToWin = total(rival.pace) + 1 - player;
  const result = player > opponent ? 'You won!' : player === opponent ? 'Draw' : rival.name + ' won';
  const feedback = last?.gain ? `Correct · +${last.gain} pts` : 'Not quite · 0 pts';
  return panel(<>
    <Harbour skipper={rival.name.toLowerCase()} light={leg < 2 ? 'sunrise' : leg < 4 ? 'noon' : 'twilight'}
      you={player/16} rival={opponent/16} fly={!done && trim === 'fly'}
      underway={!!log.length} missed={phase === 'feedback' && !last?.gain}/>
    <div className="mt-2 flex items-center justify-between gap-1 text-sm font-bold tabular-nums" aria-live="polite">
      <span className="text-teal-200">You · {player}</span>
      <span className="text-xs">Leg {leg+1}/5</span>
      <span className="text-orange-200">{rival.name} · {opponent}</span>
    </div>

    {phase === 'question' && (
      <div className="mt-2 flex items-center gap-1 text-xs font-bold">
        <span className="flex items-center gap-1 pr-1"><Wind size={16}/> Wind</span>
        {course.map(({wind},i) =>
          <span key={i} aria-current={i === leg ? 'step' : undefined}
            className={`flex-1 rounded-lg py-1.5 text-center ${i === leg ? 'bg-amber-200 text-slate-950' : i < leg ? 'text-slate-300 line-through' : 'bg-white/10'}`}>
            <span className="sr-only">Leg {i+1} bonus </span>+{wind}
          </span>)}
      </div>
    )}
    <h1 ref={heading} tabIndex={-1} className="mt-3 font-display text-lg font-bold leading-snug outline-none sm:text-xl">
      {done ? result : phase === 'feedback' ? feedback : q.stem}
    </h1>
    {phase === 'question' && <>
      <div className="mt-2 flex justify-between text-xs font-bold text-slate-200">
        <span>{sails}/2 spare sails</span><span>{rival.name} +{q.rival} this leg</span>
      </div>
      <div role="group" aria-label="Sailing strategy" className="mt-2 grid grid-cols-3 gap-2">
        {modes.map(mode => (
          <button key={mode} aria-pressed={trim === mode} onClick={() => action({type:'trim',trim:mode})}
            disabled={(mode === 'reef' && sails === 2) || (mode === 'fly' && !sails)}
            className={`min-h-11 rounded-xl border px-1 py-2 text-sm font-bold disabled:opacity-60 ${trim === mode ? 'border-teal-200 bg-teal-200 text-slate-950' : 'border-white/30'}`}>
            <span className="capitalize">{mode}</span> +{gain(mode,q.wind)}
          </button>
        ))}
      </div>
      <p className="my-2 text-sm text-slate-200" role="status">
        {trim === 'fly' ? 'Spend one sail even if you miss.' : trim === 'reef' ? 'Earn one spare sail if correct.' : 'Keep your sails. No wind bonus.'}
      </p>
      <div className="grid grid-cols-2 gap-2 sm:gap-3 max-[380px]:[&>button]:gap-1.5 max-[380px]:[&>button]:px-2 max-[380px]:[&>button]:text-sm">
        {q.options.map((o,i) => <AnswerTile key={i} index={i} onClick={() => action({type:'answer',choice:i})}>{o}</AnswerTile>)}
      </div>
      <p className="mt-4 text-center text-sm text-slate-200">{pointsToWin > 0 ? `Need ${pointsToWin} more ${pointsToWin === 1 ? 'point' : 'points'} to win` : 'Lead secured · Finish the course'}</p>
    </>}
    {phase === 'feedback' && last && <>
      <p className="mt-1 text-sm text-slate-200">{rival.name} +{q.rival} · {sails}/2 spare sails left</p>
      {last.trim === 'fly' && !last.gain && <p className="mt-1 text-sm text-orange-200">One sail spent on the missed leg.</p>}
      <div className="mt-3 rounded-2xl bg-white/10 p-4 text-sm">
        <p>{q.stem}</p>
        {!last.gain && <p className="mt-2 text-orange-200">You chose {q.options[last.choice]}</p>}
        <p className="my-2 font-bold text-teal-200">Answer · {q.options[q.key]}</p>
        <p>{q.why}</p>
      </div>
      <button className={primary} onClick={() => action({type:'next'})}>{log.length === course.length ? 'See result' : 'Next leg'}</button>
    </>}
    {done && <>
      <p className="mt-1 text-sm">{log.filter(a => a.gain).length}/5 correct · {player} practice points</p>
      <button className={primary} onClick={() => setRace(startRace(rival))}>Rematch with new questions</button>
      <button className="min-h-12 w-full text-teal-100 underline" onClick={() => setRace(null)}>Change rival</button>
      <h2 className="mt-2 text-lg font-bold">Review your race</h2>
      {log.map((a,i) => {
        const question = course[i];
        return (
          <details key={i} className="mt-2 rounded-xl bg-white/10 px-3 text-sm">
            <summary className="cursor-pointer py-3 font-bold">{question.topic} · {a.trim} +{a.gain}</summary>
            <p>{question.stem}</p>
            {!a.gain && <p className="mt-2 text-orange-200">You chose {question.options[a.choice]}</p>}
            <p className="my-2 font-bold text-teal-200">Answer · {question.options[question.key]}</p>
            <p className="pb-4">{question.why}</p>
          </details>
        );
      })}
    </>}
  </>);
}
